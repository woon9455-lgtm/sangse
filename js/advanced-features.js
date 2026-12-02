/* DetailFlow v1.6.5.24 — unrestricted measurement dragging and local font selection. */
'use strict';
(() => {
  const SVG_NS='http://www.w3.org/2000/svg';
  const FEAT_VERSION='1.6.5.79';
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const escAttr=(v)=>esc(String(v??''));
  const numeric=(v,fallback=0)=>Number.isFinite(+v)?+v:fallback;
  const measureTypes=['measure'];
  const isCutout=()=>currentTab()?.type==='cutout';
  const typeObj=typeof tabTypes==='object'?tabTypes:null;
  if(typeObj)typeObj.cutout={title:'누끼 만들기',hint:'독립적인 누끼 편집기 · 고급 배경 제거와 지우기/복원 · 투명 PNG 저장'};

  function newMeasureLine(direction='h',offset=0){
    const o=offset*14;
    const p=direction==='v'?{x1:725+o,y1:115,x2:725+o,y2:440,textX:758+o,textY:275}:
            direction==='d'?{x1:520+o,y1:435,x2:683+o,y2:472,textX:615+o,textY:496}:
            {x1:180+o,y1:470+o,x2:630+o,y2:470+o,textX:402+o,textY:494+o};
    return {id:uid(),orientation:direction,label:direction==='h'?'가로cm':direction==='v'?'높이cm':'세로cm',color:'#40484e',width:2,...p};
  }
  function measureNew(){return {id:uid(),type:'measure',name:'사이즈 측정',src:'',filename:'',fontFamily:'default',title:'사이즈 측정',titleSize:48,titleColor:'#2d3035',titleAlign:'center',titleX:430,titleY:49,frameHeight:550,frameWidth:860,photoFit:'contain',zoom:90,photoWidthPx:null,panX:0,panY:0,lines:[newMeasureLine('h'),newMeasureLine('d'),newMeasureLine('v')]};}
  // v1.6.5.46: Accept measurement records from old project files without
  // discarding any saved coordinate, label, or photo. Only fill missing values.
  function normalizeMeasure(b){
    b.fontFamily=b.fontFamily||'default';b.title=String(b.title??'사이즈 측정');b.titleSize=clamp(numeric(b.titleSize,48),16,120);b.titleColor=b.titleColor||'#2d3035';
    b.frameHeight=clamp(Math.round(numeric(b.frameHeight,550)),220,3000);b.frameWidth=clamp(Math.round(numeric(b.frameWidth,860)),240,860);
    b.titleAlign=['left','center','right'].includes(b.titleAlign)?b.titleAlign:'center';
    b.titleX=Number.isFinite(Number(b.titleX))?Number(b.titleX):({left:52,center:430,right:808}[b.titleAlign]);
    b.titleY=Number.isFinite(Number(b.titleY))?Number(b.titleY):49;
    b.photoFit=['contain','cover'].includes(b.photoFit)?b.photoFit:'cover';b.photoWidthPx=Number(b.photoWidthPx)>0?clamp(Math.round(Number(b.photoWidthPx)),30,2500):null;b.zoom=clamp(numeric(b.zoom,100),15,500);b.panX=numeric(b.panX);b.panY=numeric(b.panY);
    // An intentionally empty array remains empty. Never fabricate measurements
    // where the old project did not store them.
    if(!Array.isArray(b.lines))b.lines=[];
    b.lines=b.lines.map(line=>line&&typeof line==='object'&&!Array.isArray(line)?line:{label:String(line??'')});
    const used=new Set();
    b.lines.forEach((l,i)=>{
      if(!l.id||used.has(String(l.id)))l.id=uid();used.add(String(l.id));
      const orientation=['h','v','d'].includes(l.orientation)?l.orientation:'h';
      l.orientation=orientation;
      const fallback=newMeasureLine(orientation,i);
      for(const key of ['x1','y1','x2','y2','textX','textY']){
        const value=l[key];
        l[key]=(value!==null&&value!==undefined&&value!==''&&Number.isFinite(Number(value)))?Number(value):fallback[key];
      }
      if(!l.color)l.color='#40484e';
      if(l.label===undefined||l.label===null)l.label=`선 ${i+1}`;
      if(!Number.isFinite(Number(l.width))||Number(l.width)<=0)l.width=2;
      l.fontSize=clamp(numeric(l.fontSize,20),8,180);
      l.fontFamily=l.fontFamily||b.fontFamily;
      l.fontWeight=clamp(numeric(l.fontWeight,600),100,900);
      l.letterSpacing=clamp(numeric(l.letterSpacing,0),-5,20);
      l.lineHeight=clamp(numeric(l.lineHeight,1.4),.8,3);
      l.textIndent=clamp(numeric(l.textIndent,0),0,160);
      l.textColor=l.textColor||l.color;
      l.forceTextColor=!!l.forceTextColor;l.underline=!!l.underline;
    });
    if(!Array.isArray(b.selectedMeasureIds))b.selectedMeasureIds=[];
    b.selectedMeasureIds=b.selectedMeasureIds.filter(id=>b.lines.some(l=>l.id===id));
    return b;
  }
  function newCutout(name='누끼 1',src='',filename=''){
    return {id:uid(),type:'cutoutImage',name,src,filename,tolerance:40,softness:5,tool:'none',brushSize:22,bgPoint:null,strokes:[],exportSelected:true};
  }
  function normalizeCutout(b){
    b.tolerance=clamp(numeric(b.tolerance,40),5,180);b.softness=clamp(numeric(b.softness,5),0,25);
    b.brushSize=clamp(numeric(b.brushSize,22),2,100);
    if(!Array.isArray(b.strokes))b.strokes=[];
    if(!['none','pick','erase','restore'].includes(b.tool))b.tool='none';
    return b;
  }
  window.blockIcon=(type)=>type==='measure'?'📏':type==='cutoutImage'?'✂':type==='shape'?'⬡':type==='table'?'▦':type==='gallery'?'▣':type==='banner'?'★':type==='posterImage'?'◩':type==='text'?'≡':type==='spacer'?'↕':type==='notice'?'▤':'▧';
  window.blockType=(type)=>type==='measure'?'사이즈 측정':type==='cutoutImage'?'누끼 PNG':type==='shape'?'도형':type==='table'?'규격표':type==='gallery'?'사진+규격표':type==='banner'?'혜택 배너':type==='posterImage'?'정사각 썸네일':type==='text'?'텍스트':type==='spacer'?'여백 블록':type==='notice'?'상품정보고시':'이미지';

  // A single typography model feeds preview SVG and exported canvas.
  // Rich-format fragments take precedence until the user applies a whole-label
  // setting; batch settings reset only styling markup, never the label text.
  function measureTextRuns(content,html,size,family,color,underline=false,weight=600,letterSpacing=0,lineHeight=1.4){
    try{return parseRichRuns({content:String(content||''),richHtml:html||'',fontSize:size,fontFamily:family,fontWeight:weight,textColor:color,underline,letterSpacing,lineHeight})}
    catch{return [{text:String(content||''),size,family,color,weight,underline,letterSpacing,lineHeight}]}
  }
  function measureTextLines(content,runs){
    const lines=[[]];
    for(const run of runs){
      const pieces=String(run.text||'').split('\n');
      pieces.forEach((value,i)=>{if(i)lines.push([]);if(value)lines[lines.length-1].push({...run,text:value})});
    }
    return lines;
  }
  function drawMeasureText(ctx,content,html,x,y,align,size,family,color,weight=600,underline=false,forceColor=false,letterSpacing=0,lineHeight=1.4,textIndent=0){
    const runs=measureTextRuns(content,html,size,family,color,underline,weight,letterSpacing,lineHeight);
    const lines=measureTextLines(content,runs),leading=size*lineHeight;
    ctx.save();ctx.textBaseline='middle';ctx.textAlign='left';
    lines.forEach((line,i)=>{
      const parts=[];let totalWidth=0;
      for(const run of line){
        const sz=clamp(Number(run.size)||size,8,180),font=`${clamp(Number(run.weight)||weight,100,900)} ${sz}px ${resolveFont(run.family||family)}`;
        const spacing=clamp(Number(run.letterSpacing??letterSpacing)||0,-20,40);
        ctx.font=font;
        for(const char of String(run.text||'')){
          const width=ctx.measureText(char).width+(char===' '?0:spacing);
          parts.push({char,width,sz,font,color:forceColor?color:(run.color||color),underline:!!run.underline});totalWidth+=width;
        }
      }
      let xx=x-(align==='right'?totalWidth:align==='center'?totalWidth/2:0)+(i===0?textIndent:0);
      const yy=y+(i-(lines.length-1)/2)*leading;
      for(const part of parts){ctx.fillStyle=part.color;ctx.font=part.font;ctx.fillText(part.char,xx,yy);
        if(part.underline){ctx.strokeStyle=part.color;ctx.lineWidth=Math.max(1,part.sz*.055);ctx.beginPath();ctx.moveTo(xx,yy+part.sz*.48);ctx.lineTo(xx+part.width,yy+part.sz*.48);ctx.stroke()}
        xx+=part.width;
      }
    });
    ctx.restore();
  }
  function svgRich(textElement,content,html,size,family,color,forceColor=false,weight=600,letterSpacing=0,lineHeight=1.4,textIndent=0){
    const runs=measureTextRuns(content,html,size,family,color,false,weight,letterSpacing,lineHeight),lines=measureTextLines(content,runs);
    textElement.replaceChildren();
    const baseX=Number(textElement.getAttribute('x'))||0,baseY=Number(textElement.getAttribute('y'))||0;
    lines.forEach((line,i)=>{
      const row=svgEl('tspan',{x:baseX+(i===0?textIndent:0),y:baseY+(i-(lines.length-1)/2)*size*lineHeight});
      for(const run of line){
        const span=svgEl('tspan');span.textContent=run.text;
        span.setAttribute('fill',forceColor?color:(run.color||color));span.style.fontFamily=resolveFont(run.family||family);
        span.style.fontSize=clamp(Number(run.size)||size,8,180)+'px';
        span.style.fontWeight=String(clamp(Number(run.weight)||weight,100,900));
        span.style.letterSpacing=clamp(Number(run.letterSpacing??letterSpacing)||0,-5,20)+'px';
        if(run.underline)span.style.textDecoration='underline';row.appendChild(span);
      }
      textElement.appendChild(row);
    });
  }

  // -------- Measurement block canvas --------
  function paintMeasurementLine(ctx,l,scale,top,fontFamily='default'){
    const x1=l.x1*scale,y1=(top+l.y1)*scale,x2=l.x2*scale,y2=(top+l.y2)*scale;
    ctx.save();ctx.strokeStyle=l.color||'#40484e';ctx.lineWidth=clamp(numeric(l.width,2),1,16)*scale;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    // Delicate perpendicular ticks at both ends.
    const dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy)||1,px=-dy/len,py=dx/len,tick=11*scale;
    for(const [x,y] of [[x1,y1],[x2,y2]]){ctx.beginPath();ctx.moveTo(x-px*tick,y-py*tick);ctx.lineTo(x+px*tick,y+py*tick);ctx.stroke();}
    drawMeasureText(ctx,l.label||'',l.richHtml,l.textX*scale,(top+l.textY)*scale,'center',clamp(Number(l.fontSize)||20,8,180)*scale,l.fontFamily||fontFamily,l.textColor||l.color||'#40484e',Number(l.fontWeight)||600,l.underline,l.forceTextColor,(Number(l.letterSpacing)||0)*scale,l.lineHeight??1.4,(Number(l.textIndent)||0)*scale);
    ctx.restore();
  }
  async function renderMeasureCanvas(b,width){
    normalizeMeasure(b);const W=Math.floor(width),scale=W/860,titleH=String(b.title||'').trim()?94:0,photoH=b.frameHeight,H=Math.ceil((titleH+photoH)*scale),frameW=Math.round(b.frameWidth*scale),frameX=Math.round((W-frameW)/2);
    const canvas=makeCanvas(W,H),ctx=canvas.getContext('2d');ctx.fillStyle=b.blockFillColor||'#fff';ctx.fillRect(0,0,W,H);
    const photoY=Math.round(titleH*scale),photoPixels=Math.round(photoH*scale);
    ctx.save();ctx.beginPath();ctx.rect(frameX,photoY,frameW,photoPixels);ctx.clip();
    let imageLoaded=false;
    if(b.src){
      try{
        const img=await loadImage(b.src);
        if(!img?.naturalWidth||!img?.naturalHeight)throw new Error('유효한 사진 크기가 없습니다.');
        const fit=b.photoFit==='contain'?Math.min(frameW/img.naturalWidth,photoPixels/img.naturalHeight):Math.max(frameW/img.naturalWidth,photoPixels/img.naturalHeight);
        const ratio=b.photoWidthPx?b.photoWidthPx*scale/img.naturalWidth:fit*(b.zoom/100),pw=img.naturalWidth*ratio,ph=img.naturalHeight*ratio;
        const maxX=Math.max(0,(frameW+pw)/2-30*scale),maxY=Math.max(0,(photoPixels+ph)/2-30*scale);
        b.panX=clamp(b.panX,-maxX/scale,maxX/scale);b.panY=clamp(b.panY,-maxY/scale,maxY/scale);
        const photoLayer=makeCanvas(W,photoPixels),photoCtx=photoLayer.getContext('2d');
        photoCtx.drawImage(img,frameX+(frameW-pw)/2+b.panX*scale,(photoPixels-ph)/2+b.panY*scale,pw,ph);
        ctx.drawImage(photoLayer,0,photoY);imageLoaded=true;
      }catch(err){
        // A project may contain an expired blob: URL or a photo that could not
        // be decoded on this computer. Preserve measurement overlays/labels;
        // only the damaged photo requires replacement, not the whole block.
        console.warn('[DetailFlow] 사이즈 측정 사진 복원 실패:',b.filename||'',err);
      }
    }
    if(!imageLoaded){
      ctx.fillStyle='#f3f7fa';ctx.fillRect(frameX,photoY,frameW,photoPixels);
      ctx.fillStyle='#7d8fa0';ctx.font=`600 ${22*scale}px ${resolveFont('default')}`;ctx.textAlign='center';
      const message=b.src?'사진을 읽지 못했습니다 · 오른쪽에서 사진 다시 첨부':'사진 불러오기 → 측정선 배치';
      ctx.fillText(message,W/2,photoY+photoPixels/2);
    }
    ctx.restore();
    if(titleH)drawMeasureText(ctx,b.title,b.titleRich,(b.titleX??430)*scale,(b.titleY??49)*scale,b.titleAlign||'center',b.titleSize*scale,b.fontFamily,b.titleColor,700,!!b.titleUnderline);
    for(const line of b.lines)paintMeasurementLine(ctx,line,scale,titleH,b.fontFamily);
    return canvas;
  }
  function svgEl(tag,attrs={}){const e=document.createElementNS(SVG_NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e;}
  window.dfSaveMeasureRich=function(editor){
    const wrapper=editor?.closest?.('.preview-unit');
    if(wrapper?._saveMeasureRich)wrapper._saveMeasureRich(editor);
  };
  function addMeasurementControls(wrapper,b,canvas){
    if(wrapper.querySelector('.measure-overlay'))return;
    normalizeMeasure(b);
    const top=String(b.title||'').trim()?94:0,width=860,height=top+b.frameHeight;
    const overlay=svgEl('svg',{class:'measure-overlay',viewBox:`0 0 ${width} ${height}`,'aria-label':'사이즈 측정선 및 글자 편집'});
    overlay.style.aspectRatio=`${width} / ${height}`;
    const findLine=id=>b.lines.find(l=>l.id===id);
    const measureSelected=()=>Array.isArray(b.selectedMeasureIds)?b.selectedMeasureIds:[];
    const updateMeasureSelection=(ids,openToolbar=false)=>{
      b.selectedMeasureIds=[...new Set(ids)].filter(id=>!!findLine(id));
      const last=b.selectedMeasureIds[b.selectedMeasureIds.length-1]||null;
      b.activeMeasureId=last;b.activeMeasurePart=last?'label':null;
      if(!editing)drawAll();
      renderProps();
      if(openToolbar&&b.selectedMeasureIds.length)window.dfMeasureToolbarSelectionChanged?.(b);
      else window.dfMeasureToolbarClearSelection?.(b);
    };
    let editing=null;
    let photoPainting=0;
    const refreshPhoto=()=>{
      const seq=++photoPainting;
      requestAnimationFrame(async()=>{
        if(seq!==photoPainting||!wrapper.isConnected)return;
        try{const fresh=await renderMeasureCanvas(b,canvas.width);if(seq!==photoPainting||!wrapper.isConnected)return;
          const cx=canvas.getContext('2d');cx.clearRect(0,0,canvas.width,canvas.height);cx.drawImage(fresh,0,0);updatePhotoBounds();
        }catch(err){console.warn('측정 사진 미리보기 업데이트 실패',err)}
      });
    };
    const drawAll=()=>{
      if(editing)return;
      overlay.replaceChildren();
      if(String(b.title||'').trim()){
       const title=svgEl('text',{x:b.titleX,y:b.titleY,'text-anchor':{left:'start',center:'middle',right:'end'}[b.titleAlign],
        'dominant-baseline':'middle',class:'measure-title-target','data-part':'title'});
       title.style.fontWeight='700';svgRich(title,b.title,b.titleRich,b.titleSize,b.fontFamily,b.titleColor,false,700);
       overlay.append(title);
      }
      for(const l of b.lines){
        const selected=b.selectedMeasureIds.includes(l.id);
        const group=svgEl('g',{'data-line':l.id,class:selected?'measure-line selected':'measure-line'});
        const x1=l.x1,y1=top+l.y1,x2=l.x2,y2=top+l.y2;
        const visible=svgEl('line',{x1,y1,x2,y2,stroke:l.color,'stroke-width':Math.max(2,l.width)});
        const hit=svgEl('line',{x1,y1,x2,y2,class:'measure-line-hit',stroke:'transparent','stroke-width':22});hit.dataset.part='move';
        group.append(visible,hit);
        for(const part of ['p1','p2']){const point=part==='p1'?[x1,y1]:[x2,y2];const handle=svgEl('circle',{cx:point[0],cy:point[1],r:8,class:'measure-handle'});handle.dataset.part=part;group.append(handle)}
        const text=svgEl('text',{x:l.textX,y:top+l.textY,'text-anchor':'middle','dominant-baseline':'middle',class:'measure-label'});
        text.style.fontWeight=String(l.fontWeight||600);text.style.textDecoration=l.underline?'underline':'none';svgRich(text,l.label,l.richHtml,l.fontSize,l.fontFamily,l.textColor||l.color,l.forceTextColor,Number(l.fontWeight)||600,l.letterSpacing||0,l.lineHeight??1.4,l.textIndent||0);text.dataset.part='label';
        // Add a transparent, slightly enlarged hit target so grabbing a label is reliable
        // even between letters and at small preview zoom levels.
        const approxWidth=Math.max(40,...String(l.label||'').split('\n').map(row=>Array.from(row).length*((Number(l.fontSize)||20)*.94+Math.max(0,Number(l.letterSpacing)||0))));
        const hitWidth=Math.min(680,approxWidth+22),hitHeight=Math.max(32,Math.max(1,String(l.label||'').split('\n').length)*(Number(l.fontSize)||20)*(l.lineHeight||1.4)+8);
        const labelTarget=svgEl('rect',{x:l.textX-hitWidth/2,y:top+l.textY-hitHeight/2,width:hitWidth,height:hitHeight,rx:6,
          class:'measure-label-hit'+(selected?' selected':''),
          'data-part':'label','data-measure-label':l.id});
        group.append(labelTarget,text);overlay.append(group);
      }
    };
    wrapper._refreshMeasureSelection=drawAll;
    drawAll();wrapper.append(overlay);wrapper.classList.add('measure-unit');
    // The photo has a distinct interaction layer below the line-label SVG.
    // Selecting its rectangle enables corner handles like the thumbnail editor.
    const photoStage=document.createElement('div');photoStage.className='measure-photo-stage';
    photoStage.style.top=`${top/height*100}%`;photoStage.style.left=`${(860-b.frameWidth)/2/860*100}%`;photoStage.style.right='auto';photoStage.style.width=`${b.frameWidth/860*100}%`;
    photoStage.innerHTML='<div class="measure-photo-outline"><span class="measure-photo-corner nw" data-photo-corner="nw"></span><span class="measure-photo-corner ne" data-photo-corner="ne"></span><span class="measure-photo-corner sw" data-photo-corner="sw"></span><span class="measure-photo-corner se" data-photo-corner="se"></span><span class="measure-photo-selection-hint">사진 드래그 이동 · 모서리 크기 조절</span></div>';
    photoStage.style.pointerEvents='none';
    const photoOutline=photoStage.querySelector('.measure-photo-outline');photoOutline.style.pointerEvents='auto';
    // Display image-specific outline/handles rather than selecting the whole 860px frame.
    const photoReference=new Image();
    const updatePhotoBounds=()=>{if(!photoReference.naturalWidth||!photoReference.naturalHeight)return;
      const fit=b.photoFit==='contain'?Math.min(b.frameWidth/photoReference.naturalWidth,b.frameHeight/photoReference.naturalHeight):Math.max(b.frameWidth/photoReference.naturalWidth,b.frameHeight/photoReference.naturalHeight);const ratio=b.photoWidthPx?b.photoWidthPx/photoReference.naturalWidth:fit*(b.zoom/100),pw=photoReference.naturalWidth*ratio,ph=photoReference.naturalHeight*ratio;
      photoOutline.style.inset='auto';photoOutline.style.left=((b.frameWidth-pw)/2+b.panX)/b.frameWidth*100+'%';photoOutline.style.top=((b.frameHeight-ph)/2+b.panY)/b.frameHeight*100+'%';
      photoOutline.style.width=pw/b.frameWidth*100+'%';photoOutline.style.height=ph/b.frameHeight*100+'%';
    };
    photoReference.onload=updatePhotoBounds;if(b.src)photoReference.src=b.src;
    wrapper.append(photoStage);
    photoStage.addEventListener('pointerdown',ev=>{
      if(ev.button!==0)return;ev.preventDefault();ev.stopPropagation();
      if(state.selected!==b.id){state.selected=b.id;renderList();renderProps();wrapper.classList.add('active')}
      wrapper.classList.add('measure-photo-selected');
      const corner=ev.target.closest('[data-photo-corner]')?.dataset.photoCorner||null;
      if(corner&&b.photoWidthPx&&photoReference.naturalWidth){const fit=b.photoFit==='contain'?Math.min(b.frameWidth/photoReference.naturalWidth,b.frameHeight/photoReference.naturalHeight):Math.max(b.frameWidth/photoReference.naturalWidth,b.frameHeight/photoReference.naturalHeight);b.zoom=clamp(Math.round(b.photoWidthPx/(photoReference.naturalWidth*fit)*100),15,500);b.photoWidthPx=null;}
      const start={id:ev.pointerId,x:ev.clientX,y:ev.clientY,panX:b.panX,panY:b.panY,zoom:b.zoom,corner};
      photoStage.setPointerCapture(ev.pointerId);wrapper.draggable=false;
      const move=e=>{if(e.pointerId!==start.id)return;const rect=photoStage.getBoundingClientRect(),factor=b.frameWidth/Math.max(1,rect.width);const dx=(e.clientX-start.x)*factor,dy=(e.clientY-start.y)*factor;
        if(corner){const sx=corner.includes('e')?1:-1,sy=corner.includes('s')?1:-1;const delta=(sx*dx+sy*dy)*.23;b.zoom=clamp(Math.round(start.zoom+delta),15,500)}
        else{b.panX=start.panX+dx;b.panY=start.panY+dy}
        refreshPhoto();updatePhotoBounds();const zoomInput=$('measureZoom');if(zoomInput)zoomInput.value=Math.round(b.zoom);
      };
      const end=e=>{if(e.pointerId!==start.id)return;photoStage.removeEventListener('pointermove',move);photoStage.removeEventListener('pointerup',end);photoStage.removeEventListener('pointercancel',end);wrapper.draggable=true;try{photoStage.releasePointerCapture(e.pointerId)}catch{}if(corner)renderProps();refreshPhoto();};
      photoStage.addEventListener('pointermove',move);photoStage.addEventListener('pointerup',end);photoStage.addEventListener('pointercancel',end);
    });
    photoStage.addEventListener('wheel',e=>{if(!photoReference.naturalWidth)return;e.preventDefault();e.stopPropagation();if(b.photoWidthPx){const fit=b.photoFit==='contain'?Math.min(b.frameWidth/photoReference.naturalWidth,b.frameHeight/photoReference.naturalHeight):Math.max(b.frameWidth/photoReference.naturalWidth,b.frameHeight/photoReference.naturalHeight);b.zoom=clamp(Math.round(b.photoWidthPx/(photoReference.naturalWidth*fit)*100),15,500)}b.photoWidthPx=null;b.zoom=clamp(b.zoom+(e.deltaY>0?-5:5),15,500);refreshPhoto();updatePhotoBounds();const ctrl=$('measureZoom');if(ctrl)ctrl.value=b.zoom;},{passive:false});
    // Pull the bottom edge to resize the complete measurement block, not the photo crop.
    const grip=document.createElement('div');grip.className='measure-block-resize';grip.innerHTML='<span>↕ 블록 높이 조절</span>';grip.title='위아래로 드래그하여 사이즈 측정 블록 높이 변경';wrapper.append(grip);
    grip.addEventListener('pointerdown',ev=>{
      if(ev.button!==0)return;ev.preventDefault();ev.stopPropagation();
      const startHeight=b.frameHeight,startY=ev.clientY,factor=wrapper.getBoundingClientRect().width/860;
      const initialLines=b.lines.map(line=>({line,y1:line.y1,y2:line.y2,textY:line.textY}));
      wrapper.draggable=false;grip.setPointerCapture(ev.pointerId);wrapper.classList.add('measure-resizing');
      const move=e=>{const next=clamp(Math.round(startHeight+(e.clientY-startY)/Math.max(.05,factor)),220,3000);b.frameHeight=next;
        const ratio=next/startHeight;for(const original of initialLines){for(const key of ['y1','y2','textY'])original.line[key]=Math.round(original[key]*ratio)}
        wrapper.style.height=`${Math.round((top+next)*factor)}px`;canvas.style.height='100%';
        const label=$('measureHeight');if(label)label.value=next;
      };
      const end=e=>{grip.removeEventListener('pointermove',move);grip.removeEventListener('pointerup',end);grip.removeEventListener('pointercancel',end);wrapper.classList.remove('measure-resizing');wrapper.draggable=true;wrapper.style.height='';canvas.style.height='';schedulePreview()};
      grip.addEventListener('pointermove',move);grip.addEventListener('pointerup',end,{once:true});grip.addEventListener('pointercancel',end,{once:true});
    });
    // Four side handles adjust the photo/frame independently within the 860px page.
    for(const side of ['top','bottom','left','right']){
     const edge=document.createElement('div');edge.className='df78-measure-side '+side;edge.title='드래그하여 사진 블록의 '+(side==='top'||side==='bottom'?'높이':'가로폭')+' 변경';
     if(side==='top')edge.style.top=(top/height*100)+'%';
     wrapper.append(edge);
     edge.addEventListener('pointerdown',ev=>{
      if(ev.button!==0)return;ev.preventDefault();ev.stopPropagation();
      const start={x:ev.clientX,y:ev.clientY,w:b.frameWidth,h:b.frameHeight,lines:b.lines.map(l=>({l,y1:l.y1,y2:l.y2,textY:l.textY}))};
      const factor=860/Math.max(1,wrapper.getBoundingClientRect().width);wrapper.draggable=false;edge.setPointerCapture(ev.pointerId);
      const move=e=>{if(e.pointerId!==ev.pointerId)return;
       if(side==='left'||side==='right')b.frameWidth=clamp(Math.round(start.w+((side==='left'?start.x-e.clientX:e.clientX-start.x)*factor)*2),240,860);
       else{b.frameHeight=clamp(Math.round(start.h+(side==='top'?(start.y-e.clientY):(e.clientY-start.y))*factor),220,3000);const ratio=b.frameHeight/start.h;for(const a of start.lines){a.l.y1=a.y1*ratio;a.l.y2=a.y2*ratio;a.l.textY=a.textY*ratio}}
       if($('measureWidth'))$('measureWidth').value=b.frameWidth;if($('measureHeight'))$('measureHeight').value=b.frameHeight;
       wrapper.classList.add('measure-resizing');
      };
      const end=e=>{if(e.pointerId!==ev.pointerId)return;edge.removeEventListener('pointermove',move);edge.removeEventListener('pointerup',end);edge.removeEventListener('pointercancel',end);try{edge.releasePointerCapture(ev.pointerId)}catch{}wrapper.draggable=true;wrapper.classList.remove('measure-resizing');schedulePreview()};
      edge.addEventListener('pointermove',move);edge.addEventListener('pointerup',end);edge.addEventListener('pointercancel',end);
     });
    }
    const mousePos=e=>{const rect=overlay.getBoundingClientRect();return {x:(e.clientX-rect.left)/rect.width*width,y:(e.clientY-rect.top)/rect.height*height}};
    const startEdit=(part,line)=>{
      if(editing)return;
      if(part==='title'){b.selectedMeasureIds=[];window.dfMeasureToolbarClearSelection?.(b)}
      const target=part==='title'?b:line;
      if(!target)return;
      const plain=part==='title'?b.title:line.label,rich=part==='title'?b.titleRich:line.richHtml;
      const x=part==='title'?b.titleX:line.textX,y=part==='title'?b.titleY:top+line.textY;
      const fontSize=part==='title'?b.titleSize:line.fontSize;
      const family=part==='title'?b.fontFamily:line.fontFamily;
      const color=part==='title'?b.titleColor:(line.textColor||line.color);
      const align=part==='title'?b.titleAlign:'center';
      // SVG foreignObject preserves the exact coordinate system even if the preview is scaled.
      const w=part==='title'?Math.min(width-20,Math.max(310,width-42)):Math.max(170,Math.min(440,Math.max(String(plain).length*fontSize*.8+75,220)));
      const h=Math.max(40,Math.ceil(fontSize*2.15));
      const obj=svgEl('foreignObject',{x:x-(align==='center'?w/2:align==='right'?w:0),y:y-h/2,width:w,height:h,class:'measure-edit-foreign'});
      const editor=document.createElement('div');editor.setAttribute('xmlns','http://www.w3.org/1999/xhtml');editor.className='df-measure-edit';
      editor.dataset.measurePart=part;if(line)editor.dataset.measureLine=line.id;editor.dataset.richEditor='true';
      editor.contentEditable='true';editor.spellcheck=false;editor.style.cssText=`box-sizing:border-box;width:100%;min-height:${h}px;padding:4px 7px;outline:2px solid #2588db;outline-offset:-2px;border-radius:5px;background:rgba(255,255,255,.98);box-shadow:0 2px 12px rgba(18,51,92,.2);color:${color};font-size:${fontSize}px;font-family:${resolveFont(family)};font-weight:${part==='title'?700:600};text-align:${align};line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere;`;
      editor.innerHTML=safeRichMarkup(rich,String(plain));obj.append(editor);
      const snapshot={part,lineId:line?.id,obj,editor};editing=snapshot;overlay.replaceChildren(obj);
      window.dfSaveMeasureRich(editor);
      editor.addEventListener('input',()=>{window.dfSaveMeasureRich(editor);syncInputs(part,line)});
      editor.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();editor.blur()} /* Enter inserts a new line */ });
      const done=()=>{if(!editing||editing!==snapshot)return;if(window.__dfToolbarHold){setTimeout(()=>{if(document.activeElement!==editor)editor.focus({preventScroll:true})},0);return}
        window.dfSaveMeasureRich(editor);editing=null;wrapper.draggable=true;drawAll();renderProps();schedulePreview()};
      editor.addEventListener('blur',()=>setTimeout(done,100));
      wrapper.draggable=false;editor.focus({preventScroll:true});const r=document.createRange();r.selectNodeContents(editor);r.collapse(false);const sel=window.getSelection();sel?.removeAllRanges();sel?.addRange(r);
    };
    const syncInputs=(part,line)=>{const field=part==='title'?'measureTitle':`measureLabel_${b.lines.indexOf(line)}`;const input=$(field);if(input)input.value=part==='title'?b.title:line.label;};
    // Persist edits against this particular measurement block, even when other
    // measurement blocks exist in the same project.
    const saveMeasureEditor=(editor)=>{
      const targetPart=editor?.dataset.measurePart;
      if(!editor||!['title','label'].includes(targetPart))return;
      const item=targetPart==='label'?findLine(editor.dataset.measureLine):null;
      if(targetPart==='label'&&!item)return;
      const value=editor.innerText.replace(/\r/g,'').replace(/\n$/,'');
      if(targetPart==='title'){b.title=value;b.titleRich=safeRichMarkup(editor.innerHTML,value)}
      else{item.label=value;item.richHtml=safeRichMarkup(editor.innerHTML,value)}
    };
    wrapper._saveMeasureRich=saveMeasureEditor;

    let drag=null;
    overlay.addEventListener('pointerdown',ev=>{
      if(ev.button!==0||editing)return;
      const labelTarget=ev.target.closest('.measure-label, .measure-label-hit');
      const group=ev.target.closest('[data-line]'),isTitle=!!ev.target.closest('.measure-title-target');
      if(!group&&!isTitle)return;
      ev.preventDefault();ev.stopPropagation();
      if(state.selected!==b.id){state.selected=b.id;renderList();renderProps();wrapper.classList.add('active')}
      const l=group?findLine(group.dataset.line):null;
      const part=isTitle?'title':labelTarget?'label':ev.target.dataset.part||'move';
      if(part==='label'&&l&&(ev.ctrlKey||ev.metaKey)){
        const ids=new Set(measureSelected());
        if(ids.has(l.id))ids.delete(l.id);else ids.add(l.id);
        // Ctrl/Cmd+click toggles the label without moving it.
        updateMeasureSelection([...ids],ids.size>0);
        return;
      }
      if(part==='label'&&l){
        const already=measureSelected();
        // Preserve a multi-selection while starting to drag one of its labels;
        // plain clicking a different label selects only that label.
        if(!already.includes(l.id)||already.length===0)b.selectedMeasureIds=[l.id];
        b.activeMeasureId=l.id;b.activeMeasurePart='label';
      }else if(isTitle){
        b.selectedMeasureIds=[];
        window.dfMeasureToolbarClearSelection?.(b);
      }
      const start=mousePos(ev);
      drag={id:l?.id,part,start,original:isTitle?{titleX:b.titleX,titleY:b.titleY}:{...l},moved:false};
      wrapper.draggable=false;
      // Do not replace the SVG title node on pointerdown: keeping the same DOM
      // element allows the browser's native dblclick to fire reliably.
      if(!isTitle)drawAll();
      window.addEventListener('pointermove',onPointerMove);window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
    });
    const onPointerMove=ev=>{
      if(!drag||editing)return;
      const line=drag.id?findLine(drag.id):null,pos=mousePos(ev),dx=pos.x-drag.start.x,dy=pos.y-drag.start.y;
      if(Math.abs(dx)+Math.abs(dy)>1.8)drag.moved=true;else if(!drag.moved)return;
      const move=(obj,k,n)=>{if(Number.isFinite(n))obj[k]=Math.round(clamp(n,-10000,10000))};
      if(drag.part==='title'){move(b,'titleX',drag.original.titleX+dx);move(b,'titleY',drag.original.titleY+dy)}
      else if(line&&drag.part==='move'){for(const k of ['x1','x2','textX'])move(line,k,drag.original[k]+dx);for(const k of ['y1','y2','textY'])move(line,k,drag.original[k]+dy)}
      else if(line&&drag.part==='label'){move(line,'textX',drag.original.textX+dx);move(line,'textY',drag.original.textY+dy)}
      else if(line){const kx=drag.part==='p1'?'x1':'x2',ky=drag.part==='p1'?'y1':'y2';move(line,kx,drag.original[kx]+dx);move(line,ky,drag.original[ky]+dy)}
      drawAll();
    };
    const end=()=>{window.removeEventListener('pointermove',onPointerMove);window.removeEventListener('pointerup',end);window.removeEventListener('pointercancel',end);
      if(!drag)return;const moved=drag.moved,part=drag.part,id=drag.id;drag=null;wrapper.draggable=true;
      if(part==='label'&&id){
        // Plain click selects one; dragging an already-selected label keeps its set.
        if(!moved){b.selectedMeasureIds=[id];b.activeMeasureId=id;b.activeMeasurePart='label';}
        if(!moved||b.selectedMeasureIds.length>1)window.dfMeasureToolbarSelectionChanged?.(b);
      }
      renderProps();if(moved)schedulePreview();else if(!editing&&part!=='title')drawAll();};
    overlay.addEventListener('dblclick',ev=>{
      if(editing)return;
      // Labels remain draggable only; their text is edited in the right properties pane.
      const part=ev.target.closest('.measure-title-target')?'title':null;
      if(!part)return;
      const g=ev.target.closest('[data-line]'),line=g?findLine(g.dataset.line):null;
      ev.preventDefault();ev.stopPropagation();startEdit(part,line);
    });
  }

  // -------- Advanced offline cutout: edge-connected background + brush corrections --------
  function sampleAt(imageData,x,y){const w=imageData.width,h=imageData.height,ix=clamp(Math.round(x),0,w-1),iy=clamp(Math.round(y),0,h-1),i=(iy*w+ix)*4,p=imageData.data;return [p[i],p[i+1],p[i+2]];}
  function colorDistance(p,i,c){
    // Luma is deliberately less sensitive than chroma to naturally varying shadows.
    const dr=p[i]-c[0],dg=p[i+1]-c[1],db=p[i+2]-c[2],lum=(dr*.299+dg*.587+db*.114);
    return Math.sqrt(.60*(dr*dr+dg*dg+db*db)+.40*3*lum*lum);
  }
  function cutoutMask(src,b){
    normalizeCutout(b);
    const W=src.width,H=src.height,N=W*H,p=src.data;
    const borderSamples=[sampleAt(src,0,0),sampleAt(src,W-1,0),sampleAt(src,0,H-1),sampleAt(src,W-1,H-1)];
    if(b.bgPoint){const x=b.bgPoint.x*W,y=b.bgPoint.y*H;borderSamples.unshift(sampleAt(src,x,y));}
    const isBackground=(i,current=-1)=>{
      let score=Infinity;
      for(const c of borderSamples){const d=colorDistance(p,i*4,c);if(d<score)score=d;}
      if(score>b.tolerance*1.9)return false;
      if(current<0)return score<b.tolerance*1.05;
      const a=current*4,z=i*4;
      const grad=Math.sqrt(((p[z]-p[a])**2+(p[z+1]-p[a+1])**2+(p[z+2]-p[a+2])**2)/3);
      return grad<Math.max(24,b.tolerance*1.25);
    };
    const mark=new Uint8Array(N),queue=new Int32Array(N);let tail=0,head=0;
    const seed=i=>{if(!mark[i]&&isBackground(i)){mark[i]=1;queue[tail++]=i;}};
    for(let x=0;x<W;x++){seed(x);seed((H-1)*W+x)}
    for(let y=1;y<H-1;y++){seed(y*W);seed(y*W+W-1)}
    while(head<tail){
      const cur=queue[head++],x=cur%W,y=(cur/W)|0;
      const visit=j=>{if(!mark[j]&&isBackground(j,cur)){mark[j]=1;queue[tail++]=j;}};
      if(x>0)visit(cur-1);if(x<W-1)visit(cur+1);if(y>0)visit(cur-W);if(y<H-1)visit(cur+W);
    }
    const alpha=new Uint8Array(N);
    for(let i=0;i<N;i++)alpha[i]=mark[i]?0:255;
    const feather=Math.max(0,Math.round(b.softness*W/1000));
    if(feather>0){
      const radius=Math.min(20,feather),temp=new Uint8Array(N),size=radius*2+1;
      // 2-pass box feather, no expensive N*r scans.
      for(let y=0;y<H;y++){
        let sum=0,off=y*W;
        for(let x=-radius;x<=radius;x++)sum+=alpha[off+clamp(x,0,W-1)];
        for(let x=0;x<W;x++){
          temp[off+x]=Math.round(sum/size);
          sum+=alpha[off+clamp(x+radius+1,0,W-1)]-alpha[off+clamp(x-radius,0,W-1)];
        }
      }
      for(let x=0;x<W;x++){
        let sum=0;
        for(let y=-radius;y<=radius;y++)sum+=temp[clamp(y,0,H-1)*W+x];
        for(let y=0;y<H;y++){
          alpha[y*W+x]=Math.round(sum/size);
          sum+=temp[clamp(y+radius+1,0,H-1)*W+x]-temp[clamp(y-radius,0,H-1)*W+x];
        }
      }
    }
    for(const stroke of b.strokes){
      const px=stroke.x*W,py=stroke.y*H,r=Math.max(1,(stroke.r||.03)*Math.min(W,H));
      const minX=Math.max(0,Math.floor(px-r)),maxX=Math.min(W-1,Math.ceil(px+r)),minY=Math.max(0,Math.floor(py-r)),maxY=Math.min(H-1,Math.ceil(py+r));
      for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
        const dist=Math.hypot(x-px,y-py)/r;
        if(dist>=1)continue;
        const w=dist<.85?1:(1-dist)/.15,idx=y*W+x,goal=stroke.type==='restore'?255:0;
        alpha[idx]=Math.round(alpha[idx]*(1-w)+goal*w);
      }
    }
    return alpha;
  }
  function cutoutBitmap(img,b,maxDim=Infinity){
    const sc=Math.min(1,maxDim/Math.max(img.naturalWidth,img.naturalHeight));
    const W=Math.max(1,Math.round(img.naturalWidth*sc)),H=Math.max(1,Math.round(img.naturalHeight*sc));
    const canvas=makeCanvas(W,H),ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,W,H);
    const image=ctx.getImageData(0,0,W,H),mask=cutoutMask(image,b);
    const d=image.data;for(let i=0;i<mask.length;i++)d[i*4+3]=Math.round(d[i*4+3]*mask[i]/255);
    ctx.putImageData(image,0,0);return canvas;
  }
  const checker=(ctx,W,H,size=18)=>{for(let y=0;y<H;y+=size)for(let x=0;x<W;x+=size){ctx.fillStyle=(Math.floor(x/size)+Math.floor(y/size))%2?'#e0e6ed':'#f6f8fa';ctx.fillRect(x,y,size,size)}};
  function previewBounds(img,size){const sc=Math.min(size*.92/img.naturalWidth,size*.92/img.naturalHeight);const w=img.naturalWidth*sc,h=img.naturalHeight*sc;return {x:(size-w)/2,y:(size-h)/2,w,h};}
  async function cutoutPreviewCanvas(b,size=440){const canvas=makeCanvas(size,size),ctx=canvas.getContext('2d');checker(ctx,size,size);if(!b.src){ctx.fillStyle='#748ba0';ctx.font='600 24px sans-serif';ctx.textAlign='center';ctx.fillText('사진을 추가해 주세요',size/2,size/2);return canvas;}
    const img=await loadImage(b.src),result=cutoutBitmap(img,b,720),r=previewBounds(img,size);ctx.drawImage(result,r.x,r.y,r.w,r.h);return canvas;}
  function cutoutCard(b,i){const card=document.createElement('div');card.className='preview-unit poster-unit adv-cutout-card'+(b.id===state.selected?' active':'');card.dataset.blockId=b.id;
    card.innerHTML=`<div class="poster-card-top"><span class="poster-number">누끼 ${i+1} · ${escAttr(b.name)}</span><label class="poster-check"><input type="checkbox" data-cutout-id="${escAttr(b.id)}" ${b.exportSelected!==false?'checked':''}> 선택</label></div><div class="adv-cutout-surface"></div><div class="poster-card-hint">${b.src?'배경 선택 또는 브러시로 수정 가능':'사진을 드래그하거나 불러오세요'}</div>`;
    card.addEventListener('click',e=>{if(e.target.closest('.poster-check'))return;if(state.selected!==b.id)selectBlock(b.id)});
    card.querySelector('[data-cutout-id]').addEventListener('change',e=>{b.exportSelected=e.target.checked;syncCutoutChecks()});return card;
  }
  function syncCutoutChecks(){const all=state.blocks.filter(b=>b.type==='cutoutImage'&&!b.hidden),selected=all.filter(b=>b.exportSelected!==false),cb=$('cutoutAllCheck');if(cb){cb.checked=selected.length===all.length&&all.length>0;cb.indeterminate=selected.length>0&&selected.length<all.length;}const num=$('cutoutCounter');if(num)num.textContent=`${selected.length}/${all.length}개 선택`;}
  let cutoutRenderToken=0;
  async function renderCutoutPreview(version){
    const root=$('previewPaper'),oldScroll=$('previewScroll').scrollTop;
    root.innerHTML=`<div class="adv-cutout-toolbar"><label><input type="checkbox" id="cutoutAllCheck" checked> 전체 선택</label><span id="cutoutCounter"></span><button class="quick-btn" id="cutoutPreviewAdd">＋ 누끼 사진 추가</button></div><div class="adv-cutout-grid" id="cutoutGrid"></div>`;
    const grid=$('cutoutGrid'),blocks=state.blocks.filter(b=>b.type==='cutoutImage'&&!b.hidden),token=++cutoutRenderToken;
    for(const [i,b] of blocks.entries()){
      if(token!==cutoutRenderToken||version!==state.renderVersion)return;
      normalizeCutout(b);const card=cutoutCard(b,i);grid.append(card);
      const canvas=await cutoutPreviewCanvas(b,480);
      if(token!==cutoutRenderToken||!card.isConnected)return;
      canvas.className='adv-cutout-canvas';card.querySelector('.adv-cutout-surface').append(canvas);bindCutoutBrush(card,canvas,b);
    }
    $('cutoutPreviewAdd').onclick=()=>addBlock(newCutout(`누끼 ${state.blocks.filter(b=>b.type==='cutoutImage').length+1}`));
    $('cutoutAllCheck').onchange=e=>{blocks.forEach(b=>b.exportSelected=e.target.checked);grid.querySelectorAll('[data-cutout-id]').forEach(el=>el.checked=e.target.checked);syncCutoutChecks();};
    syncCutoutChecks();$('previewScroll').scrollTop=oldScroll;
  }
  function bindCutoutBrush(card,canvas,b){
    const stage=card.querySelector('.adv-cutout-surface');stage.title='배경 지정 또는 브러시 수정';
    if(!b.src)return;
    let drawing=false,frame=null,imgBounds=null,lastPt=null,activeStrokeId=null;
    loadImage(b.src).then(img=>{if(!canvas.isConnected)return;imgBounds=previewBounds(img,canvas.width);});
    const getPoint=e=>{
      const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*canvas.width/rect.width,y=(e.clientY-rect.top)*canvas.height/rect.height;
      if(!imgBounds||x<imgBounds.x||y<imgBounds.y||x>imgBounds.x+imgBounds.w||y>imgBounds.y+imgBounds.h)return null;
      return {x:clamp((x-imgBounds.x)/imgBounds.w,0,1),y:clamp((y-imgBounds.y)/imgBounds.h,0,1)};
    };
    const refresh=()=>{schedulePreview();renderProps()};
    stage.addEventListener('pointerdown',e=>{
      if(e.button!==0||b.tool==='none')return;
      const pt=getPoint(e);if(!pt)return;
      if(state.selected!==b.id)selectBlock(b.id);
      e.preventDefault();e.stopPropagation();
      if(b.tool==='pick'){b.bgPoint=pt;refresh();return;}
      drawing=true;lastPt=pt;activeStrokeId=uid();
      stage.setPointerCapture(e.pointerId);
      const radius=b.brushSize/600;
      b.strokes.push({type:b.tool,x:pt.x,y:pt.y,r:radius,strokeId:activeStrokeId});
    });
    stage.addEventListener('pointermove',e=>{
      if(!drawing||!['erase','restore'].includes(b.tool))return;
      const pt=getPoint(e);if(!pt)return;
      if(lastPt&&Math.hypot(pt.x-lastPt.x,pt.y-lastPt.y)<.008)return;
      b.strokes.push({type:b.tool,x:pt.x,y:pt.y,r:b.brushSize/600,strokeId:activeStrokeId});lastPt=pt;
    });
    const stop=()=>{if(!drawing)return;drawing=false;lastPt=null;activeStrokeId=null;refresh();};
    stage.addEventListener('pointerup',stop);stage.addEventListener('pointercancel',stop);stage.addEventListener('lostpointercapture',stop);
  }
  async function exportCutout(){
    const blocks=state.blocks.filter(b=>b.type==='cutoutImage'&&!b.hidden&&b.exportSelected!==false);
    if(!blocks.length){toast('PNG로 저장할 누끼 사진을 선택해 주세요.','error');return;}
    const l=busy('투명 PNG 생성 중',`${blocks.length}개 누끼 파일 준비`);
    try{
      for(let i=0;i<blocks.length;i++){
        const b=blocks[i];if(!b.src)continue;
        l.update(`${i+1}/${blocks.length} · 원본 해상도 누끼 생성`);
        const img=await loadImage(b.src),canvas=cutoutBitmap(img,b);
        const blob=await new Promise((res,rej)=>canvas.toBlob(result=>result?res(result):rej(new Error('PNG 변환 실패')),'image/png'));
        downloadBlob(blob,`${safeFilename(b.name||('누끼_'+(i+1)))}.png`);await sleep(130);
      }
      toast('선택한 투명 PNG를 각각 다운로드했습니다.','success');
    }catch(err){console.error(err);toast('PNG 처리 오류: '+err.message,'error');}finally{l.close();}
  }

  // Format the selected measurement labels as one independent selection group.
  // Mixed values are left blank rather than silently copying the first label.
  function measureBatchStyleHTML(b){
    const ids=new Set(b.selectedMeasureIds||[]),chosen=b.lines.filter(l=>ids.has(l.id));
    if(!chosen.length)return '<div class="measure-bulk-empty">측정선을 선택하거나 <b>가로·세로·높이 전체 선택</b>을 누르면 여기에서 글자 서식을 한꺼번에 수정할 수 있습니다.</div>';
    const mixed=(key,fallback='')=>{
      const vals=chosen.map(l=>l[key]??fallback);return vals.every(v=>String(v)===String(vals[0]))?String(vals[0]):'';
    };
    const sameFamily=mixed('fontFamily',b.fontFamily||'default');
    const famOption=sameFamily?fontOptions(sameFamily):'<option value="" selected>서식 혼합 · 변경할 글꼴 선택</option>'+fontOptions('default').replace(/ selected/g,'');
    const selectedWeight=mixed('fontWeight',600);
    const weights=[[100,'Thin'],[200,'ExtraLight'],[300,'Light'],[400,'Regular'],[500,'Medium'],[600,'SemiBold'],[700,'Bold'],[800,'ExtraBold'],[900,'Black']];
    const commonColor=mixed('textColor','#40484e');
    return `<div class="measure-batch-format" aria-label="선택한 측정선 일괄 글자 서식">
      <strong>✎ 선택한 측정 라벨 ${chosen.length}개 · 공통 글자 서식</strong>
      <div class="measure-batch-grid">
        <label>글꼴<select id="measureBulkFamily" class="field">${famOption}</select></label>
        <label>글자 굵기<select id="measureBulkWeight" class="field"><option value="" ${selectedWeight===''?'selected':''}>${selectedWeight===''?'서식 혼합 · 선택':'굵기 선택'}</option>${weights.map(([w,n])=>`<option value="${w}" ${selectedWeight===String(w)?'selected':''}>${n} · ${w}</option>`).join('')}</select></label>
        <label>크기(px)<input id="measureBulkSize" class="field" type="number" min="8" max="180" step="1" value="${mixed('fontSize',20)}" placeholder="혼합"></label>
        <label>자간(px)<input id="measureBulkSpacing" class="field" type="number" min="-5" max="20" step="0.1" value="${mixed('letterSpacing',0)}" placeholder="혼합"></label>
        <label>행간(배수)<input id="measureBulkLineHeight" class="field" type="number" min="0.8" max="3" step="0.05" value="${mixed('lineHeight',1.4)}" placeholder="혼합"></label>
        <label>들여쓰기(px)<input id="measureBulkIndent" class="field" type="number" min="0" max="160" step="1" value="${mixed('textIndent',0)}" placeholder="혼합"></label>
        <label class="measure-batch-color">글자색<input id="measureBulkColor" type="color" value="${/^#[0-9a-f]{6}$/i.test(commonColor)?commonColor:'#40484e'}"><span id="measureBulkColorHint">${commonColor?'':'색상 혼합 · 선택 시 통일'}</span></label>
        <label class="measure-batch-underline"><input id="measureBulkUnderline" type="checkbox" ${chosen.every(l=>l.underline)?'checked':''}> 밑줄 일괄 적용</label>
      </div>
      <span class="small-help">서식은 선택한 측정 글자에만 적용됩니다. 제목 서식과 측정선 색상·두께는 변경되지 않습니다.</span>
    </div>`;
  }
  function bindMeasureBatchStyle(b){
    const chosen=()=>{const ids=new Set(b.selectedMeasureIds||[]);return b.lines.filter(l=>ids.has(l.id))};
    const apply=(key,value)=>{
      const targets=chosen();if(!targets.length)return;
      for(const l of targets){l[key]=value;if(key==='textColor')l.forceTextColor=true;if(l.richHtml)l.richHtml='';}
      schedulePreview();
      // The shared floating toolbar must display the same effective format as
      // the properties panel after a batch edit; never change input focus.
      window.dfMeasureToolbarSelectionChanged?.(b);
    };
    const fields=[['measureBulkFamily','fontFamily',v=>v||null,'change'],['measureBulkWeight','fontWeight',v=>v?clamp(Number(v),100,900):null,'change'],['measureBulkSize','fontSize',v=>v!==''?clamp(Number(v),8,180):null,'change'],['measureBulkSpacing','letterSpacing',v=>v!==''?clamp(Number(v),-5,20):null,'input'],['measureBulkLineHeight','lineHeight',v=>v!==''?clamp(Number(v),.8,3):null,'input'],['measureBulkIndent','textIndent',v=>v!==''?clamp(Number(v),0,160):null,'input'],['measureBulkColor','textColor',v=>v,'input']];
    for(const [id,key,convert,event] of fields){const input=$(id);if(input)input.addEventListener(event,e=>{const value=convert(e.target.value);if(value!==null)apply(key,value)});}
    const underline=$('measureBulkUnderline');if(underline)underline.onchange=e=>apply('underline',e.target.checked);
  }
  // -------- property panels --------
  const propGroup=(label,id,value,type='text',extra='')=>`<div class="prop-group"><label class="field-label" for="${id}">${label}</label><input class="field" id="${id}" type="${type}" value="${escAttr(value)}" ${extra}></div>`;
  function renderMeasureProperties(b){
    normalizeMeasure(b);const el=$('propertyPanel');
    el.innerHTML=`<div class="property-head"><strong>📏 사이즈 측정 편집</strong><span class="chip">선 드래그 가능</span></div>
    <div class="measure-property-highlight"><b>사진 클릭</b>: 사진 선택 후 사진 자체 이동·모서리 확대/축소 · <b>상하·좌우 경계</b>: 블록 높이·가로폭 조절 · <b>라벨 드래그</b>: 위치 이동 (문구는 아래에서 변경) · <b>제목 더블클릭</b>: 직접 수정</div>
    <button class="quick-btn" id="measurePhotoBtn">▧ 사진 불러오기 · 교체</button>
    ${propGroup('블록 이름','measureName',b.name)}${propGroup('상단 제목 · 비우면 영역 숨김','measureTitle',b.title)}
    <div class="prop-group"><label class="field-label" for="measureTitleAlign">상단 제목 정렬</label><div class="measure-align-buttons"><button type="button" data-measure-align="left" class="${b.titleAlign==='left'?'active':''}">≡ 왼쪽</button><button type="button" data-measure-align="center" class="${b.titleAlign==='center'?'active':''}">☷ 가운데</button><button type="button" data-measure-align="right" class="${b.titleAlign==='right'?'active':''}">≡ 오른쪽</button></div></div>
    ${fontSelectHTML(b)}
    <div class="prop-row">${propGroup('제목 크기','measureTitleSize',b.titleSize,'number','min="16" max="120"')}${propGroup('사진 영역 높이','measureHeight',b.frameHeight,'number','min="220" max="3000"')}${propGroup('사진 영역 가로폭','measureWidth',b.frameWidth,'number','min="240" max="860"')}</div>
    <div class="prop-row">${propGroup('사진 크기(%)','measureZoom',b.zoom,'number','min="15" max="500"')}<div class="prop-group"><label class="field-label">제목 색상</label><input type="color" id="measureTitleColor" class="color-input" value="${escAttr(b.titleColor)}"></div></div>
    <div class="prop-group measure-photo-sizing"><label class="field-label" for="measureZoomRange">사진만 확대 · 축소 (${Math.round(b.zoom)}%)</label><div class="measure-photo-fit-buttons"><button type="button" data-measure-photo-fit="contain" class="${b.photoFit==='contain'?'active':''}">전체 사진 맞춤</button><button type="button" data-measure-photo-fit="cover" class="${b.photoFit==='cover'?'active':''}">영역 꽉 채우기</button></div><div class="prop-row"><div class="prop-group"><label class="field-label" for="measurePhotoWidthPx">사진 실제 표시 가로(px)</label><input type="number" class="field" id="measurePhotoWidthPx" min="30" max="2500" step="1" value="${b.photoWidthPx||''}" placeholder="자동 (비율 사용)"></div></div><input type="range" id="measureZoomRange" min="15" max="300" step="5" value="${Math.min(b.zoom,300)}"><div class="mini-actions"><button type="button" class="quick-btn" data-measure-photo-scale="50">작게 50%</button><button type="button" class="quick-btn" data-measure-photo-scale="90">기본 90%</button><button type="button" class="quick-btn" data-measure-photo-scale="100">100%</button></div><p class="small-help">사진을 클릭한 후 사진 모서리 손잡이를 드래그하면 사진 크기만 변경됩니다. 측정 블록이나 측정선 크기는 그대로 유지됩니다. 마우스 휠도 확대/축소할 수 있습니다.</p></div>
    <section class="measure-multi-select" aria-label="측정 라벨 여러 개 선택">
      <div class="measure-multi-heading"><strong>라벨 선택 · 일괄 글자 서식</strong><span>${b.selectedMeasureIds.length}/${b.lines.length}개 선택</span></div>
      <div class="measure-multi-buttons">${b.lines.map((l,i)=>`<button type="button" class="measure-line-select-btn${b.selectedMeasureIds.includes(l.id)?' selected':''}" data-measure-select="${escAttr(l.id)}" aria-pressed="${b.selectedMeasureIds.includes(l.id)}">${i+1} · 선 ${i+1}<small>${escAttr(l.label)}</small></button>`).join('')}</div>
      <div class="measure-multi-actions"><button type="button" id="measureSelectAll">가로·세로·높이 전체 선택</button><button type="button" id="measureSelectNone">선택 해제</button></div>
      ${measureBatchStyleHTML(b)}
      <p class="small-help">Ctrl/⌘+클릭으로 원하는 라벨만 추가 선택할 수 있습니다. 전체 선택 후 변경하면 모든 측정선의 글자 서식만 바뀌며 가로·세로·높이 문구와 측정선 위치·색상은 유지됩니다. 기존 글자의 개별 서식은 일괄 수정 시 초기화됩니다.</p>
    </section>
    <div class="measure-line-toolbar"><strong>측정선 직접 편집</strong><div><button class="quick-btn" id="measureAddHorizontal">＋ 가로</button><button class="quick-btn" id="measureAddVertical">＋ 세로</button><button class="quick-btn" id="measureAddDiagonal">＋ 자유선</button></div></div>
    <div id="measureLineItems" class="measure-line-items">${b.lines.map((l,i)=>`<div class="measure-line-item" data-measure-id="${escAttr(l.id)}">
     <div class="measure-line-header"><strong>선 ${i+1}</strong><button type="button" class="quick-btn danger" data-remove-measure="${escAttr(l.id)}">삭제</button></div>
     <div class="prop-row">${propGroup('라벨','measureLabel_'+i,l.label)}<div class="prop-group"><label class="field-label">라벨 글자 색상</label><input class="color-input" type="color" data-measure-text-color="${escAttr(l.id)}" value="${escAttr(l.textColor||l.color)}"></div></div>
     <div class="prop-row"><div class="prop-group"><label class="field-label">측정선 색상</label><input class="color-input" type="color" data-measure-color="${escAttr(l.id)}" value="${escAttr(l.color)}"></div><p class="small-help">선과 글자 색을 서로 다르게 설정할 수 있습니다.</p></div>
     <div class="prop-row">${propGroup('글자 위치 X','measureTextX_'+i,Math.round(l.textX),'number','step="1"')}${propGroup('글자 위치 Y','measureTextY_'+i,Math.round(l.textY),'number','step="1"')}</div>
     <small class="small-help">라벨 문구는 위 입력창에서 수정합니다. 시작점 (${Math.round(l.x1)}, ${Math.round(l.y1)}) → 끝점 (${Math.round(l.x2)}, ${Math.round(l.y2)}) · 미리보기 영역 밖의 텍스트는 JPG에서 잘릴 수 있습니다.</small>
    </div>`).join('')}</div>`;
    $('measurePhotoBtn').onclick=()=>{state.replaceImageId=b.id;$('fileImages').multiple=false;$('fileImages').click();};
    const simple=[['measureName','name',false],['measureTitle','title',false],['measureTitleSize','titleSize',true],['measureHeight','frameHeight',true],['measureWidth','frameWidth',true],['measureZoom','zoom',true]];
    simple.forEach(([id,k,num])=>{$(id).onchange=e=>{b[k]=num?numeric(e.target.value):e.target.value;if(k==='title')b.titleRich='';normalizeMeasure(b);if(k==='name')renderList();renderProps();schedulePreview();};});
    $('measurePhotoWidthPx').onchange=e=>{b.photoWidthPx=Number(e.target.value)>0?clamp(Math.round(Number(e.target.value)),30,2500):null;renderProps();schedulePreview()};
    $('measureZoomRange').oninput=e=>{b.photoWidthPx=null;b.zoom=clamp(Number(e.target.value)||65,15,500);$('measureZoom').value=b.zoom;schedulePreview();};
    el.querySelectorAll('[data-measure-photo-fit]').forEach(btn=>btn.onclick=()=>{b.photoWidthPx=null;b.photoFit=btn.dataset.measurePhotoFit;b.panX=0;b.panY=0;renderProps();schedulePreview()});
    el.querySelectorAll('[data-measure-photo-scale]').forEach(btn=>btn.onclick=()=>{b.photoWidthPx=null;b.zoom=Number(btn.dataset.measurePhotoScale);b.panX=0;b.panY=0;renderProps();schedulePreview()});
    $('measureTitleColor').oninput=e=>{b.titleColor=e.target.value;schedulePreview();};
    el.querySelectorAll('[data-measure-align]').forEach(btn=>btn.onclick=()=>{b.titleAlign=btn.dataset.measureAlign;b.titleX={left:52,center:430,right:808}[b.titleAlign];renderProps();schedulePreview()});
    const selectedIds=()=>Array.isArray(b.selectedMeasureIds)?b.selectedMeasureIds:[];
    el.querySelectorAll('[data-measure-select]').forEach(btn=>btn.onclick=()=>{
      const ids=new Set(selectedIds()),id=btn.dataset.measureSelect;
      if(ids.has(id))ids.delete(id);else ids.add(id);
      b.selectedMeasureIds=[...ids];b.activeMeasureId=id;b.activeMeasurePart=ids.size?'label':null;
      renderProps();const wrapper=document.querySelector(`.preview-unit[data-block-id="${b.id}"]`);
      wrapper?._refreshMeasureSelection?.();
      if(ids.size)window.dfMeasureToolbarSelectionChanged?.(b);
      else window.dfMeasureToolbarClearSelection?.(b);
    });
    $('measureSelectAll').onclick=()=>{
      b.selectedMeasureIds=b.lines.map(l=>l.id);renderProps();
      document.querySelector(`.preview-unit[data-block-id="${b.id}"]`)?._refreshMeasureSelection?.();
      window.dfMeasureToolbarSelectionChanged?.(b);
    };
    $('measureSelectNone').onclick=()=>{
      b.selectedMeasureIds=[];b.activeMeasureId=null;b.activeMeasurePart=null;renderProps();
      document.querySelector(`.preview-unit[data-block-id="${b.id}"]`)?._refreshMeasureSelection?.();
      window.dfMeasureToolbarClearSelection?.(b);
    };
    bindMeasureBatchStyle(b);
    bindPcFontTools(b);
    if($('propFamily'))$('propFamily').onchange=e=>{b.fontFamily=e.target.value;schedulePreview()};
    for(const [button,kind] of [['measureAddHorizontal','h'],['measureAddVertical','v'],['measureAddDiagonal','d']])$(button).onclick=()=>{b.lines.push(newMeasureLine(kind,b.lines.length));renderProps();schedulePreview();};
    $('measureLineItems').onclick=e=>{const btn=e.target.closest('[data-remove-measure]');if(!btn)return;b.lines=b.lines.filter(l=>l.id!==btn.dataset.removeMeasure);b.selectedMeasureIds=b.selectedMeasureIds.filter(id=>b.lines.some(l=>l.id===id));if(!b.selectedMeasureIds.length)window.dfMeasureToolbarClearSelection?.(b);renderProps();schedulePreview();};
    b.lines.forEach((l,i)=>{
      const text=$('measureLabel_'+i);if(text)text.oninput=e=>{l.label=e.target.value;l.richHtml='';schedulePreview();};
      for(const [field,id] of [['textX','measureTextX_'+i],['textY','measureTextY_'+i]]){const input=$(id);if(input)input.oninput=e=>{const n=Number(e.target.value);if(Number.isFinite(n)){l[field]=n;schedulePreview()}};}
    });
    el.querySelectorAll('[data-measure-color]').forEach(inp=>inp.oninput=e=>{const l=b.lines.find(x=>x.id===inp.dataset.measureColor);if(l){l.color=e.target.value;schedulePreview();}});
    el.querySelectorAll('[data-measure-text-color]').forEach(inp=>inp.oninput=e=>{const l=b.lines.find(x=>x.id===inp.dataset.measureTextColor);
      if(l){l.textColor=e.target.value;l.forceTextColor=true;schedulePreview();}});
  }
  function renderCutoutProperties(b){
    const el=$('propertyPanel');
    if(!b){el.innerHTML='<div class="adv-cutout-intro"><b>✂ 누끼 만들기</b><p>사진을 추가한 다음 배경을 제거하고, 브러시로 수정할 수 있습니다.</p><button class="quick-btn" id="cutoutPropsAdd">＋ 누끼 사진 추가</button></div>';$('cutoutPropsAdd').onclick=()=>addBlock(newCutout('누끼 '+(state.blocks.length+1)));return;}
    normalizeCutout(b);
    el.innerHTML=`<div class="property-head"><strong>✂ 고급 누끼 편집</strong><span class="chip">투명 PNG</span></div>
      ${propGroup('이름 (PNG 파일명)','cutoutName',b.name)}
      <div class="mini-actions"><button class="quick-btn" id="cutoutChangePhoto">▧ 사진 불러오기 · 교체</button><button class="quick-btn" id="cutoutPropsAdd">＋ 항목 추가</button></div>
      <label class="poster-export-check"><input type="checkbox" id="cutoutSelected" ${b.exportSelected!==false?'checked':''}> PNG 저장에 포함</label>
      <div class="adv-cutout-note"><strong>연결 영역 배경 제거</strong><p>배경과 연결된 영역을 찾아 제거합니다. 피사체 내부의 비슷한 색은 최대한 보존합니다.</p></div>
      <div class="prop-group"><label class="field-label">배경 제거 민감도 · <b id="cutoutTolVal">${b.tolerance}</b></label><input id="cutoutTolerance" type="range" min="5" max="180" value="${b.tolerance}" /></div>
      <div class="prop-group"><label class="field-label">가장자리 부드럽게 · <b id="cutoutSoftVal">${b.softness}</b></label><input id="cutoutSoftness" type="range" min="0" max="25" value="${b.softness}" /></div>
      <div class="adv-brush-head">보정 도구 <small>브러시로 수동 수정</small></div>
      <div class="adv-cutout-tool-grid">
        <button data-cutout-tool="none" class="${b.tool==='none'?'active':''}"><span>↖</span>선택</button>
        <button data-cutout-tool="pick" class="${b.tool==='pick'?'active':''}"><span>⌖</span>배경 지정</button>
        <button data-cutout-tool="erase" class="${b.tool==='erase'?'active':''}"><span>◌</span>지우기</button>
        <button data-cutout-tool="restore" class="${b.tool==='restore'?'active':''}"><span>✚</span>복원</button>
      </div>
      <div class="prop-group"><label class="field-label">브러시 크기 · <b id="cutoutBrushVal">${b.brushSize}</b></label><input type="range" id="cutoutBrushSize" min="2" max="100" value="${b.brushSize}"></div>
      <div class="mini-actions"><button class="quick-btn" id="cutoutUndoStroke">↶ 브러시 실행 취소</button><button class="quick-btn" id="cutoutResetTools">전체 보정 초기화</button></div>
      <p class="small-help">배경 지정: 배경 부분을 클릭하여 기준 색을 바꿉니다. 지우기·복원: 미리보기 사진에서 직접 칠합니다. 원본 JPG는 바뀌지 않습니다.</p>`;
    $('cutoutName').onchange=e=>{b.name=e.target.value;renderList();schedulePreview();};
    $('cutoutChangePhoto').onclick=()=>{state.replaceImageId=b.id;$('fileImages').multiple=false;$('fileImages').click();};
    $('cutoutPropsAdd').onclick=()=>addBlock(newCutout(`누끼 ${state.blocks.length+1}`));
    $('cutoutSelected').onchange=e=>{b.exportSelected=e.target.checked;syncCutoutChecks();};
    for(const [id,key,label] of [['cutoutTolerance','tolerance','cutoutTolVal'],['cutoutSoftness','softness','cutoutSoftVal'],['cutoutBrushSize','brushSize','cutoutBrushVal']]){
      $(id).oninput=e=>{b[key]=Number(e.target.value);$(label).textContent=e.target.value;if(key!=='brushSize')schedulePreview();};
    }
    el.querySelectorAll('[data-cutout-tool]').forEach(btn=>btn.onclick=()=>{b.tool=btn.dataset.cutoutTool;renderProps();});
    $('cutoutUndoStroke').onclick=()=>{const last=b.strokes.at(-1);if(!last)return;if(last.strokeId)b.strokes=b.strokes.filter(s=>s.strokeId!==last.strokeId);else b.strokes.pop();schedulePreview();};
    $('cutoutResetTools').onclick=()=>{b.strokes=[];b.bgPoint=null;b.tolerance=40;b.softness=5;renderProps();schedulePreview();};
  }
  // -------- Wire the new features into the original application --------
  const previousRenderBlock=renderBlock;
  window.renderBlock=async (b,width)=>{
    if(b.type==='measure')return renderMeasureCanvas(b,width);
    if(b.type==='cutoutImage')return cutoutPreviewCanvas(b,Math.min(width,1000));
    return previousRenderBlock(b,width);
  };
  const prevRenderProps=renderProps;
  window.renderProps=function(){if(activeBlock()?.type==='measure')return renderMeasureProperties(activeBlock());if(isCutout())return renderCutoutProperties(activeBlock());return prevRenderProps();};
  const prevRenderPreview=renderPreview;
  window.renderPreview=async function(version){
    if(isCutout())return renderCutoutPreview(version);
    await prevRenderPreview(version);
    if(version!==state.renderVersion)return;
    document.querySelectorAll('.preview-unit').forEach(wrapper=>{
      const b=state.blocks.find(x=>x.id===wrapper.dataset.blockId);
      if(b?.type==='measure')addMeasurementControls(wrapper,b,wrapper.querySelector('canvas'));
    });
  };
  const previousConfirm=confirmCreateTab;
  window.confirmCreateTab=function(){
    if(newTabCategory!=='cutout')return previousConfirm();
    const title=((state.tabs.length?$('newTabTitle'):$('welcomeTabTitle')).value.trim()||'누끼 만들기').slice(0,24);
    syncCurrentTab();const block=newCutout('누끼 1'),tab={id:uid(),title,type:'cutout',blocks:[block],selected:block.id};
    state.tabs.push(tab);closeTabChooser();toggleWelcomeChooser(false);activateTab(tab.id);
    toast('독립적인 누끼 작업 탭을 생성했습니다.','success');
  };
  $('confirmCreateTab').onclick=confirmCreateTab;$('welcomeConfirm').onclick=confirmCreateTab;
  const prevUpdateContext=updateEditorContextUI;
  window.updateEditorContextUI=function(){prevUpdateContext();
    const tab=currentTab();if(tab?.type==='cutout'){
      $('editorView').classList.add('poster-editor-mode');
      const title=$('previewTitle')||document.querySelector('.center-toolbar h2');if(title)title.textContent='누끼 만들기 · PNG 미리보기';
      const desc=$('previewDesc')||document.querySelector('.center-toolbar p');if(desc)desc.textContent='연결 영역 자동 배경 제거 · 브러시로 지우기/복원 · 개별 PNG 저장';
      for(const id of ['addTable','addGallery','addText','addSpacer','addShape','addMeasure','importExcel'])if($(id))$(id).style.display='none';
      if($('addBanner')){$('addBanner').style.display='';$('addBanner').innerHTML='<span>✂</span>누끼 사진 추가';}
      if($('addImage')){$('addImage').style.display='';$('addImage').innerHTML='<span>▧</span>사진 불러오기';}
    }else if($('addMeasure'))$('addMeasure').style.display='';
  };
  const prevRender=render;
  window.render=function(){prevRender();
    if(isCutout()){if($('btnExport'))$('btnExport').textContent='⇩ 선택 누끼 PNG 저장';if($('widthDisplay'))$('widthDisplay').textContent='투명 PNG';}
  };
  const prevHandleImages=handleImages;
  window.handleImages=async function(files){
    const measureTarget=state.replaceImageId?state.blocks.find(b=>b.id===state.replaceImageId&&b.type==='measure'):null;
    if(measureTarget){
      const file=Array.from(files||[]).find(isImageFile);
      if(!file)return;
      try{measureTarget.src=await fileToDataURL(file);measureTarget.filename=file.name;measureTarget.photoFit='contain';measureTarget.photoWidthPx=null;measureTarget.zoom=90;measureTarget.panX=0;measureTarget.panY=0;render();toast('측정 블록 사진을 교체했습니다.','success');}
      catch(err){toast(err.message,'error');}
      finally{state.replaceImageId=null;$('fileImages').value='';$('fileImages').multiple=true;}
      return;
    }
    if(!isCutout())return prevHandleImages(files);
    const list=Array.from(files||[]).filter(isImageFile);if(!list.length)return;
    const l=busy('누끼 사진 불러오는 중',`${list.length}개 파일`);
    try{
      const made=[];for(const f of list)made.push(newCutout(f.name.replace(/\.[^.]+$/,''),await fileToDataURL(f),f.name));
      if(state.replaceImageId){const old=state.blocks.find(x=>x.id===state.replaceImageId);if(old){old.src=made[0].src;old.filename=made[0].filename;old.strokes=[];old.bgPoint=null;}}
      else{
        const blank=state.blocks.find(x=>x.type==='cutoutImage'&&!x.src);
        if(blank&&made.length){const first=made.shift();blank.src=first.src;blank.filename=first.filename;blank.name=first.name;state.selected=blank.id;}
        if(made.length){insertBlocksAfterSelection(made);state.selected=made[made.length-1]?.id||state.selected;}
      }
      state.replaceImageId=null;render();toast('누끼 사진을 불러왔습니다.','success');
    }catch(err){toast(err.message,'error');}finally{l.close();$('fileImages').value='';$('fileImages').multiple=true;state.replaceImageId=null;}
  };
  $('addMeasure').onclick=()=>addBlock(measureNew());
  $('addBanner').onclick=()=>addBlock(isCutout()?newCutout(`누끼 ${state.blocks.length+1}`):isPosterTab()?posterImageNew(`배너 ${state.blocks.filter(b=>b.type==='posterImage').length+1}`):bannerNew());
  // Export button event was bound by reference in the earlier script. Rebind explicitly.
  const oldExportSingle=exportSingle;
  window.exportSingle=async()=>isCutout()?exportCutout():oldExportSingle();
  $('btnExport').onclick=()=>state.mode==='bulk'?bulkDownload(false):state.mode==='final'?exportMerged():exportSingle();
  // Catch external dropped images before the generic block-drop logic.
  $('previewScroll').addEventListener('drop',async e=>{
    if(!isCutout())return;
    const files=Array.from(e.dataTransfer?.files||[]).filter(isImageFile);if(!files.length)return;
    e.preventDefault();e.stopImmediatePropagation();await handleImages(files);
  },true);
  // v1.6.5.45: tab chooser height is content-driven; do not pin a stale 470px minimum.
  $('btnCreateTab').addEventListener('click',()=>{const region=$('tabTypeChooser')?.closest('[data-module-body]');if(region){region.style.minHeight='0';if(typeof fitTabModuleToContent==='function')fitTabModuleToContent()}});
  window.DetailFlowAdvanced={version:FEAT_VERSION,measureNew,newCutout,cutoutBitmap,cutoutMask};
  render();
})();
