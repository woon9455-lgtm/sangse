/* DetailFlow v1.6.13 – photographs in ordinary spreadsheet-style table cells.
   Images are embedded as data URLs in b.cellImages and survive project save/export. */
(()=>{
'use strict';
const clamp=(n,a,z)=>Math.max(a,Math.min(z,Number(n)||a));
const lookup=(b,r,c)=>b?.cellImages?.[`r:${r}:${c}`];
const active=()=>state?.blocks?.find(b=>b.id===state.selected&&b.type==='table');
const isAllowed=b=>b?.type==='table'&&b.style!=='infoCard';
const cellOwner=(b,r,c)=>{const m=window.dfTableMergeOwner?.(b,r,c);return m?{r:m.r,c:m.c}:{r,c}};
const position=(b)=>{
 const r=Math.max(0,Math.min((b.rows?.length||1)-1,Number(state.tableUI?.selectedRow)||0));
 const c=Math.max(0,Math.min((b.columns?.length||1)-1,Number(state.tableUI?.selectedCol)||0));
 return cellOwner(b,r,c);
};
function select(b,r,c){
 const cell=cellOwner(b,r,c);
 state.tableUI={...state.tableUI,blockId:b.id,selectedRow:cell.r,selectedCol:cell.c};
 const panel=document.querySelector('#df1613CellPhotoPanel');
 if(panel)refreshPanel(b);
 document.querySelectorAll('#tableEditArea td[data-col-index]').forEach(td=>{
  const same=Number(td.closest('tr')?.dataset.rowIndex)===cell.r&&Number(td.dataset.colIndex)===cell.c;
  td.classList.toggle('df1613-photo-selected',same);
 });
}
function refreshPanel(b){
 const panel=document.getElementById('df1613CellPhotoPanel');if(!panel)return;
 const {r,c}=position(b),img=lookup(b,r,c);
 const label=panel.querySelector('#df1613CellLabel'),remove=panel.querySelector('#df1613CellRemove'),edit=panel.querySelector('#df1614CellEdit');
 if(label)label.textContent=`${r+1}행 ${c+1}열 ${img?'· 사진 있음':'· 사진 없음'}`;
 if(remove)remove.disabled=!img;if(edit)edit.disabled=!img;
 const fit=panel.querySelector('#df1613CellFit'),height=panel.querySelector('#df1613CellHeight');
 if(fit)fit.value=img?.fit||'contain';
 if(height)height.value=String(clamp(img?.height||100,44,500));
}
function refreshDisplay(b){
 if(!active()||active().id!==b.id)return;
 window.renderTableEditor?.(b);
 refreshPanel(b);
 schedulePreview();
}
function getFile(b,r,c){
 if(!isAllowed(b))return;
 const owner=cellOwner(b,r,c);select(b,owner.r,owner.c);
 const file=document.createElement('input');file.type='file';file.accept='image/png,image/jpeg,image/webp,image/gif';
 file.onchange=async()=>{
  const f=file.files?.[0];if(!f)return;
  if(!f.type.startsWith('image/')){toast('이미지 파일을 선택해 주세요.','error');return}
  try{
   const data=await fileToDataURL(f);
   if(!b.cellImages||typeof b.cellImages!=='object')b.cellImages={};
   const key=`r:${owner.r}:${owner.c}`,previous=b.cellImages[key];
   b.cellImages[key]={...previous,src:data,fit:previous?.fit||'contain',height:previous?.height||100,name:f.name};
   refreshDisplay(b);toast(`${owner.r+1}행 ${owner.c+1}열에 사진을 넣었습니다.`,'success');
  }catch(err){toast('사진을 읽지 못했습니다: '+err.message,'error')}
 };
 file.click();
}
window.df1613SelectTablePhoto=select;
window.df1613PickTablePhoto=getFile;
function mountPanel(b){
 if(!isAllowed(b))return;
 const props=document.getElementById('propertyPanel');if(!props||props.querySelector('#df1613CellPhotoPanel'))return;
 const panel=document.createElement('section');panel.id='df1613CellPhotoPanel';panel.className='df1613-photo-tools';
 panel.innerHTML=`<strong>▧ 일반표 · 셀에 사진 넣기</strong>
 <p id="df1613CellLabel">1행 1열</p>
 <div class="df1613-cell-actions"><button type="button" id="df1613CellUpload">＋ 선택 셀 사진 넣기 / 교체</button><button type="button" id="df1614CellEdit">▧ 사진 구도 편집</button><button type="button" id="df1613CellRemove">사진 삭제</button></div>
 <div class="df1613-grid"><label>사진 표시<select id="df1613CellFit"><option value="contain">비율 유지 · 전체 표시</option><option value="cover">셀을 채우기 · 일부 잘림</option></select></label><label>사진 높이(px)<input id="df1613CellHeight" type="number" min="44" max="500" step="1" value="100"></label></div>
 <p>아래 표에서 원하는 셀을 클릭한 뒤 사진을 넣거나, 각 셀의 ▧ 버튼을 누르세요. 기존 셀 글자는 사진 아래 설명으로 유지됩니다. 미리보기의 사진을 더블클릭하면 사진 박스 크기·위치·확대·이동을 편집할 수 있습니다. 셀 병합은 왼쪽 위 셀을 기준으로 표시합니다.</p>`;
 const area=props.querySelector('#tableEditArea');
 if(area)area.before(panel);else props.insertBefore(panel,props.children[1]||null);
 panel.querySelector('#df1613CellUpload').onclick=()=>{const {r,c}=position(b);getFile(b,r,c)};
 panel.querySelector('#df1614CellEdit').onclick=()=>{const {r,c}=position(b);window.df1614OpenTablePhotoCrop?.(b,r,c)};
 panel.querySelector('#df1613CellRemove').onclick=()=>{
  const {r,c}=position(b),key=`r:${r}:${c}`;if(!b.cellImages?.[key])return;
  delete b.cellImages[key];refreshDisplay(b);
 };
 panel.querySelector('#df1613CellFit').onchange=e=>{const {r,c}=position(b),img=lookup(b,r,c);if(!img)return;img.fit=e.target.value==='cover'?'cover':'contain';schedulePreview()};
 panel.querySelector('#df1613CellHeight').onchange=e=>{const {r,c}=position(b),img=lookup(b,r,c);if(!img)return;img.height=clamp(e.target.value,44,500);e.target.value=String(img.height);schedulePreview()};
 refreshPanel(b);
}
function decorateEditor(b){
 if(!isAllowed(b))return;
 const area=document.getElementById('tableEditArea');if(!area)return;
 for(const td of area.querySelectorAll('tbody td[data-col-index]')){
  const r=Number(td.closest('tr')?.dataset.rowIndex),c=Number(td.dataset.colIndex);
  if(td.querySelector('[data-df1613-photo]'))continue;
  const img=lookup(b,r,c),btn=document.createElement('button');
  btn.type='button';btn.className='df1613-table-photo-btn'+(img?' has-photo':'');
  btn.dataset.df1613Photo=`${r},${c}`;
  btn.title=img?'셀 사진 교체 · 현재 사진 있음':'이 셀에 사진 추가';
  if(img){btn.innerHTML='<img class="df1613-table-cell-thumb" alt="셀 사진" /> ▧ 교체';btn.querySelector('img').src=img.src;}
  else btn.textContent='▧ 사진';
  btn.addEventListener('pointerdown',e=>e.stopPropagation());
  btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();getFile(b,r,c)});
  td.append(btn);
 }
 // Normal click/input focus updates the photo controls to the active cell.
 if(!area.dataset.df1613Bound){
  area.dataset.df1613Bound='1';
  area.addEventListener('focusin',e=>{
   const input=e.target.closest('input[data-cell]');if(!input)return;
   const [r,c]=input.dataset.cell.split(',').map(Number);select(b,r,c);
  });
  area.addEventListener('click',e=>{
   const cell=e.target.closest('td[data-col-index]');
   if(!cell||e.target.closest('[data-df1613-photo]'))return;
   const r=Number(cell.closest('tr')?.dataset.rowIndex),c=Number(cell.dataset.colIndex);
   select(b,r,c);
  });
 }
}
const oldProps=window.renderProps;
window.renderProps=function(){oldProps();const b=active();if(b){mountPanel(b);decorateEditor(b)}};
const oldEditor=window.renderTableEditor;
window.renderTableEditor=function(b){oldEditor(b);decorateEditor(b)};

// Keep photos attached to their cell contents during structure modifications.
const keysToMap=(map,fn)=>{
 const result={};for(const [k,v] of Object.entries(map||{})){
  const match=/^r:(\d+):(\d+)$/.exec(k);if(!match)continue;
  const next=fn(Number(match[1]),Number(match[2]));if(next)result[`r:${next[0]}:${next[1]}`]=v;
 }return result;
};
const oldInsert=window.insertTableRow;
window.insertTableRow=function(b,i){const before=b.rows.length,snapshot={...(b.cellImages||{})};oldInsert(b,i);if(b.rows.length>before)b.cellImages=keysToMap(snapshot,(r,c)=>[r>=i?r+1:r,c])};
const oldDelete=window.deleteTableRow;
window.deleteTableRow=function(b,i){const before=b.rows.length,snapshot={...(b.cellImages||{})};oldDelete(b,i);if(b.rows.length<before)b.cellImages=keysToMap(snapshot,(r,c)=>r===i?null:[r>i?r-1:r,c])};
const oldSort=window.sortTableRows;
window.sortTableRows=function(b,...args){
 const rows=[...b.rows],snapshot={...(b.cellImages||{})};oldSort(b,...args);
 const indices=new Map(b.rows.map((row,index)=>[row,index]));
 b.cellImages=keysToMap(snapshot,(r,c)=>indices.has(rows[r])?[indices.get(rows[r]),c]:null);
};
const oldMove=window.dfMoveTableCellStyles;
window.dfMoveTableCellStyles=function(b,from,to,remove=false){
 const snapshot={...(b.cellImages||{})};oldMove?.(b,from,to,remove);
 b.cellImages=keysToMap(snapshot,(r,c)=>remove?(c===from?null:[r,c>from?c-1:c]):[r,c===from?to:c===to?from:c]);
};
})();
