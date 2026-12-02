/* DetailFlow v1.6.5.56 — paired HEX inputs for every native color control. */
(()=>{'use strict';
 const pairs=new WeakMap();
 const normalise=value=>{let x=String(value||'').trim();if(x[0]!=='#')x='#'+x;
   if(/^#[\da-f]{3}$/i.test(x))x='#'+[...x.slice(1)].map(v=>v+v).join('');
   return /^#[\da-f]{6}$/i.test(x)?x.toUpperCase():null;};
 function enhance(root=document){
   const colors=(root.matches?.('input[type="color"]')?[root]:[...root.querySelectorAll('input[type="color"]')]);
   for(const color of colors){if(pairs.has(color)||color.hasAttribute('data-no-hex'))continue;
     const hex=document.createElement('input');hex.type='text';hex.inputMode='text';hex.maxLength=7;
     hex.className='df-hex-input';hex.setAttribute('aria-label','HEX 색상 코드 직접 입력');
     hex.spellcheck=false;hex.title='색상 코드 입력 (예: #FF6600)';hex.placeholder='#RRGGBB';hex.value=normalise(color.value)||'#000000';
     hex.dataset.dfHex='1';color.insertAdjacentElement('afterend',hex);pairs.set(color,hex);
     color.addEventListener('input',()=>{if(document.activeElement!==hex)hex.value=normalise(color.value)||hex.value;});
     color.addEventListener('change',()=>{if(document.activeElement!==hex)hex.value=normalise(color.value)||hex.value;});
     const apply=()=>{const valid=normalise(hex.value);hex.classList.toggle('df-hex-invalid',!valid);
       if(!valid)return false;hex.value=valid;if(color.value.toUpperCase()!==valid){color.value=valid;
         color.dispatchEvent(new Event('input',{bubbles:true}));color.dispatchEvent(new Event('change',{bubbles:true}));
       }return true;};
     hex.addEventListener('input',()=>{if(normalise(hex.value))apply();else hex.classList.add('df-hex-invalid');});
     hex.addEventListener('change',apply);
     hex.addEventListener('blur',()=>{if(!apply()){hex.value=normalise(color.value)||'#000000';hex.classList.remove('df-hex-invalid');}});
     hex.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();apply();hex.blur();}});
   }
 }
 let pending=false;
 const schedule=()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;enhance();});};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{enhance();new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});});
 else{enhance();new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});}
})();