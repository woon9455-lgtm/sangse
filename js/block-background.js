/* v1.6.5.84 - whole block background color, never retouch photos or override manually colored table cells. */
(()=>{
'use strict';
const valid = s => /^#[0-9A-Fa-f]{6}$/.test(String(s||'').trim());
const presets = [
  ['#FFFFFF','흰색'], ['#FFF6E7','아이보리'], ['#FFF0DF','살구'],
  ['#FDECF2','연분홍'], ['#E9F7F2','민트'], ['#EAF3FE','하늘'],
  ['#F2EFFB','연보라'], ['#F2F4F6','연회색'], ['#27394E','네이비']
];
function eligible(b){return !!b&& !['cutoutImage','posterImage','notice'].includes(b.type);}
function subjects(){
 if(state.mode!=='editor'||currentTab()?.type==='myshop'||currentTab()?.type==='notice')return [];
 const ids=[...(state.selectedBlocks||[])];
 if(state.selected&&!ids.includes(state.selected))ids.push(state.selected);
 const found=ids.map(id=>state.blocks.find(b=>b.id===id)).filter(eligible);
 return found.length?found:[];
}
function panel(){return document.getElementById('propertyPanel');}
function currentColor(blocks){
 const values=blocks.map(b=>valid(b.blockFillColor)?b.blockFillColor.toUpperCase():null);
 return values.every(v=>v===values[0])?values[0]:null;
}
function insertPanel(){
 const root=panel(),blocks=subjects();if(!root||!blocks.length)return;
 // Free canvas already has a main background color field, but show the consistent
 // block-wide control as well so it behaves like all other block types.
 root.querySelector('#df84WholeBlockBackground')?.remove();
 const one=blocks.length===1,common=currentColor(blocks),mixed=blocks.length>1&&!blocks.every(b=>(b.blockFillColor||null)===(blocks[0].blockFillColor||null));
 const color=common||'#E9F7F2';
 const wrap=document.createElement('div');wrap.id='df84WholeBlockBackground';wrap.className='df84-whole-block-bg';
 wrap.innerHTML=`<div class="df84-panel-title"><strong>🎨 블록 전체 배경색</strong><span>${one?'선택한 블록':blocks.length+'개 일괄 적용'}</span></div>
  <p>사진이나 표 안의 글자와 셀 색상은 유지하고 블록의 바탕에 포인트를 줍니다.</p>
  <div class="df84-swatches" role="group" aria-label="배경색 빠른 선택">${presets.map(([c,name])=>`<button type="button" data-df84-swatch="${c}" class="df84-swatch${common===c?' is-selected':''}" title="${name}" aria-label="${name}" style="--df84-color:${c}"></button>`).join('')}</div>
  <div class="df84-color-row"><label class="df84-picker-label">색상 직접 선택 <input id="df84BlockFillPicker" type="color" value="${color}"></label><label class="df84-hex-label">HEX 코드 <input id="df84BlockFillHex" type="text" inputmode="text" maxlength="7" spellcheck="false" value="${common||''}" placeholder="#E9F7F2" aria-label="블록 배경 HEX 코드"></label></div>
  <div class="df84-footer"><button type="button" id="df84ClearFill">↺ 기본 배경으로</button><span id="df84Status">${mixed?'선택한 블록들의 배경색이 서로 다릅니다.':common?'배경색 사용 중':'기본 배경 사용 중'}</span></div>
  <small>사진이 블록 전체를 꽉 채우면 뒤의 배경색이 보이지 않을 수 있습니다. 사진 프레임을 좁히면 좌우 바탕색이 나타납니다.</small>`;
 const anchor=root.querySelector('.property-head, .df68-panel > header, .measure-props-header, .measure-property-title');
 if(anchor)anchor.insertAdjacentElement('afterend',wrap);
 else root.insertBefore(wrap,root.firstChild);
 const picker=wrap.querySelector('#df84BlockFillPicker'),hex=wrap.querySelector('#df84BlockFillHex'),status=wrap.querySelector('#df84Status');
 function updateSwatches(value){wrap.querySelectorAll('[data-df84-swatch]').forEach(btn=>btn.classList.toggle('is-selected',btn.dataset.df84Swatch.toUpperCase()===value));}
 function apply(value){
  if(value!==null&&!valid(value)){hex.classList.add('df84-invalid');status.textContent='HEX 코드를 확인해 주세요. 예: #E9F7F2';return}
  const normalized=value?.toUpperCase()||null;
  blocks.forEach(b=>{b.blockFillColor=normalized});
  hex.classList.remove('df84-invalid');hex.value=normalized||'';
  if(normalized)picker.value=normalized;
  status.textContent=normalized?'블록 배경색 적용됨':'기본 배경 복원됨';
  updateSwatches(normalized);
  schedulePreview();
 }
 wrap.querySelectorAll('[data-df84-swatch]').forEach(btn=>btn.addEventListener('click',()=>apply(btn.dataset.df84Swatch)));
 picker.addEventListener('input',()=>apply(picker.value));
 hex.addEventListener('change',()=>apply(hex.value.trim()||null));
 hex.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();hex.blur()}});
 wrap.querySelector('#df84ClearFill').addEventListener('click',()=>apply(null));
}
const prior=window.renderProps;
window.renderProps=function(){const result=prior.apply(this,arguments);insertPanel();return result;};
})();
