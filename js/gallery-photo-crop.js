/* DetailFlow v1.6.5.88 — photo/specification image-only clipping-mask editor */
(()=>{
'use strict';
let active=null;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const limitZoom=v=>Math.round(clamp(Number(v)||100,25,500));
function closeCrop(options={}){
 const editor=active;if(!editor)return;
 active=null;
 const {panel,zone,box,wrapper,originalWrapperDraggable,originalBoxDraggable,dirty}=editor;
 panel.remove();zone.querySelector('.df-gallery-crop-view')?.remove();
 zone.classList.remove('df-gallery-photo-zone-editing');box.classList.remove('df-gallery-item-cropping');
 wrapper.draggable=originalWrapperDraggable;box.draggable=originalBoxDraggable;
 document.removeEventListener('pointerdown',editor.outside,true);
 document.removeEventListener('keydown',editor.escape,true);
 window.removeEventListener('resize',editor.positionControls);
 editor.scroller?.removeEventListener('scroll',editor.positionControls);
 if(options.refresh!==false&&dirty&&wrapper.isConnected) schedulePreview();
}
window.dfCloseGalleryPhotoCrop=closeCrop;
function positionPanel(editor){
 const rect=editor.zone.getBoundingClientRect();const panel=editor.panel;
 if(!editor.zone.isConnected){closeCrop({refresh:false});return}
 const panelW=Math.min(300,window.innerWidth-24),panelH=panel.offsetHeight||174;
 const x=clamp(rect.right+12,12,Math.max(12,window.innerWidth-panelW-12));
 const y=clamp(rect.top,12,Math.max(12,window.innerHeight-panelH-12));
 panel.style.left=`${x}px`;panel.style.top=`${y}px`;
}
async function openCrop({wrapper,box,zone,b,item,index,canvas}){
 closeCrop();
 if(!item?.src)return;
 if(state.selected!==b.id)selectBlock(b.id);
 let source;
 try{source=await loadImage(item.src)}catch(err){toast('사진을 읽을 수 없습니다.','error');return}
 if(!zone.isConnected)return;
 const image=document.createElement('img');image.src=item.src;image.alt='편집 중인 사진';image.draggable=false;
 const view=document.createElement('div');view.className='df-gallery-crop-view';view.append(image);zone.append(view);
 const panel=document.createElement('div');panel.className='df-gallery-crop-panel';panel.setAttribute('role','group');panel.setAttribute('aria-label','사진 마스크 크기와 위치 조절');
 panel.innerHTML=`<div class="df-gallery-crop-panel-header"><strong>▧ ${index+1}번 사진 · 구도 편집</strong><button type="button" data-crop-action="done" aria-label="사진 구도 편집 완료">✓ 완료</button></div><p>사진을 드래그해 위치를 이동하고, 마우스 휠이나 슬라이더로 확대·축소합니다. 바깥 사진 틀과 규격표는 그대로 유지됩니다.</p><div class="df-gallery-crop-zoom"><label for="dfGalleryCropSlider">사진 확대</label><input id="dfGalleryCropSlider" type="range" min="25" max="500" step="1"><output class="df-gallery-crop-percent">100%</output></div><div class="df-gallery-crop-panel-footer"><button type="button" data-crop-action="reset">↺ 원래 구도</button><button type="button" data-crop-action="done">완료</button></div>`;
 document.body.append(panel);
 const slider=panel.querySelector('input[type="range"]'),percent=panel.querySelector('output');
 const originalWrapperDraggable=wrapper.draggable,originalBoxDraggable=box.draggable;
 wrapper.draggable=false;box.draggable=false;zone.classList.add('df-gallery-photo-zone-editing');box.classList.add('df-gallery-item-cropping');
 const editor={wrapper,box,zone,b,item,index,canvas,source,image,view,panel,slider,percent,dirty:false,originalWrapperDraggable,originalBoxDraggable,scroller:document.getElementById('previewScroll')};
 active=editor;
 function paint(){
  if(active!==editor)return;
  // offsetWidth is untransformed CSS layout width and correctly reflects all preview zoom levels.
  const width=Math.max(1,zone.clientWidth),height=Math.max(1,zone.clientHeight);
  const g=window.dfGalleryPhotoCropGeometry(source,0,0,width,height,b.imageFit==='contain'?'contain':'cover',item.photoPosition||'center',item);
  image.style.left=`${g.x}px`;image.style.top=`${g.y}px`;image.style.width=`${g.w}px`;image.style.height=`${g.h}px`;
  slider.value=String(limitZoom(item.photoCropZoom));percent.textContent=`${slider.value}%`;
 }
 function setPan(nextX,nextY){
  const width=Math.max(1,zone.clientWidth),height=Math.max(1,zone.clientHeight);
  item.photoCropX=clamp(nextX,-5,5);item.photoCropY=clamp(nextY,-5,5);
  // Persist exactly the bounded location being displayed, so later zoom steps are predictable.
  const g=window.dfGalleryPhotoCropGeometry(source,0,0,width,height,b.imageFit==='contain'?'contain':'cover',item.photoPosition||'center',item);
  item.photoCropX=(g.x-g.baseX)/width;item.photoCropY=(g.y-g.baseY)/height;
  editor.dirty=true;paint();
 }
 function setZoom(value){
  item.photoCropZoom=limitZoom(value);editor.dirty=true;
  setPan(Number(item.photoCropX)||0,Number(item.photoCropY)||0);
 }
 paint();
 // The gallery item itself remains non-draggable until editing ends, avoiding accidental reorders.
 let dragging=null;
 view.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  e.preventDefault();e.stopPropagation();
  dragging={id:e.pointerId,x:e.clientX,y:e.clientY,ox:Number(item.photoCropX)||0,oy:Number(item.photoCropY)||0};
  view.setPointerCapture(e.pointerId);view.classList.add('dragging');
 });
 view.addEventListener('pointermove',e=>{
  if(!dragging||dragging.id!==e.pointerId)return;
  e.preventDefault();e.stopPropagation();
  const r=zone.getBoundingClientRect();
  setPan(dragging.ox+(e.clientX-dragging.x)/Math.max(1,r.width),dragging.oy+(e.clientY-dragging.y)/Math.max(1,r.height));
 });
 const finish=e=>{if(dragging&&e.pointerId===dragging.id){dragging=null;view.classList.remove('dragging');try{view.releasePointerCapture(e.pointerId)}catch(_){}}};
 view.addEventListener('pointerup',finish);view.addEventListener('pointercancel',finish);
 view.addEventListener('click',e=>e.stopPropagation());view.addEventListener('dblclick',e=>{e.stopPropagation();e.preventDefault()});
 view.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();setZoom((Number(item.photoCropZoom)||100)+(e.deltaY<0?10:-10))},{passive:false});
 slider.addEventListener('input',e=>setZoom(e.target.value));
 panel.addEventListener('click',e=>{
  const action=e.target.closest('[data-crop-action]')?.dataset.cropAction;
  if(action==='reset'){item.photoCropZoom=100;item.photoCropX=0;item.photoCropY=0;editor.dirty=true;paint();}
  else if(action==='done')closeCrop();
 });
 editor.outside=e=>{if(active!==editor)return;if(!zone.contains(e.target)&&!panel.contains(e.target))closeCrop()};
 editor.escape=e=>{if(active!==editor)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeCrop()}};
 editor.positionControls=()=>positionPanel(editor);
 document.addEventListener('pointerdown',editor.outside,true);
 document.addEventListener('keydown',editor.escape,true);
 window.addEventListener('resize',editor.positionControls);
 editor.scroller?.addEventListener('scroll',editor.positionControls,{passive:true});
 positionPanel(editor);
}
window.dfOpenGalleryPhotoCrop=openCrop;
})();
