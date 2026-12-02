/* DetailFlow v1.6.5.35: measurement multi-select typography palette */
(()=>{
 'use strict';
 const root=document.getElementById('editorView');
 if(!root)return;
 const palette=document.createElement('section');
 palette.id='dfFloatingTextTools';palette.className='df-floating-text-tools hidden';
 palette.setAttribute('aria-label','텍스트 글자 서식 도구');
 palette.innerHTML=`
  <div id="dfTextToolHeader" class="df-text-tool-head"><span class="df-tool-grip">⠿</span><strong>텍스트 글자 서식</strong><span class="df-tool-sub">드래그 이동</span><button type="button" id="dfTextToolDock" aria-label="서식 도구 접기" title="오른쪽 경계로 접기">×</button></div>
  <div class="df-tool-body">
   <label class="df-ms-font-label df-font-field">글꼴 · 미리보기<select id="dfToolFont" aria-label="선택한 글자 글꼴" class="df-native-font-hidden"></select><button type="button" id="dfFontPreviewToggle" class="df-font-preview-toggle" title="미리보기 글꼴 목록 열기"><span id="dfFontPreviewName">기본 고딕</span><span aria-hidden="true">⌄</span></button></label>
   <div id="dfFontPreviewPopup" class="df-font-preview-popup hidden" aria-label="글꼴 미리보기 목록"><div class="df-font-popup-head"><input type="search" id="dfFontPreviewSearch" placeholder="글꼴 검색" aria-label="글꼴 검색"><button type="button" id="dfFontRefreshPc" title="내 PC 설치 글꼴 가져오기">PC 글꼴</button></div><div id="dfFontPreviewList" class="df-font-preview-list"></div><p class="df-font-popup-note">설치된 글꼴을 미리 볼 수 있습니다.</p></div>
   <label id="df75DesignTextBox" class="df75-layer-text-box hidden">텍스트 내용 · Enter 줄바꿈<textarea id="df75LayerTextArea" rows="3" placeholder="텍스트 입력"></textarea></label>
   <div class="df-ms-style-row"><label>크기(px)<input type="number" id="dfToolSize" min="8" max="180" step="1" value="28"></label><label>굵기<select id="dfToolWeight" aria-label="Light Regular Bold 등 글꼴 굵기"></select></label></div>
   <div class="df-ms-style-row df-line-spacing-row"><label>행간 (배수)<input type="number" id="dfToolLineHeight" min="0.8" max="3" step="0.05" value="1.65" aria-label="줄 간격"></label><label>자간 (px)<input type="number" id="dfToolLetterSpacing" min="-5" max="20" step="0.1" value="0" aria-label="글자 간격"></label></div>
   <span class="df-weight-live-sample df-visually-hidden" id="dfFontLiveSample" aria-hidden="true">가나다 Aa</span>
   <div class="df-ms-color-row"><label>글자 색<input type="color" id="dfToolColor" value="#283c4e"></label><button type="button" id="dfToolUnderline" title="선택한 글자에 밑줄" aria-pressed="false"><u>U</u> 밑줄</button></div>
   <div class="df-ms-align-block" id="dfToolAlignRow"><div class="df-ms-align-label">글자 정렬 · 들여쓰기</div><div class="df-tool-align-buttons" role="group" aria-label="텍스트 블록 정렬"><button type="button" data-df-align="left" title="왼쪽 정렬" aria-pressed="false">왼쪽</button><button type="button" data-df-align="center" title="가운데 정렬" aria-pressed="true">가운데</button><button type="button" data-df-align="right" title="오른쪽 정렬" aria-pressed="false">오른쪽</button><button type="button" data-df-align="justify" title="양쪽 맞춤 (여러 줄 문단)" aria-pressed="false">양쪽 맞춤</button></div><label class="df-toolbar-indent">첫 줄 들여쓰기(px)<input id="dfToolTextIndent" type="number" min="0" max="160" step="1" value="0"></label></div>
  </div>`;
 const stickerControl=document.createElement('button');stickerControl.type='button';stickerControl.className='df-sticker-trigger';stickerControl.textContent='＋ 내 이모티콘 · PNG / GIF';palette.querySelector('.df-tool-body')?.append(stickerControl);
 stickerControl.addEventListener('click',()=>window.DetailFlowStickers?.open(st=>{const b=state.blocks?.find(x=>x.id===state.selected);if(!b)return;if(b.type==='text'){if(!Array.isArray(b.inlineStickers))b.inlineStickers=[];b.inlineStickers.push({id:st.id,src:st.src,name:st.name});if(b.textMode==='direct'&&b.directAutoFit!==false)directFitText(b);schedulePreview();const hint=document.getElementById('dfToolHint');if(hint)hint.textContent='텍스트 아래에 이모티콘 이미지가 추가되었습니다.';}else{const block={id:uid(),type:'image',name:'이모티콘 · '+st.name,src:st.src,filename:st.name,frameWidth:96,frameHeight:96,fit:'contain',zoom:100,panX:0,panY:0};const idx=state.blocks.findIndex(x=>x.id===b.id);state.blocks.splice(idx+1,0,block);state.selected=block.id;renderList();renderProps();schedulePreview();}}));
 const symbols=document.getElementById('textSymbols');
 if(symbols)palette.append(symbols);
 const toolHint=document.createElement('p');toolHint.id='dfToolHint';toolHint.className='df-ms-toolbar-hint';toolHint.textContent='선택한 문구에 적용 · 자동 저장';palette.append(toolHint);
 document.body.append(palette);
 const dock=document.createElement('button');dock.id='dfTextToolDockButton';dock.className='df-text-tool-dock hidden';dock.type='button';dock.title='텍스트 글자 서식 다시 열기';dock.setAttribute('aria-label','텍스트 서식 도구 열기');dock.textContent='T';document.body.append(dock);
 const fontSel=document.getElementById('dfToolFont');
 const size=document.getElementById('dfToolSize');
 const layerTextBox=document.getElementById('df75DesignTextBox'),layerTextArea=document.getElementById('df75LayerTextArea');
 const designLayer=b=>window.DF68?.designTextLayer?.(b)||null;
 const lineHeightInput=document.getElementById('dfToolLineHeight');
 const letterSpacingInput=document.getElementById('dfToolLetterSpacing');
 const indentInput=document.getElementById('dfToolTextIndent');
 const weightSel=document.getElementById('dfToolWeight');
 const previewBtn=document.getElementById('dfFontPreviewToggle');
 const popup=document.getElementById('dfFontPreviewPopup');
 const previewName=document.getElementById('dfFontPreviewName');
 const previewSearch=document.getElementById('dfFontPreviewSearch');
 const previewList=document.getElementById('dfFontPreviewList');
 const liveSample=document.getElementById('dfFontLiveSample');
 const color=document.getElementById('dfToolColor');
 const underline=document.getElementById('dfToolUnderline');
 const hint=document.getElementById('dfToolHint');
 const alignRow=document.getElementById('dfToolAlignRow');
 const alignButtons=[...palette.querySelectorAll('[data-df-align]')];
 function syncAlign(b){const enabled=['text','table','gallery'].includes(b?.type)||!!(b?.type==='designCanvas'&&designLayer(b));alignRow.classList.toggle('hidden',!enabled);const t=locateLastEditor();const fmt=b?.type==='designCanvas'?(designLayer(b)?.align||'center'):b?.type==='table'&&t?.matches?.('.df-table-cell-edit')?window.dfTableEffectiveCellStyle?.(b,Number(t.dataset.dfRow),Number(t.dataset.dfCol))?.align:b?.type==='gallery'?(t?.matches?.('.df-gallery-title-edit')?(window.dfGalleryEffectiveTitleStyle?.(b)?.align||'center'):(t?.matches?.('.df-gallery-badge-edit')?(window.dfGalleryEffectiveBadgeStyle?.(b,t.dataset.galleryItem)?.align||'left'):(b?.displayFields?.find(f=>f.id===t?.dataset.galleryField)?.format?.align||b?.galleryTextAlign))):b?.align;alignButtons.forEach(btn=>{const pressed=enabled&&btn.dataset.dfAlign===(fmt||(b?.type==='text'?'center':b?.type==='gallery'?'left':'center'));btn.setAttribute('aria-pressed',String(pressed));btn.classList.toggle('active',pressed)});}
 let lastTarget=null,lastRange=null,docked=false,userMoved=false;
 // A palette click changes focus and a preview redraw replaces the editable node.
 // Store a stable model location so formatting can still find the current editor.
 let editorContext=null;
 function locateLastEditor(){
  if(lastTarget?.isConnected)return lastTarget;
  if(!editorContext||state.selected!==editorContext.blockId)return null;
  const wrapper=[...document.querySelectorAll('#previewPaper .preview-unit')].find(el=>el.dataset.blockId===editorContext.blockId);
  if(!wrapper)return null;
  let target=null;
  if(editorContext.cellKey){target=[...wrapper.querySelectorAll('.df-table-cell-edit')].find(el=>el.dataset.dfTableCell===editorContext.cellKey)||null;}
  else if(editorContext.editorClass==='df-gallery-title-edit'){target=wrapper.querySelector('.df-gallery-title-edit')}
  else if(editorContext.editorClass==='df-gallery-badge-edit'&&editorContext.galleryItemId){target=[...wrapper.querySelectorAll('.df-gallery-badge-edit')].find(el=>el.dataset.galleryItem===editorContext.galleryItemId)||null}
  else if(editorContext.layerId){target=[...wrapper.querySelectorAll('.df75-design-text-editor')].find(el=>el.dataset.layerId===editorContext.layerId)||null}
  else if(editorContext.galleryFieldId&&editorContext.galleryItemId){
   target=[...wrapper.querySelectorAll('.df-gallery-field-edit')].find(el=>el.dataset.galleryField===editorContext.galleryFieldId&&el.dataset.galleryItem===editorContext.galleryItemId)||null;
  }else if(editorContext.editorClass){target=wrapper.querySelector('.'+editorContext.editorClass)}
  if(target){lastTarget=target;lastRange=null;}
  return target;
 }

 let measureSelection=null;
 const getMeasureGroup=()=>{
  const b=state.blocks?.find(b=>b.id===state.selected);
  if(b?.type!=='measure'||measureSelection?.blockId!==b.id)return null;
  const ids=(b.selectedMeasureIds||[]).filter(id=>b.lines?.some(l=>l.id===id));
  return ids.length?{b,ids}:null;
 };

 const selectedTextBlock=()=>{if(state.mode!=='editor'||root.classList.contains('hidden'))return false;const b=state.blocks?.find(b=>b.id===state.selected);return b?.type==='text'||(b?.type==='designCanvas'&&!!designLayer(b))||!!getMeasureGroup()||(['table','gallery','measure'].includes(b?.type)&&!!locateLastEditor()&&lastTarget?.matches?.('.df-table-cell-edit,.df-gallery-field-edit,.df-gallery-title-edit,.df-gallery-badge-edit,.df-measure-edit'))};
 const textEditorTarget=t=>!!t&&(isRich(t)||t.id==='propText'||t.matches?.('.df-table-cell-edit,.df-gallery-field-edit,.df-gallery-title-edit,.df-gallery-badge-edit,.df-measure-edit,.df75-design-text-editor'));
 function isEditable(t){return !!t&&(t.isContentEditable||t.matches?.('textarea:not([readonly]),input:not([type=number]):not([type=color]):not([type=range]):not([type=checkbox]):not([type=button]):not([type=file]):not([readonly])'))}
 function isRich(t){return !!t?.closest?.('[data-rich-editor="true"]')}
 function inCanvas(t){return !!t?.closest?.('#editorView')}
 function activeBlockFor(t){const wrapper=t?.closest?.('.preview-unit');const id=wrapper?.dataset.blockId;return (id?state.blocks.find(b=>b.id===id):null)||(typeof activeBlock==='function'?activeBlock():null)}
 const knownWeightLabels=[[100,'Thin'],[200,'ExtraLight'],[300,'Light'],[400,'Regular'],[500,'Medium'],[600,'SemiBold'],[700,'Bold'],[800,'ExtraBold'],[900,'Black']];
 function supportedWeights(family){
  if(/kopub/i.test(family))return [300,500,700];
  return knownWeightLabels.map(x=>x[0]);
 }
 function cleanFontLabel(raw){return String(raw||'').replace(/ · (등록됨|PC 설치 시 사용|ZIP 등록 필요).*$/,'').trim()}
 function weightName(value){return knownWeightLabels.find(x=>x[0]===Number(value))?.[1]||'Regular'}
 function currentWeight(){return Number(weightSel?.value)||600}
 function syncFontPreview(){
  const family=fontSel.value||'default';const found=Array.from(fontSel.options).find(o=>o.value===family);
  previewName.textContent=cleanFontLabel(found?.textContent||family.replace(/^pcfont:/,''));
  previewName.style.fontFamily=typeof resolveFont==='function'?resolveFont(family):'sans-serif';
  previewName.style.fontWeight=String(currentWeight());
  liveSample.style.fontFamily=typeof resolveFont==='function'?resolveFont(family):'sans-serif';
  liveSample.style.fontWeight=String(currentWeight());
 }
 function fillWeights(value){
  const family=(fontSel.value||'').replace(/^pcfont:/,'');const supported=supportedWeights(family);
  const requested=Number(value)||600;
  weightSel.innerHTML=knownWeightLabels.filter(([w])=>supported.includes(w)).map(([w,label])=>`<option value="${w}">${label}</option>`).join('');
  weightSel.value=String(supported.includes(requested)?requested:supported.reduce((a,b)=>Math.abs(b-requested)<Math.abs(a-requested)?b:a));
  syncFontPreview();
 }
 function previewFamilies(){
  const found=new Map();
  for(const group of Array.from(fontSel.querySelectorAll('optgroup'))){for(const option of Array.from(group.querySelectorAll('option'))){if(!found.has(option.value))found.set(option.value,{value:option.value,label:cleanFontLabel(option.textContent),category:group.label})}}
  for(const option of Array.from(fontSel.children).filter(x=>x.tagName==='OPTION'))if(!found.has(option.value))found.set(option.value,{value:option.value,label:cleanFontLabel(option.textContent),category:'선택한 글꼴'});
  return Array.from(found.values());
 }
 function renderFontPreviewList(){
  const term=previewSearch.value.trim().toLocaleLowerCase('ko');
  const opts=previewFamilies().filter(x=>!term||(x.label+' '+x.value).toLocaleLowerCase('ko').includes(term));
  previewList.innerHTML='';let previous='';
  for(const item of opts){
   if(item.category!==previous){const heading=document.createElement('div');heading.className='df-font-group-title';heading.textContent=item.category;previewList.append(heading);previous=item.category}
   const btn=document.createElement('button');btn.type='button';btn.className='df-font-choice'+(item.value===fontSel.value?' active':'');
   const name=document.createElement('span');name.className='df-font-choice-name';name.textContent=item.label;
   const sample=document.createElement('span');sample.className='df-font-choice-sample';sample.textContent='쇼핑몰 상품 정보 0123 Aa';sample.style.fontFamily=typeof resolveFont==='function'?resolveFont(item.value):'sans-serif';sample.style.fontWeight=String(currentWeight());
   btn.append(name,sample);
   btn.addEventListener('click',()=>{fontSel.value=item.value;fontSel.dispatchEvent(new Event('change',{bubbles:true}));fillWeights(currentWeight());popup.classList.add('hidden');syncFontPreview()});
   previewList.append(btn);
  }
  if(!opts.length)previewList.textContent='검색 결과가 없습니다.';
 }
 previewBtn.addEventListener('click',()=>{const willOpen=popup.classList.contains('hidden');popup.classList.toggle('hidden',!willOpen);if(willOpen){previewSearch.value='';renderFontPreviewList();previewSearch.focus()}});
 previewSearch.addEventListener('input',renderFontPreviewList);
 document.getElementById('dfFontRefreshPc').addEventListener('click',async()=>{
  if(typeof requestPcFonts==='function'&&await requestPcFonts()){fillFonts();renderFontPreviewList()}
 });
 document.addEventListener('pointerdown',e=>{if(!popup.classList.contains('hidden')&&!popup.contains(e.target)&&!previewBtn.contains(e.target))popup.classList.add('hidden')},true);
 function fillFonts(){
  const previous=fontSel.value||'default';
  if(typeof fontOptions==='function')fontSel.innerHTML=fontOptions(previous);
  else fontSel.innerHTML='<option value="default">기본 고딕</option><option value="pcfont:Arial">Arial</option>';
  if(previous&&!Array.from(fontSel.options).some(o=>o.value===previous)){fontSel.add(new Option(previous,previous))}
  fontSel.value=previous;
  if(weightSel.options.length)syncFontPreview();
 }
 function positionDefault(){
  const editor=root.getBoundingClientRect(),right=document.querySelector('.right-pane')?.getBoundingClientRect();
  const w=palette.offsetWidth||320;
  // Prefer the editable center area, never obstruct the properties panel.
  const rightEdge=right?.left||window.innerWidth-320;
  const posX=Math.min(rightEdge-w-12,Math.max(editor.left+8,rightEdge-w-32));
  palette.style.left=Math.max(5,Math.min(window.innerWidth-w-5,posX))+'px';
  const h=palette.offsetHeight||350;
  palette.style.top=Math.max(8,Math.min(window.innerHeight-Math.min(h,window.innerHeight-12)-8,editor.top+105))+'px';
 }
 function updateDockPosition(){const handle=document.getElementById('propertyResizeHandle')?.getBoundingClientRect();const edge=handle?.left||window.innerWidth-380;dock.style.left=Math.max(40,edge-16)+'px';dock.style.top=Math.max(120,Math.min(window.innerHeight-75,root.getBoundingClientRect().top+245))+'px';}
 function hideAll(){palette.classList.add('hidden');dock.classList.add('hidden');const picker=document.getElementById('textSymbolPicker');if(picker&&!picker.classList.contains('hidden'))document.getElementById('symbolDismiss')?.click();}
 function show(){if(!selectedTextBlock()){hideAll();return}if(docked){palette.classList.add('hidden');dock.classList.remove('hidden');updateDockPosition();return}dock.classList.add('hidden');palette.classList.remove('hidden');if(!userMoved)requestAnimationFrame(positionDefault)}
 function hideDock(){docked=true;palette.classList.add('hidden');dock.classList.remove('hidden');updateDockPosition();const picker=document.getElementById('textSymbolPicker');if(picker&&!picker.classList.contains('hidden'))document.getElementById('symbolDismiss')?.click()}
 function undock(){docked=false;if(!selectedTextBlock()){hideAll();return}dock.classList.add('hidden');palette.classList.remove('hidden');if(!userMoved)positionDefault()}
 dock.addEventListener('click',e=>{e.stopPropagation();undock()});
 document.getElementById('dfTextToolDock').onclick=()=>hideDock();
 // Preserve caret and DOM range when the user interacts with the toolbar.
 document.addEventListener('pointerdown',e=>{
  if(palette.contains(e.target)){
   if(lastTarget?.isContentEditable){const sel=window.getSelection();if(sel?.rangeCount&&lastTarget.contains(sel.getRangeAt(0).commonAncestorContainer))lastRange=sel.getRangeAt(0).cloneRange()}
   window.__dfToolbarHold=true;
  }else window.__dfToolbarHold=false;
 },true);
 document.addEventListener('pointerup',()=>setTimeout(()=>{window.__dfToolbarHold=false},180));
 document.getElementById('dfTextToolHeader').addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('button'))return;
  e.preventDefault();const left=parseFloat(palette.style.left)||0,top=parseFloat(palette.style.top)||0,sx=e.clientX,sy=e.clientY,head=e.currentTarget;
  head.setPointerCapture(e.pointerId);head.classList.add('dragging');
  const move=ev=>{palette.style.left=Math.max(5,Math.min(window.innerWidth-palette.offsetWidth-5,left+ev.clientX-sx))+'px';palette.style.top=Math.max(5,Math.min(window.innerHeight-palette.offsetHeight-5,top+ev.clientY-sy))+'px';userMoved=true};
  const end=()=>{head.classList.remove('dragging');head.removeEventListener('pointermove',move);head.removeEventListener('pointerup',end);head.removeEventListener('pointercancel',end)};
  head.addEventListener('pointermove',move);head.addEventListener('pointerup',end);head.addEventListener('pointercancel',end);
 });
 function syncBlockStyle(b){
  if(!b)return;
  const design=b.type==='designCanvas'?designLayer(b):null;
  layerTextBox.classList.toggle('hidden',!design);
  if(design){layerTextArea.value=design.text||'';}
  const source=design?{...design,textColor:design.color}:b;
  fillFonts();size.value=source.fontSize||28;lineHeightInput.value=Number(source.lineHeight)||1.65;letterSpacingInput.value=Number(source.letterSpacing)||0;indentInput.value=Number(source.textIndent)||0;syncAlign(b);
  const v=source.fontFamily||'default';
  if(![...fontSel.options].some(o=>o.value===v))fontSel.add(new Option(v,v));
  fontSel.value=v;fillWeights(source.fontWeight||600);color.value=/^#[0-9a-f]{6}$/i.test(source.textColor)?source.textColor:'#283c4e';
 }
 function invalidateTarget(){lastTarget=null;lastRange=null;editorContext=null;try{symbolTarget=null;symbolRange=null}catch{}}
 window.dfMeasureToolbarSelectionChanged=(b)=>{
  if(!b||state.selected!==b.id||b.type!=='measure')return;
  const ids=(b.selectedMeasureIds||[]).filter(id=>b.lines?.some(line=>line.id===id));
  if(!ids.length){window.dfMeasureToolbarClearSelection(b);return}
  measureSelection={blockId:b.id};
  invalidateTarget();
  const first=b.lines.find(l=>l.id===ids[0]);
  fillFonts();
  const font=first.fontFamily||b.fontFamily||'default';
  if(![...fontSel.options].some(option=>option.value===font))fontSel.add(new Option(font,font));
  fontSel.value=font;
  fillWeights(first.fontWeight||b.fontWeight||600);size.value=String(first.fontSize||20);
  color.value=/^#[0-9a-f]{6}$/i.test(first.textColor||'')?first.textColor:'#40484e';indentInput.value=String(first.textIndent||0);
  underline.setAttribute('aria-pressed',String(!!first.underline));underline.classList.toggle('is-active',!!first.underline);
  hint.textContent=ids.length===1?`${first.label||'라벨'} 글자 서식 편집 중`:`${ids.length}개 라벨에 글꼴·크기·색상이 함께 적용됩니다.`;
  show();
 };
 window.dfMeasureToolbarClearSelection=(b)=>{
  if(!measureSelection)return;
  if(b&&measureSelection.blockId!==b.id)return;
  measureSelection=null;
  if(!lastTarget||!lastTarget.isConnected||!lastTarget.matches?.('.df-measure-edit')){
   invalidateTarget();hideAll();
  }
 };

 document.addEventListener('focusin',e=>{
  if(palette.contains(e.target)||dock.contains(e.target))return;
  if(!selectedTextBlock()&&!e.target.matches?.('.df-table-cell-edit,.df-gallery-field-edit,.df-gallery-title-edit,.df-gallery-badge-edit,.df-measure-edit')){
   if(!e.target.closest('#textSymbols'))hideAll();
   return;
  }
  if(!isEditable(e.target)||!textEditorTarget(e.target)||!inCanvas(e.target))return;
  const b=activeBlockFor(e.target);
  if(b?.type!=='text'&&b?.type!=='table'&&b?.type!=='gallery'&&b?.type!=='measure'&&b?.type!=='designCanvas')return;
  if(b.type==='table'&&!e.target.matches?.('.df-table-cell-edit,.df-gallery-field-edit'))return;
  if(b.type==='measure'&&!e.target.matches?.('.df-measure-edit'))return;
  if(b.type==='gallery'&&state.selected!==b.id)selectBlock(b.id);
  if(b.type==='measure'&&state.selected!==b.id){state.selected=b.id;renderList();renderProps()}
  if(b.type==='designCanvas'){const layer=b.layers?.find(l=>l.id===e.target.dataset.layerId);if(!layer||!['text','shape'].includes(layer.type))return;b.selectedLayerId=layer.id;}
  if(b.type==='measure'&&e.target.matches('.df-measure-edit')){measureSelection=null;b.selectedMeasureIds=[];}
  lastTarget=e.target;lastRange=null;syncAlign(b);
  editorContext={blockId:b.id,layerId:e.target.dataset.layerId||'',cellKey:e.target.dataset.dfTableCell||'',galleryFieldId:e.target.dataset.galleryField||'',galleryItemId:e.target.dataset.galleryItem||'',editorClass:[...e.target.classList].find(v=>['text-direct-editor','text-transform-content','df-gallery-field-edit','df-gallery-title-edit','df-gallery-badge-edit','df-measure-edit','df75-design-text-editor'].includes(v))||''};
  syncBlockStyle(b);
  // Read the selected cell's effective typography, not the table-wide defaults.
  if(b.type==='designCanvas'){const layer=designLayer(b);if(layer){syncBlockStyle(b);hint.textContent='자유 캔버스 텍스트 · 내용을 직접 고치거나 글자를 드래그하여 서식을 적용하세요.'}}
  if(b.type==='table'&&e.target.matches('.df-table-cell-edit')){
   const fmt=window.dfTableEffectiveCellStyle?.(b,Number(e.target.dataset.dfRow),Number(e.target.dataset.dfCol));
   if(fmt){
    size.value=String(fmt.size||24);lineHeightInput.value=String(fmt.lineHeight||1.45);letterSpacingInput.value=String(fmt.letterSpacing||0);indentInput.value=String(fmt.textIndent||0);
    const family=fmt.family||'default';
    if(![...fontSel.options].some(o=>o.value===family))fontSel.add(new Option(family,family));
    fontSel.value=family;fillWeights(fmt.weight||400);
    const raw=fmt.color||'#283c4e';color.value=/^#[0-9a-f]{6}$/i.test(raw)?raw:'#283c4e';
    underline.setAttribute('aria-pressed',String(!!fmt.underline));underline.classList.toggle('is-active',!!fmt.underline);
   }
  }

  if(b.type==='gallery'&&e.target.matches('.df-gallery-field-edit')){
   const fmt=window.dfGalleryEffectiveFieldStyle?.(b,e.target.dataset.galleryField);
   if(fmt){
    const family=fmt.family||'default';
    if(![...fontSel.options].some(o=>o.value===family))fontSel.add(new Option(family,family));
    fontSel.value=family;fillWeights(fmt.weight||400);
    size.value=String(fmt.size||23);lineHeightInput.value=String(fmt.lineHeight||1.36);letterSpacingInput.value=String(fmt.letterSpacing||0);indentInput.value=String(fmt.textIndent||0);
    const ink=fmt.color||'#283c4e';color.value=/^#[0-9a-f]{6}$/i.test(ink)?ink:'#283c4e';
    underline.setAttribute('aria-pressed',String(!!fmt.underline));underline.classList.toggle('is-active',!!fmt.underline);
   }
  }
  if(b.type==='gallery'&&e.target.matches('.df-gallery-badge-edit')){
   const fmt=window.dfGalleryEffectiveBadgeStyle?.(b,e.target.dataset.galleryItem);
   if(fmt){
    size.value=String(fmt.size);lineHeightInput.value=String(fmt.lineHeight);letterSpacingInput.value=String(fmt.letterSpacing);indentInput.value=String(fmt.textIndent);
    const family=fmt.family||'default';if(![...fontSel.options].some(o=>o.value===family))fontSel.add(new Option(family,family));
    fontSel.value=family;fillWeights(fmt.weight||700);
    color.value=/^#[0-9a-f]{6}$/i.test(fmt.color||'')?fmt.color:'#ffffff';
    underline.setAttribute('aria-pressed',String(!!fmt.underline));underline.classList.toggle('is-active',!!fmt.underline);
   }
  }
  if(b.type==='gallery'&&e.target.matches('.df-gallery-title-edit')){
   const fmt=window.dfGalleryEffectiveTitleStyle?.(b);
   if(fmt){
    size.value=String(fmt.size||28);lineHeightInput.value=String(fmt.lineHeight||1.36);letterSpacingInput.value=String(fmt.letterSpacing||0);indentInput.value=String(fmt.textIndent||0);
    const family=fmt.family||'default';if(![...fontSel.options].some(o=>o.value===family))fontSel.add(new Option(family,family));
    fontSel.value=family;fillWeights(fmt.weight||700);
    color.value=/^#[0-9a-f]{6}$/i.test(fmt.color||'')?fmt.color:'#273c52';
    underline.setAttribute('aria-pressed',String(!!fmt.underline));underline.classList.toggle('is-active',!!fmt.underline);
   }
  }
  if(b.type==='measure'){const part=e.target.dataset.measurePart,line=(b.lines||[]).find(l=>l.id===e.target.dataset.measureLine);const v=part==='title'?b:line;if(v){const sz=part==='title'?b.titleSize:line.fontSize,face=part==='title'?b.fontFamily:line.fontFamily,ink=part==='title'?b.titleColor:line.textColor||line.color;size.value=sz||20;fillWeights(part==='title'?(b.fontWeight||600):(line.fontWeight||b.fontWeight||600));if(![...fontSel.options].some(o=>o.value===face))fontSel.add(new Option(face,face));fontSel.value=face||'default';syncFontPreview();color.value=/^#[0-9a-f]{6}$/i.test(ink)?ink:'#283c4e'}}
  hint.textContent=b.type==='gallery'?(e.target.matches('.df-gallery-badge-edit')?'선택한 사진의 좌상단 라벨에만 글꼴·크기·굵기·색상 등이 적용됩니다.':e.target.matches('.df-gallery-title-edit')?'사진+규격표 제목의 글꼴·크기·색상을 변경할 수 있습니다.':'같은 항목(색상·사이즈 등)의 모든 사진에 서식이 일괄 적용됩니다.'):isRich(e.target)?'글자를 드래그해 선택하면 해당 부분만 변경됩니다.':'글자 서식 도구를 선택해 수정하세요.';
  show();
 });
 // Only text blocks are eligible to open the typography tools. Switching to
 // image/table/gallery/empty space removes both the palette and its dock.
 alignButtons.forEach(btn=>btn.addEventListener('click',()=>{
  const b=state.blocks?.find(x=>x.id===state.selected);
  const align=btn.dataset.dfAlign;if(!b||!selectedTextBlock())return;
  const t=locateLastEditor();let updated=false;
  if(b.type==='designCanvas'){const layer=designLayer(b);if(layer){layer.align=align;updated=true;if(t)t.style.textAlign=align;window.DF68?.refreshCanvas?.(b)}}else if(b.type==='text'){
   b.align=align;updated=true;
   const target=t?.isConnected?t:document.querySelector(`.preview-unit[data-block-id="${b.id}"] .text-direct-editor, .preview-unit[data-block-id="${b.id}"] .text-transform-content`);
   if(target)target.style.textAlign=align;
   const prop=document.getElementById('propAlign');if(prop)prop.value=align;
  }else if(b.type==='table'&&t?.matches?.('.df-table-cell-edit')){
   updated=!!window.dfApplyToolbarCellStyle?.(b,Number(t.dataset.dfRow),Number(t.dataset.dfCol),'align',align);
   if(updated)t.style.textAlign=align;
  }else if(b.type==='gallery'){
   if(t?.matches?.('.df-gallery-badge-edit'))updated=!!window.dfApplyGalleryBadgeStyle?.(b,t.dataset.galleryItem,'align',align);
   else if(t?.matches?.('.df-gallery-title-edit'))updated=!!window.dfApplyGalleryTitleStyle?.(b,'align',align);
   const field=b.displayFields?.find(f=>f.id===t?.dataset.galleryField);
   if(field)updated=!!window.dfApplyGalleryGroupStyle?.(b,field.id,'align',align);
   else if(!t?.matches?.('.df-gallery-title-edit,.df-gallery-badge-edit')){b.galleryTextAlign=align;updated=true;}
   if(t?.isConnected)t.style.textAlign=align;
  }
  if(updated){syncAlign(b);hint.textContent=`${align==='justify'?'양쪽 맞춤':align==='left'?'왼쪽':align==='right'?'오른쪽':'가운데'} 정렬을 적용했습니다.`;if(typeof schedulePreview==='function')schedulePreview();}
 }));
 const originalSelectBlock=window.selectBlock;
 if(typeof originalSelectBlock==='function')window.selectBlock=function(id,opts={}){
  const previous=state.selected;
  const result=originalSelectBlock(id,opts);
  const b=state.blocks?.find(x=>x.id===id);
  if(b?.type==='text'&&selectedTextBlock()){
   if(previous!==id)invalidateTarget();
   syncBlockStyle(b);show();
  }else if(b?.type==='measure'&&getMeasureGroup()){show()}
  else{measureSelection=null;hideAll();invalidateTarget()}
  return result;
 };
 const originalRender=window.render;
 if(typeof originalRender==='function')window.render=function(...args){
  const result=originalRender(...args);
  if(!selectedTextBlock()){hideAll();invalidateTarget()}
  return result;
 };
 const originalSwitchMode=window.switchMode;
 if(typeof originalSwitchMode==='function')window.switchMode=function(mode){
  const result=originalSwitchMode(mode);
  if(mode!=='editor'){measureSelection=null;hideAll();invalidateTarget()}
  else if(!selectedTextBlock())hideAll();
  return result;
 };
 const originalActivateTab=window.activateTab;
 if(typeof originalActivateTab==='function')window.activateTab=function(id){
  measureSelection=null;hideAll();invalidateTarget();return originalActivateTab(id);
 };
 document.addEventListener('pointerdown',e=>{
  if(palette.contains(e.target)||dock.contains(e.target))return;
  const unit=e.target.closest('.preview-unit');
  if(unit){
   const b=state.blocks?.find(x=>x.id===unit.dataset.blockId);
   if(b?.type!=='text'&&!(b?.type==='designCanvas'&&e.target.closest('.df75-design-text-editor'))&&!(b?.type==='table'&&e.target.closest('.df-table-cell-edit'))&&!(b?.type==='gallery'&&e.target.closest('.df-gallery-field-edit,.df-gallery-title-edit,.df-gallery-badge-edit'))&&!(b?.type==='measure'&&e.target.closest('.df-measure-edit'))){hideAll();invalidateTarget()}
   return;
  }
  if(e.target.closest('#blockList'))return; // selection wrapper decides
  if(e.target.closest('#propertyPanel')&&selectedTextBlock())return;
  hideAll();
  if(!e.target.closest('#textSymbols'))invalidateTarget();
 },true);
 // Do not display any tools on first load; wait for an explicit text click.
 hideAll();
 document.addEventListener('selectionchange',()=>{
  if(!isRich(lastTarget))return;
  const s=window.getSelection();if(!s||!s.rangeCount)return;
  const r=s.getRangeAt(0);if(lastTarget.contains(r.commonAncestorContainer)&&(!r.collapsed||!lastRange||lastRange.collapsed))lastRange=r.cloneRange();
 });
 const clampToolbar=(v,min,max)=>Math.max(min,Math.min(max,Number(v)||0));
 function setStyle(property,value){
  const selection=getMeasureGroup();
  if(selection){
   const {b,ids}=selection;
   const valid=ids.map(id=>b.lines.find(l=>l.id===id)).filter(Boolean);
   for(const line of valid){
    if(property==='fontFamily')line.fontFamily=value;
    if(property==='fontWeight')line.fontWeight=Number(value)||600;
    if(property==='fontSize')line.fontSize=Math.max(8,Math.min(180,Number(value)||20));
    if(property==='color'){line.textColor=value;line.forceTextColor=true}
    if(property==='underline')line.underline=!!value;
    if(property==='lineHeight')line.lineHeight=Math.max(.8,Math.min(3,Number(value)||1.65));
    if(property==='letterSpacing')line.letterSpacing=Math.max(-5,Math.min(20,Number(value)||0));
    if(property==='textIndent')line.textIndent=Math.max(0,Math.min(160,Number(value)||0));
    // A batch override takes precedence over older partial style spans.
    if(line.richHtml)line.richHtml='';
   }
   if(property==='color'&&typeof renderProps==='function')renderProps();
   hint.textContent=`선택된 측정 라벨 ${valid.length}개의 서식을 변경했습니다.`;
   // `schedulePreview` updates both the draggable SVG and JPG rendering.
   if(typeof schedulePreview==='function')schedulePreview();
   return;
  }
  const t=locateLastEditor();
  if(!t||!t.isConnected||!selectedTextBlock()){hint.textContent='먼저 편집할 글자를 클릭해 주세요.';return}
  const b=activeBlockFor(t);
  if(b?.type==='designCanvas'&&t.matches('.df75-design-text-editor')){
   const layer=designLayer(b);if(!layer)return;
   let range=lastRange;const live=window.getSelection();
   if((!range||range.collapsed||!t.contains(range.commonAncestorContainer))&&live?.rangeCount){const rr=live.getRangeAt(0);if(!rr.collapsed&&t.contains(rr.commonAncestorContainer))range=rr.cloneRange()}
   const partial=range&&!range.collapsed&&t.contains(range.commonAncestorContainer)&&!['align','textIndent'].includes(property);
   if(partial){const span=document.createElement('span');
    if(property==='fontFamily')span.style.fontFamily=String(value).replace(/^pcfont:/,'');
    if(property==='fontSize')span.style.fontSize=clampToolbar(value,8,180)+'px';
    if(property==='fontWeight')span.style.fontWeight=String(Number(value)||700);
    if(property==='color')span.style.color=value;
    if(property==='underline')span.style.textDecoration=value?'underline':'none';
    if(property==='lineHeight')span.style.lineHeight=String(clampToolbar(value,.8,3));
    if(property==='letterSpacing')span.style.letterSpacing=clampToolbar(value,-5,20)+'px';
    try{span.append(range.extractContents());range.insertNode(span);lastRange=document.createRange();lastRange.selectNodeContents(span);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(lastRange);window.DF68?.saveText?.(b,layer,t);window.DF68?.refreshCanvas?.(b);hint.textContent='선택한 글자에만 서식을 적용했습니다.';}catch(err){console.warn(err)}
    return;
   }
   const mapping={fontFamily:'fontFamily',fontSize:'fontSize',fontWeight:'fontWeight',color:'color',underline:'underline',lineHeight:'lineHeight',letterSpacing:'letterSpacing',textIndent:'textIndent',align:'align'};
   const key=mapping[property];if(!key)return;
   if(key==='fontSize')layer[key]=clampToolbar(value,8,180);
   else if(key==='fontWeight')layer[key]=clampToolbar(value,100,900);
   else if(key==='lineHeight')layer[key]=clampToolbar(value,.8,3);
   else if(key==='letterSpacing')layer[key]=clampToolbar(value,-5,20);
   else if(key==='textIndent')layer[key]=clampToolbar(value,0,160);
   else layer[key]=value;
   // Whole-layer override supersedes old inline spans for that property.
   layer.richHtml='';t.innerHTML=safeRichMarkup('',layer.text||'');window.DF68?.fitText?.(b,layer);lastRange=null;
   const scale=t.getBoundingClientRect().width/Math.max(1,layer.w);
   t.style.fontFamily=resolveFont(layer.fontFamily||'default');t.style.fontSize=(layer.fontSize*scale)+'px';t.style.fontWeight=String(layer.fontWeight);t.style.color=layer.color;t.style.textAlign=layer.align;t.style.lineHeight=String(layer.lineHeight||1.35);t.style.letterSpacing=((Number(layer.letterSpacing)||0)*scale)+'px';t.style.textIndent=((Number(layer.textIndent)||0)*scale)+'px';t.style.textDecoration=layer.underline?'underline':'none';
   const field=document.getElementById(({fontSize:'df68FontSize',fontFamily:'df68Font',fontWeight:'df68Weight',color:'df68Ink'})[property]||'');if(field)field.value=String(value);
   hint.textContent='자유 캔버스 선택 텍스트 전체에 서식을 적용했습니다.';window.DF68?.refreshCanvas?.(b);return;
  }
  if(b?.type==='gallery'&&t.matches('.df-gallery-badge-edit')){
   if(window.dfApplyGalleryBadgeStyle?.(b,t.dataset.galleryItem,property,value)){
    const idx=b.items?.findIndex(item=>item.id===t.dataset.galleryItem);
    const map={fontFamily:'font',fontSize:'size',fontWeight:'weight',color:'color',lineHeight:'line',letterSpacing:'space',textIndent:'indent',align:'align',underline:'underline'};
    const attr=map[property];const field=idx>=0?document.querySelector(`#galleryItems [data-gallery-badge-${attr}="${idx}"]`):null;
    if(field){if(field.type==='checkbox')field.checked=!!value;else field.value=String(value)}
    hint.textContent='선택한 사진의 좌상단 라벨 서식이 변경되었습니다.';
    if(typeof schedulePreview==='function')schedulePreview();return;
   }
  }
  if(b?.type==='gallery'&&t.matches('.df-gallery-title-edit')){
   const selection=window.getSelection();let r=lastRange;
   if((!r||r.collapsed||!t.contains(r.commonAncestorContainer))&&selection?.rangeCount){const current=selection.getRangeAt(0);if(!current.collapsed&&t.contains(current.commonAncestorContainer))r=current.cloneRange();}
   if(r&&!r.collapsed&&t.contains(r.commonAncestorContainer)&&property!=='textIndent'){
    const span=document.createElement('span');
    if(property==='fontFamily')span.style.fontFamily=String(value).replace(/^pcfont:/,'');
    if(property==='fontWeight')span.style.fontWeight=String(Number(value)||700);
    if(property==='fontSize')span.style.fontSize=Math.max(8,Math.min(180,Number(value)||28))+'px';
    if(property==='color')span.style.color=value;
    if(property==='underline')span.style.textDecoration=value?'underline':'none';
    if(property==='lineHeight')span.style.lineHeight=String(Math.max(.8,Math.min(3,Number(value)||1.36)));
    if(property==='letterSpacing')span.style.letterSpacing=Math.max(-5,Math.min(20,Number(value)||0))+'px';
    try{span.appendChild(r.extractContents());r.insertNode(span);const select=window.getSelection();select.removeAllRanges();const nr=document.createRange();nr.selectNodeContents(span);select.addRange(nr);lastRange=nr.cloneRange();window.dfSaveGalleryTitleRich?.(t);hint.textContent='제목에서 드래그한 글자에만 서식을 적용했습니다.';}catch(e){console.warn('제목 부분 서식 적용 실패',e)}
    return;
   }
   if(window.dfApplyGalleryTitleStyle?.(b,property,value)){
    lastRange=null;hint.textContent='사진+규격표 제목 전체에 서식을 적용했습니다.';
    const ids={fontFamily:'galleryHeadingFamily',fontSize:'galleryHeadingSize',fontWeight:'galleryHeadingWeight',color:'galleryHeadingColor',lineHeight:'galleryHeadingLineHeight',letterSpacing:'galleryHeadingLetterSpacing',textIndent:'galleryHeadingIndent'};
    const prop=document.getElementById(ids[property]);if(prop)prop.value=String(value);
    if(typeof schedulePreview==='function')schedulePreview();return;
   }
  }
  if(b?.type==='gallery'&&t.matches('.df-gallery-field-edit')){
   const fieldId=t.dataset.galleryField;
   const changed=window.dfApplyGalleryGroupStyle?.(b,fieldId,property,value);
   if(changed){
    lastRange=null;
    const group=b.displayFields?.find(f=>f.id===fieldId);
    hint.textContent=`“${group?.label||'선택 항목'}” 항목의 모든 사진에 글자 서식을 일괄 적용했습니다.`;
    const idx=b.displayFields?.findIndex(f=>f.id===fieldId);
    // Keep the properties panel's field style controls in sync, without re-creating the active editor.
    const panel=document.querySelector('#galleryFieldsEditor');
    const control=panel?.querySelector(`[data-gallery-format-i="${idx}"][data-gallery-format="${({fontFamily:'family',fontSize:'size',fontWeight:'weight',color:'color',underline:'underline',align:'align',lineHeight:'lineHeight',letterSpacing:'letterSpacing',textIndent:'textIndent'})[property]||''}"]`);
    if(control){if(control.type==='checkbox')control.checked=!!value;else control.value=String(value)}
    if(typeof schedulePreview==='function')schedulePreview();
    return;
   }
  }
  // Paragraph indentation is a block/cell property, not an inline span property.
  if(property==='textIndent'){
   const v=Math.max(0,Math.min(160,Number(value)||0));
   if(b?.type==='table'&&t.matches('.df-table-cell-edit')){
    if(window.dfApplyToolbarCellStyle?.(b,Number(t.dataset.dfRow),Number(t.dataset.dfCol),'textIndent',v)){
     t.style.textIndent=v+'px';hint.textContent='표 셀의 첫 줄 들여쓰기를 적용했습니다.';schedulePreview();return;
    }
   }
   if(b?.type==='text'){
    b.textIndent=v;t.style.textIndent=v+'px';const input=document.getElementById('propTextIndent');if(input)input.value=String(v);
    if(b.textMode==='direct'&&b.directAutoFit!==false&&typeof directFitText==='function')directFitText(b);
    hint.textContent='문단 첫 줄 들여쓰기를 적용했습니다.';schedulePreview();return;
   }
  }
  // No highlighted range = entire current cell. Persist as a model-level override,
  // rather than styling a temporary span that disappears after a redraw.
  if(b?.type==='table'&&t.matches('.df-table-cell-edit')&&isRich(t)){
   const selection=window.getSelection();
   let r=lastRange;
   if((!r||r.collapsed||!t.contains(r.commonAncestorContainer))&&selection?.rangeCount){
    const current=selection.getRangeAt(0);
    if(!current.collapsed&&t.contains(current.commonAncestorContainer))r=current.cloneRange();
   }
   if(!r||r.collapsed||!t.contains(r.commonAncestorContainer)){
    // Preserve the text, but discard stale span overrides superseded by whole-cell styling.
    const plain=t.innerText.replace(/\r/g,'');
    t.innerHTML=safeRichMarkup('',plain);
    window.dfSaveTableCellRich?.(t);
    const ok=window.dfApplyToolbarCellStyle?.(b,Number(t.dataset.dfRow),Number(t.dataset.dfCol),property,value);
    if(ok){
     const fmt=window.dfTableEffectiveCellStyle?.(b,Number(t.dataset.dfRow),Number(t.dataset.dfCol));
     if(fmt){t.style.fontFamily=resolveFont(fmt.family);t.style.fontSize=fmt.size+'px';t.style.fontWeight=String(fmt.weight);t.style.color=fmt.color;t.style.textDecoration=fmt.underline?'underline':'none';}
     lastRange=null;
     hint.textContent='현재 표 셀 전체에 적용 · 저장 및 출력 반영';
     if(typeof schedulePreview==='function')schedulePreview();
     return;
    }
   }
  }
  if(isRich(t)&&(b?.type==='text'||b?.type==='table'||b?.type==='gallery'||b?.type==='measure')){
   t.contentEditable='true';t.classList.add('editing');
   let r=lastRange;
   const liveSelection=window.getSelection();
   if((!r||r.collapsed||!t.contains(r.commonAncestorContainer))&&liveSelection?.rangeCount){const live=liveSelection.getRangeAt(0);if(!live.collapsed&&t.contains(live.commonAncestorContainer))r=live.cloneRange()}
   if(r&&!r.collapsed&&t.contains(r.commonAncestorContainer)){
    const span=document.createElement('span');
    if(property==='fontFamily')span.style.fontFamily=String(value).replace(/^pcfont:/,'');
     if(property==='fontWeight')span.style.fontWeight=String(Number(value)||600);
    if(property==='fontSize')span.style.fontSize=Math.max(8,Math.min(180,Number(value)||28))+'px';
    if(property==='color')span.style.color=value;
    if(property==='underline')span.style.textDecoration=value?'underline':'none';
    if(property==='lineHeight')span.style.lineHeight=String(Math.max(.8,Math.min(3,Number(value)||1.65)));
    if(property==='letterSpacing')span.style.letterSpacing=Math.max(-5,Math.min(20,Number(value)||0))+'px';
    if(property==='textIndent')span.style.textIndent=Math.max(0,Math.min(160,Number(value)||0))+'px';
    try{span.appendChild(r.extractContents());r.insertNode(span);const selection=window.getSelection();selection.removeAllRanges();const newR=document.createRange();newR.selectNodeContents(span);selection.addRange(newR);lastRange=newR.cloneRange();}catch(e){console.warn('부분 글자 서식 적용 실패',e)}
    if(b.type==='table'){window.dfSaveTableCellRich?.(t)}else if(b.type==='gallery'){window.dfSaveGalleryFieldRich?.(t)}else if(b.type==='measure'){window.dfSaveMeasureRich?.(t)}else{storeRichEditor(b,t);const prop=document.getElementById('propText');if(prop)prop.value=b.content;}
    hint.textContent='선택한 글자에만 서식을 적용했습니다.';
    return;
   }
  }
  if((b?.type==='table'||b?.type==='gallery'||b?.type==='measure')&&isRich(t)){
   // No highlighted range: change this cell, never the entire table.
   const span=document.createElement('span');
   if(property==='fontFamily')span.style.fontFamily=String(value).replace(/^pcfont:/,'');
    if(property==='fontWeight')span.style.fontWeight=String(Number(value)||600);
   if(property==='fontSize')span.style.fontSize=Math.max(8,Math.min(180,Number(value)||28))+'px';
   if(property==='color')span.style.color=value;
   if(property==='underline')span.style.textDecoration=value?'underline':'none';
   if(property==='lineHeight')span.style.lineHeight=String(Math.max(.8,Math.min(3,Number(value)||1.65)));
   if(property==='letterSpacing')span.style.letterSpacing=Math.max(-5,Math.min(20,Number(value)||0))+'px';
   if(property==='textIndent')span.style.textIndent=Math.max(0,Math.min(160,Number(value)||0))+'px';
   while(t.firstChild)span.appendChild(t.firstChild);
   t.appendChild(span);if(b.type==='table')window.dfSaveTableCellRich?.(t);else if(b.type==='gallery')window.dfSaveGalleryFieldRich?.(t);else window.dfSaveMeasureRich?.(t);
   hint.textContent=b.type==='measure'?'선택한 측정 문구에 서식을 적용했습니다.':'현재 셀에만 서식을 적용했습니다. 특정 글자는 드래그해 선택하세요.';
   return;
  }
  if(b){
   if(b.type==='text'&&isRich(t)){
    // An unselected text block should use its block typography throughout.
    // Old embedded spans otherwise win over new font/size/weight settings.
    b.richHtml=safeRichMarkup('',b.content||t.innerText||'');
    t.innerHTML=b.richHtml;
   }
   if(property==='fontFamily'){b.fontFamily=value;const prop=document.getElementById('propFamily');if(prop)prop.value=value}
   if(property==='fontWeight'){b.fontWeight=Number(value)||600;const prop=document.getElementById('propFontWeight');if(prop)prop.value=String(b.fontWeight)};
   if(property==='fontSize')b.fontSize=Math.max(8,Math.min(180,Number(value)||28));
   if(property==='color')b.textColor=value;
   if(property==='underline')b.underline=!!value;
   if(property==='lineHeight')b.lineHeight=Math.max(.8,Math.min(3,Number(value)||1.65));
   if(property==='letterSpacing')b.letterSpacing=Math.max(-5,Math.min(20,Number(value)||0));
   if(property==='textIndent')b.textIndent=Math.max(0,Math.min(160,Number(value)||0));
   if(b.type==='text'&&isRich(t)){
    t.style.fontFamily=typeof resolveFont==='function'?resolveFont(b.fontFamily):value;
    t.style.fontWeight=String(Number(b.fontWeight)||600);
    t.style.fontSize=(b.fontSize*(t.getBoundingClientRect().width/Math.max(1,b.textMode==='direct'?b.directBox?.w||860:b.textBox?.w||730)))+'px';
    t.style.color=b.textColor;
    t.style.textDecoration=b.underline?'underline':'none';
    t.style.lineHeight=String(Number(b.lineHeight)||1.65);
    t.style.letterSpacing=(Number(b.letterSpacing)||0)+'px';
    t.style.textIndent=(Number(b.textIndent)||0)+'px';
   }
   hint.textContent='선택된 부분이 없어 기본 글자 서식에 적용했습니다.';
   if(b.type==='text'&&b.textMode==='direct'&&b.directAutoFit!==false&&typeof directFitText==='function'){directFitText(b);if(typeof schedulePreview==='function')schedulePreview()}
   else if(typeof schedulePreview==='function')schedulePreview();
  }else hint.textContent='입력칸의 글자 크기 등은 해당 속성 편집에서 조절해 주세요.';
 }
 layerTextArea.addEventListener('input',()=>{const b=state.blocks?.find(x=>x.id===state.selected),layer=designLayer(b);if(!layer)return;layer.text=layerTextArea.value;layer.richHtml='';window.DF68?.fitText?.(b,layer);const target=locateLastEditor();if(target?.matches?.('.df75-design-text-editor')){target.innerHTML=safeRichMarkup('',layer.text)}const field=document.getElementById('df68Text');if(field)field.value=layer.text;window.DF68?.refreshCanvas?.(b);if(target?.isConnected){const item=target.closest('.df68-layer');if(item){item.style.height=(layer.h/b.canvasHeight*100)+'%'}}});
 fontSel.addEventListener('change',()=>{setStyle('fontFamily',fontSel.value);syncFontPreview()});
 weightSel.addEventListener('change',()=>{setStyle('fontWeight',weightSel.value);syncFontPreview()});
 size.addEventListener('change',()=>setStyle('fontSize',size.value));
 lineHeightInput.addEventListener('change',()=>setStyle('lineHeight',lineHeightInput.value));
 letterSpacingInput.addEventListener('change',()=>setStyle('letterSpacing',letterSpacingInput.value));
 indentInput.addEventListener('change',()=>setStyle('textIndent',indentInput.value));
 size.addEventListener('input',()=>{if(Number(size.value)>=8)setStyle('fontSize',size.value)});
 size.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();size.blur()}});
 color.addEventListener('input',()=>setStyle('color',color.value));
 underline.addEventListener('click',()=>{const on=underline.getAttribute('aria-pressed')!=='true';underline.setAttribute('aria-pressed',String(on));underline.classList.toggle('is-active',on);setStyle('underline',on)});
 window.addEventListener('resize',()=>{if(docked)updateDockPosition();else if(!userMoved&&!palette.classList.contains('hidden'))positionDefault()});
 const oldSymbol=window.symbolTarget;
 // Character chooser was moved as-is, so the original insertion handlers remain active.
 window.dfRefreshTextPaletteFonts=fillFonts;
 fillFonts();fillWeights(600);
})();
