/* DetailFlow v1.6.12: let the center pasteboard start immediately below the
   application header. Move the breadcrumb/help and editor zoom into their own
   side panes without replacing any control IDs, handlers, or preview content. */
(function(){
  const editorView=document.getElementById('editorView');
  const left=editorView?.querySelector('.left-pane');
  const right=editorView?.querySelector('.right-pane');
  const breadcrumb=document.querySelector('.subbar .crumb');
  const toolbar=document.querySelector('.subbar .df166-subbar-editor');
  if(!left||!right||!breadcrumb||!toolbar)return;
  const titleAndHelp=toolbar.querySelector('.df95-toolbar-title');
  if(titleAndHelp){
    breadcrumb.appendChild(titleAndHelp);
    titleAndHelp.classList.add('df1612-inline-help');
  }
  breadcrumb.classList.add('df1612-sidebar-crumb');
  left.insertBefore(breadcrumb,left.firstChild);
  toolbar.classList.add('df1612-sidebar-zoom');
  right.insertBefore(toolbar,right.firstChild);
})();
