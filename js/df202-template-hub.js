/* DetailFlow v2.1.0 — 템플릿 찾기 허브: 카테고리 검색, 인기 템플릿, 전체 미리보기, 이 템플릿으로 만들기.
   첫 화면(작업 탭이 없을 때)에는 페이지 안에, 상단 [템플릿 찾기] 버튼에서는 전체 화면 창으로 열립니다. */
(()=>{
'use strict';
const VERSION='v2.3.0';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').toLowerCase().normalize('NFKC').replace(/[\s·\-_/()]/g,'');
const BOX=window.DF202BoxTemplates||{defs:[],build:()=>[]};

/* ---------- 템플릿 목록 (상자 카테고리 + 기존 일반 상품 예시) ---------- */
const general=[
 ['beauty-minimal','미니멀 스킨케어','깔끔한 베이지 톤의 뷰티 상세페이지.',['뷰티','스킨케어']],
 ['beauty-editorial','브랜드 스토리형','스토리 이미지와 브랜드 해설 중심.',['뷰티','브랜드']],
 ['tea-nature','티 · 오가닉 감성','웜 톤 자연주의 상품 소개.',['식품','차','오가닉']],
 ['food-mobile','모바일 세로 상세','식품 상세에 자주 쓰는 세로형 구성.',['식품','모바일']],
 ['clean-home','클린 홈 케어','친환경 생활용품형 구성.',['생활','친환경']],
 ['catalog-simple','심플 카탈로그형','제품 카드와 정보 배너 구성.',['카탈로그','잡화']]
];
const BLOCK=window.DF203BlockTemplates||{defs:[],categories:[]};
const templates=[
 ...BOX.defs.map(d=>({id:d.id,kind:'page',category:d.category,title:d.title,desc:d.desc,tags:d.tags,rank:d.rank,build:()=>BOX.build(d.id)})),
 ...(typeof window.df201BuildTemplate==='function'?general.map(([gid,title,desc,tags])=>({id:'g:'+gid,kind:'page',category:'일반 상품',title,desc,tags,build:()=>window.df201BuildTemplate(gid)})):[]),
 ...BLOCK.defs.map(d=>({id:'b:'+d.id,kind:'block',category:d.category,title:d.title,desc:d.desc,tags:d.tags,build:d.build}))
];
const CATS=[
 {name:'G형상자 통합',icon:'▣'},{name:'투명창 상자',icon:'◫'},{name:'싸바리 상자',icon:'❒'},
 {name:'단상자',icon:'▯'},{name:'선물세트 포장',icon:'✦'},{name:'일반 상품',icon:'☷'},
 {name:'메인 배너',icon:'◩',block:true},{name:'구분 배너',icon:'═',block:true},{name:'배송 배너',icon:'⛟',block:true},{name:'사이즈표',icon:'▤',block:true},{name:'리뷰',icon:'❝',block:true}
].filter(c=>templates.some(t=>t.category===c.name));
const BLOCK_ROWS=[
 ['메인 배너','메인 상세페이지 배너','메인컷 위에 카피를 얹는 첫 화면 배너'],
 ['구분 배너','분리용 가로 배너','섹션 사이를 나누는 짧은 가로 배너'],
 ['배송 배너','배송 배너','당일 출고 · 무료배송 · 배송 안내'],
 ['사이즈표','사이즈표','사진 + 사이즈, 치수선, 실측 표'],
 ['리뷰','리뷰란','말풍선 · 카드 · 포토 · 평점 리뷰']
].filter(([c])=>templates.some(t=>t.category===c));
const SUGGEST=['G형 상자','투명창','싸바리','메인 배너','구분 배너','무료배송','사이즈표','포토리뷰','선물세트'];
const isBlock=t=>t?.kind==='block';
const createLabel=t=>isBlock(t)?(createMode==='swap'?'이 블록으로 교체':'이 블록 추가하기'):'이 템플릿으로 만들기';

/* ---------- 미리보기 이미지 렌더링 (실제 편집 블록을 그대로 그림) ---------- */
const cache=new Map();let queue=Promise.resolve();
function renderTemplate(t){
 if(cache.has(t.id))return cache.get(t.id);
 const job=queue.then(async()=>{
  const W=860,blocks=t.build(),canvases=[];
  for(const b of blocks){try{const c=await window.renderBlock(b,W);if(c)canvases.push(c)}catch(e){console.warn('템플릿 미리보기 블록 오류',t.id,b.name,e)}}
  const H=canvases.reduce((s,c)=>s+c.height,0)||1;
  const full=document.createElement('canvas');full.width=W;full.height=H;const ctx=full.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
  let y=0;for(const c of canvases){ctx.drawImage(c,0,y);y+=c.height}
  const TW=isBlock(t)?640:300,thumb=document.createElement('canvas');thumb.width=TW;thumb.height=Math.round(H*TW/W);
  const tctx=thumb.getContext('2d');tctx.imageSmoothingQuality='high';tctx.drawImage(full,0,0,thumb.width,thumb.height);
  const toUrl=(cv,q)=>new Promise(res=>cv.toBlob(b=>res(b?URL.createObjectURL(b):cv.toDataURL('image/jpeg',q)),'image/jpeg',q));
  return {thumb:await toUrl(thumb,.86),full:await toUrl(full,.88),height:H,blocks:blocks.filter(b=>b.type!=='spacer').map(b=>b.name||(b.type==='table'?'표':b.type)),count:blocks.filter(b=>b.type!=='spacer').length};
 });
 queue=job.catch(()=>{});cache.set(t.id,job);return job;
}

/* ---------- 템플릿으로 작업 탭 만들기 ---------- */
let createMode='new';
function createFrom(tid,mode=createMode){
 const t=templates.find(x=>x.id===tid);if(!t)return;
 if(isBlock(t))return createMode==='swap'?swapBlockTemplate(t):addBlockTemplate(t);
 const blocks=t.build();const title=t.title.replace(/\s*·\s*/,' ').slice(0,24);
 if(mode==='replace'&&typeof currentTab==='function'&&currentTab()){
  const target=currentTab();
  if(target.blocks?.length&&!confirm(`현재 탭의 블록 ${target.blocks.length}개를 “${t.title}” 템플릿으로 바꿀까요?`))return;
  target.type='detail';target.title=title;target.blocks=blocks;target.selected=blocks[0]?.id||null;
  state.blocks=target.blocks;state.selected=target.selected;state.deletedHistory=[];
 }else{
  if(typeof df1614EnsureProject==='function')df1614EnsureProject();
  if(typeof syncCurrentTab==='function')syncCurrentTab();
  const tab={id:uid(),title,type:'detail',blocks,selected:blocks[0]?.id||null};
  state.tabs.push(tab);
  if(typeof closeTabChooser==='function')closeTabChooser();
  if(typeof toggleWelcomeChooser==='function')toggleWelcomeChooser(false);
  activateTab(tab.id);
 }
 if($('productName')&&(!$('productName').value||$('productName').value==='새 상품'))$('productName').value=title;
 if(typeof setName==='function')setName();
 closePreview();closeModal();
 if(typeof switchMode==='function')switchMode('editor');
 render();window.df1614RenderProjects?.();
 toast?.(`“${t.title}” 템플릿으로 상세페이지를 만들었습니다. 회색 사진 자리는 더블클릭해 교체하세요.`,'success');
}

/* 블록 교체: 선택한 블록 자리를 다른 블록 템플릿으로 바꿉니다 (Ctrl+Z 로 되돌리기) */
let swapTarget=null;
const tagBlocks=(t,blocks)=>blocks.map(b=>Object.assign(b,{df203Tpl:t.id,df203Cat:t.category}));
function swapBlockTemplate(t,targetId=swapTarget){
 const idx=state.blocks?.findIndex(b=>b.id===targetId);
 if(idx==null||idx<0){toast?.('교체할 블록을 찾지 못했습니다. 블록을 다시 선택해 주세요.','error');return}
 const blocks=tagBlocks(t,t.build().filter(Boolean));if(!blocks.length)return;
 const old=state.blocks[idx];
 window.DetailFlowHistory?.begin('swap');
 state.blocks.splice(idx,1,...blocks);state.selected=blocks[0].id;
 if(typeof syncCurrentTab==='function')syncCurrentTab();
 closePreview();closeModal();
 if(typeof switchMode==='function'&&state.mode!=='editor')switchMode('editor');
 render();window.DetailFlowHistory?.commit();
 toast?.(`“${old.name||'블록'}” → “${t.title}” 으로 교체했습니다. Ctrl+Z 로 되돌릴 수 있습니다.`,'success');
}
/* 블록 템플릿: 지금 편집 중인 상세페이지 탭에 추가 (없으면 새 탭) */
function addBlockTemplate(t){
 const blocks=tagBlocks(t,t.build().filter(Boolean));if(!blocks.length)return;
 const tab=typeof currentTab==='function'?currentTab():null;
 const canInsert=tab&&tab.type==='detail'&&!$('editorView')?.classList.contains('is-welcome');
 if(canInsert){
  closePreview();closeModal();
  if(typeof switchMode==='function'&&state.mode!=='editor')switchMode('editor');
  for(const b of blocks)addBlock(b);
  toast?.(`“${t.category} · ${t.title}” 블록을 추가했습니다. 사진 자리는 더블클릭해 바꾸세요.`,'success');
  return;
 }
 if(typeof df1614EnsureProject==='function')df1614EnsureProject();
 if(typeof syncCurrentTab==='function')syncCurrentTab();
 const nt={id:uid(),title:t.category,type:'detail',blocks,selected:blocks[0]?.id||null};
 state.tabs.push(nt);
 if(typeof toggleWelcomeChooser==='function')toggleWelcomeChooser(false);
 activateTab(nt.id);closePreview();closeModal();
 if(typeof switchMode==='function')switchMode('editor');
 render();window.df1614RenderProjects?.();
 toast?.(`새 작업 탭에 “${t.title}” 블록을 넣었습니다.`,'success');
}

/* ---------- 허브 화면 ---------- */
const hubs=new Set();
const searchIcon='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>';
function mountHub(host,{embedded=false}={}){
 const root=document.createElement('div');root.className='df202-hub'+(embedded?' is-embedded':'');
 root.innerHTML=`<section class="df202-hero">
   <h1>복잡한 상세페이지, 템플릿으로 3분이면 끝!</h1>
   <p>상자 종류별 통 템플릿부터 메인 배너 · 배송 배너 · 사이즈표 · 리뷰 블록까지 골라서 바로 편집하세요</p>
   <div class="df202-search" role="search">
     <label class="df202-cat-wrap"><span class="df202-visually-hidden">카테고리</span><select class="df202-cat" aria-label="템플릿 카테고리">
       <option value="">모든 카테고리</option>${CATS.map(c=>`<option value="${esc(c.name)}">${esc(c.name)}</option>`).join('')}</select></label>
     <span class="df202-search-icon">${searchIcon}</span>
     <input class="df202-q" type="search" autocomplete="off" placeholder="상자 종류나 용도로 검색해 보세요 (예: G형 상자, 투명창, 싸바리 선물세트)" aria-label="템플릿 검색">
     <button type="button" class="df202-clear" aria-label="검색어 지우기" hidden>×</button>
   </div>
   <div class="df202-chips" role="group" aria-label="카테고리 바로가기">
     ${CATS.map(c=>`<button type="button" class="df202-chip" data-cat="${esc(c.name)}"${c.block?' data-block="1"':''}><span class="df202-chip-ico">${c.icon}</span>${esc(c.name)}<small>${templates.filter(t=>t.category===c.name).length}</small></button>`).join('')}
   </div>
   <div class="df202-suggest">추천 검색어 ${SUGGEST.map(s=>`<button type="button" data-q="${esc(s)}">#${esc(s)}</button>`).join('')}</div>
 </section>
 <section class="df202-section df202-popular">
   <div class="df202-section-head"><h2>인기 상세 템플릿 Top ${Math.min(8,templates.filter(t=>t.rank).length)} <span aria-hidden="true">🔥</span></h2></div>
   <div class="df202-row-wrap"><div class="df202-row"></div><button type="button" class="df202-row-next" aria-label="다음 템플릿 보기">›</button></div>
 </section>
 ${BLOCK_ROWS.map(([cat,title,sub])=>`<section class="df202-section df202-block-row" data-row-cat="${esc(cat)}">
   <div class="df202-section-head"><h2>${esc(title)} <small class="df202-row-sub">${esc(sub)}</small></h2><button type="button" class="df202-see-all" data-see-cat="${esc(cat)}">전체 보기 ›</button></div>
   <div class="df202-row-wrap"><div class="df202-row is-block">${templates.filter(t=>t.category===cat).map(t=>cardHtml(t,false)).join('')}</div><button type="button" class="df202-row-next" aria-label="다음 블록 보기">›</button></div>
 </section>`).join('')}
 <section class="df202-section df202-results">
   <div class="df202-section-head"><h2 class="df202-result-title">전체 템플릿</h2><span class="df202-count"></span></div>
   <div class="df202-grid"></div>
   <div class="df202-empty" hidden><strong>검색 결과가 없습니다</strong><p>다른 상자 종류나 용도로 검색해 보세요. 예: G형, 투명창, 싸바리, 선물세트</p></div>
 </section>
 ${embedded?'<div class="df202-blank-start"><span>원하는 템플릿이 없나요?</span><button type="button" class="df202-blank-btn">빈 작업 탭으로 시작하기 →</button></div>':''}`;
 host.append(root);
 const st={cat:'',q:''};
 const sel=root.querySelector('.df202-cat'),q=root.querySelector('.df202-q'),clear=root.querySelector('.df202-clear');
 const row=root.querySelector('.df202-row'),grid=root.querySelector('.df202-grid');
 row.innerHTML=templates.filter(t=>t.rank).sort((a,b)=>a.rank-b.rank).slice(0,8).map(t=>cardHtml(t,true)).join('');
 function apply(){
  const terms=norm(st.q)?st.q.split(/\s+/).map(norm).filter(Boolean):[];
  const list=templates.filter(t=>(!st.cat||t.category===st.cat)&&terms.every(term=>norm([t.title,t.category,t.desc,...t.tags].join(' ')).includes(term)||norm(t.category).includes(term)));
  grid.innerHTML=list.map(t=>cardHtml(t,false)).join('');
  root.querySelector('.df202-empty').hidden=!!list.length;
  root.querySelector('.df202-count').textContent=`${list.length}개`;
  root.querySelector('.df202-result-title').textContent=st.q?`“${st.q}” 검색 결과`:st.cat?`${st.cat} 템플릿`:'전체 템플릿';
  root.querySelector('.df202-popular').hidden=!!(st.q||st.cat);
  root.querySelectorAll('.df202-block-row').forEach(s=>s.hidden=!!(st.q||st.cat));
  root.querySelectorAll('.df202-chip').forEach(b=>b.classList.toggle('active',b.dataset.cat===st.cat));
  sel.value=st.cat;clear.hidden=!st.q;
  observe(root);
 }
 sel.addEventListener('change',()=>{st.cat=sel.value;apply()});
 q.addEventListener('input',()=>{st.q=q.value.trim();apply()});
 q.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'&&q.value){e.preventDefault();q.value='';st.q='';apply()}});
 clear.addEventListener('click',()=>{q.value='';st.q='';apply();q.focus()});
 root.querySelectorAll('.df202-chip').forEach(b=>b.addEventListener('click',()=>{st.cat=st.cat===b.dataset.cat?'':b.dataset.cat;apply();root.querySelector('.df202-results').scrollIntoView({behavior:'smooth',block:'start'})}));
 root.querySelectorAll('[data-q]').forEach(b=>b.addEventListener('click',()=>{q.value=b.dataset.q;st.q=b.dataset.q;st.cat='';apply()}));
 root.querySelectorAll('.df202-row-next').forEach(b=>b.addEventListener('click',()=>{const r=b.previousElementSibling;r.scrollBy({left:r.clientWidth*.8,behavior:'smooth'})}));
 root.querySelectorAll('[data-see-cat]').forEach(b=>b.addEventListener('click',()=>{st.cat=b.dataset.seeCat;st.q='';q.value='';apply();root.querySelector('.df202-results').scrollIntoView({behavior:'smooth',block:'start'})}));
 root.addEventListener('click',e=>{
  const btn=e.target.closest('[data-df202-act]');const card=e.target.closest('.df202-card');
  if(btn){e.stopPropagation();const tid=btn.closest('.df202-card').dataset.id;btn.dataset.df202Act==='create'?createFrom(tid):openPreview(tid);return}
  if(card&&!e.target.closest('button'))openPreview(card.dataset.id);
 });
 root.querySelector('.df202-blank-btn')?.addEventListener('click',()=>{if(typeof toggleWelcomeChooser==='function')toggleWelcomeChooser(true);$('welcomeChooser')?.scrollIntoView({behavior:'smooth',block:'center'})});
 const api={root,focus:()=>q.focus(),reset(){st.cat='';st.q='';q.value='';apply()},setCat(c){st.cat=c||'';st.q='';q.value='';apply()}};
 hubs.add(api);apply();return api;
}
function cardHtml(t,ranked){
 return `<article class="df202-card${ranked?' is-ranked':''}${isBlock(t)?' is-block':''}" data-id="${esc(t.id)}" tabindex="0" aria-label="${esc(t.title)} ${isBlock(t)?'블록':'템플릿'}">
  <div class="df202-thumb is-loading">${ranked?`<span class="df202-rank">${t.rank}</span>`:''}${isBlock(t)?'<span class="df202-kind">블록</span>':''}<span class="df202-len"></span>
   <div class="df202-card-actions"><button type="button" data-df202-act="preview">미리보기</button><button type="button" data-df202-act="create" class="primary">${createLabel(t)}</button></div></div>
  <div class="df202-meta"><small>${esc(t.category)}</small><strong>${esc(t.title)}</strong><p>${esc(t.desc)}</p><div class="df202-tags">${t.tags.map(v=>`<span>#${esc(v)}</span>`).join('')}</div></div>
 </article>`;
}
const io=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{for(const en of entries)if(en.isIntersecting){io.unobserve(en.target);paintThumb(en.target)}},{rootMargin:'300px'}):null;
function observe(root){root.querySelectorAll('.df202-card:not([data-painted])').forEach(card=>{card.dataset.painted='1';io?io.observe(card):paintThumb(card)})}
async function paintThumb(card){
 const t=templates.find(x=>x.id===card.dataset.id);if(!t)return;
 try{const r=await renderTemplate(t);const th=card.querySelector('.df202-thumb');th.style.backgroundImage=`url("${r.thumb}")`;th.classList.remove('is-loading');
  th.style.setProperty('--df202-dur',`${Math.min(9,Math.max(3,r.height/1500))}s`);
  if(isBlock(t)){const ar=860/r.height;
   if(card.closest('.df202-row.is-block'))card.style.setProperty('--df202-card-w',Math.round(Math.min(780,Math.max(180,300*ar)))+'px');
   else th.style.aspectRatio=String(Math.min(2.2,Math.max(.75,ar)));
   card.querySelector('.df202-len').textContent=`860 × ${r.height.toLocaleString('ko-KR')}`;}
  else card.querySelector('.df202-len').textContent=`세로 ${r.height.toLocaleString('ko-KR')}px`;}
 catch(e){console.warn(e)}
}

/* ---------- 전체 미리보기 ---------- */
let previewEl=null;
function closePreview(){previewEl?.remove();previewEl=null}
async function openPreview(tid){
 const t=templates.find(x=>x.id===tid);if(!t)return;
 closePreview();
 const list=templates;const idx=list.indexOf(t);
 previewEl=document.createElement('div');previewEl.className='df202-preview';previewEl.setAttribute('role','dialog');previewEl.setAttribute('aria-modal','true');previewEl.setAttribute('aria-label',t.title+' 전체 미리보기');
 previewEl.innerHTML=`<div class="df202-preview-dialog">
  <div class="df202-preview-scroll"><div class="df202-preview-loading">템플릿을 그리는 중…</div></div>
  <aside class="df202-preview-side">
   <button type="button" class="df202-preview-close" aria-label="미리보기 닫기">×</button>
   <small class="df202-preview-cat">${esc(t.category)}</small><h3>${esc(t.title)}</h3><p>${esc(t.desc)}</p>
   <div class="df202-tags">${t.tags.map(v=>`<span>#${esc(v)}</span>`).join('')}</div>
   <dl class="df202-spec"><div><dt>출력 너비</dt><dd>860px</dd></div><div><dt>전체 세로</dt><dd class="df202-h">계산 중</dd></div><div><dt>편집 블록</dt><dd class="df202-n">-</dd></div></dl>
   <button type="button" class="df202-create-big">${createLabel(t)}</button>
   <p class="df202-note">${isBlock(t)?'지금 편집 중인 상세페이지의 선택한 블록 아래에 추가됩니다. 열린 상세페이지가 없으면 새 작업 탭을 만듭니다.':'모든 글자 · 도형 · 표는 편집 가능한 블록으로 만들어집니다.'} 사진 자리는 더블클릭해 내 사진으로 바꾸세요.</p>
   <strong class="df202-blocks-title">구성 블록</strong><ol class="df202-blocks"></ol>
   <div class="df202-nav"><button type="button" data-step="-1" ${idx<=0?'disabled':''}>‹ 이전</button><button type="button" data-step="1" ${idx>=list.length-1?'disabled':''}>다음 ›</button></div>
  </aside></div>`;
 document.body.append(previewEl);
 const el=previewEl;
 el.addEventListener('click',e=>{if(e.target===el)closePreview()});
 el.querySelector('.df202-preview-close').onclick=closePreview;
 el.querySelector('.df202-create-big').onclick=()=>createFrom(tid);
 el.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{const next=list[idx+Number(b.dataset.step)];if(next)openPreview(next.id)});
 el.querySelector('.df202-create-big').focus();
 const r=await renderTemplate(t);if(previewEl!==el)return;
 el.querySelector('.df202-preview-scroll').innerHTML=`<img src="${r.full}" alt="${esc(t.title)} 전체 미리보기">`;
 el.querySelector('.df202-h').textContent=`${r.height.toLocaleString('ko-KR')}px`;
 el.querySelector('.df202-n').textContent=`${r.count}개`;
 el.querySelector('.df202-blocks').innerHTML=r.blocks.map(n=>`<li>${esc(n)}</li>`).join('');
}
document.addEventListener('keydown',e=>{
 if(previewEl&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closePreview();return}
 if(modal&&!modal.hidden&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeModal()}
},true);

/* ---------- 전체 화면 창 (상단 버튼 / 새 상세페이지 만들기) ---------- */
let modal=null,modalHub=null;
function openModal(opts={}){
 createMode=opts.mode==='replace'?'replace':opts.mode==='swap'?'swap':'new';swapTarget=createMode==='swap'?opts.target:null;
 if(!modal){
  modal=document.createElement('div');modal.className='df202-modal';modal.hidden=true;modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','템플릿 찾기');
  modal.innerHTML=`<div class="df202-modal-bar"><img class="df202-modal-logo" src="assets/on-the-palette-logo.png" alt="on the palette"><strong>메인 · 템플릿 찾기</strong><span class="df202-modal-mode"></span><button type="button" class="df202-modal-close">← 작업 화면으로</button></div><div class="df202-modal-body"></div>`;
  document.body.append(modal);
  modal.querySelector('.df202-modal-close').onclick=closeModal;
  modalHub=mountHub(modal.querySelector('.df202-modal-body'));
 }
 modal.classList.toggle('is-swap',createMode==='swap');
 modal.querySelector('.df202-modal-mode').textContent=createMode==='swap'?'⇄ 블록 교체 · 고른 블록이 선택한 블록 자리에 들어갑니다':createMode==='replace'?'선택한 템플릿이 현재 작업 탭에 적용됩니다':'선택한 템플릿으로 새 작업 탭이 만들어집니다';
 modal.querySelectorAll('.df202-card.is-block [data-df202-act=create]').forEach(b=>b.textContent=createLabel({kind:'block'}));
 if(createMode==='swap')modalHub.setCat(opts.cat||'');else if(opts.home)modalHub.reset();
 modal.hidden=false;document.body.classList.add('df202-lock');
 setTimeout(()=>modalHub.focus(),30);
}
function closeModal(){if(!modal)return;modal.hidden=true;document.body.classList.remove('df202-lock');createMode='new';swapTarget=null;modal.classList.remove('is-swap');modal.querySelectorAll('.df202-card.is-block [data-df202-act=create]').forEach(b=>b.textContent='이 블록 추가하기')}

/* ---------- 연결: 첫 화면 · 상단 버튼 · 새 상세페이지 흐름 ---------- */
const welcome=$('welcomeScreen');
if(welcome){welcome.classList.add('df202-welcome');const host=document.createElement('div');host.className='df202-welcome-host';welcome.prepend(host);mountHub(host,{embedded:true});}
/* 로고 클릭 = 메인(템플릿 홈). 기존 '첫 작업 탭으로 이동' 동작보다 먼저 받아 처리합니다. */
const logo=$('logoHome');
if(logo){logo.title='메인 · 템플릿 홈으로 이동';logo.setAttribute('aria-label','메인 · 템플릿 홈으로 이동');}
document.addEventListener('click',e=>{
 if(!e.target.closest?.('#logoHome'))return;
 e.preventDefault();e.stopPropagation();
 if($('editorView')?.classList.contains('is-welcome')&&state.mode==='editor'){$('welcomeScreen')?.scrollTo({top:0,behavior:'smooth'});return}
 openModal({mode:'new',home:true});
},true);
const sample=$('btnSample');
if(sample){sample.textContent='▦ 템플릿 찾기';sample.onclick=()=>openModal({mode:'new'});}
window.exampleLoad=()=>openModal({mode:'new'});
window.DF200OpenTemplateModal=opts=>openModal({mode:opts?.purpose==='replace'?'replace':'new'});
const prevConfirm=window.confirmCreateTab;
window.confirmCreateTab=function(){
 const isWelcome=!$('welcomeChooser')?.classList.contains('hidden');
 const pick=[...document.querySelectorAll(isWelcome?'[data-welcome-type]':'[data-tab-type]')].find(b=>b.classList.contains('selected'));
 const type=pick?.dataset.welcomeType||pick?.dataset.tabType||'detail';
 if(type!=='detail')return prevConfirm?.apply(this,arguments);
 openModal({mode:'new'});
};
for(const bid of ['welcomeConfirm','confirmCreateTab'])if($(bid))$(bid).onclick=window.confirmCreateTab;

/* ---------- 사진 자리 교체 (더블클릭 / 속성 패널 버튼) ---------- */
const picker=document.createElement('input');picker.type='file';picker.accept='image/png,image/jpeg,image/webp,image/gif';picker.hidden=true;document.body.append(picker);
let pickTarget=null;
function findLayer(blockId,layerId){const b=state.blocks?.find(x=>x.id===blockId);return {b,l:b?.layers?.find(x=>x.id===layerId)}}
function askReplace(blockId,layerId){pickTarget={blockId,layerId};picker.value='';picker.click()}
picker.addEventListener('change',async()=>{
 const f=picker.files?.[0],target=pickTarget;pickTarget=null;if(!f||!target)return;
 const {b,l}=findLayer(target.blockId,target.layerId);if(!l)return;
 try{window.DetailFlowHistory?.begin('file');l.src=await fileToDataURL(f);l.name=(l.name||'사진').replace(/ · 사진 자리$/,'');delete l.placeholder;l.cropZoom=100;l.cropX=0;l.cropY=0;l.cropRotation=0;b.selectedLayerId=l.id;state.selected=b.id;render();toast?.('사진을 교체했습니다. 더블클릭하면 구도를 조절할 수 있습니다.','success')}
 catch(err){toast?.('사진을 불러오지 못했습니다: '+err.message,'error')}
});
document.addEventListener('dblclick',e=>{
 const item=e.target.closest?.('.df68-layer');if(!item||e.target.closest('.df75-design-text-editor'))return;
 const blockId=item.closest('.preview-unit')?.dataset.blockId,{l}=findLayer(blockId,item.dataset.layerId);
 if(l?.type==='image'&&l.placeholder){e.preventDefault();e.stopPropagation();askReplace(blockId,l.id)}
},true);
const prevProps=window.renderProps;
window.renderProps=function(...args){
 const res=prevProps.apply(this,args);
 const b=state.blocks?.find(x=>x.id===state.selected);
 const l=b?.type==='designCanvas'?b.layers?.find(x=>x.id===b.selectedLayerId):null;
 const tools=$('propertyPanel')?.querySelector('.df71-crop-tools');
 if(l?.type==='image'&&tools&&!tools.querySelector('.df202-replace')){
  const btn=document.createElement('button');btn.type='button';btn.className='df202-replace df68-primary';btn.textContent=l.placeholder?'▧ 이 자리에 내 사진 넣기':'▧ 사진 교체';
  btn.onclick=()=>askReplace(b.id,l.id);tools.insertBefore(btn,tools.querySelector('p')?.nextSibling||null);
 }
 return res;
};

/* ---------- 블록 추가: 사진 + 사이즈 섹션 ---------- */
function addSizeSection(key){
 if(state.mode!=='editor'||currentTab()?.type!=='detail'){toast?.('상세페이지 편집 탭에서 사용할 수 있습니다.','error');return}
 const b=window.DF202BoxTemplates?.section(key,'gray');if(!b)return;
 addBlock(b);
 toast?.('사진 + 사이즈 섹션을 추가했습니다. 회색 사진 자리를 더블클릭해 사진을 넣고, 글자를 눌러 치수를 고치세요.','success');
}
const galleryTile=$('addGallery');
if(galleryTile){
 [['sizePhotoGrid','▦','사진+사이즈 카드'],['sizePhoto','☰','사진+사이즈 목록']].reverse().forEach(([key,ico,label])=>{
  const t=document.createElement('button');t.type='button';t.className='add-tile df202-size-tile';t.dataset.sizeSection=key;
  t.innerHTML=`<span>${ico}</span>${label}`;t.title='사진과 사이즈(W·D·H)가 함께 있는 디자인 섹션을 추가합니다';
  t.onclick=()=>addSizeSection(key);galleryTile.after(t);
 });
}

/* ---------- 속성 패널: 블록 교체 (같은 종류의 다른 디자인으로 바로 바꾸기) ---------- */
const CAT_RULES=[[/메인 배너|메인 비주얼/,'메인 배너'],[/구분 배너/,'구분 배너'],[/배송/,'배송 배너'],[/사이즈/,'사이즈표'],[/리뷰|후기/,'리뷰']];
function blockCategory(b){
 if(b?.df203Cat)return b.df203Cat;
 const name=String(b?.name||'');for(const [re,cat] of CAT_RULES)if(re.test(name))return cat;
 return '';
}
function swapPanelHtml(b,cat){
 const alts=cat?templates.filter(t=>isBlock(t)&&t.category===cat&&t.id!==b.df203Tpl):[];
 return `<div class="df204-swap">
  <div class="df204-swap-head"><strong>⇄ 블록 교체</strong><small>${cat?`${esc(cat)} · 다른 디자인을 누르면 바로 바뀝니다`:'블록 템플릿으로 이 자리를 바꿀 수 있습니다'}</small></div>
  ${alts.length?`<div class="df204-swap-list">${alts.map(t=>`<button type="button" class="df204-swap-item" data-swap-id="${esc(t.id)}" title="${esc(t.title)}"><span class="df204-swap-thumb"></span><em>${esc(t.title)}</em></button>`).join('')}</div>`:''}
  <button type="button" class="df204-swap-more">${cat?'다른 종류 블록에서 고르기 →':'블록 템플릿에서 고르기 →'}</button>
 </div>`;
}
const prevProps2=window.renderProps;
window.renderProps=function(...args){
 const res=prevProps2.apply(this,args);
 try{
  const panel=$('propertyPanel'),b=state.blocks?.find(x=>x.id===state.selected);
  if(!panel||!b||b.type==='spacer'||state.mode!=='editor'||currentTab?.()?.type!=='detail')return res;
  panel.querySelector('.df204-swap')?.remove();
  const cat=blockCategory(b);
  const wrap=document.createElement('div');wrap.innerHTML=swapPanelHtml(b,cat);const el=wrap.firstElementChild;
  panel.prepend(el);
  el.querySelectorAll('[data-swap-id]').forEach(async btn=>{
   const t=templates.find(x=>x.id===btn.dataset.swapId);
   btn.onclick=()=>swapBlockTemplate(t,b.id);
   try{const r=await renderTemplate(t);btn.querySelector('.df204-swap-thumb').style.backgroundImage=`url("${r.thumb}")`;btn.style.setProperty('--ar',String(860/r.height))}catch{}
  });
  el.querySelector('.df204-swap-more').onclick=()=>openModal({mode:'swap',target:b.id,cat});
 }catch(e){console.warn('블록 교체 패널',e)}
 return res;
};

/* ---------- 버전 표시 ---------- */
document.title=`DetailFlow ${VERSION} | on the palette 상세페이지 매니저`;
document.querySelector('meta[name="application-name"]')?.setAttribute('content',`DetailFlow ${VERSION}`);
document.querySelectorAll('.df167-version').forEach(el=>el.textContent=`DetailFlow ${VERSION}`);
window.DF202={open:openModal,close:closeModal,preview:openPreview,create:createFrom,templates,addSizeSection};
})();
