/* DetailFlow v1.6.14 — folder-style project navigation and local workspace snapshots. */
(()=>{
'use strict';
const host=document.querySelector('[data-module-body="tabs"]');
if(!host)return;
const area=document.createElement('section');area.id='df1614Projects';area.className='df1614-projects';
area.innerHTML=`<div class="df1614-project-title"><strong>▣ 내 프로젝트</strong><small>프로젝트별 작업 탭 폴더</small></div>
 <div class="df1614-project-actions"><button type="button" data-action="detail">＋ 새 상세페이지</button><button type="button" data-action="new">＋ 프로젝트 만들기</button></div>
 <div class="df1614-project-list" id="df1614ProjectList" role="list"></div>
 <p class="df1614-project-note">프로젝트는 브라우저에 자동 보관됩니다. 다른 PC로 옮길 때는 상단의 ‘프로젝트 저장’으로 파일을 내려받으세요.</p>`;
host.insertBefore(area,host.firstChild);
const list=area.querySelector('#df1614ProjectList');
const expanded=new Set();let restoring=false;
function chosenName(defaultName){const name=prompt('프로젝트 이름을 입력하세요',defaultName);return name===null?null:(name.trim().slice(0,60)||defaultName)}
function addProject({detail=false}={}){
 const name=chosenName(detail?'새 상세페이지':'새 프로젝트');if(name===null)return;
 const project=df1614CreateProject(name,{detail});expanded.add(project.id);render();if(detail)window.DF200OpenTemplateModal?.({purpose:'replace',title:'새 상세페이지 · 템플릿 선택',subtitle:'프로젝트를 만들었습니다. 예시 카테고리를 선택하면 해당 프로젝트에 수정 가능한 상세페이지가 생성됩니다.',selectedId:'beauty-minimal'});
}
area.querySelector('[data-action="detail"]').addEventListener('click',()=>addProject({detail:true}));
area.querySelector('[data-action="new"]').addEventListener('click',()=>addProject());
function render(){
 const welcome=document.getElementById('welcomeScreen');
 const target=!state.tabs.length&&welcome?welcome:host;
 if(area.parentElement!==target||target.firstElementChild!==area)target.insertBefore(area,target.firstElementChild);
 list.replaceChildren();
 if(!state.projects.length){const p=document.createElement('p');p.className='df1614-empty';p.textContent='프로젝트를 만들면 작업 탭을 폴더별로 정리할 수 있습니다.';list.append(p);return}
 const frag=document.createDocumentFragment();
 for(const p of state.projects){
  const wrap=document.createElement('div');wrap.className='df1614-project'+(p.id===state.activeProjectId?' is-active':'');wrap.setAttribute('role','listitem');
  const head=document.createElement('div');head.className='df1614-folder-head';
  const open=document.createElement('button');open.type='button';open.className='df1614-folder-open';open.title=`${p.name} 프로젝트 전환`;
  open.textContent=`📁  ${p.name}`;open.addEventListener('click',()=>{expanded.add(p.id);df1614SwitchProject(p.id)});
  const cnt=document.createElement('span');cnt.className='df1614-count';cnt.textContent=String(p.tabs?.length||0);head.append(open,cnt);
  const toggle=document.createElement('button');toggle.type='button';toggle.className='df1614-folder-toggle';toggle.title=expanded.has(p.id)?'폴더 접기':'폴더 펼치기';toggle.textContent=expanded.has(p.id)?'⌃':'⌄';toggle.addEventListener('click',()=>{expanded.has(p.id)?expanded.delete(p.id):expanded.add(p.id);render()});head.append(toggle);
  const rename=document.createElement('button');rename.type='button';rename.title='프로젝트 이름 변경';rename.className='df1614-mini';rename.textContent='✎';rename.addEventListener('click',()=>{const name=chosenName(p.name);if(name===null)return;p.name=name;df1614SyncProject();render()});head.append(rename);
  const remove=document.createElement('button');remove.type='button';remove.title='프로젝트 삭제';remove.className='df1614-mini';remove.textContent='×';remove.addEventListener('click',()=>{
   if(!confirm(`“${p.name}” 프로젝트와 그 안의 작업 탭 ${p.tabs?.length||0}개를 삭제할까요?\n되돌릴 수 없으니 먼저 프로젝트 파일로 저장해 주세요.`))return;
   syncCurrentTab();df1614SyncProject();state.projects=state.projects.filter(x=>x.id!==p.id);expanded.delete(p.id);
   if(p.id===state.activeProjectId){state.activeProjectId=null;state.tabs=[];state.activeTabId=null;state.blocks=[];state.selected=null;if(state.projects.length)df1614SwitchProject(state.projects[0].id);else{switchMode('editor');renderApp()}}
   render();
  });head.append(remove);wrap.append(head);
  if(expanded.has(p.id)){
   const children=document.createElement('div');children.className='df1614-folder-tabs';
   if(!p.tabs?.length){const empty=document.createElement('span');empty.className='df1614-empty-tabs';empty.textContent='작업 탭 없음';children.append(empty)}
   for(const t of p.tabs||[]){const btn=document.createElement('button');btn.type='button';btn.className='df1614-tab-node'+(p.id===state.activeProjectId&&t.id===state.activeTabId?' current':'');btn.textContent=`└ ${t.title}`;btn.title=t.title;btn.addEventListener('click',()=>{if(p.id!==state.activeProjectId)df1614SwitchProject(p.id);activateTab(t.id)});children.append(btn)}
   wrap.append(children);
  }
  frag.append(wrap);
 }
 list.append(frag);
}
function renderApp(){window.render?.()||render();}
window.df1614RenderProjects=render;
// When project files were saved before v1.6.14, this is initialized lazily by first tab creation.
expanded.add(state.activeProjectId);render();

// Browser-local recovery for workspaces with many image-bearing projects. File export remains independent.
const dbName='DetailFlow_Workspace_v1',storeName='snapshots',snapshotKey='last';
function dbOpen(){return new Promise((resolve,reject)=>{
 if(!indexedDB){reject(new Error('IndexedDB 없음'));return}
 const req=indexedDB.open(dbName,1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(storeName))req.result.createObjectStore(storeName)};
 req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
})}
async function writeSnapshot(obj){const db=await dbOpen();return new Promise((resolve,reject)=>{
 const tx=db.transaction(storeName,'readwrite');tx.objectStore(storeName).put(obj,snapshotKey);tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)};
})}
async function readSnapshot(){const db=await dbOpen();return new Promise((resolve,reject)=>{
 const tx=db.transaction(storeName,'readonly'),req=tx.objectStore(storeName).get(snapshotKey);
 req.onsuccess=()=>{db.close();resolve(req.result||null)};req.onerror=()=>{db.close();reject(req.error)};
})}
let lastSerialized='',failed=false,touched=false;
document.addEventListener('pointerdown',()=>{touched=true},{once:true});
async function restore(){
 try{
  const saved=await readSnapshot();if(!saved||!Array.isArray(saved.projects)||!saved.projects.length||touched||state.tabs.length||state.projects.length)return;
  restoring=true;
  df1614RestoreProjects(saved);
  if(saved.settings){const o=saved.settings;state.width=Number(o.width)||860;state.gap=Number(o.gap)||0;state.imageGap=Number(o.imageGap)||12;state.quality=Number(o.quality)||90;}
  lastSerialized=JSON.stringify(saved);
  expanded.add(state.activeProjectId);window.render();
 }catch(e){console.info('브라우저 프로젝트 자동 복원을 사용하지 못했습니다.',e?.message)}finally{restoring=false}
}
async function backup(){
 if(restoring||failed)return;
 try{
  const snapshot={format:'detailflow-workspace',version:1,projects:df1614ProjectSnapshot(),activeProjectId:state.activeProjectId,
   settings:{width:state.width,gap:state.gap,imageGap:state.imageGap,quality:state.quality}};
  const data=JSON.stringify(snapshot);if(lastSerialized===data)return;
  await writeSnapshot(snapshot);lastSerialized=data;
 }catch(e){failed=true;console.warn('프로젝트 자동 보관 불가:',e);const p=area.querySelector('.df1614-project-note');if(p)p.textContent='이 브라우저에서는 자동 보관할 수 없습니다. 상단의 프로젝트 저장 버튼으로 파일을 저장해 주세요.'}
}
restore();setInterval(()=>{if(!document.hidden)backup()},5000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)backup()});
})();
