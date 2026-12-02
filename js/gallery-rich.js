/* DetailFlow v1.6.5.87 — photo/specification in-place text editing and zoom-safe hit areas */
(()=>{
'use strict';
const galleryTextRects=new WeakMap();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function defaultAlign(b,field){return field?.format?.align||b.galleryTextAlign||'left'}
function fieldText(item,field,first){
 const value=galleryItemValue(item,field);
 const label=String(field?.label??'').trim();
 if(item.displayTextOverrides?.[field.id]!=null)return item.displayTextOverrides[field.id];
 if(first)return value;
 return label?`${label}: ${value}`:value;
}
function defaultStyle(b,field,first){
 const fmt=field.format||{},font=Math.max(12,Number(b.fontSize)||23);
 const weight=clamp(Number(fmt.weight)||(first?700:400),100,900);
 return {family:fmt.family||b.fontFamily||'default',size:Number(fmt.size)|| (first?font:Math.max(11,font*(b.layout==='beside'?.85:.76))),color:fmt.color||(first?b.textColor||'#21364b':'#68798a'),underline:fmt.underline??b.underline,weight,bold:weight>=600,align:defaultAlign(b,field),lineHeight:clamp(Number(fmt.lineHeight??b.lineHeight)||1.36,.8,3),letterSpacing:clamp(Number(fmt.letterSpacing??b.letterSpacing)||0,-5,20),textIndent:clamp(Number(fmt.textIndent??b.textIndent)||0,0,160)};
}
function richRuns(b,item,field,first){
 const def=defaultStyle(b,field,first),content=fieldText(item,field,first),html=item.richValues?.[field.id];
 if(!html)return [{text:content,...def}];
 return parseRichRuns({richHtml:html,content,fontFamily:def.family,fontSize:def.size,fontWeight:def.weight,textColor:def.color,underline:def.underline,lineHeight:def.lineHeight,letterSpacing:def.letterSpacing,textIndent:def.textIndent}).map(part=>({text:part.text||'',family:part.family||def.family,size:clamp(Number(part.size)||def.size,8,180),color:part.color||def.color,underline:part.underline??def.underline,weight:clamp(Number(part.weight)||def.weight,100,900),lineHeight:clamp(Number(part.lineHeight)||def.lineHeight,.8,3),letterSpacing:clamp(Number(part.letterSpacing??def.letterSpacing)||0,-5,20),textIndent:clamp(Number(part.textIndent??def.textIndent)||0,0,160)}));
}
// Used by the floating typography palette and the properties sidebar.
// Group styling addresses one display-field ID across every photo, not a single editor DOM node.
// The picture/specification heading is an independent typography group.
// Keep this model separate from the item columns so removing the old global
// font-size control never silently changes saved captions.
function galleryTitleFormat(b){
 const f=b.galleryTitleStyle||{};
 return {family:f.family||b.fontFamily||'default',size:clamp(Number(f.size)||Math.max(23,(Number(b.fontSize)||23)+5),8,180),weight:clamp(Number(f.weight)||700,100,900),color:f.color||b.textColor||'#273c52',underline:f.underline??!!b.underline,lineHeight:clamp(Number(f.lineHeight)||1.36,.8,3),letterSpacing:clamp(Number(f.letterSpacing)||0,-5,20),textIndent:clamp(Number(f.textIndent)||0,0,160),align:f.align||b.titleAlign||'center'};
}
window.dfGalleryEffectiveTitleStyle=galleryTitleFormat;
window.dfApplyGalleryTitleStyle=(b,property,value)=>{
 if(b?.type!=='gallery')return false;
 const f=b.galleryTitleStyle||(b.galleryTitleStyle={});
 if(property==='fontFamily')f.family=String(value||'default');
 else if(property==='fontSize')f.size=clamp(Number(value)||28,8,180);
 else if(property==='fontWeight')f.weight=clamp(Number(value)||700,100,900);
 else if(property==='color'){if(!/^#[0-9a-f]{6}$/i.test(String(value)))return false;f.color=String(value)}
 else if(property==='underline')f.underline=!!value;
 else if(property==='align'){if(!['left','center','right','justify'].includes(value))return false;f.align=value;b.titleAlign=value;}
 else if(property==='lineHeight')f.lineHeight=clamp(Number(value)||1.36,.8,3);
 else if(property==='letterSpacing')f.letterSpacing=clamp(Number(value)||0,-5,20);
 else if(property==='textIndent')f.textIndent=clamp(Number(value)||0,0,160);
 else return false;
 // Whole-title changes supersede any previously highlighted characters.
 b.galleryTitleRichHtml='';
 return true;
};
window.dfSaveGalleryTitleRich=editor=>{
 const wrapper=editor?.closest('.preview-unit');const b=state.blocks.find(x=>x.id===wrapper?.dataset.blockId);
 if(b?.type!=='gallery')return false;
 b.name=(editor.innerText||editor.textContent||'').replace(/\r/g,'');
 b.galleryTitleRichHtml=safeRichMarkup(editor.innerHTML);
 const input=document.getElementById('propName');if(input&&input!==document.activeElement)input.value=b.name;
 return true;
};
window.dfGalleryEffectiveFieldStyle=(b,fieldId)=>{
 const field=b?.displayFields?.find(f=>f.id===fieldId);
 if(!field)return null;
 const first=b.displayFields.filter(f=>f.visible!==false)[0]?.id===fieldId;
 return defaultStyle(b,field,first);
};
window.dfApplyGalleryGroupStyle=(b,fieldId,property,value)=>{
 const field=b?.displayFields?.find(f=>f.id===fieldId);
 if(!field)return false;
 const fmt=field.format||(field.format={});
 if(property==='fontFamily')fmt.family=String(value||'default');
 else if(property==='fontSize')fmt.size=clamp(Number(value)||23,8,180);
 else if(property==='fontWeight')fmt.weight=clamp(Number(value)||400,100,900);
 else if(property==='color'){if(!/^#[0-9a-f]{6}$/i.test(String(value)))return false;fmt.color=String(value)}
 else if(property==='underline')fmt.underline=!!value;
 else if(property==='align'){if(!['left','center','right','justify'].includes(value))return false;fmt.align=value;}
 else if(property==='lineHeight')fmt.lineHeight=clamp(Number(value)||1.36,.8,3);
 else if(property==='letterSpacing')fmt.letterSpacing=clamp(Number(value)||0,-5,20);
 else if(property==='textIndent')fmt.textIndent=clamp(Number(value)||0,0,160);
 else return false;
 // Preserve all item values/edited wording, but make the common field style authoritative.
 // Old per-character rich spans would otherwise silently override the new settings.
 for(const item of b.items||[]){if(item.richValues)delete item.richValues[field.id];}
 return true;
};
function galleryBadgeFormat(b,item){
 return {family:item.badgeFontFamily||b.fontFamily||'default',size:clamp(Number(item.badgeFontSize)||Math.max(11,Math.min(20,Math.round((Number(b.fontSize)||23)*.62))),8,90),weight:clamp(Number(item.badgeFontWeight)||700,100,900),color:item.badgeColor||'#ffffff',bg:item.badgeNoBg?null:(item.badgeBg||'#222222'),lineHeight:clamp(Number(item.badgeLineHeight)||1.2,.8,3),letterSpacing:clamp(Number(item.badgeLetterSpacing)||0,-5,20),textIndent:clamp(Number(item.badgeTextIndent)||0,0,160),align:['left','center','right'].includes(item.badgeAlign)?item.badgeAlign:'left',underline:!!item.badgeUnderline};
}
window.dfGalleryEffectiveBadgeStyle=(b,itemId)=>{
 const item=b?.items?.find(x=>x.id===itemId);return item?galleryBadgeFormat(b,item):null;
};
window.dfApplyGalleryBadgeStyle=(b,itemId,property,value)=>{
 const item=b?.items?.find(x=>x.id===itemId);if(!item)return false;
 const keys={fontFamily:'badgeFontFamily',fontSize:'badgeFontSize',fontWeight:'badgeFontWeight',color:'badgeColor',underline:'badgeUnderline',lineHeight:'badgeLineHeight',letterSpacing:'badgeLetterSpacing',textIndent:'badgeTextIndent',align:'badgeAlign'};
 const dest=keys[property];if(!dest)return false;
 if(property==='fontFamily')item[dest]=String(value||'default');
 else if(property==='fontSize')item[dest]=clamp(Number(value)||14,8,90);
 else if(property==='fontWeight')item[dest]=clamp(Number(value)||700,100,900);
 else if(property==='color'){if(!/^#[0-9a-f]{6}$/i.test(String(value)))return false;item[dest]=String(value)}
 else if(property==='underline')item[dest]=!!value;
 else if(property==='lineHeight')item[dest]=clamp(Number(value)||1.2,.8,3);
 else if(property==='letterSpacing')item[dest]=clamp(Number(value)||0,-5,20);
 else if(property==='textIndent')item[dest]=clamp(Number(value)||0,0,160);
 else if(property==='align')item[dest]=['left','center','right'].includes(value)?value:'left';
 item.badgeVisible=true;
 return true;
};
function galleryBadgeMetrics(ctx,item,b,boxW,text){
 const f=galleryBadgeFormat(b,item);ctx.font=`${f.weight} ${f.size}px ${resolveFont(f.family)}`;
 const padX=Math.max(8,Math.round(f.size*.55)),padY=Math.max(4,Math.round(f.size*.28));
 const available=Math.max(10,boxW-12),contentW=ctx.measureText(text).width+Math.max(0,text.length-1)*f.letterSpacing+f.textIndent;
 const width=Math.min(available,Math.ceil(contentW+padX*2));
 const height=Math.ceil(Math.max(f.size*f.lineHeight,f.size+4)+padY*2);
 return {...f,padX,padY,width,height};
}
function paintGalleryBadge(ctx,b,item,boxX,y,boxW,text){
 const m=galleryBadgeMetrics(ctx,item,b,boxW,text);const x=boxX+6,top=y+6;
 ctx.save();ctx.beginPath();ctx.rect(x,top,m.width,m.height);ctx.clip();
 if(m.bg){ctx.fillStyle=m.bg;ctx.fillRect(x,top,m.width,m.height)}
 ctx.fillStyle=m.color;ctx.font=`${m.weight} ${m.size}px ${resolveFont(m.family)}`;ctx.textBaseline='middle';ctx.textAlign=m.align;
 const inner=Math.max(1,m.width-m.padX*2);
 const tx=m.align==='center'?x+m.width/2:m.align==='right'?x+m.width-m.padX:x+m.padX+m.textIndent;
 const ty=top+m.height/2;
 if(m.letterSpacing&&typeof ctx.letterSpacing==='string')ctx.letterSpacing=m.letterSpacing+'px';
 ctx.fillText(text,tx,ty,inner);
 if(m.underline){ctx.strokeStyle=m.color;ctx.lineWidth=Math.max(1,m.size/14);ctx.beginPath();ctx.moveTo(x+m.padX,ty+m.size*.38);ctx.lineTo(x+m.width-m.padX,ty+m.size*.38);ctx.stroke()}
 ctx.restore();return {x,y:top,w:m.width,h:m.height,padX:m.padX,padY:m.padY,style:m};
}
function layoutChars(ctx,runs,maxWidth){
 const lines=[];let entries=[],width=0,height=0,paragraphStart=true,indent=0;
 function finish(wrapped=false){lines.push({entries,width,height:Math.max(18,height),wrapped,indent:paragraphStart?indent:0});entries=[];width=0;height=0;paragraphStart=!wrapped;indent=0;}
 for(const run of runs){
  const size=clamp(Number(run.size)||22,8,180),font=`${clamp(Number(run.weight)||(run.bold?700:400),100,900)} ${size}px ${resolveFont(run.family)}`;
  const spacing=clamp(Number(run.letterSpacing)||0,-5,20),lineHeight=clamp(Number(run.lineHeight)||1.36,.8,3);
  ctx.font=font;
  if(paragraphStart&&!entries.length)indent=clamp(Number(run.textIndent)||0,0,160);
  for(const char of [...String(run.text||'')]){
   if(char==='\r')continue;if(char==='\n'){finish();continue;}
   const advance=Math.max(.1,ctx.measureText(char).width+(char===' '?0:spacing));
   if(entries.length&&width+advance+(paragraphStart?indent:0)>Math.max(12,maxWidth))finish(true);
   entries.push({char,advance,font,color:run.color,underline:run.underline,size});width+=advance;height=Math.max(height,size*lineHeight);
  }
 }
 if(entries.length||!lines.length)finish();return lines;
}
function drawLines(ctx,lines,x,y,width,align){
 ctx.save();ctx.textBaseline='top';
 for(const line of lines){let xx=align==='center'?x+(width-line.width)/2:align==='right'?x+width-line.width:x+(line.indent||0);
  const blanks=align==='justify'&&line.wrapped?line.entries.filter(ch=>ch.char===' ').length:0,extra=blanks?Math.max(0,(width-line.width)/blanks):0;
  for(const ch of line.entries){ctx.font=ch.font;ctx.fillStyle=ch.color||'#283c4e';ctx.textAlign='left';ctx.fillText(ch.char,xx,y);
   if(ch.underline){const base=y+ch.size*1.05;ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=Math.max(1,ch.size*.055);ctx.beginPath();ctx.moveTo(xx,base);ctx.lineTo(xx+ch.advance,base);ctx.stroke()}
   xx+=ch.advance+(ch.char===' '?extra:0);
  }
  y+=line.height;
 }
 ctx.restore();
}
async function renderGalleryRich(b,width){
 ensureGallerySchema(b);
 const W=Math.floor(width),items=b.items||[],font=Math.max(12,Math.min(60,Number(b.fontSize)||23)),pad=Math.max(8,Number(b.padding)||20),fontFace=resolveFont(b.fontFamily);
 const margin=Math.floor(W*.052),columnGap=clamp(Number(b.photoColumnGap??14),0,80),layout=b.photoOnly===true?'below':(b.layout==='beside'?'beside':'below'),cols=clamp(Number(b.columnsCount)||4,1,8);
 const rowGap=clamp(Number(b.rowGap??8),0,80),fit=b.imageFit==='contain'?'contain':'cover';
 const media=await Promise.all(items.map(async item=>item.src?loadImage(item.src).catch(()=>null):null));
 const test=makeCanvas(W,2).getContext('2d');
 const usable=W-margin*2,cellW=layout==='beside'?usable:(usable-columnGap*(cols-1))/cols;
 const photoW=layout==='beside'?Math.max(130,Math.round(usable*.30)):cellW;
 const legacyPhotoH=layout==='beside'?Math.min(190,Math.round(W*.20)):Math.max(100,Math.round(cellW*.92));
 const photoHeights=items.map(item=>galleryPhotoHeight(b,item,layout==='beside'?photoW:cellW,legacyPhotoH));
 const textW=layout==='beside'?Math.max(80,usable-photoW-columnGap-16):Math.max(35,cellW-pad);
 const content=items.map(item=>{
  const values=(b.photoOnly===true?[]:b.displayFields.filter(f=>f.visible!==false)).map((field,idx)=>({field,idx,value:galleryItemValue(item,field)})).filter(v=>v.value.trim()||item.displayTextOverrides?.[v.field.id]);
  return values.map(({field,idx},rowIdx)=>{
   const def=defaultStyle(b,field,rowIdx===0),runs=richRuns(b,item,field,rowIdx===0);
   const lines=layoutChars(test,runs,textW),textHeight=lines.reduce((sum,line)=>sum+line.height,0),after=rowIdx===0?7:3;
   return {field,lines,height:Math.max(18,textHeight),after,align:defaultAlign(b,field),style:def,idx:rowIdx};
  });
 });
 const textHeights=content.map(rows=>Math.max(0,rows.reduce((sum,r)=>sum+r.height+r.after,0)));
 const itemHeights=textHeights.map((h,i)=>layout==='beside'?Math.max(photoHeights[i],h+12):photoHeights[i]+(h?12+h+18:0));
 const rowHeights=[];if(layout==='beside')rowHeights.push(...itemHeights);else for(let i=0;i<items.length;i+=cols)rowHeights.push(Math.max(...itemHeights.slice(i,i+cols)));
 // An empty title is truly absent: no fallback string and no reserved title strip.
 const titleText=(b.photoOnly===true||b.galleryShowTitle===false)?'':String(b.name??'').trim();
 const heading=galleryTitleFormat(b),titleAlign=heading.align;
 const titleRuns=b.galleryTitleRichHtml&&titleText?parseRichRuns({richHtml:b.galleryTitleRichHtml,content:titleText,fontFamily:heading.family,fontSize:heading.size,fontWeight:heading.weight,textColor:heading.color,underline:heading.underline,lineHeight:heading.lineHeight,letterSpacing:heading.letterSpacing,textIndent:heading.textIndent}).map(run=>({text:run.text||'',family:run.family||heading.family,size:run.size||heading.size,weight:run.weight||heading.weight,color:run.color||heading.color,underline:run.underline??heading.underline,lineHeight:run.lineHeight||heading.lineHeight,letterSpacing:run.letterSpacing??heading.letterSpacing,textIndent:run.textIndent??heading.textIndent})): [{text:titleText,...heading}];
 const titleLines=titleText?layoutChars(test,titleRuns,usable):[];
 const titleHeight=titleLines.reduce((sum,line)=>sum+line.height,0);
 const top=titleLines.length?Math.ceil(22+titleHeight+17):18,titleBottom=18;
 const H=Math.max(titleLines.length?110:40,top+rowHeights.reduce((acc,h)=>acc+h,0)+Math.max(0,rowHeights.length-1)*rowGap+titleBottom);
 if(H>16000)throw new Error('사진+규격표가 너무 깁니다. 항목을 나누거나 글자 크기를 줄여 주세요.');
 const c=makeCanvas(W,H),ctx=c.getContext('2d');ctx.fillStyle=b.blockFillColor||'#fff';ctx.fillRect(0,0,W,H);
 const hitRects=[];galleryPreviewRects.set(b,hitRects);
 const textRects=[];galleryTextRects.set(b,textRects);
 if(titleLines.length){
  drawLines(ctx,titleLines,margin,22,usable,titleAlign);
  // The heading itself is editable directly on the preview, not only in properties.
  textRects.push({title:true,x:margin,y:22,w:usable,h:Math.max(32,titleHeight),align:titleAlign,plain:titleText,style:heading});
 }
 let y=top;
 for(let ri=0;ri<rowHeights.length;ri++){
  const start=layout==='beside'?ri:ri*cols,count=layout==='beside'?1:Math.min(cols,items.length-start);
  for(let k=0;k<count;k++){
   const i=start+k,item=items[i],image=media[i],boxX=margin+(layout==='beside'?0:k*(cellW+columnGap)),boxW=layout==='beside'?photoW:cellW,photoH=photoHeights[i];
   hitRects.push({id:item.id,x:boxX,y,w:layout==='beside'?usable:boxW,h:rowHeights[ri],photoX:boxX,photoY:y,photoW:boxW,photoH,hasImage:!!image});
   const hasImage=drawGalleryPhoto(ctx,image,boxX,y,boxW,photoH,fit,item.photoPosition||'center',item);
   if(!hasImage){ctx.fillStyle='#8798a9';ctx.font=`${Math.max(11,Math.min(18,font))}px ${fontFace}`;ctx.textAlign='center';ctx.textBaseline='top';ctx.fillText('＋ 사진 첨부',boxX+boxW/2,y+photoH/2-10);ctx.textAlign='left'}
   if(layout==='beside'||columnGap>0){ctx.strokeStyle='#e5e9ed';ctx.lineWidth=1;ctx.strokeRect(boxX+.5,y+.5,boxW-1,photoH-1);}
   const badgeText=item.badgeVisible===false?'':String(item.badgeText||'').trim();
   if(badgeText){
    const m=paintGalleryBadge(ctx,b,item,boxX,y,boxW,badgeText);
    textRects.push({badge:true,itemId:item.id,x:m.x,y:m.y,w:m.w,h:m.h,photoX:boxX,photoW:boxW,plain:badgeText,style:m.style,align:m.style.align});
   }else{
    // A no-label photo still needs a preview entry point, without printing an empty label.
    textRects.push({badgeAdd:true,itemId:item.id,x:boxX+6,y:y+6,w:boxW,h:photoH});
   }
   const tx=layout==='beside'?boxX+boxW+columnGap:boxX+pad/2;
   const ty=layout==='beside'?y+Math.max(8,(rowHeights[ri]-textHeights[i])/2):y+photoH+12;
   let yy=ty;
   for(const row of content[i]){
    drawLines(ctx,row.lines,tx,yy,textW,row.align);
    textRects.push({itemId:item.id,fieldId:row.field.id,x:tx,y:yy,w:textW,h:Math.max(row.height,20),align:row.align,style:row.style,plain:fieldText(item,row.field,row.idx===0)});
    yy+=row.height+row.after;
   }
  }
  y+=rowHeights[ri]+rowGap;
 }
 return c;
}
window.renderGalleryBlock=renderGalleryRich;
function saveField(editor){
 const wrapper=editor.closest('.preview-unit'),b=state.blocks.find(x=>x.id===wrapper?.dataset.blockId);
 const item=b?.items?.find(x=>x.id===editor.dataset.galleryItem),field=b?.displayFields?.find(x=>x.id===editor.dataset.galleryField);
 if(!b||!item||!field)return;
 item.richValues=item.richValues||{};
 item.displayTextOverrides=item.displayTextOverrides||{};
 let plain=(editor.innerText||editor.textContent||'').replace(/\r/g,'');
 const firstVisibleId=b.displayFields.filter(f=>f.visible!==false)[0]?.id;
 let value=plain;
 if(field.id!==firstVisibleId){
  const match=plain.match(/^([^\n:]*?)\s*:\s*(.*)$/s);
  const previousLabel=String(field.label||'');
  if(match){
   field.label=(match[1]||'').trim();
   value=match[2]||'';
  }else{
   field.label='';
   value=plain;
  }
  if(field.label!==previousLabel){
   for(const other of b.items||[]){
    if(other!==item){
     if(other.richValues)delete other.richValues[field.id];
     if(other.displayTextOverrides)delete other.displayTextOverrides[field.id];
    }
   }
   const fieldIndex=b.displayFields.indexOf(field);
   const labelInput=document.querySelector(`#galleryFieldsEditor [data-gallery-schema-label="${fieldIndex}"]`);
   if(labelInput&&labelInput!==document.activeElement)labelInput.value=field.label;
  }
  plain=field.label?`${field.label}: ${value}`:value;
 }
 item.richValues[field.id]=safeRichMarkup(editor.innerHTML);
 item.displayTextOverrides[field.id]=plain;
 item.values=item.values||{};
 item.values[field.id]=value;
 if(field.id==='color')item.name=value;
 if(field.id==='detail')item.detail=value;
 const idx=b.items.indexOf(item);
 const input=document.querySelector(`#galleryItems [data-gallery-value-index="${idx}"][data-gallery-value-key="${CSS.escape(field.id)}"]`);
 if(input&&input!==document.activeElement)input.value=value;
}
window.dfSaveGalleryFieldRich=saveField;
function saveBadge(editor){
 const wrapper=editor.closest('.preview-unit'),b=state.blocks.find(x=>x.id===wrapper?.dataset.blockId);
 const item=b?.items?.find(x=>x.id===editor.dataset.galleryItem);
 if(!b||!item)return;
 item.badgeText=(editor.innerText||editor.textContent||'').replace(/\r/g,'').trim();
 if(item.badgeText)item.badgeVisible=true;
 const idx=b.items.indexOf(item);
 const input=document.querySelector(`#galleryItems [data-gallery-badge-text="${idx}"]`);
 if(input&&input!==document.activeElement)input.value=item.badgeText;
}
window.dfSaveGalleryBadge=saveBadge;
// Lightweight on-preview editor. It is outside the zoomed canvas so color pickers
// retain normal control sizes; the preview and JPG are always painted from item data.
let activeBadgePanel=null;
function openBadgePanel(b,item,anchor){
 if(activeBadgePanel)activeBadgePanel.close();
 gallerySelectItem(b,item.id);
 const panel=document.createElement('div');panel.className='df-gallery-badge-popover';
 panel.setAttribute('role','dialog');panel.setAttribute('aria-label','사진 좌상단 라벨 편집');
 panel.innerHTML=`<div class="df-gallery-badge-popover-head"><b>▣ 사진 좌상단 라벨</b><button type="button" data-badge-close title="닫기" aria-label="닫기">×</button></div><label class="df-gallery-badge-popover-check"><input type="checkbox" data-badge-visible ${item.badgeVisible!==false?'checked':''}> 라벨 표시</label><label>라벨 문구<input type="text" data-badge-text value="${esc(item.badgeText||'')}" placeholder="예: 현재페이지" maxlength="100"></label><label class="df-gallery-badge-popover-check"><input type="checkbox" data-badge-nobg ${item.badgeNoBg?'checked':''}> 배경색 없음 · 투명</label><div class="df-gallery-badge-colors"><label>박스 색상<input type="color" data-badge-bg value="${esc(item.badgeBg||'#222222')}" ${item.badgeNoBg?'disabled':''}></label><label>글자 색상<input type="color" data-badge-color value="${esc(item.badgeColor||'#ffffff')}"></label></div><p>미리보기 라벨 글자를 클릭하면 ‘텍스트 글자 서식’ 팝업이 열립니다. 속성 편집에도 글꼴·크기 등이 있습니다.</p>`;
 const close=()=>{if(!panel.isConnected)return;panel.remove();document.removeEventListener('pointerdown',outside,true);window.removeEventListener('scroll',scrollAway,true);if(activeBadgePanel?.panel===panel)activeBadgePanel=null;if(state.selected===b.id)renderGalleryEditor(b);};
 const outside=e=>{if(!panel.contains(e.target))close()};
 const scrollAway=e=>{if(!panel.contains(e.target))close()};
 activeBadgePanel={panel,close};
 document.body.appendChild(panel);
 const r=anchor.getBoundingClientRect();
 panel.style.left=Math.max(10,Math.min(window.innerWidth-266,r.left))+'px';
 panel.style.top=Math.max(10,Math.min(window.innerHeight-280,r.bottom+8))+'px';
 panel.addEventListener('pointerdown',e=>e.stopPropagation());
 panel.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('[data-badge-close]'))close()});
 panel.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();close()}});
 panel.addEventListener('input',e=>{
  const d=e.target.dataset;
  if(d.badgeText!==undefined){item.badgeText=e.target.value;if(item.badgeText.trim()){item.badgeVisible=true;panel.querySelector('[data-badge-visible]').checked=true}}
  if(d.badgeBg!==undefined)item.badgeBg=e.target.value;
  if(d.badgeColor!==undefined)item.badgeColor=e.target.value;
  if(d.badgeNobg!==undefined){item.badgeNoBg=e.target.checked;panel.querySelector('[data-badge-bg]').disabled=item.badgeNoBg;}
  if(d.badgeVisible!==undefined)item.badgeVisible=e.target.checked;
  schedulePreview();
 });
 panel.addEventListener('change',e=>{if(e.target.matches('[data-badge-visible]')){item.badgeVisible=e.target.checked;schedulePreview()}});
 setTimeout(()=>document.addEventListener('pointerdown',outside,true),0);
 panel.querySelector('[data-badge-text]')?.focus();
}
function mountEditors(wrapper,b,canvas){
 if(!wrapper.isConnected||wrapper.querySelector('.df-gallery-rich-stage'))return;
 // The editor stage shares its CSS zoom ancestor with the actual preview canvas.
 // getBoundingClientRect() INCLUDES that zoom, while the overlay's CSS transform
 // is also zoomed by the ancestor. That applied the zoom twice and sent inline
 // editors below/to the right of the words at 110%/120%/etc.
 // offsetWidth is the local, unzoomed CSS layout width and stays aligned to
 // the JPG-identical canvas at every preview zoom and window size.
 const rects=galleryTextRects.get(b)||[],scale=(canvas.offsetWidth||canvas.clientWidth||canvas.width)/canvas.width;
 if(!rects.length)return;
 const stage=document.createElement('div');stage.className='df-gallery-rich-stage';
 stage.style.cssText=`position:absolute;top:0;left:0;width:${canvas.width}px;height:${canvas.height}px;transform:scale(${scale});transform-origin:top left;pointer-events:none;z-index:9;`;
 for(const rect of rects){
  if(rect.title){
   const edit=document.createElement('div');edit.className='df-gallery-title-edit';
   edit.dataset.galleryTitle=b.id;edit.dataset.richEditor='true';edit.setAttribute('role','textbox');edit.setAttribute('aria-label','사진+규격표 제목 · 바로 수정');
   edit.setAttribute('title','클릭하여 제목을 수정하고 글자 서식 팝업을 사용하세요');
   const f=rect.style;
   edit.style.cssText=`position:absolute;left:${rect.x}px;top:${rect.y-9}px;width:${rect.w}px;min-height:${Math.max(32,rect.h+20)}px;box-sizing:border-box;margin:0;padding:9px 0 11px;pointer-events:auto;cursor:text;outline:0;white-space:pre-wrap;overflow-wrap:anywhere;line-height:${f.lineHeight};letter-spacing:${f.letterSpacing}px;text-indent:${f.textIndent}px;text-align:${rect.align};color:transparent;caret-color:${f.color};font-size:${f.size}px;font-weight:${f.weight};font-family:${resolveFont(f.family)};background:transparent;`;
   edit.innerHTML=b.galleryTitleRichHtml?safeRichMarkup(b.galleryTitleRichHtml):esc(rect.plain).replace(/\n/g,'<div></div>');
   edit.contentEditable='true';edit.spellcheck=false;
   const save=()=>window.dfSaveGalleryTitleRich?.(edit);
   edit.onpointerdown=e=>{e.stopPropagation();wrapper.draggable=false};
   edit.onclick=e=>{e.stopPropagation();if(state.selected!==b.id)selectBlock(b.id)};
   edit.ondblclick=e=>e.stopPropagation();edit.ondragstart=e=>e.stopPropagation();
   edit.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();edit.blur()}};
   edit.onfocus=()=>{wrapper.draggable=false;if(state.selected!==b.id)selectBlock(b.id);edit.classList.add('editing');edit.style.color=f.color;edit.style.background='#fff'};
   edit.oninput=save;
   edit.onblur=()=>{save();edit.classList.remove('editing');edit.style.color='transparent';edit.style.background='transparent';wrapper.draggable=true;setTimeout(()=>{if(!document.querySelector('.df-gallery-title-edit:focus')&&!window.__dfToolbarHold)schedulePreview()},120)};
   stage.appendChild(edit);continue;
  }
  const item=b.items.find(x=>x.id===rect.itemId);
  if(rect.badgeAdd){
   if(!item)continue;
   const add=document.createElement('button');add.type='button';add.className='df-gallery-badge-trigger df-gallery-badge-add'+(state.gallerySelectedItem?.itemId===item.id?' for-selected':'');add.dataset.badgeItem=item.id;
   add.textContent='＋ 라벨';add.title='사진 좌상단 라벨 추가 (JPG에는 편집 버튼이 표시되지 않음)';
   add.style.cssText=`position:absolute;left:${rect.x}px;top:${rect.y}px;pointer-events:auto;z-index:3;`;
   add.addEventListener('pointerdown',e=>e.stopPropagation());
   add.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openBadgePanel(b,item,add)});
   stage.appendChild(add);continue;
  }
  if(rect.badge){
   if(!item)continue;
   const edit=document.createElement('div');edit.className='df-gallery-badge-edit';edit.setAttribute('role','textbox');
   edit.setAttribute('aria-label',`${item.name||'사진'} · 좌상단 라벨 바로 수정`);edit.setAttribute('title','라벨 글자를 클릭하면 텍스트 글자 서식 팝업이 열립니다');
   edit.dataset.richEditor='true';edit.dataset.galleryItem=item.id;edit.dataset.galleryBadge='1';edit.dataset.galleryBlock=b.id;
   const f=rect.style;
   edit.style.cssText=`position:absolute;left:${rect.x}px;top:${rect.y}px;width:${Math.max(20,rect.w)}px;min-height:${Math.max(18,rect.h)}px;box-sizing:border-box;margin:0;padding:${f.padY}px ${f.padX}px;pointer-events:auto;cursor:text;outline:0;white-space:nowrap;overflow:hidden;line-height:${f.lineHeight||1.2};letter-spacing:${f.letterSpacing||0}px;text-indent:${f.textIndent||0}px;text-align:${f.align||'left'};color:transparent;caret-color:${f.color};font-size:${f.size}px;font-weight:${f.weight||700};font-family:${resolveFont(f.family)};text-decoration:${f.underline?'underline':'none'};background:transparent;`;
   edit.innerHTML=esc(rect.plain).replace(/\n/g,'<div></div>');
   edit.contentEditable='true';edit.spellcheck=false;
   const save=()=>window.dfSaveGalleryBadge?.(edit);
   edit.onpointerdown=e=>{e.stopPropagation();wrapper.draggable=false};
   edit.onclick=e=>{e.stopPropagation();if(state.selected!==b.id)selectBlock(b.id);gallerySelectItem(b,item.id)};
   edit.ondblclick=e=>e.stopPropagation();edit.ondragstart=e=>e.stopPropagation();
   edit.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();edit.blur()}};
   edit.onfocus=()=>{wrapper.draggable=false;edit.classList.add('editing');if(state.selected!==b.id)selectBlock(b.id);gallerySelectItem(b,item.id);edit.style.color=f.color;edit.style.background=f.bg||'rgba(255,255,255,.35)'};
   edit.oninput=save;
   edit.onblur=()=>{save();edit.classList.remove('editing');edit.style.color='transparent';edit.style.background='transparent';wrapper.draggable=true;setTimeout(()=>{if(!document.querySelector('.df-gallery-badge-edit:focus')&&!window.__dfToolbarHold)schedulePreview()},120)};
   stage.appendChild(edit);
   const palette=document.createElement('button');palette.type='button';palette.className='df-gallery-badge-trigger df-gallery-badge-colors-btn';
   palette.dataset.badgeItem=item.id;if(state.gallerySelectedItem?.itemId===item.id)palette.classList.add('for-selected');
   palette.textContent='🎨';palette.title='라벨 문구·박스색·글자색·표시 설정';palette.setAttribute('aria-label','라벨 색상과 표시 설정');
   const controlX=Math.min(rect.photoX+rect.photoW-28,rect.x+rect.w+3);
   palette.style.cssText=`position:absolute;left:${controlX}px;top:${rect.y}px;pointer-events:auto;z-index:4;`;
   palette.addEventListener('pointerdown',e=>e.stopPropagation());
   palette.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();edit.blur();openBadgePanel(b,item,palette)});
   stage.appendChild(palette);continue;
  }
  const field=b.displayFields.find(x=>x.id===rect.fieldId);
  if(!item||!field)continue;
  const edit=document.createElement('div');edit.className='df-gallery-field-edit';edit.setAttribute('role','textbox');
  edit.setAttribute('aria-label',`${item.name||'사진'} · ${field.label} 바로 수정`);edit.setAttribute('title','이 글자를 클릭하면 이 자리에서 바로 수정합니다');edit.dataset.richEditor='true';
  edit.dataset.galleryItem=item.id;edit.dataset.galleryField=field.id;edit.dataset.galleryBlock=b.id;
  const f=rect.style;
  edit.style.cssText=`position:absolute;left:${rect.x}px;top:${rect.y}px;width:${Math.max(10,rect.w)}px;min-height:${Math.max(20,rect.h)}px;box-sizing:border-box;margin:0;padding:0;pointer-events:auto;cursor:text;outline:0;white-space:pre-wrap;overflow-wrap:anywhere;line-height:${f.lineHeight||1.36};letter-spacing:${f.letterSpacing||0}px;text-indent:${f.textIndent||0}px;text-align:${rect.align};color:${f.color};font-size:${f.size}px;font-weight:${f.weight||400};font-family:${resolveFont(f.family)};background:#ffffff;`;
  edit.innerHTML=item.richValues?.[field.id]?safeRichMarkup(item.richValues[field.id]):esc(rect.plain).replace(/\n/g,'\n');
  edit.contentEditable='true';edit.spellcheck=false;
  edit.onpointerdown=e=>{e.stopPropagation();wrapper.draggable=false};
  edit.onclick=e=>{e.stopPropagation();if(state.selected!==b.id)selectBlock(b.id);gallerySelectItem(b,item.id)};
  edit.ondblclick=e=>e.stopPropagation();
  edit.ondragstart=e=>e.stopPropagation();
  edit.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();edit.blur()}};
  edit.onfocus=()=>{wrapper.draggable=false;edit.classList.add('editing');if(state.selected!==b.id)selectBlock(b.id);gallerySelectItem(b,item.id)};
  edit.oninput=()=>saveField(edit);
  edit.onblur=()=>{edit.classList.remove('editing');wrapper.draggable=true;saveField(edit);setTimeout(()=>{if(!document.querySelector('.df-gallery-field-edit:focus')&&!window.__dfToolbarHold)schedulePreview()},220)};
  stage.appendChild(edit);
 }
 wrapper.appendChild(stage);
 if(typeof ResizeObserver!=='undefined'){
  const ro=new ResizeObserver(()=>{if(!stage.isConnected){ro.disconnect();return}stage.style.transform=`scale(${(canvas.offsetWidth||canvas.clientWidth||canvas.width)/canvas.width})`});ro.observe(canvas);
 }
}
window.dfMountGalleryEditors=mountEditors;
const oldPreview=window.renderPreview;
window.renderPreview=async function(version){
 await oldPreview(version);
 if(version!==state.renderVersion||state.mode!=='editor'||currentTab()?.type==='cutout')return;
 for(const wrapper of document.querySelectorAll('#previewPaper .preview-unit')){
  const b=state.blocks.find(x=>x.id===wrapper.dataset.blockId);
  if(b?.type==='gallery'){
   const canvas=wrapper.querySelector('canvas');if(canvas)mountEditors(wrapper,b,canvas);
  }
 }
};
})();
