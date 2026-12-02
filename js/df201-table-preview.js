/* DetailFlow v2.0.1: actual in-preview photo selection, crop, frame resize and caption fix. */
(()=>{
'use strict';
const $=id=>document.getElementById(id), clamp=(n,a,b)=>Math.max(a,Math.min(b,Number(n)||0));
const selected={blockId:null,r:-1,c:-1,editing:false,mode:'photo',img:null};
let paintSerial=0;
function block(){return state.tabs.flatMap(t=>t.blocks||[]).find(b=>b.id===selected.blockId&&b.type==='table')||null}
function photo(){return block()?.cellImages?.[`r:${selected.r}:${selected.c}`]||null}
function ref(){
 const b=block();if(!b)return null;
 const wrapper=[...document.querySelectorAll('#previewPaper .preview-unit')].find(x=>x.dataset.blockId===b.id);
 const canvas=wrapper?.querySelector(':scope > canvas'),stage=wrapper?.querySelector('.df-table-editor-stage');
 if(!canvas||!stage)return null;
 const geo=window.df1613TableGeometry?.(b,canvas.width);
 const cell=geo?.cells?.find(x=>!x.head&&x.r===selected.r&&x.c===selected.c);
 if(!cell)return null;
 return {b,wrapper,canvas,stage,geo,cell};
}
function frameFor(p,cell,pad){
 const inset=Math.min(12,Math.max(5,pad*.45)),usable=Math.max(20,cell.w-2*inset);
 const pct=clamp(p.widthPct??100,25,100),offset=clamp(p.offsetXPct??0,0,100-pct),top=clamp(p.topGap??0,0,200);
 return {x:cell.x+inset+usable*offset/100,y:cell.y+inset+top,w:usable*pct/100,
  h:cell.hasCaption===false&&!p.manualHeight?Math.max(44,cell.h-2*inset-top):clamp(p.height??100,44,500),inset};
}
window.df1614CellPhotoFrame=frameFor;
function resetSelection(){selected.blockId=null;selected.r=-1;selected.c=-1;selected.editing=false;selected.img=null;document.querySelectorAll('.df201-table-selection').forEach(n=>n.remove());renderPanel()}
function renderPanel(){
 const prop=$('propertyPanel');if(!prop)return;
 let pane=$('df201TableCropControls');if(!pane){pane=document.createElement('section');pane.id='df201TableCropControls';pane.className='df201-crop-panel';}
 const target=$('df1613CellPhotoPanel'),merge=prop.querySelector('.df90-merge-bar'),data=$('tableEditArea');
 if(merge)merge.after(pane);else if(target)target.after(pane);else if(data)data.before(pane);else prop.append(pane);
 const p=photo();
 if(!p){pane.innerHTML='<strong>▧ 사진 선택 · 클리핑 마스크</strong><p>표 미리보기에서 사진을 클릭해 선택하고, 더블클릭해 확대·이동 또는 사진 박스 크기를 직접 조절할 수 있습니다.</p>';return;}
 pane.innerHTML=`<div class="df201-crop-head"><strong>${selected.r+1}행 ${selected.c+1}열 · ${selected.editing?'직접 편집 중':'사진 선택됨'}</strong><button id="df201CropDone" type="button">${selected.editing?'✓ 완료':'선택 해제'}</button></div>
 <div class="df201-mode-row"><button type="button" id="df201ModePhoto" class="${selected.mode==='photo'?'active':''}">사진 확대·이동</button><button type="button" id="df201ModeFrame" class="${selected.mode==='frame'?'active':''}">사진 박스 크기·위치</button></div>
 <div class="df201-photo-controls">
 <label>확대 (%)<input id="df201Zoom" data-field="zoom" type="number" min="50" max="500" value="${clamp(p.zoom??100,50,500)}"></label>
 <label>사진 좌우 (%)<input id="df201PanX" data-field="panX" type="number" min="-200" max="200" value="${Number(p.panX)||0}"></label>
 <label>사진 상하 (%)<input id="df201PanY" data-field="panY" type="number" min="-200" max="200" value="${Number(p.panY)||0}"></label>
 <label>프레임 너비 (%)<input id="df201Width" data-field="widthPct" type="number" min="25" max="100" value="${clamp(p.widthPct??100,25,100)}"></label>
 <label>프레임 높이 (px)<input id="df201Height" data-field="height" type="number" min="44" max="500" value="${clamp(p.height??100,44,500)}"></label>
 <label>프레임 좌측 (%)<input id="df201Offset" data-field="offsetXPct" type="number" min="0" max="75" value="${Number(p.offsetXPct)||0}"></label>
 <label>프레임 위쪽 (px)<input id="df201Top" data-field="topGap" type="number" min="0" max="200" value="${Number(p.topGap)||0}"></label>
 <label>사진 표시<select id="df201Fit" data-field="fit"><option value="cover" ${p.fit==='cover'?'selected':''}>프레임 채우기</option><option value="contain" ${p.fit!=='cover'?'selected':''}>원본 비율 유지</option></select></label>
 </div><div class="df201-crop-foot"><button id="df201CropReset">↺ 구도 초기화</button><small>사진 드래그: 이동 · 오른쪽 아래 점: 크기 · 마우스휠: 확대</small></div>`;
 $('df201CropDone').onclick=()=>{if(selected.editing)finish();else resetSelection()};
 $('df201ModePhoto').onclick=()=>{selected.mode='photo';selected.editing=true;renderPanel();paint()};
 $('df201ModeFrame').onclick=()=>{selected.mode='frame';selected.editing=true;renderPanel();paint()};
 $('df201CropReset').onclick=()=>{Object.assign(p,{zoom:100,panX:0,panY:0,widthPct:100,offsetXPct:0,topGap:0,height:100,manualHeight:false,fit:'cover'});schedulePreview();renderPanel()};
 pane.querySelectorAll('[data-field]').forEach(inp=>inp.onchange=e=>{
  const k=inp.dataset.field;p[k]=k==='fit'?e.target.value:Number(e.target.value);
  if(k==='height')p.manualHeight=true;
  schedulePreview();renderPanel();
 });
}
async function paint(){
 const serial=++paintSerial,p=photo(),r=ref();if(!p||!r)return;
 r.stage.querySelector('.df201-table-selection')?.remove();
 const f=frameFor(p,r.cell,r.geo.pad);
 const overlay=document.createElement('div');overlay.className='df201-table-selection'+(selected.editing?' is-editing':'');
 overlay.style.cssText=`left:${f.x}px;top:${f.y}px;width:${f.w}px;height:${f.h}px;`;
 const picture=document.createElement('img');picture.className='df201-crop-photo';picture.alt='편집 중인 사진';picture.draggable=false;picture.src=p.src;
 if(selected.editing){overlay.append(picture);}
 const handle=document.createElement('span');handle.className='df201-resize-handle';handle.title=selected.mode==='frame'?'사진 박스 크기 조절':'사진 확대/축소';overlay.append(handle);
 if(selected.editing){const badge=document.createElement('span');badge.className='df201-crop-badge';badge.textContent=selected.mode==='photo'?'사진 이동 · 확대':'프레임 이동 · 크기';overlay.append(badge)}
 r.stage.append(overlay);
 if(selected.editing){
  const im=await loadImage(p.src).catch(()=>null);if(serial!==paintSerial||!overlay.isConnected)return;
  if(im){const placement=window.df1614CellPhotoPlacement?.(im,p,f);if(placement){
   picture.style.cssText=`left:${placement.x-f.x}px;top:${placement.y-f.y}px;width:${placement.w}px;height:${placement.h}px;`;
  }}
  bindDrag(overlay,handle,r,p,f);
 }
}
function bindDrag(el,handle,reference,p,f){
 const drag=(ev,resize)=>{
  if(ev.button!==0)return;ev.preventDefault();ev.stopPropagation();reference.wrapper.draggable=false;
  const factor=reference.canvas.width/Math.max(1,reference.canvas.getBoundingClientRect().width);
  const startX=ev.clientX,startY=ev.clientY,original={...p};
  let raf=0;
  const move=e=>{
   const dx=(e.clientX-startX)*factor,dy=(e.clientY-startY)*factor;
   if(resize){
    if(selected.mode==='photo')p.zoom=clamp((original.zoom??100)+dx*.55,50,500);
    else{const usable=Math.max(20,reference.cell.w-2*f.inset);p.widthPct=clamp((original.widthPct??100)+dx/usable*100,25,100-(original.offsetXPct??0));p.height=clamp((original.height??100)+dy,44,500);p.manualHeight=true;}
   }else if(selected.mode==='photo'){
    p.panX=clamp((original.panX??0)+dx/Math.max(20,f.w)*100,-200,200);
    p.panY=clamp((original.panY??0)+dy/Math.max(20,f.h)*100,-200,200);
   }else{
    const usable=Math.max(20,reference.cell.w-2*f.inset),pct=clamp(original.widthPct??100,25,100);
    p.offsetXPct=clamp((original.offsetXPct??0)+dx/usable*100,0,100-pct);
    p.topGap=clamp((original.topGap??0)+dy,0,200);
   }
   if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint();renderPanel()});
  };
  const end=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);cancelAnimationFrame(raf);reference.wrapper.draggable=true;schedulePreview();};
  window.addEventListener('pointermove',move);window.addEventListener('pointerup',end,{once:true});window.addEventListener('pointercancel',end,{once:true});
 };
 el.addEventListener('pointerdown',e=>{if(e.target.closest('.df201-resize-handle'))return;drag(e,false)});
 handle.addEventListener('pointerdown',e=>drag(e,true));
 el.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();p.zoom=clamp((p.zoom??100)+(e.deltaY<0?8:-8),50,500);paint();renderPanel();},{passive:false});
 el.addEventListener('dblclick',e=>{e.preventDefault();e.stopPropagation();finish()});
}
function select(b,r,c){
 if(!b?.cellImages?.[`r:${r}:${c}`])return;
 if(selected.blockId!==b.id||selected.r!==r||selected.c!==c){selected.editing=false;selected.mode='photo';}
 selected.blockId=b.id;selected.r=r;selected.c=c;
 renderPanel();paint();
}
function open(b,r,c){select(b,r,c);selected.editing=true;selected.mode='photo';renderPanel();paint();}
function finish(){selected.editing=false;renderPanel();schedulePreview()}
window.df201SelectTablePhoto=select;
window.df1614OpenTablePhotoCrop=open;
const prev=window.renderPreview;
window.renderPreview=async function(...args){const result=await prev.apply(this,args);if(selected.blockId){const r=ref();if(r)await paint();else resetSelection();}return result};
const previousProps=window.renderProps;
window.renderProps=function(...args){const result=previousProps.apply(this,args);const b=block();if(b&&state.selected===b.id)renderPanel();return result;};
})();
