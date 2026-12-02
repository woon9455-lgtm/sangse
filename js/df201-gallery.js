/* DetailFlow v2.0.1: actual editable-template preview viewer */
(()=>{
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 window.DF201OpenTemplatePreview=function(def){
   document.getElementById('df201PreviewLightbox')?.remove();
   const layer=document.createElement('div');layer.id='df201PreviewLightbox';layer.className='df201-preview-lightbox';
   layer.innerHTML=`<div class="df201-preview-dialog" role="dialog" aria-modal="true" aria-label="${esc(def.title)} 전체 미리보기">
      <header><div><strong>${esc(def.title)}</strong><small>${esc(def.desc)}</small></div><button type="button" aria-label="미리보기 닫기">× 닫기</button></header>
      <div class="df201-preview-scroll"><img src="${esc(def.preview)}" alt="${esc(def.title)} 실제 편집 가능 템플릿 미리보기"></div>
      <footer>미리보기 이미지는 실제 편집 가능한 기본 레이어/블록을 렌더링한 결과입니다. 이미지를 한 장으로 합쳐 가져오지 않습니다.</footer>
   </div>`;
   document.body.append(layer);
   const close=()=>layer.remove();layer.addEventListener('click',e=>{if(e.target===layer)close()});
   layer.querySelector('header button').onclick=close;
 };
})();
