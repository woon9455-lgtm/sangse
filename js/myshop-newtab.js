/* DetailFlow v1.6.5.38 — MY샵 꾸미기에서 다른 작업 탭 만들기 */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const editor = byId('editorView');
  const header = document.querySelector('.topbar .header-actions');
  const sidebar = document.querySelector('#myshopWorkspace .ms-sidebar');
  if (!editor || !header || !sidebar) return;

  let selectedType = 'detail';
  let openedFrom = null;
  const topButton = document.createElement('button');
  topButton.id = 'myshopTopNewTab';
  topButton.type = 'button';
  topButton.className = 'btn muted ms-top-newtab hidden';
  topButton.textContent = '＋ 새 작업 탭 만들기';
  topButton.setAttribute('aria-haspopup', 'dialog');
  topButton.setAttribute('aria-controls', 'myshopCreateTabDialog');
  header.insertBefore(topButton, header.firstChild);

  const sideBox = document.createElement('div');
  sideBox.className = 'ms-create-work-area';
  sideBox.innerHTML = `<button type="button" id="myshopSideNewTab" class="ms-btn primary ms-create-work-button" aria-haspopup="dialog" aria-controls="myshopCreateTabDialog">＋ 새 작업 탭 만들기</button><p>MY샵 작업을 유지하면서 상세페이지·썸네일 등 다른 작업을 추가합니다.</p>`;
  sidebar.insertBefore(sideBox, sidebar.children[1] || sidebar.firstChild);

  const dialog = document.createElement('div');
  dialog.id = 'myshopCreateTabDialog';
  dialog.className = 'ms-tab-dialog hidden';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'msTabDialogTitle');
  dialog.innerHTML = `<div class="ms-tab-dialog-card"><div class="ms-tab-dialog-heading"><div><span class="ms-eyebrow">NEW WORKSPACE</span><h2 id="msTabDialogTitle">새 작업 탭 만들기</h2><p>어떤 용도의 작업 탭을 추가하시겠어요?</p></div><button id="msTabDialogClose" type="button" class="ms-tab-dialog-close" aria-label="닫기">×</button></div><div id="msTabDialogChoices" class="ms-tab-dialog-choices" role="group" aria-label="작업 종류"></div><label class="ms-label" for="msNewTabName">탭 이름</label><input id="msNewTabName" class="ms-field" type="text" maxlength="24" autocomplete="off"/><p id="msNewTabHint" class="ms-tab-hint"></p><div class="ms-tab-dialog-actions"><button type="button" id="msTabDialogCancel" class="ms-btn">취소</button><button type="button" id="msTabDialogConfirm" class="ms-btn primary">탭 생성</button></div></div>`;
  document.body.appendChild(dialog);

  const choices = byId('msTabDialogChoices');
  const nameInput = byId('msNewTabName');
  const hint = byId('msNewTabHint');
  function types() {
    return Array.from(document.querySelectorAll('#tabTypeChooser [data-tab-type]')).map(button => ({
      type: button.dataset.tabType,
      label: button.querySelector('b')?.textContent?.trim() || button.dataset.tabType,
      description: button.querySelector('small')?.textContent?.trim() || ''
    }));
  }
  function selectType(type) {
    selectedType = type;
    choices.querySelectorAll('[data-ms-create-type]').forEach(btn => {
      const active = btn.dataset.msCreateType === type;
      btn.classList.toggle('selected', active);
      btn.setAttribute('aria-pressed', String(active));
    });
    if (typeof tabTypes !== 'undefined' && tabTypes[type]) {
      nameInput.value = tabTypes[type].title;
      hint.textContent = tabTypes[type].hint;
    }
  }
  function openDialog(event) {
    openedFrom = event?.currentTarget || topButton;
    choices.replaceChildren();
    for (const item of types()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tab-type-choice ms-tab-choice';
      button.dataset.msCreateType = item.type;
      const title = document.createElement('b');title.textContent = item.label;
      const description = document.createElement('small');description.textContent = item.description;
      button.append(title, description);
      button.addEventListener('click', () => selectType(item.type));
      button.addEventListener('dblclick', createTabNow);
      choices.appendChild(button);
    }
    dialog.classList.remove('hidden');
    selectType('detail');
    nameInput.focus();
    nameInput.select();
  }
  function closeDialog() {
    dialog.classList.add('hidden');
    if (openedFrom?.isConnected && !openedFrom.classList.contains('hidden')) openedFrom.focus();
    openedFrom = null;
  }
  function createTabNow() {
    const typedName = nameInput.value.trim();
    if (!typedName) { nameInput.focus();return; }
    // Reuse DetailFlow's original creation pipeline, including the existing
    // support for special tabs such as MY샵 and the independent 누끼 editor.
    chooseTabCategory(selectedType, false);
    byId('newTabTitle').value = typedName.slice(0,24);
    closeDialog();
    confirmCreateTab();
    refreshVisibility();
  }
  function refreshVisibility() {
    const visible = typeof state !== 'undefined' && state.mode === 'editor' && currentTab()?.type === 'myshop';
    topButton.classList.toggle('hidden', !visible);
    if (!visible) dialog.classList.add('hidden');
  }
  topButton.addEventListener('click', openDialog);
  byId('myshopSideNewTab').addEventListener('click', openDialog);
  byId('msTabDialogClose').addEventListener('click', closeDialog);
  byId('msTabDialogCancel').addEventListener('click', closeDialog);
  byId('msTabDialogConfirm').addEventListener('click', createTabNow);
  dialog.addEventListener('click', e => {if(e.target === dialog)closeDialog();});
  dialog.addEventListener('keydown', e => {
    if (e.key === 'Escape') {e.preventDefault();closeDialog();}
    if (e.key === 'Enter' && e.target === nameInput) {e.preventDefault();createTabNow();}
  });
  // The global mode switch and tab switch both call renderTabs(). Keep the
  // header control correctly shown only while editing a MY샵 tab.
  const originalRenderTabs = window.renderTabs;
  window.renderTabs = function(...args) {
    const result = originalRenderTabs.apply(this, args);
    refreshVisibility();
    return result;
  };
  refreshVisibility();
})();
