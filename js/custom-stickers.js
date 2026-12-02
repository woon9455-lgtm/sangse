/* DetailFlow custom-image emoticon library (PNG/GIF/WEBP/JPG). Stored in project. */
(()=>{
 'use strict';
 const el=(tag,attrs={})=>{const node=document.createElement(tag);for(const [key,val] of Object.entries(attrs))node.setAttribute(key,String(val));return node};
 const library=()=>{if(!Array.isArray(state.customStickers))state.customStickers=[];return state.customStickers};
 let onInsert=null;
 const overlay=el('div',{id:'dfCustomStickerModal',class:'df-sticker-modal hidden',role:'dialog','aria-modal':'true','aria-label':'내 이모티콘 라이브러리'});
 overlay.innerHTML=`<div class="df-sticker-dialog"><div class="df-sticker-head"><div><strong>내 이모티콘 · 이미지 스티커</strong><p>PNG · GIF · WEBP · JPG를 불러와 프로젝트에 등록할 수 있습니다.</p></div><button type="button" data-sticker-close>× 닫기</button></div><div class="df-sticker-commands"><button type="button" data-sticker-upload>＋ 이모티콘 등록</button><span>GIF는 미리보기·HTML에서 재생되고 JPG에서는 정지 이미지로 출력됩니다.</span><input id="dfStickerFileInput" type="file" accept=".png,.gif,.webp,.jpg,.jpeg,image/png,image/gif,image/webp,image/jpeg" multiple hidden></div><div id="dfStickerGrid" class="df-sticker-grid"></div><div class="df-sticker-foot">등록한 이모티콘은 프로젝트 저장 파일에 포함됩니다. 이미지 저작권을 확인해 주세요.</div></div>`;
 document.body.append(overlay);
 const grid=overlay.querySelector('#dfStickerGrid'),fileInput=overlay.querySelector('#dfStickerFileInput');
 const uid=()=>Math.random().toString(36).slice(2,10);
 const close=()=>{overlay.classList.add('hidden');onInsert=null};
 const render=()=>{
  const stickers=library();grid.replaceChildren();
  if(!stickers.length){const empty=el('p',{class:'df-sticker-empty'});empty.textContent='등록된 이모티콘이 없습니다. + 이모티콘 등록으로 시작하세요.';grid.append(empty);return}
  for(const st of stickers){const item=el('div',{class:'df-sticker-item'}),btn=el('button',{type:'button',title:`${st.name} 삽입`}),img=el('img',{src:st.src,alt:st.name,loading:'lazy'}),title=el('small');title.textContent=st.name;btn.append(img,title);btn.addEventListener('click',()=>{if(typeof onInsert==='function'){onInsert({...st});close()}});
   const del=el('button',{type:'button',class:'df-sticker-remove',title:'라이브러리에서 삭제'});del.textContent='×';del.addEventListener('click',()=>{if(confirm('라이브러리에서 이모티콘을 삭제할까요? 이미 배치된 이미지의 원본은 유지됩니다.')){state.customStickers=library().filter(x=>x.id!==st.id);render()}});
   item.append(btn,del);grid.append(item)
  }
 };
 const read=async file=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(new Error('파일 읽기 실패'));r.readAsDataURL(file)});
 fileInput.addEventListener('change',async()=>{
  let count=0;for(const file of Array.from(fileInput.files||[])){
   if(!/\.(png|gif|webp|jpe?g)$/i.test(file.name)||!/image\/(png|gif|webp|jpeg)/.test(file.type))continue;
   if(file.size>2*1024*1024){alert(file.name+'은(는) 2MB를 넘습니다. 용량을 줄여 등록해 주세요.');continue}
   if(library().length>=60){alert('프로젝트당 최대 60개까지 등록할 수 있습니다.');break}
   try{library().push({id:'st_'+uid(),name:file.name,src:await read(file),type:file.type});count++}catch(e){console.warn(e)}
  }fileInput.value='';render();if(count)overlay.querySelector('.df-sticker-foot').textContent=count+'개 등록 완료 · 프로젝트 저장 시 함께 저장됩니다.';
 });
 overlay.querySelector('[data-sticker-upload]').addEventListener('click',()=>fileInput.click());
 overlay.querySelector('[data-sticker-close]').addEventListener('click',close);
 overlay.addEventListener('click',e=>{if(e.target===overlay)close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!overlay.classList.contains('hidden')){e.stopPropagation();close()}});
 window.DetailFlowStickers={open(callback){onInsert=callback;render();overlay.classList.remove('hidden')},get(id){return library().find(s=>s.id===id)||null},list:library,close};
})();
