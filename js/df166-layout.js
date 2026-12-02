/* DetailFlow v1.6.6 · Reuse previously empty breadcrumb row for both preview modes.
   Keep original DOM nodes/IDs so existing zoom, editing, export and help listeners work. */
(function(){
  const bar=document.querySelector('.subbar');
  const editor=document.querySelector('#editorView .center-toolbar');
  const final=document.querySelector('#finalView .final-preview-header');
  const status=document.getElementById('statusText');
  if(!bar||!editor||!final||!status)return;
  editor.classList.add('df166-subbar-editor');
  final.classList.add('df166-subbar-final');
  bar.insertBefore(editor,status);
  bar.insertBefore(final,status);
  document.body.dataset.df166Mode='editor';
})();
