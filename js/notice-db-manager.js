/* DetailFlow 상품정보고시 내장 DB 및 업데이트.
   오프라인 HTML에서 실행되므로 fetch()가 아니라 스크립트 내장 데이터로 시작합니다.
   사용자가 직접 업데이트한 내용은 이 브라우저의 IndexedDB(또는 localStorage)에 보관하며
   새 버전/다른 PC로 옮기기 위한 JSON 백업 내보내기를 제공합니다. */
'use strict';
const NOTICE_DB_STORAGE_NAME='detailflow-notice-db-v1';
const NOTICE_DB_STORAGE_KEY='current-products';
const NOTICE_DB_LOCAL_KEY='detailflow.noticeDb.current.v1';
const noticeBundledData=window.DETAILFLOW_NOTICE_BUILTIN||{products:[],exportDate:''};
let noticeDbRows=Array.isArray(noticeBundledData.products)?noticeBundledData.products.slice():[];
let noticeDbCatalogCache=null;
let noticeDbUpdatedAt=noticeBundledData.exportDate||'';
let noticeDbStorageMode='기본 탑재';
let noticeDbLastChange='';
let noticeDbReadyPromise=null;
function noticeDbKeyName(rec){return noticeSetKey(rec?.product_name??rec?.상품명??rec?.name??'')}
function noticeDbStableId(rec){const id=rec?.id;return id===null||id===undefined||id===''?null:String(id)}
function noticeDbNormalizedCatalog(){
 if(!noticeDbCatalogCache){
  noticeDbCatalogCache=noticeDbRows.map(rec=>{
   const p=noticeNormalize(rec);if(!p)return null;
   p.id='notice-db-'+(noticeDbStableId(rec)||('name-'+noticeDbKeyName(rec)));
   return p;
  }).filter(Boolean);
 }
 return noticeDbCatalogCache;
}
function noticeDbLabel(){return `${noticeDbRows.length.toLocaleString('ko-KR')}개 상품 · ${noticeDbStorageMode}`}
function noticeDbStatusHtml(){
 const date=noticeDbUpdatedAt?String(noticeDbUpdatedAt).slice(0,10):'날짜 정보 없음';
 const last=noticeDbLastChange?` · ${noticeDbLastChange}`:'';
 return `<strong>내장 상품 DB ${(noticeDbRows.length).toLocaleString('ko-KR')}개</strong><small>기준: ${date} · ${noticeDbStorageMode}${last}</small>`;
}
function noticeDbAttachToBlock(block){
 if(!block||block.type!=='notice')return;
 const cat=noticeDbNormalizedCatalog();
 if(block.catalog!==cat){
  block.catalog=cat;block.sourceFile='내장 상품정보고시 DB';
  if(block.sets?.length)noticeAutoMatchAll(block);
 }
}
function noticeDbRefreshAllTabs(){
 for(const t of state.tabs||[])if(t.type==='notice')for(const b of t.blocks||[])if(b.type==='notice'){
  b.catalog=null;
  noticeDbAttachToBlock(b);
 }
 if(currentTab()?.type==='notice'){
  renderNoticeProps();schedulePreview();
 }
}
function noticeDbMerge(current,incoming){
 const result=current.map(rec=>({...rec}));
 const idMap=new Map(), nameMap=new Map();
 result.forEach((r,i)=>{const id=noticeDbStableId(r),name=noticeDbKeyName(r);if(id!==null)idMap.set(id,i);if(name&&!nameMap.has(name))nameMap.set(name,i)});
 const summary={added:0,changed:0,unchanged:0,skipped:0};
 for(const raw of incoming){
  if(!raw||typeof raw!=='object'||Array.isArray(raw)){summary.skipped++;continue}
  const rec={...raw},name=noticeDbKeyName(rec);if(!name){summary.skipped++;continue}
  const id=noticeDbStableId(rec);
  let pos=id!==null&&idMap.has(id)?idMap.get(id):null;
  if(pos===null&&nameMap.has(name))pos=nameMap.get(name);
  if(pos===null){
   const index=result.length;result.push(rec);summary.added++;
   if(id!==null)idMap.set(id,index);nameMap.set(name,index);
  }else{
   const prev=result[pos];
   // 누락된 필드는 유지하고, 업데이트 파일에 명시된 값만 덮어씁니다.
   const merged={...prev,...rec};
   const keys=new Set([...Object.keys(prev),...Object.keys(merged)]);
   const changed=[...keys].some(k=>JSON.stringify(prev[k])!==JSON.stringify(merged[k]));
   if(changed)summary.changed++;else summary.unchanged++;
   result[pos]=merged;
   if(id!==null)idMap.set(id,pos);
   nameMap.set(name,pos);
  }
 }
 return {products:result,summary};
}
function noticeDbOpenStore(){
 return new Promise((resolve,reject)=>{
  if(typeof indexedDB==='undefined')return reject(new Error('IndexedDB를 사용할 수 없습니다.'));
  let req;try{req=indexedDB.open(NOTICE_DB_STORAGE_NAME,1)}catch(err){return reject(err)}
  req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains('store'))db.createObjectStore('store')};
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error||new Error('DB를 열 수 없습니다.'));
 });
}
async function noticeDbReadStored(){
 try{
  const db=await noticeDbOpenStore();
  try{
   const val=await new Promise((resolve,reject)=>{const tx=db.transaction('store','readonly'),req=tx.objectStore('store').get(NOTICE_DB_STORAGE_KEY);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
   if(val&&Array.isArray(val.products)){noticeDbStorageMode='브라우저에 저장됨';return val}
  }finally{db.close()}
 }catch(err){console.warn('상품정보고시 IndexedDB 읽기 실패',err)}
 try{const raw=localStorage.getItem(NOTICE_DB_LOCAL_KEY);if(raw){const d=JSON.parse(raw);if(Array.isArray(d.products)){noticeDbStorageMode='브라우저에 저장됨';return d}}}catch(err){console.warn('상품정보고시 localStorage 읽기 실패',err)}
 return null;
}
async function noticeDbStoreUpdated(data){
 try{
  const db=await noticeDbOpenStore();
  try{
   await new Promise((resolve,reject)=>{const tx=db.transaction('store','readwrite');tx.objectStore('store').put(data,NOTICE_DB_STORAGE_KEY);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});
  }finally{db.close()}
  return '브라우저에 저장됨';
 }catch(err){console.warn('상품정보고시 IndexedDB 저장 실패',err)}
 try{localStorage.setItem(NOTICE_DB_LOCAL_KEY,JSON.stringify(data));return '브라우저에 저장됨'}
 catch(err){console.warn('상품정보고시 localStorage 저장 실패',err);return '현재 실행 중에만 적용됨 (DB 백업 필요)'}
}
async function noticeDbInit(){
 if(noticeDbReadyPromise)return noticeDbReadyPromise;
 noticeDbReadyPromise=(async()=>{
  const saved=await noticeDbReadStored();
  if(saved){
   // 프로그램에 새로 탑재한 상품도 유지하면서 사용자 업데이트를 다시 적용합니다.
   const merged=noticeDbMerge(noticeDbRows,saved.products);
   noticeDbRows=merged.products;
   noticeDbUpdatedAt=saved.exportDate||noticeDbUpdatedAt;
   noticeDbCatalogCache=null;
  }
  noticeDbRefreshAllTabs();
  return noticeDbRows.length;
 })();
 return noticeDbReadyPromise;
}
async function noticeDbReadIncoming(file){
 const name=file.name.toLowerCase();
 if(name.endsWith('.json')){
  const data=JSON.parse(await file.text());
  const products=noticeExtractRows(data);
  if(!products.length)throw new Error('상품정보고시 DB 제품 목록을 찾을 수 없습니다. 회사 사이트의 JSON 백업을 선택해 주세요.');
  return products;
 }
 if(/\.(xls|xlsx|csv)$/.test(name)){
  const wb=await readWorkbook(file),parsed=noticeParseWorkbook(wb);
  return parsed.items.map(p=>({product_name:p.name,product_info:p.info}));
 }
 throw new Error('JSON, XLS, XLSX, CSV 파일만 업데이트할 수 있습니다.');
}
async function noticeUpdateDatabase(file){
 if(!file)return;
 const load=busy('상품 DB 업데이트 확인',file.name);
 try{
  await noticeDbInit();
  const incoming=await noticeDbReadIncoming(file);
  const result=noticeDbMerge(noticeDbRows,incoming);
  const {added,changed,unchanged,skipped}=result.summary;
  const msg=`파일: ${file.name}\n신규 ${added}개 / 수정 ${changed}개 / 동일 ${unchanged}개 / 건너뜀 ${skipped}개\n업데이트 후 총 ${result.products.length}개 상품\n\n기존에 있지만 파일에 없는 상품은 삭제하지 않습니다. 적용하시겠습니까?`;
  load.close();
  if(!confirm(msg))return;
  const save=busy('상품 DB 업데이트 저장',`${result.products.length}개 상품을 저장하는 중입니다.`);
  try{
   const timestamp=new Date().toISOString();
   const record={products:result.products,exportDate:timestamp,updatedFrom:file.name};
   const storage=await noticeDbStoreUpdated(record);
   noticeDbRows=result.products;noticeDbUpdatedAt=timestamp;noticeDbStorageMode=storage;
   noticeDbLastChange=`신규 ${added} · 수정 ${changed}`;
   noticeDbCatalogCache=null;
   noticeDbRefreshAllTabs();
   const warning=storage.startsWith('현재 실행')?' 브라우저 저장이 제한되어 있으므로 [DB 백업 저장]을 사용해 주세요.':'';
   toast(`DB 업데이트 완료: 총 ${noticeDbRows.length}개 (신규 ${added}, 수정 ${changed}).${warning}`,storage.startsWith('현재 실행')?'error':'success');
  }finally{save.close()}
 }catch(err){console.error(err);toast('DB 업데이트 실패: '+err.message,'error');load.close()}
}
function noticeDownloadDBBackup(){
 const obj={version:'4.0.0',exportDate:new Date().toISOString(),data:{products:noticeDbRows}};
 const blob=new Blob([JSON.stringify(obj,null,2)],{type:'application/json;charset=utf-8'});
 downloadBlob(blob,`상품정보고시_DB_백업_${new Date().toISOString().slice(0,10)}.json`);
 toast(`${noticeDbRows.length}개 상품의 최신 DB 백업을 저장했습니다.`,'success');
}
