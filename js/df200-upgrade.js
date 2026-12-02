/* DetailFlow v2.0.1 — template gallery, inline table-photo clipping, starter examples, and shape image fill */
(()=>{
'use strict';
const VERSION='v2.0.1';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const clamp=(n,a,z)=>Math.max(a,Math.min(z,Number(n)||a));

function setVersionUI(){
 document.title=`DetailFlow ${VERSION} | on the palette 상세페이지 매니저`;
 document.querySelector('meta[name="application-name"]')?.setAttribute('content',`DetailFlow ${VERSION}`);
 document.querySelectorAll('.df167-version').forEach(el=>el.textContent=`DetailFlow ${VERSION}`);
}
setVersionUI();

/* -----------------------------
   1) Example template gallery
   ----------------------------- */
const templateDefs=[
 {id:'blank-clean',category:'빈 시작',title:'빈 상세페이지',desc:'아무 블록 없이 깔끔하게 시작합니다. 필요 블록만 직접 추가하세요.',preview:'assets/template-previews/blank-clean.webp'},
 {id:'beauty-minimal',category:'뷰티 · 스킨케어',title:'미니멀 스킨케어',desc:'깔끔한 베이지 톤의 뷰티 상세페이지 시작형.',preview:'assets/template-previews/beauty-minimal.webp'},
 {id:'beauty-editorial',category:'뷰티 · 스킨케어',title:'브랜드 스토리형',desc:'상단 스토리 이미지와 성분/브랜드 해설 블록 중심.',preview:'assets/template-previews/beauty-editorial.webp'},
 {id:'beauty-grid',category:'뷰티 · 스킨케어',title:'스토어 그리드형',desc:'카테고리, 베스트셀러, 리뷰 영역이 포함된 구성.',preview:'assets/template-previews/beauty-grid.webp'},
 {id:'tea-nature',category:'푸드 · 음료',title:'티 · 오가닉 감성',desc:'웜 톤 자연주의 상품 소개와 상품 썸네일 영역.',preview:'assets/template-previews/tea-nature.webp'},
 {id:'food-mobile',category:'푸드 · 음료',title:'모바일 세로 상세',desc:'식품 상세페이지에서 자주 쓰는 긴 세로형 모바일 구성.',preview:'assets/template-previews/food-mobile.webp'},
 {id:'clean-home',category:'생활 · 친환경',title:'클린 홈 케어',desc:'카테고리/베스트셀러/FAQ가 있는 친환경 생활용품형.',preview:'assets/template-previews/clean-home.webp'},
 {id:'soap-natural',category:'생활 · 뷰티',title:'핸드메이드 보태니컬',desc:'원재료 소개와 감성 제품 컷을 함께 쓰는 구성.',preview:'assets/template-previews/soap-natural.webp'},
 {id:'catalog-simple',category:'심플 카탈로그',title:'심플 카탈로그형',desc:'메인 컷 + 제품 카드 + 정보 배너 구성.',preview:'assets/template-previews/catalog-simple.webp'},
 {id:'soft-editorial',category:'심플 카탈로그',title:'오트 컬렉션형',desc:'크림 베이지 계열의 부드러운 편집형 상세페이지.',preview:'assets/template-previews/soft-editorial.webp'}
];
const categoryOrder=['전체','빈 시작','뷰티 · 스킨케어','푸드 · 음료','생활 · 친환경','생활 · 뷰티','심플 카탈로그'];
let modalState={purpose:'sample',category:'전체',selectedId:'beauty-minimal',pending:null,title:'상세페이지 예시 선택',subtitle:'디자이너/셀러가 바로 시작할 수 있도록 예시를 고를 수 있습니다.'};

function ensureTemplateModal(){
 if($('df200TemplateModal'))return $('df200TemplateModal');
 const modal=document.createElement('div');
 modal.id='df200TemplateModal';
 modal.className='df200-template-modal hidden';
 modal.innerHTML=`<div class="df200-template-shell" role="dialog" aria-modal="true" aria-labelledby="df200TemplateTitle">
   <div class="df200-template-head">
    <div>
      <h2 id="df200TemplateTitle">상세페이지 예시 선택</h2>
      <p id="df200TemplateSubtitle">디자이너와 셀러가 바로 골라 시작할 수 있도록 카테고리별 예시를 준비했습니다.</p>
    </div>
    <div class="df200-template-actions">
      <button type="button" id="df200TemplateClose">닫기</button>
    </div>
   </div>
   <div id="df200TemplateFilters" class="df200-template-filters"></div>
   <div id="df200TemplateGrid" class="df200-template-grid"></div>
   <div class="df200-template-foot">
     <div class="df200-picked"><strong id="df200PickedTitle">선택 없음</strong><div class="df200-subnote" id="df200PickedDesc">카드를 클릭하면 예시 정보가 표시됩니다.</div></div>
     <div class="df200-template-actions">
       <button type="button" class="btn muted" id="df200TemplateBlank">빈 상세페이지로 시작</button>
       <button type="button" class="btn primary" id="df200TemplateApply">이 예시로 시작</button>
     </div>
   </div>
 </div>`;
 document.body.append(modal);
 modal.addEventListener('click',e=>{if(e.target===modal)closeTemplateModal();});
 $('df200TemplateClose').onclick=closeTemplateModal;
 $('df200TemplateBlank').onclick=()=>applyTemplateChoice('blank-clean');
 $('df200TemplateApply').onclick=()=>applyTemplateChoice(modalState.selectedId);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('df200TemplateModal')?.classList.contains('hidden'))closeTemplateModal();});
 return modal;
}
function openTemplateModal(opts={}){
 ensureTemplateModal();
 modalState={...modalState,...opts,selectedId:opts.selectedId||modalState.selectedId||templateDefs[0].id,category:opts.category||'전체'};
 $('df200TemplateTitle').textContent=opts.title||'상세페이지 예시 선택';
 $('df200TemplateSubtitle').textContent=opts.subtitle||'카테고리와 미리보기를 보고 시작할 수 있습니다.';
 $('df200TemplateModal').classList.remove('hidden');
 renderTemplateGallery();
}
window.DF200OpenTemplateModal=openTemplateModal;
function closeTemplateModal(){ $('df200TemplateModal')?.classList.add('hidden'); modalState.pending=null; }
function renderTemplateGallery(){
 const filters=$('df200TemplateFilters'),grid=$('df200TemplateGrid');
 if(!filters||!grid)return;
 filters.innerHTML=categoryOrder.map(cat=>`<button type="button" class="df200-filter-chip ${modalState.category===cat?'active':''}" data-df200-cat="${esc(cat)}">${esc(cat)}</button>`).join('');
 filters.querySelectorAll('[data-df200-cat]').forEach(btn=>btn.onclick=()=>{modalState.category=btn.dataset.df200Cat;renderTemplateGallery();});
 const items=templateDefs.filter(t=>modalState.category==='전체'||t.category===modalState.category);
 grid.innerHTML=items.map(t=>`<article class="df200-template-card ${t.id===modalState.selectedId?'active':''}" data-df200-template="${esc(t.id)}">
   <img src="${esc(t.preview)}" alt="${esc(t.title)} 미리보기">
   <div class="df200-template-meta"><small>${esc(t.category)}</small><strong>${esc(t.title)}</strong><p>${esc(t.desc)}</p><button type="button" class="df201-template-preview-btn" data-df201-show-preview="${esc(t.id)}">전체 미리보기</button></div>
 </article>`).join('');
 grid.querySelectorAll('[data-df201-show-preview]').forEach(btn=>btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const t=templateDefs.find(x=>x.id===btn.dataset.df201ShowPreview);if(t)window.DF201OpenTemplatePreview?.(t)}));
 grid.querySelectorAll('[data-df200-template]').forEach(card=>{
   card.onclick=()=>{modalState.selectedId=card.dataset.df200Template;renderTemplateSelection();grid.querySelectorAll('.df200-template-card').forEach(x=>x.classList.toggle('active',x===card));};
   card.ondblclick=()=>applyTemplateChoice(card.dataset.df200Template);
 });
 renderTemplateSelection();
}
function renderTemplateSelection(){
 const item=templateDefs.find(t=>t.id===modalState.selectedId) || templateDefs[0];
 $('df200PickedTitle').textContent=item.title;
 $('df200PickedDesc').textContent=item.desc;
 $('df200TemplateApply').textContent=item.id==='blank-clean'?'선택한 상태로 시작':'이 예시로 시작';
}
function makeImageBlock(name,src,frameHeight=0){
 return {id:uid(),type:'image',name,filename:(src.split('/').pop()||name),src,frameWidth:860,frameHeight,photoOpacity:100,hidden:false};
}
function makeText(name,content,opts={}){
 const block=textNew();
 block.name=name;block.content=content;block.directAutoFit=true;block.directTight=opts.tight!==false;
 block.directBox={x:0,y:0,w:860,h:opts.h||58};block.canvasHeight=opts.h||58;block.fontSize=opts.fontSize||28;block.padding=opts.padding||0;block.align=opts.align||'center';block.textColor=opts.textColor||'#283c4e';block.fontFamily=opts.fontFamily||'default';block.boxBackground=opts.boxBackground||null;block.borderWidth=opts.borderWidth||0;block.borderColor=opts.borderColor||'#1d65b5';return block;
}
function makeSimpleTable(title){
 const b=tableNew();
 b.name=title;b.columns=['옵션','가로(cm)','세로(cm)','높이(cm)'];b.rows=[['S','28','18','12'],['M','36','24','16'],['L','42','30','18']];b.style='minimal';b.fontSize=22;b.pad=14;b.tableWidth=0;b.columnWidths=[170,130,130,130];b.footnote='실제 상품 규격에 맞게 직접 수정해 주세요.';return b;
}
function makeGallery(title,itemNames=[],srcs=[]){
 const g=galleryNew();
 g.name=title;g.columnsCount=Math.max(3,Math.min(4,itemNames.length||4));g.fontSize=22;g.photoAspectW=1;g.photoAspectH=1;
 g.items=(itemNames.length?itemNames:['옵션 1','옵션 2','옵션 3','옵션 4']).map((name,i)=>({
   id:uid(),name,detail:'상세 설명 입력',values:{color:name,product:'',size:'상세 설명 입력',detail:''},src:srcs[i]||'',photoPosition:'center',badgeText:'',badgeVisible:false,badgeBg:'#222222',badgeColor:'#ffffff'
 }));
 return g;
}
function blocksForTemplate(id){
 if(typeof window.df201BuildTemplate==='function')return window.df201BuildTemplate(id);
 switch(id){
  case 'beauty-minimal': return [
    makeImageBlock('01 · 메인 비주얼','assets/templates/beauty_velora.webp'),
    makeText('핵심 카피','BEAUTY INSPIRED BY NATURE · 에디토리얼형 헤드라인과 짧은 카피를 넣어 보세요.',{fontSize:31,h:80,textColor:'#372f2a'}),
    makeImageBlock('02 · 성분/디테일 소개','assets/templates/alffie_blue.webp'),
    makeGallery('주요 제품', ['클렌저','세럼','데이 크림','선크림'], ['assets/templates/oat_collection.webp','assets/templates/skincare_beige.webp','assets/templates/beauty_velora.webp','assets/templates/lumera_store.webp']),
    makeSimpleTable('제품 정보')
  ];
  case 'beauty-editorial': return [
    makeImageBlock('01 · 브랜드 스토리','assets/templates/skin_story.webp'),
    makeText('브랜드 소개','브랜드가 추구하는 가치, 핵심 원료, 피부 고민 해결 포인트를 짧게 정리해 주세요.',{fontSize:28,h:86,textColor:'#53565d'}),
    makeImageBlock('02 · 성분/제형 소개','assets/templates/oat_collection.webp'),
    makeSimpleTable('주요 성분 / 사용 정보')
  ];
  case 'beauty-grid': return [
    makeImageBlock('01 · 스토어 메인','assets/templates/lumera_store.webp'),
    makeText('구매 포인트','카테고리 / 베스트셀러 / 원료 소개 / 리뷰를 한 번에 정리하는 구조입니다.',{fontSize:28,h:74,textColor:'#2c3f2b'}),
    makeGallery('카테고리 바로가기',['클렌저','보습','세럼','선케어'], ['assets/templates/lumera_store.webp','assets/templates/beauty_velora.webp','assets/templates/skincare_beige.webp','assets/templates/oat_collection.webp']),
    makeSimpleTable('옵션 / 용량 표')
  ];
  case 'tea-nature': return [
    makeImageBlock('01 · 티 메인','assets/templates/tea_grove.webp'),
    makeText('티 소개','원산지, 향, 추천 타이밍, 맛의 특징을 중심으로 감성 있게 소개할 수 있습니다.',{fontSize:28,h:82,textColor:'#32412f'}),
    makeGallery('대표 블렌드',['Jasmine Cloud','Orange Noir','Hibiscus Meadow'], ['assets/templates/tea_grove.webp','assets/templates/tea_grove.webp','assets/templates/tea_grove.webp']),
    makeSimpleTable('블렌드 정보')
  ];
  case 'food-mobile': return [
    makeImageBlock('01 · 모바일 상세 예시','assets/templates/food_mobile.webp'),
    makeText('모바일형 진행 가이드','세로형 식품 상세페이지용 예시입니다. 상단 체크 포인트 → 조리/섭취 컷 → Q&A 흐름으로 구성하면 좋습니다.',{fontSize:27,h:86,textColor:'#7a3a26'}),
    makeSimpleTable('원재료 / 규격 표')
  ];
  case 'clean-home': return [
    makeImageBlock('01 · 생활용품 메인','assets/templates/puremoss.webp'),
    makeText('주요 포인트','카테고리 / 대표 상품 / 친환경 포인트 / FAQ / 리뷰 흐름을 빠르게 시작할 수 있습니다.',{fontSize:27,h:82,textColor:'#25513a'}),
    makeGallery('대표 제품',['세제','멀티클리너','주방세제','핸드워시'], ['assets/templates/puremoss.webp','assets/templates/puremoss.webp','assets/templates/puremoss.webp','assets/templates/puremoss.webp']),
    makeSimpleTable('용량 / 향 / 규격')
  ];
  case 'soap-natural': return [
    makeImageBlock('01 · 내추럴 보태니컬','assets/templates/lumiere_botanicals.webp'),
    makeText('원재료 섹션 안내','라벤더, 오트, 허니, 올리브처럼 핵심 원재료를 블록형으로 설명하기 좋습니다.',{fontSize:28,h:80,textColor:'#423223'}),
    makeGallery('대표 원재료',['Lavender','Oat Extract','Raw Honey','Olive Oil'], ['assets/templates/lumiere_botanicals.webp','assets/templates/lumiere_botanicals.webp','assets/templates/lumiere_botanicals.webp','assets/templates/lumiere_botanicals.webp']),
    makeSimpleTable('제품 옵션 / 무게')
  ];
  case 'catalog-simple': return [
    makeImageBlock('01 · 카탈로그 메인','assets/templates/essence.webp'),
    makeText('카탈로그형 설명','상품 카드, 짧은 설명, 프로모션 배너, 분할 배치를 빠르게 시작하는 용도입니다.',{fontSize:27,h:78,textColor:'#3e3b3b'}),
    makeGallery('베스트셀러',['오일','미스트','스크럽','바디워시'], ['assets/templates/essence.webp','assets/templates/essence.webp','assets/templates/essence.webp','assets/templates/essence.webp']),
    makeSimpleTable('상품 규격')
  ];
  case 'soft-editorial': return [
    makeImageBlock('01 · 오트 컬렉션형','assets/templates/oat_collection.webp'),
    makeText('에디토리얼 섹션','고급스럽고 여백이 넉넉한 구성입니다. 핵심 카피와 썸네일 컬렉션 배치에 적합합니다.',{fontSize:28,h:84,textColor:'#5f554c'}),
    makeImageBlock('02 · 추가 비주얼','assets/templates/skincare_beige.webp'),
    makeSimpleTable('옵션 안내')
  ];
  case 'blank-clean':
  default: return [];
 }
}
function tabTitleForTemplate(id,sourceTitle){
 const def=templateDefs.find(t=>t.id===id);return (sourceTitle||def?.title||'새 상세페이지').slice(0,24);
}
function createDetailTabWithTemplate(templateId,titleInput){
 df1614EnsureProject?.();
 syncCurrentTab?.();
 const blocks=blocksForTemplate(templateId);
 const title=tabTitleForTemplate(templateId,titleInput);
 const t={id:uid(),title,type:'detail',blocks,selected:blocks[0]?.id||null};
 state.tabs.push(t);
 closeTabChooser?.();toggleWelcomeChooser?.(false);activateTab?.(t.id);
 if($('productCode')&&!$('productCode').value)$('productCode').value='SAMPLE';
 if($('productName')&&!$('productName').value)$('productName').value=title;
 setName?.();
 if(blocks.length)toast(`“${title}” 탭을 ${templateDefs.find(v=>v.id===templateId)?.title||'선택한 예시'} 템플릿으로 만들었습니다.`,'success');
 else toast(`“${title}” 빈 상세페이지 탭을 만들었습니다.`,'success');
 render?.();
}
function replaceCurrentWithTemplate(templateId){
 const blocks=blocksForTemplate(templateId);
 if(!state.tabs.length){const t={id:uid(),title:tabTitleForTemplate(templateId,''),type:'detail',blocks:[],selected:null};state.tabs.push(t);state.activeTabId=t.id;state.blocks=t.blocks;}
 const target=currentTab?.()||state.tabs.find(t=>t.id===state.activeTabId)||state.tabs[0];
 if(!target)return;
 target.type='detail';
 target.title=tabTitleForTemplate(templateId,target.title);
 target.blocks=blocks;
 target.selected=blocks[0]?.id||null;
 state.activeTabId=target.id;state.blocks=target.blocks;state.selected=target.selected;state.deletedHistory=[];
 if($('productName'))$('productName').value=target.title;
 render?.();
 toast(`현재 탭을 ${templateDefs.find(v=>v.id===templateId)?.title||'선택한 예시'} 구성으로 불러왔습니다.`,'success');
}
function applyTemplateChoice(templateId){
 const mode=modalState.purpose;
 const pending=modalState.pending;
 const titleInput=modalState.titleInput;
 closeTemplateModal();
 if(typeof pending==='function')pending(templateId);
 else if(mode==='replace')replaceCurrentWithTemplate(templateId);
 else createDetailTabWithTemplate(templateId, titleInput||'새 상세페이지');
}
const originalExampleLoad=window.exampleLoad;
 window.exampleLoad=function(){
   const hasWork=state.blocks?.length||state.tabs?.length;
   if(hasWork&&!confirm('현재 작업을 유지한 채 다른 예시를 보려면 취소 후 새 작업 탭을 만드세요.\n현재 탭을 예시로 교체할까요?'))return;
   openTemplateModal({purpose:'replace',title:'예시 불러오기',subtitle:'셀러/디자이너가 바로 시작할 수 있는 상세페이지 예시입니다. 미리보기 카드를 골라 현재 탭에 적용하세요.',selectedId:'beauty-minimal'});
 };
 if($('btnSample'))$('btnSample').onclick=window.exampleLoad;
 
 const oldConfirm=window.confirmCreateTab;
 window.confirmCreateTab=function(){
   const isWelcome=!$('welcomeChooser')?.classList.contains('hidden');
   const selectedButton=[...document.querySelectorAll(isWelcome?'[data-welcome-type]':'[data-tab-type]')].find(btn=>btn.classList.contains('selected'));
   const type=selectedButton?.dataset.welcomeType||selectedButton?.dataset.tabType||'detail';
   if(type!=='detail')return oldConfirm?.();
   const titleInput=(isWelcome?$('welcomeTabTitle'):$('newTabTitle'))?.value?.trim()||'새 상세페이지';
   openTemplateModal({purpose:'create-detail',title:'새 상세페이지 시작하기',subtitle:'처음부터 비지 않고, 예시 카테고리를 먼저 고른 뒤 바로 편집을 시작할 수 있습니다.',selectedId:'beauty-minimal',titleInput,pending:(templateId)=>createDetailTabWithTemplate(templateId,titleInput)});
 };
 if($('welcomeConfirm'))$('welcomeConfirm').onclick=window.confirmCreateTab;
 if($('confirmCreateTab'))$('confirmCreateTab').onclick=window.confirmCreateTab;
 
 /* -----------------------------------------
    2) Table merge placement / inline crop UI
    ----------------------------------------- */
 const originalCellFrame=window.df1614CellPhotoFrame;
 if(typeof originalCellFrame==='function'){
   window.df1614CellPhotoFrame=function(img,cell,pad){
     const frame=originalCellFrame(img,cell,pad);
     if(img&&cell&&cell.hasCaption===false&&!img.manualHeight){
       const inset=frame.inset??Math.min(24,Math.max(8,pad*.9));
       const top=inset+Math.max(0,Math.min(200,Number(img.topGap)||0));
       frame.y=cell.y+top;
       frame.h=Math.max(44,cell.h-top-inset);
     }
     return frame;
   };
 }
 const inlineState={blockId:null,row:null,col:null,mode:'photo'};
 function activeInlineBlock(){
   if(!inlineState.blockId)return null;
   return state.tabs.flatMap(t=>t.blocks).find(b=>b.id===inlineState.blockId&&b.type==='table')||null;
 }
 function inlinePhoto(block,r,c){
   return block?.cellImages?.[`r:${r}:${c}`]||null;
 }
 function clearInlineCrop(silent=false){
   const overlay=document.querySelector('.df200-inline-crop');
   overlay?.remove();
   inlineState.blockId=null;inlineState.row=null;inlineState.col=null;inlineState.mode='photo';
   if(!silent)schedulePreview?.();
   mountInlinePanel();
 }
 function mountInlinePanel(){
   const props=$('propertyPanel');if(!props)return;
   let panel=$('df200InlineCropPanel');
   const anchor=$('df1613CellPhotoPanel')||props.querySelector('#tableEditArea');
   if(!panel){
     panel=document.createElement('section');panel.id='df200InlineCropPanel';panel.className='df200-inline-panel df200-prop-anchor';
     if(anchor)anchor.after(panel);else props.append(panel);
   }
   const block=activeInlineBlock();
   const photo=block&&inlinePhoto(block,inlineState.row,inlineState.col);
   if(!block||!photo){
     panel.innerHTML=`<h4>표 사진 빠른 편집</h4><p>표에 들어간 사진을 <span class="df200-inline-badge">클릭 → 선택 / 더블클릭 → 클리핑 마스크 편집</span> 하면, 여기에서 바로 사진 위치·확대·사진 박스 크기를 조절할 수 있습니다.</p><div class="df200-quick-steps"><strong>빠른 진행 순서</strong><ol><li>셀 선택 후 사진 넣기</li><li>필요하면 셀 병합</li><li>미리보기 사진 더블클릭</li><li>사진 이동 / 사진 박스 크기 조절</li></ol></div>`;
     return;
   }
   panel.innerHTML=`<h4>표 사진 클리핑 마스크 편집</h4>
    <p><span class="df200-inline-badge">${inlineState.row+1}행 ${inlineState.col+1}열</span> 미리보기에서 더블클릭한 사진을 팝업 없이 바로 편집합니다.</p>
    <div class="df200-inline-row">
      <button type="button" id="df200CropModePhoto" class="${inlineState.mode==='photo'?'active':''}">사진 이동 · 확대</button>
      <button type="button" id="df200CropModeFrame" class="${inlineState.mode==='frame'?'frame-mode':''}">사진 박스 크기 · 위치</button>
      <button type="button" id="df200CropDone" class="primary">편집 완료</button>
      <button type="button" id="df200CropReset" class="secondary">위치 초기화</button>
      <button type="button" id="df200CropRemove" class="danger">사진 삭제</button>
    </div>
    <div class="df200-inline-grid">
      <label>표시 방식<select id="df200CropFit"><option value="contain" ${photo.fit!=='cover'?'selected':''}>비율 유지 · 전체 표시</option><option value="cover" ${photo.fit==='cover'?'selected':''}>셀 채우기 · 일부 잘림</option></select></label>
      <label>사진 확대율 (%)<input id="df200CropZoom" type="number" min="20" max="400" step="1" value="${clamp(photo.zoom||100,20,400)}"></label>
      <label>사진 가로 이동 (%)<input id="df200CropPanX" type="number" min="-100" max="100" step="1" value="${clamp(photo.panXPct||0,-100,100)}"></label>
      <label>사진 세로 이동 (%)<input id="df200CropPanY" type="number" min="-100" max="100" step="1" value="${clamp(photo.panYPct||0,-100,100)}"></label>
      <label>사진 박스 가로 비율 (%)<input id="df200CropWidth" type="number" min="20" max="100" step="1" value="${clamp(photo.widthPct||60,20,100)}"></label>
      <label>사진 박스 높이 (px)<input id="df200CropHeight" type="number" min="44" max="600" step="1" value="${clamp(photo.height||100,44,600)}"></label>
      <label>사진 박스 가로 위치 (%)<input id="df200CropOffset" type="number" min="0" max="80" step="1" value="${clamp(photo.offsetXPct||20,0,80)}"></label>
      <label>사진 박스 위 여백 (px)<input id="df200CropTop" type="number" min="0" max="300" step="1" value="${clamp(photo.topGap||12,0,300)}"></label>
    </div>`;
   $('df200CropModePhoto').onclick=()=>{inlineState.mode='photo';mountInlinePanel();paintInlineCrop();};
   $('df200CropModeFrame').onclick=()=>{inlineState.mode='frame';mountInlinePanel();paintInlineCrop();};
   $('df200CropDone').onclick=()=>clearInlineCrop(false);
   $('df200CropReset').onclick=()=>{photo.zoom=100;photo.panXPct=0;photo.panYPct=0;photo.offsetXPct=20;photo.widthPct=60;photo.topGap=12;photo.height=100;photo.manualHeight=false;mountInlinePanel();paintInlineCrop();};
   $('df200CropRemove').onclick=()=>{delete block.cellImages[`r:${inlineState.row}:${inlineState.col}`];clearInlineCrop(false);renderProps?.();};
   const binds=[['df200CropFit','fit',v=>v],['df200CropZoom','zoom',v=>clamp(v,20,400)],['df200CropPanX','panXPct',v=>clamp(v,-100,100)],['df200CropPanY','panYPct',v=>clamp(v,-100,100)],['df200CropWidth','widthPct',v=>clamp(v,20,100)],['df200CropHeight','height',v=>clamp(v,44,600)],['df200CropOffset','offsetXPct',v=>clamp(v,0,80)],['df200CropTop','topGap',v=>clamp(v,0,300)]];
   binds.forEach(([id,key,map])=>{
     const el=$(id);if(!el)return;
     el.addEventListener('input',e=>{photo[key]=map(e.target.value);if(key==='height')photo.manualHeight=true;paintInlineCrop();});
     el.addEventListener('change',e=>{photo[key]=map(e.target.value);if(key==='height')photo.manualHeight=true;paintInlineCrop();});
   });
 }
 function ensureInlineOverlay(wrapper,stage){
   let overlay=wrapper.querySelector('.df200-inline-crop');
   if(!overlay){ overlay=document.createElement('div');overlay.className='df200-inline-crop is-active'; stage.append(overlay); }
   return overlay;
 }
 async function paintInlineCrop(){
   const block=activeInlineBlock();
   if(!block)return mountInlinePanel();
   const wrapper=document.querySelector(`.preview-unit[data-block-id="${block.id}"]`);const stage=wrapper?.querySelector('.df-table-stage');const canvas=stage?.querySelector('canvas');
   const photo=inlinePhoto(block,inlineState.row,inlineState.col);
   if(!wrapper||!stage||!canvas||!photo){clearInlineCrop(true);return;}
   const geo=window.df1613TableGeometry?.(block,canvas.width);const cell=geo?.cells?.find(c=>!c.head&&c.r===inlineState.row&&c.c===inlineState.col);
   if(!cell){clearInlineCrop(true);return;}
   const overlay=ensureInlineOverlay(wrapper,stage);
   const frame=window.df1614CellPhotoFrame(photo,cell,geo.pad);
   const img=await loadImage(photo.src).catch(()=>null);
   const placed=img?window.df1614CellPhotoPlacement(img,photo,frame):null;
   const toolTop=Math.max(0,frame.y-46),toolLeft=Math.max(0,Math.min(canvas.width-310,frame.x));
   overlay.innerHTML=`<div class="df200-inline-toolbar" style="left:${toolLeft}px;top:${toolTop}px">
      <button type="button" class="${inlineState.mode==='photo'?'active':''}" data-df200-mode="photo">사진 이동</button>
      <button type="button" class="${inlineState.mode==='frame'?'frame-active':''}" data-df200-mode="frame">사진 박스</button>
      <button type="button" data-df200-action="done">완료</button>
    </div>
    <div class="df200-inline-mask-frame ${inlineState.mode==='frame'?'df200-mode-frame':''}" style="left:${frame.x}px;top:${frame.y}px;width:${frame.w}px;height:${frame.h}px">
      ${img?`<img class="df200-inline-image" alt="셀 사진 편집" src="${esc(photo.src)}" style="left:${placed.x-frame.x}px;top:${placed.y-frame.y}px;width:${placed.w}px;height:${placed.h}px;transform:rotate(${Number(photo.rotation)||0}deg)">`:''}
      <div class="df200-inline-handle" data-df200-resize="1" title="드래그하여 ${inlineState.mode==='photo'?'사진 확대':'사진 박스 크기'} 조절"></div>
    </div>`;
   overlay.querySelectorAll('[data-df200-mode]').forEach(btn=>btn.onclick=()=>{inlineState.mode=btn.dataset.df200Mode;mountInlinePanel();paintInlineCrop();});
   overlay.querySelector('[data-df200-action="done"]').onclick=()=>clearInlineCrop(false);
   const frameEl=overlay.querySelector('.df200-inline-mask-frame');
   const handle=overlay.querySelector('[data-df200-resize]');
   const startDrag=(mode,startEv)=>{
     startEv.preventDefault();startEv.stopPropagation();
     const sx=startEv.clientX,sy=startEv.clientY;
     const base={zoom:clamp(photo.zoom||100,20,400),panX:clamp(photo.panXPct||0,-100,100),panY:clamp(photo.panYPct||0,-100,100),width:clamp(photo.widthPct||60,20,100),height:clamp(photo.height||100,44,600),offset:clamp(photo.offsetXPct||20,0,80),top:clamp(photo.topGap||12,0,300)};
     const move=ev=>{
       const dx=ev.clientX-sx,dy=ev.clientY-sy;
       if(mode==='resize-photo'){photo.zoom=clamp(base.zoom+dx*.55,20,400);}
       else if(mode==='move-photo'){photo.panXPct=clamp(base.panX+dx*.3,-100,100);photo.panYPct=clamp(base.panY+dy*.3,-100,100);}
       else if(mode==='move-frame'){photo.offsetXPct=clamp(base.offset+dx*.15,0,80);photo.topGap=clamp(base.top+dy,0,300);}
       else if(mode==='resize-frame'){photo.widthPct=clamp(base.width+dx*.12,20,100);photo.height=clamp(base.height+dy,44,600);photo.manualHeight=true;}
       mountInlinePanel();paintInlineCrop();
     };
     const done=()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',done);schedulePreview?.();};
     window.addEventListener('pointermove',move);window.addEventListener('pointerup',done,{once:true});
   };
   frameEl.onpointerdown=e=>startDrag(inlineState.mode==='photo'?'move-photo':'move-frame',e);
   handle.onpointerdown=e=>startDrag(inlineState.mode==='photo'?'resize-photo':'resize-frame',e);
   mountInlinePanel();
 }
 window.df1614OpenTablePhotoCrop=function(b,r,c){
   inlineState.blockId=b.id;inlineState.row=r;inlineState.col=c;inlineState.mode='photo';
   window.df1613SelectTablePhoto?.(b,r,c);
   paintInlineCrop();
   toast?.('팝업 없이 미리보기에서 바로 편집합니다. 드래그하여 사진 위치 또는 사진 박스 크기를 조절해 보세요.','info');
 };
 const prevRenderPreview=window.renderPreview;
 if(typeof prevRenderPreview==='function'){
   window.renderPreview=async function(...args){
     const res=await prevRenderPreview.apply(this,args);
     if(inlineState.blockId)requestAnimationFrame(()=>paintInlineCrop());
     // Move merge UI just below the cell-photo panel for faster workflow.
     const bar=document.querySelector('.df90-merge-bar');const photoPanel=$('df1613CellPhotoPanel');const editArea=$('tableEditArea');
     if(bar&&photoPanel&&bar.previousElementSibling!==photoPanel)photoPanel.after(bar); else if(bar&&editArea&&!photoPanel&&bar.previousElementSibling!==editArea)editArea.before(bar);
     return res;
   };
 }
 const prevRenderProps=window.renderProps;
 if(typeof prevRenderProps==='function'){
   window.renderProps=function(...args){
     const res=prevRenderProps.apply(this,args);
     const bar=document.querySelector('.df90-merge-bar');const photoPanel=$('df1613CellPhotoPanel');const editArea=$('tableEditArea');
     if(bar&&photoPanel&&bar.previousElementSibling!==photoPanel)photoPanel.after(bar); else if(bar&&editArea&&!photoPanel&&bar.previousElementSibling!==editArea)editArea.before(bar);
     const cellHeight=$('df1613CellHeight');
     if(cellHeight&&!cellHeight.dataset.df200Bound){
       cellHeight.dataset.df200Bound='1';
       cellHeight.addEventListener('change',()=>{
         const table=state.blocks?.find(v=>v.id===state.selected&&v.type==='table');
         const r=Number(state.tableUI?.selectedRow)||0,c=Number(state.tableUI?.selectedCol)||0;
         const photo=table?.cellImages?.[`r:${r}:${c}`];if(photo)photo.manualHeight=true;
       });
     }
     mountInlinePanel();
     mountShapeFillPanel();
     return res;
   };
 }
 document.addEventListener('dblclick',e=>{ if(!e.target.closest('.preview-unit')) clearInlineCrop(true); });
 
 /* ---------------------------------------
    3) Shape block image fill (basic v2.0)
    --------------------------------------- */
 const shapePicker=document.createElement('input');shapePicker.type='file';shapePicker.accept='image/png,image/jpeg,image/webp,image/gif';shapePicker.style.display='none';document.body.append(shapePicker);
 let shapeTargetId=null;
 shapePicker.onchange=async()=>{
   const file=shapePicker.files?.[0];shapePicker.value='';
   if(!file||!shapeTargetId)return;
   const b=state.tabs.flatMap(t=>t.blocks).find(v=>v.id===shapeTargetId&&v.type==='shape');shapeTargetId=null;
   if(!b)return;
   try{b.imageSrc=await fileToDataURL(file);b.imageFit=b.imageFit||'cover';b.imageZoom=100;b.imagePanX=0;b.imagePanY=0;render?.();toast?.('도형 안에 사진을 넣었습니다.','success');}
   catch(err){toast?.('도형 사진을 불러오지 못했습니다: '+err.message,'error');}
 };
 function mountShapeFillPanel(){
   const b=activeBlock?.();
   const props=$('propertyPanel');if(!props)return;
   $('df200ShapeFillPanel')?.remove();
   if(!b||b.type!=='shape')return;
   const host=document.createElement('section');host.id='df200ShapeFillPanel';host.className='df200-shape-fill-panel';
   host.innerHTML=`<h4>도형 안 사진 넣기</h4>
   <p>도형을 컬러만 쓰지 않고 사진 마스크처럼 사용할 수 있습니다. 직사각형/둥근 사각형/원형/삼각형 도형에서 활용해 보세요.</p>
   <div class="df200-inline-row"><button type="button" id="df200ShapeUpload">사진 넣기 / 교체</button><button type="button" id="df200ShapeClear" ${b.imageSrc?'':'disabled'}>사진 제거</button></div>
   <div class="df200-inline-grid">
      <label>사진 채우기<select id="df200ShapeFit"><option value="cover" ${b.imageFit!=='contain'?'selected':''}>도형 채우기</option><option value="contain" ${b.imageFit==='contain'?'selected':''}>전체 보이기</option></select></label>
      <label>사진 확대율 (%)<input id="df200ShapeZoom" type="number" min="20" max="400" step="1" value="${clamp(b.imageZoom||100,20,400)}" ${b.imageSrc?'':'disabled'}></label>
      <label>좌우 이동 (%)<input id="df200ShapePanX" type="number" min="-100" max="100" step="1" value="${clamp(b.imagePanX||0,-100,100)}" ${b.imageSrc?'':'disabled'}></label>
      <label>상하 이동 (%)<input id="df200ShapePanY" type="number" min="-100" max="100" step="1" value="${clamp(b.imagePanY||0,-100,100)}" ${b.imageSrc?'':'disabled'}></label>
   </div>`;
   const ref=props.querySelector('#shapeContent')?.closest('.prop-group')||props.firstElementChild;
   if(ref)ref.after(host);else props.append(host);
   $('df200ShapeUpload').onclick=()=>{shapeTargetId=b.id;shapePicker.click();};
   $('df200ShapeClear').onclick=()=>{delete b.imageSrc;b.imageZoom=100;b.imagePanX=0;b.imagePanY=0;render?.();};
   [['df200ShapeFit','imageFit'],['df200ShapeZoom','imageZoom'],['df200ShapePanX','imagePanX'],['df200ShapePanY','imagePanY']].forEach(([id,key])=>{
     const el=$(id);if(!el)return;el.addEventListener(id==='df200ShapeFit'?'change':'input',e=>{b[key]=id==='df200ShapeFit'?e.target.value:clamp(e.target.value,id==='df200ShapeZoom'?20:-100,id==='df200ShapeZoom'?400:100);schedulePreview?.();});
   });
 }
 const prevRenderBlock=window.renderBlock;
 if(typeof prevRenderBlock==='function'){
   window.renderBlock=async function(b,width){
     if(b?.type==='shape'&&b.imageSrc){
       const W=Math.floor(width);const H=Math.max(50,Math.min(1500,Number(b.height)||340));const c=makeCanvas(W,H),ctx=c.getContext('2d');
       ctx.fillStyle=b.blockFillColor||'#ffffff';ctx.fillRect(0,0,W,H);
       const margin=Math.max(0,Math.min(W/2-5,Number(b.margin)||0)),sw=Math.max(0,Number(b.strokeWidth)||0),x=margin+sw/2,y=sw/2+14,w=W-2*x,h=H-2*y;
       const path=()=>{
         ctx.beginPath();
         if(b.shape==='ellipse')ctx.ellipse(W/2,H/2,Math.max(2,w/2),Math.max(2,h/2),0,0,Math.PI*2);
         else if(b.shape==='triangle'){ctx.moveTo(W/2,y);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+h);ctx.closePath();}
         else if(b.shape==='line'){ctx.moveTo(x,H/2);ctx.lineTo(x+w,H/2);}
         else if(b.shape==='round'&&ctx.roundRect)ctx.roundRect(x,y,w,h,Math.min(30,w/3,h/3));
         else ctx.rect(x,y,w,h);
       };
       ctx.fillStyle=b.fill||'#dceeff';ctx.strokeStyle=b.stroke||'#267ac5';ctx.lineWidth=sw;path();if(b.shape!=='line')ctx.fill();
       const img=await loadImage(b.imageSrc).catch(()=>null);
       if(img&&b.shape!=='line'){
         let dw=w,dh=h,dx=x,dy=y;
         const ratio=img.naturalWidth/img.naturalHeight,frameRatio=w/h;
         if((b.imageFit||'cover')==='contain'){
           if(ratio>frameRatio){dw=w;dh=dw/ratio;} else {dh=h;dw=dh*ratio;}
         }else{
           if(ratio>frameRatio){dh=h;dw=dh*ratio;} else {dw=w;dh=dw/ratio;}
         }
         dx=x+(w-dw)/2 + (Number(b.imagePanX)||0)/100*Math.abs(dw-w)*.8;
         dy=y+(h-dh)/2 + (Number(b.imagePanY)||0)/100*Math.abs(dh-h)*.8;
         const zoom=Math.max(.2,(Number(b.imageZoom)||100)/100);dw*=zoom;dh*=zoom;dx=x+(w-dw)/2 + (Number(b.imagePanX)||0)/100*Math.abs(dw-w)*.8;dy=y+(h-dh)/2 + (Number(b.imagePanY)||0)/100*Math.abs(dh-h)*.8;
         ctx.save();path();ctx.clip();ctx.drawImage(img,dx,dy,dw,dh);ctx.restore();
       }
       if(sw){path();ctx.stroke();}
       if(b.content){ctx.fillStyle=b.textColor||'#1c344e';ctx.font=`600 ${Math.max(10,Number(b.fontSize)||30)}px ${resolveFont(b.fontFamily)}`;ctx.textBaseline='middle';ctx.textAlign='center';drawCanvasText(ctx,b.content,W/2,H/2,!!b.underline);}
       return c;
     }
     return prevRenderBlock.apply(this,arguments);
   };
 }
 
 // Fresh helper label for sample button.
 if($('btnSample'))$('btnSample').textContent='예시 갤러리';
})();
