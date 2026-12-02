/* DetailFlow v1.6.14 — ordinary-table clipping frame and image pan/zoom editor. */
(()=>{
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,Number(n)||0));
let current=null;
const val=(o,k,def)=>Number.isFinite(Number(o?.[k]))&&o?.[k]!==undefined?Number(o[k]):def;
function close(commit=true){
 if(!current)return;
 const {modal,photo,before}=current;
 if(!commit)Object.assign(photo,before);
 modal.remove();current=null;schedulePreview();
}
async function open(b,r,c){
 close();
 const photo=b?.cellImages?.[`r:${r}:${c}`];if(!photo?.src)return;
 const geo=window.df1613TableGeometry?.(b,Number(state.width)||860);
 const cell=geo?.cells?.find(v=>v.r===r&&v.c===c&&!v.head);
 if(!cell)return;
 let source;
 try{source=await loadImage(photo.src)}catch(e){toast('셀 사진을 읽을 수 없습니다.','error');return}
 const before={...photo},modal=document.createElement('div');modal.className='df1614-crop-mask';
 modal.innerHTML=`<section class="df1614-crop-panel" role="dialog" aria-modal="true" aria-label="일반표 사진 클리핑 마스크 편집">
  <header><strong>▧ 표 사진 · ${r+1}행 ${c+1}열 구도 편집</strong><button type="button" data-command="cancel" aria-label="취소">×</button></header>
  <p>사진을 드래그하면 내부 이미지가 이동합니다. ‘프레임 이동’으로 전환하면 표 셀 안에서 사진 박스를 이동할 수 있습니다. 오른쪽 아래 모서리에서는 프레임 크기를 조절할 수 있습니다.</p>
  <div class="df1614-crop-modes"><button type="button" data-mode="photo" class="active">사진 내부 이동</button><button type="button" data-mode="frame">사진 프레임 이동</button></div>
  <div class="df1614-crop-stage"><div class="df1614-crop-cell"><div class="df1614-crop-frame"><img draggable="false" alt="클리핑 마스크 사진"/><span class="df1614-crop-resize" title="끌어서 사진 프레임 크기 변경">◢</span></div><div class="df1614-crop-caption"></div></div></div>
  <div class="df1614-crop-fields">
   <label>박스 가로폭 (%)<input data-field="widthPct" type="number" min="25" max="100" step="1" /></label>
   <label>박스 높이 (px)<input data-field="height" type="number" min="44" max="500" step="1" /></label>
   <label>박스 좌측 위치 (%)<input data-field="offsetXPct" type="number" min="0" max="100" step="1" /></label>
   <label>박스 위쪽 여백 (px)<input data-field="topGap" type="number" min="0" max="200" step="1" /></label>
   <label>이미지 채움 방식<select data-field="fit"><option value="contain">전체 표시</option><option value="cover">빈 공간 없이 채우기</option></select></label>
   <label>사진 확대 (%)<input data-field="zoom" type="number" min="50" max="500" step="5" /></label>
  </div>
  <label class="df1614-crop-zoom">사진 확대 <input type="range" data-zoom-range min="50" max="500" step="5" value="100"><output>100%</output></label>
  <footer><button type="button" data-command="reset">↺ 구도 초기화</button><span></span><button type="button" data-command="cancel">취소</button><button type="button" data-command="done" class="primary">✓ 적용</button></footer>
 </section>`;
 document.body.append(modal);
 const cellPreview=modal.querySelector('.df1614-crop-cell'),stage=modal.querySelector('.df1614-crop-stage'),frame=modal.querySelector('.df1614-crop-frame'),image=frame.querySelector('img');
 const caption=modal.querySelector('.df1614-crop-caption'),zoomRange=modal.querySelector('[data-zoom-range]');
 image.src=photo.src;
 let mode='photo',drag=null;
 const fields={};for(const input of modal.querySelectorAll('[data-field]'))fields[input.dataset.field]=input;
 const widthPx=Math.min(400,Math.max(180,cell.w));const scale=widthPx/cell.w;
 cellPreview.style.width=`${widthPx}px`;cellPreview.style.height=`${Math.max(115,Math.min(430,cell.h*scale))}px`;
 stage.scrollTop=0;
 caption.textContent=String(b.rows?.[r]?.[c]||'');
 function normalize(){
  photo.widthPct=clamp(val(photo,'widthPct',100),25,100);
  photo.height=clamp(val(photo,'height',100),44,500);
  photo.offsetXPct=clamp(val(photo,'offsetXPct',0),0,100-photo.widthPct);
  photo.topGap=clamp(val(photo,'topGap',0),0,200);
  photo.zoom=clamp(val(photo,'zoom',100),50,500);
  photo.panX=clamp(val(photo,'panX',0),-200,200);photo.panY=clamp(val(photo,'panY',0),-200,200);
  photo.fit=photo.fit==='cover'?'cover':'contain';
 }
 function paint(syncInputs=true){
  normalize();
  // Same geometry as canvas/JPG rendering; offsets are relative to each cell.
  const viewCell={x:0,y:0,w:cell.w,h:cell.h},box=window.df1614CellPhotoFrame(photo,viewCell,geo.pad),draw=window.df1614CellPhotoPlacement(source,photo,box);
  frame.style.left=`${box.x*scale}px`;frame.style.top=`${box.y*scale}px`;
  frame.style.width=`${box.w*scale}px`;frame.style.height=`${box.h*scale}px`;
  image.style.left=`${(draw.x-box.x)*scale}px`;image.style.top=`${(draw.y-box.y)*scale}px`;
  image.style.width=`${draw.w*scale}px`;image.style.height=`${draw.h*scale}px`;
  caption.style.top=`${Math.min((box.y+box.h+8)*scale,cellPreview.offsetHeight-23)}px`;
  zoomRange.value=String(photo.zoom);modal.querySelector('output').textContent=photo.zoom+'%';
  if(syncInputs)for(const [key,input] of Object.entries(fields))input.value=String(photo[key]??(key==='fit'?'contain':''));
  schedulePreview();
 }
 function pointDiff(e){return {dx:(e.clientX-drag.x)/scale,dy:(e.clientY-drag.y)/scale}}
 frame.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;e.preventDefault();e.stopPropagation();
  const resize=!!e.target.closest('.df1614-crop-resize');
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,values:{...photo},operation:resize?'resize':mode};
  frame.setPointerCapture(e.pointerId);frame.classList.add('dragging');
 });
 frame.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  e.preventDefault();const {dx,dy}=pointDiff(e),initial=drag.values;
  const available=cell.w-2*Math.min(12,Math.max(5,geo.pad*.45));
  if(drag.operation==='resize'){
   photo.widthPct=clamp(val(initial,'widthPct',100)+dx/available*100,25,100-val(initial,'offsetXPct',0));
   photo.height=clamp(val(initial,'height',100)+dy,44,500);
  }else if(drag.operation==='frame'){
   photo.offsetXPct=clamp(val(initial,'offsetXPct',0)+dx/available*100,0,100-val(initial,'widthPct',100));
   photo.topGap=clamp(val(initial,'topGap',0)+dy,0,200);
  }else{
   const fw=available*val(initial,'widthPct',100)/100;
   photo.panX=clamp(val(initial,'panX',0)+dx/fw*100,-200,200);
   photo.panY=clamp(val(initial,'panY',0)+dy/Math.max(44,val(initial,'height',100))*100,-200,200);
  }
  paint();
 });
 const finish=e=>{if(drag&&e.pointerId===drag.id){drag=null;frame.classList.remove('dragging');try{frame.releasePointerCapture(e.pointerId)}catch(_){}}};
 frame.addEventListener('pointerup',finish);frame.addEventListener('pointercancel',finish);
 frame.addEventListener('wheel',e=>{e.preventDefault();photo.zoom=clamp(val(photo,'zoom',100)+(e.deltaY<0?10:-10),50,500);paint()},{passive:false});
 for(const input of Object.values(fields))input.addEventListener('input',()=>{const key=input.dataset.field;photo[key]=key==='fit'?input.value:Number(input.value);paint(false)});
 zoomRange.addEventListener('input',()=>{photo.zoom=Number(zoomRange.value);paint()});
 modal.querySelectorAll('[data-mode]').forEach(btn=>btn.addEventListener('click',()=>{mode=btn.dataset.mode;modal.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('active',x===btn));frame.dataset.mode=mode}));
 modal.addEventListener('click',e=>{
  const cmd=e.target.closest('[data-command]')?.dataset.command;
  if(cmd==='done')close(true);else if(cmd==='cancel')close(false);
  else if(cmd==='reset'){Object.assign(photo,{widthPct:100,height:100,offsetXPct:0,topGap:0,zoom:100,panX:0,panY:0,fit:'contain'});paint()}
  else if(e.target===modal)close(true);
 });
 const listener=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();document.removeEventListener('keydown',listener,true);close(false)}};
 document.addEventListener('keydown',listener,true);
 const oldClose=close;
 // Remove the escape handler once the dialog is closed.
 const observer=new MutationObserver(()=>{if(!modal.isConnected){document.removeEventListener('keydown',listener,true);observer.disconnect()}});
 observer.observe(document.body,{childList:true});
 current={b,r,c,photo,before,modal};paint();
}
window.df1614OpenTablePhotoCrop=open;
})();
