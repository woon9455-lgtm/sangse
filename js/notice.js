/* DetailFlow 상품정보고시 extension.
   Bundled offline products DB + optional merge updates; no remote DB access. */
'use strict';
const NOTICE_SOURCE_PRODUCTS='https://pd-update.pages.dev/products';
const NOTICE_SOURCE_SETTINGS='https://pd-update.pages.dev/settings';
const NOTICE_LEGAL_SAMPLE=[
 '■ 1일 영양성분 기준치에 대한 비율(%)은 2000kcal 기준이므로 개인의 필요 열량에 따라 다를 수 있습니다.',
 '■ 상기 품목 이외의 제품은 소분대상 제품이 아닌 완제품이므로 표시 사항 및 영양성분표시, 소비기한 등이 각 제품 포장에 인쇄되어 있습니다.',
 '■ 본 제품은 소비자분쟁해결기준에 따라 교환 및 환불이 처리될 수 있습니다. 자세한 사항은 판매처에 문의해 주세요.',
 '■ 직사광선을 피하고 온도와 습도가 낮은 곳에 보관하여 주시고, 개봉 후 가급적 빨리 드세요.',
 '■ 반품 및 교환장소: 구입처 또는 수입원',
 '■ 부정·불량 식품 신고는 국번없이 1399'
].join('\n');
function noticeNew(){return {id:uid(),type:'notice',name:'상품정보고시',title:'상품정보고시',nameHeader:'상품명',infoHeader:'상품정보',nameWidth:160,fontSize:13,fontFamily:'default',textColor:'#354053',underline:false,lineHeight:1.49,catalog:[],items:[],sourceFile:'내장 상품정보고시 DB',noticeMode:'set',sets:[],activeSetId:null,setSourceFile:'',mappingAliases:{},legalTitle:'법적 고지사항',legalText:NOTICE_LEGAL_SAMPLE,background:'#ffffff',rowPadding:12}}
function noticeBlock(){const block=state.blocks.find(b=>b.type==='notice')||null;if(block)noticeDbAttachToBlock(block);return block}
function noticeTrim(v){return String(v==null?'':v).trim()}
function noticeNorm(s){return noticeTrim(s).toLowerCase().replace(/[\s_\-()[\].:]/g,'')}
function noticePick(obj,keys){for(const key of keys){const nk=noticeNorm(key);for(const [k,v] of Object.entries(obj)){if(noticeNorm(k)===nk&&v!==null&&v!==undefined&&String(v).trim())return v}}return ''}
/* 회사 사이트의 2026-11-23 JSON 백업의 필드명을 한국어로 표시합니다.
   데이터 값 자체는 번역·추측·수정하지 않습니다. */
const NOTICE_FIELD_LABELS=Object.freeze({
 contentvolume:'내용량',content:'내용량',weight:'내용량',volume:'내용량',
 foodtype:'식품유형',category:'식품유형',
 origin:'원산지',country:'원산지',
 manufacturerseller:'제조/판매원',manufacturer:'제조/판매원',manufacturingcompany:'제조/판매원',
 manufacturerselleraddress:'제조/판매원 주소',manufacturingaddress:'제조/판매원 주소',
 packagingmaterial:'포장재질',packaging:'포장재질',
 ingredients:'원재료명',rawmaterials:'원재료명',
 nutritioninfo:'영양성분',nutrition:'영양성분',
 totalsugarcontent:'총당함량',
 reportnumber:'품목보고번호',
 customerservice:'고객상담실',
 storagemethod:'보관방법',storage:'보관방법',
 caution:'주의사항',precautions:'주의사항',
 expirationdateinfo:'유통/소비기한',expiration:'유통/소비기한',shelflife:'유통/소비기한',
 allergyinfo:'알레르기 정보',allergens:'알레르기 정보',
 certification:'인증표시사항'
});
const NOTICE_EXCLUDED_FIELDS=new Set([
 '순번','no','number','id','상품명','제품명','품명','name','productname','title',
 'createdat','updatedat','image','imageurl','selected','checked'
]);
function noticeLabelForKey(key){return NOTICE_FIELD_LABELS[noticeNorm(key)]||key}
/* 구버전 프로젝트나 문자열형 상품정보에 남은 'content_volume: ...' 라벨도 표시 시 교정.
   '/' 구분과 원문 값은 유지합니다. */
function noticeLocalizeInfo(text){
 const src=String(text??'');
 return src.replace(/(^|\s*\/\s*|\n\s*)([A-Za-z][A-Za-z0-9_]*)\s*:/g,(whole,prefix,key)=>{
  const label=NOTICE_FIELD_LABELS[noticeNorm(key)];
  return label?`${prefix}${label}:`:whole;
 });
}
function noticeInfoFromObj(obj){
 const direct=noticePick(obj,['상품정보','상품 정보','product_info','productInfo','info','details','detail','description','상품설명','제품정보']);
 if(typeof direct==='string'&&direct.trim())return noticeLocalizeInfo(direct.trim());
 if(direct&&typeof direct==='object')return Object.entries(direct).filter(([k,v])=>v!=null&&String(v).trim()).map(([k,v])=>`${noticeLabelForKey(k)}: ${String(v)}`).join(' / ');
 const parts=[];
 for(const [key,value] of Object.entries(obj)){
  const k=noticeNorm(key);if(NOTICE_EXCLUDED_FIELDS.has(k)||value==null||String(value).trim()==='')continue;
  const label=noticeLabelForKey(key);
  const val=typeof value==='object'?JSON.stringify(value):String(value);
  parts.push(`${label}: ${val}`);
 }
 return parts.join(' / ');
}
/* 이전 DetailFlow 프로젝트에 저장된 영문 라벨도 안전하게 한국어로 갱신합니다. */
function noticeLocalizeExistingProject(tab){
 if(!tab||tab.type!=='notice')return;
 for(const b of (tab.blocks||[])){
  if(b.type!=='notice')continue;
  for(const p of (b.catalog||[]))if(typeof p.info==='string')p.info=noticeLocalizeInfo(p.info);
  for(const it of (b.items||[]))if(typeof it.info==='string')it.info=noticeLocalizeInfo(it.info);
 }
}
function noticeNormalize(obj){
 if(!obj||typeof obj!=='object')return null;
 const name=noticeTrim(noticePick(obj,['상품명','제품명','품명','product_name','productName','name','title']));
 if(!name)return null;
 return {id:uid(),name,info:noticeLocalizeInfo(noticeInfoFromObj(obj))};
}
function noticeExtractRows(root){
 if(Array.isArray(root))return root;
 if(!root||typeof root!=='object')return [];
 const queue=[root],visited=new Set();
 while(queue.length){const cur=queue.shift();if(!cur||typeof cur!=='object'||visited.has(cur))continue;visited.add(cur);
  for(const [k,v] of Object.entries(cur)){
   if(Array.isArray(v)&&['products','productlist','product_list','items','상품목록','상품리스트','productdata'].includes(noticeNorm(k))&&v.some(o=>o&&typeof o==='object'))return v;
  }
  for(const v of Object.values(cur))if(v&&typeof v==='object'&&!Array.isArray(v))queue.push(v);
 }
 return [];
}
function noticeParseWorkbook(wb){
 let best={score:-1,sheet:null,index:0};
 for(const sheet of wb.sheets||[]){
  for(let i=0;i<Math.min(20,(sheet.rows||[]).length);i++){
   const arr=sheet.rows[i]||[],norms=arr.map(noticeNorm);
   const hasName=norms.some(x=>['상품명','제품명','품명','productname','name'].includes(x));
   const hasInfo=norms.some(x=>['상품정보','제품정보','productinfo','info','상세정보'].includes(x));
   const score=(hasName?20:0)+(hasInfo?25:0)+Math.min(arr.length,8)+(hasName&&hasInfo?20:0);
   if(score>best.score)best={score,sheet,index:i};
  }
 }
 if(!best.sheet||best.score<20)throw new Error('상품명 열을 찾지 못했습니다. 사이트 템플릿(순번·상품명·상품정보)인지 확인해 주세요.');
 const {headers,data}=inspectSheet(best.sheet,best.index);
 const labels=headers.map(noticeNorm);
 if(labels.some(k=>['구성과자','구성상품','구성품','구성내역'].includes(k))&&!labels.some(k=>['상품정보','제품정보','productinfo'].includes(k)))throw new Error('이 파일은 구성 과자 엑셀입니다. [1 구성 과자 엑셀 불러오기]에 올리고, 여기에는 DB 업데이트용 회사 상품관리 엑셀/JSON 파일을 올려 주세요.');
 if(!labels.some(k=>['상품정보','제품정보','productinfo','info','상세정보','내용량','식품유형','원재료명','원재료명및함량'].includes(k)))throw new Error('상품 DB에 상품정보 또는 내용량·원재료명 열이 없습니다. 회사 상품관리에서 [엑셀 다운로드] 한 파일을 사용해 주세요.');
 const items=data.map(row=>{const o={};headers.forEach((h,i)=>o[h]=row[i]);return noticeNormalize(o)}).filter(Boolean);
 return {items,sheet:best.sheet.name,header:best.index+1};
}
// 구버전 UI/드래그 업로드 호환: DB 가져오기는 이제 병합 업데이트로 처리합니다.
async function importNoticeSource(file){return noticeUpdateDatabase(file)}

function renderNoticeProps(){
 const b=noticeBlock(),el=$('propertyPanel');if(!b){el.innerHTML='';return}
 el.innerHTML=`<div class="property-head"><strong>▤ 상품정보고시 편집</strong><span class="chip">${(b.items||[]).length}개 상품</span></div>
 <div class="notice-prop-help">회사 상품정보고시 DB가 프로그램에 기본 탑재되어 있습니다. 신상품은 [DB 업데이트]에서 병합할 수 있습니다.</div>
 <div class="prop-group typography-panel"><strong>✎ 상품정보고시 글자 서식</strong><div class="typography-line"><label>글꼴<select id="noticeFontFamily" class="field">${fontOptions(b.fontFamily||'default')}</select></label><label>글자 크기(px)<input id="noticeFontSizeAll" type="number" min="10" max="30" class="field" value="${b.fontSize||13}"></label></div><div class="typography-line"><label>글자 색<input id="noticeFontColor" class="color-input" type="color" value="${esc(b.textColor||'#354053')}"></label><label class="typography-check"><input id="noticeUnderline" type="checkbox" ${b.underline?'checked':''}> 밑줄</label></div></div>
 <div class="prop-group"><label class="field-label">상단 제목</label><input id="noticeTitle" class="field" value="${esc(b.title)}"></div>
 <div class="prop-row">${inputHTML('noticeHeadName','왼쪽 열 이름',b.nameHeader||'상품명')}${inputHTML('noticeHeadInfo','오른쪽 열 이름',b.infoHeader||'상품정보')}</div>
 <div class="prop-row">${inputHTML('noticeNameWidth','상품명 열 너비(px)',b.nameWidth||160,'number','min="90" max="350"')}${inputHTML('noticeFontSize','글자 크기(px)',b.fontSize||13,'number','min="10" max="20" step="0.5"')}</div>
 <div class="prop-group"><label class="field-label">법적 고지사항 제목</label><input id="noticeLegalTitle" class="field" value="${esc(b.legalTitle||'법적 고지사항')}"></div>
 <div class="prop-group"><label class="field-label">법적 고지사항 문구 (회사 정책 확인 후 수정)</label><textarea id="noticeLegalText" class="field" rows="9">${esc(b.legalText||'')}</textarea><p class="small-help">샘플 문구가 자동으로 들어갑니다. 실제 회사 및 해당 상품의 표시 의무를 확인해 교체해 주세요.</p></div>
 <div class="gallery-item-header"><strong>생성된 상품 순서 ${(b.items||[]).length}개</strong><button class="quick-btn" id="noticeClearRows">비우기</button></div>
 <div class="notice-prop-items">${(b.items||[]).map((it,i)=>`<div class="notice-prop-row"><div class="notice-prop-row-top"><strong>${i+1}. ${esc(it.name)}</strong><div><button type="button" data-notice-up="${i}">↑</button><button type="button" data-notice-down="${i}">↓</button><button type="button" data-notice-del="${i}">×</button></div></div><label class="field-label">상품명</label><input class="field" data-notice-name="${i}" value="${esc(it.name)}"><label class="field-label">상품정보</label><textarea class="field" rows="3" data-notice-info="${i}">${esc(noticeLocalizeInfo(it.info))}</textarea></div>`).join('')}</div>`;
 const input=(id,fn)=>{const n=$(id);if(n)n.oninput=e=>{fn(e.target.value);schedulePreview()}};
 const fontFamily=$('noticeFontFamily'),fontSize=$('noticeFontSizeAll'),color=$('noticeFontColor'),underline=$('noticeUnderline');
 if(fontFamily)fontFamily.onchange=e=>{b.fontFamily=e.target.value;schedulePreview()};
 if(fontSize)fontSize.onchange=e=>{b.fontSize=Math.max(10,Math.min(30,+e.target.value||13));const old=$('noticeFontSize');if(old)old.value=b.fontSize;schedulePreview()};
 if(color)color.oninput=e=>{b.textColor=e.target.value;schedulePreview()};
 if(underline)underline.onchange=e=>{b.underline=e.target.checked;schedulePreview()};
 input('noticeTitle',v=>b.title=v);
 input('noticeHeadName',v=>b.nameHeader=v);
 input('noticeHeadInfo',v=>b.infoHeader=v);
 input('noticeNameWidth',v=>b.nameWidth=Math.max(90,Math.min(350,Number(v)||160)));
 input('noticeFontSize',v=>b.fontSize=Math.max(10,Math.min(20,Number(v)||13)));
 input('noticeLegalTitle',v=>b.legalTitle=v);
 input('noticeLegalText',v=>b.legalText=v);
 $('noticeClearRows').onclick=()=>{if(b.items.length&&!confirm('생성된 상품정보고시의 상품들을 비울까요? 원본 검색 목록은 유지됩니다.'))return;b.items=[];renderNoticeProps();schedulePreview()};
 el.querySelectorAll('[data-notice-up]').forEach(btn=>btn.onclick=()=>noticeMoveRow(+btn.dataset.noticeUp,-1));
 el.querySelectorAll('[data-notice-down]').forEach(btn=>btn.onclick=()=>noticeMoveRow(+btn.dataset.noticeDown,1));
 el.querySelectorAll('[data-notice-del]').forEach(btn=>btn.onclick=()=>{b.items.splice(+btn.dataset.noticeDel,1);renderNoticeProps();schedulePreview()});
 el.querySelectorAll('[data-notice-name]').forEach(inp=>inp.oninput=()=>{b.items[+inp.dataset.noticeName].name=inp.value;schedulePreview()});
 el.querySelectorAll('[data-notice-info]').forEach(inp=>inp.oninput=()=>{b.items[+inp.dataset.noticeInfo].info=inp.value;schedulePreview()});
}
function noticeMoveRow(i,delta){const b=noticeBlock(),j=i+delta;if(!b||j<0||j>=b.items.length)return;[b.items[i],b.items[j]]=[b.items[j],b.items[i]];renderNoticeProps();schedulePreview()}
function renderNoticeSearchList(b,root,searchText){
 const results=root.querySelector('#noticeSearchResults');if(!results)return;
 const terms=noticeTrim(searchText).toLocaleLowerCase('ko').split(/\s+/).filter(Boolean);
 const matched=(b.catalog||[]).filter(p=>terms.every(t=>p.name.toLocaleLowerCase('ko').includes(t)));
 const limited=matched.slice(0,200);
 results.innerHTML=limited.map(p=>`<label class="notice-result-row"><input type="checkbox" data-notice-select="${esc(p.id)}" ${(b.noticeChosen||[]).includes(p.id)?'checked':''}><span><strong>${esc(p.name)}</strong><small>${esc(noticeLocalizeInfo(p.info||'')).slice(0,105)}</small></span></label>`).join('') || '<div class="notice-no-results">내장 DB에서 검색 결과가 없습니다. 다른 검색어를 입력하거나 [DB 업데이트]로 상품을 추가해 주세요.</div>';
 if(matched.length>limited.length)results.insertAdjacentHTML('beforeend',`<div class="notice-result-foot">검색 결과 ${matched.length}개 중 ${limited.length}개만 표시됩니다. 검색어를 좁혀 주세요.</div>`);
 root.querySelector('#noticeMatchCount').textContent=`검색 ${matched.length}개 · 선택 ${(b.noticeChosen||[]).length}개`;
 results.querySelectorAll('[data-notice-select]').forEach(n=>n.onchange=()=>{const chosen=new Set(b.noticeChosen||[]);if(n.checked)chosen.add(n.dataset.noticeSelect);else chosen.delete(n.dataset.noticeSelect);b.noticeChosen=[...chosen];root.querySelector('#noticeMatchCount').textContent=`검색 ${matched.length}개 · 선택 ${b.noticeChosen.length}개`});
 root.querySelector('#noticeSelectVisible').onclick=()=>{const chosen=new Set(b.noticeChosen||[]);limited.forEach(p=>chosen.add(p.id));b.noticeChosen=[...chosen];renderNoticeSearchList(b,root,searchText)};
 root.querySelector('#noticeUnselectAll').onclick=()=>{b.noticeChosen=[];renderNoticeSearchList(b,root,searchText)};
}
async function renderNoticePreview(version){
 const b=noticeBlock();if(!b)return;
 if(!b.noticeMode)b.noticeMode=(b.catalog?.length||b.items?.length)&&!(b.sets?.length)?'direct':'set';
 if(b.noticeMode==='set')return renderNoticeSetPreview(version);
 const root=$('previewPaper'),scroller=$('previewScroll');
 const previous=scroller.scrollTop,frag=document.createDocumentFragment();
 const work=document.createElement('section');work.className='notice-workflow';
 work.innerHTML=`<div class="notice-workflow-header"><div><strong>상품정보고시 · 상품 검색 및 생성</strong><p>내장된 회사 상품정보 DB에서 바로 검색합니다. 새 상품 데이터는 [DB 업데이트]로 추가하세요.</p></div><div class="notice-site-links"><a href="${NOTICE_SOURCE_PRODUCTS}" target="_blank" rel="noopener noreferrer">회사 상품 관리</a><a href="${NOTICE_SOURCE_SETTINGS}" target="_blank" rel="noopener noreferrer">JSON 백업</a></div></div>
 <div class="notice-import-actions"><button id="noticeSwitchSet" class="quick-btn">⇄ 구성 과자 자동 매칭</button><button id="noticeImportFile" class="quick-btn">⟳ DB 업데이트</button><button id="noticeDbBackupDirect" class="quick-btn">DB 백업 저장</button><span class="notice-source-label">${noticeDbStatusHtml()}</span></div>
 <div class="notice-search-actions"><input id="noticeSearchInput" class="field" placeholder="상품명 검색 (예: 쿠키, 젤리)" value="${esc(b.searchText||'')}"><button id="noticeSelectVisible" class="quick-btn">검색 결과 선택</button><button id="noticeUnselectAll" class="quick-btn">선택 해제</button></div>
 <div class="notice-results-head"><span id="noticeMatchCount">검색 0개 · 선택 0개</span><span>상품 이름을 클릭해 체크하세요</span></div>
 <div class="notice-search-results" id="noticeSearchResults"></div>
 <div class="notice-create-bar"><span>현재 생성된 고시: <b>${(b.items||[]).length}개 상품</b></span><button id="noticeGenerate" class="btn primary">✓ 선택 상품으로 생성하기</button></div>`;
 frag.append(work);
 const preview=document.createElement('div');preview.className='notice-render-area';
 if(b.items?.length){
  try{const c=await renderNoticeBlock(b,state.width);if(version!==state.renderVersion)return;c.className='notice-canvas';preview.append(c)}
  catch(err){preview.innerHTML=`<p class="notice-error">이미지 미리보기 실패: ${esc(err.message)}</p>`}
 }else preview.innerHTML='<div class="notice-empty-preview"><strong>아직 생성된 상품정보고시가 없습니다.</strong><p>엑셀 목록을 가져온 후 검색·선택하고 [생성하기]를 누르면 이곳에 예시와 같은 표가 나타납니다.</p></div>';
 frag.append(preview);
 if(version!==state.renderVersion)return;
 root.replaceChildren(frag);scroller.scrollTop=previous;
 root.querySelector('#noticeImportFile').onclick=()=>$('fileNoticeData').click();root.querySelector('#noticeDbBackupDirect').onclick=noticeDownloadDBBackup;const switchSet=root.querySelector('#noticeSwitchSet');if(switchSet)switchSet.onclick=()=>{b.noticeMode='set';schedulePreview()};
 const search=root.querySelector('#noticeSearchInput');search.oninput=()=>{b.searchText=search.value;renderNoticeSearchList(b,root,search.value)};
 renderNoticeSearchList(b,root,b.searchText||'');
 root.querySelector('#noticeGenerate').onclick=()=>{
  const selected=new Set(b.noticeChosen||[]);const chosen=b.catalog.filter(p=>selected.has(p.id));
  if(!chosen.length)return toast('생성할 상품을 먼저 선택해 주세요.','error');
  if(chosen.length>50&&!confirm(`${chosen.length}개 상품을 하나의 긴 정보고시로 생성합니다. 계속할까요?`))return;
  b.items=chosen.map(p=>({id:uid(),name:p.name,info:noticeLocalizeInfo(p.info)}));
  renderNoticeProps();schedulePreview();toast(`${b.items.length}개 상품정보고시를 생성했습니다.`,'success');
 };
}
function noticeWrapLines(ctx,str,maxWidth){
 const raw=String(str||'').replace(/\r\n/g,'\n').split('\n');const lines=[];
 for(const part of raw){if(!part){lines.push('');continue}let line='';for(const c of [...part]){if(line&&ctx.measureText(line+c).width>maxWidth){lines.push(line);line=c}else line+=c}lines.push(line)}return lines;
}
function noticeLine(ctx,text,x,y,lines,lineH){lines.forEach((line,i)=>drawCanvasText(ctx,line,x,y+i*lineH,ctx.dfUnderline));}
function renderNoticeBlock(b,width){
 const W=Math.max(500,Math.min(1600,Math.floor(width||860)));
 const ratio=W/860,x=Math.round(20*ratio),w=W-2*x,col=Math.min(Math.round((b.nameWidth||160)*ratio),w-150*ratio),fs=Math.max(10,Number(b.fontSize)||13)*ratio;
 const lineH=fs*1.49,pad=Math.max(9,Number(b.rowPadding)||12)*ratio;
 const face=resolveFont(b.fontFamily||'default');
 const measure=document.createElement('canvas').getContext('2d');measure.font=`${fs}px ${face}`;
 const infoWidth=w-col-pad*2,nameWidth=col-pad*2;
 const computed=(b.items||[]).map(it=>{const nameLines=noticeWrapLines(measure,it.name,nameWidth),infoLines=noticeWrapLines(measure,noticeLocalizeInfo(it.info),infoWidth);return {...it,nameLines,infoLines,h:Math.max(52*ratio,pad*2+Math.max(nameLines.length,infoLines.length)*lineH)}});
 const legalFont=fs*.91,legalLineH=legalFont*1.5;
 measure.font=`${legalFont}px ${face}`;
 const legalLines=noticeWrapLines(measure,b.legalText||'',w-pad*2);
 const titleH=76*ratio,headH=42*ratio,legalHeadH=42*ratio;
 const total=titleH+headH+computed.reduce((s,it)=>s+it.h,0)+legalHeadH+legalLines.length*legalLineH+pad*2+24*ratio;
 if(total>30000)throw new Error('고시 길이가 너무 깁니다. 상품을 나누어 출력해 주세요.');
 const c=document.createElement('canvas');c.width=W;c.height=Math.max(260,Math.ceil(total));const ctx=c.getContext('2d');
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,c.width,c.height);ctx.dfUnderline=!!b.underline;ctx.textBaseline='top';ctx.strokeStyle='#d5d5d5';ctx.lineWidth=Math.max(1,ratio);
 ctx.fillStyle=b.textColor||'#252525';ctx.font=`700 ${24*ratio}px ${face}`;ctx.textAlign='center';drawCanvasText(ctx,b.title||'상품정보고시',W/2,24*ratio);
 let y=titleH;
 const cell=(xx,yy,ww,hh,fill)=>{if(fill){ctx.fillStyle=fill;ctx.fillRect(xx,yy,ww,hh)}ctx.strokeStyle='#d5d5d5';ctx.strokeRect(xx,yy,ww,hh)};
 cell(x,y,col,headH,'#f1f2f4');cell(x+col,y,w-col,headH,'#f1f2f4');
 ctx.fillStyle=b.textColor||'#354053';ctx.font=`700 ${14*ratio}px ${face}`;ctx.textAlign='left';drawCanvasText(ctx,b.nameHeader||'상품명',x+pad,y+13*ratio);drawCanvasText(ctx,b.infoHeader||'상품정보',x+col+pad,y+13*ratio);y+=headH;
 for(const row of computed){
  cell(x,y,col,row.h,'#fbfbfb');cell(x+col,y,w-col,row.h,'#ffffff');
  ctx.fillStyle=b.textColor||'#303b4d';ctx.font=`700 ${fs}px ${face}`;ctx.textAlign='center';noticeLine(ctx,row.name,W?x+col/2:0,y+pad+2*ratio,row.nameLines,lineH);
  ctx.fillStyle=b.textColor||'#354053';ctx.font=`${fs}px ${face}`;ctx.textAlign='left';noticeLine(ctx,row.info,x+col+pad,y+pad,row.infoLines,lineH);
  y+=row.h;
 }
 cell(x,y,w,legalHeadH,'#ffffff');ctx.textAlign='center';ctx.fillStyle=b.textColor||'#354053';ctx.font=`700 ${14*ratio}px ${face}`;drawCanvasText(ctx,b.legalTitle||'법적 고지사항',x+w/2,y+12*ratio);y+=legalHeadH;
 const legalH=legalLines.length*legalLineH+pad*2;cell(x,y,w,legalH,'#ffffff');ctx.fillStyle=b.textColor||'#455164';ctx.font=`${legalFont}px ${face}`;ctx.textAlign='center';noticeLine(ctx,'',W/2,y+pad,legalLines,legalLineH);
 return c;
}
async function exportNoticeJpg(){
 const b=noticeBlock();if(!b||!b.items?.length)return toast('선택한 상품으로 상품정보고시를 먼저 생성해 주세요.','error');
 if(b.noticeMode==='set'&&b.generatedSetId!==b.activeSetId)return toast('현재 선택한 세트로 상품정보고시를 다시 생성해 주세요.','error');
 const overlay=busy('상품정보고시 JPG 만들기',`${b.items.length}개 상품을 이미지로 출력합니다.`);
 try{const pages=await compositionPages([b],outputOptions());const selectedSet=b.noticeMode==='set'?noticeCurrentSet(b):null;const base=safeFilename((selectedSet?(selectedSet.code+'_'+selectedSet.name):(currentTab()?.title||'상품정보고시')+'_'+(state.code||state.name||'상품'))+'_상품정보고시');
  if(pages.length===1)downloadBlob(await canvasToJpg(pages[0],state.quality),`${base}.jpg`);
  else{for(let i=0;i<pages.length;i++){downloadBlob(await canvasToJpg(pages[i],state.quality),`${base}_${i+1}.jpg`);await sleep(140)}}
  toast(`상품정보고시 JPG ${pages.length}장을 생성했습니다.`,'success');
 }catch(err){console.error(err);toast('JPG 출력 실패: '+err.message,'error')}finally{overlay.close()}
}

/* v1.6.5.8 - 구성 과자 세트 엑셀 → 상품정보고시 DB 매칭.
   자료 출처를 혼합하지 않으며, 모호한 상품명은 사용자가 확인해야 합니다. */
function noticeSetKey(s){return String(s||'').normalize('NFKC').toLocaleLowerCase('ko').replace(/[\s\u200b\u00a0\-_.,/\\()[\]{}·:;"'‘’“”×*+]/g,'')}
function noticeSplitComposition(value){
 const s=String(value||'').replace(/\r\n?/g,'\n').replace(/\u00a0/g,' ');
 const parts=[];let acc='',depth=0;
 const add=()=>{const v=acc.replace(/^[\s,;]+|[\s,;]+$/g,'').replace(/[ \t]+/g,' ').trim();if(v)parts.push(v);acc=''};
 for(const ch of s){
  if('([{（［'.includes(ch))depth++;
  else if(')]}）］'.includes(ch))depth=Math.max(0,depth-1);
  if((ch==='\n'||ch===','||ch===';'||ch==='，')&&depth===0)add();else acc+=ch;
 }
 add();return parts;
}
function noticeParseSetWorkbook(wb){
 let best=null;
 for(const sheet of wb.sheets||[]){
  const rows=sheet.rows||[];
  for(let h=0;h<Math.min(rows.length,35);h++){
   const norm=(rows[h]||[]).map(noticeNorm);
   const product=norm.findIndex(v=>['상품명','제품명','세트명','세트상품명'].includes(v));
   const composition=norm.findIndex(v=>['구성과자','구성상품','구성품','구성식품','구성내역','과자구성','과자리스트'].includes(v));
   const code=norm.findIndex(v=>['위플코드','상품코드','제품코드','sku','관리코드','품번'].includes(v));
   const score=(product>=0?40:0)+(composition>=0?60:0)+(code>=0?10:0);
   if(product>=0&&composition>=0&&(!best||score>best.score))best={sheet,h,product,composition,code,score};
  }
 }
 if(!best)throw new Error('엑셀에서 상품명과 구성 과자 열을 찾지 못했습니다. 원본 파일의 열 제목을 확인해 주세요.');
 const sets=[];
 for(let i=best.h+1;i<best.sheet.rows.length;i++){
  const row=best.sheet.rows[i]||[];
  const name=noticeTrim(row[best.product]);
  const composition=noticeTrim(row[best.composition]);
  if(!name||!composition)continue;
  const code=best.code>=0?noticeTrim(row[best.code]):'';
  const parts=noticeSplitComposition(composition).map(text=>({id:uid(),text,matchName:'',matchKind:'',suggestions:[]}));
  if(parts.length)sets.push({id:uid(),name,code,parts});
 }
 if(!sets.length)throw new Error('상품명과 구성 과자가 있는 행이 없습니다.');
 return {sets,headerRow:best.h+1,sheet:best.sheet.name,productColumn:best.product+1,compositionColumn:best.composition+1};
}
function noticeMatchTokens(s){return String(s||'').normalize('NFKC').toLocaleLowerCase('ko').replace(/[\[\](),.;:/_\-]/g,' ').trim().split(/\s+/).filter(Boolean)}
function noticeCharDice(a,b){
 const build=s=>{const v=noticeSetKey(s);const m=new Map();for(let i=0;i<v.length-1;i++){const g=v.slice(i,i+2);m.set(g,(m.get(g)||0)+1)}return m};
 const x=build(a),y=build(b);let inter=0,all=0;for(const [g,n] of x){inter+=Math.min(n,y.get(g)||0);all+=n}for(const n of y.values())all+=n;
 return all?2*inter/all:0;
}
function noticeCandidateScore(term,dbName){
 const a=noticeSetKey(term),b=noticeSetKey(dbName);
 if(!a||!b)return 0;if(a===b)return 1;
 const ta=noticeMatchTokens(term),tb=noticeMatchTokens(dbName);
 const tokenSame=ta.length>1&&ta.length===tb.length&&ta.slice().sort().join('|')===tb.slice().sort().join('|');
 if(tokenSame)return .96;
 const dice=noticeCharDice(term,dbName);
 const overlap=ta.length&&tb.length?ta.filter(t=>tb.includes(t)).length/Math.max(ta.length,tb.length):0;
 let score=Math.min(.93,dice*.78+overlap*.22);
 const numsA=Array.from(a.matchAll(/\d+(?:\.\d+)?/g),m=>m[0]).sort();
 const numsB=Array.from(b.matchAll(/\d+(?:\.\d+)?/g),m=>m[0]).sort();
 if(numsA.length&&numsB.length&&numsA.join(',')!==numsB.join(','))score*=.52;
 if((a.includes(b)||b.includes(a))&&Math.min(a.length,b.length)>4)score=Math.max(score,.72);
 return score;
}
function noticeSuggestProducts(b,term,limit=5){
 if(!term||!Array.isArray(b.catalog))return [];
 return b.catalog.map(p=>({p,score:noticeCandidateScore(term,p.name)})).filter(r=>r.score>.24).sort((x,y)=>y.score-x.score||x.p.name.localeCompare(y.p.name,'ko')).slice(0,limit);
}
function noticeProductForPart(b,part){
 if(!part.matchName)return null;
 return b.catalog.find(p=>p.name===part.matchName)||null;
}
function noticeAutoMatchAll(b){
 b.mappingAliases=b.mappingAliases||{};
 const byKey=new Map();
 for(const p of b.catalog||[]){const key=noticeSetKey(p.name);if(!byKey.has(key))byKey.set(key,[]);byKey.get(key).push(p)}
 for(const set of b.sets||[])for(const part of set.parts){
  const key=noticeSetKey(part.text),alias=b.mappingAliases[key],previous=part.matchName;
  const existing=(b.catalog||[]).find(p=>p.name===(alias||previous));
  if(existing&&(alias||part.matchKind==='manual')){part.matchName=existing.name;part.matchKind='manual';continue}
  const exact=byKey.get(key)||[];
  if(exact.length===1){part.matchName=exact[0].name;part.matchKind='exact'}
  else{part.matchName='';part.matchKind=exact.length>1?'ambiguous':'unmatched'}
 }
}
function noticeSetStats(b,set){
 const good=set.parts.filter(p=>{const match=noticeProductForPart(b,p);return match&&noticeTrim(match.info)}).length;
 return {total:set.parts.length,matched:good,missing:set.parts.length-good};
}
async function importNoticeSetSource(file){
 const b=noticeBlock();if(!b)return toast('상품정보고시 작업 탭을 먼저 선택해 주세요.','error');
 const loader=busy('구성 상품 엑셀 분석 중',file.name);
 try{
  const wb=await readWorkbook(file),res=noticeParseSetWorkbook(wb);
  b.sets=res.sets;b.setSourceFile=file.name;b.activeSetId=b.sets[0].id;
  b.noticeMode='set';b.items=[];b.generatedSetId=null;
  noticeAutoMatchAll(b);
  renderNoticeProps();schedulePreview();
  toast(`${b.sets.length}개 세트 · ${b.sets.reduce((a,s)=>a+s.parts.length,0)}개 구성 과자를 읽었습니다. 상품 DB와 매칭해 주세요.`,'success');
 }catch(err){console.error(err);toast('구성 상품 엑셀 가져오기 실패: '+err.message,'error')}
 finally{loader.close()}
}
async function noticeRouteDroppedExcel(file){
 const b=noticeBlock();if(!b)return;
 if(/\.json$/i.test(file.name))return importNoticeSource(file);
 const loader=busy('엑셀 유형 검사 중',file.name);
 try{
  const wb=await readWorkbook(file);let isSet=false;
  try{const res=noticeParseSetWorkbook(wb);isSet=res.sets.length>0;}catch{}
  loader.close();
  return isSet?importNoticeSetSource(file):importNoticeSource(file);
 }catch(err){loader.close();toast('엑셀 검사 실패: '+err.message,'error')}
}
function noticeCurrentSet(b){return (b.sets||[]).find(s=>s.id===b.activeSetId)||null}
function noticeSetManualMatch(b,part,dbProduct){
 const key=noticeSetKey(part.text);
 if(dbProduct){
  b.mappingAliases=b.mappingAliases||{};b.mappingAliases[key]=dbProduct.name;
  for(const set of b.sets||[])for(const p of set.parts)if(noticeSetKey(p.text)===key){p.matchName=dbProduct.name;p.matchKind='manual'}
 }else{
  if(b.mappingAliases)delete b.mappingAliases[key];
  for(const set of b.sets||[])for(const p of set.parts)if(noticeSetKey(p.text)===key){p.matchName='';p.matchKind='unmatched'}
  noticeAutoMatchAll(b);
 }
}
function noticeGenerateSetRows(b,set,allowPartial=false){
 const rows=[],missing=[];
 for(const part of set.parts){
  const hit=noticeProductForPart(b,part);
  if(!hit||!noticeTrim(hit.info)){missing.push(part.text);continue}
  rows.push({id:uid(),name:hit.name,info:noticeLocalizeInfo(hit.info)});
 }
 if(missing.length&&!allowPartial)return {rows:[],missing};
 return {rows,missing};
}
function noticeApplySet(b,set,allowPartial=false){
 const data=noticeGenerateSetRows(b,set,allowPartial);
 if(!data.rows.length)return {ok:false,reason:'고시 정보가 확인된 상품이 없습니다.',...data};
 if(data.missing.length&&!allowPartial)return {ok:false,reason:`매칭되지 않았거나 상품정보가 비어 있는 상품 ${data.missing.length}개를 확인해 주세요.`,...data};
 b.items=data.rows;b.generatedSetId=set.id;
 return {ok:true,...data};
}
function noticeRenderSetCandidates(b,part,row,query=''){
 const results=row.querySelector('.notice-set-candidates');if(!results)return;
 const text=noticeTrim(query)||part.text;
 const hits=noticeSuggestProducts(b,text,7);
 const linked=noticeProductForPart(b,part);
 results.innerHTML=hits.map(({p,score})=>`<button type="button" class="notice-candidate" data-candidate="${esc(p.id)}" title="이 상품정보를 연결합니다"><b>${esc(p.name)}</b><small>${score===1?'정확히 일치':Math.round(score*100)+'% 유사'}</small></button>`).join('')||'<div class="notice-no-candidate">후보가 없습니다. 내장 DB에 후보가 없습니다. [DB 업데이트]로 새 상품을 추가하거나 검색어를 바꿔 주세요.</div>';
 results.querySelectorAll('[data-candidate]').forEach(btn=>btn.onclick=()=>{
  const match=b.catalog.find(p=>p.id===btn.dataset.candidate);
  if(!match)return;
  noticeSetManualMatch(b,part,match);
  schedulePreview();
 });
}
async function renderNoticeSetPreview(version){
 const b=noticeBlock();if(!b)return;
 b.sets=b.sets||[];b.catalog=b.catalog||[];b.mappingAliases=b.mappingAliases||{};
 const root=$('previewPaper'),scroller=$('previewScroll'),oldScroll=scroller.scrollTop;
 const set=noticeCurrentSet(b);
 const fragment=document.createDocumentFragment(),work=document.createElement('section');work.className='notice-workflow notice-set-workflow';
 const stats=set?noticeSetStats(b,set):null;
 work.innerHTML=`
 <div class="notice-workflow-header"><div><strong>상품정보고시 · 구성 과자 자동 매칭</strong><p>① 구성상품 엑셀 → ② 내장 DB 자동 검색 → ③ 세트 선택 → ④ 미매칭 확인 → ⑤ JPG 생성</p></div><div class="notice-site-links"><a href="${NOTICE_SOURCE_PRODUCTS}" target="_blank" rel="noopener noreferrer">회사 상품 관리</a><button type="button" class="notice-text-link" id="noticeDirectMode">직접 상품 검색으로 전환</button></div></div>
 <div class="notice-set-imports"><div class="notice-set-import-card"><span class="notice-import-step">1</span><div class="notice-set-import-title">구성상품 엑셀</div><button type="button" class="quick-btn" id="noticeImportSets">구성 과자 엑셀 불러오기</button><small>${b.setSourceFile?esc(b.setSourceFile)+' · '+b.sets.length+'개 선물세트':'작가센터 상품 리스트(.xls/.xlsx/.csv)'}</small></div>
 <div class="notice-set-import-card"><span class="notice-import-step">2</span><div class="notice-set-import-title">내장 상품정보고시 DB</div><div class="notice-db-manager-buttons"><button type="button" class="quick-btn" id="noticeImportDb">⟳ DB 업데이트</button><button type="button" class="quick-btn" id="noticeDbBackupSet">DB 백업 저장</button></div><div class="notice-db-inline-status">${noticeDbStatusHtml()}</div></div></div>
 <p class="notice-set-disclaimer">회사 DB 백업이 프로그램에 내장되어 인터넷 없이 검색할 수 있습니다. 새 백업 파일은 기존 상품을 유지하면서 업데이트합니다. 불확실한 상품명은 자동 확정하지 않습니다.</p>
 <div class="notice-set-two-col"><div class="notice-set-left"><label class="field-label" for="noticeSetFilter">세트 검색 <span class="notice-count">${b.sets.length}개</span></label><input id="noticeSetFilter" class="field" placeholder="세트명 또는 상품코드 검색" value="${esc(b.setFilter||'')}"><div class="notice-set-list" id="noticeSetList"></div></div>
 <div class="notice-set-right"><div class="notice-set-heading"><div><strong>${set?esc(set.name):'세트를 선택해 주세요'}</strong><small>${set?esc(set.code)+' · 구성 과자 '+set.parts.length+'개':'엑셀을 업로드하면 선택 목록이 나타납니다.'}</small></div><span class="notice-match-counter">${stats?`확정 ${stats.matched}/${stats.total}`:'세트 대기'}</span></div>
 <div class="notice-match-list" id="noticeMatchList"></div>
 <div class="notice-set-generate"><label class="notice-partial-check"><input type="checkbox" id="noticeAllowPartial"> 미매칭 제외하고 부분 생성 <small>(기본 해제)</small></label><button type="button" id="noticeGenerateSet" class="btn primary" ${set?'':'disabled'}>✓ 이 세트 상품정보고시 생성하기</button></div></div></div>`;
 fragment.append(work);
 const preview=document.createElement('div');preview.className='notice-render-area';
 if(b.items?.length&&set&&b.generatedSetId===set.id){
  try{const c=await renderNoticeBlock(b,state.width);if(version!==state.renderVersion)return;c.className='notice-canvas';preview.append(c)}
  catch(err){preview.innerHTML=`<p class="notice-error">미리보기 생성 오류: ${esc(err.message)}</p>`}
 }else preview.innerHTML='<div class="notice-empty-preview"><strong>상품정보고시 미리보기</strong><p>선택한 세트의 구성 과자를 회사 DB와 연결한 뒤 [이 세트 상품정보고시 생성하기]를 눌러 주세요.</p></div>';
 fragment.append(preview);
 if(version!==state.renderVersion)return;
 root.replaceChildren(fragment);scroller.scrollTop=oldScroll;
 work.querySelector('#noticeImportSets').onclick=()=>$('fileNoticeSets').click();
 work.querySelector('#noticeImportDb').onclick=()=>$('fileNoticeData').click();work.querySelector('#noticeDbBackupSet').onclick=noticeDownloadDBBackup;
 work.querySelector('#noticeDirectMode').onclick=()=>{b.noticeMode='direct';schedulePreview()};
 const filter=work.querySelector('#noticeSetFilter');
 const list=work.querySelector('#noticeSetList');
 const updateList=()=>{
  const q=noticeSetKey(b.setFilter||'');
  const filtered=b.sets.filter(s=>!q||noticeSetKey(s.name).includes(q)||noticeSetKey(s.code).includes(q));
  list.innerHTML=filtered.map(s=>{const x=noticeSetStats(b,s);return `<button class="notice-set-choice ${s.id===b.activeSetId?'active':''}" data-set-id="${esc(s.id)}"><span><b>${esc(s.name)}</b><small>${esc(s.code||'코드 없음')} · ${x.total}개 구성</small></span><em class="${x.missing?'review':'ready'}">${x.missing?'미확인 '+x.missing:'모두 확인'}</em></button>`}).join('')||'<div class="notice-no-results">검색된 세트가 없습니다.</div>';
  list.querySelectorAll('[data-set-id]').forEach(btn=>btn.onclick=()=>{b.activeSetId=btn.dataset.setId;schedulePreview()});
 };
 filter.oninput=()=>{b.setFilter=filter.value;updateList()};
 updateList();
 const matchList=work.querySelector('#noticeMatchList');
 if(set){
  matchList.innerHTML=set.parts.map((part,i)=>{
   const p=noticeProductForPart(b,part),ok=p&&noticeTrim(p.info);
   const cls=ok?'matched':'unmatched';
   const badge=ok?(part.matchKind==='manual'?'수동 확정':'정확히 일치'):p?'상품정보 없음':'검토 필요';
   return `<div class="notice-match-row ${cls}" data-part="${esc(part.id)}"><div class="notice-match-row-top"><b>${i+1}. ${esc(part.text)}</b><span>${badge}</span></div><div class="notice-linked"><span>연결된 DB:</span><strong>${p?esc(p.name):'아직 선택되지 않음'}</strong>${p?'<button type="button" data-reset-match="'+esc(part.id)+'">변경/해제</button>':''}</div><input class="field notice-match-query" data-match-search="${esc(part.id)}" placeholder="내장 DB의 상품명으로 검색해 연결하기"><div class="notice-set-candidates"></div></div>`
  }).join('');
  matchList.querySelectorAll('[data-part]').forEach(row=>{
   const part=set.parts.find(p=>p.id===row.dataset.part),input=row.querySelector('[data-match-search]');
   input.onfocus=()=>noticeRenderSetCandidates(b,part,row,input.value||part.text);
   input.oninput=()=>noticeRenderSetCandidates(b,part,row,input.value);
   const reset=row.querySelector('[data-reset-match]');if(reset)reset.onclick=()=>{noticeSetManualMatch(b,part,null);schedulePreview()};
   const show=()=>{row.classList.add('is-open');noticeRenderSetCandidates(b,part,row,input.value||part.text)};
   if(!noticeProductForPart(b,part))show();
  });
 }else matchList.innerHTML='<div class="notice-set-placeholder">먼저 구성상품 엑셀을 등록해 주세요.</div>';
 work.querySelector('#noticeGenerateSet').onclick=()=>{
  const allow=work.querySelector('#noticeAllowPartial').checked;
  const check=noticeGenerateSetRows(b,set,allow);
  if(check.missing.length&&!allow)return toast(`미매칭·정보 누락 ${check.missing.length}개: 후보 상품을 확인해 주세요.`,'error');
  if(allow&&check.missing.length&&!confirm(`미확인 ${check.missing.length}개 상품을 빼고 ${check.rows.length}개만 생성합니다. 계속할까요?`))return;
  const res=noticeApplySet(b,set,allow);
  if(!res.ok)return toast(res.reason,'error');
  renderNoticeProps();schedulePreview();
  toast(`${set.name}: ${res.rows.length}개 상품정보고시를 생성했습니다.`,'success');
 };
}
