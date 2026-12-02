/* DetailFlow v1.6.5.71 — Photoshop/PowerPoint-style multi-layer composition,
   non-destructive old image block conversion, and spreadsheet range fill. */
(()=>{
'use strict';
const clamp=(n,min,max)=>Math.max(min,Math.min(max,Number(n)||0));
const uid68=()=>('layer'+Math.random().toString(36).slice(2,10));
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const validHex=s=>/^#[0-9a-f]{6}$/i.test(s||'');
let activeTextEdit=null;
let cropEditing=null; // Ephemeral UI mode; not stored in project files.
function isCropping(b,l){return !!(cropEditing&&cropEditing.blockId===b.id&&cropEditing.layerId===l.id)}
function photoPlacement(l,nw,nh){
 const fw=Math.max(1,Number(l.w)||1),fh=Math.max(1,Number(l.h)||1), iw=Math.max(1,nw),ih=Math.max(1,nh);
 const zoom=clamp(l.cropZoom??100,100,400);
 const angle=(Number(l.cropRotation)||0)*Math.PI/180;
 // Cover the unrotated frame even after turning the original image: no empty clipped corners.
 const needW=Math.abs(Math.cos(angle))*fw+Math.abs(Math.sin(angle))*fh;
 const needH=Math.abs(Math.sin(angle))*fw+Math.abs(Math.cos(angle))*fh;
 const factor=Math.max(needW/iw,needH/ih)*(zoom/100);
 const dw=iw*factor,dh=ih*factor,limX=Math.max(0,(dw-needW)/2),limY=Math.max(0,(dh-needH)/2);
 const px=clamp(Number(l.cropX)||0,-limX,limX),py=clamp(Number(l.cropY)||0,-limY,limY);
 return {x:(fw-dw)/2+px,y:(fh-dh)/2+py,w:dw,h:dh,px,py,limX,limY,zoom};
}
function deleteLayer(b,id){
 if(b?.type!=='designCanvas'||!b.layers?.some(l=>l.id===id))return false;
 b.layers=b.layers.filter(l=>l.id!==id);b.selectedLayerId=null;
 if(cropEditing?.blockId===b.id&&cropEditing.layerId===id)cropEditing=null;
 render();return true;
}
function deleteSelectedLayer(){
 const b=current();return b?.type==='designCanvas'&&b.selectedLayerId?deleteLayer(b,b.selectedLayerId):false;
}

// v1.6.5.76: real vector shapes, not pasted raster stickers.
const shapeChoices=[
 ['rect','▭','사각형'],['rounded','▢','둥근 사각형'],['pill','▱','알약형'],
 ['ellipse','◯','타원'],['circle','●','원'],['triangle','△','삼각형'],
 ['diamond','◇','마름모'],['pentagon','⬟','오각형'],['hexagon','⬡','육각형'],
 ['star','★','별 5각'],['star8','✴','별 8각'],['arrowRight','➜','오른쪽 화살표'],
 ['arrowLeft','⬅','왼쪽 화살표'],['chevron','❯','꺾인 화살표'],
 ['speech','▢','말풍선'],['heart','♥','하트']
];
const shapeName=id=>shapeChoices.find(a=>a[0]===id)?.[2]||'도형';
function layerNewShape(shape='rounded',x=130,y=100){return {id:uid68(),type:'shape',name:shapeName(shape),shape,text:'여기에 문구를 입력하세요',x,y,w:340,h:180,rotation:0,fill:'#E8F5F4',noFill:false,stroke:'#168777',strokeWidth:2,padding:16,fontFamily:'default',fontSize:29,fontWeight:700,color:'#23404B',align:'center',lineHeight:1.25,letterSpacing:0,underline:false,textIndent:0,richHtml:''}}
function shapePath(ctx,kind,w,h){
 const poly=points=>{ctx.moveTo(points[0][0]*w,points[0][1]*h);for(const [x,y] of points.slice(1))ctx.lineTo(x*w,y*h);ctx.closePath()};
 ctx.beginPath();
 if(kind==='rounded'||kind==='pill'){const r=kind==='pill'?Math.min(w,h)/2:Math.min(w,h)*.14;if(typeof ctx.roundRect==='function')ctx.roundRect(0,0,w,h,r);else ctx.rect(0,0,w,h)}
 else if(kind==='ellipse'){ctx.ellipse(w/2,h/2,Math.max(1,w/2),Math.max(1,h/2),0,0,Math.PI*2)}
 else if(kind==='circle'){const r=Math.min(w,h)/2;ctx.arc(w/2,h/2,r,0,Math.PI*2)}
 else if(kind==='triangle'){poly([[.5,.02],[.99,.98],[.01,.98]])}
 else if(kind==='diamond'){poly([[.5,0],[1,.5],[.5,1],[0,.5]])}
 else if(kind==='pentagon'){poly([[.5,0],[.99,.39],[.81,.98],[.19,.98],[.01,.39]])}
 else if(kind==='hexagon'){poly([[.24,.02],[.76,.02],[1,.5],[.76,.98],[.24,.98],[0,.5]])}
 else if(kind==='arrowRight'){poly([[0,.24],[.62,.24],[.62,0],[1,.5],[.62,1],[.62,.76],[0,.76]])}
 else if(kind==='arrowLeft'){poly([[.38,0],[.38,.24],[1,.24],[1,.76],[.38,.76],[.38,1],[0,.5]])}
 else if(kind==='chevron'){poly([[0,0],[.56,0],[1,.5],[.56,1],[0,1],[.4,.5]])}
 else if(kind==='speech'){poly([[.12,.04],[.88,.04],[.98,.18],[.98,.7],[.86,.84],[.38,.84],[.18,1],[.22,.84],[.12,.84],[.02,.7],[.02,.18]])}
 else if(kind==='heart'){ctx.moveTo(w*.5,h*.93);ctx.bezierCurveTo(-w*.1,h*.49,w*.04,-h*.12,w*.48,h*.23);ctx.bezierCurveTo(w*.96,-h*.12,w*1.1,h*.49,w*.5,h*.93);ctx.closePath()}
 else if(kind==='star'||kind==='star8'){
  const points=kind==='star8'?8:5;for(let i=0;i<points*2;i++){const a=-Math.PI/2+i*Math.PI/points,r=i%2?0.43:0.98,x=w/2+Math.cos(a)*(w/2)*r,y=h/2+Math.sin(a)*(h/2)*r;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)}ctx.closePath();
 }
 else ctx.rect(0,0,w,h);
}
function shapeTextInsets(layer){
 const p=Math.min(Math.min(layer.w,layer.h)/3,Math.max(0,Number(layer.padding)||0));
 if(['diamond','triangle','star','star8','heart','chevron'].includes(layer.shape))return {x:layer.w*.23,y:layer.h*.25,w:layer.w*.54,h:layer.h*.46};
 if(layer.shape==='speech')return {x:p+9,y:p,w:Math.max(10,layer.w-2*p-18),h:Math.max(10,layer.h-2*p-layer.h*.12)};
 if(layer.shape==='circle')return {x:Math.max(p,layer.w*.17),y:Math.max(p,layer.h*.17),w:Math.max(10,layer.w-2*Math.max(p,layer.w*.17)),h:Math.max(10,layer.h-2*Math.max(p,layer.h*.17))};
 return {x:p,y:p,w:Math.max(10,layer.w-2*p),h:Math.max(10,layer.h-2*p)};
}
function paintDesignShape(ctx,l,drawText=true){
 ctx.save();ctx.translate(l.x+l.w/2,l.y+l.h/2);ctx.rotate((Number(l.rotation)||0)*Math.PI/180);ctx.translate(-l.w/2,-l.h/2);
 shapePath(ctx,l.shape||'rounded',l.w,l.h);
 if(!l.noFill){ctx.fillStyle=validHex(l.fill)?l.fill:'#E8F5F4';ctx.fill();}
 if((Number(l.strokeWidth)||0)>0){ctx.strokeStyle=validHex(l.stroke)?l.stroke:'#168777';ctx.lineWidth=Math.max(0,Math.min(30,Number(l.strokeWidth)||0));ctx.stroke()}
 if(drawText&&String(l.text||'').trim()){
  const box=shapeTextInsets(l);ctx.save();shapePath(ctx,l.shape||'rounded',l.w,l.h);ctx.clip();ctx.translate(box.x,box.y);paintDesignText(ctx,{...l,w:box.w,h:box.h});ctx.restore();
 }
 ctx.restore();
}

const makeNew=()=>({id:uid(),type:'designCanvas',name:'사진·글자 자유 캔버스',canvasHeight:510,background:'#ffffff',layers:[],selectedLayerId:null});
const layerNewImage=(src,name='사진',x=35,y=50,w=385,h=285)=>({id:uid68(),type:'image',src,name,x,y,w,h,opacity:100,rotation:0,cropZoom:100,cropX:0,cropY:0,cropRotation:0});
const layerNewText=(x=60,y=60)=>({id:uid68(),type:'text',name:'새 텍스트',text:'여기에 문구를 입력하세요',x,y,w:470,h:85,fontFamily:'default',fontSize:38,fontWeight:700,color:'#253c50',align:'center',lineHeight:1.35,letterSpacing:0,underline:false,textIndent:0,richHtml:''});
const current=()=>state.blocks.find(b=>b.id===state.selected);
const blockById=id=>state.blocks.find(b=>b.id===id);
const selectedLayer=b=>b.layers.find(l=>l.id===b.selectedLayerId)||null;
// v1.6.13: layer-level clipboard. Plain text/input editing retains native shortcuts.
let copiedLayer=null,pasteSequence=0;
const cloneLayer=layer=>JSON.parse(JSON.stringify(layer));
function copyCurrentLayer(){
 const b=current(),layer=b?.type==='designCanvas'?selectedLayer(b):null;
 if(!layer)return false;
 copiedLayer=cloneLayer(layer);pasteSequence=0;
 toast('선택한 '+(layer.type==='image'?'사진':layer.type==='shape'?'도형':'텍스트')+' 레이어를 복사했습니다.','success');
 return true;
}
function pasteLayer(){
 const b=current();if(b?.type!=='designCanvas'||!copiedLayer)return false;
 schema(b);
 if(b.layers.length>=80){toast('레이어는 최대 80개까지 추가할 수 있습니다.','error');return true}
 pasteSequence++;
 const layer=cloneLayer(copiedLayer),offset=22*pasteSequence;
 layer.id=uid68();layer.name=(layer.name||'레이어')+' 복사';
 layer.x=Math.max(0,Math.min(Math.max(0,(state.width||860)-layer.w),Number(layer.x||0)+offset));
 layer.y=Math.max(0,Math.min(Math.max(0,b.canvasHeight-layer.h),Number(layer.y||0)+offset));
 b.layers.push(layer);b.selectedLayerId=layer.id;
 render();toast('선택한 레이어를 붙여넣었습니다.','success');return true;
}
const nativeTyping=e=>{
 const el=e.target;
 return !!(el instanceof Element&&(el.isContentEditable||el.closest('input,textarea,select,[contenteditable],.df75-design-text-editor,[role="textbox"]')));
};
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.isComposing||e.altKey||e.shiftKey||(!e.ctrlKey&&!e.metaKey)||nativeTyping(e))return;
 if(current()?.type!=='designCanvas')return;
 if(e.key.toLowerCase()==='c'&&selectedLayer(current())){
  if(copyCurrentLayer()){e.preventDefault();e.stopImmediatePropagation()}
 }else if(e.key.toLowerCase()==='v'&&copiedLayer){
  if(pasteLayer()){e.preventDefault();e.stopImmediatePropagation()}
 }
},true);

function schema(b){
 if(!Array.isArray(b.layers))b.layers=[];
 b.canvasHeight=clamp(b.canvasHeight||510,150,3000);
 if(!validHex(b.background))b.background='#ffffff';
 b.layers=b.layers.filter(l=>l&&['image','text','shape'].includes(l.type)).slice(0,80);
 for(const l of b.layers){
  l.x=Number(l.x)||0;l.y=Number(l.y)||0;l.w=clamp(l.w||260,24,10000);l.h=clamp(l.h||160,24,10000);l.rotation=clamp(l.rotation||0,-180,180);
  if(l.type==='shape'){if(!shapeChoices.some(a=>a[0]===l.shape))l.shape='rounded';if(!validHex(l.fill))l.fill='#E8F5F4';l.noFill=!!l.noFill;if(!validHex(l.stroke))l.stroke='#168777';l.strokeWidth=clamp(l.strokeWidth??2,0,30);l.padding=clamp(l.padding??16,0,100);}
  if(l.type==='image'){
   l.cropZoom=clamp(l.cropZoom??100,100,400);
   l.cropX=Number.isFinite(Number(l.cropX))?Number(l.cropX):0;
   l.cropY=Number.isFinite(Number(l.cropY))?Number(l.cropY):0;
   l.cropRotation=clamp(l.cropRotation??0,-180,180);
  }
 }
 return b;
}
function fromImage(b){const old={...b},W=state.width||860;const h=clamp(old.frameHeight||Math.round(W*.55),150,3000);Object.assign(b,{type:'designCanvas',name:old.name||'사진 자유 배치',canvasHeight:h,background:'#ffffff',layers:old.src?[layerNewImage(old.src,old.name,Math.max(0,(W-(old.frameWidth||W))/2),0,Math.min(W,old.frameWidth||W),h)]:[],selectedLayerId:null});b.selectedLayerId=b.layers[0]?.id||null;return b}
function placeImage(b,src,name){schema(b);const W=state.width||860,H=b.canvasHeight;const last=[...b.layers].reverse().find(l=>l.type==='image');let w=360,h=260,x=40,y=50;
 if(last){x=last.x+last.w+12;y=last.y;if(x+w>W-10){x=40;y=last.y+last.h+12}if(y+h>H){b.canvasHeight=clamp(y+h+35,150,3000)}}
 const layer=layerNewImage(src,name,x,y,w,h);b.layers.push(layer);b.selectedLayerId=layer.id;return layer}
async function promptImages(b){const input=document.createElement('input');input.type='file';input.accept='image/png,image/jpeg,image/webp,image/gif';input.multiple=true;input.onchange=async()=>{for(const f of input.files||[]){if(!f.type.startsWith('image/'))continue;placeImage(b,await fileToDataURL(f),f.name)}state.selected=b.id;render()};input.click()}
function designRichRuns(l){
 const normalized={content:String(l.text||''),richHtml:String(l.richHtml||''),fontFamily:l.fontFamily||'default',fontSize:l.fontSize||38,fontWeight:l.fontWeight||700,textColor:l.color||'#253c50',underline:!!l.underline,lineHeight:l.lineHeight||1.35,letterSpacing:l.letterSpacing||0};
 return typeof parseRichRuns==='function'?parseRichRuns(normalized):[{text:normalized.content,family:normalized.fontFamily,size:normalized.fontSize,weight:normalized.fontWeight,color:normalized.textColor,lineHeight:normalized.lineHeight,letterSpacing:normalized.letterSpacing}];
}
function paintDesignText(ctx,l){
 const runs=designRichRuns(l),lines=[],current=[];let width=0,height=Number(l.fontSize)||38;
 const baseSize=clamp(l.fontSize||38,8,180),leading=clamp(l.lineHeight||1.35,.8,3);
 const commit=(wrapped=false)=>{lines.push({chars:current.splice(0),width,height:Math.max(baseSize,height)*leading,wrapped});width=0;height=baseSize};
 for(const run of runs){const size=clamp(run.size||baseSize,8,180),weight=clamp(run.weight||l.fontWeight||700,100,900),font=`${weight} ${size}px ${resolveFont(run.family||l.fontFamily||'default')}`;ctx.font=font;
   for(const ch of String(run.text||'')){if(ch==='\r')continue;if(ch==='\n'){commit();continue}const spacing=clamp(run.letterSpacing??l.letterSpacing??0,-5,20),adv=ctx.measureText(ch).width+spacing;
    if(width+adv>l.w&&current.length)commit(true);current.push({ch,adv,size,font,color:run.color||l.color,underline:!!run.underline});width+=adv;height=Math.max(height,size);
   }
 }
 if(current.length||!lines.length)commit();let yy=l.type==='shape'?Math.max(0,(l.h-lines.reduce((v,line)=>v+line.height,0))/2):0;
 for(const line of lines){if(yy>=l.h)break;let xx=l.align==='right'?l.w-line.width:l.align==='center'?(l.w-line.width)/2:0;
  const gaps=l.align==='justify'&&line.wrapped?line.chars.map((ch,i)=>ch.ch===' '?i:-1).filter(i=>i>=0):[];
  const spread=gaps.length?Math.max(0,l.w-line.width)/gaps.length:0;
  for(const ch of line.chars){ctx.font=ch.font;ctx.fillStyle=ch.color||'#253c50';ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText(ch.ch,xx,yy+(line.height-ch.size)/2);if(ch.underline){ctx.beginPath();ctx.lineWidth=Math.max(1,ch.size*.05);ctx.strokeStyle=ch.color||'#253c50';ctx.moveTo(xx,yy+ch.size*1.05);ctx.lineTo(xx+ch.adv,yy+ch.size*1.05);ctx.stroke()}xx+=ch.adv+(ch.ch===' '?spread:0)}
  yy+=line.height;
 }
}
function fitDesignTextLayer(b,l){
 if(l?.type!=='text')return false;
 const size=clamp(l.fontSize||38,8,180),line=clamp(l.lineHeight||1.35,.8,3);
 const parts=String(l.text||'').split('\n');
 const measure=document.createElement('canvas').getContext('2d');measure.font=`${clamp(l.fontWeight||700,100,900)} ${size}px ${resolveFont(l.fontFamily||'default')}`;
 let lines=0;
 for(const part of parts){const width=measure.measureText(part).width+Math.max(0,part.length-1)*Math.max(0,Number(l.letterSpacing)||0);lines+=Math.max(1,Math.ceil(width/Math.max(35,l.w-8)))}
 const target=Math.ceil(lines*size*line+10);
 if(target<=l.h)return false;
 l.h=clamp(target,35,3000);
 if(l.y+l.h+12>b.canvasHeight)b.canvasHeight=clamp(l.y+l.h+12,150,3000);
 const item=[...document.querySelectorAll('#previewPaper .df68-layer')].find(el=>el.dataset.layerId===l.id);if(item)setPosition(item,l,b);
 return true;
}
function syncDesignEditor(b,l,editor){
 if(!editor)return;
 l.richHtml=typeof safeRichMarkup==='function'?safeRichMarkup(editor.innerHTML):editor.innerHTML;
 l.text=editor.innerText.replace(/\r/g,'');
 if(fitDesignTextLayer(b,l)){const item=editor.closest('.df68-layer');if(item)setPosition(item,l,b);}
 const field=document.getElementById('df68Text');if(field&&selectedLayer(b)?.id===l.id&&document.activeElement!==field)field.value=l.text;
 const popupField=document.getElementById('df75LayerTextArea');if(popupField&&document.activeElement!==popupField)popupField.value=l.text;
}
function syncDesignCanvasPreview(b){
 const wrap=[...document.querySelectorAll('#previewPaper .preview-unit')].find(el=>el.dataset.blockId===b.id),canvas=wrap?.querySelector('canvas');if(!canvas)return;
 drawCanvas(b,state.width||860,true).then(next=>{if(!canvas.isConnected)return;const ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(next,0,0)}).catch(console.warn);
}
function openDesignTextEditor(b,l,item){
 if(!item?.isConnected)return;
 const existing=item.querySelector('.df75-design-text-editor');if(existing){existing.focus();return existing}
 activeTextEdit={blockId:b.id,layerId:l.id};
 const edit=document.createElement('div');edit.className='df75-design-text-editor';edit.contentEditable='true';edit.dataset.richEditor='true';edit.dataset.layerId=l.id;edit.setAttribute('role','textbox');edit.setAttribute('aria-multiline','true');edit.setAttribute('aria-label','캔버스 텍스트 직접 수정');
 edit.innerHTML=typeof safeRichMarkup==='function'?safeRichMarkup(l.richHtml,l.text):E(l.text).replace(/\n/g,'<br>');
 const scale=item.getBoundingClientRect().width/Math.max(1,l.w);if(l.type==='shape'){const box=shapeTextInsets(l);edit.classList.add('df76-shape-text-editor');edit.style.left=(box.x/l.w*100)+'%';edit.style.right='auto';edit.style.top=(box.y/l.h*100)+'%';edit.style.bottom='auto';edit.style.width=(box.w/l.w*100)+'%';edit.style.height=(box.h/l.h*100)+'%';edit.style.display='grid';edit.style.alignContent='center';edit.style.padding='0';}edit.style.fontFamily=resolveFont(l.fontFamily||'default');edit.style.fontSize=(Number(l.fontSize||38)*scale)+'px';edit.style.fontWeight=String(l.fontWeight||700);edit.style.color=l.color||'#253c50';edit.style.textAlign=l.align||'center';edit.style.lineHeight=String(l.lineHeight||1.35);edit.style.letterSpacing=((Number(l.letterSpacing)||0)*scale)+'px';edit.style.textIndent=((Number(l.textIndent)||0)*scale)+'px';
 item.append(edit);
 edit.addEventListener('pointerdown',e=>e.stopPropagation());edit.addEventListener('click',e=>e.stopPropagation());edit.addEventListener('dblclick',e=>e.stopPropagation());
 edit.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();syncDesignEditor(b,l,edit);edit.blur();edit.remove();if(activeTextEdit?.blockId===b.id&&activeTextEdit?.layerId===l.id)activeTextEdit=null;item.focus({preventScroll:true});syncDesignCanvasPreview(b)}});
 edit.addEventListener('input',()=>{syncDesignEditor(b,l,edit);syncDesignCanvasPreview(b)});
 edit.addEventListener('blur',()=>{syncDesignEditor(b,l,edit);if(activeTextEdit?.blockId===b.id&&activeTextEdit?.layerId===l.id)activeTextEdit=null;syncDesignCanvasPreview(b)});
 edit.focus({preventScroll:true});if(l.type==='shape')syncDesignCanvasPreview(b);return edit;
}
async function drawCanvas(b,W,forPreview=false){schema(b);const H=b.canvasHeight;const out=makeCanvas(W,H),ctx=out.getContext('2d');ctx.fillStyle=b.blockFillColor||b.background;ctx.fillRect(0,0,W,H);
 for(const layer of b.layers){if(layer.type==='shape'){const editing=forPreview&&activeTextEdit?.blockId===b.id&&activeTextEdit?.layerId===layer.id;paintDesignShape(ctx,layer,!editing);}
  else if(layer.type==='image'){
   if(!layer.src)continue;try{const img=await loadImage(layer.src),pos=photoPlacement(layer,img.naturalWidth||img.width,img.naturalHeight||img.height);ctx.save();ctx.translate(layer.x+layer.w/2,layer.y+layer.h/2);ctx.rotate((Number(layer.rotation)||0)*Math.PI/180);ctx.beginPath();ctx.rect(-layer.w/2,-layer.h/2,layer.w,layer.h);ctx.clip();ctx.globalAlpha=clamp(layer.opacity??100,0,100)/100;ctx.save();ctx.translate(pos.x+pos.w/2-layer.w/2,pos.y+pos.h/2-layer.h/2);ctx.rotate((Number(layer.cropRotation)||0)*Math.PI/180);ctx.drawImage(img,-pos.w/2,-pos.h/2,pos.w,pos.h);ctx.restore();ctx.restore()}catch(e){console.warn('사진 레이어 로드 오류',e)}
  }else{
   ctx.save();ctx.translate(layer.x+layer.w/2,layer.y+layer.h/2);ctx.rotate((Number(layer.rotation)||0)*Math.PI/180);ctx.beginPath();ctx.rect(-layer.w/2,-layer.h/2,layer.w,layer.h);ctx.clip();ctx.translate(-layer.w/2,-layer.h/2);paintDesignText(ctx,layer);ctx.restore();
  }}return out}
const prevBlock=window.renderBlock;window.renderBlock=async function(b,W){if(b?.type==='designCanvas')return drawCanvas(b,Math.round(W));return prevBlock(b,W)};
const setPosition=(el,l,b)=>{el.style.left=(l.x/(state.width||860)*100)+'%';el.style.top=(l.y/b.canvasHeight*100)+'%';el.style.width=(l.w/(state.width||860)*100)+'%';el.style.height=(l.h/b.canvasHeight*100)+'%';el.style.transform=`rotate(${Number(l.rotation)||0}deg)`;el.style.transformOrigin='center center'};
function attachShapeTextHotspot(item,b,l){
 const box=shapeTextInsets(l),hot=document.createElement('button');
 hot.type='button';hot.className='df76-shape-text-hotspot';hot.title='도형 안 문구 수정';hot.setAttribute('aria-label','도형 안 문구 수정');
 hot.style.left=(box.x/l.w*100)+'%';hot.style.top=(box.y/l.h*100)+'%';hot.style.width=(box.w/l.w*100)+'%';hot.style.height=(box.h/l.h*100)+'%';
 const activate=e=>{e.preventDefault();e.stopPropagation();if(state.selected!==b.id)selectBlock(b.id);b.selectedLayerId=l.id;item.parentElement?.querySelectorAll('.df68-layer').forEach(n=>n.classList.toggle('selected',n===item));renderProps();openDesignTextEditor(b,l,item)};
 hot.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(state.selected!==b.id)selectBlock(b.id);b.selectedLayerId=l.id;item.parentElement?.querySelectorAll('.df68-layer').forEach(n=>n.classList.toggle('selected',n===item));renderProps()});
 hot.addEventListener('click',activate);
 hot.addEventListener('dblclick',activate);
 item.append(hot);
 return hot;
}
function stageFor(wrapper,b,canvas){
 schema(b);
 const stage=document.createElement('div');stage.className='df68-design-stage';wrapper.classList.add('df68-design-wrapper');stage.style.position='absolute';stage.style.inset='0';wrapper.append(stage);
 const guides=document.createElement('div');guides.className='df68-guides';stage.append(guides);
 const clearGuides=()=>guides.replaceChildren();
 function guide(axis,v){const d=document.createElement('div');d.className='df68-guide '+(axis==='x'?'vertical':'horizontal');if(axis==='x')d.style.left=(v/(state.width||860)*100)+'%';else d.style.top=(v/b.canvasHeight*100)+'%';guides.append(d)}
 function snap(l,x,y){const W=state.width||860,H=b.canvasHeight,others=b.layers.filter(v=>v.id!==l.id),s=9;let sx=x,sy=y,dx=s+1,dy=s+1,gx=null,gy=null;
  const targetX=[0,W/2,W,...others.flatMap(o=>[o.x,o.x+o.w,o.x+o.w/2,o.x+o.w+12,o.x-l.w-12])];
  const targetY=[0,H/2,H,...others.flatMap(o=>[o.y,o.y+o.h,o.y+o.h/2,o.y+o.h+12,o.y-l.h-12])];
  const positionsX=[['left',x],['middle',x+l.w/2],['right',x+l.w]];const positionsY=[['top',y],['middle',y+l.h/2],['bottom',y+l.h]];
  for(const t of targetX)for(const [a,v] of positionsX)if(Math.abs(t-v)<dx){dx=Math.abs(t-v);sx=x+t-v;gx=t}
  for(const t of targetY)for(const [a,v] of positionsY)if(Math.abs(t-v)<dy){dy=Math.abs(t-v);sy=y+t-v;gy=t}
  if(dx<=s)guide('x',gx);else sx=x;if(dy<=s)guide('y',gy);else sy=y;
  return {x:clamp(sx,0,Math.max(0,W-l.w)),y:clamp(sy,0,Math.max(0,H-l.h))};
 }
 for(const l of b.layers){
  const item=document.createElement('div');item.className='df68-layer'+(b.selectedLayerId===l.id?' selected':'');item.dataset.layerId=l.id;item.tabIndex=0;item.setAttribute('aria-label',(l.name||'레이어')+' · 방향키로 1px 이동');setPosition(item,l,b);
  const editImage=l.type==='image'&&isCropping(b,l);
  if(l.type==='text'||l.type==='shape'){item.classList.add('df68-text-layer');if(l.type==='shape')item.classList.add('df76-shape-layer');item.title=l.type==='shape'?'클릭: 도형 이동 / 더블클릭: 도형 속 글자 수정':'클릭: 선택 / 두 번 클릭: 텍스트 수정';}
  else {item.classList.add('df68-image-layer');item.title=editImage?'내부 사진 드래그: 구도 이동 / 모서리: 원본 확대 / 모서리 밖 ↻: 원본 회전 / 더블클릭: 완료':'드래그: 프레임 이동 / 모서리: 프레임 크기 / 더블클릭: 사진 구도 편집';}
  if(editImage){
   item.classList.add('df71-crop-mode');
   const viewport=document.createElement('div');viewport.className='df71-crop-viewport';
   const img=document.createElement('img');img.draggable=false;img.alt='사진 내부 구도 편집';img.src=l.src||'';
   const syncImage=()=>{const nw=img.naturalWidth||1,nh=img.naturalHeight||1,pos=photoPlacement(l,nw,nh);img.style.width=(pos.w/l.w*100)+'%';img.style.height=(pos.h/l.h*100)+'%';img.style.left=(pos.x/l.w*100)+'%';img.style.top=(pos.y/l.h*100)+'%';img.style.opacity='1';img.style.transformOrigin='50% 50%';img.style.transform=`rotate(${Number(l.cropRotation)||0}deg)`;};
   viewport.append(img);item.append(viewport);img.addEventListener('load',syncImage);if(img.complete&&img.naturalWidth)syncImage();
   item._df71Refresh=syncImage;
   const tag=document.createElement('span');tag.className='df71-crop-tag';tag.textContent='원본 구도·회전 편집 · 더블클릭 완료';item.append(tag);
  }
  // Photoshop-like corner rotation affordances: keep the resize handles distinct.
  for(const corner of ['tl','tr','bl','br']){const knob=document.createElement('span');knob.className='df75-rotate-handle df82-rotate-'+corner;knob.dataset.rotate='true';knob.title=editImage?'내부 원본 사진 회전 (프레임 고정)':'선택한 사진·텍스트·도형 회전';knob.textContent='↻';item.append(knob)}
  for(const corner of ['tl','tr','bl','br']){const handle=document.createElement('span');handle.className='df68-corner '+corner;handle.dataset.corner=corner;handle.title=editImage?'사진 원본 확대·축소':'프레임 크기 조절';item.append(handle)}
  if(l.type==='shape')attachShapeTextHotspot(item,b,l);
  // Keep the outer block click handler from closing the shared typography palette.
  item.addEventListener('click',e=>e.stopPropagation());
  item.addEventListener('pointerdown',e=>{
   if(e.button!==0||e.target.closest('.df68-inline-text,.df75-design-text-editor'))return;
   e.preventDefault();e.stopPropagation();
   if(state.selected!==b.id){selectBlock(b.id)}
   b.selectedLayerId=l.id;
   if(!e.target.closest('.df76-shape-text-hotspot'))item.focus({preventScroll:true});
   if(cropEditing?.blockId===b.id&&cropEditing.layerId!==l.id)cropEditing=null;
   stage.querySelectorAll('.df68-layer').forEach(n=>n.classList.toggle('selected',n===item));
   renderProps();
   const resize=e.target.dataset.corner||null,rotateHandle=e.target.closest('.df75-rotate-handle'),rotating=!!rotateHandle,rect=canvas.getBoundingClientRect(),factor=(state.width||860)/Math.max(1,rect.width);
   if(rotateHandle){item.classList.add('df83-rotating');rotateHandle.classList.add('df83-rotation-active')}
   const start={x:l.x,y:l.y,w:l.w,h:l.h,px:e.clientX,py:e.clientY,zoom:l.cropZoom||100,cropX:l.cropX||0,cropY:l.cropY||0,rotation:l.rotation||0,cropRotation:l.cropRotation||0};let moved=false;
   const area=canvas.getBoundingClientRect(),cx=area.left+(l.x+l.w/2)/Math.max(1,state.width||860)*area.width,cy=area.top+(l.y+l.h/2)/Math.max(1,b.canvasHeight)*area.height;
   const startAngle=Math.atan2(start.py-cy,start.px-cx);
   item.setPointerCapture(e.pointerId);
   const move=v=>{
    if(v.pointerId!==e.pointerId)return;
    v.preventDefault();
    const dx=(v.clientX-start.px)*factor,dy=(v.clientY-start.py)*factor;
    if(Math.abs(dx)+Math.abs(dy)>3)moved=true;clearGuides();
    if(rotating){
     const delta=(Math.atan2(v.clientY-cy,v.clientX-cx)-startAngle)*180/Math.PI;
     const normalized=value=>((Math.round(value)+180+3600)%360)-180;
     if(editImage){l.cropRotation=normalized(start.cropRotation+delta);item._df71Refresh?.()}
     else {l.rotation=normalized(start.rotation+delta);setPosition(item,l,b)}
    }
    else if(editImage){
     if(resize){const sx=resize.includes('r')?1:-1,sy=resize.includes('b')?1:-1;l.cropZoom=clamp(start.zoom+(dx*sx+dy*sy)*.35,100,400)}
     else {l.cropX=start.cropX+dx;l.cropY=start.cropY+dy;}
     item._df71Refresh?.();
    }else if(resize){
     const sx=resize.includes('r')?1:-1,sy=resize.includes('b')?1:-1;
     l.w=clamp(Math.max(35,start.w+sx*dx),35,state.width||860);
     l.h=clamp(Math.max(35,start.h+sy*dy),35,b.canvasHeight);
     if(resize.includes('l'))l.x=start.x+start.w-l.w;
     if(resize.includes('t'))l.y=start.y+start.h-l.h;
     setPosition(item,l,b);
    }else {const pos=snap(l,start.x+dx,start.y+dy);l.x=pos.x;l.y=pos.y;setPosition(item,l,b)}
   };
   const stop=v=>{
    if(v.pointerId!==e.pointerId)return;
    item.removeEventListener('pointermove',move);item.removeEventListener('pointerup',stop);item.removeEventListener('pointercancel',stop);
    try{item.releasePointerCapture(e.pointerId)}catch{}
    clearGuides();item.classList.remove('df83-rotating');rotateHandle?.classList.remove('df83-rotation-active');renderProps();if(moved||resize||rotating||l.type!=='text')schedulePreview();
   };
   item.addEventListener('pointermove',move);item.addEventListener('pointerup',stop);item.addEventListener('pointercancel',stop);
  });
  // Do not steal caret navigation in live text editors or property controls.
  item.addEventListener('keydown',e=>{
   if(e.target!==item||activeTextEdit?.blockId===b.id||e.ctrlKey||e.metaKey||e.altKey||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();e.stopPropagation();
   const [dx,dy]={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
   l.x=clamp(l.x+dx,0,Math.max(0,(state.width||860)-l.w));
   l.y=clamp(l.y+dy,0,Math.max(0,b.canvasHeight-l.h));
   setPosition(item,l,b);
   for(const [id,v] of [['df68X',l.x],['df68Y',l.y]]){const field=document.getElementById(id);if(field)field.value=Math.round(v)}
   syncDesignCanvasPreview(b);
  });
  if(l.type==='image')item.addEventListener('dblclick',e=>{
   e.preventDefault();e.stopPropagation();
   cropEditing=isCropping(b,l)?null:{blockId:b.id,layerId:l.id};
   b.selectedLayerId=l.id;state.selected=b.id;renderProps();schedulePreview();
  });
  if(l.type==='text'||l.type==='shape')item.addEventListener('dblclick',e=>{e.stopPropagation();e.preventDefault();openDesignTextEditor(b,l,item)});
  stage.append(item);
 }
 stage.addEventListener('pointerdown',e=>{
  if(e.target===stage||e.target===guides){if(state.selected!==b.id)selectBlock(b.id);b.selectedLayerId=null;cropEditing=null;wrapper.focus({preventScroll:true});renderProps();schedulePreview()}
 });
 stage.addEventListener('dragover',e=>{if(e.dataTransfer?.types.includes('Files')||e.dataTransfer?.types.includes('application/x-detailflow-block')){e.preventDefault();e.stopPropagation();stage.classList.add('df68-drop-target')}});
 stage.addEventListener('dragleave',e=>{if(!stage.contains(e.relatedTarget))stage.classList.remove('df68-drop-target')});
 stage.addEventListener('drop',async e=>{
  const sourceId=e.dataTransfer?.getData('application/x-detailflow-block');const existing=sourceId?blockById(sourceId):null;
  const files=[...(e.dataTransfer?.files||[])].filter(f=>f.type.startsWith('image/'));
  if(!files.length&&!(existing?.type==='image'&&existing.id!==b.id&&existing.src))return;
  e.preventDefault();e.stopPropagation();stage.classList.remove('df68-drop-target');
  for(const file of files)placeImage(b,await fileToDataURL(file),file.name);
  if(existing?.type==='image'&&existing.id!==b.id&&existing.src){placeImage(b,existing.src,existing.name);const i=state.blocks.findIndex(x=>x.id===existing.id);if(i>=0)state.blocks.splice(i,1)}
  state.selected=b.id;render();
 });
 return stage;
}
const oldPreview=window.renderPreview;window.renderPreview=async function(version){await oldPreview(version);if(version!==state.renderVersion||state.mode!=='editor')return;document.querySelectorAll('#previewPaper .preview-unit').forEach(wrapper=>{const b=blockById(wrapper.dataset.blockId);const canvas=wrapper.querySelector('canvas');if(!canvas)return;if(b?.type==='designCanvas'&&!wrapper.querySelector('.df68-design-stage'))stageFor(wrapper,b,canvas);
 else if(b?.type==='image'&&!wrapper.dataset.df68Drop){wrapper.dataset.df68Drop='1';wrapper.addEventListener('dragover',e=>{if(e.dataTransfer?.types.includes('Files'))e.preventDefault()});wrapper.addEventListener('drop',async e=>{if(!e.dataTransfer?.files?.length)return;e.preventDefault();e.stopPropagation();fromImage(b);for(const f of e.dataTransfer.files)if(f.type.startsWith('image/'))placeImage(b,await fileToDataURL(f),f.name);state.selected=b.id;render()})}
 })};
const oldProps=window.renderProps;window.renderProps=function(){const b=current();if(b?.type==='designCanvas'){renderDesignerProps(b);return}oldProps();if(b?.type==='image'){const property=document.getElementById('propertyPanel');if(property&&!property.querySelector('#df68Convert')){const tip=document.createElement('div');tip.className='df68-upgrade-tip';tip.innerHTML='<strong>사진을 여러 장 배치하거나 글자를 겹치고 싶다면?</strong><button type="button" id="df68Convert" class="df68-primary">✦ 자유 캔버스로 전환</button><small>기존 사진을 보존하고, 같은 블록 안에 추가 사진·텍스트를 놓을 수 있습니다.</small>';property.insertBefore(tip,property.children[1]||null);tip.querySelector('button').onclick=()=>{fromImage(b);render()}}}};
function renderDesignerProps(b){schema(b);const el=document.getElementById('propertyPanel');if(!el)return;const l=selectedLayer(b);const fields=l?`<div class="df68-controls"><label>왼쪽 X (px)<input id="df68X" type="number" value="${Math.round(l.x)}"></label><label>위쪽 Y (px)<input id="df68Y" type="number" value="${Math.round(l.y)}"></label><label>가로폭 (px)<input id="df68W" type="number" min="35" value="${Math.round(l.w)}"></label><label>세로 높이 (px)<input id="df68H" type="number" min="35" value="${Math.round(l.h)}"></label></div><label class="df75-rotation-property">${l.type==='image'?'사진 프레임 회전':'레이어 회전'} (°)<div class="df75-rotate-row"><input id="df75LayerRotation" type="range" min="-180" max="180" value="${Number(l.rotation)||0}"><input id="df75LayerRotationNum" type="number" min="-180" max="180" value="${Number(l.rotation)||0}"><button id="df75LayerRotationReset" type="button">↺</button></div></label>${(l.type==='text'||l.type==='shape')?`${l.type==='shape'?`<div class="df76-shape-style"><label>도형 종류<select id="df76ShapeType">${shapeChoices.map(([id,icon,name])=>`<option value="${id}" ${l.shape===id?'selected':''}>${icon} ${name}</option>`).join('')}</select></label><div class="df68-controls"><label>채우기색<input id="df76ShapeFill" type="color" value="${l.fill||'#E8F5F4'}" ${l.noFill?'disabled':''}></label><label>테두리색<input id="df76ShapeStroke" type="color" value="${l.stroke||'#168777'}"></label><label>테두리 두께(px)<input id="df76ShapeStrokeWidth" type="number" min="0" max="30" value="${Number(l.strokeWidth)||0}"></label><label>안쪽 여백(px)<input id="df76ShapePadding" type="number" min="0" max="100" value="${Number(l.padding)||0}"></label></div><label class="df76-no-fill-toggle"><input id="df76ShapeNoFill" type="checkbox" ${l.noFill?'checked':''}> 채우기 없음 (투명)</label></div>`:''}<label>도형 안 문구 (Enter 줄바꿈)<textarea id="df68Text" rows="3">${E(l.text||'')}</textarea></label><div class="df68-controls"><label>글꼴<select id="df68Font">${fontOptions(l.fontFamily||'default')}</select></label><label>크기(px)<input id="df68FontSize" type="number" min="8" max="160" value="${l.fontSize||38}"></label><label>굵기<select id="df68Weight">${[[400,'Regular'],[500,'Medium'],[600,'SemiBold'],[700,'Bold'],[800,'ExtraBold'],[900,'Black']].map(([w,n])=>`<option value="${w}" ${Number(l.fontWeight||700)===w?'selected':''}>${n}</option>`).join('')}</select></label><label>글자색<input id="df68Ink" type="color" value="${validHex(l.color)?l.color:'#253c50'}"></label></div><label class="df80-align-label">글자 정렬<select id="df80TextAlign"><option value="left" ${(l.align||'center')==='left'?'selected':''}>왼쪽 정렬</option><option value="center" ${(l.align||'center')==='center'?'selected':''}>가운데 정렬</option><option value="right" ${(l.align||'center')==='right'?'selected':''}>오른쪽 정렬</option><option value="justify" ${(l.align||'center')==='justify'?'selected':''}>양쪽 맞춤</option></select></label>`:`<label>사진 불투명도 (%)<input id="df68Opacity" type="range" min="0" max="100" value="${l.opacity??100}"></label><div class="df71-crop-tools"><strong>사진 프레임 · 클리핑 마스크</strong><p>사진은 찌그러지지 않고 프레임을 채웁니다. 더블클릭하면 상자는 고정하고 원본 사진만 이동·확대·회전합니다.</p><button type="button" id="df71CropMode" class="df68-primary">${isCropping(b,l)?'✓ 사진 구도 편집 완료':'✦ 사진 구도 수정'}</button><label>사진 확대율 (%)<input id="df71CropZoom" type="range" min="100" max="400" step="5" value="${l.cropZoom??100}"><span id="df71ZoomValue">${l.cropZoom??100}%</span></label><label class="df82-crop-rotation-label">내부 원본 회전 (°) · 박스는 고정<div class="df82-crop-rotation-row"><input id="df82CropRotate" type="range" min="-180" max="180" step="1" value="${Number(l.cropRotation)||0}"><input id="df82CropRotateNum" type="number" min="-180" max="180" step="1" value="${Number(l.cropRotation)||0}"><button type="button" id="df82CropRotateReset" title="내부 사진 회전 0도 초기화">↺</button></div></label><div class="df68-controls"><label>내부 사진 좌우(px)<input id="df71CropX" type="number" value="${Math.round(l.cropX||0)}"></label><label>내부 사진 상하(px)<input id="df71CropY" type="number" value="${Math.round(l.cropY||0)}"></label></div><button id="df71CropReset" type="button">↺ 사진 위치·확대 초기화</button></div>`}<div class="df68-actions"><button id="df1613CopyLayer" type="button">복사</button><button id="df1613PasteLayer" type="button">붙여넣기</button><button id="df68DeleteLayer" class="danger">레이어 삭제</button></div>`:'<p class="df68-help">사진 또는 텍스트를 추가한 뒤 클릭하여 편집하세요.</p>';
 el.innerHTML=`<div class="df68-panel"><header><strong>✦ 사진·글자·도형 자유 캔버스</strong><small>모서리 바깥 회전 · 블록 배경색</small></header><details open><summary>① 기본 크기 · 배경</summary><label>블록 이름<input id="df68Name" value="${E(b.name)}"></label><label>캔버스 높이(px)<input id="df68CanvasHeight" type="number" min="150" max="3000" value="${b.canvasHeight}"></label><label>배경색<input id="df68Bg" type="color" value="${b.background}"></label></details><details open><summary>② 구성 요소 · 레이어</summary><div class="df68-actions"><button id="df68AddPhoto" class="df68-primary">＋ 사진 추가</button><button id="df68AddText">＋ 텍스트 올리기</button><button id="df76AddShape" class="df76-add-shape">◇ 도형 넣기</button></div><div id="df76ShapePicker" class="df76-shape-picker hidden"><strong>도형 선택 · 도형 안 글자는 미리보기 텍스트 영역 클릭으로 수정</strong><div class="df76-shape-grid">${shapeChoices.map(([id,icon,name])=>`<button type="button" data-df76-shape="${id}" title="${name}"><span>${icon}</span><small>${name}</small></button>`).join()}</div></div><p class="df68-help">사진을 미리보기로 끌어놓아도 같은 블록에 추가됩니다. 사진 모서리로 프레임 크기를 조절하고, 더블클릭하면 내부 사진의 원본 비율을 유지한 채 구도를 수정합니다.</p><p class="df1613-layer-tip">위쪽이 앞 레이어 · ⠿ 잡고 끌어 순서 변경 · 선택 후 Ctrl+C / Ctrl+V 복제</p><div id="df68LayerList" class="df68-layer-list">${[...b.layers].reverse().map((v,i)=>`<button type="button" draggable="true" class="${v.id===b.selectedLayerId?'selected':''}" data-df68-select="${v.id}" title="잡고 위아래로 끌어 레이어 순서를 변경"><span class="df1613-layer-grip" aria-hidden="true">⠿</span><span>${v.type==='image'?'▧':v.type==='shape'?'◇':'T'}</span><span class="df1613-layer-name">${E(v.name||'레이어 '+(b.layers.length-i))}</span><small>${i===0?'맨 앞':i===b.layers.length-1?'맨 뒤':v.type==='image'?'사진':v.type==='shape'?'도형':'텍스트'}</small></button>`).join('')}</div></details><details ${l?'open':''}><summary>③ 선택한 ${l?.type==='text'?'텍스트':l?.type==='image'?'사진':l?.type==='shape'?'도형':'레이어'} 편집</summary>${fields}</details><details><summary>도움말 · 조작 방법</summary><p class="df68-help">사진 클릭·드래그: 프레임 이동<br>네 모서리: 프레임 크기 변경<br>사진 더블클릭: 내부 원본 이동·확대 모드<br>구도 편집 중 모서리: 사진 원본 확대·축소<br>모서리 안쪽: 프레임 크기 / 모서리 바깥에 마우스를 올리면 ↻: 회전 (구도 편집 중에는 원본만 회전)<br>사진·글자 선택 후 Delete: 해당 레이어만 삭제<br>글자 편집 중 Esc로 레이어 선택 → 방향키 1px씩 이동<br>글자 더블클릭: 직접 입력<br>도형은 글자 영역 클릭: 문구 수정<br>레이어 목록: 드래그 순서 변경 · Ctrl+C / Ctrl+V로 레이어 복사·붙여넣기<br>파일 드롭: 같은 블록에 추가<br>가이드선: 가운데·가장자리·간격 12px 스냅</p></details></div>`;
 const $=id=>el.querySelector('#'+id);$('df68Name').onchange=e=>{b.name=e.target.value;render()};$('df68CanvasHeight').onchange=e=>{b.canvasHeight=clamp(e.target.value,150,3000);render()};$('df68Bg').oninput=e=>{b.background=e.target.value;schedulePreview()};$('df68AddPhoto').onclick=()=>promptImages(b);$('df68AddText').onclick=()=>{const n=layerNewText();b.layers.push(n);b.selectedLayerId=n.id;render()};$('df76AddShape').onclick=()=>{$('df76ShapePicker').classList.toggle('hidden')};el.querySelectorAll('[data-df76-shape]').forEach(btn=>btn.onclick=()=>{const i=b.layers.filter(v=>v.type==='shape').length,n=layerNewShape(btn.dataset.df76Shape,65+(i%4)*38,70+(i%4)*35);b.layers.push(n);b.selectedLayerId=n.id;render()});el.querySelectorAll('[data-df68-select]').forEach(btn=>btn.onclick=()=>{b.selectedLayerId=btn.dataset.df68Select;renderProps();schedulePreview()});
 let draggingLayerId=null;
 const list=$('df68LayerList');
 list?.addEventListener('dragstart',e=>{
  const row=e.target.closest('button[data-df68-select]');if(!row)return;
  draggingLayerId=row.dataset.df68Select;
  e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('application/x-detailflow-design-layer',draggingLayerId);
  row.classList.add('df1613-dragging');
 });
 list?.addEventListener('dragover',e=>{
  const row=e.target.closest('button[data-df68-select]');if(!row||!draggingLayerId)return;
  e.preventDefault();e.dataTransfer.dropEffect='move';
  list.querySelectorAll('.df1613-drop-before,.df1613-drop-after').forEach(el=>el.classList.remove('df1613-drop-before','df1613-drop-after'));
  row.classList.add(e.clientY<row.getBoundingClientRect().top+row.offsetHeight/2?'df1613-drop-before':'df1613-drop-after');
 });
 list?.addEventListener('drop',e=>{
  const row=e.target.closest('button[data-df68-select]');if(!row||!draggingLayerId)return;
  e.preventDefault();
  const from=b.layers.findIndex(x=>x.id===draggingLayerId),to=b.layers.findIndex(x=>x.id===row.dataset.df68Select);
  const before=e.clientY<row.getBoundingClientRect().top+row.offsetHeight/2;
  if(from>=0&&to>=0&&from!==to){
   const [moving]=b.layers.splice(from,1);const adjustedTo=b.layers.findIndex(x=>x.id===row.dataset.df68Select);
   // List shows foremost layer first. Dropping before means ahead of target.
   b.layers.splice(adjustedTo+(before?1:0),0,moving);b.selectedLayerId=moving.id;
   render();
  }else if(from>=0&&from===to){renderProps()}
  draggingLayerId=null;
 });
 list?.addEventListener('dragend',()=>{draggingLayerId=null;list.querySelectorAll('button').forEach(el=>el.classList.remove('df1613-dragging','df1613-drop-before','df1613-drop-after'))});
 $('df1613CopyLayer')?.addEventListener('click',copyCurrentLayer);
 $('df1613PasteLayer')?.addEventListener('click',pasteLayer);

 if(l){if(l.type==='shape'){for(const [id,key] of [['df76ShapeType','shape'],['df76ShapeFill','fill'],['df76ShapeStroke','stroke'],['df76ShapeStrokeWidth','strokeWidth'],['df76ShapePadding','padding']]){const input=$(id);if(input)input.addEventListener(['fill','stroke'].includes(key)?'input':'change',e=>{l[key]=['strokeWidth','padding'].includes(key)?Number(e.target.value):e.target.value;if(key==='shape'){l.name=shapeName(l.shape);renderProps();return render()}if(key==='padding'){renderProps();return render()}schedulePreview()})}const noFill=$('df76ShapeNoFill');if(noFill)noFill.addEventListener('change',e=>{l.noFill=!!e.target.checked;const fillInput=$('df76ShapeFill');if(fillInput)fillInput.disabled=l.noFill;schedulePreview()})}for(const id of ['df75LayerRotation','df75LayerRotationNum']){const ctrl=$(id);if(ctrl)ctrl.oninput=e=>{l.rotation=clamp(e.target.value,-180,180);for(const peer of ['df75LayerRotation','df75LayerRotationNum'])if($(peer)&&$(peer)!==e.target)$(peer).value=l.rotation;schedulePreview()}}if($('df75LayerRotationReset'))$('df75LayerRotationReset').onclick=()=>{l.rotation=0;renderProps();schedulePreview()};const alignInput=$('df80TextAlign');if(alignInput)alignInput.onchange=e=>{l.align=e.target.value;const edit=document.querySelector(`.df68-layer[data-layer-id="${l.id}"] .df75-design-text-editor`);if(edit)edit.style.textAlign=l.align;schedulePreview()};const propMap={df68X:'x',df68Y:'y',df68W:'w',df68H:'h',df68FontSize:'fontSize',df68Text:'text',df68Font:'fontFamily',df68Weight:'fontWeight',df68Ink:'color',df68Opacity:'opacity'};for(const [id,key] of Object.entries(propMap)){const field=$(id);if(!field)continue;field.addEventListener(id==='df68Text'?'input':'change',e=>{l[key]=['x','y','w','h','fontSize','fontWeight','opacity'].includes(key)?Number(e.target.value):e.target.value;if(key==='text'||key==='fontFamily'||key==='fontSize'||key==='fontWeight'||key==='color')l.richHtml='';if(l.type==='text'&&['text','fontSize','fontFamily','fontWeight'].includes(key))fitDesignTextLayer(b,l);schedulePreview()})} $('df68DeleteLayer').onclick=()=>deleteLayer(b,l.id);
 if(l.type==='image'){
  const toggle=$('df71CropMode');toggle.onclick=()=>{cropEditing=isCropping(b,l)?null:{blockId:b.id,layerId:l.id};renderProps();schedulePreview()};
  const change=()=>{l.cropZoom=clamp($('df71CropZoom').value,100,400);$('df71ZoomValue').textContent=l.cropZoom+'%';schedulePreview()};
  $('df71CropZoom').addEventListener('input',change);
  for(const [id,key] of [['df71CropX','cropX'],['df71CropY','cropY']])$(id).addEventListener('change',e=>{l[key]=Number(e.target.value)||0;schedulePreview()});
  $('df71CropReset').onclick=()=>{l.cropZoom=100;l.cropX=0;l.cropY=0;l.cropRotation=0;renderProps();schedulePreview()};
  for(const id of ['df82CropRotate','df82CropRotateNum']){const field=$(id);if(!field)continue;field.oninput=e=>{l.cropRotation=clamp(e.target.value,-180,180);for(const other of ['df82CropRotate','df82CropRotateNum'])if($(other)&&$(other)!==e.target)$(other).value=String(l.cropRotation);schedulePreview()}}
  $('df82CropRotateReset').onclick=()=>{l.cropRotation=0;renderProps();schedulePreview()};
 }
 }
}
// Excel-like range selection and fill. Stored in existing cellStyles for old project compatibility.
const rangeOf=(b)=>{let sel=state._df68TableSelection;if(!sel||sel.blockId!==b.id)sel={blockId:b.id,kind:'cell',r0:state.tableUI.selectedRow||0,r1:state.tableUI.selectedRow||0,c0:state.tableUI.selectedCol||0,c1:state.tableUI.selectedCol||0};return sel};
function selectedCells(b){const v=rangeOf(b),rr=v.kind==='column'?-1:Math.min(v.r0,v.r1),re=v.kind==='column'?b.rows.length-1:Math.max(v.r0,v.r1),cc=v.kind==='row'?0:Math.min(v.c0,v.c1),ce=v.kind==='row'?b.columns.length-1:Math.max(v.c0,v.c1);const cells=[];for(let r=rr;r<=re;r++)for(let c=cc;c<=ce;c++)cells.push({r,c});return cells}
function paintTable(b,color){b.cellStyles=b.cellStyles||{};for(const {r,c} of selectedCells(b)){const key=r===-1?`h:${c}`:`r:${r}:${c}`;const prev=b.cellStyles[key]||{};if(color)b.cellStyles[key]={...prev,background:color};else{delete prev.background;if(Object.keys(prev).length)b.cellStyles[key]=prev;else delete b.cellStyles[key]}}schedulePreview()}
function highlightTable(b){const v=rangeOf(b),panel=document.getElementById('tableEditArea');if(!panel)return;for(const td of panel.querySelectorAll('th[data-col-head],th.row-index,td[data-col-index]')){const r=Number(td.closest('tr')?.dataset.rowIndex??-1),c=Number(td.dataset.colHead??td.dataset.colIndex??-1);const on=v.kind==='row'?r>=Math.min(v.r0,v.r1)&&r<=Math.max(v.r0,v.r1):v.kind==='column'?c>=Math.min(v.c0,v.c1)&&c<=Math.max(v.c0,v.c1):r>=Math.min(v.r0,v.r1)&&r<=Math.max(v.r0,v.r1)&&c>=Math.min(v.c0,v.c1)&&c<=Math.max(v.c0,v.c1);td.classList.toggle('df68-table-picked',on)}const label=document.getElementById('df68SelectionLabel');if(label)label.textContent=v.kind==='row'?`${Math.abs(v.r1-v.r0)+1}개 행 전체`:v.kind==='column'?`${Math.abs(v.c1-v.c0)+1}개 열 (제목 포함)`:`${selectedCells(b).length}개 셀`}
const oldTableEditor=window.renderTableEditor;window.renderTableEditor=function(b){oldTableEditor(b);setTimeout(()=>installTableEditor(b),0)};
function installTableEditor(b){if(current()?.id!==b.id)return;const area=document.getElementById('tableEditArea');if(!area)return;
 for(const [j,th] of [...area.querySelectorAll('th[data-col-head]')].entries()){if(th.querySelector('.df68-select-column'))continue;const btn=document.createElement('button');btn.className='df68-select-column';btn.textContent='▦ 열 선택';btn.title='누르고 다른 열로 드래그하여 선택';btn.dataset.df68Col=j;th.prepend(btn)}
 for(const th of area.querySelectorAll('tbody th.row-index')){if(th.querySelector('.df68-select-row'))continue;const btn=document.createElement('button');btn.className='df68-select-row';btn.textContent='⇕';btn.title='누르고 다른 행으로 드래그하여 선택';btn.dataset.df68Row=th.closest('tr').dataset.rowIndex;th.prepend(btn)}
 const handle=async(kind,start,e)=>{e.preventDefault();e.stopPropagation();const v={blockId:b.id,kind,r0:kind==='row'?start:0,r1:kind==='row'?start:0,c0:kind==='column'?start:0,c1:kind==='column'?start:0};state._df68TableSelection=v;highlightTable(b);const move=evt=>{const target=document.elementFromPoint(evt.clientX,evt.clientY);const next=kind==='row'?target?.closest('tr[data-row-index]')?.dataset.rowIndex:target?.closest('th[data-col-head]')?.dataset.colHead;if(next!=null){if(kind==='row')v.r1=Number(next);else v.c1=Number(next);highlightTable(b)}};const up=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);highlightTable(b)};window.addEventListener('pointermove',move);window.addEventListener('pointerup',up,{once:true});window.addEventListener('pointercancel',up,{once:true})};
 area.addEventListener('pointerdown',e=>{const row=e.target.closest('.df68-select-row'),col=e.target.closest('.df68-select-column');if(row)handle('row',Number(row.dataset.df68Row),e);if(col)handle('column',Number(col.dataset.df68Col),e)},true);
 // Alt + left drag over cells selects a rectangular range, without interfering with normal editing.
 area.addEventListener('pointerdown',e=>{if(!e.altKey||e.button!==0)return;const cell=e.target.closest('td[data-col-index]');if(!cell)return;e.preventDefault();e.stopPropagation();const r=Number(cell.closest('tr').dataset.rowIndex),c=Number(cell.dataset.colIndex),v={blockId:b.id,kind:'cell',r0:r,r1:r,c0:c,c1:c};state._df68TableSelection=v;const move=evt=>{const el=document.elementFromPoint(evt.clientX,evt.clientY)?.closest('td[data-col-index]');if(el){v.r1=Number(el.closest('tr').dataset.rowIndex);v.c1=Number(el.dataset.colIndex);highlightTable(b)}};const up=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);highlightTable(b)};window.addEventListener('pointermove',move);window.addEventListener('pointerup',up,{once:true});highlightTable(b)},true);
 highlightTable(b);
}
const prevProps2=window.renderProps;window.renderProps=function(){prevProps2();const b=current();if(b?.type!=='table')return;const prop=document.getElementById('propertyPanel');if(!prop||prop.querySelector('#df68FillPanel'))return;const panel=document.createElement('details');panel.open=true;panel.id='df68FillPanel';panel.className='df68-fill-panel';panel.innerHTML='<summary>🎨 엑셀처럼 행·열 배경색 칠하기</summary><p>표 편집에서 <b>행 번호 왼쪽 ⇕</b> 또는 <b>열 제목 ▦</b>을 눌러 끌면 범위가 선택됩니다. 셀 여러 개는 <b>Alt+드래그</b>하세요.</p><strong id="df68SelectionLabel">선택 영역</strong><div class="df68-actions"><label>배경색 <input id="df68FillColor" type="color" value="#FFF1A6"></label><button id="df68PaintCells" class="df68-primary">선택 영역에 적용</button><button id="df68ClearFill">배경색 제거</button></div><small>선택한 범위의 글꼴·텍스트는 그대로 유지됩니다. 미리보기·최종 JPG·프로젝트에도 적용됩니다.</small>';const target=prop.querySelector('#tableEditArea')?.parentElement||prop.querySelector('.table-style-gallery')?.parentElement;prop.insertBefore(panel,target||prop.children[1]||null);
 panel.querySelector('#df68PaintCells').onclick=()=>{paintTable(b,panel.querySelector('#df68FillColor').value);highlightTable(b)};panel.querySelector('#df68ClearFill').onclick=()=>{paintTable(b,null);highlightTable(b)};highlightTable(b);
 // Advanced controls are kept but collapsed so the primary workflow remains easy to see.
 if(!prop.querySelector('#df68AdvancedProps')){const candidates=[...prop.querySelectorAll('.df-table-format-workbench,.df-table-header-controls,.table-column-font-controls')];if(candidates.length){const group=document.createElement('details');group.id='df68AdvancedProps';group.className='df68-advanced-props';group.innerHTML='<summary>고급: 열 제목·글자 일괄 서식</summary>';candidates[0].parentElement.insertBefore(group,candidates[0]);for(const c of candidates)group.append(c)}}
};
window.DF68={makeNew,layerNewShape,shapePath,shapeChoices,fromImage,placeImage,paintTable,selectedCells,deleteSelectedLayer,deleteLayer,photoPlacement,designTextLayer:(b)=>b?.layers?.find(l=>l.id===b.selectedLayerId&&['text','shape'].includes(l.type))||null,saveText:syncDesignEditor,refreshCanvas:syncDesignCanvasPreview,openText:openDesignTextEditor,fitText:fitDesignTextLayer};
window.addEventListener('DOMContentLoaded',()=>{const btn=document.getElementById('addImage');if(!btn)return;const extra=document.createElement('button');extra.id='df68AddCanvas';extra.className='add-tile df68-add-tile';extra.innerHTML='<span>✦</span>사진·글자 자유 캔버스';btn.after(extra);extra.onclick=()=>{if(state.mode==='editor'&&!isPosterTab()&&currentTab()?.type==='detail')addBlock(makeNew());else toast('새 상세페이지 편집 탭에서 사용할 수 있습니다.','error')};});
})();
