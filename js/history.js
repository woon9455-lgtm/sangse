/* DetailFlow v1.6.5.33 — project-wide Ctrl+Z/Ctrl+Y undo-redo. */
'use strict';
(() => {
  if(typeof state==='undefined'||typeof render!=='function')return;
  const ASSET_MARK='__df_history_asset_token__';
  const assetIds=new Map(),assets=new Map();
  let counter=0,restoring=false,pending=null,timer=null,lastCommit=null;
  const undoStack=[],redoStack=[],MAX_HISTORY=36;
  const assetReplacer=(key,value)=>{
    if(typeof value==='string'&&value.startsWith('data:')&&value.length>512){
      let id=assetIds.get(value);
      if(!id){id='asset'+(++counter);assetIds.set(value,id);assets.set(id,value)}
      return {[ASSET_MARK]:id};
    }
    return value;
  };
  const assetReviver=(key,value)=>value&&typeof value==='object'&&Object.keys(value).length===1&&Object.hasOwn(value,ASSET_MARK)?(assets.get(value[ASSET_MARK])||''):value;
  function snapshot(){
    const t=currentTab();if(t){t.blocks=state.blocks;t.selected=state.selected}
    const raw={tabs:state.tabs.map(t=>({...t,selected:undefined})),name:state.name,code:state.code,width:state.width,gap:state.gap,imageGap:state.imageGap,quality:state.quality,maxHeight:state.maxHeight,
      omittedTabs:[...state.omittedTabs],omittedBlocks:[...state.omittedBlocks],bulk:{title:state.bulk?.title,position:state.bulk?.position,selected:state.bulk?.selected,items:state.bulk?.items}};
    return {serialized:JSON.stringify(raw,assetReplacer),activeTabId:state.activeTabId,selected:state.selected,mode:state.mode};
  }
  const equal=(a,b)=>a&&b&&a.serialized===b.serialized;
  function commit(){
    if(!pending||restoring)return;
    const end=snapshot();
    if(!equal(pending.before,end)){
      undoStack.push(pending.before);if(undoStack.length>MAX_HISTORY)undoStack.shift();
      redoStack.length=0;lastCommit=Date.now();
    }
    pending=null;clearTimeout(timer);timer=null;
  }
  function scheduleCommit(delay=400){clearTimeout(timer);timer=setTimeout(commit,delay)}
  function begin(group='action',target=null){
    if(restoring)return;
    if(pending){
      // Combine continuous keystrokes in the same field into one undo step.
      if(group==='typing'&&pending.group==='typing'&&pending.target===target){scheduleCommit(650);return;}
      commit();
    }
    pending={before:snapshot(),group,target};
    scheduleCommit(group==='file'?6000:group==='typing'?650:900);
  }
  function restore(snap){
    restoring=true;clearTimeout(timer);timer=null;pending=null;
    try{
      const saved=JSON.parse(snap.serialized,assetReviver);
      state.tabs=saved.tabs.map(t=>({...t,blocks:Array.isArray(t.blocks)?t.blocks:[]}));
      state.name=saved.name;state.code=saved.code;state.width=saved.width;state.gap=saved.gap;state.imageGap=saved.imageGap;state.quality=saved.quality;state.maxHeight=saved.maxHeight;
      state.omittedTabs=new Set(saved.omittedTabs||[]);state.omittedBlocks=new Set(saved.omittedBlocks||[]);
      if(saved.bulk&&state.bulk)Object.assign(state.bulk,saved.bulk);
      state.activeTabId=state.tabs.some(t=>t.id===snap.activeTabId)?snap.activeTabId:(state.tabs[0]?.id||null);
      const tab=currentTab();state.blocks=tab?.blocks||[];
      state.selected=state.blocks.some(b=>b.id===snap.selected)?snap.selected:null;
      if(tab)tab.selected=state.selected;
      state.tableUI={blockId:null,selectedRow:0,selectedCol:0};state.gallerySelectedItem={blockId:null,itemId:null};state.tableFocusBlockId=null;
      state.deletedHistory=[];
      if($('productCode'))$('productCode').value=state.code||'';
      if($('productName'))$('productName').value=state.name||'';
      if($('exportWidth'))$('exportWidth').value=state.width;
      if($('blockGap'))$('blockGap').value=state.gap;
      if($('imageGap'))$('imageGap').value=state.imageGap;
      if($('quality'))$('quality').value=state.quality;
      if($('qualityVal'))$('qualityVal').textContent=state.quality;
      if($('maxHeight'))$('maxHeight').value=state.maxHeight;
      const mode=snap.mode||'editor';
      switchMode(mode);
      render();
    }finally{restoring=false}
  }
  function undo(){commit();if(!undoStack.length)return false;const prev=undoStack.pop();redoStack.push(snapshot());if(redoStack.length>MAX_HISTORY)redoStack.shift();restore(prev);return true}
  function redo(){commit();if(!redoStack.length)return false;const next=redoStack.pop();undoStack.push(snapshot());if(undoStack.length>MAX_HISTORY)undoStack.shift();restore(next);return true}
  function isEditable(target){return target instanceof Element&&!!target.closest('input,textarea,select,[contenteditable="true"],[role="textbox"]')}
  // Runs during capture, before existing per-block handlers mutate project data.
  document.addEventListener('pointerdown',e=>{if(e.button!==0||restoring)return;begin('pointer',e.target)},{capture:true});
  document.addEventListener('dragstart',e=>begin('drag',e.target),{capture:true});
  document.addEventListener('drop',e=>begin('drop',e.target),{capture:true});
  document.addEventListener('change',e=>begin(e.target instanceof HTMLInputElement&&e.target.type==='file'?'file':'change',e.target),{capture:true});
  document.addEventListener('input',e=>begin('typing',e.target),{capture:true});
  document.addEventListener('paste',e=>begin('typing',e.target),{capture:true});
  document.addEventListener('keydown',e=>{
    if(restoring)return;
    const cmd=e.ctrlKey||e.metaKey;
    if(cmd&&!e.altKey&&['z','y'].includes(e.key.toLowerCase())){
      if(isEditable(e.target))return; // Native text undo within an active input.
      e.preventDefault();e.stopImmediatePropagation();
      const ok=(e.key.toLowerCase()==='y'||e.shiftKey)?redo():undo();
      if(ok&&typeof toast==='function')toast(e.shiftKey||e.key.toLowerCase()==='y'?'다시 실행했습니다.':'이전 작업으로 되돌렸습니다.','success');
      return;
    }
    if(cmd&&['c','v','x'].includes(e.key.toLowerCase())){begin('keyboard',e.target);return}
    if(!cmd&&['Backspace','Delete'].includes(e.key)||!cmd&&isEditable(e.target)&&e.key.length===1)begin(isEditable(e.target)?'typing':'keyboard',e.target);
  },{capture:true});
  document.addEventListener('pointerup',()=>scheduleCommit(480),{capture:false});
  document.addEventListener('dragend',()=>scheduleCommit(450),{capture:false});
  document.addEventListener('drop',()=>scheduleCommit(1200),{capture:false});
  document.addEventListener('change',e=>scheduleCommit(e.target instanceof HTMLInputElement&&e.target.type==='file'?4500:450),{capture:false});
  document.addEventListener('input',()=>scheduleCommit(650),{capture:false});
  document.addEventListener('click',()=>scheduleCommit(450),{capture:false});
  document.addEventListener('keyup',e=>{if(isEditable(e.target))scheduleCommit(650)},{capture:false});
  // Public hooks for difficult async imports, tests, and future editor features.
  window.DetailFlowHistory={begin,commit,undo,redo,info:()=>({undo:undoStack.length,redo:redoStack.length,hasPending:!!pending})};
})();
