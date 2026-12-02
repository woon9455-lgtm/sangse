/* DetailFlow font library (v1.6.5.37)
   User-imported local font archives only. No font binaries are shipped in this app.
   Uploaded font data is stored locally in this browser using IndexedDB. */
(() => {
  'use strict';
  const packs = [
    { id:'pretendard', name:'Pretendard', example:'깔끔한 쇼핑몰 본문과 상품표', families:['Pretendard'], filenames:['Pretendard-1.3.9.zip'] },
    { id:'freesentation', name:'Freesentation', example:'제목·배너용 선명한 고딕', families:['Freesentation'], filenames:['Freesentation-2.001.zip'] },
    { id:'kopubworld', name:'KoPubWorld', example:'바탕·돋움 두 계열', families:['KoPubWorld Batang','KoPubWorld Dotum'], filenames:['KOPUBWORLD_TTF_FONTS2026.zip'] },
    { id:'kopub2', name:'KoPub 2.0', example:'바탕·돋움 두 계열', families:['KoPub Batang','KoPub Dotum'], filenames:['KOPUB2.0_TTF_FONTS.zip'] }
  ];
  const DB_NAME='DetailFlow_UserFontLibrary_1';
  const STORE='faces';
  const known=new Map();
  let dbPromise=null;
  let busyImport=false;
  const escapeHtml=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  function classify(path, source){
    const leaf=String(path).split('/').pop() || '';
    let file=leaf.replace(/\.(ttf|otf|woff2?|TTF|OTF|WOFF2?)$/i,'');
    let family='', weight=400, priority=0, id='';
    if(/KoPubWorld\s+Batang/i.test(file)){family='KoPubWorld Batang';id='kopubworld'}
    else if(/KoPubWorld\s+Dotum/i.test(file)){family='KoPubWorld Dotum';id='kopubworld'}
    else if(/^KoPub\s+Batang/i.test(file)){family='KoPub Batang';id='kopub2'}
    else if(/^KoPub\s+Dotum/i.test(file)){family='KoPub Dotum';id='kopub2'}
    else if(/^Freesentation/i.test(file)){family='Freesentation';id='freesentation'}
    else if(/^Pretendard/i.test(file)){family='Pretendard';id='pretendard'}
    else return null;
    if(/variable/i.test(file)){
      weight='100 900';priority=/woff2$/i.test(path)?110:100;
    } else {
      const weights=[[/extrabold|8ExtraBold/i,800],[/extralight|2ExtraLight/i,200],[/semibold|6SemiBold/i,600],[/black|9Black/i,900],[/thin|1Thin/i,100],[/light|3Light/i,300],[/medium|5Medium/i,500],[/bold|7Bold/i,700],[/regular|4Regular/i,400]];
      for(const [pattern,n] of weights)if(pattern.test(file)){weight=n;break}
      if(/KoPub/i.test(file)&&/medium/i.test(file))weight=500;
      priority=/\.woff2$/i.test(path)?70:/\.ttf$/i.test(path)?50:40;
    }
    if(id==='pretendard'){
      if(/\/variable\/woff2\//i.test(path))priority=120;
      else if(/\/variable\//i.test(path))priority=110;
      else return null; // one small variable WOFF2 is enough for every weight
    }
    return {id,family,weight,priority,source,filename:leaf,format:/\.woff2$/i.test(path)?'woff2':/\.woff$/i.test(path)?'woff':'truetype'};
  }
  function openDB(){
    if(dbPromise)return dbPromise;
    dbPromise=new Promise((resolve,reject)=>{
      if(!('indexedDB' in window)){reject(Error('이 브라우저에서는 오프라인 글꼴 저장을 지원하지 않습니다.'));return}
      const request=indexedDB.open(DB_NAME,1);
      request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(STORE))request.result.createObjectStore(STORE,{keyPath:'key'})};
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error||Error('글꼴 저장소에 접근할 수 없습니다.'));
    }).catch(err=>{dbPromise=null;throw err});
    return dbPromise;
  }
  async function records(){
    const db=await openDB();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readonly'),r=tx.objectStore(STORE).getAll();
      r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error);
    });
  }
  async function put(record){
    const db=await openDB();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readwrite');
      tx.objectStore(STORE).put(record);
      tx.oncomplete=()=>resolve(true);tx.onerror=()=>reject(tx.error);
    });
  }
  async function removePack(id){
    const db=await openDB();
    const list=await records();
    await new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readwrite');
      for(const rec of list)if(rec.pack===id)tx.objectStore(STORE).delete(rec.key);
      tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);
    });
    for(const [key,rec] of known)if(rec.pack===id)known.delete(key);
    // Loaded FontFace objects remain available until page refresh.
    notify();
  }
  function dataForFace(rec){
    if(rec.bytes instanceof ArrayBuffer)return rec.bytes;
    if(ArrayBuffer.isView(rec.bytes))return rec.bytes;
    return rec.bytes;
  }
  async function activate(rec){
    if(known.has(rec.key))return true;
    try{
      const data=dataForFace(rec);
      const face=new FontFace(rec.family,data,{weight:String(rec.weight),style:'normal',display:'swap'});
      await face.load();
      document.fonts.add(face);
      known.set(rec.key,rec);
      return true;
    }catch(e){console.warn('글꼴 활성화 실패:',rec.filename,e);return false}
  }
  function families(){return [...new Set([...known.values()].map(rec=>rec.family))].sort((a,b)=>a.localeCompare(b,'ko'))}
  function fontPackStatus(){return packs.map(pack=>({ ...pack,loaded:pack.families.filter(f=>families().includes(f)),count:[...known.values()].filter(r=>r.pack===pack.id).length }))}
  function notify(){document.dispatchEvent(new CustomEvent('df-local-fonts-updated',{detail:{families:families()}}));renderPackList()}
  let statusEl=null;
  function setStatus(msg,error=false){
    if(statusEl){statusEl.textContent=msg;statusEl.classList.toggle('error',error)}
  }
  async function initialize(){
    try{
      const saved=await records();
      for(const rec of saved)await activate(rec);
      notify();
      setStatus(saved.length?`기존 ZIP 글꼴 ${families().length}개 계열을 자동 복원했습니다.`:'PC 글꼴은 처음 한 번 허용하면 다음 실행부터 목록이 자동으로 나타납니다.');
    }catch(e){setStatus('이 브라우저에서는 영구 저장이 제한될 수 있습니다: '+e.message,true)}
  }
  const expectedArchive='KoPubWorld / KoPub 2.0 / Pretendard / Freesentation';
  async function importFile(file){
    if(!window.JSZip)throw Error('ZIP 해제 기능이 포함되어 있지 않습니다.');
    const zip=await window.JSZip.loadAsync(file);
    const candidates=new Map();
    zip.forEach((path,entry)=>{
      if(entry.dir||!/\.(ttf|otf|woff2?|TTF|OTF|WOFF2?)$/.test(path))return;
      const info=classify(path,file.name);
      if(!info)return;
      const key=info.family+'::'+info.weight;
      const existing=candidates.get(key);
      if(!existing||info.priority>existing.info.priority)candidates.set(key,{entry,info});
    });
    if(!candidates.size)throw Error('지원 목록에 있는 글꼴을 찾지 못했습니다. ('+expectedArchive+')');
    let count=0,persisted=0;
    for(const [key,candidate] of candidates){
      const {entry,info}=candidate;
      if([...known.values()].some(r=>r.key===key))continue;
      setStatus(file.name+': '+info.family+' · '+info.weight+' 등록 중…');
      const bytes=await entry.async('arraybuffer');
      const rec={key,pack:info.id,family:info.family,weight:info.weight,source:info.source,filename:info.filename,bytes,createdAt:Date.now()};
      const loaded=await activate(rec);
      if(!loaded)continue;
      try{await put(rec);persisted++}catch(e){console.warn('글꼴 저장 실패',e);setStatus('사용은 가능하지만 브라우저에 영구 저장하지 못했습니다: '+e.message,true)}
      count++;
      notify();
    }
    return {count,persisted,total:candidates.size};
  }
  async function importFiles(files){
    if(busyImport)return;
    const imports=[...files].filter(f=>/\.zip$/i.test(f.name));
    if(!imports.length){setStatus('기존 방식으로 등록하려면 지원하는 ZIP 파일을 선택해 주세요.',true);return}
    busyImport=true;
    const btn=document.getElementById('dfFontInstall');if(btn)btn.disabled=true;
    try{
      let added=0,persisted=0;
      for(const file of imports){const result=await importFile(file);added+=result.count;persisted+=result.persisted}
      notify();
      if(added&&persisted===added)setStatus(`등록 완료! 새 글꼴 스타일 ${added}개가 활성화됐습니다. 다음 실행에도 유지됩니다.`);
      else if(added)setStatus(`글꼴 스타일 ${added}개를 활성화했습니다. 브라우저 저장소 접근이 제한되어 다음 실행에는 다시 등록해야 할 수 있습니다.`,true);
      else setStatus('이미 등록된 글꼴입니다.');
    }catch(e){setStatus('글꼴 등록 오류: '+e.message,true)}finally{
      busyImport=false;if(btn)btn.disabled=false;
      const input=document.getElementById('dfFontInput');if(input)input.value='';
    }
  }
  function renderPackList(){
    const container=document.getElementById('dfFontPackGrid');if(!container)return;
    const installed=typeof installedFontFamilies!=='undefined'?installedFontFamilies:[];
    const stored=new Set([...families(),...installed]);
    container.innerHTML=packs.map(pack=>`<div class="df-font-pack${pack.families.some(f=>stored.has(f))?' loaded':''}"><div class="df-font-pack-mark">Aa</div><div class="df-font-pack-info"><strong>${escapeHtml(pack.name)}</strong><span>${escapeHtml(pack.example)}</span><small>${pack.families.map(f=>escapeHtml(f)).join(' · ')}</small></div><span class="df-font-pack-status">${pack.families.every(f=>stored.has(f))?'사용 가능':pack.families.some(f=>stored.has(f))?'부분 등록':'미등록'}</span></div>`).join('');
    const counter=document.getElementById('dfFontCounter');if(counter)counter.textContent=`${installed.length}개 PC 글꼴 계열 · ${known.size}개 기존 ZIP 등록 스타일`;
    const chooseDefault=document.getElementById('dfFontDefault');
    if(chooseDefault){let choice='';try{choice=localStorage.getItem('dfFontDefaultFamily')||''}catch{};chooseDefault.innerHTML=`<option value="">시스템 기본 글꼴</option>`+[...stored].map(f=>`<option value="${escapeHtml(f)}"${choice===f?' selected':''}>${escapeHtml(f)}</option>`).join('')}
  }
  function show(){const d=document.getElementById('dfFontDialog');if(d){d.hidden=false;renderPackList()}}
  function hide(){const d=document.getElementById('dfFontDialog');if(d)d.hidden=true}
  function buildUI(){
    if(document.getElementById('dfFontDialog'))return;
    const actions=document.querySelector('.header-actions');
    if(actions){const btn=document.createElement('button');btn.className='btn muted df-font-manage-button';btn.type='button';btn.id='dfFontManagerOpen';btn.innerHTML='<span aria-hidden="true">Aa</span> PC 글꼴 관리';btn.onclick=show;actions.prepend(btn)}
    const input=document.createElement('input');input.id='dfFontInput';input.type='file';input.accept='.zip,application/zip';input.multiple=true;input.hidden=true;input.addEventListener('change',e=>importFiles(e.target.files));document.body.append(input);
    const modal=document.createElement('div');modal.id='dfFontDialog';modal.className='df-font-dialog';modal.hidden=true;
    modal.innerHTML=`<div class="df-font-panel" role="dialog" aria-modal="true" aria-labelledby="dfFontHeading"><div class="df-font-panel-head"><div><span>FONT COLLECTION</span><h2 id="dfFontHeading">내 컴퓨터 글꼴</h2><p>Windows 자동 실행 파일로 열면 설치 글꼴을 권한 확인 없이 바로 사용합니다. index.html로 직접 열 때는 첫 사용 시 한 번 허용해 주세요.</p></div><button type="button" id="dfFontClose" aria-label="닫기">×</button></div><div class="df-font-panel-body"><div id="dfFontPackGrid" class="df-font-pack-grid"></div><div class="df-font-toolbar"><span id="dfFontCounter"></span><button type="button" id="dfOsFontScan" class="btn primary">PC 설치 글꼴 목록 새로고침</button><details class="df-font-legacy-import"><summary>기존 ZIP 등록 사용자</summary><button type="button" id="dfFontInstall" class="btn muted">ZIP 등록 (선택)</button></details></div><p id="dfFontStatus" class="df-font-status" role="status">등록된 글꼴 확인 중…</p><div class="df-font-preference"><label for="dfFontDefault">신규 작업 기본 글꼴</label><select id="dfFontDefault"></select></div><div class="df-font-help"><strong>사용 방법</strong><p>올려주신 폰트 ZIP은 압축을 푼 다음 Windows에서는 TTF/OTF 파일을 선택해 오른쪽 클릭 → 설치, Mac에서는 서체 관리자로 설치하세요. Windows에서는 DetailFlow_PC_Font_Auto_Start.cmd로 실행하면 설치된 글꼴이 매번 자동 갱신됩니다. 브라우저에서 직접 실행할 때만 처음 한 번 글꼴 조회 허용이 필요할 수 있습니다. 별도로 ZIP을 프로그램에 등록할 필요가 없습니다.</p><small>KoPub 계열은 상업용 디자인 사용과 별개로 프로그램 내 폰트 배포·임베딩 조건을 확인해야 합니다.</small></div></div><div class="df-font-panel-foot"><button type="button" id="dfFontDone" class="btn muted">완료</button></div></div>`;
    document.body.append(modal);
    statusEl=document.getElementById('dfFontStatus');
    document.getElementById('dfFontInstall').onclick=()=>input.click();
    document.getElementById('dfOsFontScan').onclick=async()=>{if(typeof window.requestPcFonts!=='function'){setStatus('글꼴 목록을 불러올 수 없는 환경입니다. 글꼴 이름을 직접 입력하세요.',true);return}const ok=await window.requestPcFonts();if(ok){const list=typeof installedFontFamilies!=='undefined'?installedFontFamilies:[];setStatus(`PC 글꼴 ${list.length}개 계열을 인식했습니다. 이제 글자 서식의 글꼴 목록에서 선택하세요.`);renderPackList();}else setStatus('PC 글꼴 조회는 Chrome·Edge 권한 허용이 필요합니다.',true)};
    document.getElementById('dfFontClose').onclick=hide;
    document.getElementById('dfFontDone').onclick=hide;
    modal.addEventListener('pointerdown',e=>{if(e.target===modal)hide()});
    document.getElementById('dfFontDefault').onchange=e=>{try{localStorage.setItem('dfFontDefaultFamily',e.target.value)}catch{};notify()};
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)hide()});
    document.addEventListener('click',e=>{
      if(e.target.closest('.df-font-import-inline')){e.preventDefault();show();}
    });
    if(window.DetailFlowPcFonts?.getStatus?.().source==='windows')document.getElementById('dfOsFontScan').hidden=true;
    renderPackList();
    document.addEventListener('df-pc-fonts-updated',()=>{
      renderPackList();
      const native=window.DetailFlowPcFonts?.getStatus?.().source==='windows';
      const scanButton=document.getElementById('dfOsFontScan');if(scanButton)scanButton.hidden=!!native;
      if(!statusEl)return;
      const pc=window.DetailFlowPcFonts?.getStatus?.();
      if(pc?.count){
        setStatus(pc.source==='windows'?
          `Windows 설치 글꼴 ${pc.count}개 계열이 자동 연결됐습니다. 추가 허용이나 수동 불러오기가 필요하지 않습니다.`:
          pc.source==='cached'?
          `이전에 허용한 PC 설치 글꼴 ${pc.count}개 계열을 자동 복원했습니다. 다시 불러올 필요가 없습니다.`:
          `PC 설치 글꼴 ${pc.count}개 계열을 연결했습니다. 다음 실행에도 목록이 유지됩니다.`);
      }
    });
  }
  window.DetailFlowFontLibrary={packs,initialize,show,hide,families,records,importFiles,fontPackStatus,buildUI};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{buildUI();initialize()});
  else{buildUI();initialize()}
})();
