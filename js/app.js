/* DetailFlow v1.6.5.28 - rich text in photo specification cards and alignment controls. */
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36);
const clone=o=>JSON.parse(JSON.stringify(o));
const sleep=ms=>new Promise(res=>setTimeout(res,ms));
const state={name:'새 상품',code:'',blocks:[],selected:null,selectedBlocks:[],mode:'editor',excelModal:null,excelVersion:0,bulk:{workbook:null,sheet:0,header:0,sku:-1,selectedColumns:null,files:[],selected:null,items:[],title:'제품 규격표',position:'afterFirst'},width:860,gap:0,imageGap:12,quality:90,maxHeight:10000,renderVersion:0,deletedHistory:[],customStickers:[],textPhotoEditId:null,tableUI:{blockId:null,selectedRow:0,selectedCol:0}};
// Each editable tab owns a separate block array; global output settings and product identity are shared.
state.tabs=[];state.projects=[];state.activeProjectId=null;
state.activeTabId=null;state.lastEditedTabId=null;state.omittedTabs=new Set();state.omittedBlocks=new Set();state.leftCollapsed=false;state.finalRenderVersion=0;state.tableFocusBlockId=null;state.finalZoom=65;state.finalHideInfo=false;state.copiedBlock=null;
const fonts=[['default','기본 고딕'],['malgun','맑은 고딕'],['nanum','나눔고딕'],['batang','바탕체'],['dotum','돋움'],['gungseo','궁서'],['arial','Arial'],['georgia','Georgia']];
const fontStacks={default:'"Malgun Gothic", "Apple SD Gothic Neo", sans-serif',malgun:'"Malgun Gothic", "Apple SD Gothic Neo", sans-serif',nanum:'"Nanum Gothic", "Noto Sans KR", sans-serif',batang:'"Batang", "AppleMyungjo", serif',dotum:'"Dotum", sans-serif',gungseo:'"Gungsuh", serif',arial:'Arial, sans-serif',georgia:'Georgia, serif'};
// User-selected font collections are loaded locally at runtime, not redistributed in the ZIP.
const recommendedFonts=[['Pretendard','Pretendard · 프리텐다드'],['Freesentation','Freesentation · 프리젠테이션'],['KoPubWorld Dotum','KoPubWorld 돋움'],['KoPubWorld Batang','KoPubWorld 바탕'],['KoPub Dotum','KoPub 2.0 돋움'],['KoPub Batang','KoPub 2.0 바탕'],['Noto Sans KR','Noto Sans KR · 본고딕'],['Noto Serif KR','Noto Serif KR · 명조'],['Nanum Gothic','나눔고딕'],['NanumSquare','나눔스퀘어'],['NanumSquare Neo','나눔스퀘어 네오'],['Nanum Myeongjo','나눔명조'],['IBM Plex Sans KR','IBM Plex Sans KR']];
// v1.6.12: Keep only previously consented font FAMILY NAMES in local browser
// storage. The font files themselves remain installed on the user's computer.
// Browsers control access to enumerating all installed fonts; never bypass a
// prompt or request access automatically when the permission is not granted.
const PC_FONT_CACHE_KEY='DetailFlow_PC_FontNames_v1';
function readPcFontCache(){
 try{
  const data=JSON.parse(localStorage.getItem(PC_FONT_CACHE_KEY)||'null');
  if(!data||!Array.isArray(data.families))return null;
  const families=[...new Set(data.families.filter(f=>typeof f==='string'&&f.length>0&&f.length<=160).map(f=>f.trim()).filter(Boolean))].slice(0,4000);
  return {families,faces:Math.max(0,Math.min(20000,Number(data.faces)||0)),date:data.date||''};
 }catch{return null}
}
const cachedPcFonts=readPcFontCache();
// Running DetailFlow_PC_Font_Auto_Start.cmd on Windows provides a fresh list
// of OS-installed font family NAMES, with no browser permission dialog.
const windowsPcFonts=Array.isArray(window.DetailFlowNativeFonts)?
 [...new Set(window.DetailFlowNativeFonts.filter(f=>typeof f==='string'&&f.length>0&&f.length<=160).map(f=>f.trim()).filter(Boolean))].slice(0,4000):[];
let installedFontFamilies=windowsPcFonts.length?windowsPcFonts:(cachedPcFonts?.families||[]);
let fontFilterTerm='';
let installedFaceCount=windowsPcFonts.length?windowsPcFonts.length:(cachedPcFonts?.faces||0);
let pcFontListSource=windowsPcFonts.length?'windows':installedFontFamilies.length?'cached':'none';
let pcFontScanPromise=null;
function pcFontListStatus(){
 if(installedFontFamilies.length){
  const origin=pcFontListSource==='windows'?'Windows 설치 글꼴 자동 연결':pcFontListSource==='cached'?'저장된 PC 글꼴 목록 자동 복원':'PC 글꼴 자동 연결';
  return `${origin} · ${installedFontFamilies.length}개 계열${installedFaceCount?` · ${installedFaceCount}개 스타일`:''}`;
 }
 return '처음 사용 시 PC 글꼴 접근을 한 번 허용하면 다음 실행부터 자동 복원됩니다.';
}
function savePcFontCache(){
 try{localStorage.setItem(PC_FONT_CACHE_KEY,JSON.stringify({families:installedFontFamilies,faces:installedFaceCount,date:new Date().toISOString()}));return true}
 catch(e){console.warn('PC 글꼴 목록 자동 저장을 사용할 수 없습니다.',e);return false}
}
function emitPcFontsUpdated(){
 document.dispatchEvent(new CustomEvent('df-pc-fonts-updated',{detail:{count:installedFontFamilies.length,source:pcFontListSource}}));
 if(typeof refreshVisibleFontSelects==='function')refreshVisibleFontSelects();
 if(typeof window.dfRefreshTextPaletteFonts==='function')window.dfRefreshTextPaletteFonts();
 if(typeof renderProps==='function'&&document.getElementById('propertyPanel')&&!document.activeElement?.closest?.('input,textarea,select,[contenteditable]'))renderProps();
}
function resolveFont(id){
 if(!id||id==='default'){let pref='';try{pref=localStorage.getItem('dfFontDefaultFamily')||''}catch{};if(pref)return `"${pref.replace(/["\\]/g,'')}", "Malgun Gothic", sans-serif`; }
 if(id&&String(id).startsWith('pcfont:')){
  const family=String(id).slice(7).replace(/["\\]/g,'').trim();
  return family?`"${family}", "Malgun Gothic", sans-serif`:fontStacks.default;
 }
 if(fontStacks[id])return fontStacks[id];
 const custom=String(id||'').replace(/[\"']/g,'').trim();
 return custom?`"${custom}", "Malgun Gothic", sans-serif`:fontStacks.default;
}
function fontOptions(value='default'){
 const current=String(value||'default');
 const registered=new Set([...(window.DetailFlowFontLibrary?.families()||[]),...installedFontFamilies]);
 const recommended=recommendedFonts.map(([family,label])=>[`pcfont:${family}`,label+(registered.has(family)?' · 사용 가능':' · PC 설치 시 사용')]);
 const system=fonts.filter(([id])=>id!=='default');
 const seen=new Set([...recommended.map(x=>x[0]),...system.map(x=>x[0])]);
 const term=fontFilterTerm.trim().toLocaleLowerCase('ko');
 const pc=installedFontFamilies.filter(f=>!term||f.toLocaleLowerCase('ko').includes(term)).map(f=>['pcfont:'+f,f]).filter(([id])=>!seen.has(id));
 if(current.startsWith('pcfont:')&&!seen.has(current)&&!pc.some(([id])=>id===current))pc.unshift([current,current.slice(7)]);
 const opt=([id,label])=>`<option value="${esc(id)}"${current===id?' selected':''}>${esc(label)}</option>`;
 const unknown=current!=='default'&&!seen.has(current)&&!pc.some(x=>x[0]===current)?`<optgroup label="현재 선택"><option value="${esc(current)}" selected>${esc(current.startsWith('pcfont:')?current.slice(7):current)}</option></optgroup>`:'';
 return unknown+`<optgroup label="추천 글꼴 · 컴퓨터 설치 시 사용 가능">${recommended.map(opt).join('')}</optgroup>`+`<optgroup label="기본 글꼴">${opt(['default','기본 고딕'])}${system.map(opt).join('')}</optgroup>`+(pc.length?`<optgroup label="내 PC 설치 글꼴 (${pc.length}종)">${pc.map(opt).join('')}</optgroup>`:'');
}
function fontSelectHTML(b){return `<div class="prop-group font-pc-panel"><label class="field-label" for="propFamily">미리보기 및 JPG 글꼴</label><div class="pc-font-library"><label class="field-label" for="pcFontSearch">설치 글꼴 검색</label><input id="pcFontSearch" type="search" class="field" value="${esc(fontFilterTerm)}" placeholder="글꼴 이름으로 찾기 · 예: 나눔, 산돌, Pretendard"><span class="small-help" id="pcFontCount">${pcFontListStatus()}</span></div><select id="propFamily" class="field">${fontOptions(b.fontFamily||'default')}</select><div class="prop-group df-prop-weight"><label class="field-label" for="propFontWeight">글꼴 굵기</label><select class="field" id="propFontWeight">${[[100,'Thin'],[200,'ExtraLight'],[300,'Light'],[400,'Regular'],[500,'Medium'],[600,'SemiBold'],[700,'Bold'],[800,'ExtraBold'],[900,'Black']].map(([w,n])=>`<option value="${w}" ${Number(b.fontWeight||600)===w?'selected':''}>${n}</option>`).join('')}</select></div><button type="button" class="df-font-import-inline" aria-label="업로드한 ZIP 글꼴 등록 창 열기">Aa · 내 PC 글꼴 확인</button><div class="font-pc-actions">${pcFontListSource==='windows'?'<span class="small-help">Windows 글꼴 자동 연결됨 · 새 글꼴 설치 후 자동 실행 파일을 다시 열어 주세요.</span>':'<button type="button" class="quick-btn" id="loadPcFonts">설치 글꼴 목록 새로고침</button>'}<span>또는 글꼴 이름 직접 입력</span></div><input class="field" id="manualPcFont" placeholder="예: Pretendard, Arial, 나눔고딕" value="${esc(String(b.fontFamily||'').startsWith('pcfont:')?String(b.fontFamily).slice(7):'')}"><span class="small-help">Pretendard · Freesentation · KoPubWorld · KoPub 글꼴은 PC에 설치하면 ZIP을 다시 등록하지 않아도 선택할 수 있습니다. 처음 한 번 허용해 가져온 목록은 이 브라우저에 저장되며 다음 실행부터 자동으로 표시됩니다. 새로 설치한 글꼴은 새로고침을 누르세요.</span></div>`}
async function requestPcFonts(options={}){
 const silent=options.silent===true;
 if(typeof window.queryLocalFonts!=='function'){
  if(!silent)toast('이 브라우저에서는 PC 글꼴 목록 조회를 지원하지 않습니다. 저장된 목록 또는 직접 입력을 사용하세요.','error');
  return false;
 }
 // Reuse a concurrent scan. For a manual request, call the browser API
 // immediately from the click handler to preserve its user activation.
 if(pcFontScanPromise)return pcFontScanPromise;
 pcFontScanPromise=(async()=>{
  try{
   const items=await window.queryLocalFonts();
   installedFaceCount=items.length;
   installedFontFamilies=[...new Set(items.map(f=>String(f.family||f.fullName||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko'));
   pcFontListSource='live';
   const stored=savePcFontCache();
   emitPcFontsUpdated();
   if(!silent)toast(`PC 설치 글꼴 ${installedFontFamilies.length}개 계열을 확인했습니다.${stored?' 다음 실행부터 자동으로 표시됩니다.':' 브라우저 저장 설정을 확인해 주세요.'}`,'success');
   return true;
  }catch(e){
   if(!silent)toast('브라우저가 설치 글꼴 목록에 접근하지 못했습니다. 권한을 허용하거나 저장된 글꼴 이름을 이용하세요.','error');
   console.warn('PC 글꼴 목록 조회 실패:',e?.message||e);
   return false;
  }finally{pcFontScanPromise=null}
 })();
 return pcFontScanPromise;
}
// Never call queryLocalFonts() on startup while the permission is 'prompt' or
// 'denied'. Previously approved names are already available from localStorage.
async function autoRestorePcFonts(){
 if(pcFontListSource==='windows'){
  savePcFontCache();
  emitPcFontsUpdated();
  return; // Native Windows list is already fresh: no browser access or prompt.
 }
 emitPcFontsUpdated();
 if(typeof window.queryLocalFonts!=='function'||!navigator.permissions?.query)return;
 try{
  const permission=await navigator.permissions.query({name:'local-fonts'});
  if(permission.state==='granted')await requestPcFonts({silent:true});
 }catch(e){console.info('PC 글꼴 권한 상태를 확인할 수 없어 저장된 글꼴 목록을 사용합니다.',e?.message||e)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(autoRestorePcFonts,0),{once:true});
else setTimeout(autoRestorePcFonts,0);
window.DetailFlowPcFonts={getStatus:()=>({count:installedFontFamilies.length,faces:installedFaceCount,source:pcFontListSource}),refresh:()=>requestPcFonts()};
function refreshVisibleFontSelects(){
 for(const id of ['propFamily','commonTextFamily']){
  const select=$(id);if(!select)continue;
  const old=select.value;select.innerHTML=fontOptions(old);select.value=old;
 }
}
function bindPcFontSearch(){
 const input=$('pcFontSearch');if(!input)return;
 input.oninput=()=>{fontFilterTerm=input.value;refreshVisibleFontSelects()};
}
function bindPcFontTools(b){
 const btn=$('loadPcFonts');if(btn)btn.onclick=async()=>{if(await requestPcFonts())renderProps()};
 bindPcFontSearch();
 const manual=$('manualPcFont');if(manual)manual.addEventListener('change',e=>{
  const name=e.target.value.trim();if(!name)return;
  b.fontFamily='pcfont:'+name;renderProps();schedulePreview();
 });
}

// Refresh all existing font pickers when imported ZIP fonts are activated.
document.addEventListener('df-local-fonts-updated',()=>{
 try{refreshVisibleFontSelects();if(typeof window.dfRefreshTextPaletteFonts==='function')window.dfRefreshTextPaletteFonts();
 if(typeof renderProps==='function'&&document.getElementById('propertyPanel')&&document.activeElement?.tagName!=='INPUT')renderProps();
 if(typeof schedulePreview==='function')schedulePreview();
 }catch(e){console.warn('글꼴 목록 동기화 오류',e)}
});
// Common typography controls for any block that contains editable text.
function ensureTextFormat(target){if(!target.textColor)target.textColor=target.foreground||'#34485e';if(typeof target.underline!=='boolean')target.underline=false;return target}
function textStylePanel(b){
 ensureTextFormat(b);
 const title={text:'텍스트',gallery:'사진·규격표',table:'규격표',banner:'샵 이벤트'}[b.type]||'글자';
 return `<div class="prop-group typography-panel"><strong>✎ ${title} 글자 서식</strong><div class="typography-line"><label>글꼴<select id="commonTextFamily" class="field">${fontOptions(b.fontFamily||'default')}</select></label><label>크기(px)<input id="commonTextSize" class="field" type="number" min="10" max="100" value="${Math.round(Number(b.fontSize)||24)}"></label></div><button type="button" class="df-font-import-inline" aria-label="기본 글꼴 등록 창 열기">Aa · 업로드한 폰트 ZIP 등록</button><div class="font-pc-actions">${pcFontListSource==='windows'?'<span class="small-help">Windows 글꼴 자동 연결됨</span>':'<button type="button" class="quick-btn" id="commonLoadPcFonts">PC 글꼴 목록 새로고침</button>'}<span>글꼴 이름 직접 입력</span></div><input class="field" id="commonManualFont" placeholder="PC 글꼴명 입력" value="${esc(String(b.fontFamily||'').startsWith('pcfont:')?String(b.fontFamily).slice(7):'')}"><div class="typography-line"><label>글자 색<input id="commonTextColor" class="color-input" type="color" value="${esc(b.textColor)}"></label><label class="typography-check"><input id="commonTextUnderline" type="checkbox" ${b.underline?'checked':''}> 밑줄</label></div><div class="typography-line"><label>행간(배수)<input id="commonLineHeight" class="field" type="number" min="0.8" max="3" step="0.05" value="${b.lineHeight??1.45}"></label><label>자간(px)<input id="commonLetterSpacing" class="field" type="number" min="-5" max="20" step="0.1" value="${b.letterSpacing??0}"></label></div><label class="df-indent-property">첫 줄 들여쓰기(px)<input id="commonTextIndent" class="field" type="number" min="0" max="160" step="1" value="${b.textIndent??0}"></label><p class="small-help">사진+규격표의 상품명·옵션·사이즈는 아래에서 항목마다 서로 다른 서식도 설정할 수 있습니다.</p></div>`;
}
function bindTextStylePanel(b){
 const family=$('commonTextFamily'),size=$('commonTextSize'),color=$('commonTextColor'),under=$('commonTextUnderline');
 if(family)family.onchange=e=>{b.fontFamily=e.target.value;schedulePreview()};
 const load=$('commonLoadPcFonts');if(load)load.onclick=async()=>{if(await requestPcFonts())renderProps()};
 const manual=$('commonManualFont');if(manual)manual.addEventListener('change',e=>{const name=e.target.value.trim();if(!name)return;b.fontFamily='pcfont:'+name;renderProps();schedulePreview()});
 if(size)size.onchange=e=>{b.fontSize=Math.max(10,Math.min(100,Number(e.target.value)||24));schedulePreview()};
 if(color)color.oninput=e=>{b.textColor=e.target.value;if(b.type==='table')b.colorOverride=true;if(b.type==='banner')b.foreground=e.target.value;if(b.type==='text'){const c=$('textColor');if(c)c.value=e.target.value};schedulePreview()};
 if(under)under.onchange=e=>{b.underline=e.target.checked;schedulePreview()};
 const line=$('commonLineHeight'),spacing=$('commonLetterSpacing'),indent=$('commonTextIndent');
 if(line)line.oninput=e=>{b.lineHeight=Math.max(.8,Math.min(3,Number(e.target.value)||1.45));schedulePreview()};
 if(spacing)spacing.oninput=e=>{b.letterSpacing=Math.max(-5,Math.min(20,Number(e.target.value)||0));schedulePreview()};
 if(indent)indent.oninput=e=>{b.textIndent=Math.max(0,Math.min(160,Number(e.target.value)||0));schedulePreview()};
}
function drawCanvasText(ctx,text,x,y,underline){
 ctx.fillText(text,x,y);
 if(!underline && !ctx.dfUnderline)return;
 const measured=ctx.measureText(String(text)),width=measured.width;
 if(width<1)return;
 let left=x;
 if(ctx.textAlign==='center')left-=width/2;
 else if(ctx.textAlign==='right'||ctx.textAlign==='end')left-=width;
 const match=ctx.font.match(/(\d+(?:\.\d+)?)px/),size=match?+match[1]:20;
 const baseline=ctx.textBaseline;
 let lineY=y+Math.max(2,size*.09);
 if(baseline==='top'||baseline==='hanging')lineY=y+size*.98;
 if(baseline==='middle')lineY=y+size*.48;
 const saved=ctx.strokeStyle;ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=Math.max(1,size*.055);ctx.beginPath();ctx.moveTo(left,lineY);ctx.lineTo(left+width,lineY);ctx.stroke();ctx.strokeStyle=saved;
}

function galleryFieldDefaults(){return [
 {id:'color',label:'옵션 / 색상'},
 {id:'product',label:'상품명'},
 {id:'size',label:'사이즈'},
 {id:'detail',label:'추가 규격 / 설명'}
]}
function ensureGallerySchema(b){
 if(!Array.isArray(b.displayFields))b.displayFields=galleryFieldDefaults();
 b.displayFields.forEach(f=>{if(!f.format||typeof f.format!=='object')f.format={}});
 if(!Array.isArray(b.items))b.items=[];
 b.items.forEach(item=>{
  if(!item.values||typeof item.values!=='object')item.values={color:item.name||'',product:'',size:'',detail:item.detail||''};
  item.src=item.src||'';
  if(typeof item.badgeText!=='string')item.badgeText='';
  if(typeof item.badgeVisible!=='boolean')item.badgeVisible=!!item.badgeText.trim();
  item.badgeBg=item.badgeBg||'#222222';
  item.badgeColor=item.badgeColor||'#ffffff';
  if(typeof item.badgeNoBg!=='boolean')item.badgeNoBg=false;
  item.badgeFontFamily=item.badgeFontFamily||b.fontFamily||'default';
  item.badgeFontSize=Math.max(8,Math.min(90,Number(item.badgeFontSize)||Math.max(11,Math.min(20,Math.round((Number(b.fontSize)||23)*.62)))));
  item.badgeFontWeight=Math.max(100,Math.min(900,Number(item.badgeFontWeight)||700));
  item.badgeLineHeight=Math.max(.8,Math.min(3,Number(item.badgeLineHeight)||1.2));
  item.badgeLetterSpacing=Math.max(-5,Math.min(20,Number(item.badgeLetterSpacing)||0));
  item.badgeTextIndent=Math.max(0,Math.min(160,Number(item.badgeTextIndent)||0));
  item.badgeAlign=['left','center','right'].includes(item.badgeAlign)?item.badgeAlign:'left';
  item.badgeUnderline=!!item.badgeUnderline;
 });
 return b;
}
function galleryItemValue(item,field){
 return String(item.values?.[field.id]??(field.id==='color'?item.name:field.id==='detail'?item.detail:'')??'');
}
function galleryVisibleRows(b,item){
 ensureGallerySchema(b);
 if(b.photoOnly===true)return [];
 return b.displayFields.filter(f=>f.visible!==false).map(f=>({id:f.id,label:f.label||'항목',value:galleryItemValue(item,f),format:f.format||{}})).filter(x=>x.value.trim());
}
// Used by both the on-canvas preview and JPG export. Undefined aspect = legacy v1.6.5.56 framing.
function galleryPhotoHeight(block,item,boxWidth,legacyHeight){
 const width=Number(item?.photoAspectW)>0?Number(item.photoAspectW):Number(block.photoAspectW);
 const height=Number(item?.photoAspectH)>0?Number(item.photoAspectH):Number(block.photoAspectH);
 if(!(width>0&&height>0))return legacyHeight;
 return Math.max(24,Math.min(4000,Math.round(boxWidth*Math.max(.16,Math.min(6,height/width)))));
}
function galleryAspectPreset(b){
 const w=Number(b.photoAspectW),h=Number(b.photoAspectH);
 if(!(w>0&&h>0))return 'legacy';
 const ratio=w/h;return [[1,'square'],[4/3,'wide43'],[16/9,'wide169'],[3/4,'tall34'],[9/16,'tall916']].find(([r])=>Math.abs(ratio-r)<.0001)?.[1]||'custom';
}

const galleryPreviewRects=new WeakMap();
state.gallerySelectedItem={blockId:null,itemId:null};
function gallerySelectItem(b,id){
 state.gallerySelectedItem={blockId:b.id,itemId:id};
 if(state.selected!==b.id)selectBlock(b.id);
 document.querySelectorAll('.gallery-hitbox').forEach(el=>el.classList.toggle('selected',el.dataset.itemId===id));
 document.querySelectorAll('.gallery-item').forEach(el=>el.classList.toggle('gallery-item-selected',el.dataset.galleryId===id));
 document.querySelectorAll('.df-gallery-badge-trigger').forEach(el=>el.classList.toggle('for-selected',el.dataset.badgeItem===id));
 const editor=document.querySelector(`.gallery-item[data-gallery-id="${CSS.escape(id)}"]`);
 if(editor&&state.selected===b.id)editor.scrollIntoView({block:'nearest'});
}
function galleryMoveItem(b,fromId,toId){
 const from=b.items.findIndex(it=>it.id===fromId),to=b.items.findIndex(it=>it.id===toId);
 if(from<0||to<0||from===to)return;
 const [item]=b.items.splice(from,1);b.items.splice(to,0,item);
 state.gallerySelectedItem={blockId:b.id,itemId:item.id};
 renderProps();schedulePreview();
}
function galleryDeleteItem(b,itemId){
 const idx=b.items.findIndex(it=>it.id===itemId);if(idx<0)return;
 if(!confirm('선택한 사진과 해당 규격 항목을 삭제할까요?'))return;
 b.items.splice(idx,1);
 // Avoid accidentally deleting the next card with a held Delete key.
 state.gallerySelectedItem={blockId:b.id,itemId:null};
 renderProps();schedulePreview();
}
function galleryMoveSelectedByStep(b,step){
 const current=state.gallerySelectedItem?.blockId===b.id?state.gallerySelectedItem.itemId:null;
 if(!current)return false;
 const index=b.items.findIndex(it=>it.id===current);
 if(index<0)return false;
 const next=index+step;
 if(next<0||next>=b.items.length)return false;
 galleryMoveItem(b,current,b.items[next].id);
 return true;
}
function galleryDeleteSelectedFromKeyboard(b){
 const current=state.gallerySelectedItem?.blockId===b.id?state.gallerySelectedItem.itemId:null;
 if(!current)return false;
 galleryDeleteItem(b,current);
 return true;
}
function bindGalleryPreviewItems(wrapper,b,canvas){
 const rects=galleryPreviewRects.get(b)||[];
 if(!rects.length)return;
 wrapper.classList.add('gallery-preview-unit');
 const overlay=document.createElement('div');overlay.className='gallery-hit-layer';
 const H=Math.max(1,canvas.height),W=Math.max(1,canvas.width);
 const current=state.gallerySelectedItem?.blockId===b.id?state.gallerySelectedItem.itemId:null;
 let draggedId=null;
 rects.forEach((rect,i)=>{
  const box=document.createElement('div');box.className='gallery-hitbox'+(rect.id===current?' selected':'');
  box.dataset.itemId=rect.id;box.draggable=true;box.tabIndex=0;box.setAttribute('role','listitem');
  box.setAttribute('aria-label',`${i+1}번 사진·규격 항목. 클릭 선택, 방향키 순서 이동, Delete 항목 삭제, 사진 더블클릭 구도 편집`);
  box.style.cssText=`left:${100*rect.x/W}%;top:${100*rect.y/H}%;width:${100*rect.w/W}%;height:${100*rect.h/H}%`;
  box.title='클릭하여 선택 · ←/→ 또는 ↑/↓로 위치 변경 · Delete로 삭제 · 사진 더블클릭으로 확대·이동';
  // A photo zone is distinct from the full card hitbox and caption editor.
  // Only a double-click ON THE PHOTO opens the cropping mask.
  const photoZone=document.createElement('div');photoZone.className='df-gallery-photo-zone';
  const pw=Math.max(1,rect.photoW||rect.w),ph=Math.max(1,rect.photoH||rect.h);
  photoZone.style.cssText=`left:${100*((rect.photoX??rect.x)-rect.x)/rect.w}%;top:${100*((rect.photoY??rect.y)-rect.y)/rect.h}%;width:${100*pw/rect.w}%;height:${100*ph/rect.h}%;`;
  photoZone.title=rect.hasImage?'사진을 더블클릭하여 확대·이동 (클리핑 마스크)':'사진을 더블클릭하여 첨부';
  photoZone.setAttribute('aria-label',rect.hasImage?`${i+1}번 사진 마스크 편집 (더블클릭)`:`${i+1}번 사진 첨부 (더블클릭)`);
  photoZone.addEventListener('dblclick',e=>{
   e.preventDefault();e.stopPropagation();
   if(!b.items[i]?.src){state.galleryTarget={blockId:b.id,itemId:rect.id};$('fileGalleryImage').click();return}
   window.dfOpenGalleryPhotoCrop?.({wrapper,box,zone:photoZone,b,item:b.items[i],index:i,canvas});
  });
  box.append(photoZone);
  box.addEventListener('click',e=>{
   // Keep keyboard focus on the selected card so arrow/Delete shortcuts work
   // even when the properties sidebar previously had focus.
   e.stopPropagation();box.focus({preventScroll:true});gallerySelectItem(b,rect.id);
  });
  box.addEventListener('dragstart',e=>{e.stopPropagation();draggedId=rect.id;e.dataTransfer.setData('application/x-detailflow-gallery-item',rect.id);e.dataTransfer.effectAllowed='move';box.classList.add('gallery-dragging')});
  box.addEventListener('dragend',e=>{e.stopPropagation();draggedId=null;box.classList.remove('gallery-dragging')});
  box.addEventListener('dragover',e=>{if(!(e.dataTransfer?.types||[]).includes('application/x-detailflow-gallery-item'))return;e.preventDefault();e.stopPropagation();box.classList.add('gallery-drop-target')});
  box.addEventListener('dragleave',e=>{e.stopPropagation();box.classList.remove('gallery-drop-target')});
  box.addEventListener('drop',e=>{e.preventDefault();e.stopPropagation();box.classList.remove('gallery-drop-target');const id=e.dataTransfer.getData('application/x-detailflow-gallery-item')||draggedId;galleryMoveItem(b,id,rect.id)});
  overlay.append(box);
 });
 overlay.addEventListener('dblclick',e=>e.stopPropagation());
 wrapper.append(overlay);
}

function galleryNew(){return {id:uid(),type:'gallery',name:'상품 정보',titleAlign:'center',layout:'below',columnsCount:4,fontFamily:'default',fontSize:23,padding:20,rowGap:8,imageFit:'cover',photoAspectW:1,photoAspectH:1,displayFields:galleryFieldDefaults(),items:[
 {id:uid(),name:'빨간색',detail:'10 × 10 × 10 cm',values:{color:'빨간색',product:'',size:'10 × 10 × 10 cm',detail:''},src:'',photoPosition:'center',badgeText:'',badgeVisible:false,badgeBg:'#222222',badgeColor:'#ffffff'},
 {id:uid(),name:'노란색',detail:'10 × 10 × 10 cm',values:{color:'노란색',product:'',size:'10 × 10 × 10 cm',detail:''},src:'',photoPosition:'center',badgeText:'',badgeVisible:false,badgeBg:'#222222',badgeColor:'#ffffff'},
 {id:uid(),name:'파란색',detail:'10 × 10 × 10 cm',values:{color:'파란색',product:'',size:'10 × 10 × 10 cm',detail:''},src:'',photoPosition:'center',badgeText:'',badgeVisible:false,badgeBg:'#222222',badgeColor:'#ffffff'},
 {id:uid(),name:'기본',detail:'10 × 10 × 10 cm',values:{color:'기본',product:'',size:'10 × 10 × 10 cm',detail:''},src:'',photoPosition:'center',badgeText:'',badgeVisible:false,badgeBg:'#222222',badgeColor:'#ffffff'}
 ]}}
const bannerTemplates=[{id:'benefits',title:'쇼핑몰 특별 혜택',desc:'번호가 있는 혜택 카드 3개',swatch:'sand'},{id:'shipping',title:'배송 안내',desc:'택배 아이콘과 배송 정책',swatch:'cloud'},{id:'exchange',title:'교환·반품 안내',desc:'접수·기준·문의사항 정리',swatch:'blue'},{id:'coupon',title:'할인·쿠폰 이벤트',desc:'쿠폰 코드와 프로모션',swatch:'peach'},{id:'intro',title:'우리 샵 소개',desc:'브랜드 소개 및 핵심 약속',swatch:'sage'},{id:'simple',title:'기본 자유 배너',desc:'문구와 배경색 자유 편집',swatch:'navy'}];
function bannerNew(template='simple'){
 const b={id:uid(),type:'banner',name:'샵 특별 혜택',template,content:'SPECIAL EVENT\n우리 샵만의 특별한 혜택',background:'#153c64',foreground:'#ffffff',fontSize:36,fontFamily:'default',padding:100,align:'center',heading:'',subtitle:'',footer:'',items:[]};
 if(template==='benefits'){Object.assign(b,{name:'특별 혜택 안내',heading:'우리 샵의 특별한 혜택',subtitle:'쇼핑할수록 더 즐거운 혜택',background:'#C3B9A7',foreground:'#514E45',fontSize:33,padding:30,items:[{label:'할인 혜택',headline:'10만원 이상 구매 시 5% 할인 · 무료배송',description:'일부 행사 상품은 제외될 수 있습니다.'},{label:'배송비 혜택',headline:'첫 구매 고객 배송비 할인',description:'적용 조건 및 지역별 추가 배송비를 확인해 주세요.'},{label:'고객 혜택',headline:'구매 고객을 위한 특별 적립',description:'회원 등급별 조건은 판매 정책에 맞춰 수정하세요.'}],footer:'※ 예시 내용입니다. 실제 운영 혜택에 맞춰 문구를 수정해 주세요.'});}
 if(template==='shipping'){Object.assign(b,{name:'배송 안내',heading:'배송 안내',subtitle:'안전하게 포장하여 정성껏 보내드립니다.',background:'#EDEDED',foreground:'#262626',fontSize:30,padding:30,items:[{label:'출고 마감',headline:'오전 10시 이전 결제 건은 당일 출고를 목표로 합니다.',description:'재고 및 주문량에 따라 달라질 수 있습니다.'},{label:'배송 기간',headline:'출고 후 평균 1~3영업일 정도 소요됩니다.',description:'수령 지역과 택배사 사정에 따라 지연될 수 있습니다.'},{label:'안내 사항',headline:'정확한 도착 날짜나 시간 지정은 어렵습니다.',description:'배송 현황은 송장 조회를 이용해 주세요.'}],footer:'빠르고 안전한 배송을 위해 노력하겠습니다.\n감사합니다.'});}
 if(template==='exchange'){Object.assign(b,{name:'교환 및 반품 안내',heading:'교환 · 반품 안내',subtitle:'구매 전 확인해 주세요.',background:'#E9EFF4',foreground:'#24384B',fontSize:31,padding:30,items:[{label:'신청 방법',headline:'고객센터 또는 주문 내역에서 먼저 접수해 주세요.',description:'반품 주소 및 절차는 판매자 안내를 확인해 주세요.'},{label:'상품 상태',headline:'구성품과 포장을 함께 보관해 주세요.',description:'상품 훼손 여부와 관련 법령에 따라 처리 방법이 달라질 수 있습니다.'},{label:'배송비 안내',headline:'교환·반품 사유에 따라 배송비가 달라집니다.',description:'자세한 기준은 실제 판매 정책을 기재해 주세요.'}],footer:'※ 본 내용은 편집용 샘플입니다. 실제 법령과 판매 조건에 맞춰 수정하세요.'});}
 if(template==='coupon'){Object.assign(b,{name:'쿠폰 이벤트',heading:'SPECIAL COUPON',subtitle:'오직 우리 샵에서 만나는 특별한 할인',background:'#F6E5D8',foreground:'#563B31',fontSize:34,padding:45,items:[{label:'이벤트 혜택',headline:'신규 고객 10% 할인',description:'쿠폰 코드: WELCOME10'},{label:'이용 안내',headline:'결제 단계에서 쿠폰 코드를 입력하세요.',description:'사용 기한 및 중복 할인 여부를 확인해 주세요.'}],footer:'※ 할인율·사용 조건·쿠폰 코드는 예시입니다.'});}
 if(template==='intro'){Object.assign(b,{name:'우리 샵 소개',heading:'우리 샵을 소개합니다',subtitle:'일상에 작은 기쁨을 더하는 생활용품',background:'#E7E9DF',foreground:'#3D4A3F',fontSize:32,padding:50,items:[{label:'01',headline:'좋은 제품',description:'직접 선택한 상품을 소개합니다.'},{label:'02',headline:'정성스러운 포장',description:'안전하고 깔끔한 배송을 위해 노력합니다.'},{label:'03',headline:'친절한 응대',description:'궁금한 점은 언제든 문의해 주세요.'}],footer:'방문해 주셔서 감사합니다.'});}
 return b;
}
function shapeNew(){return {id:uid(),type:'shape',name:'새 도형',shape:'rect',height:340,margin:62,fill:'#dceeff',stroke:'#267ac5',strokeWidth:5,cornerRadius:20,content:'',fontFamily:'default',fontSize:30,textColor:'#1c344e',underline:false}}
function textNew(){return {id:uid(),type:'text',name:'제품 안내',content:'상품에 대한 안내 문구를 입력해 주세요.',textMode:'direct',directAutoFit:true,directBox:{x:0,y:0,w:860,h:48},fontSize:28,padding:0,fontFamily:'default',align:'center',textColor:'#283c4e',lineHeight:1.65,letterSpacing:0,textIndent:0,canvasHeight:48,directTight:true,textBox:{x:65,y:52,w:730,h:230},background:null,boxBackground:null,borderWidth:0,borderColor:'#1d65b5',borderStyle:'solid',borderRadius:0,backgroundImage:'',backgroundFilename:'',photoOpacity:100,photoAdjustments:{},photoZoom:100,photoPanX:0,photoPanY:0,inlineStickers:[]}}
function textLineHeightValue(b){return Math.max(.8,Math.min(3,Number(b?.lineHeight)||1.65));}
function textLetterSpacingValue(b){return Math.max(-5,Math.min(20,Number(b?.letterSpacing)||0));}
function textIndentValue(b){return Math.max(0,Math.min(160,Number(b?.textIndent)||0));}
// A small typographic safety inset prevents Korean glyph ascenders from being clipped
// when an automatically sized text block is rendered as a separate output canvas.
function textOutputSafeInset(b){return b?.type==='text'&&b.textMode==='direct'&&b.directTight!==false?3:Math.max(8,Math.min(20,Math.ceil((Number(b?.fontSize)||28)*.23)));}
function directFitText(b){
 if(!b||b.type!=='text'||b.textMode!=='direct'||b.directAutoFit===false)return;
 b.padding=0;
 const ctx=makeCanvas(860,2).getContext('2d');
 const maxWidth=846;
 const baseLineHeight=textLineHeightValue(b),baseSpacing=textLetterSpacingValue(b);
 const runs=typeof parseRichRuns==='function'?parseRichRuns(b):[{text:String(b.content||''),family:b.fontFamily,size:b.fontSize,weight:b.fontWeight||600,lineHeight:baseLineHeight,letterSpacing:baseSpacing}];
 let x=textIndentValue(b),maxX=0,h=0,maxLineSize=Number(b.fontSize)||28,maxLineHeight=baseLineHeight,lastLineSize=Number(b.fontSize)||28,lastLineHeight=baseLineHeight;let count=0;
 const next=(paragraph=false)=>{maxX=Math.max(maxX,x);lastLineSize=Math.max(12,maxLineSize);lastLineHeight=maxLineHeight;h+=lastLineSize*lastLineHeight;x=paragraph?textIndentValue(b):0;maxLineSize=Number(b.fontSize)||28;maxLineHeight=baseLineHeight;count++};
 for(const run of runs){
  const sz=Math.max(8,Number(run.size)||b.fontSize||28),weight=Number(run.weight)||Number(b.fontWeight)||600,spacing=Math.max(-5,Math.min(20,Number(run.letterSpacing??baseSpacing)||0)),runLineHeight=Math.max(.8,Math.min(3,Number(run.lineHeight??baseLineHeight)||baseLineHeight));
  ctx.font=`${weight} ${sz}px ${resolveFont(run.family||b.fontFamily)}`;
  for(const ch of String(run.text||'')){
   if(ch==='\r')continue;
   if(ch==='\n'){next(true);continue;}
   const adv=Math.max(0.1,ctx.measureText(ch).width)+(ch===' '?0:spacing);
   if(x+adv>maxWidth&&x>0)next();
   x+=adv;maxLineSize=Math.max(maxLineSize,sz);maxLineHeight=Math.max(maxLineHeight,runLineHeight);
  }
 }
 if(x>0||!count)next();
 // Mixed-size spans and rich paragraphs can use slightly taller native CSS
 // line boxes than the canvas approximation. Measure that only when needed;
 // reset the correction whenever the actual text or type settings change.
 const layoutSignature=JSON.stringify([b.content,b.richHtml,b.fontSize,b.fontFamily,b.fontWeight,b.lineHeight,b.letterSpacing,b.textIndent,b.directTight]);
 if(b._dfPreviewLayoutSignature!==layoutSignature){
  Object.defineProperty(b,'_dfPreviewLayoutSignature',{value:layoutSignature,writable:true,configurable:true,enumerable:false});
  Object.defineProperty(b,'_dfPreviewAdditionalHeight',{value:0,writable:true,configurable:true,enumerable:false});
 }
 const w=860,extra=Array.isArray(b.inlineStickers)&&b.inlineStickers.length?65:0,safety=textOutputSafeInset(b)*2,outerLeading=b.directTight===false?0:Math.max(0,lastLineSize*(lastLineHeight-1)),height=Math.max(20,Math.min(4000,Math.ceil(h-outerLeading+extra+safety+(Number(b._dfPreviewAdditionalHeight)||0))));
 // The final canvas trims the visual leading below the last line. A browser's
 // contenteditable still needs the complete line boxes, so keep the trimmed
 // amount as a *non-serialized* layout hint for its preview overlay.
 Object.defineProperty(b,'_dfDirectPreviewLeading',{value:outerLeading,writable:true,configurable:true,enumerable:false});
 b.directBox={x:0,y:0,w,h:height};
 b.canvasHeight=height;
}
function textSchema(b){
 if(b.type!=='text')return b;
 if(b.textMode!=='direct')b.textMode='overlay';
 if(b.directAutoFit===undefined)b.directAutoFit=true;
 if(b.directTight===undefined)b.directTight=true;
 if(b.directBox===undefined)b.directBox={x:0,y:0,w:860,h:Number(b.canvasHeight)||340};
 if(!Number.isFinite(Number(b.fontWeight)))b.fontWeight=600;
 if(!Number.isFinite(Number(b.lineHeight)))b.lineHeight=1.65;
 if(!Number.isFinite(Number(b.letterSpacing)))b.letterSpacing=0;
 if(!Number.isFinite(Number(b.textIndent)))b.textIndent=0;
 if(b.textMode==='direct'&&b.directAutoFit!==false)directFitText(b);
 const font=Math.max(10,Number(b.fontSize)||28),pad=Math.max(0,Number(b.padding??45));
 if(!Number.isFinite(Number(b.canvasHeight))){
  const ctx=makeCanvas(860,10).getContext('2d');ctx.font=`600 ${font}px ${resolveFont(b.fontFamily)}`;
  const lineCount=wrapText(ctx,b.content||'',780).length;
  b.canvasHeight=Math.max(160,Math.min(3000,pad*2+Math.max(1,lineCount)*Math.round(font*1.65)));
 }
 b.canvasHeight=Math.max(b.textMode==='direct'?20:100,Math.min(4000,+b.canvasHeight||340));
 if(!b.textBox||typeof b.textBox!=='object')b.textBox={x:40,y:pad,w:780,h:Math.max(80,b.canvasHeight-2*pad)};
 const box=b.textBox;
 // Independent text box: preserve its dimensions when switching from direct mode.
 // Grow only when the box extends past the output canvas; never reduce canvas size.
 if(b.textMode==='overlay')b.canvasHeight=Math.min(4000,Math.max(b.canvasHeight,Math.ceil((Number(box.y)||0)+(Number(box.h)||150)+16)));
 box.w=Math.max(60,Math.min(860,Number(box.w)||730));
 box.h=Math.max(36,Math.min(b.textMode==='overlay'?4000:b.canvasHeight,Number(box.h)||150));
 box.x=Math.max(0,Math.min(860-box.w,Number(box.x)||0));
 box.y=Math.max(0,Math.min(b.canvasHeight-box.h,Number(box.y)||0));
 if(!Number.isFinite(Number(b.textBottomMargin)))b.textBottomMargin=Math.max(12,Math.min(180,Math.round(b.canvasHeight-box.y-box.h)||40));
 if(!b.textColor)b.textColor='#283c4e';
 if(b.background===undefined)b.background='#ffffff';
 if(b.boxBackground===undefined)b.boxBackground=null;
 if(!Number.isFinite(Number(b.photoOpacity)))b.photoOpacity=100;
 if(!b.photoAdjustments||typeof b.photoAdjustments!=='object')b.photoAdjustments={};
 b.photoZoom=Math.max(100,Math.min(500,Number(b.photoZoom)||100));
 b.photoPanX=Number.isFinite(Number(b.photoPanX))?Number(b.photoPanX):0;
 b.photoPanY=Number.isFinite(Number(b.photoPanY))?Number(b.photoPanY):0;
 return b;
}
function fitTextBlockHeight(b){
 // Text frame resizing must not shrink the underlying block. The output canvas
 // grows only if the edited text frame no longer fits inside it.
 if(!b||b.type!=='text'||!b.textBox)return;
 const box=b.textBox;
 b.canvasHeight=Math.max(100,Math.min(4000,Math.max(Number(b.canvasHeight)||100,Math.ceil(box.y+box.h+12))));
}
function textPhotoTone(b){textSchema(b);const proxy={adjustments:b.photoAdjustments};const values=posterTone(proxy);b.photoAdjustments=proxy.adjustments;return values}
function spacerNew(){return {id:uid(),type:'spacer',name:'여백',height:36}}
function posterImageNew(name='배너',src='',filename=''){return {id:uid(),type:'posterImage',name,filename:filename||name,src,zoom:100,panX:0,panY:0,brightness:100,saturation:100,adjustments:{},exportSelected:true}}
function imageBlockNew(name='이미지',src='',filename=''){return {id:uid(),type:'image',name,filename:filename||name,src,frameHeight:null,frameWidth:state.width||860,zoom:100,panX:0,panY:0,adjustments:{},rotation:0,useDefaultImageGap:true,customImageGap:state.imageGap}}
function imageBlockSchema(b){
 if(!b||b.type!=='image')return b;
 if(!b.adjustments||typeof b.adjustments!=='object')b.adjustments={};
 b.zoom=Math.max(100,Math.min(500,Number(b.zoom)||100));
 b.rotation=Math.max(-180,Math.min(180,Number(b.rotation)||0));
 b.frameWidth=Math.max(180,Math.min(Number(state.width)||860,Number(b.frameWidth)||Number(state.width)||860));
 b.panX=Number.isFinite(Number(b.panX))?Number(b.panX):0;
 b.panY=Number.isFinite(Number(b.panY))?Number(b.panY):0;
 if(b.frameHeight!==null&&b.frameHeight!==undefined&&b.frameHeight!==''){
  const n=Number(b.frameHeight);
  b.frameHeight=Number.isFinite(n)?Math.max(80,Math.min(4000,Math.round(n))):null;
 }else b.frameHeight=null;
 return b;
}
function currentPosterTab(){const t=currentTab();return t&&t.type==='poster'?t:null}
function posterBaseLabel(){const t=currentPosterTab();return String(t?.posterBaseName||'').trim()}
function posterFileStem(){return `${posterBaseLabel()||'배너'}_500`}
function renumberPosterNames(){const t=currentPosterTab();if(!t)return;const posters=state.blocks.filter(b=>b.type==='posterImage');const stem=posterFileStem();posters.forEach((b,i)=>{b.name=i===0?stem:`${stem}_${i}`;if(!b.filename)b.filename=b.name});}
function setPosterBaseName(name){const t=currentPosterTab();if(!t)return;t.posterBaseName=String(name||'').trim().replace(/_500(?:_\d+)?$/,'');renumberPosterNames();}
function syncPosterNameUI(){
 const tab=currentPosterTab();if(!tab)return;
 const title=posterBaseLabel();
 for(const id of ['posterBaseName','previewPosterBaseName']){
  const inp=$(id);if(inp&&document.activeElement!==inp)inp.value=title;
 }
 const selected=activeBlock(),nameInput=$('propName');
 if(selected?.type==='posterImage'&&nameInput)nameInput.value=selected.name;
 const posters=state.blocks.filter(b=>b.type==='posterImage');
 $('previewPaper')?.querySelectorAll('.poster-unit').forEach((el,i)=>{
  const label=el.querySelector('.poster-number');if(label&&posters[i])label.textContent=`배너 ${i+1} · ${posters[i].name}`;
 });
 renderList();
}


const posterToneFields=[
 {key:'exposure',label:'노출',min:-2,max:2,step:0.05,group:'톤'},
 {key:'contrast',label:'대비',min:-100,max:100,step:1},
 {key:'highlights',label:'밝은 영역',min:-100,max:100,step:1},
 {key:'shadows',label:'어두운 영역',min:-100,max:100,step:1},
 {key:'whites',label:'흰색 계열',min:-100,max:100,step:1},
 {key:'blacks',label:'검정 계열',min:-100,max:100,step:1},
 {key:'texture',label:'텍스처',min:-100,max:100,step:1,group:'외관'},
 {key:'clarity',label:'부분 대비',min:-100,max:100,step:1},
 {key:'dehaze',label:'디헤이즈',min:-100,max:100,step:1},
 {key:'vibrance',label:'생동감',min:-100,max:100,step:1},
 {key:'saturation',label:'채도',min:-100,max:100,step:1}
];
function posterTone(b){
 if(!b.adjustments||typeof b.adjustments!=='object'){
  b.adjustments={exposure:Math.log2(Math.max(.01,Number(b.brightness)||100)/100),saturation:(Number(b.saturation??100)-100)};
 }
 for(const v of posterToneFields)if(!Number.isFinite(Number(b.adjustments[v.key])))b.adjustments[v.key]=0;
 return b.adjustments;
}
function addPosterFromUI(){if(!isPosterTab())return;addBlock(posterImageNew('배너 '+(state.blocks.filter(x=>x.type==='posterImage').length+1)))}
function applyPosterPhotos(photos,preferredId=null){
 const remaining=photos.slice(),blanks=state.blocks.filter(b=>b.type==='posterImage'&&!b.src);
 if(preferredId)blanks.sort((a,b)=>(a.id===preferredId?-1:b.id===preferredId?1:0));
 let last=null;
 for(const blank of blanks){
  if(!remaining.length)break;
  const photo=remaining.shift();
  Object.assign(blank,{src:photo.src,filename:photo.filename,name:photo.name,zoom:100,panX:0,panY:0,exportSelected:true});
  last=blank;
 }
 if(remaining.length){insertBlocksAfterSelection(remaining,preferredId||state.selected);last=remaining[remaining.length-1]}
 renumberPosterNames();
 if(last)state.selected=last.id;
 return photos.length;
}
function posterToneHTML(b){const tone=posterTone(b);let group='';return `<section class="poster-tone-panel"><div class="tone-panel-title">사진 색보정 <small>슬라이더 또는 숫자 입력으로 바로 적용</small></div>`+posterToneFields.map(f=>{let hd='';if(f.group&&group!==f.group){group=f.group;hd=`<h4 class="tone-group-label">${group}</h4>`}const n=Number(tone[f.key]||0);const out=f.key==='exposure'?n.toFixed(2):String(Math.round(n));return hd+`<div class="tone-control"><label for="tone-${f.key}">${f.label}</label><div class="tone-inputs"><input id="tone-${f.key}" data-tone="${f.key}" type="range" min="${f.min}" max="${f.max}" step="${f.step}" value="${n}"/><input class="tone-number" data-tone-number="${f.key}" type="number" min="${f.min}" max="${f.max}" step="${f.step}" value="${out}"/></div></div>`}).join('')+`<div class="tone-action"><button type="button" id="posterResetColor" class="quick-btn">색보정 초기화</button></div></section>`}

function isPosterTab(tab=currentTab()){return !!tab&&tab.type==='poster'}
// Image gap uses one value per image, measured in final JPG pixels.
// Global is used unless an image explicitly selects a custom gap.
function imageGapAfter(block){
 if(!block || block.type!=='image')return 0;
 const val=(block.useDefaultImageGap===false)?block.customImageGap:state.imageGap;
 return Math.max(0,Math.min(300,Number(val)||0));
}
// v1.6.14: project folders own groups of work tabs. Only the active group's tabs
// are exposed through state.tabs to retain compatibility with all existing editors.
function df1614ProjectSnapshot(){
 syncCurrentTab();df1614SyncProject();
 return (state.projects||[]).map(project=>({...project,tabs:(project.tabs||[]).map(t=>({...t,blocks:(t.blocks||[]).map(b=>b.type==='notice'?{...b,catalog:[]}:b)}))}));
}
function df1614SyncProject(){
 const project=state.projects?.find(p=>p.id===state.activeProjectId);
 if(!project)return;
 project.tabs=state.tabs;project.activeTabId=state.activeTabId;
 project.productName=state.name;project.productCode=state.code;
}
function df1614EnsureProject(){
 let project=state.projects?.find(p=>p.id===state.activeProjectId);
 if(project)return project;
 project={id:uid(),name:'기본 프로젝트',tabs:state.tabs,activeTabId:state.activeTabId,productName:state.name,productCode:state.code};
 state.projects.push(project);state.activeProjectId=project.id;
 window.df1614RenderProjects?.();return project;
}
function df1614SwitchProject(id){
 const next=state.projects.find(p=>p.id===id);if(!next)return;
 syncCurrentTab();df1614SyncProject();
 state.activeProjectId=next.id;state.tabs=next.tabs||[];
 state.activeTabId=state.tabs.some(t=>t.id===next.activeTabId)?next.activeTabId:(state.tabs[0]?.id||null);
 const tab=currentTab();state.blocks=tab?.blocks||[];state.selected=tab?.selected||null;
 state.selectedBlocks=state.selected?[state.selected]:[];
 state.name=next.productName||next.name||'새 상품';state.code=next.productCode||'';
 $('productName').value=state.name;$('productCode').value=state.code;
 state.tableUI.blockId=null;state.tableFocusBlockId=null;state.deletedHistory=[];
 df95ToggleTabMenu(false);window.df1614RenderProjects?.();
 switchMode('editor');render();
}
function df1614CreateProject(name,{detail=false}={}){
 syncCurrentTab();df1614SyncProject();
 const project={id:uid(),name:String(name||'새 프로젝트').trim().slice(0,60)||'새 프로젝트',tabs:[],activeTabId:null,productName:String(name||'새 상품').trim()||'새 상품',productCode:''};
 state.projects.push(project);state.activeProjectId=project.id;
 state.tabs=project.tabs;state.activeTabId=null;state.blocks=[];state.selected=null;state.selectedBlocks=[];state.deletedHistory=[];
 state.name=project.productName;state.code='';$('productName').value=state.name;$('productCode').value='';
 if(detail){
  const tab={id:uid(),title:'새 상세페이지',type:'detail',blocks:[],selected:null};
  project.tabs.push(tab);state.tabs=project.tabs;state.activeTabId=tab.id;state.blocks=tab.blocks;
 }
 window.df1614RenderProjects?.();switchMode('editor');render();
 return project;
}
function df1614RestoreProjects(payload){
 const projects=Array.isArray(payload.projects)&&payload.projects.length?payload.projects:[{id:uid(),name:payload.projectName||payload.name||'기존 프로젝트',tabs:state.tabs,activeTabId:state.activeTabId,productName:state.name,productCode:state.code}];
 state.projects=projects.map(p=>({...p,id:p.id||uid(),name:String(p.name||'프로젝트'),tabs:Array.isArray(p.tabs)?p.tabs:[]}));
 const target=state.projects.find(p=>p.id===payload.activeProjectId)||state.projects[0];
 state.activeProjectId=target.id;state.tabs=target.tabs;
 state.activeTabId=state.tabs.some(t=>t.id===target.activeTabId)?target.activeTabId:(state.tabs[0]?.id||null);
 const tab=currentTab();state.blocks=tab?.blocks||[];state.selected=tab?.selected||null;
 state.name=target.productName||state.name;state.code=target.productCode||state.code;
 $('productName').value=state.name;$('productCode').value=state.code;
 window.df1614RenderProjects?.();
}
function currentTab(){return state.tabs.find(t=>t.id===state.activeTabId)||null}
function syncCurrentTab(){const t=currentTab();if(!t)return;t.blocks=state.blocks;t.selected=state.selected}
function df95ToggleTabMenu(force){
 const menu=$('df95TabMenu'),trigger=$('df95TabMenuToggle');if(!menu||!trigger)return;
 const open=typeof force==='boolean'?force:menu.classList.contains('hidden');
 menu.classList.toggle('hidden',!open);
 trigger.setAttribute('aria-expanded',String(open));
}
function df95MoveTab(fromId,toId){
 const from=state.tabs.findIndex(t=>t.id===fromId),to=state.tabs.findIndex(t=>t.id===toId);
 if(from<0||to<0||from===to)return;
 syncCurrentTab();const [m]=state.tabs.splice(from,1);state.tabs.splice(to,0,m);
 renderTabs();df95ToggleTabMenu(true);if(state.mode==='final')renderFinal();
}
function renderTabs(){
 const root=$('dynamicTabList'),menuList=$('df95TabMenuItems');if(!root||!menuList)return;
 root.replaceChildren();menuList.replaceChildren();
 const current=state.tabs.find(t=>t.id===state.activeTabId)||state.tabs[0];
 const icon={detail:'▧ ',bannerInfo:'★ ',poster:'▣ ',guide:'☷ ',notice:'▤ ',myshop:'✦ ',cutout:'✂ '};
 if(current){
  const button=document.createElement('button');button.type='button';
  button.className='df95-active-tab'+(state.mode==='editor'?' active':'');
  button.textContent=(icon[current.type]||'▧ ')+current.title;
  button.title='현재 작업: '+current.title+' · 클릭하여 전체 작업 탭 열기';
  button.setAttribute('aria-label','현재 작업 탭 '+current.title+' · 전체 작업 탭 보기');
  button.addEventListener('click',()=>df95ToggleTabMenu());root.append(button);
 }else{
  const label=document.createElement('span');label.className='df95-empty-tab';label.textContent='작업 탭 없음';root.append(label);
 }
 $('df95TabCount').textContent=String(state.tabs.length);
 const fragment=document.createDocumentFragment();
 state.tabs.forEach((tab,i)=>{
  const row=document.createElement('div');row.className='df95-menu-row'+(tab.id===state.activeTabId?' is-active':'');row.dataset.tabId=tab.id;row.draggable=true;
  const grip=document.createElement('span');grip.className='df95-tab-grip';grip.textContent='⠿';grip.title='끌어서 탭 순서 변경';row.append(grip);
  const button=document.createElement('button');button.type='button';button.className='df95-tab-select';
  button.textContent=(icon[tab.type]||'▧ ')+tab.title;button.title=tab.title;
  button.addEventListener('click',()=>{df95ToggleTabMenu(false);activateTab(tab.id)});
  button.addEventListener('dblclick',e=>{e.preventDefault();df95ToggleTabMenu(false);renameTab(tab.id)});
  row.append(button);
  const edit=document.createElement('button');edit.type='button';edit.className='df95-row-edit';edit.textContent='✎';edit.title=tab.title+' 이름 변경';edit.setAttribute('aria-label',tab.title+' 이름 변경');
  edit.addEventListener('click',()=>{df95ToggleTabMenu(false);renameTab(tab.id)});row.append(edit);
  const close=document.createElement('button');close.type='button';close.className='df95-row-close';close.textContent='×';close.title=tab.title+' 탭 삭제';close.setAttribute('aria-label',tab.title+' 탭 삭제');
  close.addEventListener('click',()=>{df95ToggleTabMenu(false);deleteTabById(tab.id)});row.append(close);
  row.addEventListener('dragstart',e=>{if(e.target.closest('button')){e.preventDefault();return}e.dataTransfer.setData('application/x-detailflow-tab',tab.id);e.dataTransfer.effectAllowed='move';row.classList.add('dragging')});
  row.addEventListener('dragend',()=>row.classList.remove('dragging','drag-over'));
  row.addEventListener('dragover',e=>{if(!Array.from(e.dataTransfer?.types||[]).includes('application/x-detailflow-tab'))return;e.preventDefault();row.classList.add('drag-over')});
  row.addEventListener('dragleave',()=>row.classList.remove('drag-over'));
  row.addEventListener('drop',e=>{e.preventDefault();row.classList.remove('drag-over');df95MoveTab(e.dataTransfer.getData('application/x-detailflow-tab'),tab.id)});
  fragment.append(row);
 });
 menuList.append(fragment);
 window.df1614RenderProjects?.();
 $('tabBulk').classList.toggle('active',state.mode==='bulk');$('tabFinal').classList.toggle('active',state.mode==='final');
 if(typeof fitTabModuleToContent==='function')fitTabModuleToContent();
}
function df95InitCompactUI(){
 $('df95TabMenuToggle')?.addEventListener('click',()=>df95ToggleTabMenu());
 $('df95AddTab')?.addEventListener('click',()=>{
  df95ToggleTabMenu(false);
  if(!state.tabs.length){toggleWelcomeChooser(true);return}
  if(state.mode!=='editor'&&state.tabs[0])activateTab(state.tabs[0].id);
  if($('tabTypeChooser')?.classList.contains('hidden'))createTab();
  else{$('newTabTitle')?.focus();expandLeftModule('tabs')}
 });
 document.addEventListener('pointerdown',e=>{if(!e.target.closest?.('.df95-tabs'))df95ToggleTabMenu(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')df95ToggleTabMenu(false)});
 const help=$('df95PreviewHelp'),toolbar=document.querySelector('.df95-toolbar-title');
 help?.addEventListener('click',()=>{const visible=toolbar.classList.toggle('df95-help-open');help.setAttribute('aria-expanded',String(visible))});
 document.addEventListener('pointerdown',e=>{if(!e.target.closest?.('.df95-toolbar-title')){toolbar?.classList.remove('df95-help-open');help?.setAttribute('aria-expanded','false')}});
}

function activateTab(id){if(!state.tabs.some(t=>t.id===id))return;syncCurrentTab();state.lastEditedTabId=id;const t=state.tabs.find(t=>t.id===id);state.activeTabId=id;state.blocks=t.blocks;state.selected=t.selected||null;state.selectedBlocks=state.selected?[state.selected]:[];state.tableUI.blockId=null;state.tableFocusBlockId=null;setLeftCollapsed(false);state.propertyPaneApi?.restoreNormal();switchMode('editor');render();setStatus(`현재 탭: ${t.title} · 다른 탭과 독립적으로 편집됩니다.`)}
function goToFirstWorkTab(){const first=state.tabs[0];if(first){activateTab(first.id)}else{switchMode('editor');updateWelcomeScreen();render()}}
const tabTypes={detail:{title:'새 상세페이지',hint:'기존 상세 이미지, 자유형 규격표, 추가 사진으로 구성합니다.'},bannerInfo:{title:'샵 이벤트 정보',hint:'배송 · 혜택 · 이벤트 정보용 안내 배너를 편집합니다.'},poster:{title:'썸네일',hint:'정사각형 1000×1000 썸네일을 독립적으로 제작합니다.'},guide:{title:'가이드 페이지',hint:'구매·배송·사용 안내 등을 자유롭게 작성합니다.'},notice:{title:'상품정보고시',hint:'구성 과자 엑셀과 회사 DB 엑셀을 함께 불러와 선물세트 상품정보고시를 생성합니다.'},myshop:{title:'MY샵 꾸미기',hint:'셀러용 스토어 가이드 · G형 상자 진열 예시 · 사진/표 링크 · HTML/JPG 내보내기'}};
let newTabCategory='detail';
function chooseTabCategory(type,resetTitle=true){
 if(!tabTypes[type])return;newTabCategory=type;
 document.querySelectorAll('[data-tab-type],[data-welcome-type]').forEach(x=>{const on=(x.dataset.tabType||x.dataset.welcomeType)===type;x.classList.toggle('selected',on);x.setAttribute('aria-pressed',String(on))});
 $('tabTypeHint').textContent=tabTypes[type].hint;
 $('welcomeTabHint').textContent=tabTypes[type].hint;
 if(resetTitle){$('newTabTitle').value=tabTypes[type].title;$('welcomeTabTitle').value=tabTypes[type].title}
}
function updateWelcomeScreen(){
 const empty=state.tabs.length===0;
 $('editorView').classList.toggle('is-welcome',empty);
 if(!empty){$('welcomeChooser').classList.add('hidden');$('btnWelcomeCreate').classList.remove('hidden')}
}
function toggleWelcomeChooser(show){
 $('welcomeChooser').classList.toggle('hidden',!show);
 $('btnWelcomeCreate').classList.toggle('hidden',show);
 if(show){chooseTabCategory('detail');$('welcomeTabTitle').focus()}
}

// v1.6.5.45: the tab creation area follows its contents unless the user actively resizes it.
function fitTabModuleToContent(){
 const body=document.querySelector('[data-module-body="tabs"]');
 const module=document.querySelector('[data-left-module="tabs"]');
 if(!body||!module||module.classList.contains('tabs-user-resizing'))return;
 body.style.height='auto';body.style.maxHeight='none';body.style.minHeight='0';
 module.classList.remove('tabs-nearly-closed');
 try{localStorage.removeItem('detailflow.moduleHeight.tabs')}catch{}
}
function createTab(){
 const chooser=$('tabTypeChooser'),opening=chooser.classList.contains('hidden');
 chooser.classList.toggle('hidden',!opening);
 if(opening){chooseTabCategory('detail');expandLeftModule('tabs');$('btnCreateTab').setAttribute('aria-expanded','true');$('newTabTitle').focus();}
 else{$('btnCreateTab').setAttribute('aria-expanded','false')}
 fitTabModuleToContent();
}
function closeTabChooser(){
 $('tabTypeChooser').classList.add('hidden');$('btnCreateTab').setAttribute('aria-expanded','false');
 fitTabModuleToContent();
}
function confirmCreateTab(){
 df1614EnsureProject();
 const type=newTabCategory,title=((state.tabs.length?$('newTabTitle'):$('welcomeTabTitle')).value.trim()||tabTypes[type].title).slice(0,24);
 syncCurrentTab();let blocks=[];
 if(type==='bannerInfo')blocks=[bannerNew('benefits'),bannerNew('shipping')];
 else if(type==='poster')blocks=[posterImageNew('배너 1')];
 else if(type==='notice')blocks=[noticeNew()];
 else if(type==='guide')blocks=[{id:uid(),type:'text',name:'가이드 안내',content:'SHOP GUIDE\n구매 · 배송 · 사용 안내를 입력해 주세요.',fontSize:29,padding:65,align:'center',fontFamily:'default'}];
 const t={id:uid(),title,type,blocks,selected:null};if(type==='poster')t.posterBaseName='';state.tabs.push(t);
 closeTabChooser();toggleWelcomeChooser(false);activateTab(t.id);toast(`“${title}” (${type==='detail'?'상세페이지':type==='bannerInfo'?'샵 이벤트 정보':type==='poster'?'썸네일':type==='notice'?'상품정보고시':'가이드 페이지'}) 탭이 생성되었습니다.`,'success');
}

function renameTab(id){const t=state.tabs.find(x=>x.id===id);if(!t)return;const n=prompt('탭 이름 변경',t.title);if(n?.trim()){t.title=n.trim().slice(0,24);renderTabs();if(state.mode==='final')renderFinal()}}
function deleteTabById(id){
 const tab=state.tabs.find(t=>t.id===id);if(!tab)return;
 if(!confirm(`“${tab.title}” 탭과 블록 ${tab.blocks.length}개를 삭제할까요?\n먼저 프로젝트를 저장해 두면 필요할 때 다시 열 수 있습니다.`))return;
 syncCurrentTab();state.tabs=state.tabs.filter(t=>t.id!==id);state.omittedTabs.delete(id);tab.blocks.forEach(b=>state.omittedBlocks.delete(b.id));state.deletedHistory=state.deletedHistory.filter(e=>e.tabId!==id);
 if(state.activeTabId===id){const target=state.tabs[0]||null;state.activeTabId=target?.id||null;state.blocks=target?.blocks||[];state.selected=target?.selected||null;state.tableFocusBlockId=null;setLeftCollapsed(false);state.propertyPaneApi?.restoreNormal()}
 if(!state.tabs.length){switchMode('editor');render()}else if(state.mode==='final'){renderTabs();renderFinal()}else if(state.mode==='bulk'){renderTabs()}else render();toast(`“${tab.title}” 탭을 삭제했습니다.`,'success');
}
function deleteCurrentTab(){deleteTabById(state.activeTabId)}
function createTemplateShowcaseTab(){
 syncCurrentTab();const title='이벤트 · 샵 안내';const t={id:uid(),title,type:'bannerInfo',blocks:[bannerNew('benefits'),bannerNew('shipping')],selected:null};state.tabs.push(t);activateTab(t.id);toast('혜택·배송 안내 예시를 새 탭에 추가했습니다. 각각 클릭하여 문구를 수정하세요.','success');
}
function setLeftCollapsed(on){state.leftCollapsed=!!on;const area=$('editorView');area.classList.toggle('left-collapsed',state.leftCollapsed);const btn=$('toggleLeftPane');btn.textContent=on?'›':'‹';btn.title=on?'콘텐츠 블록 펼치기':'콘텐츠 블록 접기';btn.setAttribute('aria-label',btn.title)}
function applyTableFocusLayout(){
 // Tables and photo + specification layouts share the same wide-preview editor.
 // The right pane remains resizable by the existing vertical divider.
 const block=activeBlock();
 const isTable=block&&['table','gallery'].includes(block.type);
 if(isTable){
  // Preserve manual divider adjustments while working in the same block.
  if(state.tableFocusBlockId===block.id)return;
  state.tableFocusBlockId=block.id;
  setLeftCollapsed(true);
  const area=$('editorView');
  const available=area.getBoundingClientRect().width-9;
  // Match the supplied reference: roughly 75% preview, 25% properties.
  // Keep a usable minimum properties width on smaller desktop screens.
  const propsWidth=Math.max(350,Math.min(520,Math.round(available*.25)));
  if(state.propertyPaneApi)state.propertyPaneApi.apply(propsWidth);
 }else if(state.tableFocusBlockId!==null){
  state.tableFocusBlockId=null;
  setLeftCollapsed(false);
  // The focus width never overwrites the user's normal three-pane layout.
  state.propertyPaneApi?.restoreNormal();
 }
}

function toast(message,type='info'){const el=document.createElement('div');el.className='toast '+type;el.textContent=message;$('toastStack').append(el);setTimeout(()=>el.remove(),4600);}
function setStatus(s){$('statusText').textContent=s;}
function busy(title,detail='처리 중입니다…'){const overlay=document.createElement('div');overlay.className='loading-scrim';overlay.id='busyOverlay';overlay.innerHTML=`<div class="loading-card"><div class="spinner"></div><strong id="busyTitle">${esc(title)}</strong><p id="busyDetail">${esc(detail)}</p></div>`;document.body.append(overlay);return {update(t){if($('busyDetail'))$('busyDetail').textContent=t},close(){overlay.remove()}};}
function downloadBlob(blob,filename){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);}
function safeFilename(name){return String(name||'상품').replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,80).trim()||'상품';}
const tableNew=()=>({id:uid(),type:'table',name:'제품 규격표',columns:['규격','가로(cm)','세로(cm)','높이(cm)'],rows:[['소형','40','30','25'],['중형','60','40','35']],style:'minimal',fontSize:24,pad:15,footnote:'',tableWidth:0,columnWidths:[150,150,150,150],headerEdgeWidth:2.8,bottomEdgeWidth:3});
// 새 블록은 현재 선택한 블록 바로 아래에 삽입합니다.
// 선택된 블록이 없을 때만 목록의 맨 아래에 추가합니다.
// 여러 이미지/블록을 동시에 추가하면 선택한 파일 순서를 유지합니다.
function insertBlocksAfterSelection(blocks, selectedId=state.selected){
 const added=(Array.isArray(blocks)?blocks:[blocks]).filter(Boolean);
 if(!added.length)return [];
 const index=state.blocks.findIndex(b=>b.id===selectedId);
 state.blocks.splice(index<0?state.blocks.length:index+1,0,...added);
 return added;
}
function addBlock(b){insertBlocksAfterSelection(b);if(isPosterTab()&&b.type==='posterImage')renumberPosterNames();state.selected=b.id;render();if(['table','gallery'].includes(b.type))applyTableFocusLayout();toast('새 블록을 추가했습니다.','success');}
function blockIcon(type){return type==='shape'?'⬡':type==='table'?'▦':type==='gallery'?'▣':type==='banner'?'★':type==='posterImage'?'◩':type==='text'?'≡':type==='spacer'?'↕':type==='notice'?'▤':'▧';}
function blockType(type){return type==='shape'?'도형':type==='table'?'규격표':type==='gallery'?'사진+규격표':type==='banner'?'혜택 배너':type==='posterImage'?'정사각 배너':type==='text'?'텍스트':type==='spacer'?'여백 블록':type==='notice'?'상품정보고시':'이미지';}

function activeBlock(){return state.blocks.find(b=>b.id===state.selected)||null;}
function syncSelectedBlocks(){
 let ids=[...new Set((Array.isArray(state.selectedBlocks)?state.selectedBlocks:[]).filter(Boolean))].filter(id=>state.blocks.some(b=>b.id===id));
 if(state.selected&&!ids.includes(state.selected))ids=[state.selected].filter(id=>state.blocks.some(b=>b.id===id));
 state.selectedBlocks=ids;
 if(state.selected&&!ids.includes(state.selected))state.selected=ids[0]||null;
 if(!state.selected&&ids.length)state.selected=ids[ids.length-1];
 return state.selectedBlocks;
}
function selectedBlocksInCurrentTab(){
 const ids=syncSelectedBlocks();
 return ids.map(id=>state.blocks.find(b=>b.id===id)).filter(Boolean);
}
function isBlockSelected(id){return syncSelectedBlocks().includes(id)}
function clearMultiSelection(keepPrimary=true){
 const primary=keepPrimary?state.selected:null;
 state.selectedBlocks=primary?[primary]:[];
 if(!keepPrimary)state.selected=null;
}
let dfCommonFloatingDocked=false,dfCommonFloatingMoved=false,dfCommonFloatingX=null,dfCommonFloatingY=null;
function dfCommonBlocks(){return selectedBlocksInCurrentTab()}
function dfCommonPanelHTML(blocks,prefix='multi'){
 const ids=blocks.map(b=>b.id),imgs=blocks.filter(b=>b.type==='image'),texts=blocks.filter(b=>b.type==='text'),spacers=blocks.filter(b=>b.type==='spacer');
 const same=(arr,fn)=>{if(!arr.length)return '';const vals=arr.map(fn);return vals.every(v=>String(v)===String(vals[0]))?vals[0]:''};
 const f=(key)=>`${prefix}_${key}`;
 let content=`<div class="df-common-summary">${blocks.length}개 블록 선택 · Ctrl/⌘ + 클릭 또는 블록 왼쪽 + 버튼으로 추가 선택</div>`;
 if(imgs.length){
  const gapDefault=imgs.every(b=>b.useDefaultImageGap!==false);
  content+=`<section class="df-common-group"><strong>▧ 사진 블록 ${imgs.length}개</strong><div class="df-common-grid"><label>가로폭(px)<input id="${f('width')}" type="number" min="180" max="${state.width}" value="${same(imgs,b=>Number(b.frameWidth)||state.width)}" placeholder="서로 다름"></label><label>세로높이(px)<input id="${f('height')}" type="number" min="80" max="4000" value="${same(imgs,b=>b.frameHeight==null?'':b.frameHeight)}" placeholder="원본 비율 / 서로 다름"></label></div><button type="button" id="${f('natural')}" class="df-common-link">원본 비율 높이로 되돌리기</button><label>프레임 정렬<select id="${f('align')}"><option value="" ${same(imgs,b=>b.frameAlign||'center')===''?'selected':''}>혼합됨 (선택해 변경)</option>${[['left','왼쪽'],['center','가운데'],['right','오른쪽']].map(([v,l])=>`<option value="${v}" ${same(imgs,b=>b.frameAlign||'center')===v?'selected':''}>${l}</option>`).join('')}</select></label><label class="df-common-check"><input id="${f('defaultGap')}" type="checkbox" ${gapDefault?'checked':''}> 기본 이미지 아래 간격 사용 (${state.imageGap}px)</label><label>개별 이미지 아래 간격 (px)<input id="${f('gap')}" type="number" min="0" max="300" value="${same(imgs,b=>b.useDefaultImageGap===false?b.customImageGap??0:state.imageGap)}"></label><small>기본 간격 체크를 끄면 모든 선택 사진의 아래 간격은 즉시 0px로 설정됩니다.</small></section>`;
 }
 if(texts.length){
  content+=`<section class="df-common-group"><strong>✎ 텍스트 블록 ${texts.length}개</strong><div class="df-common-grid"><label>글자 크기(px)<input id="${f('font')}" type="number" min="8" max="160" value="${same(texts,b=>b.fontSize||28)}" placeholder="서로 다름"></label><label>행간<input id="${f('line')}" type="number" min="0.8" max="3" step="0.05" value="${same(texts,b=>b.lineHeight||1.65)}" placeholder="서로 다름"></label><label>자간(px)<input id="${f('spacing')}" type="number" min="-5" max="20" step="0.1" value="${same(texts,b=>b.letterSpacing||0)}" placeholder="서로 다름"></label><label>정렬<select id="${f('textAlign')}"><option value="" ${same(texts,b=>b.align||'center')===''?'selected':''}>변경 안 함</option>${[['left','왼쪽'],['center','가운데'],['right','오른쪽'],['justify','양쪽 맞춤']].map(([v,l])=>`<option value="${v}" ${same(texts,b=>b.align||'center')===v?'selected':''}>${l}</option>`).join('')}</select></label></div><label>글자색<input id="${f('color')}" type="color" value="${/^#[0-9a-f]{6}$/i.test(same(texts,b=>b.textColor||'#283c4e'))?same(texts,b=>b.textColor||'#283c4e'):'#283c4e'}"></label><small>텍스트 블록 전체에 적용합니다. 일부 글자에 지정한 개별 서식은 유지될 수 있습니다.</small></section>`;
 }
 if(spacers.length){
  content+=`<section class="df-common-group"><strong>↕ 여백 블록 ${spacers.length}개</strong><div class="df-common-grid"><label>여백 높이(px)<input id="${f('spacerHeight')}" type="number" min="1" max="3000" value="${same(spacers,b=>b.height||36)}"></label><label>배경색<input id="${f('spacerBg')}" type="color" value="${same(spacers,b=>b.background||'#ffffff')||'#ffffff'}"></label></div></section>`;
 }
 return content;
}
function dfBindCommonPanel(root,blocks,prefix){
 const imgs=blocks.filter(b=>b.type==='image'),texts=blocks.filter(b=>b.type==='text'),spacers=blocks.filter(b=>b.type==='spacer');
 const el=(key)=>root.querySelector(`[id="${prefix}_${key}"]`);
 const update=(target,field,convert,event='change')=>{const input=el(field);if(!input)return;input.addEventListener(event,e=>{const v=convert(e.target.value);if(v===null)return;target.forEach(b=>{if(field==='width')b.frameWidth=v;else if(field==='height')b.frameHeight=v;else if(field==='align')b.frameAlign=v;else if(field==='gap'){b.useDefaultImageGap=false;b.customImageGap=v;}else if(field==='font')b.fontSize=v;else if(field==='line')b.lineHeight=v;else if(field==='spacing')b.letterSpacing=v;else if(field==='textAlign')b.align=v;else if(field==='color')b.textColor=v;else if(field==='spacerHeight')b.height=v;else if(field==='spacerBg')b.background=v;if(b.type==='text'&&b.directAutoFit!==false)directFitText(b)});schedulePreview();dfSyncCommonValues(root,blocks,prefix,field)})};
 const numeric=(min,max)=>(v)=>v===''?null:Math.max(min,Math.min(max,Number(v)||0));
 update(imgs,'width',numeric(180,state.width));update(imgs,'height',numeric(80,4000));update(imgs,'align',v=>v||null);update(imgs,'gap',numeric(0,300));
 const defaultGap=el('defaultGap');if(defaultGap)defaultGap.addEventListener('change',e=>{imgs.forEach(b=>{b.useDefaultImageGap=e.target.checked;if(!e.target.checked)b.customImageGap=0});if(!e.target.checked&&el('gap'))el('gap').value='0';const other=document.querySelector(`[id="${prefix==='multi'?'float':'multi'}_defaultGap"]`);if(other)other.checked=e.target.checked;const otherGap=document.querySelector(`[id="${prefix==='multi'?'float':'multi'}_gap"]`);if(otherGap&&!e.target.checked)otherGap.value='0';schedulePreview()});
 const nat=el('natural');if(nat)nat.onclick=()=>{imgs.forEach(b=>b.frameHeight=null);if(el('height'))el('height').value='';const other=document.querySelector(`[id="${prefix==='multi'?'float':'multi'}_height"]`);if(other)other.value='';schedulePreview()};
 update(texts,'font',numeric(8,160));update(texts,'line',numeric(.8,3));update(texts,'spacing',numeric(-5,20));update(texts,'textAlign',v=>v||null);update(texts,'color',v=>v);update(spacers,'spacerHeight',numeric(1,3000));update(spacers,'spacerBg',v=>v);
}
function dfSyncCommonValues(root,blocks,prefix,changed){
 // Keep the side panel and floating panel synchronized without stealing focus.
 const other=root.id==='propertyPanel'?document.getElementById('dfCommonFloatBody'):document.getElementById('propertyPanel');
 if(!other)return;
 const a=root.querySelector(`[id="${prefix}_${changed}"]`),b=other.querySelector(`[id="${root.id==='propertyPanel'?'float':'multi'}_${changed}"]`);
 if(a&&b&&document.activeElement!==b){b.value=a.value;if(a.type==='checkbox')b.checked=a.checked}
}
function dfCommonElements(){let popup=document.getElementById('dfCommonFloat'),dock=document.getElementById('dfCommonDock');if(popup)return {popup,dock};
 popup=document.createElement('div');popup.id='dfCommonFloat';popup.className='df-common-float hidden';popup.innerHTML='<header class="df-common-float-head"><span class="df-common-grip">⠿</span><strong>공통 편집</strong><span class="df-common-float-count"></span><button type="button" id="dfCommonClose" title="접고 속성 경계에 붙이기" aria-label="공통 편집 접기">×</button></header><div id="dfCommonFloatBody" class="df-common-float-body"></div>';
 dock=document.createElement('button');dock.id='dfCommonDock';dock.type='button';dock.className='df-common-dock hidden';dock.title='공통 편집 다시 열기';dock.textContent='▦';document.body.append(popup,dock);
 const positionDock=()=>{const r=document.getElementById('propertyResizeHandle')?.getBoundingClientRect();dock.style.left=Math.max(25,Math.min(window.innerWidth-52,(r?r.left:window.innerWidth-370)-18))+'px';dock.style.top='210px'};
 dock.addEventListener('click',()=>{dfCommonFloatingDocked=false;dfUpdateCommonFloating()});
 popup.querySelector('#dfCommonClose').addEventListener('click',()=>{dfCommonFloatingDocked=true;dfUpdateCommonFloating()});
 let drag=null;const head=popup.querySelector('.df-common-float-head');head.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:popup.offsetLeft,top:popup.offsetTop};head.setPointerCapture(e.pointerId);head.classList.add('dragging');e.preventDefault()});head.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;dfCommonFloatingMoved=true;dfCommonFloatingX=Math.max(8,Math.min(window.innerWidth-310,drag.left+e.clientX-drag.x));dfCommonFloatingY=Math.max(8,Math.min(window.innerHeight-90,drag.top+e.clientY-drag.y));popup.style.left=dfCommonFloatingX+'px';popup.style.top=dfCommonFloatingY+'px'});const stop=e=>{if(!drag)return;try{head.releasePointerCapture(drag.id)}catch{}drag=null;head.classList.remove('dragging')};head.addEventListener('pointerup',stop);head.addEventListener('pointercancel',stop);window.addEventListener('resize',()=>{positionDock();if(!dfCommonFloatingMoved&&popup&&!popup.classList.contains('hidden'))dfPositionCommonFloat(popup)});
 positionDock();return {popup,dock};
}
function dfPositionCommonFloat(popup){if(dfCommonFloatingMoved&&dfCommonFloatingX!==null){popup.style.left=dfCommonFloatingX+'px';popup.style.top=dfCommonFloatingY+'px';return}const right=document.getElementById('propertyResizeHandle')?.getBoundingClientRect();popup.style.left=Math.max(12,(right?right.left:window.innerWidth-370)-318)+'px';popup.style.top='150px'}
function dfUpdateCommonFloating(){const {popup,dock}=dfCommonElements();const blocks=dfCommonBlocks();const active=state.mode==='editor'&&currentTab()?.type!=='myshop'&&blocks.length>1;
 if(!active){popup.classList.add('hidden');dock.classList.add('hidden');return}
 if(dfCommonFloatingDocked){popup.classList.add('hidden');dock.classList.remove('hidden');const r=document.getElementById('propertyResizeHandle')?.getBoundingClientRect();dock.style.left=Math.max(25,Math.min(window.innerWidth-52,(r?r.left:window.innerWidth-370)-18))+'px';return}
 popup.classList.remove('hidden');dock.classList.add('hidden');popup.querySelector('.df-common-float-count').textContent=`${blocks.length}개`;
 const body=popup.querySelector('#dfCommonFloatBody');body.innerHTML=dfCommonPanelHTML(blocks,'float');dfBindCommonPanel(body,blocks,'float');dfPositionCommonFloat(popup);
}
function renderCommonSelectionProps(){
 const el=$('propertyPanel'),blocks=dfCommonBlocks();
 if(blocks.length<=1){dfUpdateCommonFloating();return false}
 el.innerHTML=`<div class="property-head"><strong>▦ 공통 속성 편집</strong><span class="chip">${blocks.length}개 선택</span></div><div class="measure-multi-actions"><button type="button" id="multiKeepPrimary">하나만 선택</button><button type="button" id="multiClearAll">선택 해제</button></div><p class="small-help">미리보기 가장자리의 + 버튼 또는 Ctrl/⌘+클릭으로 블록을 추가 선택하세요. 별도 공통 편집창은 X로 접고 다시 열 수 있습니다.</p>${dfCommonPanelHTML(blocks,'multi')}`;
 dfBindCommonPanel(el,blocks,'multi');
 el.querySelector('#multiKeepPrimary').onclick=()=>{clearMultiSelection(true);renderList();renderProps();schedulePreview()};
 el.querySelector('#multiClearAll').onclick=()=>{clearMultiSelection(false);renderList();renderProps();schedulePreview()};
 dfUpdateCommonFloating();return true;
}
function switchMode(mode){document.body.dataset.df166Mode=mode;if(mode==='final'&&state.mode==='editor'&&state.activeTabId)state.lastEditedTabId=state.activeTabId;state.mode=mode;if(typeof dfUpdateCommonFloating==='function')dfUpdateCommonFloating();updateWelcomeScreen();document.body.classList.toggle('editor-mode',mode==='editor');$('editorView').classList.toggle('hidden',mode!=='editor');$('bulkView').classList.toggle('hidden',mode!=='bulk');$('finalView').classList.toggle('hidden',mode!=='final');$('btnExport').textContent=mode==='bulk'?'⇩ ZIP 일괄 저장':mode==='final'?'⇩ 통합 JPG 저장':isPosterTab()?'⇩ 선택 배너 JPG 저장':'⇩ 현재 탭 JPG 저장';renderTabs();if(mode==='bulk')renderBulk();if(mode==='final')renderFinal();syncEditorHeight();}

function setName(){state.code=$('productCode').value.trim();state.name=$('productName').value.trim()||'새 상품';$('crumbName').textContent=state.code?`${state.code} · ${state.name}`:state.name;}
function updateEditorContextUI(){
 const tab=currentTab();
 const posterMode=isPosterTab(tab);
 const noticeMode=tab?.type==='notice';
 $('editorView').classList.toggle('poster-editor-mode',posterMode);
 const titleEl=document.querySelector('.center-toolbar h2');
 const descEl=document.querySelector('.center-toolbar p');
 const addBannerBtn=$('addBanner');
 const addImageBtn=$('addImage');
 const templateModule=document.querySelector('[data-left-module="templates"]');
 if(titleEl)titleEl.textContent=noticeMode?'상품정보고시 생성 · 미리보기':posterMode?'배너 미리보기':'상세페이지 미리보기';
 if(descEl)descEl.textContent=noticeMode?'구성 과자 엑셀과 회사 상품 DB를 매칭하고, 원하는 선물세트의 정보고시 JPG를 생성합니다.':posterMode?'모든 배너를 한눈에 보고, 사진 구도·색감을 직접 수정하세요. 체크한 배너만 1000×1000 JPG로 저장합니다.':'사진 끌어놓기 · 텍스트 상자 드래그/크기 조절 · 글자 더블클릭 편집';
 $('previewScroll')?.classList.toggle('df95-empty-preview',!(state.blocks||[]).length);
 const dropHelp=$('dropHelp');if(dropHelp)dropHelp.textContent=posterMode?'↕ 사진을 끌어놓으면 새 배너로 추가 · 클릭하여 이동 및 모서리 크기 조절':'↕ 사진 놓기 · 블록 순서 바꾸기 · 클릭 후 Delete로 삭제';
 if(addBannerBtn)addBannerBtn.innerHTML=posterMode?'<span>▣</span>배너 추가':'<span>★</span>이벤트 배너';
 if(addImageBtn)addImageBtn.innerHTML=posterMode?'<span>▧</span>사진 불러오기':'<span>▧</span>이미지 추가';
 ['addTable','addText','addGallery','addSpacer','addShape','importExcel'].forEach(id=>{const el=$(id);if(el)el.style.display=(posterMode||noticeMode)?'none':''});
 ['addImage','addBanner'].forEach(id=>{const el=$(id);if(el&&noticeMode)el.style.display='none';else if(el)el.style.display=''});
 if(templateModule)templateModule.style.display=(tab&&tab.type==='bannerInfo')?'':'none';
}
function render(){syncCurrentTab();if(state.gallerySelectedItem?.blockId!==state.selected){state.gallerySelectedItem={blockId:null,itemId:null};document.querySelectorAll('.gallery-hitbox.selected').forEach(el=>el.classList.remove('selected'));document.querySelectorAll('.gallery-item-selected').forEach(el=>el.classList.remove('gallery-item-selected'))}if(isPosterTab())renumberPosterNames();if(currentTab()?.type==='notice'&&!state.selected)state.selected=state.blocks.find(b=>b.type==='notice')?.id||null;updateWelcomeScreen();renderTabs();updateEditorContextUI();setName();state.refreshEditorFit?.();$('blockCount').textContent=String(state.blocks.length);$('widthDisplay').textContent=isPosterTab()?'1000×1000px':state.width+'px';if($('rulerEnd'))$('rulerEnd').textContent=isPosterTab()?'1000px':state.width+'px';if($('rulerMid'))$('rulerMid').textContent=isPosterTab()?'500px':Math.floor(state.width/2)+'px';if($('btnExport'))$('btnExport').textContent=state.mode==='bulk'?'⇩ ZIP 일괄 저장':state.mode==='final'?'⇩ 통합 JPG 저장':isPosterTab()?'⇩ 선택 배너 JPG 저장':'⇩ 현재 탭 JPG 저장';renderList();renderProps();applyTableFocusLayout();schedulePreview();renderRulers();renderGuides();}
function deleteBlock(id,options={}){
 const index=state.blocks.findIndex(b=>b.id===id);
 if(index<0)return false;
 const b=state.blocks[index];
 if(options.confirmDelete!==false&&!confirm(`“${b.name}” 블록을 삭제하시겠습니까?`))return false;
 state.deletedHistory.push({block:clone(b),index,tabId:state.activeTabId});
 if(state.deletedHistory.length>30)state.deletedHistory.shift();
 state.blocks.splice(index,1);
 // After deletion, do not leave a different block selected: a second Delete must not erase it by accident.
 state.selected=null;state.selectedBlocks=[];
 render();
 toast(`“${b.name}” 삭제됨 · Ctrl+Z (Mac: ⌘+Z)로 복원할 수 있습니다.`, 'success');
 return true;
}
function undoLastDeletion(){
 for(let i=state.deletedHistory.length-1;i>=0;i--){
  const entry=state.deletedHistory[i];if(entry.tabId&&entry.tabId!==state.activeTabId)continue;
  state.deletedHistory.splice(i,1);if(state.blocks.some(b=>b.id===entry.block.id))continue;
  state.blocks.splice(Math.min(entry.index,state.blocks.length),0,entry.block);state.selected=entry.block.id;state.selectedBlocks=[entry.block.id];render();toast(`“${entry.block.name}” 블록을 복원했습니다.`,'success');return true;
 }
 return false;
}

function moveBlock(id,toId){if(!id||!toId||id===toId)return;const from=state.blocks.findIndex(b=>b.id===id),to=state.blocks.findIndex(b=>b.id===toId);if(from<0||to<0)return;const [item]=state.blocks.splice(from,1);state.blocks.splice(to,0,item);render();}
function dragify(el,id){el.draggable=true;el.addEventListener('dragstart',e=>{e.dataTransfer.setData('application/x-detailflow-block',id);e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move';el.classList.add('dragging')});el.addEventListener('dragend',()=>{document.querySelectorAll('.drag-target,.dragging').forEach(e=>e.classList.remove('drag-target','dragging'))});el.addEventListener('dragover',e=>{e.preventDefault();e.dataTransfer.dropEffect='move';el.classList.add('drag-target')});el.addEventListener('dragleave',()=>el.classList.remove('drag-target'));el.addEventListener('drop',e=>{e.preventDefault();el.classList.remove('drag-target');moveBlock(e.dataTransfer.getData('text/plain'),id)})}
function moveBlockToIndex(id,insertIndex){
 const from=state.blocks.findIndex(x=>x.id===id);
 if(from<0)return;
 const [b]=state.blocks.splice(from,1);
 if(from<insertIndex)insertIndex--;
 state.blocks.splice(Math.max(0,Math.min(insertIndex,state.blocks.length)),0,b);
 state.selected=id;
 render();
}

// Internal block clipboard: works in file:// browsers without asking for OS clipboard permission.
function copySelectedBlock(){
 const b=activeBlock();if(!b)return false;
 state.copiedBlock=clone(b);
 toast(`“${b.name}” 블록 복사됨 · Ctrl+V / ⌘+V로 붙여넣기`,'success');return true;
}
function pasteCopiedBlock(){
 if(!state.copiedBlock)return false;
 const copied=clone(state.copiedBlock);
 copied.id=uid();copied.name=(copied.name||blockType(copied.type))+' 복사';
 copied.hidden=false;
 // Preserve product data and images, but regenerate identifiers belonging to copied gallery items.
 if(copied.type==='gallery'&&Array.isArray(copied.items))copied.items.forEach(item=>item.id=uid());
 if(copied.type==='gallery'&&Array.isArray(copied.displayFields))copied.displayFields.forEach(f=>{if(f.id?.startsWith('custom_')){const old=f.id, fresh='custom_'+uid();f.id=fresh;copied.items?.forEach(item=>{if(item.values&&Object.prototype.hasOwnProperty.call(item.values,old)){item.values[fresh]=item.values[old];delete item.values[old]}})}});
 const at=state.blocks.findIndex(b=>b.id===state.selected);
 state.blocks.splice(at<0?state.blocks.length:at+1,0,copied);
 state.selected=copied.id;
 render();toast(`“${copied.name}”을 선택한 블록 다음에 붙여넣었습니다.`,'success');return true;
}
function startSpacerGrip(handle,block,wrapper,canvas){
 const side=handle.dataset.side;
 handle.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  e.preventDefault();e.stopPropagation();selectBlock(block.id);
  const initial=Math.max(1,Math.min(3000,+block.height||36)),startY=e.clientY;
  const previewPx=wrapper.getBoundingClientRect().width/Math.max(1,state.width);
  wrapper.draggable=false;document.body.classList.add('spacer-resizing');handle.setPointerCapture(e.pointerId);
  const move=ev=>{
   const delta=(ev.clientY-startY)/Math.max(.01,previewPx);
   const next=Math.max(1,Math.min(3000,Math.round(initial+(side==='bottom'?delta:-delta))));
   block.height=next;
   canvas.style.height=(next*previewPx)+'px';
   wrapper.querySelector('.spacer-height-label').textContent=`여백 ${next}px`;
   const prop=$('propSpacerHeight');if(prop)prop.value=next;
  };
  const finish=()=>{
   handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',finish);handle.removeEventListener('pointercancel',finish);
   document.body.classList.remove('spacer-resizing');wrapper.draggable=true;schedulePreview();
  };
  handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);
 });
}
function snapAlongGuides(axis,start,size,limit){
 const guides=tabGuides().filter(g=>g.axis===axis);
 let pos=Math.max(0,Math.min(limit-size,start)),snapped=false,line=null;
 const mids=[pos,pos+size/2,pos+size],threshold=12;
 for(const g of guides){
  for(const [i,target] of mids.entries()){
   if(Math.abs(target-g.pos)<=threshold){
    pos=Math.round(g.pos-(i===0?0:i===1?size/2:size));
    pos=Math.max(0,Math.min(limit-size,pos));
    snapped=true;line=g.pos;break;
   }
  }
  if(snapped)break;
 }
 return {pos,snapped,line};
}
function syncSnapGuide(lineEl,axis,pos,scale,width,height){
 if(!lineEl)return;
 if(pos===null||pos===undefined){lineEl.classList.remove('visible');return}
 lineEl.classList.add('visible');
 if(axis==='x'){lineEl.style.left=(pos*scale)+'px';lineEl.style.top='0px';lineEl.style.bottom='0px';lineEl.style.width='1px';}
 else{lineEl.style.top=(pos*scale)+'px';lineEl.style.left='0px';lineEl.style.right='0px';lineEl.style.height='1px';}
}


// Rich text markup for *text blocks*. Only spans, line breaks, and plain text survive.
function safeRichMarkup(html,fallback=''){
 if(!html)return String(fallback||'').split('\n').map(esc).join('<br>');
 const template=document.createElement('template');template.innerHTML=String(html);
 function clean(n){
  if(n.nodeType===Node.TEXT_NODE)return document.createTextNode(n.nodeValue);
  if(n.nodeType!==Node.ELEMENT_NODE)return document.createDocumentFragment();
  const tag=n.tagName.toLowerCase();
  if(['script','style','iframe','img','svg','object'].includes(tag))return document.createDocumentFragment();
  if(tag==='br')return document.createElement('br');
  const el=document.createElement(tag==='span'?'span':tag==='div'||tag==='p'?'div':'span');
  if(tag==='span'||tag==='font'){
   const st=n.style,allowed={};
   if(st?.fontFamily)allowed.fontFamily=st.fontFamily.slice(0,120);
   if(st?.fontWeight&&/^(normal|bold|[1-9]00)$/.test(st.fontWeight))allowed.fontWeight=st.fontWeight;
   if(st?.fontSize&&/^(\d+(?:\.\d+)?)px$/.test(st.fontSize))allowed.fontSize=st.fontSize;
   if(st?.color&&window.CSS?.supports?.('color',st.color))allowed.color=st.color;
   if(st?.lineHeight&&/^(\d+(?:\.\d+)?)$/.test(st.lineHeight))allowed.lineHeight=st.lineHeight;
   if(st?.letterSpacing&&/^-?(\d+(?:\.\d+)?)px$/.test(st.letterSpacing))allowed.letterSpacing=st.letterSpacing;
   if(st?.textDecorationLine?.includes('underline')||st?.textDecoration?.includes('underline'))allowed.textDecoration='underline';
   if(tag==='font'&&n.getAttribute('color')){const color=n.getAttribute('color');if(window.CSS?.supports?.('color',color))allowed.color=color}
   Object.assign(el.style,allowed);
  }
  for(const ch of n.childNodes)el.appendChild(clean(ch));
  return el;
 }
 const holder=document.createElement('div');for(const n of template.content.childNodes)holder.appendChild(clean(n));
 return holder.innerHTML;
}
function storeRichEditor(b,el){
 b.richHtml=safeRichMarkup(el.innerHTML);
 b.content=el.innerText.replace(/\r/g,'');
}
function parseRichRuns(b){
 const html=safeRichMarkup(b.richHtml,b.content),holder=document.createElement('div');holder.innerHTML=html;
 const runs=[];
 function visit(node,fmt){
  if(node.nodeType===Node.TEXT_NODE){if(node.nodeValue)runs.push({...fmt,text:node.nodeValue});return}
  if(node.nodeType!==Node.ELEMENT_NODE)return;
  const tag=node.tagName.toLowerCase();if(tag==='br'){runs.push({...fmt,text:'\n'});return}
  const f={...fmt},style=node.style;
  if(style.fontFamily)f.family=style.fontFamily;
  if(style.fontWeight)f.weight=/bold/i.test(style.fontWeight)?700:/normal/i.test(style.fontWeight)?400:Number(style.fontWeight)||fmt.weight;
  if(style.fontSize)f.size=parseFloat(style.fontSize)||fmt.size;
  if(style.color)f.color=style.color;
  if(style.lineHeight)f.lineHeight=parseFloat(style.lineHeight)||fmt.lineHeight;
  if(style.letterSpacing)f.letterSpacing=parseFloat(style.letterSpacing)||0;
  if(style.textDecoration.includes('underline'))f.underline=true;
  // contenteditable commonly produces `첫 줄<div>둘째 줄</div>` when Enter is pressed.
  // A block boundary must start a new line even when the previous sibling is
  // an unwrapped text node.  Otherwise the canvas/final JPG loses Enter.
  const block=tag==='div'||tag==='p';
  const endsWithNewline=()=>runs.length>0&&String(runs[runs.length-1].text||'').endsWith('\n');
  if(block&&node.previousSibling&&runs.length&&!endsWithNewline())runs.push({...f,text:'\n'});
  const before=runs.length;for(const child of node.childNodes)visit(child,f);
  if(block&&node.nextSibling&&!endsWithNewline())runs.push({...f,text:'\n'});
 }
 const fallback={family:b.fontFamily,size:Number(b.fontSize)||28,color:b.textColor||'#283c4e',underline:!!b.underline,weight:Number(b.fontWeight)||600,lineHeight:textLineHeightValue(b),letterSpacing:textLetterSpacingValue(b)};
 for(const node of holder.childNodes)visit(node,fallback);
 return runs;
}
function renderRichTextCanvas(ctx,b,x,y,maxWidth,maxHeight,scale){
 const runs=parseRichRuns(b),lines=[],line=[];let width=0,maxSize=Number(b.fontSize)||28,maxLineHeight=textLineHeightValue(b);
 let paragraphStart=true;
 const push=(wrapped=false)=>{lines.push({chars:line.splice(0),width,height:Math.max(10,maxSize)*maxLineHeight*scale,visualHeight:Math.max(10,maxSize)*scale,wrapped,paragraphStart});paragraphStart=!wrapped;width=0;maxSize=Number(b.fontSize)||28;maxLineHeight=textLineHeightValue(b)};
 for(const run of runs){
  const size=Math.max(8,Number(run.size)||28)*scale,font=`${Number(run.weight)||600} ${size}px ${resolveFont(run.family)}`;
  const spacing=Math.max(-5,Math.min(20,Number(run.letterSpacing??textLetterSpacingValue(b))||0))*scale;
  const runLineHeight=Math.max(.8,Math.min(3,Number(run.lineHeight??textLineHeightValue(b))||textLineHeightValue(b)));
  ctx.font=font;
  for(const ch of run.text){
   if(ch==='\r')continue;
   if(ch==='\n'){push();continue}
   const advance=ctx.measureText(ch).width+(ch===' '?0:spacing);
   if(width+advance+(paragraphStart?textIndentValue(b)*scale:0)>maxWidth&&line.length)push(true);
   line.push({ch,advance,size,font,color:run.color,underline:run.underline});width+=advance;maxSize=Math.max(maxSize,Number(run.size)||28);maxLineHeight=Math.max(maxLineHeight,runLineHeight);
  }
 }
 if(line.length||!lines.length)push();
 let yy=y;
 for(const [lineIndex,l] of lines.entries()){
  const visualRequired=(b.type==='text'&&b.textMode==='direct'&&b.directTight!==false&&lineIndex===lines.length-1)?l.visualHeight:l.height;
  if(yy+visualRequired>y+maxHeight+1)break;
  const align=b.align||'center';
  const indent=(l.paragraphStart?textIndentValue(b)*scale:0);
  let xx=align==='center'?x+(maxWidth-l.width)/2:align==='right'?x+maxWidth-l.width:x+indent;
  const blanks=align==='justify'&&l.wrapped?l.chars.filter(it=>it.ch===' ').length:0;
  const extra=blanks?Math.max(0,(maxWidth-l.width)/blanks):0;
  for(const item of l.chars){
   ctx.fillStyle=item.color||b.textColor||'#283c4e';ctx.font=item.font;ctx.textBaseline='top';ctx.textAlign='left';
   ctx.fillText(item.ch,xx,yy+(l.height-item.size*textLineHeightValue(b)*scale)/2);
   if(item.underline){ctx.strokeStyle=item.color||b.textColor||'#283c4e';ctx.lineWidth=Math.max(1,item.size*.055);ctx.beginPath();ctx.moveTo(xx,yy+item.size*1.17);ctx.lineTo(xx+item.advance-(item.ch===' '?extra:0),yy+item.size*1.17);ctx.stroke()}
   xx+=item.advance+(item.ch===' '?extra:0);
  }
  yy+=l.height;
 }
}
function bindDirectTextOverlay(wrapper,b,canvas){
 // v1.6.5.94: CSS `zoom` changes getBoundingClientRect() but not the
 // containing block's CSS-pixel size. Multiplying that rect-based width
 // by zoom again made direct-entry text and its resize border drift left
 // (or overflow right) relative to the final centered JPG.
 // offsetWidth provides the unzoomed layout size; the browser then applies
 // the editor's CSS zoom exactly once to text, handles and frame.
 const directPreviewScale=()=>Math.max(.01,canvas.offsetWidth/860);
 wrapper.classList.add('text-direct-unit');
 const overlay=document.createElement('div');overlay.className='text-direct-editor';
 overlay.innerHTML=safeRichMarkup(b.richHtml,b.content);
 overlay.dataset.richEditor='true';
 overlay.setAttribute('aria-label','블록에 직접 글자 입력');
 overlay.style.fontFamily=resolveFont(b.fontFamily);overlay.style.fontWeight=String(Number(b.fontWeight)||600);
 overlay.style.color=b.textColor||'#283c4e';
 overlay.style.textAlign=b.align||'center';
 overlay.style.textDecoration=b.underline?'underline':'none';
 const update=()=>{
  const scale=directPreviewScale();
  overlay.style.fontSize=(Math.max(10,+b.fontSize||28)*scale)+'px';
  overlay.style.lineHeight=String(textLineHeightValue(b));
  overlay.style.letterSpacing=(textLetterSpacingValue(b)*scale)+'px';
  overlay.style.textIndent=(textIndentValue(b)*scale)+'px';
  overlay.style.backgroundColor=b.boxBackground||'transparent';
  const d=b.directBox||{x:0,y:0,w:860,h:b.canvasHeight};
  // Tight-mode block height follows the actual glyph footprint, while CSS
  // line-height includes half-leading above and below the text. Translate the
  // contenteditable box up by half the trimmed leading; clip ONLY the empty
  // outer leading. This keeps the editing text, selection border, and final
  // canvas at the same apparent height without inserting new block gaps.
  const tight=b.directAutoFit!==false&&b.directTight!==false;
  const leading=tight?Math.max(0,Number(b._dfDirectPreviewLeading)||Math.max(0,(Number(b.fontSize)||28)*(textLineHeightValue(b)-1))):0;
  const visualOffset=leading/2;
  const overflowSafety=tight?3:0;
  overlay.style.left=(d.x*scale)+'px';overlay.style.top=((d.y-visualOffset)*scale)+'px';
  overlay.style.right='auto';overlay.style.bottom='auto';
  overlay.style.width=(d.w*scale)+'px';overlay.style.height=((d.h+leading+overflowSafety)*scale)+'px';
  overlay.style.padding=((Math.max(0,Number(b.padding)||0)+textOutputSafeInset(b))*scale)+'px';
  overlay.style.clipPath=tight?`inset(${(visualOffset*scale)}px 0px ${((visualOffset+overflowSafety)*scale)}px 0px)`:'none';
 };
 update();
 wrapper.append(overlay);
 // After the element participates in layout, compare its native line boxes
 // with the frame. Add only genuinely missing height (normally 0). The extra
 // is non-serialized and recalculated when the content or styling changes.
 const reconcileNativeLineHeight=()=>{
  if(b.directAutoFit===false||b.directTight===false||!overlay.isConnected)return;
  const deltaPx=overlay.scrollHeight-overlay.clientHeight;
  if(deltaPx<=1)return;
  const z=Math.max(.01,directPreviewScale());
  const delta=Math.ceil((deltaPx+2)/z);
  if(!Number.isFinite(delta)||delta<=0||b.canvasHeight+delta>4000)return;
  b._dfPreviewAdditionalHeight=(Number(b._dfPreviewAdditionalHeight)||0)+delta;
  directFitText(b);
  const newHeight=b.canvasHeight*z;
  canvas.style.height=newHeight+'px';
  wrapper.style.height=newHeight+'px';
  update();
  // Repaint the background at the new native height as well; the text layer
  // is already live, so the user never sees an intermediate clipped state.
  schedulePreview();
 };
 reconcileNativeLineHeight();
 let editing=false;
 overlay.addEventListener('pointerdown',e=>{
  if(e.button!==0||wrapper.classList.contains('is-photo-editing'))return;
  e.stopPropagation();
  if(state.selected!==b.id)selectBlock(b.id);
  if(!editing){editing=true;overlay.contentEditable='true';overlay.classList.add('editing');wrapper.draggable=false;overlay.focus({preventScroll:true})}
 });
 overlay.addEventListener('click',e=>e.stopPropagation());
 overlay.addEventListener('input',()=>{
  if(!editing)return;
  storeRichEditor(b,overlay);
  if(b.directAutoFit!==false){directFitText(b);const z=directPreviewScale();canvas.style.height=(b.canvasHeight*z)+'px';wrapper.style.height=(b.canvasHeight*z)+'px';update();reconcileNativeLineHeight();}
  if($('propText')&&state.selected===b.id)$('propText').value=b.content;
 });
 overlay.addEventListener('blur',()=>{
  if(window.__dfToolbarHold)return;
  if(!editing)return;editing=false;overlay.contentEditable='false';overlay.classList.remove('editing');wrapper.draggable=true;
  setTimeout(()=>{if(!window.__dfToolbarHold&&!document.activeElement?.closest?.('#dfFloatingTextTools'))schedulePreview()},180);
 });
 overlay.addEventListener('keydown',e=>{if(!editing)return;e.stopPropagation();if(e.key==='Escape'){e.preventDefault();wrapper.focus({preventScroll:true})}});
 // Direct text block has a resizable frame; the final JPG width remains fixed at 860 px.
 const handles=document.createElement('div');handles.className='direct-resize-border';wrapper.append(handles);
 const edgeKinds=['n','ne','e','se','s','sw','w','nw'];
 edgeKinds.forEach(edge=>{
  const handle=document.createElement('span');handle.className='direct-handle handle-'+edge;handle.dataset.edge=edge;handle.title='텍스트 블록 크기 조절';
  handles.append(handle);
  handle.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;e.preventDefault();e.stopPropagation();
   if(editing){editing=false;overlay.contentEditable='false';overlay.classList.remove('editing')}
   if(state.selected!==b.id)selectBlock(b.id);
   b.directAutoFit=false;
   const z=directPreviewScale();
   const start={...(b.directBox||{x:0,y:0,w:860,h:b.canvasHeight})},sx=e.clientX,sy=e.clientY;
   wrapper.draggable=false;handle.setPointerCapture(e.pointerId);
   const move=ev=>{
    const dx=(ev.clientX-sx)/Math.max(z,.01),dy=(ev.clientY-sy)/Math.max(z,.01);
    let {x,y,w,h}=start;
    if(edge.includes('w')){x=Math.max(0,Math.min(start.x+start.w-80,start.x+dx));w=start.w+(start.x-x)}
    if(edge.includes('e'))w=Math.max(80,Math.min(860-x,start.w+dx));
    if(edge.includes('n')){y=Math.max(0,Math.min(start.y+start.h-50,start.y+dy));h=start.h+(start.y-y)}
    if(edge.includes('s'))h=Math.max(50,Math.min(3900,start.h+dy));
    b.directBox={x,y,w,h};b.canvasHeight=Math.max(20,Math.min(4000,Math.ceil(y+h)));
    canvas.style.height=(b.canvasHeight*z)+'px';update();
    handles.style.left=(x*z)+'px';handles.style.top=(y*z)+'px';handles.style.width=(w*z)+'px';handles.style.height=(h*z)+'px';
    const hInput=$('textCanvasHeight');if(hInput)hInput.value=Math.round(b.canvasHeight);
   };
   const end=ev=>{handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',end);handle.removeEventListener('pointercancel',end);wrapper.draggable=true;try{handle.releasePointerCapture(ev.pointerId)}catch{}schedulePreview()};
   handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);
  });
 });
 const dx=b.directBox||{x:0,y:0,w:860,h:b.canvasHeight},z=directPreviewScale();
 handles.style.left=dx.x*z+'px';handles.style.top=dx.y*z+'px';handles.style.width=dx.w*z+'px';handles.style.height=dx.h*z+'px';
}
function bindTextTransform(wrapper,b,canvas){
 textSchema(b);
 wrapper.classList.add('text-transform-unit');
 wrapper.dataset.blockId=b.id;
 const dragGrip=document.createElement('div');dragGrip.className='text-block-drag-grip';dragGrip.textContent='⠿ 블록 이동';dragGrip.title='여기를 잡아 위아래로 블록 이동';dragGrip.setAttribute('aria-label','블록 순서 변경 손잡이');wrapper.append(dragGrip);wrapper.dataset.blockId=b.id;
 wrapper.classList.toggle('is-photo-editing',state.textPhotoEditId===b.id);
 // The photo manipulation surface stays below the independent text box layer.
 // Clicking outside the text edits the photo crop, without entering contenteditable.
 if(b.backgroundImage){
  const photoStage=document.createElement('div');photoStage.className='text-photo-transform-stage';
  const corners=document.createElement('div');corners.className='text-photo-transform-outline';
  corners.innerHTML=['tl','tr','bl','br'].map(c=>`<span class="text-photo-corner text-photo-corner-${c}" data-corner="${c}" title="사진 확대/축소"></span>`).join('');
  photoStage.append(corners);wrapper.append(photoStage);
  wrapper.addEventListener('dblclick',e=>{if(e.target.closest('.text-transform-frame,.text-resize-handle,.text-move-grip'))return;e.preventDefault();e.stopPropagation();state.textPhotoEditId=state.textPhotoEditId===b.id?null:b.id;wrapper.classList.toggle('is-photo-editing',state.textPhotoEditId===b.id);const btn=$('textPhotoEditMode');if(btn)btn.textContent=state.textPhotoEditId===b.id?'✓ 사진 이동 모드 끝내기 · 블록 잠금':'🔒 배경사진 잠금 해제 · 이동하기';});
  let gesture=null;
  photoStage.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;e.preventDefault();e.stopPropagation();
   selectBlock(b.id);wrapper.focus({preventScroll:true});wrapper.draggable=false;
   photoStage.classList.add('photo-selected');
   const corner=e.target.closest('.text-photo-corner')?.dataset.corner||null;
   gesture={id:e.pointerId,corner,startX:e.clientX,startY:e.clientY,zoom:b.photoZoom,panX:b.photoPanX,panY:b.photoPanY};
   photoStage.setPointerCapture(e.pointerId);
  });
  photoStage.addEventListener('pointermove',e=>{
   if(!gesture||gesture.id!==e.pointerId)return;e.preventDefault();e.stopPropagation();
   const px=860/Math.max(1,canvas.getBoundingClientRect().width);
   const dx=(e.clientX-gesture.startX)*px,dy=(e.clientY-gesture.startY)*px;
   // Background dragging only moves the photo. Zoom is controlled by the properties slider.
   b.photoPanX=gesture.panX+dx;b.photoPanY=gesture.panY+dy;
   const z=$('textPhotoZoom'),zn=$('textPhotoZoomNum'),x=$('textPhotoPanX'),y=$('textPhotoPanY');
   if(z)z.value=b.photoZoom;if(zn)zn.value=b.photoZoom;if(x)x.value=Math.round(b.photoPanX);if(y)y.value=Math.round(b.photoPanY);
   queueTextPhotoCanvasUpdate(b);
  });
  const finish=e=>{if(!gesture||gesture.id!==e.pointerId)return;gesture=null;wrapper.draggable=true;photoStage.classList.remove('photo-selected');try{photoStage.releasePointerCapture(e.pointerId)}catch{};queueTextPhotoCanvasUpdate(b)};
  photoStage.addEventListener('pointerup',finish);photoStage.addEventListener('pointercancel',finish);
  photoStage.addEventListener('lostpointercapture',()=>{gesture=null;wrapper.draggable=true;photoStage.classList.remove('photo-selected')});
  // Mouse-wheel zoom is disabled for text-background images to avoid accidental scaling.
 }
 if(b.textMode==='direct'){bindDirectTextOverlay(wrapper,b,canvas);return;}
 const layer=document.createElement('div');layer.className='text-transform-layer';
 const frame=document.createElement('div');frame.className='text-transform-frame';
 const content=document.createElement('div');content.className='text-transform-content';
 content.innerHTML=safeRichMarkup(b.richHtml,b.content);content.dataset.richEditor='true';content.setAttribute('aria-label','클릭하여 글자 입력');
 // The box itself edits text. Movement is deliberately on a separate handle.
 const moveGrip=document.createElement('span');moveGrip.className='text-move-grip';
 moveGrip.title='드래그하여 텍스트 창 이동';moveGrip.setAttribute('aria-label','텍스트 창 이동 손잡이');
 moveGrip.textContent='⠿ 이동';
 frame.append(content,moveGrip);layer.append(frame);wrapper.append(layer);
 const smartX=document.createElement('div'),smartY=document.createElement('div');
 smartX.className='text-smart-line text-smart-x';smartY.className='text-smart-line text-smart-y';
 layer.append(smartX,smartY);wrapper.append(layer);
 const scale=()=>canvas.getBoundingClientRect().width/860;
 const update=()=>{
  const z=scale(),r=b.textBox;
  frame.style.left=(r.x*z)+'px';frame.style.top=(r.y*z)+'px';frame.style.width=(r.w*z)+'px';frame.style.height=(r.h*z)+'px';
  frame.style.borderWidth=Math.max(0,Number(b.borderWidth)||0)*z+'px';frame.style.borderStyle=(Number(b.borderWidth)||0)>0?(b.borderStyle||'solid'):'solid';frame.style.borderColor=(Number(b.borderWidth)||0)>0?(b.borderColor||'#1d65b5'):'transparent';frame.style.borderRadius=Math.max(0,Number(b.borderRadius)||0)*z+'px';
  content.style.fontSize=(Math.max(10,+b.fontSize||28)*z)+'px';content.style.color=b.textColor||'#283c4e';
  content.style.fontFamily=resolveFont(b.fontFamily);content.style.fontWeight=String(Number(b.fontWeight)||600);content.style.textAlign=b.align||'center';
  content.style.backgroundColor=b.boxBackground||'transparent';
  content.style.lineHeight=String(textLineHeightValue(b));content.style.letterSpacing=(textLetterSpacingValue(b)*z)+'px';content.style.textIndent=(textIndentValue(b)*z)+'px';content.style.padding=(6*z)+'px';content.style.textDecoration=b.underline?'underline':'none';
 };
 update();
 const edges=['n','ne','e','se','s','sw','w','nw'];
 edges.forEach(side=>{const h=document.createElement('span');h.className='text-resize-handle handle-'+side;h.dataset.edge=side;h.title='끌어서 텍스트 창 크기 조절';h.setAttribute('aria-label',side+' 방향 크기 조절');h.addEventListener('pointerdown',e=>beginTransform(e,side));frame.append(h)});
 let editing=false;
 const endEdit=()=>{
  if(window.__dfToolbarHold)return;
  if(!editing)return;
  editing=false;content.contentEditable='false';content.classList.remove('editing');
  wrapper.draggable=true;
  const input=$('propText');if(input&&state.selected===b.id)input.value=b.content||'';
  setTimeout(()=>{if(!window.__dfToolbarHold&&!document.activeElement?.closest?.('#dfFloatingTextTools'))schedulePreview()},180);
 };
 const startEdit=e=>{
  if(e.button!==0||wrapper.classList.contains('is-photo-editing'))return;
  e.stopPropagation();
  // Selecting another block must not rebuild the preview and lose the click.
  if(state.selected!==b.id)selectBlock(b.id);
  if(!editing){
   state.textFrameKeyboardTargetId=null;
   editing=true;wrapper.draggable=false;
   content.contentEditable='true';content.classList.add('editing');content.focus({preventScroll:true});
  }
  // Do not prevent the pointerdown default: the browser positions the caret
  // under the click, rather than jumping to the end of the text.
 };
 content.addEventListener('pointerdown',startEdit);
 content.addEventListener('click',e=>e.stopPropagation());
 content.addEventListener('input',()=>{
  if(!editing)return;
  storeRichEditor(b,content);
  const input=$('propText');if(input&&state.selected===b.id)input.value=b.content;
 });
 content.addEventListener('blur',endEdit);
 content.addEventListener('keydown',e=>{
  if(!editing)return;
  e.stopPropagation();
  if(e.key==='Escape'){
   e.preventDefault();state.textFrameKeyboardTargetId=b.id;wrapper.focus({preventScroll:true});
  }
 });
 // Clicking the move grip reuses the established transform implementation.
 moveGrip.addEventListener('pointerdown',e=>{if(editing){editing=false;content.contentEditable='false';content.classList.remove('editing')}beginTransform(e,'move')});
 frame.addEventListener('pointerdown',e=>{if(e.target===frame)beginTransform(e,'move')});
 // Once the frame is selected (but the caret is not active), arrow keys nudge
 // its position exactly one output pixel per key press.
 wrapper.addEventListener('keydown',e=>{
  if(editing||e.target!==wrapper||state.selected!==b.id||b.textMode!=='overlay'||e.altKey||e.ctrlKey||e.metaKey||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
  const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  b.textBox.x=Math.max(0,Math.min(860-b.textBox.w,b.textBox.x+delta[0]));
  b.textBox.y=Math.max(0,Math.min(b.canvasHeight-b.textBox.h,b.textBox.y+delta[1]));
  update();e.preventDefault();e.stopPropagation();
  const px=$('textBoxX'),py=$('textBoxY');if(px)px.value=Math.round(b.textBox.x);if(py)py.value=Math.round(b.textBox.y);
  // No full preview rebuild while nudging: preserve the keyboard focus.
 });
 function beginTransform(e,edge){
  if(e.button!==0||editing)return;
  e.preventDefault();e.stopPropagation();
  selectBlock(b.id);wrapper.focus({preventScroll:true});wrapper.draggable=false;
  state.textFrameKeyboardTargetId=b.id;
  const z=scale(),start={...b.textBox},startCanvasHeight=b.canvasHeight,sx=e.clientX,sy=e.clientY,target=e.currentTarget;
  target.setPointerCapture(e.pointerId);
  frame.classList.add('transforming');
  const move=ev=>{
   const dx=(ev.clientX-sx)/Math.max(.01,z),dy=(ev.clientY-sy)/Math.max(.01,z);
   let x=start.x,y=start.y,w=start.w,h=start.h;
   if(edge==='move'){
    x=Math.max(0,Math.min(860-w,start.x+dx));y=Math.max(0,Math.min(b.canvasHeight-h,start.y+dy));
    // Snap to page center first, then to user-made guides.
    const cx=(860-w)/2,cy=(b.canvasHeight-h)/2,threshold=12;
    let snapCenterX=false,snapCenterY=false,lineX=null,lineY=null;
    if(Math.abs(x-cx)<=threshold){x=cx;snapCenterX=true;lineX=430}
    if(Math.abs(y-cy)<=threshold){y=cy;snapCenterY=true;lineY=b.canvasHeight/2}
    const gx=snapAlongGuides('x',x,w,860),gy=snapAlongGuides('y',y,h,b.canvasHeight);
    if(gx.snapped){x=gx.pos;lineX=gx.line}
    if(gy.snapped){y=gy.pos;lineY=gy.line}
    syncSnapGuide(smartX,'x',lineX,z,860,b.canvasHeight);syncSnapGuide(smartY,'y',lineY,z,860,b.canvasHeight);
    if(!snapCenterX&&!gx.snapped)smartX.classList.remove('visible');
    if(!snapCenterY&&!gy.snapped)smartY.classList.remove('visible');
   }else{
    smartX.classList.remove('visible');smartY.classList.remove('visible');
    if(edge.includes('w')){x=Math.max(0,Math.min(start.x+start.w-60,start.x+dx));w=start.w+(start.x-x)}
    if(edge.includes('e'))w=Math.max(60,Math.min(860-start.x,start.w+dx));
    if(edge.includes('n')){y=Math.max(0,Math.min(start.y+start.h-36,start.y+dy));h=start.h+(start.y-y)}
    if(edge.includes('s'))h=Math.max(36,Math.min(4000-start.y-12,start.h+dy));
   }
   Object.assign(b.textBox,{x,y,w,h});
   if(edge!=='move'&&(edge.includes('n')||edge.includes('s'))){
    b.canvasHeight=Math.min(4000,Math.max(100,startCanvasHeight,Math.ceil(y+h+12)));
   }
   canvas.style.height=(b.canvasHeight*z)+'px';update();
   ['textBoxX','textBoxY','textBoxW','textBoxH','textCanvasHeight'].forEach((id,i)=>{const input=$(id);if(input&&state.selected===b.id)input.value=Math.round([x,y,w,h,b.canvasHeight][i])});
   if(edge!=='move')requestAnimationFrame(renderGuides);
  };
  const finish=()=>{target.removeEventListener('pointermove',move);target.removeEventListener('pointerup',finish);target.removeEventListener('pointercancel',finish);frame.classList.remove('transforming');smartX.classList.remove('visible');smartY.classList.remove('visible');wrapper.draggable=true;fitTextBlockHeight(b);schedulePreview()};
  target.addEventListener('pointermove',move);target.addEventListener('pointerup',finish);target.addEventListener('pointercancel',finish);
 }
}
// Canvas-drawn table/gallery/banner text is edited through an inline panel anchored to the preview.
function openPreviewTextPanel(wrapper,b){
 if(wrapper.querySelector('.preview-text-panel'))return;
 selectBlock(b.id);wrapper.draggable=false;
 const panel=document.createElement('div');panel.className='preview-text-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','미리보기에서 문구 편집');
 const header=document.createElement('div');header.className='preview-text-panel-head';
 const title=document.createElement('strong');title.textContent=(b.type==='table'?'규격표':b.type==='gallery'?'사진+규격표':b.type==='banner'?'배너':'문구')+' 직접 편집';
 const close=document.createElement('button');close.textContent='✓ 완료';close.type='button';close.onclick=e=>{e.stopPropagation();panel.remove();wrapper.draggable=true;renderProps();schedulePreview()};header.append(title,close);panel.append(header);
 const body=document.createElement('div');body.className='preview-text-panel-body';
 function addField(label,value,change,multi=false){const lab=document.createElement('label');lab.textContent=label;const el=document.createElement(multi?'textarea':'input');el.value=value??'';el.addEventListener('input',()=>change(el.value));lab.append(el);body.append(lab);return el;}
 if(b.type==='banner'){
  if(b.template==='simple')addField('배너 문구',b.content,v=>b.content=v,true);
  else{
   addField('제목',b.heading,v=>b.heading=v);
   addField('부제',b.subtitle,v=>b.subtitle=v,true);
   (b.items||[]).forEach((it,i)=>{addField(`항목 ${i+1} · 구분`,it.label,v=>it.label=v);addField(`항목 ${i+1} · 강조`,it.headline,v=>it.headline=v,true);addField(`항목 ${i+1} · 설명`,it.description,v=>it.description=v,true)});
   addField('하단 안내',b.footer,v=>b.footer=v,true);
  }
 }else if(b.type==='table'){
  addField('표 제목',b.name,v=>b.name=v);
  b.columns.forEach((c,j)=>addField(`열 제목 ${j+1}`,c,v=>b.columns[j]=v));
  b.rows.forEach((r,i)=>r.forEach((c,j)=>addField(`${i+1}행 · ${b.columns[j]||j+1}`,c,v=>b.rows[i][j]=v)));
  addField('표 아래 설명',b.footnote,v=>b.footnote=v,true);
 }else if(b.type==='gallery'){
  ensureGallerySchema(b);
  b.items.forEach((item,i)=>(b.displayFields||[]).forEach(f=>addField(`${i+1}번 사진 · ${f.label}`,galleryItemValue(item,f),v=>{item.values=item.values||{};item.values[f.id]=v})));
 }
 panel.append(body);wrapper.append(panel);
 let repaintTimer;
 panel.addEventListener('input',()=>{clearTimeout(repaintTimer);repaintTimer=setTimeout(async()=>{if(!panel.isConnected)return;try{const next=await renderBlock(b,state.width);if(!panel.isConnected)return;const old=wrapper.querySelector('canvas');if(old){next.draggable=false;old.replaceWith(next)}}catch(e){console.warn(e)}},140)});
 panel.addEventListener('pointerdown',e=>e.stopPropagation());panel.addEventListener('click',e=>e.stopPropagation());panel.addEventListener('keydown',e=>e.stopPropagation());
 body.querySelector('input,textarea')?.focus();
}

function selectBlock(id,opts={}){
 const additive=!!opts.additive;
 const wasOnlyPrimary=state.selected===id&&syncSelectedBlocks().length===1;
 if(additive){
  let ids=syncSelectedBlocks().slice();
  if(ids.includes(id)){
   if(ids.length===1){showBlockHint(id);return;}
   ids=ids.filter(x=>x!==id);
   if(state.selected===id)state.selected=ids[ids.length-1]||null;
  }else{
   ids.push(id);
   state.selected=id;
  }
  state.selectedBlocks=ids;
 }else{
  if(wasOnlyPrimary){showBlockHint(id);return;}
  state.selected=id;
  state.selectedBlocks=[id];
 }
 if(state.gallerySelectedItem?.blockId!==state.selected){state.gallerySelectedItem={blockId:null,itemId:null};document.querySelectorAll('.gallery-hitbox.selected').forEach(e=>e.classList.remove('selected'));document.querySelectorAll('.gallery-item-selected').forEach(e=>e.classList.remove('gallery-item-selected'))}
 document.querySelectorAll('.preview-text-panel').forEach(panel=>{const w=panel.closest('.preview-unit');if(w?.dataset.blockId!==state.selected){w.draggable=true;panel.remove()}});
 state.textPhotoEditId=null;
 document.querySelectorAll('.text-transform-unit.is-photo-editing').forEach(x=>x.classList.remove('is-photo-editing'));
 syncSelectedBlocks();
 renderList();renderProps();applyTableFocusLayout();
 document.querySelectorAll('.preview-unit').forEach(el=>{const pid=el.dataset.blockId;el.classList.toggle('active',pid===state.selected);el.classList.toggle('multi-selected',state.selectedBlocks.includes(pid)&&pid!==state.selected);const edge=el.querySelector('.df-multi-edge');if(edge)edge.textContent=state.selectedBlocks.includes(pid)?'✓':'＋'});
 if(state.selected)showBlockHint(state.selected);
}
function showBlockHint(id){document.querySelectorAll('.preview-unit').forEach(el=>{el.classList.remove('hint-visible');if(el.dataset.blockId===id){void el.offsetWidth;el.classList.add('hint-visible')}})}

function startBlockDrag(el,id){
 el.draggable=true;
 el.addEventListener('dragstart',e=>{
  if(e.target.closest('.preview-inline-text,.preview-text-panel,.spacer-grip')){e.preventDefault();return;}
  if(!e.dataTransfer)return;
  e.dataTransfer.setData('application/x-detailflow-block',id);
  e.dataTransfer.setData('text/plain',id);
  e.dataTransfer.effectAllowed='move';el.classList.add('dragging');
 });
 el.addEventListener('dragend',()=>{
  el.classList.remove('dragging');
  clearPreviewDropGuide();
 });
}

const eyeOpen='<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6.5 10-6.5 10 6.5 10 6.5-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const eyeClosed='<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4l16 16"/><path d="M9.5 5.9A12 12 0 0 1 12 5.5c6.5 0 10 6.5 10 6.5a18 18 0 0 1-3 3.5M6.5 7.4C3.5 9.2 2 12 2 12s3.5 6.5 10 6.5c1.7 0 3.3-.45 4.7-1.2"/></svg>';
function renderList(){const root=$('blockList');root.innerHTML='';if(!state.blocks.length){root.innerHTML='<p class="small-help">왼쪽 아래에서 이미지·표·배너를 추가해 주세요.</p>';return}syncSelectedBlocks();state.blocks.forEach((b,i)=>{const el=document.createElement('div');const multi=isBlockSelected(b.id)&&state.selected!==b.id;el.className='block-entry'+(state.selected===b.id?' active':'')+(multi?' multi-selected':'')+(b.hidden?' block-hidden':'');el.innerHTML=`<span class="drag-handle">⠿</span><span class="block-icon">${blockIcon(b.type)}</span><span class="block-meta"><strong>${esc(b.name)}</strong><small>${i+1}번째 · ${blockType(b.type)}${b.hidden?' · 숨김':''}</small></span><span class="entry-actions"><button class="icon-btn eye-button" title="${b.hidden?'블록 표시':'블록 숨김'}" aria-label="${b.hidden?'블록 표시':'블록 숨김'}" data-action="eye">${b.hidden?eyeClosed:eyeOpen}</button><button class="icon-btn" title="삭제" data-action="delete">×</button></span>`;
 el.addEventListener('click',e=>{const action=e.target.closest('[data-action]')?.dataset.action;if(action==='delete')deleteBlock(b.id);else if(action==='eye'){b.hidden=!b.hidden;render();toast(b.hidden?'블록을 숨겼습니다. JPG에서도 제외됩니다.':'블록을 다시 표시합니다.','success')}else selectBlock(b.id,{additive:e.ctrlKey||e.metaKey})});dragify(el,b.id);root.append(el)})}

function ensureTableColumnFormats(b){if(!Array.isArray(b.columnFormats))b.columnFormats=[];b.columnFormats=b.columns.map((_,i)=>b.columnFormats[i]||{});return b.columnFormats}
function ensureTableWidths(b){
 if(!Array.isArray(b.columnWidths))b.columnWidths=[];
 b.columnWidths=b.columns.map((_,i)=>{
  const v=Number(b.columnWidths[i]);return Number.isFinite(v)&&v>=72?Math.min(600,v):150;
 });
 return b.columnWidths;
}
function fitColumnWidth(b,j){
 const ctx=document.createElement('canvas').getContext('2d');ctx.font='12px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
 const values=[b.columns[j],...b.rows.map(r=>r[j]??'')];
 return Math.max(96,Math.min(520,Math.ceil(Math.max(...values.map(x=>ctx.measureText(String(x)).width)))+38));
}
function selectedTableRow(b){
 if(state.tableUI.blockId!==b.id){state.tableUI={blockId:b.id,selectedRow:0,selectedCol:0}}
 state.tableUI.selectedRow=Math.max(0,Math.min(b.rows.length-1,state.tableUI.selectedRow));
 return state.tableUI.selectedRow;
}
function tableStructureChanged(b, selectedRow){
 state.tableUI={blockId:b.id,selectedRow:Math.max(0,Math.min(b.rows.length-1,selectedRow)),selectedCol:Math.max(0,Math.min(b.columns.length-1,state.tableUI.selectedCol))};
 renderProps();schedulePreview();
}
function insertTableRow(b,i){b.rows.splice(i,0,Array(b.columns.length).fill(''));tableStructureChanged(b,i)}
function deleteTableRow(b,i){
 if(b.rows.length<=1)return toast('표에는 최소 한 행이 필요합니다.','error');
 b.rows.splice(i,1);tableStructureChanged(b,Math.min(i,b.rows.length-1));
}
function inputHTML(id,label,value,type='text',more=''){return `<div class="prop-group"><label class="field-label" for="${id}">${label}</label><input class="field" id="${id}" type="${type}" value="${esc(value)}" ${more}></div>`}
function sortTableRows(b,col,order){
 const j=Math.max(0,Math.min(b.columns.length-1,Number(col)||0));
 const rank=new Map([['XXS',0],['XS',1],['S',2],['SMALL',2],['M',3],['MEDIUM',3],['L',4],['LARGE',4],['XL',5],['XXL',6],['2XL',6],['3XL',7],['4XL',8]]);
 const norm=v=>String(v??'').trim().toUpperCase();const collator=new Intl.Collator('ko',{numeric:true,sensitivity:'base'});
 b.rows=b.rows.map((row,i)=>({row,i})).sort((a,c)=>{
  const x=norm(a.row[j]),y=norm(c.row[j]);let result;
  if(rank.has(x)&&rank.has(y))result=rank.get(x)-rank.get(y);
  else{const xv=Number(x.replace(/,/g,'')),yv=Number(y.replace(/,/g,''));result=x&&y&&Number.isFinite(xv)&&Number.isFinite(yv)?xv-yv:collator.compare(x,y)}
  return (result||a.i-c.i)*(order==='desc'?-1:1);
 }).map(x=>x.row);tableStructureChanged(b,0);toast(`${b.columns[j]} 열을 ${order==='desc'?'내림차순':'오름차순'} 정렬했습니다.`,'success');
}
function tableExcelImportHTML(b){
 const source=b.excelSource;
 return `<div class="prop-group table-excel-import"><div class="table-excel-import-top"><span class="table-excel-import-icon">▤</span><div><strong>엑셀 데이터 가져오기</strong><p class="small-help">이 표의 디자인을 유지한 채 엑셀 열·행을 채웁니다.</p></div></div><button class="quick-btn table-excel-import-btn" id="propImportTableExcel" type="button">${source?'↻ 엑셀 데이터 다시 적용':'＋ 엑셀 파일 선택'}</button>${source?`<p class="table-excel-source">${esc(source.file||'엑셀')} · ${Number(source.count)||0}행 가져옴</p>`:''}<p class="small-help">.xls · .xlsx · .csv 지원 · 기존 표 데이터는 적용 시 교체됩니다.</p></div>`;
}
function openExcelForCurrentTable(){
 const b=activeBlock();
 if(!b||b.type!=='table')return toast('먼저 표 블록을 선택해 주세요.','error');
 state.excelTargetBlockId=b.id;
 state.excelTargetTabId=state.activeTabId;
 const input=$('fileExcel');input.value='';input.click();
}
function clearExcelTableContext(){state.excelTargetBlockId=null;state.excelTargetTabId=null;state.excelModal=null}
// The gallery block name is its optional visible heading, not a mandatory label.
// Independent of the item/field alignment controls below it.
function galleryTitlePropsHTML(b){
 const t=window.dfGalleryEffectiveTitleStyle?.(b)||{family:b.fontFamily||'default',size:Math.max(23,(b.fontSize||23)+5),weight:700,color:b.textColor||'#273c52',align:b.titleAlign||'center'};
 return `<div class="prop-group gallery-title-align-group gallery-heading-properties"><strong>✎ 제목 · 글자 서식</strong><p class="small-help">제목은 위의 ‘제목 (비우면 숨김)’에 입력하거나 미리보기에서 클릭해 편집합니다. 제목 전용 서식은 아래에서 수정하거나 글자 서식 팝업을 사용하세요.</p><div class="prop-group"><label class="field-label" for="galleryHeadingFamily">제목 글꼴</label><select class="field" id="galleryHeadingFamily">${fontOptions(t.family)}</select></div><div class="prop-row">${inputHTML('galleryHeadingSize','제목 글자 크기(px)',t.size,'number','min="8" max="180"') }<div class="prop-group"><label class="field-label" for="galleryHeadingWeight">제목 굵기</label><select id="galleryHeadingWeight" class="field">${[[100,'Thin'],[200,'ExtraLight'],[300,'Light'],[400,'Regular'],[500,'Medium'],[600,'SemiBold'],[700,'Bold'],[800,'ExtraBold'],[900,'Black']].map(([w,n])=>`<option value="${w}" ${Number(t.weight)===w?'selected':''}>${n}</option>`).join('')}</select></div></div><div class="prop-row"><div class="prop-group"><label class="field-label" for="galleryHeadingColor">제목 글자색</label><input class="field" id="galleryHeadingColor" type="color" value="${esc(t.color)}"></div>${inputHTML('galleryHeadingLineHeight','제목 행간',t.lineHeight||1.36,'number','min="0.8" max="3" step="0.05"')}</div><div class="prop-row">${inputHTML('galleryHeadingLetterSpacing','제목 자간(px)',t.letterSpacing||0,'number','min="-5" max="20" step="0.1"')}${inputHTML('galleryHeadingIndent','제목 들여쓰기(px)',t.textIndent||0,'number','min="0" max="160"')}</div><div class="gallery-align-buttons" role="group" aria-label="사진+규격표 제목 정렬">${[['left','왼쪽'],['center','가운데'],['right','오른쪽'],['justify','양쪽 맞춤']].map(([v,l])=>`<button type="button" data-gallery-title-align="${v}" class="${t.align===v?'chosen':''}" aria-pressed="${t.align===v}">${l}</button>`).join('')}</div><p class="small-help">제목만 변경합니다. 사진 아래의 상품명·색상·사이즈는 표시 항목 구성에서 수정하세요.</p></div>`;
}
function renderProps(){
 if(currentTab()?.type==='notice'){renderNoticeProps();return}
 const el=$('propertyPanel');
 if(renderCommonSelectionProps())return;
 const b=activeBlock();
 if(!b){el.innerHTML=isPosterTab()?`<div class="poster-prop-add"><strong>배너 작업</strong><p>배너 이름을 정하고 새 배너를 추가하세요.</p><label class="field-label" for="posterBaseName">배너 이름 일괄 적용</label><input id="posterBaseName" class="field" value="${esc(posterBaseLabel())}" placeholder="예: 쇼핑백"><p class="small-help">배너 이름만 입력하세요. 쇼핑백 → 쇼핑백_500, 쇼핑백_500_1 형식으로 자동 저장됩니다.</p><button type="button" class="quick-btn poster-add-action" id="propPosterAdd">＋ 배너 추가</button></div>`:'<div class="property-empty">블록을 클릭하면 여기에 편집 도구가 표시됩니다.</div>';if(isPosterTab()){if($('propPosterAdd'))$('propPosterAdd').onclick=addPosterFromUI;const base=$('posterBaseName');if(base)base.oninput=e=>{setPosterBaseName(e.target.value);syncPosterNameUI()}}return}
 let s=`${isPosterTab()?`<div class="poster-prop-add"><label class="field-label" for="posterBaseName">배너 이름 일괄 적용</label><input id="posterBaseName" class="field" value="${esc(posterBaseLabel())}" placeholder="예: 쇼핑백"><button type="button" class="quick-btn poster-add-action" id="propPosterAdd">＋ 배너 추가</button><p class="small-help">배너 이름만 입력하면 _500, _500_1, _500_2가 자동으로 붙습니다.</p></div>`:''}<div class="property-head"><strong>${blockIcon(b.type)} &nbsp;${esc(blockType(b.type))} 편집</strong><span class="chip">${esc(b.id.slice(0,5))}</span></div>${isPosterTab()?`<div class="prop-group"><label class="field-label">자동 생성되는 배너 파일명</label><input class="field" id="propName" value="${esc(b.name)}" readonly></div>`:(b.type==='image'?'':inputHTML('propName',b.type==='gallery'?'제목 (비우면 숨김)':'블록 이름',b.name))}`;
 if(b.type==='image'){imageBlockSchema(b);const originalInfo=b.frameHeight?`현재 출력 크기: ${state.width} × ${Math.round(b.frameHeight)} px`:'현재 출력 크기: 원본 비율 기준 (가로 860px 고정)';
 s+=`<div class="poster-property-guide"><div class="poster-guide-symbol">⊞</div><div><b>사진 구도 편집</b><p>미리보기에서 사진을 드래그해 위치를 옮기고<br>모서리 손잡이를 끌어 확대·축소할 수 있습니다.<br>출력 프레임을 정사각형으로 만들면 배너처럼 빈 공간 없이 꽉 채워집니다.</p></div></div><div class="mini-actions poster-photo-buttons"><button type="button" id="propReplace">사진 불러오기 / 교체</button><button type="button" id="imageResetView">사진 구도 초기화</button><button type="button" id="imageSquareFrame">정사각형 1:1</button><button type="button" id="imageOriginalFrame">원본 비율</button></div><div class="poster-zoom-info">현재 확대 <strong id="imageZoomStatus">${Math.round(Number(b.zoom)||100)}%</strong> · ${originalInfo}</div><div class="prop-row">${inputHTML('propImageWidth','사진 박스 가로폭 (px)',b.frameWidth??state.width,'number',`min="180" max="${state.width}" step="10"`)}${inputHTML('propImageHeight','사진 박스 세로 높이 (px)',b.frameHeight??'', 'number','min="80" max="4000" placeholder="비워두면 원본 비율"')}<div class="prop-group"><label class="field-label" for="propName">블록 이름</label><input class="field" id="propName" value="${esc(b.name)}"></div></div><div class="prop-group"><label class="field-label" for="propImageAlign">사진 프레임 정렬</label><select class="field" id="propImageAlign"><option value="left" ${b.frameAlign==='left'?'selected':''}>왼쪽</option><option value="center" ${!b.frameAlign||b.frameAlign==='center'?'selected':''}>가운데</option><option value="right" ${b.frameAlign==='right'?'selected':''}>오른쪽</option></select></div><div class="prop-group df75-image-rotate"><strong>↻ 사진 회전</strong><div class="df75-rotate-row"><input id="df75ImageRotate" type="range" min="-180" max="180" step="1" value="${Number(b.rotation)||0}"><input id="df75ImageRotateNum" class="field" type="number" min="-180" max="180" step="1" value="${Number(b.rotation)||0}"><span>°</span></div><button type="button" id="df75ImageRotateReset" class="quick-btn">↺ 0° 초기화</button><p class="small-help">원본 비율은 유지하며 사진 박스 안에서 회전합니다.</p></div><div class="prop-group image-gap-editor"><strong>이미지 아래 간격</strong><label class="image-gap-check"><input type="checkbox" id="propUseDefaultGap" ${(b.useDefaultImageGap!==false)?'checked':''}> 기본 이미지 간격 사용 (${state.imageGap}px)</label>
<label class="field-label" for="propCustomGap">개별 간격 (px)</label><input class="field" id="propCustomGap" type="number" min="0" max="300" value="${b.customImageGap??state.imageGap}" ${(b.useDefaultImageGap!==false)?'disabled':''}>
<p class="small-help">기본 간격을 해제하면 이 이미지 뒤의 간격만 바뀝니다. 다음 블록이 없으면 간격은 출력하지 않습니다.</p></div>${posterToneHTML(b)}`;}
 if(b.type==='posterImage')s+=`<div class="poster-property-guide"><div class="poster-guide-symbol">⊞</div><div><b>사진 구도 편집</b><p>미리보기 사진을 클릭하고 끌어 위치 이동<br>모서리의 파란 손잡이를 끌어 확대·축소<br>사진 위 마우스 휠로도 확대할 수 있습니다.</p></div></div><div class="mini-actions poster-photo-buttons"><button type="button" id="propReplace">사진 불러오기 / 교체</button><button type="button" id="posterResetView">사진 구도 초기화</button></div><div class="poster-zoom-info">현재 확대 <strong id="posterZoomStatus">${Math.round(Number(b.zoom)||100)}%</strong> · 1000 × 1000 px · 원본 비율 유지, 빈 공간 없이 채우기</div><label class="poster-export-check"><input type="checkbox" id="propPosterSelected" ${(b.exportSelected!==false)?'checked':''}> 이 배너를 JPG 출력에 포함</label>${posterToneHTML(b)}`;
 if(b.type==='shape')s+=`<div class="prop-group"><strong>⬡ 도형 편집</strong><label class="field-label">도형 모양</label><select id="shapeType" class="field"><option value="rect" ${b.shape==='rect'?'selected':''}>사각형</option><option value="round" ${b.shape==='round'?'selected':''}>둥근 사각형</option><option value="ellipse" ${b.shape==='ellipse'?'selected':''}>원 / 타원</option><option value="triangle" ${b.shape==='triangle'?'selected':''}>삼각형</option><option value="line" ${b.shape==='line'?'selected':''}>가로선</option></select><div class="prop-row">${inputHTML('shapeHeight','높이 (px)',b.height,'number','min="50" max="1500"')}${inputHTML('shapeMargin','좌우 여백 (px)',b.margin,'number','min="0" max="350"')}</div><div class="prop-row"><div><label class="field-label">채우기 색</label><input id="shapeFill" type="color" class="color-input" value="${esc(b.fill)}"></div><div><label class="field-label">선 색</label><input id="shapeStroke" type="color" class="color-input" value="${esc(b.stroke)}"></div></div>${inputHTML('shapeStrokeWidth','선 굵기(px)',b.strokeWidth,'number','min="0" max="80"')}<label class="field-label">도형 속 문구 (선택)</label><input id="shapeContent" class="field" value="${esc(b.content||'')}"><p class="small-help">일반 텍스트 창도 따로 만들고 겹쳐 배치할 수 있습니다.</p></div>`;
 if(b.type==='spacer')s+=`<div class="prop-group spacer-properties"><label class="field-label" for="propSpacerHeight">여백 높이 (px)</label><input id="propSpacerHeight" class="field" type="number" min="1" max="3000" value="${b.height??36}"><label class="field-label" for="propSpacerBg">여백 배경색</label><input id="propSpacerBg" class="color-input" type="color" value="${esc(b.background||'#ffffff')}"><p class="small-help">이 블록 위치에 빈 공간을 삽입합니다. JPG 저장 시 선택한 배경색으로 채워집니다.</p></div>`;
 if(b.type==='text'){
  textSchema(b);const tx=b.textBox;
  s+=`<div class="text-mode-chooser"><strong>텍스트 작성 방식 선택</strong><div class="text-mode-buttons"><button type="button" data-text-mode="overlay" class="${b.textMode!=='direct'?'active':''}"><b>▣ 별도 텍스트 창</b><small>기존 방식 · 창을 이동하고 크기 조절</small></button><button type="button" data-text-mode="direct" class="${b.textMode==='direct'?'active':''}"><b>≡ 블록에 바로 입력</b><small>글자 크기에 딱 맞게 · 안쪽 여백 없음</small></button></div></div>${fontSelectHTML(b)}<div class="text-editor-guide"><strong>${b.textMode==='direct'?'블록 직접 입력':'텍스트 박스 직접 편집'}</strong><span>${b.textMode==='direct'?'글자를 클릭해 바로 수정합니다. 가로 860px 전체 폭에서 기본 가운데 정렬되며 높이만 자동으로 맞춥니다.':'블록 바깥 클릭: 블록 선택 · 텍스트 창 클릭: 글자 바로 수정'}</span><span>${b.textMode==='direct'?'자동 맞춤을 해제하면 다시 블록 크기와 여백을 직접 조절할 수 있습니다.':'⠿ 이동 손잡이 드래그: 텍스트 창 이동 · 8개 손잡이: 크기 조절 · Esc: 편집 종료'}</span></div>
 <div class="df1610-text-controls"><div class="prop-group"><label class="field-label">텍스트 내용</label><textarea id="propText" class="field" rows="3">${esc(b.content)}</textarea></div>
 <div class="prop-row">${inputHTML('propFont','글자 크기 (px)',b.fontSize,'number','min="10" max="140"')}
 <div class="prop-group"><label class="field-label">글자 색</label><input class="color-input" type="color" id="textColor" value="${esc(b.textColor)}"></div></div>
 <div class="prop-row">${inputHTML('propLineHeight','행간',b.lineHeight??1.65,'number','min="0.8" max="3" step="0.05"')}${inputHTML('propLetterSpacing','자간(px)',b.letterSpacing??0,'number','min="-5" max="20" step="0.1"')}</div><div class="prop-row">${inputHTML('propTextIndent','첫 줄 들여쓰기(px)',b.textIndent??0,'number','min="0" max="160" step="1"')}</div>
 <div class="prop-group"><label class="field-label">글자 정렬</label><select id="propAlign" class="field"><option value="left">왼쪽</option><option value="center">가운데</option><option value="right">오른쪽</option><option value="justify">양쪽 맞춤</option></select></div></div>
 <div class="text-size-properties" ${b.textMode==='direct'?`data-direct-text-sizing="true" data-auto-fit="${b.directAutoFit!==false}"`:''}><strong>${b.textMode==='direct'?'블록 전체 크기와 여백':'텍스트 상자 위치와 크기 (px)'}</strong><p class="small-help">텍스트 상자 크기는 블록과 독립적으로 줄일 수 있습니다. 내용이 블록 밖으로 늘어날 때만 블록 높이가 확장됩니다. 상자 테두리 선택 후 방향키 1회 = 1px 이동.</p><div class="prop-row">${inputHTML('textBoxX','가로 위치',Math.round(tx.x),'number','min="0"')}${inputHTML('textBoxY','세로 위치',Math.round(tx.y),'number','min="0"')}</div><div class="prop-row">${inputHTML('textBoxW','상자 가로',Math.round(tx.w),'number','min="60"')}${inputHTML('textBoxH','상자 세로',Math.round(tx.h),'number','min="36"')}</div>${inputHTML('textCanvasHeight','블록 전체 높이',Math.round(b.canvasHeight),'number','min="100" max="4000"')}</div>
 ${b.textMode==='direct'?`<label class="df-direct-autofit-control"><input id="directAutoFit" type="checkbox" ${b.directAutoFit!==false?'checked':''}> 출력 폭 860px 유지 · 글자 높이 자동 맞춤</label><label class="df-direct-autofit-control"><input id="directTight" type="checkbox" ${b.directTight!==false?'checked':''}> 위·아래 빈 공간 줄이기 (다음 텍스트와 딱 붙이기)</label><p class="small-help">글자 사이 행간은 유지하면서 블록 바깥쪽의 불필요한 여백만 줄입니다. 다음 블록과 완전히 붙이려면 전체 블록 간격도 0px로 설정하세요.</p>`:''}${b.textMode==='direct'&&b.directAutoFit===false?inputHTML('directTextPadding','블록 안쪽 여백 (px)',b.padding??0,'number','min="0" max="300"'):''}<div class="text-border-properties"><strong>▣ 텍스트 창 테두리</strong><div class="prop-row">${inputHTML('textBorderWidth','두께(px)',b.borderWidth??0,'number','min="0" max="30"')}<div class="prop-group"><label class="field-label">테두리 색</label><input id="textBorderColor" class="color-input" type="color" value="${esc(b.borderColor||'#1d65b5')}"></div></div><div class="prop-row">${inputHTML('textBorderRadius','둥근 모서리(px)',b.borderRadius??0,'number','min="0" max="120"')}<div class="prop-group"><label class="field-label">선 종류</label><select class="field" id="textBorderStyle"><option value="solid" ${b.borderStyle!=='dashed'?'selected':''}>실선</option><option value="dashed" ${b.borderStyle==='dashed'?'selected':''}>점선</option></select></div></div><p class="small-help">테두리는 미리보기와 최종 JPG에 같이 반영됩니다.</p></div>
 <div class="text-photo-properties"><strong>텍스트 블록 배경 사진</strong><div class="mini-actions"><button type="button" id="textPhotoUpload">${b.backgroundImage?'사진 교체':'＋ 사진 첨부'}</button>${b.backgroundImage?'<button type="button" id="textPhotoRemove">사진 제거</button>':''}</div><p class="small-help">사진은 블록 전체를 빈틈없이 채우며, 구도 조절 후에도 글자는 앞쪽 레이어에 유지됩니다.</p>
 <div class="prop-group"><strong>텍스트 블록 배경색</strong><label class="transparency-check"><input type="checkbox" id="textNoBackground" ${b.background===null?'checked':''}> 배경색 없음 (투명)</label><input class="color-input" id="textBackgroundColor" type="color" value="${esc(b.background||'#ffffff')}" ${b.background===null?'disabled':''}></div><div class="prop-group"><strong>텍스트 창 배경색</strong><label class="transparency-check"><input type="checkbox" id="textNoBoxBackground" ${b.boxBackground===null?'checked':''}> 배경색 없음 (기본)</label><input class="color-input" id="textBoxBackgroundColor" type="color" value="${esc(b.boxBackground||'#ffffff')}" ${b.boxBackground===null?'disabled':''}></div>
 ${b.backgroundImage?`<div class="text-photo-crop-editor"><strong>사진 크기와 구도</strong><button type="button" class="quick-btn text-photo-mode-btn" id="textPhotoEditMode">${state.textPhotoEditId===b.id?'✓ 사진 이동 완료 · 블록 잠금':'🔒 사진 잠금 해제 · 이동 모드'}</button><p class="small-help">기본은 잠금 상태라 블록을 위아래로 이동하기 쉽습니다. 사진 이동 모드에서만 사진을 드래그하며, 확대는 아래 슬라이더에서만 변경됩니다. 블록 배경을 더블클릭해도 잠금 전환이 가능합니다.</p><label class="field-label" for="textPhotoZoom">사진 확대 (100~500%)</label><div class="tone-inputs"><input id="textPhotoZoom" type="range" min="100" max="500" step="1" value="${Math.round(b.photoZoom)}"><input id="textPhotoZoomNum" class="tone-number" type="number" min="100" max="500" step="1" value="${Math.round(b.photoZoom)}"></div><div class="prop-row">${inputHTML('textPhotoPanX','사진 좌우 위치 (px)',Math.round(b.photoPanX),'number','step="1"')}${inputHTML('textPhotoPanY','사진 상하 위치 (px)',Math.round(b.photoPanY),'number','step="1"')}</div><button class="quick-btn" type="button" id="textPhotoResetView">↺ 사진 크기·위치 초기화</button></div><div class="prop-group"><label class="field-label">사진 불투명도</label><div class="tone-inputs"><input id="textPhotoOpacity" type="range" min="0" max="100" value="${Math.round(b.photoOpacity)}"><input id="textPhotoOpacityNum" class="tone-number" type="number" min="0" max="100" value="${Math.round(b.photoOpacity)}"></div></div>${posterToneHTML({adjustments:textPhotoTone(b)})}`:''}</div>`;
 }

 if(b.type==='banner'){
  s+=`<div class="prop-group"><label class="field-label" for="propBannerTemplate">배너 디자인 / 템플릿</label><select id="propBannerTemplate" class="field">${bannerTemplates.map(t=>`<option value="${t.id}" ${(b.template||'simple')===t.id?'selected':''}>${t.title}</option>`).join('')}</select><span class="small-help">템플릿을 변경하면 기존 문구가 해당 예시 문구로 교체됩니다.</span></div>`;
  s+=fontSelectHTML(b);
  if(!b.template||b.template==='simple')s+=`<div class="prop-group"><label class="field-label">배너 문구</label><textarea id="propText" class="field" rows="5">${esc(b.content)}</textarea></div>`;
  else s+=`<div class="prop-group"><label class="field-label">큰 제목</label><input class="field" id="propBannerHeading" value="${esc(b.heading||'')}"></div><div class="prop-group"><label class="field-label">보조 문구</label><textarea class="field" id="propBannerSubtitle" rows="2">${esc(b.subtitle||'')}</textarea></div><div class="gallery-item-header"><strong>배너 안내 항목 ${(b.items||[]).length}개</strong><button class="quick-btn" id="bannerAddItem">＋ 항목 추가</button></div><div class="banner-item-editor" id="bannerItems">${(b.items||[]).map((item,i)=>`<div class="banner-edit-card" data-banner-row="${i}"><div class="gallery-item-head"><strong>${i+1}번 안내</strong><div><button data-banner-up="${i}" title="위로 이동">↑</button><button data-banner-down="${i}" title="아래로 이동">↓</button><button data-banner-remove="${i}" title="항목 삭제">×</button></div></div><label>구분 / 뱃지<input class="field" data-banner-field="label" data-banner-index="${i}" value="${esc(item.label||'')}"></label><label>강조 문구<input class="field" data-banner-field="headline" data-banner-index="${i}" value="${esc(item.headline||'')}"></label><label>상세 설명<textarea class="field" data-banner-field="description" data-banner-index="${i}" rows="2">${esc(item.description||'')}</textarea></label></div>`).join('')}</div><div class="prop-group"><label class="field-label">하단 안내</label><textarea class="field" id="propBannerFooter" rows="2">${esc(b.footer||'')}</textarea></div>`;
  s+=`<div class="prop-row">${inputHTML('propFont','글자 크기',b.fontSize,'number','min="14" max="110"')}${inputHTML('propPadding','안쪽 여백',b.padding,'number','min="12" max="250"')}</div><div class="prop-row"><div class="prop-group"><label class="field-label">배너 배경</label><input type="color" id="propBackground" class="field" value="${esc(b.background||'#153c64')}"></div><div class="prop-group"><label class="field-label">글자 색상</label><input type="color" id="propForeground" class="field" value="${esc(b.foreground||'#ffffff')}"></div></div>`;
 }
 if(b.type==='table'){
  const styleOptions=[['infoCard','① 블랙 라벨형 · 참고 이미지 1'],['infoGrid','② 상품 정보 표 · 참고 이미지 2'],['minimal','모던 그레이'],['blue','네이비 블루'],['beige','따뜻한 베이지'],['dark','다크 헤더']];
  s+=`<div class="prop-group prominent-style-selector"><strong>표 디자인 선택</strong><p class="small-help">참고 사진 스타일을 먼저 고르고 표 데이터를 입력하세요.</p><div class="table-style-gallery" id="tableStyleGallery">${styleOptions.map(([k,v])=>`<button type="button" data-table-style="${k}" class="table-style-card ${b.style===k?'selected':''}"><span class="table-style-thumb ${k}"><i></i><i></i><i></i></span><span>${v}</span></button>`).join('')}</div><label class="field-label">스타일 전체 목록</label><select class="field" id="propStyle">${styleOptions.map(([k,v])=>`<option value="${k}"${b.style===k?' selected':''}>${v}</option>`).join('')}</select></div>${tableExcelImportHTML(b)}${fontSelectHTML(b)}<div class="prop-group df-table-width-property"><strong>▤ 표 전체 가로폭</strong><div class="df-table-width-controls"><input id="dfTableWidthRange" type="range" min="260" max="836" step="1" value="${Math.max(260,Math.min(836,Number(b.tableWidth)||Math.round(state.width*.91)))}"><input id="dfTableWidthValue" class="field" type="number" min="260" max="836" step="1" value="${Math.max(260,Math.min(836,Number(b.tableWidth)||Math.round(state.width*.91)))}"><span>px</span></div><p class="small-help">미리보기 표의 오른쪽 파란색 손잡이로도 표 전체 폭을 조절할 수 있습니다. 열 제목의 경계선을 드래그하면 열 너비가 바뀝니다. 저장되는 원본 페이지 폭은 860px로 유지됩니다.</p></div><div class="prop-row">${inputHTML('propFont','글자 크기',b.fontSize,'number','min="11" max="64"')}${inputHTML('propPadding','셀 내부 여백',b.pad,'number','min="4" max="50"')}</div>
   <div class="prop-group table-edge-border-options"><strong>테두리 디자인</strong><label class="field-label" for="tableGridLineWidth">표 내부 구분선 두께 (px)</label><div class="df-gridline-controls"><input id="tableGridLineWidth" type="range" min="0.5" max="6" step="0.5" value="${Math.max(.5,Math.min(6,Number(b.gridLineWidth)||1))}"><input id="tableGridLineWidthNum" class="field" type="number" min="0.5" max="6" step="0.5" value="${Math.max(.5,Math.min(6,Number(b.gridLineWidth)||1))}"></div><label class="field-label" for="tableHeaderEdgeWidth">제목/헤더 굵은선 두께 (px)</label><div class="df-gridline-controls"><input id="tableHeaderEdgeWidth" type="range" min="0" max="10" step="0.5" value="${Math.max(0,Math.min(10,Number(b.headerEdgeWidth) || (b.style==='infoGrid'?2.8:2)))}"><input id="tableHeaderEdgeWidthNum" class="field" type="number" min="0" max="10" step="0.5" value="${Math.max(0,Math.min(10,Number(b.headerEdgeWidth) || (b.style==='infoGrid'?2.8:2)))}"></div><label class="field-label" for="tableBottomEdgeWidth">맨 아래 끝선 두께 (px)</label><div class="df-gridline-controls"><input id="tableBottomEdgeWidth" type="range" min="0" max="10" step="0.5" value="${Math.max(0,Math.min(10,Number(b.bottomEdgeWidth) || (b.style==='infoGrid'?3:2)))}"><input id="tableBottomEdgeWidthNum" class="field" type="number" min="0" max="10" step="0.5" value="${Math.max(0,Math.min(10,Number(b.bottomEdgeWidth) || (b.style==='infoGrid'?3:2)))}"></div><p class="small-help">기본 1px · 굵은 선은 2~3px 권장 · 헤더 굵은선과 마지막 끝선도 따로 조절됩니다. 미리보기와 JPG에 모두 적용됩니다.</p><label><input type="checkbox" id="tableNoOuterVertical" ${b.noOuterVerticalBorders?'checked':''}> 양쪽 바깥 세로줄 숨기기</label><p class="small-help">왼쪽·오른쪽 외곽 세로선만 제외하고 내부 구분선과 가로선은 유지합니다.</p></div><div class="prop-group"><div class="table-data-title"><label class="field-label">표 데이터 <small>(${b.columns.length}열 × ${b.rows.length}행)</small></label><span class="subtle">엑셀처럼 직접 수정</span></div>
   <div class="table-row-toolbar"><strong id="selectedRowLabel">${selectedTableRow(b)+1}행 선택</strong><button id="insertBeforeRow">＋ 위에 행</button><button id="insertAfterRow">＋ 아래에 행</button><button id="deleteSelectedRow" class="table-danger">행 삭제</button></div>
   <div class="table-sort-toolbar"><label>정렬 열 <select id="sortColumn" class="field">${b.columns.map((c,i)=>`<option value="${i}"${state.tableUI.selectedCol===i?' selected':''}>${esc(c)}</option>`).join('')}</select></label><button id="sortAsc">↑ 오름차순</button><button id="sortDesc">↓ 내림차순</button></div>
   <div class="df-table-header-controls" id="tableHeaderFormatControls"></div><div class="table-column-font-controls" id="tableColumnFontControls"></div><div class="df-table-format-workbench"><strong>서식 일괄 적용</strong><p class="small-help">아래 표의 행 번호 옆 □를 체크한 후 [선택 행에 적용]을 누르세요. 열 전체는 아래 ‘열별 글자 서식’에서 바꿀 수 있습니다.</p><div class="df-batch-line"><label>글꼴<select id="batchTableFont" class="field">${fontOptions(b.fontFamily||'default')}</select></label><label>크기(px)<input id="batchTableSize" class="field" type="number" min="8" max="100" value="${Number(b.fontSize)||24}"></label></div><div class="df-batch-line"><label>굵기<select id="batchTableWeight" class="field">${[[100,'Thin'],[300,'Light'],[400,'Regular'],[500,'Medium'],[600,'SemiBold'],[700,'Bold'],[800,'ExtraBold'],[900,'Black']].map(([n,name])=>`<option value="${n}" ${n===400?'selected':''}>${name}</option>`).join('')}</select></label><label>글자색<input id="batchTableColor" type="color" value="${b.textColor&&/^#[a-f0-9]{6}$/i.test(b.textColor)?esc(b.textColor):'#26374b'}"></label></div><label class="df-batch-underline"><input id="batchTableUnderline" type="checkbox"> 밑줄</label><div class="df-batch-actions"><button type="button" id="tableSelectAllRows">전체 행 선택</button><button type="button" id="tableClearSelectedRows">선택 해제</button><button type="button" id="tableApplySelectedRows">✓ 선택 행에 적용</button><button type="button" id="tableApplyAllRows">전체 행에 적용</button></div><small id="tableBatchSelectedCount">선택한 행 0개</small></div><div class="table-edit-scroll" id="tableEditArea"></div><div class="mini-actions"><button id="addRow">＋ 맨 아래 행</button><button id="addCol">＋ 열 추가</button><button id="fitAllColumns">↔ 전체 열 자동 맞춤</button></div>
   <span class="small-help">행 번호를 클릭해 선택 후 원하는 위치에 삽입 · 열의 경계를 드래그하거나 px 입력 · 정렬은 한 열을 기준으로 전체 행이 함께 이동합니다.</span></div><div class="prop-group"><label class="field-label">표 아래 설명</label><textarea class="field" id="propFootnote" rows="2">${esc(b.footnote||'')}</textarea></div>`;
 }
 if(b.type==='gallery')s+=`${galleryTitlePropsHTML(b)}<details class="gallery-body-font-default"><summary>▤ 사진 아래 항목의 기본 글꼴 (고급)</summary>${fontSelectHTML(b)}</details><div class="gallery-mode-group"><label class="field-label">사진 + 규격표 배치 방식</label><div class="gallery-layout-buttons"><button id="galleryBelow" class="${b.layout!=='beside'?'chosen':''}">▥ 사진 아래 규격</button><button id="galleryBeside" class="${b.layout==='beside'?'chosen':''}">▤ 사진 옆 규격</button></div><p class="prop-note">옆 배치는 사진과 설명을 한 행에 배치하고, 행 사이 여백을 최소화합니다.</p></div><div class="prop-group gallery-text-align-group"><label class="field-label">사진+규격표 텍스트 정렬</label><div class="gallery-align-buttons" role="group" aria-label="텍스트 정렬"><button type="button" data-gallery-text-align="left" class="${(b.galleryTextAlign||'left')==='left'?'chosen':''}" title="왼쪽 정렬">☰ 왼쪽</button><button type="button" data-gallery-text-align="center" class="${b.galleryTextAlign==='center'?'chosen':''}" title="가운데 정렬">≡ 가운데</button><button type="button" data-gallery-text-align="right" class="${b.galleryTextAlign==='right'?'chosen':''}" title="오른쪽 정렬">☷ 오른쪽</button><button type="button" data-gallery-text-align="justify" class="${b.galleryTextAlign==='justify'?'chosen':''}" title="문단 양쪽 맞춤">☷ 양쪽맞춤</button></div><p class="small-help">전체 항목 기본 정렬입니다. 아래 '표시 항목 구성'에서 상품명·옵션·사이즈 각각 다른 정렬도 지정할 수 있습니다. 미리보기에서 글자를 누르면 직접 수정하고 일부를 드래그해 개별 서식을 변경할 수 있습니다.</p></div><div class="prop-row">${inputHTML('galleryColumns','아래 배치 열 수',b.columnsCount||4,'number','min="1" max="8"')}</div><div class="prop-row">${inputHTML('galleryRowGap','행 사이 간격(px)',b.rowGap??8,'number','min="0" max="80"')}${inputHTML('galleryColumnGap','열 사이 간격(px)',b.photoColumnGap??14,'number','min="0" max="80" step="1"')}</div><p class="small-help">열 간격을 0px로 설정하면 같은 줄의 사진이 서로 맞닿습니다. 옆 배치에서는 사진과 설명 사이 간격에도 적용됩니다.</p><div class="prop-group"><label class="field-label">사진 표시 방식</label><select id="galleryImageFit" class="field"><option value="cover" ${(b.imageFit||'cover')==='cover'?'selected':''}>빈 공간 없이 채우기 (일부 잘림)</option><option value="contain" ${b.imageFit==='contain'?'selected':''}>사진 전체 보이기 (여백 가능)</option></select></div></div><div class="gallery-photo-design prop-group"><strong>사진 표시와 프레임 비율</strong><label class="gallery-photo-only-toggle"><input type="checkbox" id="galleryPhotoOnly" ${b.photoOnly===true?'checked':''}> <span><b>사진만 표시</b><small>제목·상품명·옵션·사이즈를 숨기고 사진만 출력 (값은 보존)</small></span></label><label class="gallery-show-title-toggle"><input type="checkbox" id="galleryShowTitle" ${b.galleryShowTitle!==false?'checked':''} ${b.photoOnly===true?'disabled':''}> 제목 표시</label><label class="field-label" for="galleryAspectPreset">모든 사진의 기본 박스 비율</label><select id="galleryAspectPreset" class="field"><option value="legacy" ${galleryAspectPreset(b)==='legacy'?'selected':''}>기존 프로젝트 비율 유지</option><option value="square" ${galleryAspectPreset(b)==='square'?'selected':''}>정사각형 1:1</option><option value="wide43" ${galleryAspectPreset(b)==='wide43'?'selected':''}>가로형 4:3</option><option value="wide169" ${galleryAspectPreset(b)==='wide169'?'selected':''}>가로형 16:9</option><option value="tall34" ${galleryAspectPreset(b)==='tall34'?'selected':''}>세로형 3:4</option><option value="tall916" ${galleryAspectPreset(b)==='tall916'?'selected':''}>세로형 9:16</option><option value="custom" ${galleryAspectPreset(b)==='custom'?'selected':''}>직접 지정</option></select><div class="gallery-aspect-fields"><label>가로 비율<input class="field" id="galleryAspectW" type="number" min="1" max="2000" step="1" value="${Number(b.photoAspectW)>0?Number(b.photoAspectW):1}"></label><span>:</span><label>세로 비율<input class="field" id="galleryAspectH" type="number" min="1" max="2000" step="1" value="${Number(b.photoAspectH)>0?Number(b.photoAspectH):1}"></label></div><p class="small-help">예: 16:9 또는 4:5. 사진은 상자에 맞춰 표시되며 ‘사진 전체 보이기’를 선택하면 잘리지 않습니다. 각 사진 아래에서도 비율을 다르게 설정할 수 있습니다.</p></div><div class="gallery-import-tools"><div class="gallery-import-heading"><strong>엑셀 · 사진 일괄 연결</strong><span class="chip">NEW</span></div><div class="gallery-import-actions"><button id="galleryImportExcel" class="quick-btn" type="button">▤ 엑셀로 항목 채우기</button><button id="galleryBatchPhotos" class="quick-btn" type="button">▧ 사진 여러 장 올리기</button></div><p class="small-help">엑셀 A·B·C열을 확인한 뒤 번호·상품명·규격 등 용도를 자유롭게 연결합니다. 사진 일괄 업로드 시 파일 순서를 확인한 후 1번 항목부터 차례대로 연결합니다.</p><div id="galleryPhotoQueue"></div></div><div class="gallery-schema"><div class="gallery-schema-head"><strong>표시 항목 구성 <small>모든 사진에 공통 적용</small></strong><button id="galleryAddField" class="quick-btn" type="button">＋ 표시 항목 추가</button></div><p class="small-help">'표시'를 끄면 해당 내용은 보존하고 미리보기·JPG에서만 숨깁니다. ×는 해당 항목을 완전히 삭제합니다. ≡ 손잡이로 순서를 변경할 수 있습니다.</p><div id="galleryFieldsEditor" class="gallery-fields-editor"></div></div><div class="gallery-item-header"><strong>사진과 규격 항목 · ${(b.items||[]).length}개</strong><button id="addGalleryItem" class="quick-btn">＋ 사진 항목 추가</button></div><div id="galleryItems" class="gallery-items"></div><div class="gallery-item-footer"><button id="addGalleryItemBottom" class="quick-btn" type="button">＋ 항목 추가</button></div><p class="small-help">사진의 비율은 유지됩니다. 빈 공간 없이 채우기를 선택하면 사진 가장자리가 잘릴 수 있으므로 항목별 사진 위치를 선택할 수 있습니다.</p>`;
 if(['text','gallery','table','banner','shape'].includes(b.type))s+=textStylePanel(b);
 el.innerHTML=s;
 bindTextStylePanel(b);
 $('propName').addEventListener('input',e=>{b.name=e.target.value;if(b.type==='gallery')b.galleryTitleRichHtml='';renderList();schedulePreview()});
 if($('propFamily'))$('propFamily').onchange=e=>{b.fontFamily=e.target.value;const manual=$('manualPcFont');if(manual)manual.value=e.target.value.startsWith('pcfont:')?e.target.value.slice(7):'';schedulePreview()};
 if($('propFontWeight'))$('propFontWeight').onchange=e=>{b.fontWeight=Number(e.target.value)||600;if(b.type==='text'&&b.textMode==='direct'&&b.directAutoFit!==false)directFitText(b);schedulePreview()};
 if($('propLineHeight'))$('propLineHeight').oninput=e=>{b.lineHeight=Math.max(.8,Math.min(3,Number(e.target.value)||1.65));if(b.type==='text'&&b.textMode==='direct'&&b.directAutoFit!==false)directFitText(b);schedulePreview()};
 if($('propLetterSpacing'))$('propLetterSpacing').oninput=e=>{b.letterSpacing=Math.max(-5,Math.min(20,Number(e.target.value)||0));if(b.type==='text'&&b.textMode==='direct'&&b.directAutoFit!==false)directFitText(b);schedulePreview()};
 if($('propTextIndent'))$('propTextIndent').oninput=e=>{b.textIndent=Math.max(0,Math.min(160,Number(e.target.value)||0));if(b.type==='text'&&b.textMode==='direct'&&b.directAutoFit!==false)directFitText(b);schedulePreview()};
 bindPcFontTools(b);
 if(b.type==='image'){
  imageBlockSchema(b);
  $('propReplace').onclick=()=>{state.replaceImageId=b.id;$('fileImages').multiple=false;$('fileImages').click()};
  $('imageResetView').onclick=()=>{b.zoom=100;b.panX=0;b.panY=0;renderProps();queueImageCanvasUpdate(b)};
  for(const id of ['df75ImageRotate','df75ImageRotateNum']){const input=$(id);if(input)input.oninput=e=>{const degrees=Math.max(-180,Math.min(180,Number(e.target.value)||0));b.rotation=degrees;for(const peer of ['df75ImageRotate','df75ImageRotateNum'])if($(peer)&&$(peer)!==e.target)$(peer).value=degrees;queueImageCanvasUpdate(b)}}
  if($('df75ImageRotateReset'))$('df75ImageRotateReset').onclick=()=>{b.rotation=0;renderProps();queueImageCanvasUpdate(b)};
  $('imageSquareFrame').onclick=()=>{b.frameHeight=b.frameWidth||state.width;renderProps();schedulePreview()};
  $('imageOriginalFrame').onclick=()=>{b.frameHeight=null;renderProps();schedulePreview()};
  if($('propImageWidth'))$('propImageWidth').onchange=e=>{b.frameWidth=Math.max(180,Math.min(Number(state.width)||860,Number(e.target.value)||Number(state.width)||860));renderProps();schedulePreview()};
  $('propImageHeight').onchange=e=>{const v=String(e.target.value).trim();b.frameHeight=v===''?null:Math.max(80,Math.min(4000,Number(v)||0));renderProps();schedulePreview()};
  if($('propImageAlign'))$('propImageAlign').onchange=e=>{b.frameAlign=e.target.value;schedulePreview()};
  $('propUseDefaultGap').onchange=e=>{b.useDefaultImageGap=e.target.checked;if(!e.target.checked){b.customImageGap=0;const gapInput=$('propCustomGap');if(gapInput)gapInput.value='0';}$('propCustomGap').disabled=e.target.checked;schedulePreview()};
  $('propCustomGap').oninput=e=>{if(e.target.value==='')return;b.customImageGap=Math.max(0,Math.min(300,Number(e.target.value)||0));schedulePreview()};
 }
 if(isPosterTab()){if($('propPosterAdd'))$('propPosterAdd').onclick=addPosterFromUI;const base=$('posterBaseName');if(base)base.oninput=e=>{setPosterBaseName(e.target.value);syncPosterNameUI()}}
 if(b.type==='posterImage'){
  $('propReplace').onclick=()=>{state.replaceImageId=b.id;$('fileImages').multiple=false;$('fileImages').click()};
  $('posterResetView').onclick=()=>{b.zoom=100;b.panX=0;b.panY=0;b.posX=0;b.posY=0;renderProps();queuePosterCanvasUpdate(b)};
  $('propPosterSelected').onchange=e=>{b.exportSelected=e.target.checked;syncPosterSelectionUI()};
 }
 if(b.type==='image'||b.type==='posterImage'||(b.type==='text'&&b.backgroundImage)){
  const updateAdjustmentPreview=()=>b.type==='posterImage'?queuePosterCanvasUpdate(b):schedulePreview();
  const toneTarget=b.type==='text'?{adjustments:b.photoAdjustments}:b;
  const syncTone=(key,val,commit=false)=>{
   const field=posterToneFields.find(f=>f.key===key);if(!field)return;
   const numeric=Number(val);if(!Number.isFinite(numeric))return;
   const step=Number(field.step)||1;
   let num=Math.round(Math.max(Number(field.min),Math.min(Number(field.max),numeric))/step)*step;
   num=Number(num.toFixed(field.key==='exposure'?2:0));
   posterTone(toneTarget)[key]=num;
   if(b.type==='text')b.photoAdjustments=toneTarget.adjustments;
   const range=el.querySelector(`[data-tone="${key}"]`),input=el.querySelector(`[data-tone-number="${key}"]`);
   if(range)range.value=String(num);
   if(input&&(commit||document.activeElement!==input))input.value=key==='exposure'?num.toFixed(2):String(num);
   updateAdjustmentPreview();
  };
  el.querySelectorAll('[data-tone]').forEach(sl=>sl.addEventListener('input',()=>syncTone(sl.dataset.tone,sl.value)));
  el.querySelectorAll('[data-tone-number]').forEach(inp=>{
   inp.addEventListener('change',()=>syncTone(inp.dataset.toneNumber,inp.value,true));
   inp.addEventListener('keydown',e=>{if(e.key==='Enter'){syncTone(inp.dataset.toneNumber,inp.value,true);inp.blur()}});
  });
  $('posterResetColor').onclick=()=>{const target=b.type==='text'?b.photoAdjustments:(b.adjustments={});for(const f of posterToneFields)target[f.key]=0;if(b.type==='text')b.photoAdjustments=target;renderProps();updateAdjustmentPreview()};
 }
 if(b.type==='shape'){[['shapeType','shape'],['shapeFill','fill'],['shapeStroke','stroke'],['shapeContent','content'],['shapeHeight','height'],['shapeMargin','margin'],['shapeStrokeWidth','strokeWidth']].forEach(([id,key])=>{const el=$(id);if(!el)return;el.addEventListener((id==='shapeType'?'change':'input'),e=>{b[key]=['height','margin','strokeWidth'].includes(key)?Number(e.target.value)||0:e.target.value;schedulePreview()})})}
 if(b.type==='spacer'){
  $('propSpacerHeight').oninput=e=>{if(e.target.value==='')return;b.height=Math.max(1,Math.min(3000,Number(e.target.value)||1));schedulePreview()};
  if($('propSpacerBg'))$('propSpacerBg').oninput=e=>{b.background=e.target.value||'#ffffff';schedulePreview()};
 }
 if(b.type==='text'){
  document.querySelectorAll('[data-text-mode]').forEach(btn=>btn.onclick=()=>{const mode=btn.dataset.textMode;if(b.textMode===mode)return;b.textMode=mode;if(mode==='direct'){b.directAutoFit=true;b.padding=0;directFitText(b)}else{b.canvasHeight=Math.max(260,Number(b.canvasHeight)||0,Math.ceil((b.textBox?.y||0)+(b.textBox?.h||160)+18));textSchema(b)}state.textPhotoEditId=null;renderProps();schedulePreview();toast(mode==='direct'?'블록에 바로 입력하는 방식으로 변경했습니다.':'별도 텍스트 창 방식으로 변경했습니다.','success')});
  if($('directAutoFit'))$('directAutoFit').onchange=e=>{b.directAutoFit=e.target.checked;if(e.target.checked){b.padding=0;directFitText(b)}renderProps();schedulePreview()};
  if($('directTight'))$('directTight').onchange=e=>{b.directTight=e.target.checked;if(b.directAutoFit!==false)directFitText(b);renderProps();schedulePreview()};
  if($('directTextPadding'))$('directTextPadding').onchange=e=>{b.padding=Math.max(0,Math.min(300,Number(e.target.value)||0));schedulePreview()};
  const updateText=()=>{schedulePreview()};
  const borderIds=[['textBorderWidth','borderWidth',0,30],['textBorderRadius','borderRadius',0,120]];borderIds.forEach(([id,prop,min,max])=>{const el=$(id);if(el)el.oninput=e=>{b[prop]=Math.max(min,Math.min(max,Number(e.target.value)||0));schedulePreview()}});if($('textBorderColor'))$('textBorderColor').oninput=e=>{b.borderColor=e.target.value;schedulePreview()};if($('textBorderStyle'))$('textBorderStyle').onchange=e=>{b.borderStyle=e.target.value;schedulePreview()};
  $('textColor').oninput=e=>{b.textColor=e.target.value;updateText()};
  $('textBackgroundColor').oninput=e=>{b.background=e.target.value;updateText()};
  $('textNoBackground').onchange=e=>{b.background=e.target.checked?null:$('textBackgroundColor').value;$('textBackgroundColor').disabled=e.target.checked;updateText()};
  $('textBoxBackgroundColor').oninput=e=>{b.boxBackground=e.target.value;updateText()};
  $('textNoBoxBackground').onchange=e=>{b.boxBackground=e.target.checked?null:$('textBoxBackgroundColor').value;$('textBoxBackgroundColor').disabled=e.target.checked;updateText()};
  $('textPhotoUpload').onclick=()=>{state.textBackgroundTargetId=b.id;$('fileTextBackground').click()};
  if($('textPhotoRemove'))$('textPhotoRemove').onclick=()=>{b.backgroundImage='';b.backgroundFilename='';renderProps();updateText()};
  const changeBox=(field,amount)=>{if(amount==='')return;const n=Number(amount);if(!Number.isFinite(n))return;b.textBox[field]=n;if(field==='h'||field==='y')fitTextBlockHeight(b);textSchema(b);updateText()};
  for(const [id,field] of [['textBoxX','x'],['textBoxY','y'],['textBoxW','w'],['textBoxH','h']])$(id).onchange=e=>{changeBox(field,e.target.value);renderProps()};
  $('textCanvasHeight').onchange=e=>{if(!Number.isFinite(+e.target.value))return;b.canvasHeight=Math.max(100,Math.min(4000,+e.target.value));textSchema(b);renderProps();updateText()};
  if($('textPhotoZoom')){
   $('textPhotoEditMode').onclick=()=>{state.textPhotoEditId=state.textPhotoEditId===b.id?null:b.id;document.querySelectorAll('.text-transform-unit').forEach(x=>x.classList.toggle('is-photo-editing',state.textPhotoEditId===x.dataset.blockId));$('textPhotoEditMode').textContent=state.textPhotoEditId===b.id?'✓ 사진 이동 완료 · 블록 잠금':'🔒 사진 잠금 해제 · 이동 모드';};
   const changePhotoZoom=(value,commit=false)=>{
    const n=Number(value);if(!Number.isFinite(n))return;
    b.photoZoom=Math.round(Math.max(100,Math.min(500,n)));
    $('textPhotoZoom').value=b.photoZoom;
    if(commit||document.activeElement!==$('textPhotoZoomNum'))$('textPhotoZoomNum').value=b.photoZoom;
    queueTextPhotoCanvasUpdate(b);
   };
   $('textPhotoZoom').oninput=e=>changePhotoZoom(e.target.value);
   $('textPhotoZoomNum').onchange=e=>changePhotoZoom(e.target.value,true);
   $('textPhotoZoomNum').onkeydown=e=>{if(e.key==='Enter'){changePhotoZoom(e.target.value,true);e.target.blur()}};
   for(const [id,field] of [['textPhotoPanX','photoPanX'],['textPhotoPanY','photoPanY']]){
    const el=$(id);if(el)el.onchange=e=>{const n=Number(e.target.value);if(!Number.isFinite(n))return;b[field]=n;queueTextPhotoCanvasUpdate(b);};
   }
   $('textPhotoResetView').onclick=()=>{b.photoZoom=100;b.photoPanX=0;b.photoPanY=0;$('textPhotoZoom').value=100;$('textPhotoZoomNum').value=100;$('textPhotoPanX').value=0;$('textPhotoPanY').value=0;queueTextPhotoCanvasUpdate(b)};
  }
  if($('textPhotoOpacity')){
   const setOpacity=(v)=>{b.photoOpacity=Math.max(0,Math.min(100,Number(v)||0));$('textPhotoOpacity').value=b.photoOpacity;$('textPhotoOpacityNum').value=b.photoOpacity;updateText()};
   $('textPhotoOpacity').oninput=e=>setOpacity(e.target.value);
   $('textPhotoOpacityNum').onchange=e=>setOpacity(e.target.value);
  }
 }
 if(b.type==='text'||b.type==='banner'){
  if($('propText'))$('propText').oninput=e=>{b.content=e.target.value;b.richHtml=null;schedulePreview()};
  if($('propAlign')){$('propAlign').value=b.align||'left';$('propAlign').onchange=e=>{b.align=e.target.value;schedulePreview()}}
 }
 if(b.type==='banner'){
  $('propBannerTemplate').onchange=e=>{const oldId=b.id,wasHidden=b.hidden,template=bannerNew(e.target.value);Object.keys(b).forEach(k=>delete b[k]);Object.assign(b,template,{id:oldId,hidden:wasHidden});renderList();renderProps();schedulePreview()};
  if($('propBannerHeading'))$('propBannerHeading').oninput=e=>{b.heading=e.target.value;schedulePreview()};
  if($('propBannerSubtitle'))$('propBannerSubtitle').oninput=e=>{b.subtitle=e.target.value;schedulePreview()};
  if($('propBannerFooter'))$('propBannerFooter').oninput=e=>{b.footer=e.target.value;schedulePreview()};
  if($('bannerAddItem'))$('bannerAddItem').onclick=()=>{b.items=b.items||[];b.items.push({label:'새 혜택',headline:'강조 문구를 입력하세요',description:'설명 문구를 입력하세요'});renderProps();schedulePreview()};
  if($('bannerItems')){
   $('bannerItems').oninput=e=>{const i=Number(e.target.dataset.bannerIndex),field=e.target.dataset.bannerField;if(field&&b.items[i]){b.items[i][field]=e.target.value;schedulePreview()}};
   $('bannerItems').onclick=e=>{const btn=e.target.closest('button');if(!btn)return;const d=btn.dataset,idx=Number(d.bannerUp??d.bannerDown??d.bannerRemove);if(!Number.isInteger(idx)||idx<0)return;if(d.bannerRemove!==undefined){if(b.items.length<=1){toast('안내 항목은 하나 이상 필요합니다.','error');return}b.items.splice(idx,1)}else if(d.bannerUp!==undefined)swapArray(b.items,idx,idx-1);else if(d.bannerDown!==undefined)swapArray(b.items,idx,idx+1);renderProps();schedulePreview()};
  }
  $('propBackground').oninput=e=>{b.background=e.target.value;schedulePreview()};
  $('propForeground').oninput=e=>{b.foreground=e.target.value;schedulePreview()};
 }
 if(b.type==='table'){
  const excelBtn=$('propImportTableExcel');if(excelBtn)excelBtn.onclick=openExcelForCurrentTable;
  $('propStyle').onchange=e=>{b.style=e.target.value;if(['infoCard','infoGrid'].includes(b.style)&&b.name==='제품 규격표')b.name='상품 정보';renderProps();renderList();schedulePreview()};document.querySelectorAll('[data-table-style]').forEach(btn=>btn.onclick=()=>{b.style=btn.dataset.tableStyle;if(['infoCard','infoGrid'].includes(b.style)&&b.name==='제품 규격표')b.name='상품 정보';renderProps();renderList();schedulePreview()});$('propFootnote').oninput=e=>{b.footnote=e.target.value;schedulePreview()};ensureTableWidths(b);renderTableEditor(b);renderTableHeaderFormatControls(b);renderTableColumnFormatControls(b);bindTableBulkStyle(b);
  for(const id of ['dfTableWidthRange','dfTableWidthValue']){const input=$(id);if(input)input.oninput=e=>{const width=Math.max(260,Math.min(Math.min(836,state.width-24),Number(e.target.value)||782));b.tableWidth=width;for(const k of ['dfTableWidthRange','dfTableWidthValue']){const other=$(k);if(other&&other!==input)other.value=String(width)}schedulePreview()};}
  $('tableNoOuterVertical').onchange=e=>{b.noOuterVerticalBorders=e.target.checked;schedulePreview()};
  for(const id of ['tableGridLineWidth','tableGridLineWidthNum']){const el=$(id);if(!el)continue;el.oninput=e=>{b.gridLineWidth=Math.max(.5,Math.min(6,Number(e.target.value)||1));const a=$('tableGridLineWidth'),n=$('tableGridLineWidthNum');if(a)a.value=String(b.gridLineWidth);if(n)n.value=String(b.gridLineWidth);schedulePreview()}}
  for(const id of ['tableHeaderEdgeWidth','tableHeaderEdgeWidthNum']){const el=$(id);if(!el)continue;el.oninput=e=>{b.headerEdgeWidth=Math.max(0,Math.min(10,Number(e.target.value)||0));const a=$('tableHeaderEdgeWidth'),n=$('tableHeaderEdgeWidthNum');if(a)a.value=String(b.headerEdgeWidth);if(n)n.value=String(b.headerEdgeWidth);schedulePreview()}}
  for(const id of ['tableBottomEdgeWidth','tableBottomEdgeWidthNum']){const el=$(id);if(!el)continue;el.oninput=e=>{b.bottomEdgeWidth=Math.max(0,Math.min(10,Number(e.target.value)||0));const a=$('tableBottomEdgeWidth'),n=$('tableBottomEdgeWidthNum');if(a)a.value=String(b.bottomEdgeWidth);if(n)n.value=String(b.bottomEdgeWidth);schedulePreview()}}
  $('addRow').onclick=()=>insertTableRow(b,b.rows.length);
  $('insertBeforeRow').onclick=()=>insertTableRow(b,selectedTableRow(b));
  $('insertAfterRow').onclick=()=>insertTableRow(b,selectedTableRow(b)+1);
  $('deleteSelectedRow').onclick=()=>deleteTableRow(b,selectedTableRow(b));
  $('addCol').onclick=()=>{b.columns.push('새 항목');b.columnWidths.push(150);ensureTableColumnFormats(b);b.columnFormats[b.columns.length-1]={};b.headerFormats=b.headerFormats||[];b.headerFormats[b.columns.length-1]={};b.rows.forEach(r=>r.push(''));tableStructureChanged(b,selectedTableRow(b))};
  $('fitAllColumns').onclick=()=>{b.columnWidths=b.columns.map((_,j)=>fitColumnWidth(b,j));renderTableEditor(b);schedulePreview();toast('모든 열을 데이터 길이에 맞췄습니다.','success')};
  $('sortAsc').onclick=()=>sortTableRows(b,$('sortColumn').value,'asc');$('sortDesc').onclick=()=>sortTableRows(b,$('sortColumn').value,'desc');
 }
 if(b.type==='gallery'){
  document.querySelectorAll('[data-gallery-title-align]').forEach(button=>button.onclick=()=>{window.dfApplyGalleryTitleStyle?.(b,'align',button.dataset.galleryTitleAlign);renderProps();schedulePreview()});
  for(const [id,property] of [['galleryHeadingFamily','fontFamily'],['galleryHeadingSize','fontSize'],['galleryHeadingWeight','fontWeight'],['galleryHeadingColor','color'],['galleryHeadingLineHeight','lineHeight'],['galleryHeadingLetterSpacing','letterSpacing'],['galleryHeadingIndent','textIndent']]){
   const el=$(id);if(!el)continue;
   const apply=()=>{if(el.value==='')return;if(window.dfApplyGalleryTitleStyle?.(b,property,el.value))schedulePreview()};
   el.addEventListener(el.type==='number'?'change':'input',apply);
  }
  $('galleryBelow').onclick=()=>{b.layout='below';renderProps();schedulePreview()};
  $('galleryBeside').onclick=()=>{b.layout='beside';renderProps();schedulePreview()};
  document.querySelectorAll('[data-gallery-text-align]').forEach(button=>button.onclick=()=>{b.galleryTextAlign=button.dataset.galleryTextAlign;renderProps();schedulePreview()});
  $('galleryColumns').onchange=e=>{b.columnsCount=Math.max(1,Math.min(8,Number(e.target.value)||4));e.target.value=b.columnsCount;schedulePreview()};
  $('galleryRowGap').oninput=e=>{if(e.target.value==='')return;b.rowGap=Math.max(0,Math.min(80,Number(e.target.value)||0));schedulePreview()};
  $('galleryColumnGap').oninput=e=>{if(e.target.value==='')return;b.photoColumnGap=Math.max(0,Math.min(80,Number(e.target.value)||0));schedulePreview()};
  $('galleryImageFit').onchange=e=>{b.imageFit=e.target.value;schedulePreview()};
  $('galleryPhotoOnly').onchange=e=>{b.photoOnly=e.target.checked;renderProps();schedulePreview()};
  $('galleryShowTitle').onchange=e=>{b.galleryShowTitle=e.target.checked;schedulePreview()};
  const presets={legacy:null,square:[1,1],wide43:[4,3],wide169:[16,9],tall34:[3,4],tall916:[9,16]};
  $('galleryAspectPreset').onchange=e=>{
   const key=e.target.value;
   if(key==='legacy'){delete b.photoAspectW;delete b.photoAspectH}
   else if(key==='custom'){b.photoAspectW=Number(b.photoAspectW)||1;b.photoAspectH=Number(b.photoAspectH)||1}
   else if(presets[key]){[b.photoAspectW,b.photoAspectH]=presets[key]}
   renderProps();schedulePreview();
  };
  for(const [id,field] of [['galleryAspectW','photoAspectW'],['galleryAspectH','photoAspectH']]){
   $(id).onchange=e=>{b[field]=Math.max(1,Math.min(2000,Math.round(Number(e.target.value)||1)));renderProps();schedulePreview()};
  }

  const addGalleryItem=()=>{ensureGallerySchema(b);b.items.push({id:uid(),name:'',detail:'',values:{},src:'',photoPosition:'center'});renderGalleryEditor(b);schedulePreview()};
  $('addGalleryItem').onclick=addGalleryItem;
  $('addGalleryItemBottom').onclick=addGalleryItem;
  $('galleryImportExcel').onclick=()=>{state.galleryImportTarget=b.id;$('fileGalleryExcel').click()};
  $('galleryBatchPhotos').onclick=()=>{$('fileGalleryBatch').click()};
  ensureGallerySchema(b);
  $('galleryAddField').onclick=()=>{b.displayFields.push({id:'custom_'+uid(),label:'새 항목'});renderGalleryFieldEditor(b);renderGalleryEditor(b);schedulePreview()};
  renderGalleryFieldEditor(b);
  renderGalleryEditor(b);
  renderGalleryPhotoQueue(b);
 }
 ['Font','Padding'].forEach(n=>{const inp=$('prop'+n);if(!inp)return;inp.addEventListener('change',e=>{const v=+e.target.value;if(!Number.isFinite(v))return;if(n==='Font')b.fontSize=Math.max(11,Math.min(110,v));else b.type==='table'?b.pad=Math.max(4,Math.min(50,v)):b.padding=Math.max(0,Math.min(250,v));schedulePreview()})});
}
function renderGalleryFieldEditor(b){
 ensureGallerySchema(b);
 const el=$('galleryFieldsEditor');if(!el)return;
 el.innerHTML=b.displayFields.map((f,i)=>`<div class="gallery-schema-row" draggable="true" data-gallery-schema-index="${i}" title="항목을 잡아 이동하면 모든 사진에 적용됩니다"><span class="gallery-schema-grip" title="드래그로 순서 변경">≡</span><span class="gallery-schema-ordinal">${i+1}</span><input class="field" aria-label="${i+1}번 항목 이름" data-gallery-schema-label="${i}" value="${esc(f.label)}" placeholder="항목 제목"><label class="gallery-schema-visible" title="선택 해제 시 항목을 숨기지만 값은 유지합니다"><input type="checkbox" data-gallery-field-visible="${i}" ${f.visible!==false?'checked':''}> 표시</label><button type="button" data-gallery-schema-up="${i}" title="항목 위로 이동">↑</button><button type="button" data-gallery-schema-down="${i}" title="항목 아래로 이동">↓</button><button type="button" data-gallery-schema-delete="${i}" class="danger" title="모든 사진에서 이 항목 삭제">×</button><div class="gallery-field-format"><label>글꼴<select data-gallery-format="family" data-gallery-format-i="${i}">${fontOptions(f.format?.family||b.fontFamily)}</select></label><label>크기<input data-gallery-format="size" data-gallery-format-i="${i}" type="number" min="10" max="100" placeholder="자동" value="${f.format?.size??''}"></label><label>굵기<select data-gallery-format="weight" data-gallery-format-i="${i}">${[[100,'Thin'],[300,'Light'],[400,'Regular'],[500,'Medium'],[600,'SemiBold'],[700,'Bold'],[800,'ExtraBold'],[900,'Black']].map(([w,name])=>`<option value="${w}" ${Number(f.format?.weight|| (i===0?700:400))===w?'selected':''}>${name}</option>`).join('')}</select></label><label>행간<input data-gallery-format="lineHeight" data-gallery-format-i="${i}" type="number" min="0.8" max="3" step="0.05" value="${f.format?.lineHeight??1.36}"></label><label>자간(px)<input data-gallery-format="letterSpacing" data-gallery-format-i="${i}" type="number" min="-5" max="20" step="0.1" value="${f.format?.letterSpacing??0}"></label><label>색상<input data-gallery-format="color" data-gallery-format-i="${i}" type="color" value="${esc(f.format?.color||(i===0?'#21364b':'#68798a'))}"></label><label class="gallery-underline-check"><input data-gallery-format="underline" data-gallery-format-i="${i}" type="checkbox" ${f.format?.underline?'checked':''}> 밑줄</label><label>들여쓰기(px)<input data-gallery-format="textIndent" data-gallery-format-i="${i}" type="number" min="0" max="160" step="1" value="${f.format?.textIndent??b.textIndent??0}"></label><label class="gallery-field-align">정렬<select data-gallery-format="align" data-gallery-format-i="${i}"><option value="" ${!f.format?.align?'selected':''}>전체 기본값</option><option value="left" ${f.format?.align==='left'?'selected':''}>왼쪽</option><option value="center" ${f.format?.align==='center'?'selected':''}>가운데</option><option value="right" ${f.format?.align==='right'?'selected':''}>오른쪽</option><option value="justify" ${f.format?.align==='justify'?'selected':''}>양쪽 맞춤</option></select></label></div></div>`).join('');
 el.oninput=e=>{const index=e.target.dataset.gallerySchemaLabel;if(index!==undefined){const f=b.displayFields[Number(index)];if(f){const prev=String(f.label||'');const next=e.target.value;f.label=next;if(prev!==next){for(const item of b.items||[]){if(item.richValues)delete item.richValues[f.id];if(item.displayTextOverrides)delete item.displayTextOverrides[f.id];}}schedulePreview()}}};
 el.onchange=e=>{const visibleIndex=e.target.dataset.galleryFieldVisible;if(visibleIndex!==undefined){const f=b.displayFields[Number(visibleIndex)];if(f){f.visible=e.target.checked;schedulePreview()}return;}const field=e.target.dataset.galleryFormat;if(field===undefined)return;const f=b.displayFields[Number(e.target.dataset.galleryFormatI)];if(!f)return;f.format=f.format||{};const p={family:'fontFamily',size:'fontSize',weight:'fontWeight',lineHeight:'lineHeight',letterSpacing:'letterSpacing',textIndent:'textIndent',color:'color',underline:'underline',align:'align'}[field];const val=field==='underline'?e.target.checked:e.target.value;if(p)window.dfApplyGalleryGroupStyle?.(b,f.id,p,val);schedulePreview()};
 el.onclick=e=>{const btn=e.target.closest('button');if(!btn)return;const d=btn.dataset;let i=Number(d.gallerySchemaUp??d.gallerySchemaDown??d.gallerySchemaDelete);if(!Number.isInteger(i)||i<0||i>=b.displayFields.length)return;
  if(d.gallerySchemaDelete!==undefined){if(b.displayFields.length===1)return toast('표시 항목은 최소 1개가 필요합니다.','error');const [removed]=b.displayFields.splice(i,1);b.items.forEach(item=>{if(item.values)delete item.values[removed.id]})}
  else swapArray(b.displayFields,i,i+(d.gallerySchemaUp!==undefined?-1:1));
  renderGalleryFieldEditor(b);renderGalleryEditor(b);schedulePreview();
 };
 let dragIndex=-1;el.querySelectorAll('.gallery-schema-row').forEach(row=>{
  row.ondragstart=e=>{if(e.target instanceof HTMLInputElement){e.preventDefault();return}dragIndex=Number(row.dataset.gallerySchemaIndex);e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(dragIndex));row.classList.add('moving')};
  row.ondragover=e=>{e.preventDefault();row.classList.add('over')};row.ondragleave=()=>row.classList.remove('over');
  row.ondragend=()=>{dragIndex=-1;el.querySelectorAll('.gallery-schema-row').forEach(x=>x.classList.remove('moving','over'))};
  row.ondrop=e=>{e.preventDefault();const dest=Number(row.dataset.gallerySchemaIndex);if(dragIndex>=0&&dragIndex<b.displayFields.length&&dest>=0&&dest<b.displayFields.length&&dragIndex!==dest){const [f]=b.displayFields.splice(dragIndex,1);b.displayFields.splice(dest,0,f)}dragIndex=-1;renderGalleryFieldEditor(b);renderGalleryEditor(b);schedulePreview()};
 });
}
function renderGalleryEditor(b){
 ensureGallerySchema(b);const el=$('galleryItems');if(!el)return;
 el.innerHTML=(b.items||[]).map((item,i)=>`<div class="gallery-item${state.gallerySelectedItem?.itemId===item.id&&state.gallerySelectedItem?.blockId===b.id?' gallery-item-selected':''}" data-gallery-id="${esc(item.id)}"><div class="gallery-item-head"><strong>사진 ${i+1}</strong><div><button data-gallery-up="${i}" title="사진 위로">↑</button><button data-gallery-down="${i}" title="사진 아래로">↓</button><button data-gallery-remove="${i}" title="이 사진 항목 삭제">×</button></div></div><div class="gallery-item-fields"><button class="gallery-photo" data-gallery-upload="${i}">${item.src?`<img src="${esc(item.src)}" alt="이미지">`:'<span>＋ 사진<br>첨부</span>'}</button><div>${b.displayFields.map((f,fi)=>`<label>${esc(f.label)} <small>항목 ${fi+1}</small><input class="field" data-gallery-value-index="${i}" data-gallery-value-key="${esc(f.id)}" value="${esc(galleryItemValue(item,f))}" placeholder="${esc(f.label)} 입력"></label>`).join('')}<label>이 사진의 박스 비율<select class="field" data-gallery-item-aspect="${i}"><option value="default" ${!(Number(item.photoAspectW)>0&&Number(item.photoAspectH)>0)?'selected':''}>전체 설정 사용</option>${[['1:1','정사각형 1:1'],['4:3','가로형 4:3'],['16:9','가로형 16:9'],['3:4','세로형 3:4'],['9:16','세로형 9:16'],['custom','직접 지정']].map(([v,label])=>`<option value="${v}" ${(Number(item.photoAspectW)>0&&Number(item.photoAspectH)>0&&(v==='custom'?![1,4/3,16/9,3/4,9/16].some(r=>Math.abs(r-Number(item.photoAspectW)/Number(item.photoAspectH))<.00001):v!=='custom'&&Math.abs(Number(item.photoAspectW)/Number(item.photoAspectH)-Number(v.split(':')[0])/Number(v.split(':')[1]))<.00001))?'selected':''}>${label}</option>`).join('')}</select></label><div class="gallery-aspect-fields gallery-item-aspect-fields"><label>가로<input class="field" data-gallery-item-aspect-w="${i}" type="number" min="1" max="2000" value="${Number(item.photoAspectW)||Number(b.photoAspectW)||1}"></label><span>:</span><label>세로<input class="field" data-gallery-item-aspect-h="${i}" type="number" min="1" max="2000" value="${Number(item.photoAspectH)||Number(b.photoAspectH)||1}"></label></div><label>사진 초점 위치<select class="field" data-gallery-position="${i}"><option value="center" ${(item.photoPosition||'center')==='center'?'selected':''}>가운데</option><option value="top" ${item.photoPosition==='top'?'selected':''}>위쪽</option><option value="bottom" ${item.photoPosition==='bottom'?'selected':''}>아래쪽</option><option value="left" ${item.photoPosition==='left'?'selected':''}>왼쪽</option><option value="right" ${item.photoPosition==='right'?'selected':''}>오른쪽</option></select></label><details class="gallery-badge-properties" ${(item.badgeText&&item.badgeVisible!==false)?'open':''}><summary>▣ 사진 좌상단 라벨 <small>${item.badgeVisible!==false&&item.badgeText?'사용 중':'사용 안 함'}</small></summary><label class="gallery-badge-show-toggle"><input type="checkbox" data-gallery-badge-show="${i}" ${item.badgeVisible!==false?'checked':''}> 라벨 표시 (끄면 문구·색상은 보존)</label><label>라벨 문구<input class="field" data-gallery-badge-text="${i}" value="${esc(item.badgeText||'')}" placeholder="예: 현재페이지"></label><label class="gallery-badge-no-bg-toggle"><input type="checkbox" data-gallery-badge-no-bg="${i}" ${item.badgeNoBg?'checked':''}> 라벨 배경색 없음 (투명)</label><div class="prop-row"><label>라벨 배경색<input class="field" data-gallery-badge-bg="${i}" type="color" value="${esc(item.badgeBg||'#222222')}" ${item.badgeNoBg?'disabled':''}></label><label>라벨 글자색<input class="field" data-gallery-badge-color="${i}" type="color" value="${esc(item.badgeColor||'#ffffff')}"></label></div><div class="gallery-badge-typography"><strong>라벨 텍스트 서식 · 이 사진만 적용</strong><label>글꼴<select class="field" data-gallery-badge-font="${i}">${fontOptions(item.badgeFontFamily||'default')}</select></label><div class="prop-row"><label>글자 크기(px)<input class="field" type="number" min="8" max="90" data-gallery-badge-size="${i}" value="${item.badgeFontSize||14}"></label><label>굵기<select class="field" data-gallery-badge-weight="${i}">${[[100,'Thin'],[200,'ExtraLight'],[300,'Light'],[400,'Regular'],[500,'Medium'],[600,'SemiBold'],[700,'Bold'],[800,'ExtraBold'],[900,'Black']].map(([w,n])=>`<option value="${w}" ${Number(item.badgeFontWeight||700)===w?'selected':''}>${n}</option>`).join('')}</select></label></div><div class="prop-row"><label>행간<input class="field" type="number" min="0.8" max="3" step="0.05" data-gallery-badge-line="${i}" value="${item.badgeLineHeight||1.2}"></label><label>자간(px)<input class="field" type="number" min="-5" max="20" step="0.1" data-gallery-badge-space="${i}" value="${item.badgeLetterSpacing||0}"></label></div><label>텍스트 정렬<select class="field" data-gallery-badge-align="${i}">${[['left','왼쪽'],['center','가운데'],['right','오른쪽']].map(([key,label])=>`<option value="${key}" ${(item.badgeAlign||'left')===key?'selected':''}>${label}</option>`).join('')}</select></label><div class="prop-row"><label>첫 줄 들여쓰기(px)<input class="field" type="number" min="0" max="160" data-gallery-badge-indent="${i}" value="${item.badgeTextIndent||0}"></label><label class="gallery-badge-inline-check"><input type="checkbox" data-gallery-badge-underline="${i}" ${item.badgeUnderline?'checked':''}> 밑줄</label></div></div><p class="small-help">라벨을 클릭하면 기존 ‘텍스트 글자 서식’ 팝업이 열립니다. 여기서 수정하거나 오른쪽 속성 편집에서 변경하세요. 투명 배경을 선택해도 글자는 그대로 표시됩니다.</p></details><p class="small-help">사진 선택 → ←/→ 또는 ↑/↓로 순서 변경 · Delete로 항목 삭제 · 사진 드래그로 순서 변경</p></div></div></div>`).join('');
 el.onpointerdown=e=>{const row=e.target.closest('.gallery-item');if(row){state.gallerySelectedItem={blockId:b.id,itemId:row.dataset.galleryId};el.querySelectorAll('.gallery-item').forEach(x=>x.classList.toggle('gallery-item-selected',x===row));document.querySelectorAll('.gallery-hitbox').forEach(x=>x.classList.toggle('selected',x.dataset.itemId===row.dataset.galleryId));document.querySelectorAll('.df-gallery-badge-trigger').forEach(x=>x.classList.toggle('for-selected',x.dataset.badgeItem===row.dataset.galleryId))}};
 el.onchange=e=>{
  const d=e.target.dataset;
  if(d.galleryPosition!=null&&b.items[Number(d.galleryPosition)]){b.items[Number(d.galleryPosition)].photoPosition=e.target.value;schedulePreview();return}
  if(d.galleryBadgeShow!=null&&b.items[Number(d.galleryBadgeShow)]){b.items[Number(d.galleryBadgeShow)].badgeVisible=e.target.checked;schedulePreview();return}
  if(d.galleryBadgeBg!=null&&b.items[Number(d.galleryBadgeBg)]){b.items[Number(d.galleryBadgeBg)].badgeBg=e.target.value;schedulePreview();return}
  if(d.galleryBadgeColor!=null&&b.items[Number(d.galleryBadgeColor)]){b.items[Number(d.galleryBadgeColor)].badgeColor=e.target.value;schedulePreview();return}
  const badgeProps={galleryBadgeNoBg:['badgeNoBg','checked'],galleryBadgeFont:['badgeFontFamily','value'],galleryBadgeSize:['badgeFontSize','number'],galleryBadgeWeight:['badgeFontWeight','number'],galleryBadgeLine:['badgeLineHeight','number'],galleryBadgeSpace:['badgeLetterSpacing','number'],galleryBadgeAlign:['badgeAlign','value'],galleryBadgeIndent:['badgeTextIndent','number'],galleryBadgeUnderline:['badgeUnderline','checked']};
  for(const [key,[prop,kind]] of Object.entries(badgeProps))if(d[key]!=null&&b.items[Number(d[key])]){
   const target=b.items[Number(d[key])];target[prop]=kind==='checked'?e.target.checked:kind==='number'?Number(e.target.value):e.target.value;
   if(key==='galleryBadgeNoBg')el.querySelector(`[data-gallery-badge-bg="${d[key]}"]`)?.toggleAttribute('disabled',target.badgeNoBg);
   schedulePreview();return;
  }
  const idx=Number(d.galleryItemAspect??d.galleryItemAspectW??d.galleryItemAspectH),item=b.items?.[idx];if(!item)return;
  if(d.galleryItemAspect!=null){if(e.target.value==='default'){delete item.photoAspectW;delete item.photoAspectH}else if(e.target.value==='custom'){item.photoAspectW=Number(item.photoAspectW)||Number(b.photoAspectW)||1;item.photoAspectH=Number(item.photoAspectH)||Number(b.photoAspectH)||1}else{const [w,h]=e.target.value.split(':').map(Number);item.photoAspectW=w;item.photoAspectH=h}}
  else if(d.galleryItemAspectW!=null)item.photoAspectW=Math.max(1,Math.min(2000,Math.round(Number(e.target.value)||1)));
  else if(d.galleryItemAspectH!=null)item.photoAspectH=Math.max(1,Math.min(2000,Math.round(Number(e.target.value)||1)));
  // Explicit custom edit must override the global ratio even when no prior override exists.
  if(d.galleryItemAspectW!=null&&!item.photoAspectH)item.photoAspectH=Number(b.photoAspectH)||1;
  if(d.galleryItemAspectH!=null&&!item.photoAspectW)item.photoAspectW=Number(b.photoAspectW)||1;
  renderGalleryEditor(b);schedulePreview();
 };
 el.oninput=e=>{
  const d=e.target.dataset;
  if(d.galleryBadgeText!=null&&b.items[Number(d.galleryBadgeText)]){const item=b.items[Number(d.galleryBadgeText)];item.badgeText=e.target.value;if(e.target.value.trim()){item.badgeVisible=true;const check=el.querySelector(`[data-gallery-badge-show="${d.galleryBadgeText}"]`);if(check)check.checked=true;}schedulePreview();return}
  if(d.galleryBadgeBg!=null&&b.items[Number(d.galleryBadgeBg)]){b.items[Number(d.galleryBadgeBg)].badgeBg=e.target.value;schedulePreview();return}
  if(d.galleryBadgeColor!=null&&b.items[Number(d.galleryBadgeColor)]){b.items[Number(d.galleryBadgeColor)].badgeColor=e.target.value;schedulePreview();return}
  if(d.galleryBadgeSize!=null&&b.items[Number(d.galleryBadgeSize)]){b.items[Number(d.galleryBadgeSize)].badgeFontSize=Math.max(8,Math.min(90,Number(e.target.value)||14));schedulePreview();return}
  if(d.galleryBadgeLine!=null&&b.items[Number(d.galleryBadgeLine)]){b.items[Number(d.galleryBadgeLine)].badgeLineHeight=Math.max(.8,Math.min(3,Number(e.target.value)||1.2));schedulePreview();return}
  if(d.galleryBadgeSpace!=null&&b.items[Number(d.galleryBadgeSpace)]){b.items[Number(d.galleryBadgeSpace)].badgeLetterSpacing=Math.max(-5,Math.min(20,Number(e.target.value)||0));schedulePreview();return}
  const i=e.target.dataset.galleryValueIndex,key=e.target.dataset.galleryValueKey;if(i===undefined||key===undefined||!b.items[Number(i)])return;
  const item=b.items[Number(i)];item.values[key]=e.target.value;
  if(item.richValues)delete item.richValues[key];if(item.displayTextOverrides)delete item.displayTextOverrides[key];
  if(key==='color')item.name=e.target.value;if(key==='detail')item.detail=e.target.value;
  schedulePreview();
 };
 el.onclick=e=>{const btn=e.target.closest('button');if(!btn)return;const d=btn.dataset;let n=Number(d.galleryUp??d.galleryDown??d.galleryRemove??d.galleryUpload);if(!Number.isFinite(n))return;
  if(d.galleryUpload!=null){state.galleryTarget={blockId:b.id,itemId:b.items[n].id};$('fileGalleryImage').click();return}
  if(d.galleryRemove!=null){b.items.splice(n,1)}else if(d.galleryUp!=null){swapArray(b.items,n,n-1)}else if(d.galleryDown!=null){swapArray(b.items,n,n+1)}renderGalleryEditor(b);schedulePreview()};
}
const galleryHeaderHints={
 order:['번호','순서','순번','no','no.','번호(no)','index'],
 name:['상품명','제품명','상품이름','제품이름','품명','품목명','상품','productname','product','name','제품모델명'],
 color:['옵션/색상','옵션색상','옵션명','옵션','컬러','색상','색깔','색','color','colour'],
 outer:['외경','외경사이즈','외부사이즈','외부규격','겉치수','외측치수','규격','사이즈','크기','치수','size','dimensions','dimension','규격cm','가로세로높이'],
 inner:['내경','내경사이즈','내부사이즈','내측치수','안쪽치수','내부규격','내부크기'],
 flute:['골','골종류','골타입','골유형','골지','플루트','flute'],
 kind:['종류','유형','타입','형태','박스종류','상자종류','제품종류','분류'],
 material:['재질','소재','원단','원지','재료','material']
};
const galleryImportLabels={order:'번호',name:'상품명',outer:'외경',inner:'내경',flute:'골',color:'색상',kind:'종류',material:'재질'};
const galleryImportIds=Object.keys(galleryImportLabels);
function galleryHeaderKey(text){return String(text||'').normalize('NFC').trim().toLowerCase().replace(/[\s_\-().㎜㎝/]/g,'')}
function guessGalleryField(headers,type,exclude=[]){const hints=galleryHeaderHints[type]||[],values=headers.map(galleryHeaderKey);let i=values.findIndex((v,j)=>!exclude.includes(j)&&hints.some(h=>galleryHeaderKey(h)===v));if(i>=0)return i;i=values.findIndex((v,j)=>!exclude.includes(j)&&hints.some(h=>v.startsWith(galleryHeaderKey(h))));return i}
function photoQueueFor(b){return state.galleryPhotoQueue?.blockId===b.id?state.galleryPhotoQueue:null}
function renderGalleryPhotoQueue(b){
 const el=$('galleryPhotoQueue');if(!el)return;const queue=photoQueueFor(b);
 if(!queue||!queue.photos.length){el.innerHTML='';return}
 el.innerHTML=`<div class="photo-queue-title"><strong>사진 순서 확인 · ${queue.photos.length}장</strong><button class="quick-btn" type="button" data-queue-clear="1">목록 비우기</button></div><p class="small-help">브라우저에 따라 여러 파일 선택 시 순서가 달라질 수 있습니다. 아래 목록을 확인하고 ↑ ↓ 또는 드래그로 순서를 맞춰 주세요.</p><div class="photo-queue-list">${queue.photos.map((f,i)=>`<div class="photo-queue-row" draggable="true" data-queue-row="${i}" title="끌어서 순서를 변경"><span class="photo-queue-grip">⠿</span><span class="photo-queue-number">${i+1}</span><img src="${esc(f.src)}" alt=""/><div class="photo-queue-meta"><strong title="${esc(f.name)}">${esc(f.name)}</strong><small>→ ${i+1}번: ${esc(b.items?.[i]?.name||'새 항목 추가')}</small></div><button data-queue-up="${i}" type="button" title="한 칸 위로">↑</button><button data-queue-down="${i}" type="button" title="한 칸 아래로">↓</button><button data-queue-remove="${i}" type="button" title="목록에서 제외">×</button></div>`).join('')}</div><div class="photo-queue-foot"><button id="galleryApplyBatch" class="btn primary" type="button">✓ 이 순서대로 사진 ${queue.photos.length}장 적용</button></div>`;
 el.onclick=e=>{const target=e.target.closest('button');if(!target)return;const d=target.dataset;if(d.queueClear!==undefined){state.galleryPhotoQueue=null;renderGalleryPhotoQueue(b);return}if(target.id==='galleryApplyBatch'){applyGalleryPhotoQueue(b);return}const i=Number(d.queueUp??d.queueDown??d.queueRemove);if(!Number.isInteger(i)||i<0||i>=queue.photos.length)return;if(d.queueRemove!==undefined)queue.photos.splice(i,1);else swapArray(queue.photos,i,i+(d.queueUp!==undefined?-1:1));renderGalleryPhotoQueue(b)};
 let dragging=-1;el.querySelectorAll('.photo-queue-row').forEach(row=>{
  row.ondragstart=e=>{dragging=Number(row.dataset.queueRow);e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(dragging));row.classList.add('moving')};
  row.ondragend=()=>{dragging=-1;el.querySelectorAll('.photo-queue-row').forEach(x=>x.classList.remove('moving','drop-over'))};
  row.ondragover=e=>{e.preventDefault();row.classList.add('drop-over')};
  row.ondragleave=()=>row.classList.remove('drop-over');
  row.ondrop=e=>{e.preventDefault();e.stopPropagation();const dest=Number(row.dataset.queueRow),from=dragging;if(from>=0&&from<queue.photos.length&&dest>=0&&dest<queue.photos.length&&from!==dest){const [m]=queue.photos.splice(from,1);queue.photos.splice(dest,0,m)}dragging=-1;renderGalleryPhotoQueue(b)};
 });
}
async function stageGalleryPhotos(files){if(!files.length)return;const b=activeBlock();if(!b||b.type!=='gallery'){toast('먼저 사진+규격표 블록을 선택해 주세요.','error');return}
 const existing=photoQueueFor(b);const busyView=busy('사진 순서 목록 준비 중',`${files.length}장 불러오는 중입니다.`);
 try{const photos=await Promise.all(files.filter(f=>f.type.startsWith('image/')).map(async f=>({key:uid(),name:f.name,src:await fileToDataURL(f)})));
  if(!photos.length)throw new Error('이미지 파일을 선택해 주세요.');
  state.galleryPhotoQueue={blockId:b.id,photos:[...(existing?.photos||[]),...photos]};renderGalleryPhotoQueue(b);
  const prop=$('propertyPanel'),q=$('galleryPhotoQueue');if(q)q.scrollIntoView({block:'nearest'});
  toast(`${photos.length}장 불러왔습니다. 순서 확인 후 '이 순서대로 적용'을 누르세요.`,'success');
 }catch(e){toast('사진 불러오기 실패: '+e.message,'error')}finally{busyView.close()}
}
function applyGalleryPhotoQueue(b){const queue=photoQueueFor(b);if(!queue||!queue.photos.length)return toast('적용할 사진이 없습니다.','error');b.items=b.items||[];
 queue.photos.forEach((photo,i)=>{if(!b.items[i])b.items.push({id:uid(),name:photo.name.replace(/\.[^.]+$/,''),detail:'',values:{color:photo.name.replace(/\.[^.]+$/,'')},src:'',photoPosition:'center'});b.items[i].src=photo.src;b.items[i].photoFilename=photo.name});
 const count=queue.photos.length;state.galleryPhotoQueue=null;renderProps();schedulePreview();toast(`${count}장 사진을 엑셀/규격 항목 1번부터 순서대로 연결했습니다.`,'success')
}
async function handleGalleryExcel(file){if(!file)return;const b=activeBlock();if(!b||b.type!=='gallery')return toast('사진+규격표 블록부터 선택해 주세요.','error');const busyView=busy('사진 규격표 엑셀 분석 중',file.name);
 try{const workbook=await readWorkbook(file);state.galleryExcelImport={workbook,blockId:b.id,sheet:0,header:galleryAutoHeader(workbook.sheets[0]),map:{},columnRoles:[],customLabels:{}};$('galleryExcelModal').classList.remove('hidden');$('galleryExcelFilename').textContent=workbook.name;galleryExcelRefresh(true);toast(`${workbook.sheets.length}개 시트를 확인했습니다.`,'success')}
 catch(e){toast('엑셀 불러오기 실패: '+e.message,'error');console.error(e)}finally{busyView.close()}
}
function galleryAutoHeader(sheet){const rows=sheet.rows||[];let best=0,bestScore=-1;
 for(let i=0;i<Math.min(25,rows.length);i++){
  const row=rows[i]||[], keys=row.map(galleryHeaderKey);
  const recognized=keys.filter(k=>Object.values(galleryHeaderHints).some(hints=>hints.some(h=>galleryHeaderKey(h)===k))).length;
  const score=recognized*5+(row.filter(v=>String(v??'').trim()).length>=3?1:0)-(i*.01);
  if(score>bestScore){bestScore=score;best=i}
 }
 return bestScore>=5?best:0;
}
function normalizeSizeValue(v){return String(v??'').normalize('NFKC').replace(/\s+/g,'').replace(/[×＊*]/g,'x').toLowerCase().replace(/(?:cm|㎝)$/,'')}
function galleryExcelColumnLetter(index){let n=Number(index)+1,code='';while(n>0){n--;code=String.fromCharCode(65+n%26)+code;n=Math.floor(n/26)}return code}
const galleryExcelRoleLabels={...galleryImportLabels,detail:'추가 설명'};
const galleryExcelRoleIds=Object.keys(galleryExcelRoleLabels);
function galleryExcelColumns(imp){
 const sheet=imp.workbook.sheets[imp.sheet]||imp.workbook.sheets[0];
 const {headers}=inspectSheet(sheet,imp.header);
 return headers.map((header,i)=>({index:i,letter:galleryExcelColumnLetter(i),header,role:imp.columnRoles?.[i]||'',label:imp.customLabels?.[i]||header}));
}
function galleryExcelSyncMap(imp){
 imp.map={};for(const key of galleryImportIds)imp.map[key]=-1;
 for(const col of galleryExcelColumns(imp))if(galleryExcelRoleIds.includes(col.role))imp.map[col.role]=col.index;
 return imp.map;
}
function galleryExcelDefaultRoles(imp){
 const cols=galleryExcelColumns(imp),used=[];imp.columnRoles=cols.map(col=>{
  for(const role of galleryImportIds){if(used.includes(role))continue;
   if(guessGalleryField([col.header],role)===0){used.push(role);return role}
  }
  // An unfamiliar named column can be used as its own editable specification field.
  return /^항목\s+\d+$/i.test(col.header)?'':'custom';
 });
 imp.customLabels=Object.fromEntries(cols.map(col=>[col.index,col.header]));
 galleryExcelSyncMap(imp);
}
function galleryExcelRoleOptions(role){
 return `<option value="" ${!role?'selected':''}>표시하지 않음</option>`
 +galleryExcelRoleIds.map(key=>`<option value="${key}" ${role===key?'selected':''}>${esc(galleryExcelRoleLabels[key])}</option>`).join('')
 +`<option value="custom" ${role==='custom'?'selected':''}>직접 이름 지정</option>`;
}
function galleryExcelRefresh(resetFields=false){const imp=state.galleryExcelImport;if(!imp)return;
 $('galleryExcelSheet').innerHTML=imp.workbook.sheets.map((sh,i)=>`<option value="${i}"${imp.sheet===i?' selected':''}>${esc(sh.name)}</option>`).join('');
 const {headers}=inspectSheet(imp.workbook.sheets[imp.sheet],imp.header);
 if(resetFields||!Array.isArray(imp.columnRoles)||imp.columnRoles.length!==headers.length)galleryExcelDefaultRoles(imp);
 galleryExcelSyncMap(imp);
 $('galleryExcelAutoHeader').textContent=`${imp.header+1}행에서 열 제목을 인식했습니다. A열·B열·C열의 실제 항목이 다르면 아래에서 용도를 바꾸세요.`;
 $('galleryExcelMapping').innerHTML=galleryExcelColumns(imp).map(col=>`<div class="df80-column-role" data-gallery-column="${col.index}"><div class="df80-column-source"><span class="df80-col-letter">${col.letter}열</span><strong title="${esc(col.header)}">${esc(col.header)}</strong></div><label>연결할 항목<select class="field" data-gallery-column-role="${col.index}">${galleryExcelRoleOptions(col.role)}</select></label>${col.role==='custom'?`<label>표시할 이름<input class="field" data-gallery-column-label="${col.index}" value="${esc(col.label)}" maxlength="90" placeholder="예: 용량, 모델, 재질"></label>`:''}</div>`).join('');
 const extra=$('galleryExcelExtras');if(extra)extra.innerHTML='';
 galleryExcelPreview();
}
function galleryExcelFieldDefinitions(imp){
 const columns=galleryExcelColumns(imp),fields=[],used=new Set();
 for(const col of columns){if(!col.role)continue;
  if(col.role==='custom'){
   fields.push({id:`custom_excel_${col.index}`,label:String(col.label||col.header||`${col.letter}열`).trim(),visible:true,format:{},column:col.index});
  }else if(!used.has(col.role)){
   fields.push({id:col.role,label:galleryExcelRoleLabels[col.role],visible:true,format:{},column:col.index});
   used.add(col.role);
  }
 }
 if(!fields.some(f=>f.id==='order'))fields.unshift({id:'order',label:'번호',visible:true,format:{},column:-1});
 return fields;
}
function buildGalleryItems(imp){
 const {headers,data}=inspectSheet(imp.workbook.sheets[imp.sheet],imp.header);
 const fields=galleryExcelFieldDefinitions(imp);
 return data.filter(r=>r.some(v=>String(v??'').trim())).map((r,j)=>{
  const values={};for(const field of fields){if(field.column>=0)values[field.id]=String(r[field.column]??'').trim()}
  if(!values.order)values.order=String(j+1);
  if(values.outer)values.size=values.outer;
  const detail=values.detail||'';
  return {id:uid(),name:values.name||values.color||`항목 ${values.order}`,detail,values,src:'',photoPosition:'center',excelFields:headers.map((h,i)=>({label:h,value:r[i]??''})),excelRow:j+imp.header+2};
 });
}
function galleryExcelPreview(){const imp=state.galleryExcelImport;if(!imp)return;const items=buildGalleryItems(imp),fields=galleryExcelFieldDefinitions(imp);
 $('galleryExcelCount').textContent=`적용 예정 ${items.length}개 항목`;
 $('galleryExcelPreview').innerHTML=items.length?`<table><thead><tr>${fields.map(f=>`<th>${esc(f.label)}</th>`).join('')}</tr></thead><tbody>${items.slice(0,30).map(item=>`<tr>${fields.map(f=>`<td>${esc(item.values[f.id]||'—')}</td>`).join('')}</tr>`).join('')}</tbody></table>${items.length>30?`<p class="small-help">첫 30개 항목만 표시 · 전체 ${items.length}개 모두 적용</p>`:''}`:'<p class="small-help">데이터 행을 찾지 못했습니다. 시트 또는 열 연결을 확인해 주세요.</p>';
}
function confirmGalleryExcel(){const imp=state.galleryExcelImport;if(!imp)return;const b=state.blocks.find(x=>x.id===imp.blockId&&x.type==='gallery');if(!b)return toast('원래 사진+규격표 블록을 찾지 못했습니다.','error');const items=buildGalleryItems(imp);if(!items.length)return toast('적용할 엑셀 행이 없습니다.','error');
 const mode=$('galleryExcelMode').value;ensureGallerySchema(b);
 const newFields=galleryExcelFieldDefinitions(imp).map(({column,...f})=>f);
 if(mode==='append'){b.items=[...(b.items||[]),...items];const ids=new Set(b.displayFields.map(f=>f.id));b.displayFields.push(...newFields.filter(f=>!ids.has(f.id)))}
 else{b.items=items;b.displayFields=newFields}
 b.excelSource={file:imp.workbook.name,sheet:imp.workbook.sheets[imp.sheet].name,header:imp.header,mapping:galleryExcelSyncMap(imp),columnRoles:[...imp.columnRoles],columnLabels:{...imp.customLabels}};
 state.galleryPhotoQueue=null;state.galleryExcelImport=null;$('galleryExcelModal').classList.add('hidden');renderProps();schedulePreview();toast(`${items.length}개 항목 · ${newFields.length}개 표시 열을 연결했습니다.`,'success');
}
function bindGalleryExcelUI(){
 $('galleryExcelClose').onclick=$('galleryExcelCancel').onclick=()=>{$('galleryExcelModal').classList.add('hidden');state.galleryExcelImport=null};
 $('galleryExcelModal').onclick=e=>{if(e.target.id==='galleryExcelModal'){$('galleryExcelModal').classList.add('hidden');state.galleryExcelImport=null}};
 $('galleryExcelSheet').onchange=e=>{const imp=state.galleryExcelImport;imp.sheet=Number(e.target.value);imp.header=galleryAutoHeader(imp.workbook.sheets[imp.sheet]);imp.columnRoles=[];galleryExcelRefresh(true)};
 $('galleryExcelMapping').onchange=e=>{const idx=e.target.dataset.galleryColumnRole;if(idx===undefined)return;const imp=state.galleryExcelImport;const i=Number(idx),role=e.target.value;
  if(role&&role!=='custom')imp.columnRoles=imp.columnRoles.map((r,j)=>j!==i&&r===role?'':r);
  imp.columnRoles[i]=role;galleryExcelRefresh();};
 $('galleryExcelMapping').oninput=e=>{const idx=e.target.dataset.galleryColumnLabel;if(idx===undefined)return;const imp=state.galleryExcelImport;imp.customLabels[Number(idx)]=e.target.value;galleryExcelPreview()};
 $('galleryExcelApply').onclick=confirmGalleryExcel;
}

function swapArray(a,i,j){if(j<0||j>=a.length)return false;[a[i],a[j]]=[a[j],a[i]];return true}

// Header-only typography: these settings belong to the heading row (상품명/컬러/사이즈),
// independently of the body column or batch row styles.
function renderTableHeaderFormatControls(b){
 const el=$('tableHeaderFormatControls');if(!el)return;
 if(!Array.isArray(b.headerFormats))b.headerFormats=[];
 b.headerFormats=b.columns.map((_,i)=>b.headerFormats[i]||{});
 const faces=typeof fontOptions==='function'?fontOptions:'<option value="default">기본 고딕</option>';
 el.innerHTML=`<div class="df-header-section-head"><strong>▤ 열 제목 서식 · 표 맨 윗줄</strong><small>상품명 · 컬러 · 사이즈 등</small></div><p class="small-help">열 제목을 수정하고 글꼴·크기·굵기·색상을 본문과 별도로 적용합니다. 미리보기의 제목을 직접 클릭해도 수정할 수 있습니다.</p><div class="df-header-cards">${b.columns.map((name,i)=>{const f=b.headerFormats[i];return `<details class="df-header-card" ${state.tableUI.selectedCol===i?'open':''}><summary><span class="df-header-no">${i+1}열</span><strong>${esc(name||'새 열')}</strong><span>서식 편집</span></summary><div class="df-header-form"><label>열 제목<input class="field" data-table-header-title="${i}" value="${esc(name||'')}"></label><label>글꼴<select class="field" data-table-header-style="family" data-table-header-index="${i}">${fontOptions(f.family||b.fontFamily||'default')}</select></label><div class="df-header-fields"><label>크기(px)<input class="field" type="number" min="8" max="160" placeholder="기본" data-table-header-style="size" data-table-header-index="${i}" value="${f.size??''}"></label><label>굵기<select class="field" data-table-header-style="weight" data-table-header-index="${i}"><option value="">기본 (Bold)</option>${[[100,'Thin'],[200,'ExtraLight'],[300,'Light'],[400,'Regular'],[500,'Medium'],[600,'SemiBold'],[700,'Bold'],[800,'ExtraBold'],[900,'Black']].map(([n,t])=>`<option value="${n}" ${Number(f.weight)===n?'selected':''}>${t}</option>`).join('')}</select></label></div><div class="df-header-fields"><label>글자 색상<input class="df-header-ink" type="color" data-table-header-style="color" data-table-header-index="${i}" value="${/^#[a-f0-9]{6}$/i.test(f.color||'')?esc(f.color):'#26374b'}"></label><label class="df-header-under"><input type="checkbox" data-table-header-style="underline" data-table-header-index="${i}" ${f.underline?'checked':''}> 밑줄</label></div><label>정렬<select class="field" data-table-header-style="align" data-table-header-index="${i}">${[['left','왼쪽'],['center','가운데'],['right','오른쪽'],['justify','양쪽 맞춤']].map(([v,t])=>`<option value="${v}" ${(f.align||'center')===v?'selected':''}>${t}</option>`).join('')}</select></label><div class="df-header-fields"><label>행간<input class="field" type="number" min="0.8" max="3" step="0.05" data-table-header-style="lineHeight" data-table-header-index="${i}" value="${f.lineHeight??b.lineHeight??1.45}"></label><label>자간(px)<input class="field" type="number" min="-5" max="20" step="0.1" data-table-header-style="letterSpacing" data-table-header-index="${i}" value="${f.letterSpacing??b.letterSpacing??0}"></label></div><label>첫 줄 들여쓰기(px)<input class="field" type="number" min="0" max="160" data-table-header-style="textIndent" data-table-header-index="${i}" value="${f.textIndent??b.textIndent??0}"></label><button type="button" class="df-header-reset" data-table-header-reset="${i}">↺ 이 제목 서식 초기화</button></div></details>`}).join('')}</div>`;
 const update=e=>{
  const style=e.target.dataset.tableHeaderStyle,idx=Number(e.target.dataset.tableHeaderIndex);
  if(style&&b.headerFormats[idx]){
   const f=b.headerFormats[idx];
   if(style==='family')f.family=e.target.value;
   else if(style==='size')f.size=e.target.value===''?null:Math.max(8,Math.min(160,Number(e.target.value)||24));
   else if(style==='weight')f.weight=e.target.value===''?null:Number(e.target.value);
   else if(style==='color')f.color=e.target.value;
   else if(style==='underline')f.underline=e.target.checked;
   else if(style==='align')f.align=e.target.value;
   else if(style==='lineHeight')f.lineHeight=Math.max(.8,Math.min(3,Number(e.target.value)||1.45));
   else if(style==='letterSpacing')f.letterSpacing=Math.max(-5,Math.min(20,Number(e.target.value)||0));
   else if(style==='textIndent')f.textIndent=Math.max(0,Math.min(160,Number(e.target.value)||0));
   if(b.cellRich)delete b.cellRich[`h:${idx}`];
   if(b.cellStyles)delete b.cellStyles[`h:${idx}`];
   schedulePreview();return;
  }
  if(e.target.dataset.tableHeaderTitle!=null){
   const idx=Number(e.target.dataset.tableHeaderTitle);b.columns[idx]=e.target.value;
   if(b.cellRich)delete b.cellRich[`h:${idx}`];
   const field=document.querySelector(`#tableEditArea [data-col="${idx}"]`);if(field&&field!==document.activeElement)field.value=e.target.value;
   const summary=e.target.closest('details')?.querySelector('summary strong');if(summary)summary.textContent=e.target.value||'새 열';
   schedulePreview();
  }
 };
 el.oninput=e=>{if(e.target.dataset.tableHeaderTitle!=null||e.target.type==='number'||e.target.type==='color')update(e)};
 el.onchange=update;
 el.onclick=e=>{const btn=e.target.closest('[data-table-header-reset]');if(!btn)return;const i=Number(btn.dataset.tableHeaderReset);b.headerFormats[i]={};if(b.cellRich)delete b.cellRich[`h:${i}`];if(b.cellStyles)delete b.cellStyles[`h:${i}`];renderTableHeaderFormatControls(b);schedulePreview()};
}
function renderTableColumnFormatControls(b){
 const el=$('tableColumnFontControls');if(!el)return;
 const formats=ensureTableColumnFormats(b);ensureTextFormat(b);
 el.innerHTML=`<strong>본문 열별 글자 서식 · 데이터 행</strong><p class="small-help">예: 상품명 열의 글꼴·크기·굵기·색을 한 번 설정하면 해당 열의 모든 상품 행에 적용합니다. 선택 행 서식은 열 설정보다 우선합니다.</p><div class="table-column-format-list">${b.columns.map((name,i)=>{const f=formats[i];return `<details class="table-column-format-item"><summary>▤ ${esc(name||'항목 '+(i+1))} · ${i+1}열 전체</summary><div class="table-column-format-row"><label>글꼴<select data-table-style="family" data-table-index="${i}">${fontOptions(f.family||b.fontFamily)}</select></label><label>크기(px)<input type="number" min="8" max="100" data-table-style="size" data-table-index="${i}" value="${f.size??''}" placeholder="기본"></label><label>굵기<select data-table-style="weight" data-table-index="${i}"><option value="">기본</option>${[[100,'Thin'],[300,'Light'],[400,'Regular'],[500,'Medium'],[600,'SemiBold'],[700,'Bold'],[800,'ExtraBold'],[900,'Black']].map(([n,label])=>`<option value="${n}" ${Number(f.weight)===n?'selected':''}>${label}</option>`).join('')}</select></label><label>정렬<select data-table-style="align" data-table-index="${i}">${[['','기본'],['left','왼쪽'],['center','가운데'],['right','오른쪽'],['justify','양쪽 맞춤']].map(([v,t])=>`<option value="${v}" ${String(f.align||'')===v?'selected':''}>${t}</option>`).join('')}</select></label><label>행간<input type="number" min="0.8" max="3" step="0.05" data-table-style="lineHeight" data-table-index="${i}" value="${f.lineHeight??b.lineHeight??1.45}"></label><label>자간(px)<input type="number" min="-5" max="20" step="0.1" data-table-style="letterSpacing" data-table-index="${i}" value="${f.letterSpacing??b.letterSpacing??0}"></label><label>첫 줄 들여쓰기(px)<input type="number" min="0" max="160" data-table-style="textIndent" data-table-index="${i}" value="${f.textIndent??b.textIndent??0}"></label><label>글자색<input type="color" data-table-style="color" data-table-index="${i}" value="${/^#[a-f0-9]{6}$/i.test(f.color||'')?esc(f.color):'#26374b'}"></label><label class="typography-check"><input type="checkbox" data-table-style="underline" data-table-index="${i}" ${f.underline?'checked':''}> 밑줄</label><button type="button" data-table-style-reset="${i}">↺ 이 열 서식 초기화</button></div></details>`}).join('')}</div>`;
 function update(ev){const kind=ev.target.dataset.tableStyle;if(!kind)return;const n=Number(ev.target.dataset.tableIndex),f=formats[n];if(!f)return;
 if(kind==='family')f.family=ev.target.value;
 if(kind==='size')f.size=ev.target.value===''?null:Math.max(8,Math.min(100,Number(ev.target.value)||20));
 if(kind==='weight')f.weight=ev.target.value===''?null:Number(ev.target.value);
 if(kind==='align')f.align=ev.target.value||null;
 if(kind==='lineHeight')f.lineHeight=Math.max(.8,Math.min(3,Number(ev.target.value)||1.45));
 if(kind==='letterSpacing')f.letterSpacing=Math.max(-5,Math.min(20,Number(ev.target.value)||0));
 if(kind==='textIndent')f.textIndent=Math.max(0,Math.min(160,Number(ev.target.value)||0));
 if(kind==='color')f.color=ev.target.value;
 if(kind==='underline')f.underline=ev.target.checked;
 // A column-wide change overrides older per-cell spans. Text content remains intact.
 if(b.cellRich){for(let r=0;r<b.rows.length;r++)delete b.cellRich[`r:${r}:${n}`];}if(b.cellStyles){for(let r=0;r<b.rows.length;r++)delete b.cellStyles[`r:${r}:${n}`];}
 schedulePreview();
 }
 el.oninput=ev=>{if(ev.target.matches('[type=number],[type=color]'))update(ev)};
 el.onchange=update;
 el.onclick=ev=>{const btn=ev.target.closest('[data-table-style-reset]');if(!btn)return;const n=Number(btn.dataset.tableStyleReset);formats[n]={};if(b.cellRich){for(let r=0;r<b.rows.length;r++)delete b.cellRich[`r:${r}:${n}`];}if(b.cellStyles){for(let r=0;r<b.rows.length;r++)delete b.cellStyles[`r:${r}:${n}`];}renderTableColumnFormatControls(b);schedulePreview();};
}
function bindTableBulkStyle(b){
 const get=(id)=>document.getElementById(id),count=()=>get('tableBatchSelectedCount');
 const selected=()=>new Set((state.tableUI.checkedRows||[]).filter(r=>r>=0&&r<b.rows.length));
 const setChecks=(values)=>{state.tableUI.checkedRows=[...values].sort((a,b)=>a-b);document.querySelectorAll('#tableEditArea [data-batch-row]').forEach(el=>el.checked=values.has(Number(el.dataset.batchRow)));if(count())count().textContent=`선택한 행 ${values.size}개`;};
 get('tableSelectAllRows').onclick=()=>setChecks(new Set(b.rows.map((_,i)=>i)));
 get('tableClearSelectedRows').onclick=()=>setChecks(new Set());
 const apply=(rows)=>{
  if(!rows.length)return toast('글자 서식을 적용할 행을 먼저 선택해 주세요.','error');
  b.rowFormats=b.rowFormats||{};const format={family:get('batchTableFont').value||'default',size:Math.max(8,Math.min(100,Number(get('batchTableSize').value)||24)),weight:Number(get('batchTableWeight').value)||400,color:get('batchTableColor').value,underline:get('batchTableUnderline').checked};
  for(const row of rows){b.rowFormats[row]={...format};if(b.cellRich){for(let c=0;c<b.columns.length;c++)delete b.cellRich[`r:${row}:${c}`];}if(b.cellStyles){for(let c=0;c<b.columns.length;c++)delete b.cellStyles[`r:${row}:${c}`];}}
  schedulePreview();toast(`${rows.length}개 행의 글자 서식을 적용했습니다.`,'success');
 };
 get('tableApplySelectedRows').onclick=()=>apply([...selected()]);
 get('tableApplyAllRows').onclick=()=>apply(b.rows.map((_,i)=>i));
 if(count())count().textContent=`선택한 행 ${selected().size}개`;
}

function renderTableEditor(b){
 const box=$('tableEditArea');if(!box)return;
 const oldX=box.scrollLeft,oldY=box.scrollTop;
 const widths=ensureTableWidths(b),selected=selectedTableRow(b);
 const tbl=document.createElement('table');tbl.className='edit-table';
 const groups=document.createElement('colgroup');
 const rowCol=document.createElement('col');rowCol.style.width='46px';groups.append(rowCol);
 widths.forEach((w,j)=>{const el=document.createElement('col');el.dataset.colWidth=String(j);el.style.width=w+'px';groups.append(el)});
 const actionCol=document.createElement('col');actionCol.style.width='95px';groups.append(actionCol);tbl.append(groups);
 const head=document.createElement('tr');
 const rowHeading=document.createElement('th');rowHeading.className='table-index-head';rowHeading.textContent='#';head.append(rowHeading);
 b.columns.forEach((col,j)=>{
  const th=document.createElement('th');th.className='table-col-head'+(state.tableUI.selectedCol===j?' col-picked':'');
  th.dataset.colHead=String(j);
  th.innerHTML=`<div class="table-col-title"><input aria-label="${j+1}열 제목" title="${j+1}열 제목" value="${esc(col)}" data-col="${j}"/></div><div class="column-tools"><label class="width-field" title="이 열의 너비를 픽셀 숫자로 지정"><input aria-label="${j+1}열 너비(px)" type="number" min="72" max="600" step="1" value="${widths[j]}" data-width-col="${j}"/><span>px</span></label><button title="이 열 내용을 기준으로 너비 자동 조절" data-fit-col="${j}">자동</button></div><div class="column-small-actions"><button title="열 왼쪽 이동" data-col-move="-1" data-col-i="${j}">←</button><button title="열 오른쪽 이동" data-col-move="1" data-col-i="${j}">→</button><button title="이 열 삭제" data-col-delete="${j}">×</button></div><span class="column-resize-handle" data-resize-col="${j}" title="잡고 끌어서 열 너비 변경 · 더블클릭하면 자동 맞춤" role="separator" aria-label="${j+1}열 너비 변경"></span>`;
  head.append(th);
 });
 const actionsHeading=document.createElement('th');actionsHeading.className='table-action-head';actionsHeading.textContent='행 편집';head.append(actionsHeading);
 const thead=document.createElement('thead');thead.append(head);tbl.append(thead);
 const body=document.createElement('tbody');
 b.rows.forEach((row,i)=>{
  const tr=document.createElement('tr');tr.className=i===selected?'row-picked':'';tr.dataset.rowIndex=String(i);
  const num=document.createElement('th');num.className='row-index';num.innerHTML=`<label class="table-row-check"><input type="checkbox" data-batch-row="${i}" ${state.tableUI.checkedRows?.includes(i)?'checked':''} aria-label="${i+1}행 일괄서식 선택"><span>${i+1}</span></label>`;tr.append(num);
  b.columns.forEach((_,j)=>{const td=document.createElement('td');td.dataset.colIndex=String(j);td.innerHTML=`<input aria-label="${i+1}행 ${j+1}열 값" value="${esc(row[j]??'')}" data-cell="${i},${j}"/>`;tr.append(td)});
  const cell=document.createElement('td');cell.className='table-row-actions';
  cell.innerHTML=`<button data-row-before="${i}" title="이 행 위에 새 행 삽입">＋↑</button><button data-row-after="${i}" title="이 행 아래에 새 행 삽입">＋↓</button><button data-row-delete="${i}" title="이 행 삭제">×</button>`;tr.append(cell);body.append(tr)
 });
 tbl.append(body);
 const calcWidth=()=>46+95+b.columnWidths.reduce((a,x)=>a+x,0);
 tbl.style.width=calcWidth()+'px';box.replaceChildren(tbl);box.scrollLeft=oldX;box.scrollTop=oldY;
 function markSelection(row,col){
  state.tableUI={blockId:b.id,selectedRow:Math.max(0,Math.min(b.rows.length-1,row)),selectedCol:Math.max(0,Math.min(b.columns.length-1,col))};
  box.querySelectorAll('[data-row-index]').forEach(el=>el.classList.toggle('row-picked',+el.dataset.rowIndex===state.tableUI.selectedRow));
  box.querySelectorAll('[data-col-head]').forEach(el=>el.classList.toggle('col-picked',+el.dataset.colHead===state.tableUI.selectedCol));
  const label=$('selectedRowLabel');if(label)label.textContent=(state.tableUI.selectedRow+1)+'행 선택';
 }
 function applyWidth(j,value){
  const n=Math.max(72,Math.min(600,Math.round(Number(value)||150)));
  b.columnWidths[j]=n;
  const col=groups.querySelector(`col[data-col-width="${j}"]`);if(col)col.style.width=n+'px';
  const input=box.querySelector(`input[data-width-col="${j}"]`);if(input&&document.activeElement!==input)input.value=String(n);
  tbl.style.width=calcWidth()+'px';schedulePreview();return n;
 }
 box.onfocusin=e=>{
  const cell=e.target.closest('input[data-cell]');
  if(cell){const [i,j]=cell.dataset.cell.split(',').map(Number);markSelection(i,j)}
  const col=e.target.closest('input[data-col],input[data-width-col]');
  if(col){const j=Number(col.dataset.col??col.dataset.widthCol);markSelection(state.tableUI.selectedRow,j)}
 };
 box.oninput=e=>{
  const input=e.target;
  if(input.dataset.col!=null){const j=+input.dataset.col;b.columns[j]=input.value;if(b.cellRich)delete b.cellRich[`h:${j}`];schedulePreview()}
  else if(input.dataset.cell){const [i,j]=input.dataset.cell.split(',').map(Number);b.rows[i][j]=input.value;if(b.cellRich)delete b.cellRich[`r:${i}:${j}`];schedulePreview()}
  else if(input.dataset.widthCol!=null){const v=Number(input.value);if(Number.isFinite(v)&&v>=72)applyWidth(+input.dataset.widthCol,v)}
 };
 box.onchange=e=>{
  if(e.target.dataset.batchRow!=null){const row=Number(e.target.dataset.batchRow),set=new Set(state.tableUI.checkedRows||[]);e.target.checked?set.add(row):set.delete(row);state.tableUI.checkedRows=[...set].sort((a,b)=>a-b);const counter=document.getElementById('tableBatchSelectedCount');if(counter)counter.textContent=`선택한 행 ${state.tableUI.checkedRows.length}개`;return;}
  if(e.target.dataset.widthCol!=null)e.target.value=String(applyWidth(+e.target.dataset.widthCol,e.target.value))
};
 box.onclick=e=>{
  const target=e.target.closest('button');if(!target)return;
  const d=target.dataset;
  if(d.selectRow!=null){markSelection(+d.selectRow,state.tableUI.selectedCol);return}
  if(d.rowBefore!=null){insertTableRow(b,+d.rowBefore);return}
  if(d.rowAfter!=null){insertTableRow(b,+d.rowAfter+1);return}
  if(d.rowDelete!=null){deleteTableRow(b,+d.rowDelete);return}
  if(d.colDelete!=null){if(b.columns.length<=1)return toast('열은 최소 하나 필요합니다.','error');const j=+d.colDelete;window.dfMoveTableCellStyles?.(b,j,0,true);b.columns.splice(j,1);b.columnWidths.splice(j,1);if(b.columnFormats)b.columnFormats.splice(j,1);if(b.headerFormats)b.headerFormats.splice(j,1);b.rows.forEach(r=>r.splice(j,1));state.tableUI.selectedCol=Math.min(j,b.columns.length-1)}
  else if(d.colMove){const i=+d.colI,j=i+Number(d.colMove);if(swapArray(b.columns,i,j)){window.dfMoveTableCellStyles?.(b,i,j);swapArray(b.columnWidths,i,j);if(b.columnFormats)swapArray(b.columnFormats,i,j);if(b.headerFormats)swapArray(b.headerFormats,i,j);b.rows.forEach(r=>swapArray(r,i,j));state.tableUI.selectedCol=j}}
  else if(d.fitCol!=null){const j=+d.fitCol;applyWidth(j,fitColumnWidth(b,j));box.querySelector(`input[data-width-col="${j}"]`).value=String(b.columnWidths[j]);return}
  else return;
  tableStructureChanged(b,selectedTableRow(b));
 };
 // Resizing works even when the containing pane is wider than the entire initial editor.
 box.querySelectorAll('.column-resize-handle').forEach(handle=>{
  const j=+handle.dataset.resizeCol;
  let startX=0,startWidth=0,active=false;
  handle.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   e.preventDefault();e.stopPropagation();
   markSelection(state.tableUI.selectedRow,j);
   startX=e.clientX;startWidth=b.columnWidths[j];active=true;
   handle.setPointerCapture(e.pointerId);handle.classList.add('is-resizing');
   document.body.classList.add('resizing-table-column');
  });
  handle.addEventListener('pointermove',e=>{
   if(!active)return;applyWidth(j,startWidth+(e.clientX-startX));
  });
  const finish=()=>{active=false;handle.classList.remove('is-resizing');document.body.classList.remove('resizing-table-column');};
  handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);
  handle.addEventListener('dblclick',e=>{e.preventDefault();applyWidth(j,fitColumnWidth(b,j))});
 });
}
// Photoshop-style non-exporting rulers and drag-to-create guides.
const rulerGuideState={drag:null,coordinateLabel:null};
function showGuideCoordinate(e,axis,pos){
 let label=rulerGuideState.coordinateLabel;
 if(!label){
  label=document.createElement('div');
  label.className='df81-guide-coordinate';
  label.setAttribute('role','status');
  label.setAttribute('aria-live','off');
  document.body.appendChild(label);
  rulerGuideState.coordinateLabel=label;
 }
 label.textContent=`${axis==='x'?'X':'Y'}: ${Math.round(Number(pos)||0)} px`;
 label.style.display='block';
 // The tooltip follows the pointer, but stays inside the visible viewport.
 const w=label.offsetWidth||88,h=label.offsetHeight||27;
 label.style.left=Math.max(6,Math.min(window.innerWidth-w-6,e.clientX+14))+'px';
 label.style.top=Math.max(6,Math.min(window.innerHeight-h-6,e.clientY+17))+'px';
}
function hideGuideCoordinate(){
 const label=rulerGuideState.coordinateLabel;
 if(label){label.remove();rulerGuideState.coordinateLabel=null;}
}
function tabGuides(){const t=currentTab();if(!t)return [];if(!Array.isArray(t.guides))t.guides=[];return t.guides}
function guideEnabled(){return state.mode==='editor'&&!!currentTab()&&!['poster','notice'].includes(currentTab().type)}
function guidePaper(){return $('previewPaper')}
function guideCoord(e,axis){const box=guidePaper().getBoundingClientRect(),factor=state.width/Math.max(1,box.width);return Math.round(Math.max(0,Math.min(axis==='x'?state.width:box.height*factor,(axis==='x'?e.clientX-box.left:e.clientY-box.top)*factor)))}
function renderRulers(){
 const stage=$('previewStage'),top=$('previewTopRuler'),side=$('previewSideRuler');
 if(!stage)return;
 const enabled=guideEnabled();stage.classList.toggle('guides-disabled',!enabled);
 const scroller=$('previewScroll');if(scroller)scroller.classList.toggle('df169-guides-disabled',!enabled);
 if(!enabled)return;
 const paper=guidePaper();if(!paper||!scroller)return;
 const pp=paper.getBoundingClientRect(),rt=top.getBoundingClientRect(),ss=scroller.getBoundingClientRect();
 if(pp.width<=0)return;
 // v1.6.9: rulers are OUTSIDE the zoomed stage, so use true screen pixels.
 // Their left edge now reaches the content-pane boundary at every zoom level.
 const scale=pp.width/state.width;
 const unit=state.width>1600?200:100;
 top.replaceChildren();side.replaceChildren();
 const x0=pp.left-rt.left;
 const startX=Math.ceil((-x0/scale)/unit)*unit;
 const endX=Math.floor((rt.width-x0)/scale/unit)*unit;
 for(let v=startX;v<=endX;v+=unit){const t=document.createElement('span');t.className='ruler-number';t.style.left=(x0+v*scale)+'px';t.textContent=String(v);top.appendChild(t)}
 // Vertical ruler stays at the content pane's left edge while document scrolls.
 const paperY=pp.top-ss.top+scroller.scrollTop;
 const paperH=Math.max(pp.height,scroller.clientHeight-(pp.top-ss.top));
 side.style.top=paperY+'px';side.style.height=Math.max(1,paperH)+'px';
 side.style.transform=`translateX(${scroller.scrollLeft}px)`;
 for(let v=0;v<=paperH/scale;v+=200){const t=document.createElement('span');t.className='side-number';t.style.top=(v*scale)+'px';t.textContent=String(v);side.appendChild(t)}
 top.style.backgroundSize=`${Math.max(8,50*scale)}px 5px,auto`;
 side.style.backgroundSize=`5px ${Math.max(8,50*scale)}px,auto`;
}
function renderGuides(){
 const overlay=$('guideOverlay'),paper=guidePaper(),scroller=$('previewScroll');if(!overlay||!paper||!scroller)return;
 overlay.replaceChildren();if(!guideEnabled())return;
 // Full-width editing guides: positions stay tied to the 860px output document,
 // but visible lines span from content blocks to the properties pane.
 const pr=paper.getBoundingClientRect(),sr=scroller.getBoundingClientRect();
 const paperX=pr.left-sr.left+scroller.scrollLeft;
 const paperY=pr.top-sr.top+scroller.scrollTop;
 const scale=pr.width/state.width;
 overlay.style.left='0px';overlay.style.top='0px';
 // Do not derive this from scrollWidth/scrollHeight: the overlay itself can
 // otherwise keep an old oversized scroll region after zooming out.
 const stageRect=$('previewStage').getBoundingClientRect();
 overlay.style.width=Math.ceil(Math.max(scroller.clientWidth,stageRect.right-sr.left+scroller.scrollLeft))+'px';
 overlay.style.height=Math.ceil(Math.max(scroller.clientHeight,stageRect.bottom-sr.top+scroller.scrollTop))+'px';
 const guides=tabGuides();
 for(const g of guides){const el=document.createElement('div');el.className='guide-line guide-'+g.axis;el.dataset.guideId=g.id;
  if(g.axis==='x')el.style.left=(paperX+g.pos*scale)+'px';else el.style.top=(paperY+g.pos*scale)+'px';
  el.title=`${g.axis==='x'?'X':'Y'}: ${Math.round(Number(g.pos)||0)} px · 드래그로 이동 · 눈금자로 옮겨 삭제`;
  el.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();startGuideDrag(e,g,'existing')});
  overlay.appendChild(el);
 }
}
function startGuideDrag(e,guide,kind){
 if(!guideEnabled()||rulerGuideState.drag)return;
 const axis=guide.axis;
 rulerGuideState.drag={guide,kind,axis,id:e.pointerId,startX:e.clientX,startY:e.clientY,moved:false};
 document.body.classList.add('guide-dragging');
 // Existing guides show their position as soon as the user grabs them.
 if(kind==='existing')showGuideCoordinate(e,axis,guide.pos);
 const move=ev=>{const d=rulerGuideState.drag;if(!d||ev.pointerId!==d.id)return;if(Math.hypot(ev.clientX-d.startX,ev.clientY-d.startY)>4)d.moved=true;if(!d.moved)return;guide.pos=guideCoord(ev,axis);renderGuides();showGuideCoordinate(ev,axis,guide.pos);};
 const end=ev=>{
  if(!rulerGuideState.drag||ev.pointerId!==rulerGuideState.drag.id)return;
  const ruler=(axis==='x'?$('previewSideRuler'):$('previewTopRuler'))?.getBoundingClientRect();
  const backToRuler=ruler?(axis==='x'?ev.clientX<=ruler.right+5:ev.clientY<=ruler.bottom+5):false;
  if(backToRuler||(kind==='new'&&!rulerGuideState.drag.moved)){const t=currentTab();if(t)t.guides=tabGuides().filter(x=>x.id!==guide.id)}
  rulerGuideState.drag=null;document.body.classList.remove('guide-dragging');hideGuideCoordinate();
  window.removeEventListener('pointermove',move,true);window.removeEventListener('pointerup',end,true);window.removeEventListener('pointercancel',end,true);
  renderGuides();
 };
 window.addEventListener('pointermove',move,true);window.addEventListener('pointerup',end,true);window.addEventListener('pointercancel',end,true);
 renderGuides();
}
function initPreviewGuides(){
 const top=$('previewTopRuler'),side=$('previewSideRuler'),scroller=$('previewScroll'),overlay=$('guideOverlay');
 if(!top||!side||!scroller||!overlay)return;
 // Remove the rulers from the zoomed stage. The viewport owns the rulers and
 // guide overlay, so neither shrinks away from the two pane boundaries.
 scroller.prepend(top);
 scroller.append(side,overlay);
 top.addEventListener('pointerdown',e=>{if(e.button!==0||!guideEnabled())return;e.preventDefault();const g={id:uid(),axis:'y',pos:guideCoord(e,'y')};tabGuides().push(g);startGuideDrag(e,g,'new')});
 side.addEventListener('pointerdown',e=>{if(e.button!==0||!guideEnabled())return;e.preventDefault();const g={id:uid(),axis:'x',pos:guideCoord(e,'x')};tabGuides().push(g);startGuideDrag(e,g,'new')});
 window.addEventListener('resize',()=>{renderRulers();renderGuides()});
 let scrollUpdateQueued=false;
 scroller.addEventListener('scroll',()=>{if(scrollUpdateQueued)return;scrollUpdateQueued=true;requestAnimationFrame(()=>{scrollUpdateQueued=false;renderRulers();renderGuides()})},{passive:true});
 const root=$('previewPaper');
 if(typeof ResizeObserver!=='undefined'){const obs=new ResizeObserver(()=>{if(!guideEnabled())return;renderRulers();renderGuides()});obs.observe(root)}
 renderRulers();renderGuides();
}
// v1.6.5.82 — editor-only zoom. Does not change output width or project content.
function initEditorPreviewZoom(){
 const stage=$('previewStage'),slider=$('previewZoomSlider'),scroller=$('previewScroll');if(!stage||!slider||!scroller)return;
 // Lock the unscaled document-stage width. CSS zoom alone would otherwise shrink a 100%-width
 // child to fit its parent, producing only partial enlargement (e.g. 200% looking like 150%).
 const stageNaturalWidth=()=>{const cs=getComputedStyle(scroller);return Math.max(280,scroller.clientWidth-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0))};
 const updateStageWidth=()=>{stage.style.width=stageNaturalWidth()+'px'};
 const read=()=>{try{const v=Number(localStorage.getItem('detailflow.editorZoom'));return Number.isFinite(v)&&v>=50&&v<=200?v:100}catch{return 100}};
 state.editorPreviewZoom=read();
 const fitButton=$('df169ZoomFit');
 let fitActive=(()=>{try{return localStorage.getItem('detailflow.editorPreviewFit')!=='false'}catch{return true}})();
 function fitPercent(){
  // 28px breathing space is enough for selection handles, even when a page fits edge-to-edge.
  const available=Math.max(1,scroller.clientWidth-28);
  return Math.max(50,Math.min(200,Math.floor(available/Math.max(1,state.width)*100/5)*5));
 }
 function showFitState(){if(fitButton){fitButton.classList.toggle('active',fitActive);fitButton.setAttribute('aria-pressed',String(fitActive));fitButton.title=fitActive?'화면 맞춤 사용 중 · 직접 배율을 조절하면 해제됩니다':'미리보기를 작업 영역 너비에 맞게 확대·축소'}}
 function centerPreviewOnViewport(){
  // CSS zoom and flexbox do not agree on centering a shrunken flex item.
  // If smaller than the viewport, move the stage visually to the viewport center;
  // if larger, keep the true document position and center using horizontal scrolling.
  stage.style.left='0px';
  scroller.scrollLeft=0;
  const view=scroller.getBoundingClientRect(),page=stage.getBoundingClientRect();
  const offset=(page.left+page.width/2)-(view.left+view.width/2);
  if(offset<0)stage.style.left=(-offset/Math.max(.5,Number(state.editorPreviewZoom||100)/100))+'px';
  else scroller.scrollLeft=offset;
 }
 function apply(v,persist=true,manual=true){
  if(manual){fitActive=false;try{localStorage.setItem('detailflow.editorPreviewFit','false')}catch{}showFitState()}
  const prev=state.editorPreviewZoom||100;
  const amount=Math.max(50,Math.min(200,Math.round((Number(v)||100)/5)*5));
  state.editorPreviewZoom=amount;updateStageWidth();stage.style.zoom=String(amount/100);
  // 100% is at the physical midpoint, while the right half offers extra zoom room.
  slider.value=String(amount<=100?amount-50:50+(amount-100)/2);$('previewZoomValue').textContent=amount+'%';
  if(persist){try{localStorage.setItem('detailflow.editorZoom',String(amount))}catch{}}
  // Keep the editor page centered whether it fits or overflows horizontally.
  requestAnimationFrame(()=>{centerPreviewOnViewport();renderRulers();renderGuides()});
  return prev!==amount;
 }
 state.setEditorPreviewZoom=apply;
 state.refreshEditorFit=()=>{if(fitActive&&state.mode==='editor')apply(fitPercent(),false,false)};
 if(fitButton)fitButton.onclick=()=>{fitActive=true;try{localStorage.setItem('detailflow.editorPreviewFit','true')}catch{}showFitState();apply(fitPercent(),true,false)};
 showFitState();
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{updateStageWidth();if(fitActive)apply(fitPercent(),false,false);else requestAnimationFrame(()=>{centerPreviewOnViewport();renderRulers();renderGuides()})}).observe(scroller);
 $('previewZoomOut').onclick=()=>apply(state.editorPreviewZoom-10);
 $('previewZoomIn').onclick=()=>apply(state.editorPreviewZoom+10);
 $('previewZoomReset').onclick=()=>apply(100);
 slider.oninput=e=>{const t=Number(e.target.value);apply(t<=50?50+t:100+(t-50)*2)};
 // Ctrl/Cmd +/- normally changes browser zoom. Intercept only when the preview is the active editor,
 // and never while typing or while a modal is open. Standard browser zoom remains available elsewhere.
 document.addEventListener('keydown',e=>{
  if(!(e.ctrlKey||e.metaKey)||e.altKey||e.shiftKey&&e.key!=='+'||state.mode!=='editor'||currentTab()?.type==='myshop')return;
  if(e.target?.closest?.('input,textarea,select,[contenteditable="true"],.modal'))return;
  const add=e.key==='+'||e.key==='='||e.code==='NumpadAdd';
  const sub=e.key==='-'||e.key==='_'||e.code==='NumpadSubtract';
  if(!add&&!sub)return;
  e.preventDefault();e.stopImmediatePropagation();apply(state.editorPreviewZoom+(add?10:-10));
 },true);
 apply(fitActive?fitPercent():state.editorPreviewZoom,false,false);
}
function schedulePreview(){const id=++state.renderVersion;clearTimeout(schedulePreview.timer);schedulePreview.timer=setTimeout(()=>renderPreview(id),85)}
async function renderPreview(version){
 const root=$('previewPaper'),scroller=$('previewScroll');
 if(currentTab()?.type==='notice'){await renderNoticePreview(version);return}
 if(isPosterTab()){await renderPosterTabPreview(version);return}
 if(version!==state.renderVersion)return;
 const oldScroll=scroller.scrollTop;
 if(!state.blocks.length){
  root.innerHTML='<div class="empty-state"><div class="empty-icon">▧</div><h3>아직 콘텐츠가 없습니다</h3><p>이곳에 JPG/PNG 이미지를 끌어다 놓아도 됩니다.</p><button class="btn primary" id="emptyAdd">첫 이미지 불러오기</button></div>';
  $('emptyAdd').onclick=()=>{$('fileImages').multiple=true;$('fileImages').click()};
  return;
 }
 // Build off-DOM: replacing an empty intermediate canvas would reset long-page scroll.
 const fragment=document.createDocumentFragment();
 const pendingInlineTexts=[];const pendingImageTransforms=[];const pendingGalleryItems=[];
 const previewBlocks=state.blocks.filter(b=>!b.hidden);
 if(!previewBlocks.length){root.innerHTML='<div class="empty-state"><p>모든 블록이 숨겨져 있습니다. 왼쪽 눈 아이콘으로 다시 표시하세요.</p></div>';return}
 for(const [blockIndex,b] of previewBlocks.entries()){
  if(version!==state.renderVersion)return;
  const wrapper=document.createElement('div');
  wrapper.className='preview-unit'+(b.id===state.selected?' active hint-visible':'')+(isBlockSelected(b.id)&&b.id!==state.selected?' multi-selected':'');
  wrapper.dataset.blockId=b.id;
  wrapper.innerHTML=`<span class="unit-label">⠿ ${esc(b.name)} · Ctrl/⌘+클릭 다중 선택 · Ctrl+C 복사 / Ctrl+V 붙여넣기</span>`;
  wrapper.tabIndex=0;
  const edge=document.createElement('button');edge.type='button';edge.className='df-multi-edge';edge.title='이 블록 추가 선택 / 선택 해제 (Ctrl·⌘ + 클릭과 동일)';edge.setAttribute('aria-label',`${b.name} 추가 선택`);edge.textContent=isBlockSelected(b.id)?'✓':'＋';edge.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation()});edge.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();selectBlock(b.id,{additive:true});});wrapper.append(edge);
  wrapper.setAttribute('role','button');
  wrapper.setAttribute('aria-label',`${b.name} 선택, Ctrl 또는 Command와 함께 누르면 추가 선택`);
  fragment.append(wrapper);
  wrapper.addEventListener('click',e=>{if(e.target.closest('.spacer-grip,.preview-inline-text,.preview-text-panel'))return;selectBlock(b.id,{additive:e.ctrlKey||e.metaKey});wrapper.focus({preventScroll:true})});
  if(['table','gallery','banner'].includes(b.type))wrapper.addEventListener('dblclick',e=>{if(e.target.closest('.preview-text-panel'))return;e.preventDefault();openPreviewTextPanel(wrapper,b)});
  wrapper.addEventListener('keydown',e=>{if(e.target!==wrapper)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();selectBlock(b.id,{additive:e.ctrlKey||e.metaKey})}});
  startBlockDrag(wrapper,b.id);
  try{
   const cvs=b.type==='text'?await renderTextBlock(b,state.width,true):await renderBlock(b,state.width);
   if(version!==state.renderVersion)return;
   cvs.draggable=false;
   wrapper.append(cvs);
   if(b.type==='spacer'){
     wrapper.classList.add('spacer-preview-unit');
     wrapper.style.setProperty('--df-spacer-preview-bg',b.background||'#ffffff');
     const tag=document.createElement('span');tag.className='spacer-height-label';tag.textContent=`여백 ${b.height??36}px`;wrapper.append(tag);
     for(const side of ['top','bottom']){const grip=document.createElement('div');grip.className='spacer-grip spacer-grip-'+side;grip.dataset.side=side;grip.setAttribute('role','slider');grip.setAttribute('aria-label',side==='top'?'위쪽 손잡이로 여백 높이 조절':'아래쪽 손잡이로 여백 높이 조절');grip.title=side==='top'?'위로 드래그하여 여백 늘리기':'아래로 드래그하여 여백 늘리기';grip.innerHTML='<span>↕</span>';wrapper.append(grip);startSpacerGrip(grip,b,wrapper,cvs)}
   }else if(b.type==='text'){pendingInlineTexts.push({wrapper,b,canvas:cvs})}
   if(b.type==='text'&&b.inlineStickers?.length){const layer=document.createElement('div');layer.className='df-text-sticker-layer';for(const st of b.inlineStickers.slice(0,12)){const icon=document.createElement('img');icon.src=st.src;icon.alt=st.name||'이모티콘';layer.append(icon)}wrapper.append(layer)}
   else if(b.type==='image'){pendingImageTransforms.push({wrapper,b,canvas:cvs})}
   else if(b.type==='gallery'){pendingGalleryItems.push({wrapper,b,canvas:cvs})}

  }catch(err){
   const message=document.createElement('div');
   message.style.cssText='padding:20px;background:#fff2f2;color:#b34444;line-height:1.6';
   message.textContent=`${b.name}: ${err.message}`;
   wrapper.append(message);
  }
  const gapToNext=blockIndex<previewBlocks.length-1?(state.gap+imageGapAfter(b)):0;
  if(gapToNext>0){
   const spacer=document.createElement('div');spacer.className='preview-gap';
   spacer.style.height=(gapToNext/state.width*root.clientWidth)+'px';
   fragment.append(spacer);
  }
 }
 if(version!==state.renderVersion)return;
 window.dfCloseGalleryPhotoCrop?.({refresh:false});
 root.replaceChildren(fragment);
 pendingInlineTexts.forEach(x=>{if(x.wrapper.isConnected)bindTextTransform(x.wrapper,x.b,x.canvas)});
 pendingImageTransforms.forEach(x=>{if(x.wrapper.isConnected)bindImageTransform(x.wrapper,x.b,x.canvas)});
 pendingGalleryItems.forEach(x=>{if(!x.wrapper.isConnected)return;bindGalleryPreviewItems(x.wrapper,x.b,x.canvas);window.dfMountGalleryEditors?.(x.wrapper,x.b,x.canvas)});
 scroller.scrollTop=oldScroll;renderRulers();renderGuides();
}
function syncPosterSelectionUI(){
 const blocks=state.blocks.filter(b=>!b.hidden&&b.type==='posterImage');
 const all=$('posterSelectAll');if(all){all.checked=blocks.length>0&&blocks.every(b=>b.exportSelected!==false);all.indeterminate=blocks.some(b=>b.exportSelected!==false)&&blocks.some(b=>b.exportSelected===false)}
 const label=$('posterSelectedCount');if(label)label.textContent=`${blocks.filter(b=>b.exportSelected!==false).length}/${blocks.length}개 선택`;
 const selected=activeBlock();const check=$('propPosterSelected');if(check&&selected?.type==='posterImage')check.checked=selected.exportSelected!==false;
}
function bindPosterTransform(wrapper,stage,canvas,b){
 let interaction=null;stage.style.touchAction='none';
 stage.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  const check=e.target.closest('.poster-check');if(check)return;
  e.preventDefault();e.stopPropagation();
  if(state.selected!==b.id)selectBlock(b.id);
  const corner=e.target.closest('.poster-corner')?.dataset.corner||null;
  interaction={pointer:e.pointerId,corner,startX:e.clientX,startY:e.clientY,zoom:Number(b.zoom)||100,panX:Number(b.panX)||0,panY:Number(b.panY)||0};
  stage.setPointerCapture(e.pointerId);
  stage.classList.add('is-transforming');
 });
 stage.addEventListener('pointermove',e=>{
  if(!interaction||interaction.pointer!==e.pointerId)return;
  e.preventDefault();e.stopPropagation();
  const rect=canvas.getBoundingClientRect(),fx=1000/Math.max(1,rect.width);
  const dx=(e.clientX-interaction.startX)*fx,dy=(e.clientY-interaction.startY)*fx;
  if(interaction.corner){
   const signX=interaction.corner.includes('r')?1:-1,signY=interaction.corner.includes('b')?1:-1;
   const delta=(dx*signX+dy*signY)/2;
   b.zoom=Math.max(100,Math.min(500,interaction.zoom+delta*.4));
  }else{b.panX=interaction.panX+dx;b.panY=interaction.panY+dy}
  queuePosterCanvasUpdate(b);
 });
 const stop=e=>{if(!interaction||interaction.pointer!==e.pointerId)return;interaction=null;stage.classList.remove('is-transforming');try{stage.releasePointerCapture(e.pointerId)}catch{}queuePosterCanvasUpdate(b)};
 stage.addEventListener('pointerup',stop);stage.addEventListener('pointercancel',stop);stage.addEventListener('lostpointercapture',()=>{interaction=null;stage.classList.remove('is-transforming')});
 stage.addEventListener('wheel',e=>{
  e.preventDefault();e.stopPropagation();if(state.selected!==b.id)selectBlock(b.id);
  b.zoom=Math.max(100,Math.min(500,(Number(b.zoom)||100)+(e.deltaY<0?6:-6)));
  queuePosterCanvasUpdate(b);
 },{passive:false});
 stage.addEventListener('dblclick',e=>{e.preventDefault();e.stopPropagation();b.zoom=100;b.panX=0;b.panY=0;queuePosterCanvasUpdate(b)});
}
function bindImageTransform(wrapper,b,canvas){
 imageBlockSchema(b);wrapper.classList.add('image-transform-unit');wrapper.dataset.blockId=b.id;canvas.classList.add('preview-image-canvas');
 const stage=document.createElement('div');stage.className='image-photo-stage';
 const outline=document.createElement('div');outline.className='image-transform-outline';
 outline.innerHTML=['tl','tr','bl','br'].map(c=>`<span class="image-corner image-corner-${c}" data-corner="${c}" title="드래그하여 확대 또는 축소"></span>`).join('');
 const rotator=document.createElement('span');rotator.className='df75-image-rotate-grip';rotator.dataset.rotationGrip='true';rotator.title='드래그하여 사진 회전';rotator.textContent='↻';outline.append(rotator);
 const frameHandle=document.createElement('span');frameHandle.className='image-frame-height-handle';frameHandle.title='드래그하여 사진 박스 높이 조절';frameHandle.setAttribute('aria-label','사진 박스 높이 조절');frameHandle.textContent='↕ 박스 높이';
 const widthHandle=document.createElement('span');widthHandle.className='image-frame-width-handle';widthHandle.title='드래그하여 사진 박스 가로폭 조절';widthHandle.setAttribute('aria-label','사진 박스 가로폭 조절');widthHandle.textContent='↔ 폭';
 const updateStageFrame=()=>{const fw=Math.max(180,Math.min(canvas.width,Number(b.frameWidth)||canvas.width));const left=b.frameAlign==='left'?0:b.frameAlign==='right'?canvas.width-fw:(canvas.width-fw)/2;stage.style.left=(left/canvas.width*100)+'%';stage.style.width=(fw/canvas.width*100)+'%';stage.style.right='auto'};
 outline.append(frameHandle,widthHandle);stage.append(outline);wrapper.append(stage);updateStageFrame();
 let interaction=null;stage.style.touchAction='none';
 stage.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;e.preventDefault();e.stopPropagation();
  if(state.selected!==b.id)selectBlock(b.id);
  const corner=e.target.closest('.image-corner')?.dataset.corner||null;
  const frameResize=!!e.target.closest('.image-frame-height-handle');
  const widthResize=!!e.target.closest('.image-frame-width-handle');
  const rotationGrip=!!e.target.closest('.df75-image-rotate-grip');
  interaction={pointer:e.pointerId,corner,frameResize,widthResize,rotationGrip,startX:e.clientX,startY:e.clientY,zoom:Number(b.zoom)||100,panX:Number(b.panX)||0,panY:Number(b.panY)||0,frameHeight:Number(b.frameHeight)||canvas.height,frameWidth:Number(b.frameWidth)||canvas.width};
  stage.setPointerCapture(e.pointerId);stage.classList.add('is-transforming');wrapper.draggable=false;
 });
 stage.addEventListener('pointermove',e=>{
  if(!interaction||interaction.pointer!==e.pointerId)return;e.preventDefault();e.stopPropagation();
  const rect=canvas.getBoundingClientRect(),fx=canvas.width/Math.max(1,rect.width),fy=canvas.height/Math.max(1,rect.height);
  const dx=(e.clientX-interaction.startX)*fx,dy=(e.clientY-interaction.startY)*fy;
  if(interaction.rotationGrip){const bounds=stage.getBoundingClientRect(),centerX=bounds.left+bounds.width/2,centerY=bounds.top+bounds.height/2;b.rotation=Math.max(-180,Math.min(180,Math.round(Math.atan2(e.clientY-centerY,e.clientX-centerX)*180/Math.PI+90)));for(const id of ['df75ImageRotate','df75ImageRotateNum'])if($(id))$(id).value=b.rotation;}
  else if(interaction.frameResize){
   b.frameHeight=Math.max(80,Math.min(4000,Math.round(interaction.frameHeight+dy)));
   if($('propImageHeight'))$('propImageHeight').value=b.frameHeight;
   canvas.style.height=(b.frameHeight/canvas.width*rect.width)+'px';
  }else if(interaction.widthResize){
   b.frameWidth=Math.max(180,Math.min(canvas.width,Math.round(interaction.frameWidth+dx*2)));
   if($('propImageWidth'))$('propImageWidth').value=b.frameWidth;updateStageFrame();
  }else if(interaction.corner){
   const signX=interaction.corner.includes('r')?1:-1,signY=interaction.corner.includes('b')?1:-1;
   const delta=(dx*signX+dy*signY)/2;
   b.zoom=Math.max(100,Math.min(500,interaction.zoom+delta*.4));
  }else{b.panX=interaction.panX+dx*(1000/(Number(b.frameWidth)||canvas.width));b.panY=interaction.panY+dy*(1000/canvas.height)}
  queueImageCanvasUpdate(b);
 });
 const stop=e=>{if(!interaction||interaction.pointer!==e.pointerId)return;const resize=interaction.frameResize||interaction.widthResize;interaction=null;stage.classList.remove('is-transforming');wrapper.draggable=true;try{stage.releasePointerCapture(e.pointerId)}catch{}if(resize)schedulePreview();else queueImageCanvasUpdate(b)};
 stage.addEventListener('pointerup',stop);stage.addEventListener('pointercancel',stop);stage.addEventListener('lostpointercapture',()=>{interaction=null;stage.classList.remove('is-transforming');wrapper.draggable=true});
 stage.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();if(state.selected!==b.id)selectBlock(b.id);b.zoom=Math.max(100,Math.min(500,(Number(b.zoom)||100)+(e.deltaY<0?6:-6)));queueImageCanvasUpdate(b)},{passive:false});
 stage.addEventListener('dblclick',e=>{e.preventDefault();e.stopPropagation();b.zoom=100;b.panX=0;b.panY=0;queueImageCanvasUpdate(b)});
}

async function renderPosterTabPreview(version){
 const root=$('previewPaper'),scroller=$('previewScroll'),oldScroll=scroller.scrollTop;
 const blocks=state.blocks.filter(b=>!b.hidden&&b.type==='posterImage');
 const fragment=document.createDocumentFragment(),toolbar=document.createElement('div');
 toolbar.className='banner-select-toolbar';
 toolbar.innerHTML=`<div class="poster-select-group"><label class="banner-select-all"><input type="checkbox" id="posterSelectAll"> 전체 선택</label><span id="posterSelectedCount" class="poster-selection-count"></span></div><div class="poster-toolbar-right"><label class="poster-base-inline">배너 이름 <input id="previewPosterBaseName" class="poster-base-input" value="${esc(posterBaseLabel())}" placeholder="예: 쇼핑백"></label><button type="button" class="quick-btn poster-add-action" id="previewPosterAdd">＋ 배너 추가</button></div>`;
 fragment.append(toolbar);
 const grid=document.createElement('div');grid.className='poster-grid';fragment.append(grid);
 if(!blocks.length){grid.innerHTML='<div class="poster-empty-grid">추가된 배너가 없습니다. 위의 <b>배너 추가</b> 버튼을 눌러 시작하세요.</div>'}
 for(const [i,b] of blocks.entries()){
  if(version!==state.renderVersion)return;
  posterTone(b);
  const wrapper=document.createElement('div');wrapper.className='preview-unit poster-unit'+(b.id===state.selected?' active':'');wrapper.dataset.blockId=b.id;wrapper.tabIndex=0;
  wrapper.innerHTML=`<div class="poster-card-top"><span class="poster-number">배너 ${i+1} · ${esc(b.name)}</span><label class="poster-check" title="이 배너 JPG 출력 선택"><input type="checkbox" data-poster-check="${esc(b.id)}" ${b.exportSelected!==false?'checked':''}><span>선택</span></label></div>`;
  const stage=document.createElement('div');stage.className='poster-photo-stage';
  try{const canvas=await renderPosterImageBlock(b,480);if(version!==state.renderVersion)return;canvas.draggable=false;canvas.className='poster-photo-canvas';stage.append(canvas);}
  catch(err){const msg=document.createElement('div');msg.className='poster-image-error';msg.textContent=err.message;stage.append(msg)}
  const tools=document.createElement('div');tools.className='poster-transform-outline';tools.innerHTML=['tl','tr','bl','br'].map(c=>`<span class="poster-corner poster-corner-${c}" data-corner="${c}" title="드래그하여 확대 또는 축소"></span>`).join('');stage.append(tools);
  wrapper.append(stage);
  const hint=document.createElement('div');hint.className='poster-card-hint';hint.textContent=b.src?'사진 드래그: 위치 이동 · 모서리: 확대/축소':'사진 불러오기 또는 사진을 이곳으로 끌어놓기';wrapper.append(hint);
  stage.addEventListener('click',e=>{e.stopPropagation();if(state.selected!==b.id)selectBlock(b.id)});
  wrapper.addEventListener('click',e=>{if(e.target.closest('.poster-check'))return;if(state.selected!==b.id)selectBlock(b.id)});
  if(stage.querySelector('canvas'))bindPosterTransform(wrapper,stage,stage.querySelector('canvas'),b);
  grid.append(wrapper);
 }
 if(version!==state.renderVersion)return;
 root.replaceChildren(fragment);
 root.querySelector('#previewPosterAdd').onclick=addPosterFromUI;
 const baseInput=root.querySelector('#previewPosterBaseName');if(baseInput)baseInput.oninput=e=>{setPosterBaseName(e.target.value);syncPosterNameUI()};
 root.querySelector('#posterSelectAll').onchange=e=>{blocks.forEach(b=>b.exportSelected=e.target.checked);root.querySelectorAll('[data-poster-check]').forEach(x=>x.checked=e.target.checked);syncPosterSelectionUI()};
 root.querySelectorAll('[data-poster-check]').forEach(input=>input.onchange=e=>{const b=state.blocks.find(x=>x.id===e.target.dataset.posterCheck);if(b){b.exportSelected=e.target.checked;syncPosterSelectionUI()}});
 syncPosterSelectionUI();scroller.scrollTop=oldScroll;
}
function clearPreviewDropGuide(){
 $('previewScroll').classList.remove('drop-active');
 $('previewPaper').querySelector('.preview-drop-guide')?.remove();
}
function getPreviewInsertPosition(clientY){
 const root=$('previewPaper'),units=[...root.querySelectorAll('.preview-unit')];
 if(!units.length)return {index:0,top:0};
 for(let i=0;i<units.length;i++){
  const rect=units[i].getBoundingClientRect();
  if(clientY<rect.top+rect.height/2)return {index:i,top:units[i].offsetTop};
 }
 const last=units[units.length-1];
 return {index:units.length,top:last.offsetTop+last.offsetHeight};
}
function bindPreviewDrop(){
 const scroller=$('previewScroll'),paper=$('previewPaper');
 let insertion=0;
 const imageFiles=files=>Array.from(files||[]).filter(f=>isImageFile(f));
 scroller.addEventListener('dragover',e=>{
  const types=Array.from(e.dataTransfer?.types||[]);
  const internal=types.includes('application/x-detailflow-block');
  const external=types.includes('Files');
  if(!internal&&!external)return;
  e.preventDefault();e.stopPropagation();
  e.dataTransfer.dropEffect=internal?'move':'copy';
  const bounds=scroller.getBoundingClientRect(),edge=54;
  // Autoscroll when a dragged item approaches the top or bottom of the preview.
  if(e.clientY<bounds.top+edge)scroller.scrollTop-=Math.max(8,Math.round((bounds.top+edge-e.clientY)/3));
  if(e.clientY>bounds.bottom-edge)scroller.scrollTop+=Math.max(8,Math.round((e.clientY-(bounds.bottom-edge))/3));
  if(isPosterTab()||currentTab()?.type==='notice'){insertion=state.blocks.length;scroller.classList.add('drop-active');return}
  const target=getPreviewInsertPosition(e.clientY);insertion=target.index;
  scroller.classList.add('drop-active');
  let line=paper.querySelector('.preview-drop-guide');
  if(!line){line=document.createElement('div');line.className='preview-drop-guide';paper.append(line)}
  line.style.top=target.top+'px';
 });
 scroller.addEventListener('drop',async e=>{
  e.preventDefault();e.stopPropagation();
  const id=e.dataTransfer?.getData('application/x-detailflow-block')||'';
  const files=imageFiles(e.dataTransfer?.files);
  clearPreviewDropGuide();
  if(currentTab()?.type==='notice'){
   const file=Array.from(e.dataTransfer?.files||[]).find(f=>/\.(xls|xlsx|csv|json)$/i.test(f.name));
   if(file){if(/\.json$/i.test(file.name))await importNoticeSource(file);else await noticeRouteDroppedExcel(file)}else toast('구성 과자 엑셀 또는 DB 업데이트용 파일(JSON/엑셀)을 놓아 주세요.','error');
   return;
  }
  if(id&&!isPosterTab()){moveBlockToIndex(id,insertion);toast('미리보기에서 블록 순서를 변경했습니다.','success');return}
  if(!files.length){if(!id)toast('JPG, PNG, WebP, GIF 이미지 파일을 놓아 주세요.','error');return}
  if(isPosterTab()){
   const loader=busy('배너 사진 추가 중',`${files.length}개 사진을 배너로 가져옵니다.`);
   try{
    const photos=[];for(const f of files){const src=await fileToDataURL(f);photos.push(posterImageNew(f.name.replace(/\.[^.]+$/,''),src,f.name))}
    const targetId=e.target.closest('.poster-unit')?.dataset.blockId||null;
    applyPosterPhotos(photos,targetId);
    render();toast(`${files.length}장 사진을 배너에 추가했습니다.`,'success');
   }catch(err){toast(err.message,'error')}finally{loader.close()}
   return;
  }
  const loader=busy('사진을 미리보기에 삽입 중',`${files.length}개 이미지를 처리하고 있습니다.`);
  try{
   const added=await imageFilesToBlocks(files);
   state.blocks.splice(Math.min(insertion,state.blocks.length),0,...added);
   state.selected=added[0]?.id||state.selected;
   render();
   toast(`${added.length}개 이미지를 지정한 위치에 삽입했습니다.`,'success');
  }catch(err){toast('사진 추가 실패: '+err.message,'error')}finally{loader.close()}
 });
 scroller.addEventListener('dragleave',e=>{if(!scroller.contains(e.relatedTarget))clearPreviewDropGuide()});
 document.addEventListener('drop',e=>{if(!scroller.contains(e.target))clearPreviewDropGuide()});
}
function drawLines(ctx,lines,x,y,lineHeight,align){ctx.textAlign=align||'left';for(const line of lines){ctx.fillText(line,x,y);y+=lineHeight}}
function makeCanvas(w,h){const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.max(1,Math.round(h));return c}
const fontName='"Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
function wrapText(ctx,text,maxWidth){const all=[];for(let rawLine of String(text??'').split(/\r?\n/)){if(!rawLine){all.push('');continue}let line='';for(const char of Array.from(rawLine)){if(line && ctx.measureText(line+char).width>maxWidth){all.push(line);line=char}else line+=char}all.push(line)}return all}
const palettes={infoGrid:{bg:'#ffffff',head:'#dedede',ink:'#202020',line:'#777777',headInk:'#262626'},minimal:{bg:'#ffffff',head:'#ebeff3',ink:'#253449',line:'#d8e0e9',headInk:'#263d55'},blue:{bg:'#ffffff',head:'#dcebf9',ink:'#21384b',line:'#c9dcea',headInk:'#1a4e83'},beige:{bg:'#fcfaf7',head:'#e9e1d8',ink:'#4b4038',line:'#ded4c8',headInk:'#5b4c40'},dark:{bg:'#ffffff',head:'#293e55',ink:'#22364c',line:'#d5dce3',headInk:'#ffffff'}};
const imageCache=new Map();
async function loadImage(src){if(imageCache.has(src))return imageCache.get(src);const promise=new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('이미지를 읽을 수 없습니다.'));img.src=src});imageCache.set(src,promise);if(imageCache.size>100)imageCache.delete(imageCache.keys().next().value);return promise}
function posterGeometry(img,b,W){
 const iw=img.naturalWidth,ih=img.naturalHeight;
 const zoom=Math.max(1,Math.min(5,(Number(b.zoom)||100)/100));
 const scale=Math.max(W/iw,W/ih)*zoom;
 const w=iw*scale,h=ih*scale;
 const maxX=Math.max(0,(w-W)/2),maxY=Math.max(0,(h-W)/2);
 if(!Number.isFinite(Number(b.panX)))b.panX=(Number(b.posX)||0)*maxX*1000/W/100;
 if(!Number.isFinite(Number(b.panY)))b.panY=(Number(b.posY)||0)*maxY*1000/W/100;
 const x=Math.max(-maxX,Math.min(maxX,Number(b.panX)||0)*(W/1000));
 const y=Math.max(-maxY,Math.min(maxY,Number(b.panY)||0)*(W/1000));
 return {x:(W-w)/2+x,y:(W-h)/2+y,w,h,maxX:maxX*1000/W,maxY:maxY*1000/W};
}
function clampPosterPan(b,img){const geo=posterGeometry(img,b,1000);b.panX=Math.max(-geo.maxX,Math.min(geo.maxX,Number(b.panX)||0));b.panY=Math.max(-geo.maxY,Math.min(geo.maxY,Number(b.panY)||0));}
function imageFrameHeight(b,img,W){imageBlockSchema(b);const natural=Math.round(Math.min(W,b.frameWidth||W)*img.naturalHeight/img.naturalWidth);return Math.max(80,Math.round(b.frameHeight||natural));}
function imageGeometry(img,b,W,H){
 const iw=img.naturalWidth,ih=img.naturalHeight;
 const zoom=Math.max(1,Math.min(5,(Number(b.zoom)||100)/100));
 const scale=Math.max(W/iw,H/ih)*zoom;
 const w=iw*scale,h=ih*scale;
 const maxX=Math.max(0,(w-W)/2),maxY=Math.max(0,(h-H)/2);
 const x=Math.max(-maxX,Math.min(maxX,Number(b.panX)||0)*(W/1000));
 const y=Math.max(-maxY,Math.min(maxY,Number(b.panY)||0)*(H/1000));
 return {x:(W-w)/2+x,y:(H-h)/2+y,w,h,maxX:maxX*1000/W,maxY:maxY*1000/Math.max(1,H)};
}
function clampImagePan(b,img,W=1000,H){const hh=H||imageFrameHeight(b,img,W);const geo=imageGeometry(img,b,W,hh);b.panX=Math.max(-geo.maxX,Math.min(geo.maxX,Number(b.panX)||0));b.panY=Math.max(-geo.maxY,Math.min(geo.maxY,Number(b.panY)||0));}
function paintImageCanvas(canvas,b,img){
 const W=canvas.width,H=canvas.height,ctx=canvas.getContext('2d',{willReadFrequently:true});
 const fw=Math.max(180,Math.min(W,Number(b.frameWidth)||W)),fx=b.frameAlign==='left'?0:b.frameAlign==='right'?W-fw:Math.floor((W-fw)/2);
 ctx.clearRect(0,0,W,H);ctx.fillStyle=b.blockFillColor||'#ffffff';ctx.fillRect(0,0,W,H);
 ctx.save();ctx.beginPath();ctx.rect(fx,0,fw,H);ctx.clip();
 if(img){const g=imageGeometry(img,b,fw,H);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';const angle=(Number(b.rotation)||0)*Math.PI/180;if(angle){const cs=Math.abs(Math.cos(angle)),sn=Math.abs(Math.sin(angle)),cover=Math.max((fw*cs+H*sn)/Math.max(1,g.w),(fw*sn+H*cs)/Math.max(1,g.h),1);ctx.save();ctx.translate(fx+fw/2,H/2);ctx.rotate(angle);ctx.drawImage(img,(g.x-fw/2)*cover,(g.y-H/2)*cover,g.w*cover,g.h*cover);ctx.restore()}else ctx.drawImage(img,fx+g.x,g.y,g.w,g.h);applyPosterTone(ctx,W,posterTone(b),H)}
 else{ctx.fillStyle='#f4f7fa';ctx.fillRect(fx,0,fw,H);ctx.strokeStyle='#cbd8e5';ctx.lineWidth=2;ctx.strokeRect(fx+1,1,fw-2,H-2);ctx.fillStyle='#8799aa';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`600 ${Math.max(18,Math.round(fw*.045))}px ${fontName}`;ctx.fillText('＋ 사진을 추가해 주세요',fx+fw/2,H/2)}
 ctx.restore();
 // White side margins remain part of the 860px output page, not the photo frame.
 if(fw<W){ctx.fillStyle=b.blockFillColor||'#fff';if(fx>0)ctx.fillRect(0,0,fx,H);if(fx+fw<W)ctx.fillRect(fx+fw,0,W-fx-fw,H)}
}
function queueImageCanvasUpdate(b){
 const key='img-'+b.id;imageDrawVersions[key]=(imageDrawVersions[key]||0)+1;
 if(imageDrawRequests[key])return;
 imageDrawRequests[key]=requestAnimationFrame(async()=>{
  delete imageDrawRequests[key];const version=imageDrawVersions[key];
  const wrapper=[...document.querySelectorAll('.preview-unit.image-transform-unit')].find(x=>x.dataset.blockId===b.id);
  const canvas=wrapper?.querySelector('canvas.preview-image-canvas');
  if(!canvas)return;
  try{const img=b.src?await loadImage(b.src):null;if(version!==imageDrawVersions[key]){queueImageCanvasUpdate(b);return}if(img)clampImagePan(b,img,b.frameWidth||canvas.width,canvas.height);paintImageCanvas(canvas,b,img);}catch(err){console.warn('이미지 미리보기 오류',err)}
  if(state.selected===b.id){const status=$('imageZoomStatus');if(status)status.textContent=Math.round(Number(b.zoom)||100)+'%'}
 });
}
const imageDrawRequests={},imageDrawVersions={};
function smoothStep(a,b,v){const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
function applyPosterTone(ctx,W,tone,H=W){
 const vals=posterToneFields.map(f=>Number(tone[f.key])||0);
 if(!vals.some(v=>v!==0))return;
 const [ev,contrast,highlights,shadows,whites,blacks,texture,clarity,dehaze,vibrance,saturation]=vals;
 const data=ctx.getImageData(0,0,W,H),pixels=data.data;
 const expo=Math.pow(2,ev),gain=1+contrast*.011+clarity*.0025+dehaze*.0035;
 const strength=texture*.0012, vibr=vibrance*.01,sat=(100+saturation)/100;
 const stride=W*4,base=texture?new Uint8ClampedArray(pixels):null;
 for(let i=0;i<pixels.length;i+=4){
  let r=pixels[i]/255,g=pixels[i+1]/255,b=pixels[i+2]/255;
  let lum=.2126*r+.7152*g+.0722*b;
  let toneDelta=(highlights*.0034)*smoothStep(.45,.90,lum)+(shadows*.0034)*(1-smoothStep(.08,.55,lum))+(whites*.0024)*smoothStep(.72,.99,lum)+(blacks*.0024)*(1-smoothStep(.02,.32,lum));
  const haze=dehaze*.00055*(lum-.45);
  r=(r*expo-.5)*gain+.5+toneDelta+haze;
  g=(g*expo-.5)*gain+.5+toneDelta+haze;
  b=(b*expo-.5)*gain+.5+toneDelta+haze;
  const gray=.2126*r+.7152*g+.0722*b;
  const chroma=Math.max(r,g,b)-Math.min(r,g,b);
  const adaptive=1+vibr*(1-Math.max(0,Math.min(1,chroma)));
  const chromaGain=Math.max(0,sat*adaptive*(1+dehaze*.001));
  r=gray+(r-gray)*chromaGain;g=gray+(g-gray)*chromaGain;b=gray+(b-gray)*chromaGain;
  if(base&&i>=stride&&i<pixels.length-stride&&i%stride>=4&&i%stride<stride-4){
   const t0=(base[i-4]+base[i+4]+base[i-stride]+base[i+stride])/4/255;
   const t1=(base[i-3]+base[i+5]+base[i-stride+1]+base[i+stride+1])/4/255;
   const t2=(base[i-2]+base[i+6]+base[i-stride+2]+base[i+stride+2])/4/255;
   r+=strength*(base[i]/255-t0);g+=strength*(base[i+1]/255-t1);b+=strength*(base[i+2]/255-t2);
  }
  pixels[i]=Math.max(0,Math.min(255,Math.round(r*255)));
  pixels[i+1]=Math.max(0,Math.min(255,Math.round(g*255)));
  pixels[i+2]=Math.max(0,Math.min(255,Math.round(b*255)));
 }
 ctx.putImageData(data,0,0);
}
function paintPosterCanvas(canvas,b,img){
 const W=canvas.width,ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.clearRect(0,0,W,W);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,W);
 if(img){const g=posterGeometry(img,b,W);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(img,g.x,g.y,g.w,g.h);applyPosterTone(ctx,W,posterTone(b));}
 else{ctx.fillStyle='#f4f7fa';ctx.fillRect(0,0,W,W);ctx.strokeStyle='#cbd8e5';ctx.lineWidth=2;ctx.strokeRect(1,1,W-2,W-2);ctx.fillStyle='#8799aa';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`600 ${Math.max(18,Math.round(W*.045))}px ${fontName}`;ctx.fillText('＋ 사진을 추가해 주세요',W/2,W/2)}
}
async function renderPosterImageBlock(b,size){
 const W=Math.max(200,Math.round(size||1000)),canvas=makeCanvas(W,W);
 const img=b.src?await loadImage(b.src):null;
 if(img)clampPosterPan(b,img);
 paintPosterCanvas(canvas,b,img);
 return canvas;
}
function queuePosterCanvasUpdate(b){
 if(!isPosterTab())return;
 const key=b.id;posterDrawVersions[key]=(posterDrawVersions[key]||0)+1;
 if(posterDrawRequests[key])return;
 posterDrawRequests[key]=requestAnimationFrame(async()=>{
  delete posterDrawRequests[key];const version=posterDrawVersions[key];
  const wrapper=[...document.querySelectorAll('.poster-unit')].find(x=>x.dataset.blockId===key);
  const canvas=wrapper?.querySelector('canvas.poster-photo-canvas');
  if(!canvas)return;
  try{const img=b.src?await loadImage(b.src):null;if(version!==posterDrawVersions[key]){queuePosterCanvasUpdate(b);return}if(img)clampPosterPan(b,img);paintPosterCanvas(canvas,b,img);}
  catch(err){console.warn('배너 미리보기 오류',err)}
  if(state.selected===key){const status=$('posterZoomStatus');if(status)status.textContent=Math.round(Number(b.zoom)||100)+'%'}
 });
}
const posterDrawRequests={},posterDrawVersions={};
function truncateCanvasText(ctx,str,width){let text=String(str||'');if(ctx.measureText(text).width<=width)return text;while(text.length>1&&ctx.measureText(text+'…').width>width)text=text.slice(0,-1);return text+'…'}
// Photo+specification mask: only the image moves; card frame, captions and exports stay fixed.
// photoCropX/Y store frame-relative offsets so different output/preview sizes match.
function galleryPhotoCropGeometry(img,x,y,w,h,fit='cover',position='center',item=null){
 const iw=Math.max(1,img?.naturalWidth||img?.width||1),ih=Math.max(1,img?.naturalHeight||img?.height||1);
 const base=(fit==='contain'?Math.min(w/iw,h/ih):Math.max(w/iw,h/ih));
 const zoom=Math.max(25,Math.min(500,Number(item?.photoCropZoom)||100))/100;
 const dw=iw*base*zoom,dh=ih*base*zoom;
 const ax=fit==='contain'?.5:(position==='left'?0:position==='right'?1:.5);
 const ay=fit==='contain'?.5:(position==='top'?0:position==='bottom'?1:.5);
 const baseX=x+(w-dw)*ax,baseY=y+(h-dh)*ay;
 const rawX=baseX+(Number(item?.photoCropX)||0)*w;
 const rawY=baseY+(Number(item?.photoCropY)||0)*h;
 // If image fills one axis, don't allow the mask to expose a white strip.
 // With contain mode, permit centered letterboxing but never let the picture escape the frame.
 const clampOffset=(value,frameStart,frameLength,drawLength)=>drawLength>=frameLength
   ?Math.max(frameStart+frameLength-drawLength,Math.min(frameStart,value))
   :Math.max(frameStart,Math.min(frameStart+frameLength-drawLength,value));
 return {x:clampOffset(rawX,x,w,dw),y:clampOffset(rawY,y,h,dh),w:dw,h:dh,baseX,baseY,zoom:zoom*100};
}
window.dfGalleryPhotoCropGeometry=galleryPhotoCropGeometry;
function drawGalleryPhoto(ctx,img,x,y,w,h,fit='cover',position='center',item=null){
 ctx.fillStyle='#f5f6f7';ctx.fillRect(x,y,w,h);
 if(!img)return false;
 const g=galleryPhotoCropGeometry(img,x,y,w,h,fit,position,item);
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.drawImage(img,g.x,g.y,g.w,g.h);
 ctx.restore();return true;
}

async function renderGalleryBlock(b,width){
 ensureGallerySchema(b);
 const W=Math.floor(width),items=b.items||[],font=Math.max(12,Math.min(60,Number(b.fontSize)||23)),pad=Math.max(8,Number(b.padding)||20),fontFace=resolveFont(b.fontFamily);
 const margin=Math.floor(W*.052),columnGap=Math.max(0,Math.min(80,Number(b.photoColumnGap??14))),layout=b.photoOnly===true?'below':(b.layout==='beside'?'beside':'below'),cols=Math.max(1,Math.min(8,Number(b.columnsCount)||4));
 const rowGap=Math.max(0,Math.min(80,Number(b.rowGap??8))),fit=b.imageFit==='contain'?'contain':'cover';
 const media=await Promise.all(items.map(async item=>item.src?loadImage(item.src).catch(()=>null):null));
 const measure=makeCanvas(W,2).getContext('2d');
 const usable=W-margin*2,cellW=layout==='beside'?usable:(usable-columnGap*(cols-1))/cols;
 const photoW=layout==='beside'?Math.max(130,Math.round(usable*.30)):cellW;
 const legacyPhotoH=layout==='beside'?Math.min(190,Math.round(W*.20)):Math.max(100,Math.round(cellW*.92));
 const photoH=galleryPhotoHeight(b,items[0],photoW,legacyPhotoH);
 const textW=layout==='beside'?Math.max(80,usable-photoW-columnGap-16):Math.max(35,cellW-pad);
 const textContent=items.map(item=>galleryVisibleRows(b,item).map((f,idx)=>{
  const isFirst=idx===0,sz=Number(f.format?.size)|| (isFirst?font:Math.max(11,font*(layout==='below'?.76:.85)));
  const weight=isFirst?'700':'400',ff=resolveFont(f.format?.family||b.fontFamily);
  measure.font=`${weight} ${sz}px ${ff}`;
  const inline=isFirst?f.value:`${f.label}: ${f.value}`;
  const segments=!isFirst&&measure.measureText(inline).width>textW?[`${f.label}:`,f.value]:[inline];
  const lines=segments.flatMap(line=>wrapText(measure,line,textW));
  return {lines,size:sz,bold:isFirst,lineHeight:sz*1.32,after:idx===0?7:3,color:f.format?.color||(isFirst?b.textColor||'#21364b':'#68798a'),family:ff,underline:f.format?.underline??b.underline};
 }));
 const textHeights=textContent.map(rows=>Math.max(0,rows.reduce((sum,r)=>sum+r.lines.length*r.lineHeight+r.after,0)));
 const itemHeights=textHeights.map(v=>layout==='beside'?Math.max(photoH,v+12):photoH+12+v+18);
 const rowHeights=[];
 if(layout==='beside')rowHeights.push(...itemHeights);else for(let i=0;i<items.length;i+=cols)rowHeights.push(Math.max(...itemHeights.slice(i,i+cols)));
 const titleText=String(b.name??'').trim(),titleFont=Math.max(23,font+5),titleAlign=['left','center','right'].includes(b.titleAlign)?b.titleAlign:'center';
 measure.font=`700 ${titleFont}px ${fontFace}`;
 const titleLines=(b.photoOnly!==true&&b.galleryShowTitle!==false&&titleText)?wrapText(measure,titleText,usable):[],titleLineH=titleFont*1.36;
 const top=titleLines.length?Math.ceil(22+titleLines.length*titleLineH+17):18,titleBottom=18;
 const H=Math.max(titleLines.length?110:40,top+rowHeights.reduce((acc,h)=>acc+h,0)+Math.max(0,rowHeights.length-1)*rowGap+titleBottom);
 if(H>16000)throw new Error('사진 규격표가 너무 깁니다. 여러 블록으로 나누어 주세요.');
 const c=makeCanvas(W,H),ctx=c.getContext('2d');ctx.fillStyle=b.blockFillColor||'#fff';ctx.fillRect(0,0,W,H);
 const hitRects=[];galleryPreviewRects.set(b,hitRects);
 if(titleLines.length){
  ctx.fillStyle=b.textColor||'#273c52';ctx.font=`700 ${titleFont}px ${fontFace}`;ctx.textBaseline='top';ctx.textAlign=titleAlign;
  const tx=titleAlign==='center'?W/2:titleAlign==='right'?W-margin:margin;
  titleLines.forEach((line,i)=>drawCanvasText(ctx,line,tx,22+i*titleLineH,b.underline));
 }
 let y=top;
 for(let ri=0;ri<rowHeights.length;ri++){
  const start=layout==='beside'?ri:ri*cols,count=layout==='beside'?1:Math.min(cols,items.length-start);
  for(let k=0;k<count;k++){
   const i=start+k,item=items[i],image=media[i],boxX=margin+(layout==='beside'?0:k*(cellW+columnGap)),boxW=layout==='beside'?photoW:cellW;
   hitRects.push({id:item.id,x:boxX,y,w:layout==='beside'?usable:boxW,h:rowHeights[ri],photoX:boxX,photoY:y,photoW:boxW,photoH});
   const hasImage=drawGalleryPhoto(ctx,image,boxX,y,boxW,photoH,fit,item.photoPosition||'center',item);
   if(!hasImage){ctx.fillStyle='#8798a9';ctx.font=`${Math.max(11,Math.min(18,font))}px ${fontFace}`;ctx.textAlign='center';ctx.fillText('＋ 사진 첨부',boxX+boxW/2,y+photoH/2-10);ctx.textAlign='left'}
   ctx.strokeStyle='#e5e9ed';ctx.lineWidth=1;ctx.strokeRect(boxX+.5,y+.5,boxW-1,photoH-1);
   const badgeText=item.badgeVisible===false?'':String(item.badgeText||'').trim();
   if(badgeText&&window.dfGalleryEffectiveBadgeStyle){
    const f=window.dfGalleryEffectiveBadgeStyle(b,item.id);
    const padX=Math.max(8,Math.round(f.size*.55)),padY=Math.max(4,Math.round(f.size*.28));
    ctx.save();ctx.font=`${f.weight} ${f.size}px ${resolveFont(f.family)}`;
    const badgeW=Math.min(boxW-12,Math.ceil(ctx.measureText(badgeText).width+Math.max(0,badgeText.length-1)*f.letterSpacing+f.textIndent)+2*padX);
    const badgeH=Math.ceil(Math.max(f.size*f.lineHeight,f.size+4)+2*padY),bx=boxX+6,by=y+6;
    ctx.beginPath();ctx.rect(bx,by,badgeW,badgeH);ctx.clip();
    if(f.bg){ctx.fillStyle=f.bg;ctx.fillRect(bx,by,badgeW,badgeH)}
    ctx.fillStyle=f.color;ctx.textAlign=f.align;ctx.textBaseline='middle';
    if(f.letterSpacing&&typeof ctx.letterSpacing==='string')ctx.letterSpacing=f.letterSpacing+'px';
    const tx=f.align==='center'?bx+badgeW/2:f.align==='right'?bx+badgeW-padX:bx+padX+f.textIndent;
    ctx.fillText(badgeText,tx,by+badgeH/2,Math.max(1,badgeW-padX*2));
    if(f.underline){ctx.strokeStyle=f.color;ctx.lineWidth=Math.max(1,f.size/14);ctx.beginPath();ctx.moveTo(bx+padX,by+badgeH/2+f.size*.38);ctx.lineTo(bx+badgeW-padX,by+badgeH/2+f.size*.38);ctx.stroke()}
    ctx.restore();
   }
   const tx=layout==='beside'?boxX+boxW+columnGap:boxX+pad/2;
   const ty=layout==='beside'?y+Math.max(8,(rowHeights[ri]-textHeights[i])/2):y+photoH+12;
   ctx.textBaseline='top';ctx.textAlign='left';let yy=ty;
   for(const row of textContent[i]){
    ctx.fillStyle=row.color;ctx.font=`${row.bold?'700':'400'} ${row.size}px ${row.family}`;
    for(const line of row.lines){drawCanvasText(ctx,line,tx,yy,row.underline);yy+=row.lineHeight}
    yy+=row.after;
   }
  }
  y+=rowHeights[ri]+rowGap;
 }
 return c;
}
function canvasRound(ctx,x,y,w,h,r,fill,stroke){
 ctx.beginPath();const rr=Math.max(0,Math.min(r,w/2,h/2));ctx.moveTo(x+rr,y);ctx.arcTo(x+w,y,x+w,y+h,rr);ctx.arcTo(x+w,y+h,x,y+h,rr);ctx.arcTo(x,y+h,x,y,rr);ctx.arcTo(x,y,x+w,y,rr);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}
}
function fontLines(ctx,text,width,size,weight,face){ctx.font=`${weight} ${Math.round(size)}px ${face}`;return wrapText(ctx,text||'',Math.max(60,width));}
function paintLines(ctx,lines,x,y,size,lineHeight,color,face,weight='400',align='left'){
 ctx.fillStyle=color;ctx.textBaseline='top';ctx.textAlign=align;ctx.font=`${weight} ${Math.round(size)}px ${face}`;
 for(const line of lines){drawCanvasText(ctx,line,x,y,ctx.dfUnderline);y+=lineHeight}return y;
}
function drawTruck(ctx,x,y,color){
 ctx.save();ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=4;ctx.lineJoin='round';
 ctx.strokeRect(x+8,y+17,39,29);ctx.beginPath();ctx.moveTo(x+47,y+28);ctx.lineTo(x+64,y+28);ctx.lineTo(x+74,y+38);ctx.lineTo(x+74,y+46);ctx.lineTo(x+47,y+46);ctx.stroke();
 for(const cx of [25,60]){ctx.beginPath();ctx.arc(x+cx,y+49,6,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+cx,y+49,2.2,0,Math.PI*2);ctx.fill();ctx.fillStyle=color}ctx.restore();
}
function drawTick(ctx,x,y,color){ctx.save();ctx.strokeStyle=color;ctx.lineWidth=3.5;ctx.lineCap='round';ctx.strokeRect(x,y,18,18);ctx.beginPath();ctx.moveTo(x+4,y+9);ctx.lineTo(x+8,y+13);ctx.lineTo(x+22,y-3);ctx.stroke();ctx.restore()}
function renderPresetBannerBlock(b,width){
 const W=Math.floor(width),face=resolveFont(b.fontFamily),base=Math.max(18,Math.min(76,Number(b.fontSize)||31)),scale=W/860;
 const font=Math.max(14,base*scale),small=Math.max(13,base*.55*scale),lead=Math.max(15,base*.83*scale),title=Math.max(22,base*1.22*scale),margin=42*scale;
 const color=b.foreground||'#333',bg=b.blockFillColor||b.background||'#f3eee5',rows=Array.isArray(b.items)?b.items:[],gap=15*scale;
 const measure=makeCanvas(W,1).getContext('2d');
 const heroLines=fontLines(measure,b.heading,W-margin*2,title,700,face);
 const subtitleLines=fontLines(measure,b.subtitle,W-margin*2,small,400,face);
 const footerLines=fontLines(measure,b.footer,W-margin*2,Math.max(12,small*.86),400,face);
 const hTitle=heroLines.length*title*1.35,hSub=subtitleLines.length*small*1.4;
 const footerH=(footerLines.length?footerLines.length*small*1.24+24*scale:0);
 if(b.template==='shipping'){
  const x=margin+28*scale,innerW=W-2*x,pad=32*scale;
  const rowData=rows.map(row=>{
   const headline=fontLines(measure,row.headline,innerW-56*scale,lead,700,face),desc=fontLines(measure,row.description,innerW-56*scale,small,400,face);
   return {headline,desc,height:headline.length*lead*1.5+desc.length*small*1.45+23*scale};
  });
  const topH=105*scale+hTitle+hSub+24*scale,cardH=topH+rowData.reduce((t,v)=>t+v.height,0)+footerH+70*scale;
  const H=cardH+margin*2,canvas=makeCanvas(W,H),ctx=canvas.getContext('2d');ctx.dfUnderline=!!b.underline;ctx.dfUnderline=!!b.underline;ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  canvasRound(ctx,margin,margin,W-2*margin,cardH,36*scale,'#ffffff');
  drawTruck(ctx,W/2-42*scale,margin+25*scale,'#171717');let y=margin+101*scale;
  y=paintLines(ctx,heroLines,W/2,y,title,title*1.35,color,face,700,'center')+10*scale;
  y=paintLines(ctx,subtitleLines,W/2,y,small,small*1.4,color,face,400,'center')+35*scale;
  for(let i=0;i<rows.length;i++){
   drawTick(ctx,x,y+3*scale,'#222222');const d=rowData[i];let yy=paintLines(ctx,d.headline,x+32*scale,y,lead,lead*1.5,color,face,700);
   yy+=4*scale;paintLines(ctx,d.desc,x+32*scale,yy,small,small*1.45,'#505050',face);y+=d.height;
  }
  y+=14*scale;paintLines(ctx,footerLines,W/2,y,small*.92,small*1.36,color,face,400,'center');return canvas;
 }
 if(b.template==='coupon'){
  const top=42*scale,txtW=W-2*margin,contentRows=rows.slice(0,5);
  const blocks=contentRows.map(row=>({badge:fontLines(measure,row.label,txtW-110*scale,small,700,face),head:fontLines(measure,row.headline,txtW-110*scale,font*1.14,700,face),detail:fontLines(measure,row.description,txtW-110*scale,small,400,face)}));
  const blockH=blocks.map(r=>r.badge.length*small*1.4+r.head.length*font*1.5+r.detail.length*small*1.45+35*scale);
  const H=top+hTitle+hSub+45*scale+blockH.reduce((a,c)=>a+c,0)+blocks.length*12*scale+footerH+50*scale;
  const canvas=makeCanvas(W,H),ctx=canvas.getContext('2d');ctx.dfUnderline=!!b.underline;ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  let y=top; y=paintLines(ctx,heroLines,W/2,y,title,title*1.35,color,face,700,'center');y+=6*scale;y=paintLines(ctx,subtitleLines,W/2,y,small,small*1.4,color,face,400,'center')+30*scale;
  for(let i=0;i<blocks.length;i++){
   const r=blocks[i],hh=blockH[i];canvasRound(ctx,margin,y,W-2*margin,hh,20*scale,'#fffaf6','#e7cab8');
   let yy=y+18*scale; yy=paintLines(ctx,r.badge,W/2,yy,small,small*1.4,'#9b6b58',face,700,'center')+9*scale;
   yy=paintLines(ctx,r.head,W/2,yy,font*1.14,font*1.5,color,face,700,'center')+6*scale;
   paintLines(ctx,r.detail,W/2,yy,small,small*1.45,'#7f5b4c',face,400,'center');y+=hh+12*scale;
  }
  paintLines(ctx,footerLines,W/2,y+15*scale,small*.86,small*1.24,color,face,400,'center');return canvas;
 }
 const isIntro=b.template==='intro',isExchange=b.template==='exchange',cardX=margin,cardW=W-2*margin,contentLeft=cardX+33*scale;
 const values=rows.map(row=>{
  const label=fontLines(measure,row.label,cardW-115*scale,small,600,face),head=fontLines(measure,row.headline,cardW-70*scale,font,700,face),detail=fontLines(measure,row.description,cardW-70*scale,small,400,face);
  return {label,head,detail,height:Math.max(132*scale,29*scale+label.length*small*1.35+head.length*font*1.3+detail.length*small*1.45+25*scale)};
 });
 const H=45*scale+hTitle+hSub+35*scale+values.reduce((t,v)=>t+v.height,0)+Math.max(0,values.length-1)*gap+footerH+40*scale;
 const canvas=makeCanvas(W,H),ctx=canvas.getContext('2d');ctx.dfUnderline=!!b.underline;ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 let y=35*scale;y=paintLines(ctx,heroLines,W/2,y,title,title*1.35,color,face,700,'center')+6*scale;
 y=paintLines(ctx,subtitleLines,W/2,y,small,small*1.4,color,face,400,'center')+32*scale;
 for(let i=0;i<values.length;i++){
  const item=values[i],h=item.height;canvasRound(ctx,cardX,y,cardW,h,7*scale,isIntro?'#fbfbf7':isExchange?'#ffffff':'#f9f8f5');
  if(!isIntro){canvasRound(ctx,cardX+24*scale,y-7*scale,50*scale,43*scale,7*scale,isExchange?'#416783':'#3c3d3b');ctx.fillStyle='#fff';ctx.font=`700 ${Math.max(17,small)}px ${face}`;ctx.textAlign='center';ctx.textBaseline='middle';drawCanvasText(ctx,String(i+1).padStart(2,'0'),cardX+49*scale,y+14*scale)}
  const headingX=isIntro?contentLeft:cardX+96*scale;
  let yy=y+20*scale;yy=paintLines(ctx,item.label,headingX,yy,small,small*1.35,color,face,500)+9*scale;
  yy=paintLines(ctx,item.head,contentLeft,yy,font,font*1.3,color,face,700)+6*scale;
  paintLines(ctx,item.detail,contentLeft,yy,small,small*1.45,isIntro?'#6b786c':isExchange?'#627383':'#31312f',face);
  y+=h+gap;
 }
 y+=5*scale;paintLines(ctx,footerLines,W/2,y,small*.86,small*1.24,color,face,400,'center');return canvas;
}
function renderBannerBlock(b,width){
 if(b.template&&b.template!=='simple')return renderPresetBannerBlock(b,width);
 const W=Math.floor(width),font=Math.max(14,Math.min(110,Number(b.fontSize)||36)),pad=Math.max(20,Number(b.padding)||100),fontFace=resolveFont(b.fontFamily),test=makeCanvas(W,1).getContext('2d');
 test.font=`700 ${font}px ${fontFace}`;const lines=wrapText(test,b.content||'',Math.max(70,W-120));const height=Math.max(220,lines.length*Math.ceil(font*1.55)+pad*2),c=makeCanvas(W,height),ctx=c.getContext('2d');ctx.dfUnderline=!!b.underline;
 ctx.fillStyle=b.blockFillColor||b.background||'#153c64';ctx.fillRect(0,0,W,height);ctx.fillStyle=b.foreground||'#ffffff';ctx.font=`700 ${font}px ${fontFace}`;ctx.textAlign='center';ctx.textBaseline='middle';let y=(height-(lines.length-1)*font*1.55)/2;lines.forEach((line,i)=>drawCanvasText(ctx,line,W/2,y+i*font*1.55,b.underline));return c;
}
// Photo transform coordinates use the text block's canonical 860px-wide canvas.
// Scale is cover-based, so the exported JPG never acquires empty margins.
function textPhotoGeometry(img,b,W,H){
 const iw=img.naturalWidth,ih=img.naturalHeight,zoom=Math.max(1,Math.min(5,(Number(b.photoZoom)||100)/100));
 const f=Math.max(W/iw,H/ih)*zoom,iw2=iw*f,ih2=ih*f;
 const maxX=Math.max(0,(iw2-W)/2),maxY=Math.max(0,(ih2-H)/2);
 const scale=W/860;
 const panX=Math.max(-maxX,Math.min(maxX,(Number(b.photoPanX)||0)*scale));
 const panY=Math.max(-maxY,Math.min(maxY,(Number(b.photoPanY)||0)*scale));
 return {x:(W-iw2)/2+panX,y:(H-ih2)/2+panY,w:iw2,h:ih2,maxX:maxX/scale,maxY:maxY/scale};
}
function clampTextPhotoPan(b,img){
 // Keep zoom fixed while dragging; the slider is the only zoom control.
 const geo=textPhotoGeometry(img,b,860,Math.max(1,Number(b.canvasHeight)||340));
 b.photoPanX=Math.max(-geo.maxX,Math.min(geo.maxX,Number(b.photoPanX)||0));
 b.photoPanY=Math.max(-geo.maxY,Math.min(geo.maxY,Number(b.photoPanY)||0));
 return geo;
}
// Paint only the photo/background canvas during a drag: keep the text transform DOM stable.
const textPhotoPaintTokens=new Map();
async function queueTextPhotoCanvasUpdate(b){
 if(!b.backgroundImage)return;
 const token=(textPhotoPaintTokens.get(b.id)||0)+1;
 textPhotoPaintTokens.set(b.id,token);
 const img=await loadImage(b.backgroundImage);
 if(textPhotoPaintTokens.get(b.id)!==token)return;
 clampTextPhotoPan(b,img);
 if(state.selected===b.id){const s=$('textPhotoZoom'),n=$('textPhotoZoomNum'),x=$('textPhotoPanX'),y=$('textPhotoPanY');if(s)s.value=b.photoZoom;if(n&&document.activeElement!==n)n.value=b.photoZoom;if(x&&document.activeElement!==x)x.value=Math.round(b.photoPanX);if(y&&document.activeElement!==y)y.value=Math.round(b.photoPanY)}
 const unit=Array.from(document.querySelectorAll('.preview-unit')).find(x=>x.dataset.blockId===b.id);
 const canvas=unit?.querySelector('canvas');if(!canvas)return;
 const next=await renderTextBlock(b,canvas.width,true);
 if(textPhotoPaintTokens.get(b.id)!==token||!canvas.isConnected)return;
 canvas.getContext('2d').drawImage(next,0,0,canvas.width,canvas.height);
}
async function renderTextBlock(b,W,skipText=false){
 textSchema(b);const scale=W/860,H=Math.max(1,Math.round(b.canvasHeight*scale));
 const canvas=makeCanvas(W,H),ctx=canvas.getContext('2d');
 if(b.blockFillColor){ctx.fillStyle=b.blockFillColor;ctx.fillRect(0,0,W,H)}
 if(b.background){ctx.fillStyle=b.background;const direct=b.textMode==='direct'&&b.directBox;if(direct)ctx.fillRect(direct.x*scale,direct.y*scale,direct.w*scale,direct.h*scale);else ctx.fillRect(0,0,W,H)}
 if(b.backgroundImage){
  const photo=await loadImage(b.backgroundImage);
  const layer=makeCanvas(W,H),imctx=layer.getContext('2d');
  const crop=textPhotoGeometry(photo,b,W,H);
  imctx.drawImage(photo,crop.x,crop.y,crop.w,crop.h);
  applyPosterTone(imctx,W,textPhotoTone(b),H);
  ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,(Number(b.photoOpacity)??100)/100));ctx.drawImage(layer,0,0);ctx.restore();
 }
 if(skipText)return canvas;
 const isDirect=b.textMode==='direct';
 const pad=Math.max(0,Number(b.padding)||0)*scale;
 const box=isDirect?(b.directBox||{x:0,y:0,w:860,h:b.canvasHeight}):b.textBox;
 const x=box.x*scale,y=box.y*scale,w=box.w*scale,h=box.h*scale;
 const size=Math.max(10,(Number(b.fontSize)||28)*scale),lh=size*1.65;
 if(b.boxBackground){ctx.fillStyle=b.boxBackground;ctx.fillRect(x,y,w,h)}
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 const inset=(isDirect?Math.max(0,Number(b.padding)||0)+textOutputSafeInset(b):6)*scale;
 const textX=x+inset,textY=y+inset,textW=Math.max(15,w-inset*2);
 renderRichTextCanvas(ctx,b,textX,textY,textW,h-inset*2-(b.inlineStickers?.length?65*scale:0),scale);
 if(Array.isArray(b.inlineStickers)&&b.inlineStickers.length){let xx=x+12*scale;const yy=y+h-59*scale;
  for(const item of b.inlineStickers.slice(0,12)){
   const img=await loadImage(item.src).catch(()=>null);if(img){const max=52*scale,ratio=Math.min(max/img.naturalWidth,max/img.naturalHeight);ctx.drawImage(img,xx,yy,img.naturalWidth*ratio,img.naturalHeight*ratio)}xx+=57*scale;if(xx+50*scale>x+w)break;
  }
 }
 ctx.restore();
 const bw=Math.max(0,Number(b.borderWidth)||0)*scale;if(bw){ctx.save();ctx.strokeStyle=b.borderColor||'#1d65b5';ctx.lineWidth=bw;ctx.setLineDash(b.borderStyle==='dashed'?[8*scale,5*scale]:[]);const rad=Math.max(0,Number(b.borderRadius)||0)*scale,xx=(isDirect?0:x)+bw/2,yy=(isDirect?0:y)+bw/2,ww=(isDirect?W:w)-bw,hh=(isDirect?H:h)-bw;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(xx,yy,ww,hh,Math.min(rad,ww/2,hh/2));else ctx.rect(xx,yy,ww,hh);ctx.stroke();ctx.restore()}return canvas;
}
function renderInfoCardTable(b,W){
 const rows=b.rows||[],outer=Math.round(W*.085),usable=W-outer*2;
 const labelW=usable*.285,fs=Math.max(16,Number(b.fontSize)||24),ctx0=makeCanvas(W,32).getContext('2d'),pad=Math.max(12,Number(b.pad)||16),family=resolveFont(b.fontFamily);
 ctx0.font=`400 ${fs}px ${family}`;const lineH=fs*1.5;
 const items=rows.map(row=>{const label=String(row?.[0]||'');const val=row.length>2?row.slice(1).map((v,i)=>`${b.columns[i+1]}: ${v??''}`).join(' / '):String(row?.[1]||'');const lines=wrapText(ctx0,val,usable-labelW-pad*2);return {label,lines,h:Math.max(70,lines.length*lineH+pad*2)}});
 const foot=String(b.footnote||'').trim();ctx0.font=`400 ${Math.max(13,fs*.75)}px ${family}`;const footlines=foot?wrapText(ctx0,foot,usable):[];const footH=footlines.length*Math.max(18,fs*1.2);
 const H=Math.round(145+items.reduce((a,it)=>a+it.h+12,0)+30+footH),c=makeCanvas(W,H),ctx=c.getContext('2d');ctx.fillStyle=b.blockFillColor||'#ffffff';ctx.fillRect(0,0,W,H);
 const title=b.name||'상품 정보';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#202020';ctx.font=`800 ${Math.max(30,fs*2)}px ${family}`;drawCanvasText(ctx,title,W/2,70,!!b.underline);
 let y=145;for(const it of items){ctx.fillStyle='#070707';ctx.fillRect(outer,y,labelW,it.h);ctx.strokeStyle='#111';ctx.lineWidth=1.7;ctx.strokeRect(outer,y,usable,it.h);
  ctx.font=`500 ${fs}px ${family}`;ctx.textAlign='center';ctx.fillStyle='#ffffff';ctx.textBaseline='middle';const labels=wrapText(ctx,it.label,labelW-18);labels.forEach((t,i)=>drawCanvasText(ctx,t,outer+labelW/2,y+it.h/2+(i-(labels.length-1)/2)*lineH,!!b.underline));
  ctx.fillStyle=b.textColor||'#222';ctx.textAlign='left';ctx.textBaseline='middle';it.lines.forEach((line,i)=>drawCanvasText(ctx,line,outer+labelW+pad,y+it.h/2+(i-(it.lines.length-1)/2)*lineH,!!b.underline));y+=it.h+12;
 }if(footlines.length){ctx.fillStyle='#556270';ctx.textAlign='left';ctx.textBaseline='top';ctx.font=`400 ${Math.max(13,fs*.75)}px ${family}`;footlines.forEach((line,i)=>drawCanvasText(ctx,line,outer,y+10+i*Math.max(18,fs*1.2),!!b.underline))}return c;
}
async function renderBlock(b,width){const W=Math.floor(width);if(b.type==='notice')return renderNoticeBlock(b,W);if(b.type==='spacer'){const c=makeCanvas(W,Math.max(1,Math.min(3000,Number(b.height)||36))),cx=c.getContext('2d');cx.fillStyle=b.blockFillColor||b.background||'#ffffff';cx.fillRect(0,0,c.width,c.height);return c}if(b.type==='gallery')return typeof window.renderGalleryBlock==='function'?window.renderGalleryBlock(b,W):renderGalleryBlock(b,W);if(b.type==='banner')return renderBannerBlock(b,W);if(b.type==='posterImage')return renderPosterImageBlock(b,Math.min(W,1000));if(b.type==='image'){imageBlockSchema(b);const img=await loadImage(b.src);const naturalHeight=Math.round(Math.min(W,b.frameWidth||W)*img.naturalHeight/img.naturalWidth);const height=Math.round(b.frameHeight||naturalHeight);if(height>16000)throw new Error('이미지 높이가 16,000px을 초과합니다. 원본 이미지를 나눈 뒤 등록해 주세요.');const cvs=makeCanvas(W,height);if(img)clampImagePan(b,img,Math.min(W,b.frameWidth||W),height);paintImageCanvas(cvs,b,img);return cvs}
 if(b.type==='text')return renderTextBlock(b,W,false);
 if(b.type==='shape'){
  const H=Math.max(50,Math.min(1500,Number(b.height)||340)),c=makeCanvas(W,H),ctx=c.getContext('2d');ctx.fillStyle=b.blockFillColor||'#ffffff';ctx.fillRect(0,0,W,H);
  const margin=Math.max(0,Math.min(W/2-5,Number(b.margin)||0)),sw=Math.max(0,Number(b.strokeWidth)||0),x=margin+sw/2,y=sw/2+14,w=W-2*x,h=H-2*y;
  ctx.fillStyle=b.fill||'#dceeff';ctx.strokeStyle=b.stroke||'#267ac5';ctx.lineWidth=sw;ctx.beginPath();
  if(b.shape==='ellipse')ctx.ellipse(W/2,H/2,Math.max(2,w/2),Math.max(2,h/2),0,0,Math.PI*2);
  else if(b.shape==='triangle'){ctx.moveTo(W/2,y);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+h);ctx.closePath()}
  else if(b.shape==='line'){ctx.moveTo(x,H/2);ctx.lineTo(x+w,H/2)}
  else if(b.shape==='round'&&ctx.roundRect)ctx.roundRect(x,y,w,h,Math.min(30,w/3,h/3));else ctx.rect(x,y,w,h);
  if(b.shape!=='line')ctx.fill();if(sw)ctx.stroke();
  if(b.content){ctx.fillStyle=b.textColor||'#1c344e';ctx.font=`600 ${Math.max(10,Number(b.fontSize)||30)}px ${resolveFont(b.fontFamily)}`;ctx.textBaseline='middle';ctx.textAlign='center';drawCanvasText(ctx,b.content,W/2,H/2,!!b.underline)}return c;
 }
 if(b.type==='table'){
  if(b.style==='infoCard')return renderInfoCardTable(b,W);
  const cols=b.columns?.length||1,pal=palettes[b.style]||palettes.minimal;
  const font=Math.max(11,Number(b.fontSize)||24),pad=Math.max(4,Number(b.pad)||14);
  const gridLineWidth=Math.max(.5,Math.min(6,Number(b.gridLineWidth)||1));
  const headerEdgeWidth=Math.max(0,Math.min(10,Number(b.headerEdgeWidth) || (b.style==='infoGrid'?2.8:2)));
  const bottomEdgeWidth=Math.max(0,Math.min(10,Number(b.bottomEdgeWidth) || (b.style==='infoGrid'?3:2)));
  const outer=Math.max(22,Math.floor(W*.045)),usable=W-outer*2;
  const preferred=ensureTableWidths(b),total=preferred.reduce((a,v)=>a+v,0);
  const colWidths=preferred.map(v=>v/total*usable);
  const colStarts=[];let px=outer;colWidths.forEach(w=>{colStarts.push(px);px+=w});
  const ctx0=makeCanvas(W,30).getContext('2d');
  const fs=Math.max(11,Math.min(font,Math.floor(Math.min(...colWidths)/2.3)));
  const colFormats=ensureTableColumnFormats(b);const sizeFor=j=>Math.max(10,Math.min(100,Number(colFormats[j]?.size)||fs));
  const familyFor=j=>resolveFont(colFormats[j]?.family||b.fontFamily);
  const fitText=(text,j)=>{ctx0.font=`400 ${sizeFor(j)}px ${familyFor(j)}`;return wrapText(ctx0,String(text||''),Math.max(12,colWidths[j]-pad*2))};
  const headWrap=b.columns.map((c,j)=>fitText(c,j));
  const rowWrap=(b.rows||[]).map(row=>b.columns.map((_,j)=>fitText(row[j]??'',j)));
  const lineHeight=Math.ceil(fs*1.5),rowH=parts=>Math.max(fs+pad*2,...parts.map((lines,j)=>lines.length*sizeFor(j)*1.45+pad*2));
  const hh=rowH(headWrap),rowHeights=rowWrap.map(rowH),titleSize=Math.max(21,Math.floor(fs*1.55));
  const titleH=b.name?titleSize+42:24,foot=String(b.footnote||'').trim();
  ctx0.font=`${Math.max(11,fs-2)}px ${resolveFont(b.fontFamily)}`;
  const footLines=foot?wrapText(ctx0,foot,usable):[];
  const footH=footLines.length?footLines.length*(fs+6)+31:21;
  const H=titleH+hh+rowHeights.reduce((a,v)=>a+v,0)+footH;
  if(H>16000)throw new Error('표가 너무 깁니다. 여러 표 블록으로 나누어 주세요.');
  const cvs=makeCanvas(W,H),ctx=cvs.getContext('2d');ctx.fillStyle=b.blockFillColor||pal.bg;ctx.fillRect(0,0,W,H);
  let y=22;
  if(b.name){ctx.textAlign=b.style==='infoGrid'?'center':'left';ctx.textBaseline='top';ctx.fillStyle=pal.ink;ctx.font=`700 ${titleSize}px ${resolveFont(b.fontFamily)}`;drawCanvasText(ctx,b.name,b.style==='infoGrid'?W/2:outer,y,b.underline);y=titleH}else y=titleH;
  function cell(texts,ci,yy,ch,header){
   const x=colStarts[ci],w=colWidths[ci];ctx.fillStyle=header?pal.head:(b.blockFillColor||pal.bg);ctx.fillRect(x,yy,w,ch);
   ctx.strokeStyle=pal.line;ctx.lineWidth=gridLineWidth;ctx.strokeRect(Math.round(x)+.5,Math.round(yy)+.5,Math.round(w),Math.round(ch));
   const f=colFormats[ci]||{},size=sizeFor(ci),lh=size*1.45;
   ctx.fillStyle=f.color||(b.colorOverride?b.textColor:(header?pal.headInk:pal.ink));ctx.font=`${header?'700':'400'} ${size}px ${familyFor(ci)}`;ctx.textAlign='center';ctx.textBaseline='middle';
   const blockH=texts.length*lh;texts.forEach((txt,i)=>drawCanvasText(ctx,txt,x+w/2,yy+ch/2-blockH/2+(i+.5)*lh,f.underline??b.underline))
  }
  headWrap.forEach((lines,j)=>cell(lines,j,y,hh,true));if(headerEdgeWidth>0){ctx.save();ctx.strokeStyle=b.style==='infoGrid'?'#202020':pal.line;ctx.lineWidth=headerEdgeWidth;ctx.beginPath();ctx.moveTo(outer,y);ctx.lineTo(W-outer,y);ctx.moveTo(outer,y+hh);ctx.lineTo(W-outer,y+hh);ctx.stroke();ctx.restore()}y+=hh;
  rowWrap.forEach((row,i)=>{row.forEach((lines,j)=>cell(lines,j,y,rowHeights[i],false));y+=rowHeights[i]});
  if(bottomEdgeWidth>0){ctx.save();ctx.strokeStyle=b.style==='infoGrid'?'#202020':pal.line;ctx.lineWidth=bottomEdgeWidth;ctx.beginPath();ctx.moveTo(outer,y);ctx.lineTo(W-outer,y);ctx.stroke();ctx.restore()}
  if(footLines.length){ctx.fillStyle='#7c8997';ctx.font=`${Math.max(11,fs-2)}px ${resolveFont(b.fontFamily)}`;ctx.textAlign='left';ctx.textBaseline='top';footLines.forEach((txt,i)=>drawCanvasText(ctx,txt,outer,y+16+i*(fs+6),b.underline))}
  return cvs;
 }
 throw new Error('지원하지 않는 블록 형식입니다.')}
function fileToDataURL(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(new Error('파일을 읽지 못했습니다.'));r.readAsDataURL(file)})}
function isImageFile(file){return !!file && (file.type.startsWith('image/')&&file.type!=='image/svg+xml'||/\.(jpe?g|png|webp|gif)$/i.test(file.name||''))}
async function imageFilesToBlocks(files){const imgs=[];for(const file of files){if(!isImageFile(file))continue;const src=await fileToDataURL(file);imgs.push(imageBlockNew(file.name.replace(/\.[^.]+$/,''),src,file.name))}return imgs}
async function handleImages(files){if(!files.length)return;const loader=busy('이미지 불러오는 중',`${files.length}개 파일을 확인하고 있습니다.`);try{const tab=currentTab();const b=isPosterTab(tab)?await Promise.all(files.filter(f=>isImageFile(f)).map(async f=>posterImageNew(f.name.replace(/\.[^.]+$/,''),await fileToDataURL(f),f.name))):await imageFilesToBlocks(files);if(state.replaceImageId){const old=state.blocks.find(x=>x.id===state.replaceImageId);if(old&&b[0]){old.src=b[0].src;old.name=b[0].name;old.filename=b[0].filename}}else if(isPosterTab(tab)){applyPosterPhotos(b)}else{insertBlocksAfterSelection(b);state.selected=b[b.length-1]?.id||state.selected}state.replaceImageId=null;render();toast(`${b.length}개 ${isPosterTab(tab)?'배너 사진':'이미지'}가 등록되었습니다.`,'success')}catch(e){toast(e.message,'error')}finally{loader.close();$('fileImages').value='';$('fileImages').multiple=true;state.replaceImageId=null}}
function csvParse(s){if(s.charCodeAt(0)===65279)s=s.slice(1);const lines=s.split(/\r?\n/).filter(a=>a.trim()).slice(0,25),delimiter=['\t',',',';'].sort((a,b)=>lines.reduce((t,line)=>t+line.split(b).length-1,0)-lines.reduce((t,line)=>t+line.split(a).length-1,0))[0];const out=[];let row=[],value='',quoted=false;for(let i=0;i<s.length;i++){const ch=s[i];if(ch==='"'){if(quoted&&s[i+1]==='"'){value+='"';i++}else quoted=!quoted}else if(ch===delimiter&&!quoted){row.push(value);value=''}else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&s[i+1]==='\n')i++;row.push(value);if(row.some(x=>x.trim()))out.push(row);row=[];value=''}else value+=ch}row.push(value);if(row.some(x=>String(x).trim()))out.push(row);return out}
function xmlDoc(s){const dom=new DOMParser().parseFromString(s,'application/xml');if(dom.querySelector('parsererror'))throw new Error('엑셀 XML을 읽을 수 없습니다.');return dom}
function byLocal(parent,local){return Array.from(parent.getElementsByTagName('*')).filter(e=>e.localName===local)}
function colIndex(ref){let a=(ref.match(/^[A-Z]+/i)||['A'])[0].toUpperCase(),v=0;for(const c of a)v=v*26+c.charCodeAt(0)-64;return v-1}
async function readWorkbook(file){const name=file.name.toLowerCase();if(name.endsWith('.csv')){const buf=await file.arrayBuffer();let txt=new TextDecoder('utf-8').decode(buf);if(txt.includes('\uFFFD')){try{txt=new TextDecoder('euc-kr').decode(buf)}catch{}}return {name:file.name,sheets:[{name:'CSV 데이터',rows:csvParse(txt)}]}}
 if(name.endsWith('.xls')){if(typeof LegacyXlsReader==='undefined')throw new Error('구형 XLS 읽기 모듈을 불러오지 못했습니다.');return LegacyXlsReader.parse(await file.arrayBuffer(),file.name)}
 if(!name.endsWith('.xlsx'))throw new Error('지원 형식: .xls, .xlsx, .csv');
 if(typeof JSZip==='undefined')throw new Error('엑셀 읽기 라이브러리를 불러오지 못했습니다.');const zip=await JSZip.loadAsync(await file.arrayBuffer());const get=async path=>{const f=zip.file(path);return f?f.async('string'):null};const workbook=await get('xl/workbook.xml');if(!workbook)throw new Error('유효한 XLSX 파일이 아닙니다.');const doc=xmlDoc(workbook);const reltxt=await get('xl/_rels/workbook.xml.rels');const rels={};if(reltxt){const rdoc=xmlDoc(reltxt);for(const e of byLocal(rdoc,'Relationship'))rels[e.getAttribute('Id')]=e.getAttribute('Target')}
 let shared=[];const stxt=await get('xl/sharedStrings.xml');if(stxt){const sd=xmlDoc(stxt);shared=byLocal(sd,'si').map(si=>byLocal(si,'t').map(x=>x.textContent).join(''))}
 const sheets=[];for(const sh of byLocal(doc,'sheet')){let rid=sh.getAttribute('r:id')||sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');let target=rels[rid]||`worksheets/sheet${sheets.length+1}.xml`;let path=target.startsWith('/')?target.slice(1):target.startsWith('xl/')?target:'xl/'+target;path=path.replace(/\\/g,'/').replace(/xl\/\.\.\//g,'');const txt=await get(path);if(!txt)continue;const sd=xmlDoc(txt);const out=[];let maxCol=0;for(const row of byLocal(sd,'row')){const number=(Number(row.getAttribute('r'))||out.length+1)-1;if(number>200000)throw new Error('엑셀 행이 너무 많습니다.');const line=[];for(const c of Array.from(row.children).filter(x=>x.localName==='c')){let ci=colIndex(c.getAttribute('r')||'A');if(ci>200)continue;let type=c.getAttribute('t');let raw=byLocal(c,'v')[0]?.textContent||'';let value=type==='s'?(shared[+raw]??raw):type==='inlineStr'?byLocal(c,'t').map(t=>t.textContent).join(''):raw;line[ci]=value;maxCol=Math.max(maxCol,ci+1)}out[number]=line}
 const cleaned=Array.from({length:out.length},(_,i)=>Array.from({length:Math.max(maxCol,1)},(_,j)=>String(out[i]?.[j]??'')));sheets.push({name:sh.getAttribute('name')||'Sheet'+(sheets.length+1),rows:cleaned})}if(!sheets.length)throw new Error('엑셀 시트를 찾지 못했습니다.');return {name:file.name,sheets}}
function trimRows(rows){return rows.filter(row=>row.some(cell=>String(cell??'').trim()))}
function inspectSheet(sheet,header){const raw=sheet.rows||[];const h=raw[header]||[];const max=Math.max(h.length,...raw.slice(header+1,header+8).map(x=>x.length),0);const headers=Array.from({length:Math.min(max,100)},(_,i)=>String(h[i]??'').trim()||`항목 ${i+1}`);const data=trimRows(raw.slice(header+1)).map(r=>Array.from({length:headers.length},(_,i)=>String(r[i]??'').trim()));return {headers,data}}
// v1.6.5.93: No manual title-row dropdown for a regular table.
// Prefer likely column names; skip introductory title/blank rows when appropriate.
function autoTableHeader(sheet){
 const rows=sheet?.rows||[];
 if(!rows.length)return 0;
 const known=/(^|[^a-z])(sku|model|name|size|width|height|length|depth|color|colour|quantity|qty|price)($|[^a-z])|상품명|제품명|품명|규격|구분|사이즈|색상|컬러|옵션|가로|세로|높이|길이|너비|폭|지름|외경|내경|수량|단가|상품코드|품번|재질|소재|중량/;
 let best=-1,bestScore=-Infinity;
 for(let i=0;i<Math.min(25,rows.length);i++){
  const cells=(rows[i]||[]).map(value=>String(value??'').trim()).filter(Boolean);
  if(!cells.length)continue;
  const labelCount=cells.filter(value=>known.test(value)).length;
  const numericCount=cells.filter(value=>/^[-+]?\d+(?:[.,]\d+)?$/.test(value)).length;
  const labelScore=labelCount*6;
  const score=labelScore+(cells.length>=2?2:0)+(cells.length>=3?1:0)-(numericCount/Math.max(1,cells.length))*5-i*.02;
  if(score>bestScore){best=i;bestScore=score}
 }
 return best<0?0:best;
}
function inferSku(headers){const aliases=['상품코드','상품 코드','품번','sku','품목코드','품목 코드','제품코드','제품 코드','관리코드','모델코드','model code','productcode','product code'];return headers.findIndex(h=>aliases.includes(h.toLowerCase().replace(/\s+/g,'').toLowerCase())||aliases.includes(h.trim().toLowerCase()))}
function suggestedColumns(headers,sku){return headers.map((h,i)=>i).filter(i=>i!==sku&&!/(^상품명$|^제품명$|^상품이미지$|^이미지$|^image$|^가격$|^판매가$|^바코드$)/i.test(headers[i]))}
function tableFromRows(headers,data,indices,title){return {id:uid(),type:'table',name:title||'제품 규격표',columns:indices.map(i=>headers[i]),rows:data.map(row=>indices.map(i=>row[i]??'')),style:'minimal',fontSize:24,pad:15,footnote:'',tableWidth:0,columnWidths:indices.map(()=>150),headerEdgeWidth:2.8,bottomEdgeWidth:3}}
async function handleExcel(file,target){if(!file)return;const l=busy('엑셀 파일 분석 중',file.name);try{const wb=await readWorkbook(file);if(target==='bulk'){state.bulk.workbook=wb;state.bulk.sheet=0;state.bulk.header=0;const o=inspectSheet(wb.sheets[0],0);state.bulk.sku=inferSku(o.headers);state.bulk.selectedColumns=suggestedColumns(o.headers,state.bulk.sku);$('bulkExcelName').textContent=file.name;renderBulk()}else{
 const targetBlock=state.tabs.find(t=>t.id===state.excelTargetTabId)?.blocks.find(b=>b.id===state.excelTargetBlockId&&b.type==='table');
 if(!targetBlock)throw new Error('엑셀을 적용할 표를 찾지 못했습니다. 표를 선택한 상태에서 다시 시도해 주세요.');
 state.excelModal=wb;state.excelVersion++;openExcelModal();
}toast(`${wb.sheets.length}개 시트를 읽었습니다.`,'success')}catch(e){console.error(e);toast('엑셀 불러오기 실패: '+e.message,'error')}finally{l.close()}}
function openExcelModal(){const wb=state.excelModal;if(!wb)return;$('excelModal').classList.remove('hidden');$('modalFileName').textContent=wb.name;const target=state.tabs.find(t=>t.id===state.excelTargetTabId)?.blocks.find(b=>b.id===state.excelTargetBlockId);const targetEl=$('modalExcelTarget');if(targetEl)targetEl.textContent=`적용 대상: ${target?.name||'선택된 표'} · 스타일 유지 / 기존 데이터 교체`;$('modalSheet').innerHTML=wb.sheets.map((s,i)=>`<option value="${i}">${esc(s.name)}</option>`).join('');$('modalSheet').value='0';state.excelModalHeaderIndex=0;modalRefresh()}
function modalRefresh(keepSku=false){
 const wb=state.excelModal,si=Number($('modalSheet').value)||0;
 const sheet=wb?.sheets?.[si];
 if(!sheet)return;
 const h=autoTableHeader(sheet);
 state.excelModalHeaderIndex=h;
 const headerInfo=$('modalExcelHeaderInfo');
 if(headerInfo)headerInfo.textContent=`열 제목 자동 인식: ${h+1}행 · 아래 미리보기에서 확인할 수 있습니다.`;
 const {headers,data}=inspectSheet(sheet,h);
 const prevSku=keepSku?Number($('modalCodeColumn').value):inferSku(headers);
 $('modalCodeColumn').innerHTML=`<option value="-1">상품코드 열 없음</option>`+headers.map((v,i)=>`<option value="${i}">${esc(v)}</option>`).join('');
 $('modalCodeColumn').value=prevSku>=0&&prevSku<headers.length?prevSku:-1;
 modalProductUpdate();
 $('modalExcelPreview').innerHTML='<table><thead><tr>'+headers.map(v=>`<th>${esc(v)}</th>`).join('')+'</tr></thead><tbody>'+data.slice(0,8).map(r=>'<tr>'+r.map(v=>`<td>${esc(v)}</td>`).join('')+'</tr>').join('')+'</tbody></table>';
}
function modalProductUpdate(){const si=Number($('modalSheet').value)||0,h=Number(state.excelModalHeaderIndex)||0,sku=Number($('modalCodeColumn').value),{data}=inspectSheet(state.excelModal.sheets[si],h);const uniq=sku>=0?[...new Set(data.map(r=>r[sku]).filter(Boolean))]:[];$('modalProduct').innerHTML=sku<0?'<option value="">전체 행 사용</option>':uniq.map(v=>`<option value="${esc(v)}">${esc(v)}</option>`).join('');if(state.code&&uniq.includes(state.code))$('modalProduct').value=state.code}
function confirmExcel(){
 const wb=state.excelModal;
 if(!wb)return toast('엑셀을 먼저 불러와 주세요.','error');
 const t=state.tabs.find(x=>x.id===state.excelTargetTabId);
 const b=t?.blocks?.find(x=>x.id===state.excelTargetBlockId&&x.type==='table');
 if(!b)return toast('적용할 표가 없습니다. 기존 표를 선택해 다시 진행해 주세요.','error');
 const si=Number($('modalSheet').value)||0,h=Number(state.excelModalHeaderIndex)||0,sku=Number($('modalCodeColumn').value);
 const sheet=wb.sheets[si];if(!sheet)return toast('엑셀 시트를 선택해 주세요.','error');
 const {headers,data}=inspectSheet(sheet,h),product=$('modalProduct').value;
 const subset=sku<0?data:data.filter(row=>row[sku]===product);
 const indices=headers.map((_,i)=>i).filter(i=>i!==sku);
 if(!indices.length)return toast('표로 적용할 열이 없습니다.','error');
 if(!subset.length)return toast('선택된 상품에 표 데이터가 없습니다.','error');
 if(indices.length>100||subset.length>5000)return toast('표가 너무 큽니다. 열 100개, 행 5,000개 이하로 줄여 주세요.','error');
 // Preserve this table block, chosen style, title, global type settings and page order.
 // A different column layout invalidates prior per-cell rich text and per-column formatting.
 const previousWidths=Array.isArray(b.columnWidths)?b.columnWidths:[];
 const previousColumnTitles=Array.isArray(b.columns)?b.columns:[];
 const nextColumns=indices.map(i=>String(headers[i]??''));
 const sameColumns=previousColumnTitles.length===nextColumns.length&&previousColumnTitles.every((v,i)=>String(v)===nextColumns[i]);
 b.columns=nextColumns;
 b.rows=subset.map(row=>indices.map(i=>String(row[i]??'')));
 b.columnWidths=nextColumns.map((col,i)=>sameColumns&&Number(previousWidths[i])>=72?previousWidths[i]:150);
 if(!sameColumns)b.columnFormats=[];
 b.cellRich={}; // Old rich-text offsets must not apply to imported contents.
 b.excelSource={file:wb.name,sheet:sheet.name,headerRow:h+1,count:subset.length,importedAt:new Date().toISOString()};
 if(sku>=0&&product&&!state.code)$('productCode').value=product;
 state.tableUI={blockId:b.id,selectedRow:0,selectedCol:0};
 $('excelModal').classList.add('hidden');
 clearExcelTableContext();
 render();
 toast(`“${b.name}” 표에 ${subset.length}개 행을 적용했습니다. 기존 표 디자인은 유지됩니다.`,'success');
}
function dataDemo(){const w=860;const canvas=makeCanvas(w,820),ctx=canvas.getContext('2d');const grad=ctx.createLinearGradient(0,0,w,820);grad.addColorStop(0,'#e7ded3');grad.addColorStop(1,'#c4b4a3');ctx.fillStyle=grad;ctx.fillRect(0,0,w,820);ctx.fillStyle='#735b45';ctx.textAlign='center';ctx.font='700 22px Arial';ctx.fillText('MODERN LIVING COLLECTION',w/2,70);ctx.font='700 51px Arial';ctx.fillText('SIMPLY ORGANIZED',w/2,125);ctx.fillStyle='#efebe3';ctx.fillRect(180,230,510,390);ctx.fillStyle='#a48e74';ctx.fillRect(160,216,550,32);ctx.fillStyle='#d3c3ae';ctx.fillRect(211,260,448,325);ctx.strokeStyle='#99846b';ctx.lineWidth=4;ctx.strokeRect(211,260,448,325);ctx.fillStyle='#8a7560';ctx.font='24px Arial';ctx.fillText('STORAGE BOX',w/2,450);ctx.fillStyle='#513f30';ctx.font='22px Arial';ctx.fillText('깔끔한 수납, 간편한 공간 정리',w/2,740);const photo=makeCanvas(w,560),p=photo.getContext('2d');p.fillStyle='#f0ede6';p.fillRect(0,0,w,560);p.fillStyle='#3d4c5b';p.font='bold 36px Arial';p.textAlign='center';p.fillText('MORE DETAILS',w/2,95);for(let i=0;i<3;i++){p.fillStyle=['#b9a18a','#d4bd9f','#9d887b'][i];p.fillRect(95+i*228,163,180,270);p.fillStyle='#f0e3d1';p.fillRect(115+i*228,177,140,32)}p.fillStyle='#566777';p.font='22px Arial';p.fillText('다양한 사이즈로 만나보세요',w/2,505);return [{id:uid(),type:'image',name:'01 · 기존 상세페이지',filename:'A001_01.jpg',src:canvas.toDataURL('image/jpeg',.91)},tableNew(),{id:uid(),type:'image',name:'03 · 추가 사진',filename:'A001_03.jpg',src:photo.toDataURL('image/jpeg',.91)}]}
function exampleLoad(){if(state.blocks.length&&!confirm('현재 작업을 예시 프로젝트로 교체하시겠습니까?'))return;if(!state.tabs.length){const t={id:uid(),title:'예시 상세페이지',type:'detail',blocks:[],selected:null};state.tabs.push(t);state.activeTabId=t.id;state.blocks=t.blocks} $('productCode').value='A001';$('productName').value='모던 수납함';state.blocks=dataDemo();state.deletedHistory=[];state.selected=state.blocks[1].id;switchMode('editor');render();toast('예시 프로젝트를 불러왔습니다. 사진과 표를 드래그해 보세요.','success')}
async function compositionPages(blocks,opts){blocks=blocks.filter(b=>!b.hidden);if(!blocks.length)throw new Error('출력할 블록이 없습니다. 눈 표시를 확인해 주세요.');const width=opts.width,max=Math.max(1000,Math.min(16000,opts.maxHeight||10000)),gap=opts.gap||0;const rendered=[];for(let i=0;i<blocks.length;i++)rendered.push({block:blocks[i],canvas:await renderBlock(blocks[i],width)});const pages=[{ops:[],height:0}];let p=pages[0];for(let i=0;i<rendered.length;i++){const item=rendered[i],h=item.canvas.height;let remain=h,srcY=0;const extra=i>0?gap+imageGapAfter(rendered[i-1].block):0;if(extra>0){if(p.height+extra>=max){p={ops:[],height:0};pages.push(p)}else p.height+=extra}if(h<=max && p.height>0 && p.height+h>max){p={ops:[],height:0};pages.push(p)}while(remain>0){const available=max-p.height;if(available<1){p={ops:[],height:0};pages.push(p);continue}const take=Math.min(available,remain);p.ops.push({canvas:item.canvas,srcY,srcH:take,destY:p.height});p.height+=take;srcY+=take;remain-=take;if(remain>0){p={ops:[],height:0};pages.push(p)}}}const canvases=[];for(const pg of pages){const c=makeCanvas(width,pg.height||1),cx=c.getContext('2d');cx.fillStyle='#ffffff';cx.fillRect(0,0,c.width,c.height);for(const op of pg.ops)cx.drawImage(op.canvas,0,op.srcY,width,op.srcH,0,op.destY,width,op.srcH);canvases.push(c)}return canvases}
function canvasToJpg(c,q){return new Promise((res,rej)=>c.toBlob(blob=>blob?res(blob):rej(new Error('JPG 변환에 실패했습니다.')),'image/jpeg',q/100))}
function outputOptions(){return {width:state.width,maxHeight:state.maxHeight,gap:state.gap,imageGap:state.imageGap,quality:state.quality}}
async function exportSingle(){if(isPosterTab())return exportPosterSelection();if(currentTab()?.type==='notice')return exportNoticeJpg();if(!state.blocks.some(b=>!b.hidden))return toast('표시된 블록이 없습니다. 눈 아이콘을 켜 주세요.','error');const l=busy('JPG 생성 중',`블록 ${state.blocks.length}개를 합치는 중입니다.`);try{await sleep(40);const pages=await compositionPages(state.blocks,outputOptions());const base=safeFilename(state.code||state.name);if(pages.length===1){downloadBlob(await canvasToJpg(pages[0],state.quality),`${base}_상세페이지.jpg`)}else{const zip=new JSZip();for(let i=0;i<pages.length;i++){l.update(`${i+1}/${pages.length} JPG 저장 준비 중…`);zip.file(`${base}_상세_${String(i+1).padStart(2,'0')}.jpg`,await canvasToJpg(pages[i],state.quality))}downloadBlob(await zip.generateAsync({type:'blob',compression:'STORE'}),`${base}_상세페이지_분할.zip`)}toast(`${pages.length}장 JPG가 생성되었습니다.`,'success')}catch(e){console.error(e);toast('이미지 생성 오류: '+e.message,'error')}finally{l.close()}}
async function exportPosterSelection(){const posters=state.blocks.filter(b=>b.type==='posterImage'&&!b.hidden&&(b.exportSelected!==false));if(!posters.length)return toast('선택된 배너가 없습니다. 미리보기 체크를 확인해 주세요.','error');const l=busy('배너 JPG 생성 중',`${posters.length}개 배너를 저장하고 있습니다.`);try{await sleep(30);renumberPosterNames();for(let i=0;i<posters.length;i++){l.update(`${i+1}/${posters.length} JPG 저장 중`);const blob=await canvasToJpg(await renderPosterImageBlock(posters[i],1000),state.quality);downloadBlob(blob,`${safeFilename(posters[i].name||('배너_'+(i+1)))}.jpg`);await sleep(140)}toast(`${posters.length}개 배너를 각각 저장했습니다. 브라우저에서 여러 파일 다운로드 허용이 필요할 수 있습니다.`,'success')}catch(e){console.error(e);toast('배너 JPG 생성 오류: '+e.message,'error')}finally{l.close()}}
function mergedSections(){return state.tabs.filter(t=>t.type!=='poster'&&t.type!=='cutout'&&t.type!=='myshop'&&!state.omittedTabs.has(t.id)).map(t=>({tab:t,blocks:t.blocks.filter(b=>!b.hidden&&!state.omittedBlocks.has(b.id))})).filter(section=>section.blocks.length>0)}
function mergedBlocks(){return mergedSections().flatMap(section=>section.blocks)}
function renderFinal(){
 syncCurrentTab();const list=$('finalSelections');if(!list)return;
 const finalTabs=state.tabs.filter(tab=>tab.type!=='poster'&&tab.type!=='cutout'&&tab.type!=='myshop');
 list.innerHTML=finalTabs.map(tab=>{
  const tabEnabled=!state.omittedTabs.has(tab.id),blocks=tab.blocks;
  return `<div class="final-tab-group"><label class="final-tab-label"><input type="checkbox" data-final-tab="${esc(tab.id)}"${tabEnabled?' checked':''}><strong>${esc(tab.title)}</strong><small>${blocks.filter(b=>!b.hidden).length}개 표시</small></label><div class="final-blocks">${blocks.map(b=>`<label class="final-block-label${b.hidden?' disabled':''}"><input type="checkbox" data-final-block="${esc(b.id)}"${!b.hidden&&!state.omittedBlocks.has(b.id)?' checked':''}${b.hidden?' disabled':''}><span>${blockIcon(b.type)} ${esc(b.name)}</span>${b.hidden?'<small>숨김</small>':''}</label>`).join('')}</div></div>`;
 }).join('');
 const selected=mergedBlocks().length;$('finalCount').textContent=`${selected}개 블록`;
 list.onchange=e=>{const id=e.target.dataset.finalTab,bid=e.target.dataset.finalBlock;if(id){if(e.target.checked)state.omittedTabs.delete(id);else state.omittedTabs.add(id)}if(bid){if(e.target.checked)state.omittedBlocks.delete(bid);else state.omittedBlocks.add(bid)}renderFinal()};
 const version=++state.finalRenderVersion;renderFinalPreview(version);
}
function updateFinalZoom(next){
 state.finalZoom=Math.max(10,Math.min(100,Number(next)||65));
 const label=$('finalZoomValue'),slider=$('finalZoomSlider');if(label)label.textContent=state.finalZoom+'%';if(slider)slider.value=String(state.finalZoom);
 const stage=$('finalZoomStage');if(stage)stage.style.width=Math.round(Math.min(860,state.width)*state.finalZoom/100)+'px';
 try{localStorage.setItem('detailflow.finalZoom',String(state.finalZoom))}catch{}
}
async function renderFinalPreview(version){
 const root=$('finalPreview'),oldScroll=root.scrollTop,parts=mergedSections();const count=parts.reduce((n,x)=>n+x.blocks.length,0);
 $('finalPreviewStatus').textContent=`${parts.length}개 탭 · ${count}개 블록`;
 if(!count){root.innerHTML='<div class="blank-bulk">선택된 블록이 없습니다. 왼쪽에서 출력 항목을 선택해 주세요.</div>';return}
  const fragment=document.createDocumentFragment(),stage=document.createElement('div');stage.id='finalZoomStage';stage.className='final-zoom-stage';stage.style.width=Math.round(Math.min(860,state.width)*state.finalZoom/100)+'px';
  for(const part of parts){
  if(version!==state.finalRenderVersion)return;
  if(!state.finalHideInfo){const label=document.createElement('div');label.className='final-section-title';label.textContent=part.tab.title;fragment.append(label);}
  for(const b of part.blocks){
   if(version!==state.finalRenderVersion)return;
   const card=document.createElement('div');card.className='final-unit';
   try{const cvs=await renderBlock(b,Math.min(860,state.width));if(version!==state.finalRenderVersion)return;cvs.style.width='100%';cvs.style.height='auto';card.append(cvs)}catch(e){card.textContent=`${b.name}: ${e.message}`}
   fragment.append(card);
   const all=mergedBlocks(),position=all.findIndex(x=>x.id===b.id),after=position<all.length-1?state.gap+imageGapAfter(b):0;
   if(after>0){const spacer=document.createElement('div');spacer.className='final-gap-unit';spacer.style.height=Math.max(1,Math.round(after/Math.max(1,state.width)*Math.min(860,state.width)))+'px';fragment.append(spacer)}
  }
 }
  if(version!==state.finalRenderVersion)return;stage.append(fragment);root.replaceChildren(stage);root.scrollTop=oldScroll;
}
async function exportMerged(){
 const blocks=mergedBlocks();if(!blocks.length)return toast('선택된 출력 블록이 없습니다.','error');
 const l=busy('통합 상세페이지 JPG 생성 중',`${blocks.length}개 블록을 탭 순서대로 합치고 있습니다.`);
 try{await sleep(30);const pages=await compositionPages(blocks,outputOptions());const base=safeFilename(state.code||state.name)+'_통합';
  if(pages.length===1)downloadBlob(await canvasToJpg(pages[0],state.quality),`${base}.jpg`);
  else{const zip=new JSZip();for(let i=0;i<pages.length;i++){l.update(`${i+1}/${pages.length} JPG 저장 중`);zip.file(`${base}_${String(i+1).padStart(2,'0')}.jpg`,await canvasToJpg(pages[i],state.quality))}downloadBlob(await zip.generateAsync({type:'blob',compression:'STORE'}),`${base}_분할.zip`)}
  toast(`${blocks.length}개 블록에서 JPG ${pages.length}장이 생성되었습니다.`,'success');
 }catch(e){console.error(e);toast('통합 JPG 생성 오류: '+e.message,'error')}finally{l.close()}
}
function saveProject(){
 const projects=df1614ProjectSnapshot();
 const tabs=state.tabs.map(t=>({...t,blocks:t.blocks.map(b=>b.type==='notice'?{...b,catalog:[]}:b)}));
 const obj={format:'detailflow-project',version:5,created:new Date().toISOString(),name:state.name,code:state.code,
   projectName:state.projects.find(p=>p.id===state.activeProjectId)?.name||'프로젝트',projects,activeProjectId:state.activeProjectId,
   blocks:tabs[0]?.blocks||[],tabs,activeTabId:state.activeTabId,settings:outputOptions(),customStickers:state.customStickers||[],
   omittedTabs:[...state.omittedTabs],omittedBlocks:[...state.omittedBlocks]};
 downloadBlob(new Blob([JSON.stringify(obj)],{type:'application/json'}),`${safeFilename(obj.projectName||state.name)}.detailflow.json`);
 markSavedProject19();toast(`프로젝트 폴더 ${projects.length}개와 작업 탭을 저장했습니다.`,'success');
}

async function openProject(file){if(!file)return;try{const p=JSON.parse(await file.text());if(p.format!=='detailflow-project'||(!Array.isArray(p.blocks)&&!Array.isArray(p.tabs)))throw new Error('DetailFlow 프로젝트 파일이 아닙니다.');state.tabs=Array.isArray(p.tabs)&&(p.tabs.length||p.version>=3)?p.tabs:[{id:'main',title:'상세페이지 매니저',type:'detail',blocks:p.blocks||[],selected:null}];state.tabs.forEach(t=>{if(t.type==='banner')t.type='bannerInfo';if(t.type==='shop')t.type='bannerInfo';if(!Array.isArray(t.blocks))t.blocks=[];if(!tabTypes[t.type])t.type='detail';if(t.type==='poster'&&!('posterBaseName' in t))t.posterBaseName='';if(t.type==='notice'&&!t.blocks.some(b=>b.type==='notice'))t.blocks=[noticeNew()];if(t.type==='notice'){noticeLocalizeExistingProject(t);for(const b of t.blocks)if(b.type==='notice')noticeDbAttachToBlock(b)}});const oldMeasureWarnings=state.tabs.flatMap(t=>t.blocks).filter(b=>b.type==='measure'&&(!Array.isArray(b.lines)||!b.lines.length)).length;state.activeTabId=state.tabs.some(t=>t.id===p.activeTabId)?p.activeTabId:(state.tabs[0]?.id||null);const tab=currentTab();state.blocks=tab?.blocks||[];state.selected=tab?(tab.selected||tab.blocks[0]?.id||null):null;state.selectedBlocks=state.selected?[state.selected]:[];state.deletedHistory=[];state.customStickers=Array.isArray(p.customStickers)?p.customStickers:[];state.omittedTabs=new Set(p.omittedTabs||[]);state.omittedBlocks=new Set(p.omittedBlocks||[]);state.name=p.name||'새 상품';state.code=p.code||'';$('productName').value=state.name;$('productCode').value=state.code;df1614RestoreProjects(p);
 for(const folder of state.projects){for(const t of folder.tabs){if(t.type==='banner')t.type='bannerInfo';if(t.type==='shop')t.type='bannerInfo';if(!Array.isArray(t.blocks))t.blocks=[];if(!tabTypes[t.type])t.type='detail';if(t.type==='notice'&&!t.blocks.some(b=>b.type==='notice'))t.blocks=[noticeNew()];}} const opt=p.settings||{};state.width=+opt.width||860;state.maxHeight=+opt.maxHeight||10000;state.quality=+opt.quality||90;state.gap=+opt.gap||0;state.imageGap=Number.isFinite(Number(opt.imageGap))?Math.max(0,Math.min(300,Number(opt.imageGap))):12;$('imageGap').value=state.imageGap;$('exportWidth').value=state.width;$('maxHeight').value=state.maxHeight;$('quality').value=state.quality;$('qualityVal').textContent=state.quality;$('blockGap').value=state.gap;switchMode('editor');state.tableFocusBlockId=null;setLeftCollapsed(false);state.propertyPaneApi?.restoreNormal();render();markSavedProject19();toast(`프로젝트를 복원했습니다. 작업 탭 ${state.tabs.length}개`,'success');if(oldMeasureWarnings){setTimeout(()=>toast(`측정선이 저장되지 않은 사이즈 측정 블록 ${oldMeasureWarnings}개가 있습니다. 원본 프로젝트에서 선 데이터를 확인해 주세요.`,'error'),650)}}catch(e){console.error(e);toast('프로젝트 불러오기 실패: '+e.message,'error')}}
// Bulk workflow
function renderBulk(){const b=state.bulk;if(!b.workbook){$('excelMapping').classList.add('hidden');$('bulkTableArea').innerHTML='<div class="blank-bulk">엑셀 데이터를 먼저 업로드하세요.</div>';$('bulkStats').textContent='엑셀을 등록해 주세요';return}const m=$('excelMapping');m.classList.remove('hidden');const sheet=b.workbook.sheets[b.sheet]||b.workbook.sheets[0];const inspected=inspectSheet(sheet,b.header);let selected=b.selectedColumns||suggestedColumns(inspected.headers,b.sku);selected=selected.filter(x=>x<inspected.headers.length&&x!==b.sku);b.selectedColumns=selected;
 m.innerHTML=`<div class="map-fields"><div><label class="field-label">시트</label><select id="bulkSheetSel" class="field">${b.workbook.sheets.map((s,i)=>`<option value="${i}" ${i===b.sheet?'selected':''}>${esc(s.name)}</option>`).join('')}</select></div><div><label class="field-label">제목 행</label><select id="bulkHeaderSel" class="field">${Array.from({length:Math.min(15,sheet.rows.length)},(_,i)=>`<option value="${i}" ${i===b.header?'selected':''}>${i+1}행</option>`).join('')}</select></div></div><div><label class="field-label">상품코드에 해당하는 열</label><select id="bulkSkuSel" class="field"><option value="-1">선택하지 않음</option>${inspected.headers.map((h,i)=>`<option value="${i}" ${i===b.sku?'selected':''}>${esc(h)}</option>`).join('')}</select></div><label class="field-label">규격표에 포함할 열</label><div class="map-fields" id="bulkFieldList">${inspected.headers.map((h,i)=>`<label class="inline-flex" style="font-size:11px;color:#52697e"><input type="checkbox" data-field="${i}" ${selected.includes(i)?'checked':''} ${i===b.sku?'disabled':''}/> ${esc(h)}</label>`).join('')}</div>`;
 $('bulkSheetSel').onchange=e=>{b.sheet=+e.target.value;b.header=0;const v=inspectSheet(b.workbook.sheets[b.sheet],0);b.sku=inferSku(v.headers);b.selectedColumns=suggestedColumns(v.headers,b.sku);renderBulk()};$('bulkHeaderSel').onchange=e=>{b.header=+e.target.value;const v=inspectSheet(b.workbook.sheets[b.sheet],b.header);b.sku=inferSku(v.headers);b.selectedColumns=suggestedColumns(v.headers,b.sku);renderBulk()};$('bulkSkuSel').onchange=e=>{b.sku=+e.target.value;b.selectedColumns=b.selectedColumns.filter(i=>i!==b.sku);renderBulk()};$('bulkFieldList').onchange=e=>{const v=+e.target.dataset.field;if(Number.isNaN(v))return;b.selectedColumns=e.target.checked?[...new Set([...b.selectedColumns,v])].sort((a,c)=>a-c):b.selectedColumns.filter(i=>i!==v);renderBulkResults()};renderBulkResults()}
function normalizedBase(s){return String(s||'').normalize('NFC').toLowerCase().replace(/\.[^.]+$/,'')}
function fileMatchesCode(filename,code){const name=normalizedBase(filename),val=String(code??'').normalize('NFC').trim().toLowerCase();if(!val)return false;const escRE=val.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');try{return new RegExp(`(^|[^0-9a-z가-힣])${escRE}($|[^0-9a-z가-힣])`,'i').test(name)}catch{return false}}
function computeBulkItems(){const b=state.bulk;if(!b.workbook)return [];const {headers,data}=inspectSheet(b.workbook.sheets[b.sheet],b.header);const sku=b.sku; if(sku<0||sku>=headers.length)return [];const groups=new Map();data.forEach(r=>{const code=r[sku]?.trim();if(!code)return;if(!groups.has(code))groups.set(code,[]);groups.get(code).push(r)});return [...groups].map(([code,rows])=>{const imgs=b.files.filter(f=>fileMatchesCode(f.name,code)).sort((x,y)=>x.name.localeCompare(y.name,'ko',{numeric:true}));return {code,rows,images:imgs,status:imgs.length?'ready':'missing',headers}})}
function renderBulkResults(){const b=state.bulk;b.items=computeBulkItems();const total=b.items.length,matched=b.items.filter(x=>x.status==='ready').length;$('bulkStats').textContent=`상품 ${total}개 · 매칭 ${matched}개 · 확인 필요 ${total-matched}개`;
 if(!total){$('bulkTableArea').innerHTML=`<div class="blank-bulk">${b.sku<0?'상품코드에 해당하는 열을 지정하세요.':'상품코드가 있는 데이터 행을 찾지 못했습니다.'}</div>`;$('bulkSelectedLabel').textContent='상품을 선택하면 미리볼 수 있습니다.';$('bulkPreview').innerHTML='<div class="blank-bulk">미리보기 없음</div>';return}const root=$('bulkTableArea');root.innerHTML=`<table class="result-table"><thead><tr><th>상품코드</th><th>엑셀 규격 행</th><th>이미지 파일</th><th>처리 상태</th></tr></thead><tbody>${b.items.map(x=>`<tr data-code="${esc(x.code)}" class="${x.code===b.selected?'selected':''}"><td><strong>${esc(x.code)}</strong></td><td>${x.rows.length}개</td><td>${x.images.length}개</td><td><span class="status-badge ${x.status==='ready'?'':'warn'}">${x.status==='ready'?'매칭 완료':'이미지 없음'}</span></td></tr>`).join('')}</tbody></table>`;
 root.querySelectorAll('tbody tr').forEach(tr=>tr.onclick=()=>{b.selected=tr.dataset.code;renderBulkResults()});if(!b.items.find(x=>x.code===b.selected))b.selected=b.items.find(x=>x.status==='ready')?.code||b.items[0].code;root.querySelectorAll('tbody tr').forEach(tr=>tr.classList.toggle('selected',tr.dataset.code===b.selected));renderBulkPreview()}
function bulkBlocks(item){const b=state.bulk;if(!item)return [];const cols=b.selectedColumns.filter(i=>i!==b.sku&&i<item.headers.length);if(!cols.length)throw new Error('규격표에 포함할 열을 선택해 주세요.');const tb=tableFromRows(item.headers,item.rows,cols,b.title||'제품 규격표');const images=item.images.map(f=>({id:uid(),type:'image',name:f.name,filename:f.name,src:f.src}));if(b.position==='first')return [tb,...images];if(b.position==='last')return [...images,tb];return images.length?[images[0],tb,...images.slice(1)]:[tb]}
async function renderBulkPreview(){const item=state.bulk.items.find(x=>x.code===state.bulk.selected),root=$('bulkPreview');if(!item)return;const v=state.bulk.previewVersion=(state.bulk.previewVersion||0)+1;const cvsVersion=v;root.innerHTML='';$('bulkSelectedLabel').textContent=`${item.code} · 이미지 ${item.images.length}개 · 규격 ${item.rows.length}개`;if(!item.images.length){root.innerHTML='<div class="blank-bulk">일치하는 이미지가 없습니다. 파일명에 상품코드를 포함해 주세요.</div>';return}try{for(const b of bulkBlocks(item)){const cvs=await renderBlock(b,Math.min(state.width,860));if(cvsVersion!==state.bulk.previewVersion)return;const frame=document.createElement('div');frame.className='preview-frame';frame.append(cvs);root.append(frame)}}catch(e){root.textContent=e.message}}
async function handleBulkImages(files){if(!files.length)return;const l=busy('대량 이미지 등록 중',`${files.length}개 이미지를 불러오고 있습니다.`);try{let ok=0;for(const f of files){if(!f.type.startsWith('image/')||f.type==='image/svg+xml')continue;const src=await fileToDataURL(f);state.bulk.files.push({name:f.name,src});ok++}state.bulk.files.sort((a,b)=>a.name.localeCompare(b.name,'ko',{numeric:true}));$('bulkImageCount').textContent=`등록됨: ${state.bulk.files.length}개 이미지 (추가 ${ok}개)`;renderBulkResults();toast(`${ok}개 이미지를 등록했습니다.`,'success')}catch(e){toast(e.message,'error')}finally{l.close()}}
async function bulkDownload(onlySelected){const b=state.bulk;const items=b.items.filter(x=>x.status==='ready'&&(!onlySelected||x.code===b.selected));if(!items.length)return toast('이미지가 매칭된 상품이 없습니다.','error');if(items.length>250&&!confirm(`${items.length}개 상품을 생성합니다. 브라우저 메모리가 부족할 수 있습니다. 계속할까요?`))return;const l=busy('상품별 JPG 생성 중',`${items.length}개 상품을 준비하고 있습니다.`);let completed=0;const errors=[];try{await sleep(30);const zip=new JSZip();let single=null,filename='';for(let i=0;i<items.length;i++){const item=items[i];l.update(`${i+1}/${items.length} · ${item.code}`);await sleep(5);try{const pages=await compositionPages(bulkBlocks(item),outputOptions());for(let j=0;j<pages.length;j++){const blob=await canvasToJpg(pages[j],state.quality);const fn=`${safeFilename(item.code)}_상세_${String(j+1).padStart(2,'0')}.jpg`;if(items.length===1&&pages.length===1){single=blob;filename=fn}else zip.file(fn,blob)}completed++}catch(e){errors.push(`${item.code}: ${e.message}`)}}if(errors.length)zip.file('오류_목록.txt',errors.join('\n'));if(single&&!errors.length&&items.length===1)downloadBlob(single,filename);else{const content=await zip.generateAsync({type:'blob',compression:'STORE'});downloadBlob(content,`DetailFlow_일괄생성_${items.length}상품.zip`)}toast(`완료 ${completed}개 · 오류 ${errors.length}개`,'success')}catch(e){console.error(e);toast('대량 생성 실패: '+e.message,'error')}finally{l.close()}}
const moduleDefaults={tabs:140,product:128,blocks:155,add:185,templates:260};
function readModuleSize(id){try{const value=localStorage.getItem('detailflow.moduleHeight.'+id);return value===null?moduleDefaults[id]:(Number.isFinite(Number(value))?Number(value):moduleDefaults[id])}catch{return moduleDefaults[id]}}
function expandLeftModule(id){
 const el=document.querySelector(`[data-left-module="${id}"]`);if(!el)return;
 el.classList.remove('is-collapsed');el.querySelector('[data-toggle-module]').setAttribute('aria-expanded','true');
 try{localStorage.setItem('detailflow.moduleOpen.'+id,'1')}catch{}
}
// v1.6.5.30: use actual table canvases, rather than color-only thumbnails.
const tableTemplates30=[
 {id:'infoCard',name:'블랙 라벨형',desc:'좌측 검정 라벨 · 상품 정보'},
 {id:'infoGrid',name:'상품 정보 표',desc:'회색 헤더 · 구분선 강조'},
 {id:'minimal',name:'모던 그레이',desc:'깔끔한 기본 규격표'},
 {id:'blue',name:'네이비 블루',desc:'푸른색 헤더와 셀'},
 {id:'beige',name:'따뜻한 베이지',desc:'부드러운 자연색'},
 {id:'dark',name:'다크 헤더',desc:'강한 대비의 표'}
];
let tableTemplateVersion30=0;
function closeTableTemplateChooser30(){
 const modal=$('tableTemplateModal');if(!modal)return;
 modal.classList.add('hidden');document.body.classList.remove('table-template-open');
}
async function openTableTemplateChooser30(){
 const modal=$('tableTemplateModal'),grid=$('tableTemplateGrid');if(!modal||!grid)return addBlock(tableNew());
 const version=++tableTemplateVersion30;modal.classList.remove('hidden');document.body.classList.add('table-template-open');
 grid.replaceChildren();
 for(const item of tableTemplates30){
  const button=document.createElement('button');button.type='button';button.className='table-template-card';button.dataset.tablePreset=item.id;
  button.setAttribute('aria-label',item.name+' 스타일로 표 만들기');
  const scene=document.createElement('div');scene.className='table-template-scene';
  const loading=document.createElement('span');loading.className='table-template-loading';loading.textContent='미리보기 생성 중…';scene.append(loading);
  const heading=document.createElement('div');heading.className='table-template-card-footer';
  const title=document.createElement('strong');title.textContent=item.name;
  const desc=document.createElement('span');desc.textContent=item.desc;
  heading.append(title,desc);button.append(scene,heading);grid.append(button);
  button.addEventListener('click',()=>{
   if(modal.classList.contains('hidden'))return;
   const block=tableNew();block.style=item.id;
   if(['infoCard','infoGrid'].includes(item.id))block.name='상품 정보';
   addBlock(block);closeTableTemplateChooser30();
   toast('“'+item.name+'” 표가 만들어졌습니다. 속성 편집에서 디자인을 다시 바꿀 수 있습니다.','success');
  });
 }
 for(const [i,item] of tableTemplates30.entries()){
  if(version!==tableTemplateVersion30||modal.classList.contains('hidden'))return;
  const button=grid.children[i],scene=button?.querySelector('.table-template-scene');if(!scene)continue;
  const example=tableNew();example.style=item.id;example.name=['infoCard','infoGrid'].includes(item.id)?'상품 정보':'상품 규격표';
  if(item.id==='infoCard'){
   example.columns=['항목','설명'];example.rows=[['사이즈','가로 8cm × 세로 23.5cm'],['재질','종이']];
   example.columnWidths=[170,490];
  }else{
   example.columns=['규격','가로(cm)','세로(cm)','높이(cm)'];example.rows=[['1호','11.5','8','14'],['2호','13','8.5','15']];
   example.columnWidths=[150,150,150,150];
  }
  example.fontSize=22;example.pad=14;
  try{
   const canvas=await renderBlock(example,700);
   if(version!==tableTemplateVersion30||modal.classList.contains('hidden'))return;
   canvas.className='table-template-canvas';canvas.setAttribute('aria-hidden','true');
   scene.replaceChildren(canvas);
  }catch(e){console.error('표 스타일 미리보기 생성 실패',item.id,e);scene.textContent='표 스타일 미리보기를 불러오지 못했습니다.'}
 }
}
function initTableTemplateChooser30(){
 const modal=$('tableTemplateModal');if(!modal)return;
 $('closeTableTemplateModal').onclick=closeTableTemplateChooser30;
 $('cancelTableTemplateModal').onclick=closeTableTemplateChooser30;
 modal.addEventListener('pointerdown',e=>{if(e.target===modal)closeTableTemplateChooser30()});
}
function setupLeftAccordion(){
 document.querySelectorAll('[data-left-module]').forEach(module=>{
  const id=module.dataset.leftModule,body=module.querySelector('[data-module-body]'),head=module.querySelector('[data-toggle-module]'),handle=module.querySelector('[data-resize-module]');
  const isTabs=id==='tabs',isAdd=id==='add';
  // v1.6.8: the old fixed 185px Add panel left an empty band after the help
  // panel was removed. Its default size now uses the remaining sidebar height.
  // Disregard legacy stored Add heights; only a new user drag opts into manual mode.
  body.style.height=(isTabs||isAdd)?'auto':Math.max(70,Math.min(560,readModuleSize(id)))+'px';
  if(isAdd)module.classList.remove('df168-user-sized');
  if(isTabs)module.classList.remove('tabs-nearly-closed');
  let saved=null;try{saved=localStorage.getItem('detailflow.moduleOpen.'+id)}catch{}
  const initiallyOpen=saved==null?!['product','templates'].includes(id):saved==='1';
  module.classList.toggle('is-collapsed',!initiallyOpen);head.setAttribute('aria-expanded',String(initiallyOpen));
  head.addEventListener('click',()=>{
   const closed=module.classList.toggle('is-collapsed');head.setAttribute('aria-expanded',String(!closed));
   if(isTabs&&closed&&!$('tabTypeChooser').classList.contains('hidden'))closeTabChooser();
   if(isTabs&&!closed)fitTabModuleToContent();
   try{localStorage.setItem('detailflow.moduleOpen.'+id,closed?'0':'1')}catch{}
  });
  let dragging=null;
  const setHeight=(val,save=false)=>{
   const min=isTabs?22:70,max=Math.max(560,Math.min(850,window.innerHeight-140));
   const h=Math.max(min,Math.min(max,Math.round(val)));
   if(isAdd)module.classList.add('df168-user-sized');
   body.style.height=h+'px';
   if(isTabs)module.classList.toggle('tabs-nearly-closed',h<=26);
   if(save)try{localStorage.setItem('detailflow.moduleHeight.'+id,String(h))}catch{}
  };
  const release=ev=>{
   if(!dragging||ev.pointerId!==dragging.id)return;
   dragging=null;module.classList.remove('tabs-user-resizing');
   handle.classList.remove('is-dragging');document.body.classList.remove('resizing-modules');
   window.removeEventListener('pointermove',move,true);
   window.removeEventListener('pointerup',release,true);
   window.removeEventListener('pointercancel',release,true);
   // Persist manual adjustment, but opening/closing the chooser restores auto sizing.
   setHeight(body.getBoundingClientRect().height,true);
  };
  const move=ev=>{
   if(!dragging||ev.pointerId!==dragging.id)return;
   ev.preventDefault();
   setHeight(dragging.fromHeight+(ev.clientY-dragging.fromY));
  };
  handle.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   e.preventDefault();e.stopPropagation();
   if(module.classList.contains('is-collapsed'))expandLeftModule(id);
   dragging={id:e.pointerId,fromY:e.clientY,fromHeight:body.getBoundingClientRect().height};
   module.classList.add('tabs-user-resizing');
   handle.classList.add('is-dragging');document.body.classList.add('resizing-modules');
   // Window listeners keep receiving the pointer even after the lower edge moves above it.
   window.addEventListener('pointermove',move,true);
   window.addEventListener('pointerup',release,true);
   window.addEventListener('pointercancel',release,true);
  });
  handle.addEventListener('dblclick',()=>{
   if(isTabs){fitTabModuleToContent();return}
   if(isAdd){
    // Restore the responsive, full-height layout rather than the old 185px preset.
    module.classList.remove('df168-user-sized');body.style.height='auto';
    try{localStorage.removeItem('detailflow.moduleHeight.add')}catch{}
    return;
   }
   setHeight(moduleDefaults[id],true);
  });
  handle.addEventListener('keydown',e=>{
   if(!['ArrowUp','ArrowDown','Home'].includes(e.key))return;
   e.preventDefault();expandLeftModule(id);
   if(isTabs&&e.key==='Home'){fitTabModuleToContent();return}
   const initial=body.getBoundingClientRect().height;
   setHeight(initial+(e.key==='ArrowDown'?20:-20),true);
  });
 });
 // Legacy stored tab sizes are intentionally ignored: new installs fit content automatically.
 fitTabModuleToContent();
}
function initResizablePropertyPane(){
 const workspace=$('editorView'),handle=$('propertyResizeHandle');
 if(!workspace||!handle)return;
 const saved=(()=>{try{return Number(localStorage.getItem('detailflow.rightWidth'))}catch{return NaN}})();
 function limitWidth(w){
  const rect=workspace.getBoundingClientRect();
  const left=state.leftCollapsed?0:($('editorView').querySelector('.left-pane').getBoundingClientRect().width||265);
  const centerMin=window.innerWidth<1200?270:350;
  const max=Math.min(1200,rect.width-left-9-centerMin);
  const upper=Math.max(250,max);
  const minimum=Math.min(upper,window.innerWidth>=1200?390:340);
  return Math.min(upper,Math.max(minimum,Number(w)||400));
 }
 // Remember the user's ordinary editor width separately from table focus mode.
 let normalWidth=saved>=250?saved:400;
 function apply(w,save=false){
  const size=limitWidth(w);workspace.style.setProperty('--right-pane-width',size+'px');
  handle.setAttribute('aria-valuenow',String(Math.round(size)));
  handle.title=`현재 ${Math.round(size)}px · 좌우 드래그로 변경 · 더블클릭 초기화`;
  if(save&&!state.tableFocusBlockId){
   normalWidth=size;
   try{localStorage.setItem('detailflow.rightWidth',String(Math.round(size)))}catch{}
  }
  return size;
 }
 function restoreNormal(){return apply(normalWidth)}
 apply(normalWidth);state.propertyPaneApi={apply,restoreNormal};
 let startX=0,startWidth=0,lastTargetWidth=0,dragging=false;
 handle.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;e.preventDefault();
  dragging=true;startX=e.clientX;startWidth=$('editorView').querySelector('.right-pane').getBoundingClientRect().width;lastTargetWidth=startWidth;
  handle.setPointerCapture(e.pointerId);handle.classList.add('active');document.body.classList.add('resizing-pane');
 });
 handle.addEventListener('pointermove',e=>{if(dragging)lastTargetWidth=apply(startWidth+startX-e.clientX)});
 const finish=()=>{if(!dragging)return;dragging=false;handle.classList.remove('active');document.body.classList.remove('resizing-pane');apply(lastTargetWidth,true)};
 handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);
 handle.addEventListener('dblclick',()=>apply(400,true));
 handle.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;e.preventDefault();
  if(e.key==='Home')apply(400,true);else apply($('editorView').querySelector('.right-pane').getBoundingClientRect().width+(e.key==='ArrowLeft'?20:-20),true);
 });
 window.addEventListener('resize',()=>apply($('editorView').querySelector('.right-pane').getBoundingClientRect().width));
}
function syncEditorHeight(){const chrome=$('app');if(!chrome)return;const h=window.innerHeight-document.querySelector('.topbar').offsetHeight-document.querySelector('.subbar').offsetHeight-document.querySelector('.footer').offsetHeight;document.documentElement.style.setProperty('--editor-height',Math.max(380,h)+'px')}
function bindEvents(){document.querySelectorAll('[data-mode]').forEach(e=>e.onclick=()=>switchMode(e.dataset.mode));$('logoHome').onclick=goToFirstWorkTab;$('btnCreateTab').onclick=createTab;
 $('btnWelcomeCreate').onclick=()=>toggleWelcomeChooser(true);
 $('welcomeCancel').onclick=()=>toggleWelcomeChooser(false);
 $('welcomeConfirm').onclick=confirmCreateTab;
 // 한 번 클릭: 탭 종류 선택 / 두 번 클릭: 종류 선택 후 즉시 생성.
 document.querySelectorAll('[data-welcome-type],[data-tab-type]').forEach(btn=>{
  const category=btn.dataset.tabType||btn.dataset.welcomeType;
  btn.addEventListener('click',()=>chooseTabCategory(category));
  btn.addEventListener('dblclick',e=>{
   e.preventDefault();
   chooseTabCategory(category,false); // 이미 입력한 탭 이름이 있으면 유지
   confirmCreateTab();
  });
 });$('confirmCreateTab').onclick=confirmCreateTab;$('cancelCreateTab').onclick=closeTabChooser;$('btnExampleTab').onclick=createTemplateShowcaseTab;document.querySelectorAll('[data-add-banner-template]').forEach(btn=>btn.addEventListener('click',()=>addBlock(bannerNew(btn.dataset.addBannerTemplate))));$('btnRenameTab').onclick=()=>renameTab(state.activeTabId);$('btnDeleteTab').onclick=deleteCurrentTab;$('toggleLeftPane').onclick=()=>setLeftCollapsed(!state.leftCollapsed);$('btnFinalRefresh').onclick=renderFinal;
 $('finalBackToTab').onclick=()=>{const id=[state.lastEditedTabId,state.activeTabId,state.tabs.find(t=>t.type==='detail')?.id,state.tabs[0]?.id].find(v=>v&&state.tabs.some(t=>t.id===v));if(id)activateTab(id);else toast('돌아갈 작업 탭이 없습니다.','info')};$('finalZoomOut').onclick=()=>updateFinalZoom(state.finalZoom-10);$('finalZoomIn').onclick=()=>updateFinalZoom(state.finalZoom+10);$('finalZoomSlider').oninput=e=>updateFinalZoom(Number(e.target.value));$('finalZoomReset').onclick=()=>updateFinalZoom(100);const finalInfoBtn=$('finalToggleInfo');if(finalInfoBtn){finalInfoBtn.onclick=()=>{state.finalHideInfo=!state.finalHideInfo;finalInfoBtn.textContent=state.finalHideInfo?'가이드명 보이기':'가이드명 숨기기';renderFinalPreview(++state.finalRenderVersion)}}$('btnFinalExport').onclick=exportMerged;$('productCode').addEventListener('input',()=>{setName();df1614SyncProject()});$('productName').addEventListener('input',()=>{setName();df1614SyncProject()});$('addImage').onclick=$('emptyAdd').onclick=()=>{$('fileImages').multiple=true;$('fileImages').click()};$('addTable').onclick=openTableTemplateChooser30;$('addGallery').onclick=()=>addBlock(galleryNew());$('addSpacer').onclick=()=>addBlock(spacerNew());$('addShape').onclick=()=>addBlock(shapeNew());$('fileNoticeData').onchange=async e=>{const f=e.target.files?.[0];if(f)await importNoticeSource(f);e.target.value=''}; $('fileNoticeSets').onchange=async e=>{const f=e.target.files?.[0];if(f)await importNoticeSetSource(f);e.target.value=''}; $('fileGalleryExcel').onchange=async e=>{const f=e.target.files?.[0];await handleGalleryExcel(f);e.target.value=''};$('fileGalleryBatch').onchange=async e=>{const files=Array.from(e.target.files||[]);await stageGalleryPhotos(files);e.target.value=''};bindGalleryExcelUI();$('addBanner').onclick=()=>addBlock(isPosterTab()?posterImageNew(`배너 ${state.blocks.filter(b=>b.type==='posterImage').length+1}`):bannerNew());$('fileGalleryImage').onchange=async e=>{const f=e.target.files?.[0],target=state.galleryTarget;if(f&&target){try{const b=state.blocks.find(x=>x.id===target.blockId);const item=b?.items?.find(x=>x.id===target.itemId);if(item){item.src=await fileToDataURL(f);renderProps();schedulePreview();toast('사진을 규격 항목에 적용했습니다.','success')}}catch(err){toast(err.message,'error')}}e.target.value='';state.galleryTarget=null};$('addText').onclick=()=>addBlock(textNew());$('fileTextBackground').onchange=async e=>{const file=e.target.files?.[0],id=state.textBackgroundTargetId;e.target.value='';state.textBackgroundTargetId=null;if(!file||!id)return;const block=state.tabs.flatMap(t=>t.blocks).find(b=>b.id===id&&b.type==='text');if(!block)return;try{block.backgroundImage=await fileToDataURL(file);block.backgroundFilename=file.name;block.photoOpacity=100;block.photoAdjustments={};block.photoZoom=100;block.photoPanX=0;block.photoPanY=0;render();toast('텍스트 블록에 배경 사진을 적용했습니다.','success')}catch(err){toast(err.message,'error')}};$('fileImages').onchange=e=>handleImages(Array.from(e.target.files));$('fileExcel').onchange=async e=>{await handleExcel(e.target.files[0],'single');e.target.value=''};$('btnSample').onclick=exampleLoad;$('btnSave').onclick=saveProject;$('btnOpen').onclick=()=>$('fileProject').click();$('fileProject').onchange=async e=>{await openProject(e.target.files[0]);e.target.value=''};$('btnExport').onclick=()=>state.mode==='bulk'?bulkDownload(false):state.mode==='final'?exportMerged():exportSingle();$('closeExcelModal').onclick=$('cancelExcel').onclick=()=>{$('excelModal').classList.add('hidden');clearExcelTableContext()};$('excelModal').addEventListener('click',e=>{if(e.target.id==='excelModal'){$('excelModal').classList.add('hidden');clearExcelTableContext()}});$('modalSheet').onchange=()=>modalRefresh();$('modalCodeColumn').onchange=modalProductUpdate;$('confirmExcel').onclick=confirmExcel;
 $('exportWidth').onchange=e=>{state.width=Math.max(320,Math.min(2400,+e.target.value||860));e.target.value=state.width;render()};$('quality').oninput=e=>{state.quality=+e.target.value;$('qualityVal').textContent=state.quality};$('maxHeight').onchange=e=>{state.maxHeight=Math.max(1000,Math.min(16000,+e.target.value||10000));e.target.value=state.maxHeight};$('blockGap').onchange=e=>{state.gap=Math.max(0,Math.min(200,+e.target.value||0));e.target.value=state.gap;schedulePreview()};
 $('imageGap').oninput=e=>{if(e.target.value==='')return;state.imageGap=Math.max(0,Math.min(300,Number(e.target.value)||0));renderProps();schedulePreview()};
 $('applyImageGapAll').onclick=()=>{let count=0;state.blocks.forEach(b=>{if(b.type==='image'){b.useDefaultImageGap=true;count++}});renderProps();schedulePreview();toast(`${count}개 이미지에 기본 간격 ${state.imageGap}px을 적용했습니다.`,'success')};
 $('bulkExcelDrop').onclick=()=>$('fileBulkExcel').click();$('fileBulkExcel').onchange=async e=>{await handleExcel(e.target.files[0],'bulk');e.target.value=''};$('bulkImagesDrop').onclick=()=>$('fileBulkImages').click();$('fileBulkImages').onchange=async e=>{await handleBulkImages(Array.from(e.target.files));e.target.value=''};$('bulkTablePosition').onchange=e=>{state.bulk.position=e.target.value;renderBulkPreview()};$('bulkTableTitle').oninput=e=>{state.bulk.title=e.target.value;renderBulkPreview()};$('btnBulkDownload').onclick=()=>bulkDownload(false);$('btnBulkSingle').onclick=()=>bulkDownload(true);
 df95InitCompactUI();bindPreviewDrop();initPreviewGuides();initEditorPreviewZoom();syncEditorHeight();initResizablePropertyPane();setupLeftAccordion();initTableTemplateChooser30();window.addEventListener('resize',syncEditorHeight);
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if(!$('excelModal').classList.contains('hidden'))clearExcelTableContext();$('excelModal').classList.add('hidden');$('galleryExcelModal').classList.add('hidden');closeTableTemplateChooser30();state.galleryExcelImport=null}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){
   e.preventDefault();saveProject();return;
  }
  // MY샵 has its own section-selection shortcuts; do not delete a stale canvas block there.
  if(currentTab()?.type==='myshop')return;
  // Keyboard shortcuts only apply to the canvas editor, never to Excel dialogs or text inputs.
  if(state.mode!=='editor'||(!$('excelModal').classList.contains('hidden')||!$('galleryExcelModal').classList.contains('hidden')||!$('tableTemplateModal').classList.contains('hidden'))||$('busyOverlay')||e.isComposing||e.defaultPrevented)return;
  const target=e.target;
  if(target instanceof Element&&(target.closest('input,textarea,select,[contenteditable]')||target.isContentEditable))return;
  const selectedBlock=state.blocks.find(b=>b.id===state.selected);
  if(state.selected&&selectedBlock?.type==='gallery'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey){
   if(['ArrowLeft','ArrowUp'].includes(e.key)){e.preventDefault();if(galleryMoveSelectedByStep(selectedBlock,-1))return;}
   if(['ArrowRight','ArrowDown'].includes(e.key)){e.preventDefault();if(galleryMoveSelectedByStep(selectedBlock,1))return;}
   if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();if(!e.repeat)galleryDeleteSelectedFromKeyboard(selectedBlock);return;}
  }
  if((e.key==='Delete'||e.key==='Backspace')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&state.selected){
   e.preventDefault();
   if(selectedBlock?.type==='designCanvas'){
    // The layer Delete shortcut must never fall through to deleting the whole block.
    if(selectedBlock.selectedLayerId){window.DF68?.deleteSelectedLayer?.();}
    else deleteBlock(state.selected,{confirmDelete:false});
    return;
   }
   deleteBlock(state.selected,{confirmDelete:false});
   return;
  }
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='c'&&state.selected){e.preventDefault();copySelectedBlock();return;}
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='v'&&state.copiedBlock){e.preventDefault();pasteCopiedBlock();return;}
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='z'&&state.deletedHistory.some(x=>!x.tabId||x.tabId===state.activeTabId)){
   e.preventDefault();undoLastDeletion();
  }
 });
}
document.body.classList.add('editor-mode');bindEvents();try{const saved=Number(localStorage.getItem('detailflow.finalZoom'));if(saved>=10&&saved<=100)state.finalZoom=saved}catch{}updateFinalZoom(state.finalZoom);render();noticeDbInit().catch(err=>console.warn('내장 DB 초기화 실패',err));

// v1.6.5.19 Shared symbol picker: works for inline text, table cells, notice, and captions.
let symbolTarget=null,symbolRange=null;
function initTextSymbols(){
 const menu=$('textSymbols'),picker=$('textSymbolPicker'),items=$('textSymbolItems');
 if(!menu||!picker||!items)return;
 const buttons=[...menu.querySelectorAll('[data-symbol-mode]')];
 const palettes={
  emoji:[
   {label:'표정',icon:'😀',chars:'😀 😃 😄 😁 😆 😅 😂 🤣 🥲 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😙 😚 😋 😛 😜 🤪 🤨 🧐 🤓 😎 🥳 🤩 😏 😒 😞 😔 😟 😕 🙁 ☹️ 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 😳 🥵 🥶 😱 😨 😰 😥 🤗 🤔 🤭 🫢 🤫 🤥 😶 😐 😑 😬 🙄 😯 😮 😲 🥱 😴 🤤 😷 🤒 🤕 🤢 🤮 😵 🫠 🫡'},
   {label:'손짓·사람',icon:'👍',chars:'👍 👎 👌 🤌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ ✋ 🤚 🖐️ 🖖 👋 🤝 🙌 👐 🤲 🙏 ✍️ 👏 🫶 💪 👀 👁️ 👄 🧑 👩 👨 👶 👧 👦 👩‍💻 🧑‍💻 👩‍🍳 👨‍🍳 🧑‍🎨 🧑‍🔧'},
   {label:'하트·기분',icon:'❤️',chars:'❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💗 💓 💕 💖 💘 💝 💞 💟 ❣️ 💔 ❤️‍🔥 ❤️‍🩹 💌 💯 💢 💥 💫 💦 💤 ✨ ⭐ 🌟 🌈 ☀️ 🌙'},
   {label:'축하·선물',icon:'🎉',chars:'🎉 🎊 🎁 🎀 🧧 🥳 🎂 🍰 🧁 🎈 🎆 🎇 🪅 🪩 🏆 🥇 🥈 🥉 🎖️ 🎗️ 🎟️ 🎫 💐 🌷 🌹 🌸 🌺 🥂 🎶 🎵 🎤 🎬 📸 🎨'},
   {label:'쇼핑·배송',icon:'🛍️',chars:'🛒 🛍️ 🏷️ 📦 🚚 🚛 🚗 🚙 🛵 🚲 🏪 🏬 🏢 🏠 🏡 💳 💰 💵 💸 🧾 📋 📌 🔖 📬 📮 📤 📥 🔔 📢 📣 🔥 💎 🎯 ✅ ☑️ ❌'},
   {label:'음식·간식',icon:'🍬',chars:'🍎 🍏 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍒 🍑 🥭 🍍 🥝 🍅 🥥 🥑 🍔 🍟 🍕 🌭 🥪 🌮 🍜 🍝 🍣 🍙 🍩 🍪 🍫 🍬 🍭 🍮 🍯 🍿 🥨 🧀 🥛 ☕ 🍵 🧃 🥤'},
   {label:'동물·자연',icon:'🌷',chars:'🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐣 🐧 🦄 🐝 🦋 🐞 🐢 🐬 🐳 🦕 🌱 🌿 🍀 🌳 🌲 🌻 🌼 🌹 🌺 🌸 🌷 🌵 🍁 🍂 ❄️ ☃️ 🌊'},
   {label:'사물·안내',icon:'📍',chars:'📍 🗺️ 🧭 ⏰ ⌛ ⏳ 📅 🗓️ 📆 📱 💻 🖥️ ⌨️ 🖨️ 📷 📹 💡 🔦 🔋 🔌 🔑 🔐 🔒 🔓 🔍 🔎 ✏️ 🖊️ 📝 📏 📐 📚 📖 📗 🧷 🪡 🧵 🧰 🛠️ ⚙️ 🔧 🪄 ⚠️ 🚫 ℹ️ ❓ ❗'},
  ],
  symbol:[
   {label:'기본 도형',icon:'■',chars:'■ □ ▣ ▢ ▤ ▥ ▦ ▧ ▨ ▩ ▪ ▫ ● ○ ◉ ◎ ◍ ◌ ◐ ◑ ◒ ◓ ◔ ◕ ◆ ◇ ◈ ◊ ▲ △ ▼ ▽ ▶ ▷ ◀ ◁ ◂ ▸ ◃ ▹ ♠ ♣ ♥ ♦ ♤ ♧ ♡ ♢ ★ ☆ ✦ ✧ ✩ ✪ ✫ ✬ ✭ ✮ ✯ ✰'},
   {label:'화살표',icon:'→',chars:'← ↑ → ↓ ↔ ↕ ↖ ↗ ↘ ↙ ⇐ ⇑ ⇒ ⇓ ⇔ ⇕ ⇖ ⇗ ⇘ ⇙ ⟵ ⟶ ⟷ ⟸ ⟹ ⟺ ➜ ➝ ➞ ➡ ➠ ➤ ➔ ➥ ➦ ➧ ➨ ➳ ➲ ↩ ↪ ↵ ↺ ↻ ↶ ↷ ⤴ ⤵ ⇦ ⇧ ⇨ ⇩'},
   {label:'체크·주의',icon:'✓',chars:'✓ ✔ ✅ ☑ ☒ ✗ ✘ ✕ × ⨯ ✖ ⛔ ⚠ ⚡ ※ ❖ ❢ ❣ ❗ ❕ ❓ ❔ ‼ ⁉ ⓘ ℹ ☞ ☛ ☜ ☚ ☝ ☟ ☺ ☹ ☻ ☼ ☀ ☁ ☂ ☃ ☄ ☎ ☏ ✉ ✎ ✏ ✐ ✂ ✄'},
   {label:'순서·숫자',icon:'①',chars:'① ② ③ ④ ⑤ ⑥ ⑦ ⑧ ⑨ ⑩ ⑪ ⑫ ⑬ ⑭ ⑮ ⑯ ⑰ ⑱ ⑲ ⑳ ❶ ❷ ❸ ❹ ❺ ❻ ❼ ❽ ❾ ❿ ⓪ ⓵ ⓶ ⓷ ⓸ ⓹ ⓺ ⓻ ⓼ ⓽ ⓾ ⒈ ⒉ ⒊ ⒋ ⒌ ㈠ ㈡ ㈢ ㈣ ㈤ ㉠ ㉡ ㉢ ㉣'},
   {label:'단위·수학',icon:'㎝',chars:'㎜ ㎝ ㎞ ㎎ ㎏ ㎖ ㎗ ㎘ ㎡ ㎥ ㎠ ㎟ ㎦ ㏄ ㏂ ㏘ ℃ ℉ ° ′ ″ ± ∓ × ÷ ≠ ≒ ≈ ≤ ≥ ≦ ≧ ∞ √ ∑ ∏ ∫ ∂ ∆ ∇ π α β γ δ θ λ μ Ω ∠ ⊥ ∥ ∴ ∵ ∝ ∈ ∉ ∪ ∩ ⊂ ⊃'},
   {label:'통화·법률',icon:'₩',chars:'₩ $ € £ ¥ ₫ ₹ ₽ ₱ ₴ ₿ ¢ ¤ § ¶ © ® ™ ℠ ℗ № ℡ ℻ ㉿ ㈜ ㈔ ㈑ ㏇ ㏂ ㏘ ‰ ‱ % ‧ · • ◦ ⁃ … ‥ ′ ″ 〃'},
   {label:'괄호·문장',icon:'「」',chars:'「 」 『 』 【 】 〔 〕 〈 〉 《 》 （ ） ［ ］ ｛ ｝ ⌈ ⌉ ⌊ ⌋ ⟨ ⟩ 〘 〙 〚 〛 〝 〞 ‘ ’ “ ” ‚ „ ‹ › « » 〰 ～ 〜 ー ― ‐ ‑ – — ⸺ ㆍ 、 。 ！ ？ ： ；'},
   {label:'한글·영문',icon:'ⓐ',chars:'ⓐ ⓑ ⓒ ⓓ ⓔ ⓕ ⓖ ⓗ ⓘ ⓙ ⓚ ⓛ ⓜ ⓝ ⓞ ⓟ ⓠ ⓡ ⓢ ⓣ ⓤ ⓥ ⓦ ⓧ ⓨ ⓩ ⒜ ⒝ ⒞ ⒟ ⒠ ⒡ ⒢ ⒣ ⒤ ⒥ ⒦ ⒧ ⒨ ⒩ ⒪ ⒫ ㉠ ㉡ ㉢ ㉣ ㉤ ㉥ ㉦ ㉧ ㉨ ㉩ ㉪ ㉫ ㉬ ㉭'},
  ]
 };
 window.DetailFlowCharGroups=palettes;
 let openedMode=null;
 const isTextInput=el=>el&&(el.matches?.('input:not([type=number]):not([type=color]):not([type=range]):not([type=checkbox]):not([type=file]):not([type=button]):not([readonly]),textarea:not([readonly])')||el.isContentEditable);
 function close(){openedMode=null;picker.classList.add('hidden');buttons.forEach(b=>{b.classList.remove('active');b.setAttribute('aria-expanded','false')})}
 let selectedCategory='all';
 const categories=document.createElement('div');categories.id='textSymbolCategories';categories.className='text-symbol-categories';
 picker.insertBefore(categories,items);
 function fill(mode,category='all'){
  const groups=palettes[mode]||[];selectedCategory=category;
  categories.replaceChildren();
  [{label:'전체',icon:'▦',id:'all'},...groups.map((g,i)=>({label:g.label,icon:g.icon,id:String(i)}))].forEach(opt=>{
   const b=document.createElement('button');b.type='button';b.className='text-symbol-category'+(opt.id===category?' active':'');b.textContent=`${opt.icon} ${opt.label}`;
   b.setAttribute('aria-pressed',String(opt.id===category));
   b.addEventListener('click',()=>fill(mode,opt.id));categories.appendChild(b);
  });
  items.replaceChildren();
  const toShow=category==='all'?groups:[groups[Number(category)]].filter(Boolean);
  const seen=new Set();
  for(const group of toShow){
   for(const sym of group.chars.split(/\s+/).filter(Boolean)){
    if(seen.has(sym))continue;seen.add(sym);
    const btn=document.createElement('button');btn.type='button';btn.textContent=sym;
    btn.setAttribute('aria-label',`입력: ${sym}`);btn.title=`클릭하여 입력: ${sym}`;
    btn.addEventListener('click',e=>{
     e.preventDefault();const t=symbolTarget;
     if(!isTextInput(t)||!t.isConnected){toast('먼저 글자를 넣을 입력창을 클릭해 주세요.','error');close();return}
     t.focus();
     if(t.isContentEditable){
      const sel=window.getSelection();let range=symbolRange;
      if(!range||!t.contains(range.commonAncestorContainer)){
       range=document.createRange();range.selectNodeContents(t);range.collapse(false);
      }
      range.deleteContents();const node=document.createTextNode(sym);range.insertNode(node);range.setStartAfter(node);range.collapse(true);
      sel.removeAllRanges();sel.addRange(range);symbolRange=range.cloneRange();
     }else if(typeof t.setRangeText==='function'){
      const start=t.selectionStart??t.value.length,end=t.selectionEnd??start;
      t.setRangeText(sym,start,end,'end');
     }else t.value+=sym;
     t.dispatchEvent(new Event('input',{bubbles:true}));
    });
    items.appendChild(btn);
   }
  }
 }
 function open(mode){
  if(openedMode===mode){close();return}
  openedMode=mode;fill(mode,'all');
  $('textSymbolPickerTitle').textContent=mode==='emoji'?'이모티콘':'특수문자';
  picker.classList.remove('hidden');
  buttons.forEach(b=>{const selected=b.dataset.symbolMode===mode;b.classList.toggle('active',selected);b.setAttribute('aria-expanded',String(selected))});
 }
 // Remember text insertion point without opening the palette on focus.
 document.addEventListener('focusin',e=>{
  if(menu.contains(e.target))return;
  if(!isTextInput(e.target))return;
  symbolTarget=e.target;symbolRange=null;
  if(symbolTarget.isContentEditable){const s=window.getSelection();if(s?.rangeCount)symbolRange=s.getRangeAt(0).cloneRange()}
 });
 document.addEventListener('selectionchange',()=>{
  if(!symbolTarget?.isContentEditable||document.activeElement!==symbolTarget)return;
  const sel=window.getSelection();if(sel?.rangeCount&&symbolTarget.contains(sel.anchorNode))symbolRange=sel.getRangeAt(0).cloneRange();
 });
 // Preserve caret selection when clicking the tools and character cells.
 menu.addEventListener('pointerdown',e=>{
  if(e.target.closest('button'))e.preventDefault();
 });
 buttons.forEach(b=>b.addEventListener('click',()=>open(b.dataset.symbolMode)));
 $('symbolDismiss').addEventListener('click',close);
 document.addEventListener('pointerdown',e=>{if(openedMode!==null&&!menu.contains(e.target))close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&openedMode!==null)close()});
 close();
}
initTextSymbols();

// Browser-native unsaved changes confirmation; browsers supply their own wording/buttons.
let savedProjectDigest19='';
function projectDigest19(){
 const data=JSON.stringify({projects:df1614ProjectSnapshot(),activeProjectId:state.activeProjectId,tabs:state.tabs,name:state.name,code:state.code,width:state.width,imageGap:state.imageGap,gap:state.gap,quality:state.quality,maxHeight:state.maxHeight,omittedTabs:[...state.omittedTabs],omittedBlocks:[...state.omittedBlocks]});
 let hash=2166136261;for(let i=0;i<data.length;i++){hash=Math.imul(hash^data.charCodeAt(i),16777619)}return data.length+':'+(hash>>>0);
}
function markSavedProject19(){savedProjectDigest19=projectDigest19()}
window.addEventListener('beforeunload',e=>{if(!state.tabs.length||projectDigest19()===savedProjectDigest19)return;e.preventDefault();e.returnValue='';});
markSavedProject19();


// v1.6.5.78: keyboard nudge after selecting a detached text frame.
// The preview is often reconstructed on pointerup, so relying solely on the
// old frame's keydown listener loses focus. Persist the selected frame id.
document.addEventListener('keydown',e=>{
 const id=state.textFrameKeyboardTargetId;
 if(!id||state.mode!=='editor'||state.selected!==id||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
 const el=document.activeElement;
 if(el?.isContentEditable||el?.closest?.('input,textarea,select,[contenteditable="true"],#dfFloatingTextTools,#dfCommonEditPanel'))return;
 const b=state.blocks.find(x=>x.id===id&&x.type==='text'&&x.textMode==='overlay');if(!b||!b.textBox)return;
 const [dx,dy]={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
 b.textBox.x=Math.max(0,Math.min(860-b.textBox.w,b.textBox.x+dx));
 b.textBox.y=Math.max(0,Math.min(b.canvasHeight-b.textBox.h,b.textBox.y+dy));
 const wr=[...document.querySelectorAll('#previewPaper .preview-unit')].find(x=>x.dataset.blockId===id);
 const frame=wr?.querySelector('.text-transform-frame');if(frame){const z=wr.querySelector('canvas')?.getBoundingClientRect().width/860||1;frame.style.left=b.textBox.x*z+'px';frame.style.top=b.textBox.y*z+'px'}
 for(const [fid,val] of [['textBoxX',b.textBox.x],['textBoxY',b.textBox.y]]){const inp=$(fid);if(inp)inp.value=Math.round(val)}
 e.preventDefault();e.stopImmediatePropagation();
},true);
