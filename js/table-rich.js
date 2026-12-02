/* DetailFlow v1.6.5.27 — rich text inside table cells, WYSIWYG and JPG */
(()=>{
'use strict';
const S=window;
const activeTable=()=>state.blocks?.find(b=>b.id===state.selected)?.type==='table';
const key=(r,c)=>r===-2?'title':r===-3?'foot':r===-1?`h:${c}`:`r:${r}:${c}`;
function richMap(b){if(!b.cellRich||typeof b.cellRich!=='object')b.cellRich={};return b.cellRich}
function textFor(b,r,c){return r===-2?String(b.name||''):r===-3?String(b.footnote||''):r===-1?String(b.columns[c]??''):String(b.rows[r]?.[c]??'')}
// v1.6.13: independent cell images (image + text, both retained after removal).
function cellPhoto(b,r,c){
 const raw=r>=0?b.cellImages?.[`r:${r}:${c}`]:null;
 return raw?.src&&typeof raw.src==='string'?raw:null;
}
function photoHeight(img){return Math.max(44,Math.min(500,Number(img?.height)||100))}
function cellPhotoFrame(img,cell,pad){
 const inset=Math.min(12,Math.max(5,pad*.45)),usable=Math.max(20,cell.w-2*inset),
       pct=Math.max(25,Math.min(100,Number(img?.widthPct)||100)),
       left=Math.max(0,Math.min(100-pct,Number(img?.offsetXPct)||0)),
       top=Math.max(0,Math.min(200,Number(img?.topGap)||0));
 return {x:cell.x+inset+usable*left/100,y:cell.y+inset+top,w:usable*pct/100,h:cell.hasCaption===false&&!img.manualHeight?Math.max(44,cell.h-2*inset-top):photoHeight(img),inset};
}
function cellPhotoPlacement(img,photo,frame){
 const iw=Math.max(1,img.naturalWidth||img.width),ih=Math.max(1,img.naturalHeight||img.height),
       zoom=Math.max(50,Math.min(500,Number(photo.zoom)||100))/100,
       fit=photo.fit==='cover'?'cover':'contain',
       ratio=(fit==='cover'?Math.max(frame.w/iw,frame.h/ih):Math.min(frame.w/iw,frame.h/ih))*zoom,
       dw=iw*ratio,dh=ih*ratio;
 let x=frame.x+(frame.w-dw)/2+(Number(photo.panX)||0)*frame.w/100,
     y=frame.y+(frame.h-dh)/2+(Number(photo.panY)||0)*frame.h/100;
 if(dw>=frame.w)x=Math.min(frame.x,Math.max(frame.x+frame.w-dw,x));
 else x=Math.min(frame.x+frame.w-dw,Math.max(frame.x,x));
 if(dh>=frame.h)y=Math.min(frame.y,Math.max(frame.y+frame.h-dh,y));
 else y=Math.min(frame.y+frame.h-dh,Math.max(frame.y,y));
 return {x,y,w:dw,h:dh};
}
window.df1614CellPhotoFrame=cellPhotoFrame;
window.df1614CellPhotoPlacement=cellPhotoPlacement;

function styleFor(b,c,header=false,row=-1){
 const column=ensureTableColumnFormats(b)[c]||{};
 const heading=Array.isArray(b.headerFormats)?b.headerFormats[c]||{}:{};
 const rowFormat=row>=0?(b.rowFormats?.[row]||{}):{};
 const override=b.cellStyles?.[key(row,c)]||{};
 const fmt={...(header?heading:column),...rowFormat,...override};
 const base=palettes[b.style]||palettes.minimal;
 const weight=Number(fmt.weight)||(header?700:Number(b.fontWeight)||400);
 return {size:Math.max(8,Math.min(160,Number(fmt.size)||Number(b.fontSize)||24)),family:fmt.family||b.fontFamily||'default',color:fmt.color||(b.colorOverride?b.textColor:header?base.headInk:base.ink),underline:fmt.underline??!!b.underline,weight,bold:header,align:fmt.align||'center',lineHeight:Math.max(.8,Math.min(3,Number(fmt.lineHeight??b.lineHeight)||1.45)),letterSpacing:Math.max(-5,Math.min(20,Number(fmt.letterSpacing??b.letterSpacing)||0)),textIndent:Math.max(0,Math.min(160,Number(fmt.textIndent??b.textIndent)||0)),background: /^#[0-9a-f]{6}$/i.test(fmt.background||'')?fmt.background:null};
}
function runsFor(b,r,c){
 const fmt=styleFor(b,c,r===-1,r),val=textFor(b,r,c),html=richMap(b)[key(r,c)];
 if(!html)return [{text:val,...fmt}];
 // Use the same sanitizer and font parsing as the regular text block renderer.
 const pieces=parseRichRuns({richHtml:html,content:val,fontFamily:fmt.family,fontSize:fmt.size,fontWeight:fmt.weight,textColor:fmt.color,underline:fmt.underline,lineHeight:fmt.lineHeight,letterSpacing:fmt.letterSpacing,textIndent:fmt.textIndent});
 return pieces.map(p=>({text:p.text??'',family:p.family||fmt.family,size:Math.max(8,Math.min(180,Number(p.size)||fmt.size)),color:p.color||fmt.color,underline:p.underline??fmt.underline,weight:Number(p.weight)||fmt.weight,bold:fmt.bold,lineHeight:Number(p.lineHeight)||fmt.lineHeight,letterSpacing:Number(p.letterSpacing??fmt.letterSpacing)||0,textIndent:Number(p.textIndent??fmt.textIndent)||0}));
}
function segments(ctx,runs,width){
 const lines=[];let entries=[],lineWidth=0,height=0,paragraphStart=true,indent=0;
 function end(wrapped=false){lines.push({entries,width:lineWidth,height:Math.max(18,height),wrapped,indent:paragraphStart?indent:0});entries=[];lineWidth=0;height=0;paragraphStart=!wrapped;indent=0}
 for(const run of runs){
  const s=Math.max(8,Number(run.size)||24),font=`${Math.max(100,Math.min(900,Number(run.weight)||(run.bold?700:400)))} ${s}px ${resolveFont(run.family)}`;ctx.font=font;
  for(const char of [...String(run.text||'')]){
   if(char==='\r')continue;
   if(char==='\n'){end();continue}
   if(paragraphStart&&!entries.length)indent=Math.max(0,Math.min(160,Number(run.textIndent)||0));
   const advance=ctx.measureText(char).width+(char===' '?0:Math.max(-5,Math.min(20,Number(run.letterSpacing)||0)));
   if(entries.length&&lineWidth+advance+(paragraphStart?indent:0)>Math.max(15,width))end(true);
   entries.push({char,advance,size:s,font,color:run.color,underline:run.underline});lineWidth+=advance;height=Math.max(height,s*Math.max(.8,Math.min(3,Number(run.lineHeight)||1.45)));
  }
 }
 if(entries.length||!lines.length)end();return lines;
}
function paintRuns(ctx,lines,x,y,w,h,ink,underlineDefault,align='center'){
 ctx.save();ctx.beginPath();ctx.rect(x+1,y+1,w-2,h-2);ctx.clip();
 const total=lines.reduce((n,l)=>n+l.height,0);let yy=y+(h-total)/2;
 for(const line of lines){const lineIndent=Number(line.indent)||0;let xx=align==='left'||align==='justify'?x+7+lineIndent:align==='right'?x+w-line.width-7+lineIndent:x+(w-line.width)/2+lineIndent;
  const blanks=align==='justify'&&line.wrapped?line.entries.filter(item=>item.char===' ').length:0, extra=blanks?Math.max(0,(w-14-line.width)/blanks):0;
  for(const item of line.entries){
   ctx.font=item.font;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle=item.color||ink||'#253449';
   ctx.fillText(item.char,xx,yy+line.height/2);
   if(item.underline){ctx.beginPath();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=Math.max(1,item.size*.05);ctx.moveTo(xx,yy+line.height*.83);ctx.lineTo(xx+item.advance,yy+line.height*.83);ctx.stroke()}
   xx+=item.advance+(item.char===' '?extra:0);
  }yy+=line.height;
 }
 ctx.restore();
}
// v1.6.5.90: non-destructive Excel-style rectangular cell merges.
// Only anchors are drawn/edited; values of covered cells remain available after unmerge.
function dfNormalizedMerges(b){
 const rows=b.rows?.length||0, cols=b.columns?.length||0, taken=new Set(), result=[];
 for(const raw of Array.isArray(b.cellMerges)?b.cellMerges:[]){
  const r=Number(raw.r),c=Number(raw.c),rowspan=Number(raw.rowspan),colspan=Number(raw.colspan);
  if(![r,c,rowspan,colspan].every(Number.isInteger)||r<0||c<0||rowspan<1||colspan<1||r+rowspan>rows||c+colspan>cols||rowspan*colspan<2)continue;
  const members=[];for(let i=r;i<r+rowspan;i++)for(let j=c;j<c+colspan;j++)members.push(`${i}:${j}`);
  if(members.some(k=>taken.has(k)))continue;
  members.forEach(k=>taken.add(k));result.push({r,c,rowspan,colspan});
 }
 return result;
}
function dfMergeOwner(b,r,c){for(const m of dfNormalizedMerges(b))if(r>=m.r&&r<m.r+m.rowspan&&c>=m.c&&c<m.c+m.colspan)return m;return null}
window.dfTableMergeOwner=dfMergeOwner;
window.dfTableNormalizeMerges=dfNormalizedMerges;
function tableUsableWidth(b,W,legacyInset=.045){const legacy=W-2*Math.max(22,Math.floor(W*legacyInset));const raw=Number(b.tableWidth);return Number.isFinite(raw)&&raw>=260?Math.max(260,Math.min(W-24,raw)):legacy}
function tableLayout(b,W){
 const pal=palettes[b.style]||palettes.minimal;
 const ctx=document.createElement('canvas').getContext('2d');
 const pad=Math.max(4,Number(b.pad)||14),usable=tableUsableWidth(b,W),outer=(W-usable)/2;
 const pref=ensureTableWidths(b),total=pref.reduce((a,v)=>a+v,0)||1;
 const widths=pref.map(v=>v/total*usable),colStarts=[];let cursor=outer;
 widths.forEach(w=>{colStarts.push(cursor);cursor+=w});
 const cols=b.columns.length,merges=dfNormalizedMerges(b),covered=new Map();
 for(const m of merges)for(let r=m.r;r<m.r+m.rowspan;r++)for(let c=m.c;c<m.c+m.colspan;c++)covered.set(`${r}:${c}`,m);
 const cells=[],headers=[],rows=[];
 const compute=(r,j,w)=>{
  const fmt=styleFor(b,j,r<0,r),runs=runsFor(b,r,j);
  const lines=segments(ctx,runs,w-pad*2);
  const img=cellPhoto(b,r,j);
  const textPresent=!!String(textFor(b,r,j)||'').trim();
  const textHeight=textPresent?lines.reduce((s,l)=>s+l.height,0):0;
  const imageH=img?photoHeight(img)+Math.max(0,Math.min(200,Number(img.topGap)||0))+6:0;
  return {r,c:j,key:key(r,j),lines,contentHeight:img?imageH+textHeight+(textPresent?5:0):lines.reduce((s,l)=>s+l.height,0),imageHeight:imageH,textHeight,hasCaption:textPresent,style:fmt};
 };
 for(let j=0;j<cols;j++)headers.push(compute(-1,j,widths[j]));
 const fs=Math.max(11,Math.min(Number(b.fontSize)||24,Math.floor(Math.min(...widths)/2.3)));
 const hh=Math.max(fs+pad*2,...headers.map(c=>c.contentHeight+pad*2));
 for(let i=0;i<b.rows.length;i++){
  const line=[];
  for(let j=0;j<cols;j++){
   const merge=covered.get(`${i}:${j}`);
   if(merge&&(merge.r!==i||merge.c!==j))continue;
   const cw=merge?widths.slice(j,j+merge.colspan).reduce((a,v)=>a+v,0):widths[j];
   line.push({...compute(i,j,cw),merge});
  }
  // Vertical spans will be sized after individual rows are measured.
  const height=Math.max(fs+pad*2,...line.filter(v=>!v.merge||v.merge.rowspan===1).map(c=>c.contentHeight+pad*2));
  rows.push({line,height});
 }
 for(const m of merges){
  const anchor=rows[m.r]?.line.find(cell=>cell.c===m.c);
  if(!anchor)continue;
  const needed=anchor.contentHeight+2*pad;
  const available=rows.slice(m.r,m.r+m.rowspan).reduce((sum,row)=>sum+row.height,0);
  if(needed>available)rows[m.r+m.rowspan-1].height+=needed-available;
 }
 const titleSize=Math.max(21,Math.floor(fs*1.55)),titleH=b.name?titleSize+42:24;
 const foot=String(b.footnote||'').trim();ctx.font=`${Math.max(11,fs-2)}px ${resolveFont(b.fontFamily)}`;
 const footLines=foot?wrapText(ctx,foot,usable):[];
 const footH=footLines.length?footLines.length*(fs+6)+31:21;
 let y=titleH;
 headers.forEach((cell,j)=>cells.push({...cell,x:colStarts[j],y,w:widths[j],h:hh,head:true}));y+=hh;
 const rowStarts=[];
 rows.forEach(row=>{rowStarts.push(y);y+=row.height});
 rows.forEach((row,i)=>row.line.forEach(cell=>{
  const m=cell.merge;
  const w=m?widths.slice(cell.c,cell.c+m.colspan).reduce((sum,v)=>sum+v,0):widths[cell.c];
  const h=m?rows.slice(i,i+m.rowspan).reduce((sum,v)=>sum+v.height,0):row.height;
  cells.push({...cell,x:colStarts[cell.c],y:rowStarts[i],w,h,head:false,merged:!!m});
 }));
 return {W,H:y+footH,pal,pad,outer,usable,fs,hh,titleH,titleSize,footLines,footH,cells,headers,rows};
}
function blackLabelLayout(b,W){
 const ctx=document.createElement('canvas').getContext('2d'),usable=tableUsableWidth(b,W,.085),outer=(W-usable)/2;
 const labelW=usable*.285,fs=Math.max(16,Number(b.fontSize)||24),pad=Math.max(12,Number(b.pad)||16);
 const titleH=145,rows=[],cells=[];let y=145;
 for(let i=0;i<b.rows.length;i++){
  const label=runsFor(b,i,0),value=b.rows[i].slice(1).map((v,j)=>`${b.columns[j+1]}: ${v??''}`).join(' / ');
  const display=b.columns.length>2?(b.infoCardText?.[i]??value):textFor(b,i,1);
  const parts=[];
  for(let j=0;j<2;j++){
   const w=j===0?labelW:usable-labelW;
   const raw=j===0?label: b.columns.length>2?(richMap(b)[`ic:${i}`]?parseRichRuns({richHtml:b.cellRich[`ic:${i}`],content:display,fontSize:styleFor(b,1,false,i).size,fontFamily:styleFor(b,1,false,i).family,fontWeight:styleFor(b,1,false,i).weight,textColor:styleFor(b,1,false,i).color,underline:!!b.underline}).map(v=>({...styleFor(b,1,false,i),...v})): [{text:display,...styleFor(b,1,false,i)}]):runsFor(b,i,1);
   parts.push({r:i,c:j,key:(j===1&&b.columns.length>2?`ic:${i}`:key(i,j)),lines:segments(ctx,raw,w-2*pad),x:outer+(j?labelW:0),w});
  }
  const h=Math.max(70,...parts.map(p=>p.lines.reduce((sum,l)=>sum+l.height,0)+pad*2));
  parts.forEach(part=>cells.push({...part,y,h,head:false,black:part.c===0}));rows.push({height:h});y+=h+12;
 }
 const foot=String(b.footnote||'').trim();ctx.font=`400 ${Math.max(13,fs*.75)}px ${resolveFont(b.fontFamily)}`;
 const footLines=foot?wrapText(ctx,foot,usable):[];
 return {W,H:Math.max(200,y+25+footLines.length*Math.max(18,fs*1.2)),outer,usable,fs,titleH:145,cells,rows,footLines,pal:palettes.minimal};
}
async function drawTableRich(b,W){
 const isBlack=b.style==='infoCard',geo=isBlack?blackLabelLayout(b,W):tableLayout(b,W);
 if(geo.H>16000)throw new Error('표 높이가 16,000px을 넘었습니다. 표를 나누거나 글자 크기를 줄여 주세요.');
 const c=makeCanvas(W,Math.ceil(geo.H)),ctx=c.getContext('2d');
 const photoCells=geo.cells.filter(cell=>!cell.head&&cellPhoto(b,cell.r,cell.c));
 const loadedPhotos=new Map();
 await Promise.all(photoCells.map(async cell=>{
  try{const img=await loadImage(cellPhoto(b,cell.r,cell.c).src);loadedPhotos.set(cell.key,img)}
  catch(err){console.warn('표 셀 이미지 로드 실패',cell.key,err)}
 }));
 ctx.fillStyle=b.blockFillColor||(isBlack?'#ffffff':geo.pal.bg);ctx.fillRect(0,0,W,geo.H);
 ctx.textAlign='left';ctx.fillStyle=isBlack?'#202020':geo.pal.ink;
 ctx.font=`700 ${isBlack?Math.max(30,geo.fs*2):geo.titleSize}px ${resolveFont(b.fontFamily)}`;ctx.textBaseline='top';
 if(b.name){const size=isBlack?Math.max(30,geo.fs*2):geo.titleSize;
  const def={text:b.name,size,family:b.fontFamily,color:isBlack?'#202020':geo.pal.ink,underline:!!b.underline,bold:true};
  const raw=richMap(b).title?parseRichRuns({richHtml:b.cellRich.title,content:b.name,fontSize:size,fontFamily:b.fontFamily,fontWeight:700,textColor:def.color,underline:!!b.underline}).map(v=>({...def,...v})): [def];
  const lines=segments(ctx,raw,geo.usable-20);
  paintRuns(ctx,lines,geo.outer,12,geo.usable,Math.max(44,geo.titleH-15),def.color,false,(isBlack||b.style==='infoGrid')?'center':'left');
 }
 for(const cell of geo.cells){
  ctx.fillStyle=cell.style?.background|| (cell.black?'#070707':cell.head?geo.pal.head:(b.blockFillColor||(isBlack?'#ffffff':geo.pal.bg)));
  ctx.fillRect(cell.x,cell.y,cell.w,cell.h);
  ctx.strokeStyle=isBlack?'#111':geo.pal.line;ctx.lineWidth=Math.max(.5,Math.min(6,Number(b.gridLineWidth)|| (isBlack?1.7:1)));
  if(!isBlack&&b.noOuterVerticalBorders){
   const first=cell.c===0,last=cell.c+(cell.merge?.colspan||1)>=b.columns.length;
   ctx.beginPath();ctx.moveTo(cell.x+.5,cell.y+.5);ctx.lineTo(cell.x+cell.w+.5,cell.y+.5);
   ctx.moveTo(cell.x+.5,cell.y+cell.h+.5);ctx.lineTo(cell.x+cell.w+.5,cell.y+cell.h+.5);
   if(!last){ctx.moveTo(cell.x+cell.w+.5,cell.y+.5);ctx.lineTo(cell.x+cell.w+.5,cell.y+cell.h+.5)}
   ctx.stroke();
  }else ctx.strokeRect(cell.x+.5,cell.y+.5,cell.w,cell.h);
  if(cell.black){cell.lines.forEach(line=>line.entries.forEach(entry=>entry.color='#ffffff'))}
  const photo=cellPhoto(b,cell.r,cell.c),img=photo&&loadedPhotos.get(cell.key);
  if(photo){
   const frame=cellPhotoFrame(photo,cell,geo.pad),{x:px,y:py,w:pw,h:ph}=frame;
   if(img){
    const drawn=cellPhotoPlacement(img,photo,frame);
    ctx.save();ctx.beginPath();ctx.rect(px,py,pw,ph);ctx.clip();
    ctx.drawImage(img,drawn.x,drawn.y,drawn.w,drawn.h);ctx.restore();
   }
   if(cell.hasCaption)paintRuns(ctx,cell.lines,cell.x,py+ph+3,cell.w,Math.max(17,cell.h-(py+ph+3-cell.y)),cell.black?'#fff':geo.pal.ink,false,cell.style?.align||'center');
  }else paintRuns(ctx,cell.lines,cell.x,cell.y,cell.w,cell.h,cell.black?'#fff':geo.pal.ink,false,cell.style?.align||'center');
 }
 if(!isBlack&&b.style==='infoGrid'){
  const x=geo.outer,y=geo.titleH;
  ctx.strokeStyle='#202020';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(W-x,y);ctx.moveTo(x,y+geo.hh);ctx.lineTo(W-x,y+geo.hh);
  const end=geo.cells.length?Math.max(...geo.cells.map(c=>c.y+c.h)):y+geo.hh;
  ctx.moveTo(x,end);ctx.lineTo(W-x,end);ctx.stroke();
 }
 const foot=geo.footLines;
 if(b.footnote){const size=Math.max(11,geo.fs-2),raw=richMap(b).foot?parseRichRuns({richHtml:b.cellRich.foot,content:b.footnote,fontFamily:b.fontFamily,fontSize:size,fontWeight:400,textColor:'#657181',underline:!!b.underline}).map(v=>({...v,bold:false})): [{text:b.footnote,size,family:b.fontFamily,color:'#657181',underline:!!b.underline,bold:false}];
  const lines=segments(ctx,raw,geo.usable-16),footY=isBlack?geo.H-Math.max(25,geo.footLines.length*geo.fs*1.2)-18:geo.H-geo.footH+2;
  paintRuns(ctx,lines,geo.outer,footY,geo.usable,Math.max(18,geo.H-footY),'#657181',false,'left');
 }
 // Keep only plain geometry (never cache canvases in the project file).
 return c;
}
function getCellRich(b,r,c){if(b.style==='infoCard'&&r>=0&&c===1&&b.columns.length>2){const val=b.infoCardText?.[r]??b.rows[r].slice(1).map((v,j)=>`${b.columns[j+1]}: ${v??''}`).join(' / ');return richMap(b)[`ic:${r}`]||safeRichMarkup('',val)}return richMap(b)[key(r,c)]||safeRichMarkup('',textFor(b,r,c))}
function mountCellEditor(wrapper,b,canvas){
 if(!b||b.type!=='table'||!wrapper?.isConnected)return;
 const geo=b.style==='infoCard'?blackLabelLayout(b,canvas.width):tableLayout(b,canvas.width);
 const scale=(canvas.offsetWidth||canvas.width)/canvas.width;
 const stage=document.createElement('div');stage.className='df-table-editor-stage';stage.style.cssText=`position:absolute;top:0;left:0;width:${canvas.width}px;height:${canvas.height}px;transform:scale(${scale});transform-origin:left top;pointer-events:none;z-index:6;`;
 wrapper.style.position='relative';
 const specials=[];
 if(b.name){const tSize=b.style==='infoCard'?Math.max(30,geo.fs*2):geo.titleSize;
  specials.push({key:'title',r:-2,c:0,x:geo.outer,y:10,w:geo.usable,h:Math.max(50,geo.titleH-10),style:{size:tSize,family:b.fontFamily,color:geo.pal?.ink||'#202020',bold:true},special:true,align:(b.style==='infoCard'||b.style==='infoGrid')?'center':'left'});
 }
 if(b.footnote){specials.push({key:'foot',r:-3,c:0,x:geo.outer,y:b.style==='infoCard'?geo.H-70:geo.H-geo.footH,w:geo.usable,h:b.style==='infoCard'?65:Math.max(20,geo.footH),style:{size:Math.max(11,geo.fs-2),family:b.fontFamily,color:'#657181',bold:false},special:true,align:'left'});}
 for(const cell of [...specials,...geo.cells]){
  const cellHost=document.createElement('div');
  const editor=document.createElement('div');editor.className='df-table-cell-edit';
  editor.dataset.dfTableCell=cell.key;editor.dataset.dfRow=String(cell.r);editor.dataset.dfCol=String(cell.c);
  const base=cell.style||styleFor(b,cell.c,cell.head,cell.r);const col=cell.black?'#ffffff':base.color;
  const imageInCell=!cell.head&&!cell.special&&!!cellPhoto(b,cell.r,cell.c);
  cellHost.style.cssText=`position:absolute;left:${cell.x+1}px;top:${cell.y+1}px;width:${Math.max(12,cell.w-2)}px;height:${Math.max(12,cell.h-2)}px;display:flex;align-items:center;justify-content:center;overflow:hidden;pointer-events:auto;background:${imageInCell?'transparent':cell.style?.background|| (cell.special?(b.style==='infoCard'?'#ffffff':geo.pal.bg):cell.black?'#070707':b.style==='infoCard'?'#ffffff':cell.head?geo.pal.head:geo.pal.bg)};`;
  editor.style.cssText=`display:block;width:100%;max-height:100%;text-indent:${base.textIndent||0}px;text-align:${cell.align||base.align||'center'};white-space:pre-wrap;overflow-wrap:anywhere;line-height:${base.lineHeight||1.45};letter-spacing:${base.letterSpacing||0}px;padding:3px ${Math.max(3,Math.min(geo.pad,16))}px;box-sizing:border-box;cursor:text;pointer-events:auto;font-family:${resolveFont(base.family)};font-size:${base.size}px;font-weight:${Number(base.weight)||(base.bold?700:400)};color:${col};outline:none;`;
  if(imageInCell){
   // v2.0.1: The cell canvas already renders the caption. Never leave an invisible
   // editable layer on top of the photograph: it intercepted photo clicks and
   // duplicated the text when a user attempted to edit it.
   cellHost.style.pointerEvents='none';
   editor.style.alignSelf='flex-end';editor.style.flexShrink='0';
   editor.style.position='relative';editor.style.zIndex='6';
   editor.style.maxHeight=cell.hasCaption?Math.max(24,cell.textHeight+12)+'px':'0px';
   editor.style.minHeight='0';editor.style.overflow='hidden';
   editor.style.opacity='0';
   editor.style.background=cell.hasCaption?(cell.style?.background||b.blockFillColor||'#ffffff'):'transparent';
   editor.style.pointerEvents='none';
  }
  editor.innerHTML=safeRichMarkup(getCellRich(b,cell.r,cell.c));
  editor.setAttribute('role','textbox');editor.setAttribute('aria-label',cell.r===-2?'표 제목':cell.r===-3?'표 아래 설명':cell.r<0?`${cell.c+1}열 제목`:`${cell.r+1}행 ${cell.c+1}열`);
  editor.contentEditable='true';editor.dataset.richEditor='true';
  editor.addEventListener('pointerdown',e=>{e.stopPropagation();wrapper.draggable=false;});
  editor.addEventListener('click',e=>{e.stopPropagation();if(state.selected!==b.id)selectBlock(b.id);});
  editor.addEventListener('dblclick',e=>e.stopPropagation());
  editor.addEventListener('dragstart',e=>e.stopPropagation());
  editor.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();editor.blur()}});
  editor.addEventListener('input',()=>saveCellRich(editor));
  editor.addEventListener('focus',()=>{wrapper.draggable=false;editor.classList.add('editing');if(imageInCell){editor.style.opacity='1';editor.style.pointerEvents='auto';}if(state.selected!==b.id)selectBlock(b.id)});
  editor.addEventListener('blur',()=>{editor.classList.remove('editing');if(imageInCell){editor.style.opacity='0';editor.style.pointerEvents='none';}wrapper.draggable=true;saveCellRich(editor);window.requestAnimationFrame(()=>{if(!document.querySelector('.df-table-cell-edit:focus'))schedulePreview()})});
  if(imageInCell){
   const photoClick=document.createElement('div');photoClick.className='df-table-cell-photo';photoClick.title='사진 더블클릭 · 클리핑 마스크, 사진 크기·위치 조절';
   const frame=cellPhotoFrame(cellPhoto(b,cell.r,cell.c),cell,geo.pad);
   // Align the hit target with the actual photo frame, not the entire cell/caption.
   photoClick.style.cssText=`left:${Math.round(frame.x-cell.x)}px;top:${Math.round(frame.y-cell.y)}px;right:auto;bottom:auto;width:${Math.round(frame.w)}px;height:${Math.round(frame.h)}px;z-index:9;pointer-events:auto;`;
   photoClick.dataset.dfPhotoRow=String(cell.r);
   photoClick.dataset.dfPhotoCol=String(cell.c);
   photoClick.addEventListener('pointerdown',e=>{e.stopPropagation();wrapper.draggable=false;});
   photoClick.addEventListener('click',e=>{
    e.stopPropagation();if(state.selected!==b.id)selectBlock(b.id);
    state.tableUI={blockId:b.id,selectedRow:cell.r,selectedCol:cell.c};window.df1613SelectTablePhoto?.(b,cell.r,cell.c);
    window.df201SelectTablePhoto?.(b,cell.r,cell.c);
   });
   photoClick.addEventListener('dblclick',e=>{e.preventDefault();e.stopPropagation();window.df1614OpenTablePhotoCrop?.(b,cell.r,cell.c)});
   cellHost.append(photoClick);
   if(cell.hasCaption){
    const captionHit=document.createElement('button');captionHit.type='button';captionHit.className='df201-table-caption-hit';
    captionHit.title='사진 아래 설명을 수정하려면 클릭하세요';captionHit.setAttribute('aria-label','사진 아래 텍스트 수정');
    const textH=Math.max(26,cell.textHeight+12);
    captionHit.style.cssText=`position:absolute;left:0;bottom:0;width:100%;height:${textH}px;background:transparent;border:0;cursor:text;z-index:10;pointer-events:auto;`;
    captionHit.addEventListener('pointerdown',e=>{e.stopPropagation();wrapper.draggable=false;});
    captionHit.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(state.selected!==b.id)selectBlock(b.id);editor.focus();});
    cellHost.append(captionHit);
    editor.addEventListener('blur',()=>{captionHit.style.pointerEvents='auto';});
    editor.addEventListener('focus',()=>{captionHit.style.pointerEvents='none';});
   }
  }
  cellHost.append(editor);stage.append(cellHost);
 }
 // Drag controls for actual canvas table geometry. Both widths persist in the project.
 const makeGrip=(cls,x,y,label,begin)=>{const grip=document.createElement('button');grip.type='button';grip.className=cls;grip.style.left=x+'px';grip.style.top=y+'px';grip.title=label;grip.setAttribute('aria-label',label);grip.textContent=cls==='df-table-width-grip'?'↔':'⋮';grip.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();wrapper.draggable=false;const startX=e.clientX;const ref=canvas.getBoundingClientRect();const sx=canvas.width/Math.max(1,ref.width);const handler=begin();grip.setPointerCapture(e.pointerId);const move=evt=>{if(evt.pointerId!==e.pointerId)return;const dx=(evt.clientX-startX)*sx;handler(dx,false);grip.dataset.delta=String(Math.round(dx));grip.style.transform=`translateX(${dx}px)`};const stop=evt=>{if(evt.pointerId!==e.pointerId)return;grip.removeEventListener('pointermove',move);grip.removeEventListener('pointerup',stop);grip.removeEventListener('pointercancel',stop);try{grip.releasePointerCapture(e.pointerId)}catch{}wrapper.draggable=true;handler((evt.clientX-startX)*sx,true);schedulePreview()};grip.addEventListener('pointermove',move);grip.addEventListener('pointerup',stop);grip.addEventListener('pointercancel',stop)});stage.append(grip);return grip};
 makeGrip('df-table-width-grip',geo.outer+geo.usable,geo.titleH+4,'표 전체 가로폭을 드래그하여 조절',()=>{const base=geo.usable;return (dx,done)=>{const next=Math.max(260,Math.min(canvas.width-24,Math.round(base+dx*2)));if(done){b.tableWidth=next;for(const id of ['dfTableWidthRange','dfTableWidthValue']){const input=document.getElementById(id);if(input)input.value=String(next)}}}});
 if(b.style!=='infoCard'){
  const pref=ensureTableWidths(b),total=pref.reduce((a,v)=>a+v,0)||1;
  let x=geo.outer;
  for(let i=0;i<b.columns.length-1;i++){
   const left=geo.usable*pref[i]/total,right=geo.usable*pref[i+1]/total;
   x+=left;
   const col=i;
   makeGrip('df-table-column-grip',x,geo.titleH+geo.hh/2,'드래그하여 '+(i+1)+'열 너비 조절',()=>{const original=[...ensureTableWidths(b)],a=geo.usable*original[col]/total,c=geo.usable*original[col+1]/total;return (dx,done)=>{if(!done)return;const delta=Math.max(45-a,Math.min(c-45,dx));const weights=[...original];const rawDelta=delta*total/geo.usable;weights[col]=Math.max(36,original[col]+rawDelta);weights[col+1]=Math.max(36,original[col+1]-rawDelta);b.columnWidths=weights;}});
  }
 }
 wrapper.append(stage);
 if(typeof ResizeObserver!=='undefined'){
  const resizeObserver=new ResizeObserver(()=>{
   if(!stage.isConnected){resizeObserver.disconnect();return}
   const next=(canvas.offsetWidth||canvas.width)/canvas.width;
   stage.style.transform=`scale(${next})`;
  });resizeObserver.observe(canvas);
 }
}
function saveCellRich(editor){
 if(!editor?.dataset?.dfTableCell)return;
 const wrapper=editor.closest('.preview-unit');const b=state.blocks.find(v=>v.id===wrapper?.dataset.blockId);
 if(!b||b.type!=='table')return;
 const r=Number(editor.dataset.dfRow),c=Number(editor.dataset.dfCol);
 const html=safeRichMarkup(editor.innerHTML),plain=editor.innerText.replace(/\r/g,'');
 richMap(b)[editor.dataset.dfTableCell]=html;
 if(b.style==='infoCard'&&r>=0&&c===1&&b.columns.length>2){b.infoCardText=b.infoCardText||{};b.infoCardText[r]=plain;}
 else if(r===-2)b.name=plain;else if(r===-3)b.footnote=plain;else if(r<0)b.columns[c]=plain;else if(b.rows[r])b.rows[r][c]=plain;
 const input=r===-2?document.querySelector('#propName'):r===-3?document.querySelector('#propFootnote'):r<0?document.querySelector(`#tableEditArea [data-col="${c}"]`):document.querySelector(`#tableEditArea [data-cell="${r},${c}"]`);
 if(input&&input!==document.activeElement)input.value=plain;
}
window.df1613TableGeometry=tableLayout;
window.dfTableWidthPx=tableUsableWidth;
window.dfTableEffectiveCellStyle=(b,r,c)=>styleFor(b,c,r===-1,r);
window.dfApplyToolbarCellStyle=(b,r,c,property,value)=>{
 if(!b||b.type!=='table'||!Number.isInteger(r)||!Number.isInteger(c))return false;
 if(r<-3||c<0||c>=b.columns.length)return false;
 if(!b.cellStyles||typeof b.cellStyles!=='object')b.cellStyles={};
 const k=key(r,c),fmt=b.cellStyles[k]||{};
 if(property==='fontFamily')fmt.family=String(value||'default');
 else if(property==='fontWeight')fmt.weight=Math.max(100,Math.min(900,Number(value)||400));
 else if(property==='fontSize')fmt.size=Math.max(8,Math.min(160,Number(value)||24));
 else if(property==='color')fmt.color=String(value||'#26374b');
 else if(property==='underline')fmt.underline=!!value;
 else if(property==='align'&&['left','center','right','justify'].includes(value))fmt.align=value;
 else if(property==='lineHeight')fmt.lineHeight=Math.max(.8,Math.min(3,Number(value)||1.45));
 else if(property==='letterSpacing')fmt.letterSpacing=Math.max(-5,Math.min(20,Number(value)||0));
 else if(property==='textIndent')fmt.textIndent=Math.max(0,Math.min(160,Number(value)||0));
 else return false;
 b.cellStyles[k]=fmt;
 // Old partial spans no longer mask full-cell changes.
 if(b.cellRich)delete b.cellRich[k];
 return true;
};
window.dfSaveTableCellRich=saveCellRich;
window.dfTableRichEditorFor=editor=>!!editor?.matches?.('.df-table-cell-edit');
const oldRenderBlock=window.renderBlock;
window.renderBlock=async function(b,W){if(b?.type==='table')return drawTableRich(b,Math.floor(W));return oldRenderBlock(b,W)};
const oldRenderPreview=window.renderPreview;
window.renderPreview=async function(version){
 await oldRenderPreview(version);
 if(version!==state.renderVersion||state.mode!=='editor'||currentTab()?.type==='cutout')return;
 for(const wrapper of document.querySelectorAll('#previewPaper .preview-unit')){
  const b=state.blocks.find(v=>v.id===wrapper.dataset.blockId);
  if(b?.type==='table'){const canvas=wrapper.querySelector('canvas');if(canvas)mountCellEditor(wrapper,b,canvas)}
 }
};
// Preserve rich text on spreadsheet operations where rows are reordered or inserted.
const oldInsert=window.insertTableRow;
if(typeof oldInsert==='function')window.insertTableRow=function(b,i){
 const source={...richMap(b)},cellBefore={...(b.cellStyles||{})},prev={...(b.infoCardText||{})},beforeStyles={...(b.rowFormats||{})};oldInsert(b,i);b.rowFormats={};for(const [r,style] of Object.entries(beforeStyles))b.rowFormats[Number(r)>=i?Number(r)+1:Number(r)]=style;b.infoCardText={};for(const [r,v] of Object.entries(prev))b.infoCardText[Number(r)>=i?Number(r)+1:Number(r)]=v;b.cellRich={};for(const [k,v] of Object.entries(source)){
  const m=/^(r|ic):(\d+)(?::(\d+))?$/.exec(k);if(!m){b.cellRich[k]=v;continue}
  const r=Number(m[2]),target=r>=i?r+1:r;
  b.cellRich[m[1]==='ic'?`ic:${target}`:key(target,Number(m[3]))]=v;
 }
 b.cellStyles={};for(const [k,v] of Object.entries(cellBefore)){
  const m=/^r:(\d+):(\d+)$/.exec(k);b.cellStyles[m?key(Number(m[1])>=i?Number(m[1])+1:Number(m[1]),Number(m[2])):k]=v;
 }
};
const oldDelete=window.deleteTableRow;
if(typeof oldDelete==='function')window.deleteTableRow=function(b,i){
 const source={...richMap(b)},cellBefore={...(b.cellStyles||{})},prev={...(b.infoCardText||{})},beforeStyles={...(b.rowFormats||{})},count=b.rows.length;oldDelete(b,i);
 if(b.rows.length===count)return;
 b.rowFormats={};for(const [r,style] of Object.entries(beforeStyles))if(Number(r)!==i)b.rowFormats[Number(r)>i?Number(r)-1:Number(r)]=style;
 b.infoCardText={};for(const [r,v] of Object.entries(prev))if(Number(r)!==i)b.infoCardText[Number(r)>i?Number(r)-1:Number(r)]=v;
 b.cellRich={};for(const [k,v] of Object.entries(source)){
  const m=/^(r|ic):(\d+)(?::(\d+))?$/.exec(k);if(!m){b.cellRich[k]=v;continue}
  const r=Number(m[2]),target=r>i?r-1:r;
  if(r!==i)b.cellRich[m[1]==='ic'?`ic:${target}`:key(target,Number(m[3]))]=v;
 }
 b.cellStyles={};for(const [k,v] of Object.entries(cellBefore)){
  const m=/^r:(\d+):(\d+)$/.exec(k);if(!m){b.cellStyles[k]=v;continue}
  const r=Number(m[1]);if(r!==i)b.cellStyles[key(r>i?r-1:r,Number(m[2]))]=v;
 }
};
const oldSort=window.sortTableRows;
if(typeof oldSort==='function')window.sortTableRows=function(b,col,order){
 const before=b.rows.slice(),source={...richMap(b)},cellBefore={...(b.cellStyles||{})},prev={...(b.infoCardText||{})},beforeStyles={...(b.rowFormats||{})};oldSort(b,col,order);
 const indexByRow=new Map(b.rows.map((row,i)=>[row,i]));
 b.rowFormats={};for(const [r,style] of Object.entries(beforeStyles)){const target=indexByRow.get(before[Number(r)]);if(target!==undefined)b.rowFormats[target]=style;}
 b.infoCardText={};for(const [r,v] of Object.entries(prev)){const target=indexByRow.get(before[Number(r)]);if(target!==undefined)b.infoCardText[target]=v}
 b.cellRich={};for(const [k,v] of Object.entries(source)){
  const m=/^(r|ic):(\d+)(?::(\d+))?$/.exec(k);if(!m){b.cellRich[k]=v;continue}
  const target=indexByRow.get(before[Number(m[2])]);
  if(target!==undefined)b.cellRich[m[1]==='ic'?`ic:${target}`:key(target,Number(m[3]))]=v;
 }
 b.cellStyles={};for(const [k,v] of Object.entries(cellBefore)){
  const m=/^r:(\d+):(\d+)$/.exec(k);if(!m){b.cellStyles[k]=v;continue}
  const target=indexByRow.get(before[Number(m[1])]);if(target!==undefined)b.cellStyles[key(target,Number(m[2]))]=v;
 }
};

window.dfMoveTableCellStyles=function(b,from,to,remove=false){
 function relocate(map){
  const next={};for(const [k,v] of Object.entries(map||{})){
   const m=/^(h|r):(\d+)(?::(\d+))?$/.exec(k);
   if(!m){next[k]=v;continue}
   const row=m[1]==='h'?-1:Number(m[2]);const c=m[1]==='h'?Number(m[2]):Number(m[3]);
   if(remove){if(c===from)continue;const dest=c>from?c-1:c;next[key(row,dest)]=v}
   else{let dest=c;if(c===from)dest=to;else if(c===to)dest=from;next[key(row,dest)]=v}
  }return next;
 }
 b.cellRich=relocate(richMap(b));b.cellStyles=relocate(b.cellStyles);
};
})();
