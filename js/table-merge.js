/* DetailFlow v1.6.5.90 — Excel-like row/column cell merging for ordinary tables.
   Merge metadata is project-safe and deliberately preserves values in covered cells. */
(()=>{
'use strict';
const normal=b=>window.dfTableNormalizeMerges?.(b)||[];
const active=b=>state.blocks?.find(x=>x.id===b.id)===b;
function selected(b){
 const sel=state._df68TableSelection;
 if(!sel||sel.blockId!==b.id)return {r0:Math.max(0,state.tableUI.selectedRow||0),r1:Math.max(0,state.tableUI.selectedRow||0),c0:Math.max(0,state.tableUI.selectedCol||0),c1:Math.max(0,state.tableUI.selectedCol||0)};
 const maxR=Math.max(0,b.rows.length-1),maxC=Math.max(0,b.columns.length-1);
 return {r0:Math.max(0,Math.min(maxR,sel.kind==='column'?0:Math.min(sel.r0,sel.r1))),r1:Math.max(0,Math.min(maxR,sel.kind==='column'?maxR:Math.max(sel.r0,sel.r1))),c0:Math.max(0,Math.min(maxC,sel.kind==='row'?0:Math.min(sel.c0,sel.c1))),c1:Math.max(0,Math.min(maxC,sel.kind==='row'?maxC:Math.max(sel.c0,sel.c1)))};
}
function intersects(bounds,m){return !(bounds.r1<m.r||bounds.r0>=m.r+m.rowspan||bounds.c1<m.c||bounds.c0>=m.c+m.colspan)}
function expanded(b,initial){const bounds={...initial};let update=true;
 while(update){update=false;for(const m of normal(b)){if(!intersects(bounds,m))continue;
  const next={r0:Math.min(bounds.r0,m.r),r1:Math.max(bounds.r1,m.r+m.rowspan-1),c0:Math.min(bounds.c0,m.c),c1:Math.max(bounds.c1,m.c+m.colspan-1)};
  if(Object.keys(bounds).some(k=>bounds[k]!==next[k])){Object.assign(bounds,next);update=true}
 }}return bounds;
}
function merge(b){
 if(b.style==='infoCard')return toast('정보 카드형 표에서는 셀 병합을 지원하지 않습니다. 일반표 스타일을 선택해 주세요.','error');
 const rect=expanded(b,selected(b)), rs=rect.r1-rect.r0+1,cs=rect.c1-rect.c0+1;
 if(rs*cs<2)return toast('셀을 2개 이상 선택하세요. Alt+드래그 또는 Shift+클릭으로 범위를 선택할 수 있습니다.','info');
 b.cellMerges=normal(b).filter(m=>!intersects(rect,m));
 b.cellMerges.push({r:rect.r0,c:rect.c0,rowspan:rs,colspan:cs});
 state._df68TableSelection={blockId:b.id,kind:'cell',r0:rect.r0,r1:rect.r1,c0:rect.c0,c1:rect.c1};
 renderProps();schedulePreview();toast(`${rs}행 × ${cs}열을 병합했습니다. 가려진 셀 값은 병합 해제 시 복원됩니다.`,'success');
}
function unmerge(b){
 const rect=selected(b),before=normal(b),removed=before.filter(m=>intersects(rect,m));
 if(!removed.length)return toast('선택한 범위에 병합된 셀이 없습니다.','info');
 b.cellMerges=before.filter(m=>!intersects(rect,m));
 renderProps();schedulePreview();toast(`${removed.length}개 병합 영역을 해제했습니다.`,'success');
}
function decorate(b){
 const area=document.getElementById('tableEditArea');if(!area||!active(b))return;
 const old=area.parentElement.querySelector('.df90-merge-bar');old?.remove();
 const bar=document.createElement('div');bar.className='df90-merge-bar';
 bar.innerHTML='<strong>▦ 셀 병합</strong><span class="df90-merge-selection">범위 선택</span><button type="button" data-df90-merge="merge">선택 셀 병합</button><button type="button" data-df90-merge="unmerge">병합 해제</button><small>셀을 마우스로 드래그하거나, 첫 셀 클릭 후 Shift+클릭으로 범위를 지정합니다. Alt+드래그도 지원합니다. 가로·세로 동시 병합 가능.</small>';
 area.before(bar);
 bar.querySelector('[data-df90-merge="merge"]').onclick=()=>merge(b);
 bar.querySelector('[data-df90-merge="unmerge"]').onclick=()=>unmerge(b);
 if(b.style==='infoCard'){bar.querySelectorAll('button').forEach(x=>x.disabled=true);bar.querySelector('small').textContent='정보 카드형 표는 병합할 수 없습니다. 일반표 스타일로 변경하세요.'}
 // The normal property editor is a real HTML table; represent spans visually rather than hiding just their contents.
 for(const m of normal(b)){
  const td=area.querySelector(`tr[data-row-index="${m.r}"] td[data-col-index="${m.c}"]`);
  if(td){td.rowSpan=m.rowspan;td.colSpan=m.colspan;td.classList.add('df90-merged-cell');td.title=`병합된 셀 (${m.rowspan}행 × ${m.colspan}열)`;const inp=td.querySelector('input[data-cell]');if(inp)inp.style.width='100%'}
  for(let r=m.r;r<m.r+m.rowspan;r++)for(let c=m.c;c<m.c+m.colspan;c++){
   if(r===m.r&&c===m.c)continue;
   area.querySelector(`tr[data-row-index="${r}"] td[data-col-index="${c}"]`)?.remove();
  }
 }
 function showSelection(){
  const v=selected(b),lbl=bar.querySelector('.df90-merge-selection');
  lbl.textContent=`${v.r0+1}~${v.r1+1}행 · ${v.c0+1}~${v.c1+1}열`;
  // The selection is only a UI overlay. Merged HTML cells may cover several row/columns.
  for(const td of area.querySelectorAll('tbody td[data-col-index]')){
   const r=Number(td.closest('tr')?.dataset.rowIndex),c=Number(td.dataset.colIndex);
   const owner=window.dfTableMergeOwner?.(b,r,c),span=owner||{r,c,rowspan:1,colspan:1};
   td.classList.toggle('df90-cell-selected',intersects(v,span));
  }
 }
 // The base editor retains ordinary input editing; modifier selection does not overwrite cell text.
 area.addEventListener('pointerdown',e=>{
  const td=e.target.closest('tbody td[data-col-index]');if(!td||!area.contains(td))return;
  const r=Number(td.closest('tr')?.dataset.rowIndex),c=Number(td.dataset.colIndex);
  const m=window.dfTableMergeOwner?.(b,r,c),endR=(m?.r??r)+(m?.rowspan||1)-1,endC=(m?.c??c)+(m?.colspan||1)-1;
  if(e.shiftKey){
   e.preventDefault();e.stopImmediatePropagation();
   const prior=selected(b);
   state._df68TableSelection={blockId:b.id,kind:'cell',r0:prior.r0,r1:endR,c0:prior.c0,c1:endC};
  }else if(!e.altKey){
   const selection={blockId:b.id,kind:'cell',r0:m?.r??r,r1:endR,c0:m?.c??c,c1:endC};
   state._df68TableSelection=selection;
   // A normal mouse drag selects a rectangle, while a single click still focuses the input.
   // Alt+drag from older versions and Shift+click continue to work.
   if(e.button===0){
    const move=evt=>{
     if(!(evt.buttons&1))return;
     const target=document.elementFromPoint(evt.clientX,evt.clientY)?.closest('tbody td[data-col-index]');
     if(!target||!area.contains(target))return;
     const row=Number(target.closest('tr')?.dataset.rowIndex),col=Number(target.dataset.colIndex);
     const owner=window.dfTableMergeOwner?.(b,row,col);
     selection.r1=(owner?.r??row)+(owner?.rowspan||1)-1;
     selection.c1=(owner?.c??col)+(owner?.colspan||1)-1;
     showSelection();
    };
    const finish=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',finish);window.removeEventListener('pointercancel',finish);showSelection()};
    window.addEventListener('pointermove',move);window.addEventListener('pointerup',finish,{once:true});window.addEventListener('pointercancel',finish,{once:true});
   }
  }
  showSelection();
 },true);
 // Alt+drag selection is owned by design-canvas.js; reflect its evolving range in the label.
 area.addEventListener('pointermove',e=>{if(e.buttons&&e.altKey)showSelection()});
 area.addEventListener('pointerup',showSelection);
 showSelection();
}
const previous=window.renderTableEditor;
window.renderTableEditor=function(b){previous(b);decorate(b)};
// When a row is inserted within a merged range, expand the merge; insertion before shifts it.
const oldInsert=window.insertTableRow;
window.insertTableRow=function(b,i){const merges=normal(b);oldInsert(b,i);b.cellMerges=merges.map(m=>{
 const x={...m};if(i<=x.r)x.r++;else if(i<x.r+x.rowspan)x.rowspan++;return x;
 });if(active(b)){renderProps();schedulePreview()}};
const oldDelete=window.deleteTableRow;
window.deleteTableRow=function(b,i){const merges=normal(b),before=b.rows.length;oldDelete(b,i);if(b.rows.length===before)return;b.cellMerges=merges.map(m=>{
 const x={...m};if(i<x.r)x.r--;else if(i<x.r+x.rowspan)x.rowspan--;return x;
 }).filter(m=>m.rowspan*m.colspan>1);if(active(b)){renderProps();schedulePreview()}};
// Sorting can destroy vertical relationships. Keep horizontal merges associated with their original rows.
const oldSort=window.sortTableRows;
window.sortTableRows=function(b,...args){const oldRows=[...b.rows],merges=normal(b);oldSort(b,...args);
 const index=new Map(b.rows.map((row,i)=>[row,i]));
 b.cellMerges=merges.filter(m=>m.rowspan===1).map(m=>({...m,r:index.get(oldRows[m.r])})).filter(m=>Number.isInteger(m.r));
 if(merges.some(m=>m.rowspan>1))toast('행 정렬로 세로 병합을 유지할 수 없어 해당 병합을 해제했습니다.','info');
 if(active(b)){renderProps();schedulePreview()}
};
const oldRelocate=window.dfMoveTableCellStyles;
window.dfMoveTableCellStyles=function(b,from,to,remove=false){const merges=normal(b);oldRelocate?.(b,from,to,remove);
 b.cellMerges=merges.map(m=>{
  const x={...m};
  if(remove){if(from<x.c)x.c--;else if(from<x.c+x.colspan)x.colspan--;}
  else{ // old core swaps two columns
   const colMap=c=>c===from?to:c===to?from:c;
   const mapped=Array.from({length:x.colspan},(_,i)=>colMap(x.c+i)).sort((a,c)=>a-c);
   if(mapped[mapped.length-1]-mapped[0]+1!==mapped.length)return null;
   x.c=mapped[0];
  }
  return x.rowspan*x.colspan>1?x:null;
 }).filter(Boolean);
};
window.DF90={merge,unmerge,selected,expanded};
})();
