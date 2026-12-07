import './style.css';
import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
import { getVersion } from '@tauri-apps/api/app';
import { bridge } from './bridge';
import { DocumentState, SerialTasks } from './document';
import { MarkdownEditor } from './editor';
import { Preview } from './preview';
import { confirmDialog } from './dialog';
import { setupSplit } from './split';
import type { PasteTarget } from './image-paste';
import { ExternalSync } from './external-sync';
import { setupMenus } from './menu';
import { editorScrollPane, ScrollSync } from './scroll-sync';
import { mathStyles } from './math-preview';
import { setupLinkStatus } from './links';
import { pdfFileName } from './printing';
import { runUpdate } from './updating';
import { ViewModes } from './view-mode';
import { captureSelection, restoreSelection } from './session';
import { type DocumentZoom, setupDocumentZoom, zoomShortcut } from './zoom';
import { setupPaneActivity } from './pane-activity';

const state = new DocumentState();
const mathStyle = document.createElement('style');
mathStyle.textContent = mathStyles;
document.head.append(mathStyle);
const saves = new SerialTasks();
const operations = new SerialTasks();
const status = document.querySelector<HTMLElement>('#status')!;
const showLinkTarget = setupLinkStatus(
  status,
  document.querySelector<HTMLElement>('#link-target')!,
  document.querySelector<HTMLElement>('#link-popup')!,
);
const documentPath =
  document.querySelector<HTMLInputElement>('#document-path')!;
let editor: MarkdownEditor;
let viewModes: ViewModes;
let scrollSync: ScrollSync;
let zoom: DocumentZoom;
let split: ReturnType<typeof setupSplit>;
let ready = false;
let saving = false;
let exclusive = false;
let printing = false;
let clipboardBusy = false;
let updateBusy = false;
const modalOpen = () =>
  document.querySelector<HTMLDialogElement>('#confirm')!.open;
const menus = setupMenus(
  [
    {
      trigger: document.querySelector('#file-menu-button')!,
      menu: document.querySelector('#file-menu')!,
      key: 'f',
    },
    {
      trigger: document.querySelector('#edit-menu-button')!,
      menu: document.querySelector('#edit-menu')!,
      key: 'e',
      onOpen: refreshEditMenu,
    },
    {
      trigger: document.querySelector('#view-menu-button')!,
      menu: document.querySelector('#view-menu')!,
      key: 'v',
    },
    {
      trigger: document.querySelector('#tools-menu-button')!,
      menu: document.querySelector('#tools-menu')!,
      key: 't',
      onOpen: refreshToolsMenu,
    },
    {
      trigger: document.querySelector('#help-menu-button')!,
      menu: document.querySelector('#help-menu')!,
      key: 'h',
    },
  ],
  () => !ready || exclusive || modalOpen(),
);

function refreshToolsMenu(): void {
  document.querySelector<HTMLButtonElement>('#open-folder')!.disabled =
    !state.path;
}

function refreshEditMenu(): void {
  const disabled: Record<string, boolean> = {
    undo: !editor.canUndo,
    cut: !editor.canEdit || !editor.hasSelection || clipboardBusy,
    paste: !editor.canEdit || clipboardBusy,
    delete: !editor.canEdit || !editor.hasSelection,
    replace: !editor.canEdit,
    timestamp: !editor.canEdit,
    'format-table': !editor.canFormatTable,
  };
  for (const [id, value] of Object.entries(disabled))
    document.querySelector<HTMLButtonElement>(`#${id}`)!.disabled = value;
}
const report = (message: string) => {
  status.textContent = message;
  status.classList.add('error');
};
const guard = (task: () => Promise<unknown>) => {
  void task().catch((error) => report(String(error)));
};
const preview = new Preview(
  document.querySelector('#preview')!,
  bridge.image,
  bridge.link,
  report,
  showLinkTarget,
);
const canAutoReload = () =>
  ready &&
  !state.dirty &&
  !saving &&
  !exclusive &&
  !clipboardBusy &&
  !editor.view.composing &&
  !document.querySelector<HTMLDialogElement>('#confirm')!.open;
const externalSync = new ExternalSync(
  canAutoReload,
  () =>
    operations.run(async () => {
      // Share the save/paste queue. Check again AFTER waiting so typing is never discarded.
      await saves.run(async () => {
        if (!canAutoReload()) return;
        const changed = await bridge.checkExternal();
        if (!changed || !canAutoReload()) return;
        exclusive = true;
        editor.setReadOnly(true);
        try {
          state.load(await bridge.reload(state.text, state.revision, true));
          editor.reload(state.text, state.readOnly, onEdit, true);
          status.classList.remove('error');
          refresh();
          preview.update(state.text);
          document.querySelector<HTMLElement>('#notice')!.hidden = true;
          status.textContent = '外部の変更を反映しました';
        } finally {
          exclusive = false;
          editor.setReadOnly(state.readOnly);
        }
      });
    }),
  report,
);

function refresh(): void {
  // WebView2 uses the page title for print/PDF naming. Keep it stable after ShowPrintUI,
  // whose dialog may consume it asynchronously; the native window title is managed separately.
  const printName = pdfFileName(state.path);
  if (document.title !== printName) document.title = printName;
  const path = (state.path ?? '')
    .replace(/^\\\\\?\\UNC\\/i, '\\\\')
    .replace(/^\\\\\?\\/, '');
  // Editing refreshes often; preserve the user's path selection/scroll unless it changes.
  if (documentPath.value !== path) {
    documentPath.value = path;
    documentPath.title = `${path}\nAlt+Dでパスを全選択`;
    documentPath.scrollLeft = 0;
  }
  document.querySelector('#format')!.textContent =
    `UTF-8${state.format.bom ? ' BOM' : ''} · ${state.format.lineEnding === 'Mixed' ? '改行混在・読み取り専用' : state.format.lineEnding}`;
  if (!status.classList.contains('error'))
    status.textContent = saving
      ? '保存中…'
      : state.readOnly
        ? '読み取り専用：改行形式が混在しています'
        : state.dirty
          ? '未保存の変更'
          : '保存済み';
  document.querySelector<HTMLButtonElement>('#save')!.disabled = state.readOnly;
  document.querySelector<HTMLButtonElement>('#save-as')!.disabled =
    state.readOnly;
  refreshToolsMenu();
  guard(() => bridge.title(state.dirty));
}

function onEdit(text: string): void {
  state.edit(text);
  status.classList.remove('error');
  refresh();
  preview.update(text);
  if (!state.dirty) guard(checkExternal);
}

function save(saveAs = false): Promise<boolean> {
  return saves.run(() => saveNow(saveAs));
}

async function saveNow(saveAs = false): Promise<boolean> {
  if (state.readOnly || exclusive) return false;
  saving = true;
  status.classList.remove('error');
  refresh();
  const text = state.text,
    revision = state.revision;
  try {
    const snapshot = await bridge.save(text, revision, saveAs);
    if (!snapshot) return false;
    state.acknowledge(snapshot);
    preview.update(state.text);
    document.querySelector<HTMLElement>('#notice')!.hidden = true;
    return !state.dirty;
  } catch (error) {
    report(`保存できませんでした: ${String(error)}`);
    return false;
  } finally {
    saving = false;
    refresh();
    guard(checkExternal);
  }
}

function pasteImage(
  readPng: () => Promise<Uint8Array>,
  target: PasteTarget,
): Promise<void> {
  return saves.run(async () => {
    if (exclusive || state.readOnly || !target.valid()) return;
    const png = await readPng();
    if (!target.valid()) return;
    if (!state.path && !(await saveNow())) return;
    if (!target.valid()) return;
    status.classList.remove('error');
    status.textContent = '画像を保存中…';
    const filename = await bridge.pasteImage(png);
    target.insert(filename); // Insert before releasing the queue to a following Save As/close.
    refresh();
  });
}

async function checkExternal(): Promise<void> {
  if (!ready) return;
  const changed = await bridge.checkExternal();
  const notice = document.querySelector<HTMLElement>('#notice')!;
  notice.hidden = !changed;
  notice.querySelector('span')!.textContent =
    'ファイルが外部で変更・削除されたか、読み取れません。編集内容を保持しています。';
  if (changed) externalSync.changed();
}

async function close(updateSession?: number): Promise<void> {
  const cancelUpdate = async () => {
    if (updateSession !== undefined) await bridge.cancelUpdate(updateSession);
  };
  if (!ready || (updateSession !== undefined && modalOpen())) {
    await cancelUpdate();
    return;
  }
  // Wait for a toolbar/shortcut save, including its native picker, before asking to close.
  await saves.run(async () => undefined);
  let discard = false;
  if (state.dirty) {
    const choice = await confirmDialog(
      '変更を保存しますか？',
      state.path ?? '新規文書',
      [
        { value: 'save', label: '保存' },
        { value: 'discard', label: '保存せず閉じる' },
        { value: 'cancel', label: 'キャンセル' },
      ],
    );
    if (choice === 'cancel') {
      await cancelUpdate();
      return;
    }
    if (choice === 'save' && !(await save())) {
      await cancelUpdate();
      return;
    }
    // After any async save, use the CURRENT revision. Added edits keep the window open.
    discard = choice === 'discard';
  }
  exclusive = true;
  editor.setReadOnly(true);
  try {
    await bridge.close(state.text, state.revision, discard, updateSession, {
      mode: viewModes.mode,
      zoom: zoom.percent,
      sourceWidth: split.get(),
      selection: captureSelection(editor.view),
      scroll: scrollSync.capture(),
    });
  } finally {
    exclusive = false;
    editor.setReadOnly(state.readOnly);
  }
}

async function reload(): Promise<void> {
  await saves.run(async () => undefined);
  if (state.dirty) {
    const choice = await confirmDialog(
      '再読み込みしますか？',
      '未保存の編集を破棄して、ディスクの内容を読み込みます。',
      [
        { value: 'reload', label: '編集を破棄して再読み込み' },
        { value: 'cancel', label: 'キャンセル' },
      ],
    );
    if (choice !== 'reload') return;
  }
  exclusive = true;
  editor.setReadOnly(true);
  try {
    const snapshot = await bridge.reload(state.text, state.revision);
    state.load(snapshot);
    editor.reload(state.text, state.readOnly, onEdit);
  } finally {
    exclusive = false;
    editor.setReadOnly(state.readOnly);
  }
  status.classList.remove('error');
  refresh();
  preview.update(state.text);
  await checkExternal();
}

async function printDocument(pdf: boolean): Promise<void> {
  if (printing || exclusive || editor.view.composing) return;
  printing = true;
  try {
    await operations.run(() =>
      saves.run(async () => {
        exclusive = true;
        editor.setReadOnly(true);
        status.classList.remove('error');
        status.textContent = pdf ? 'PDFを準備中…' : '印刷を準備中…';
        try {
          await preview.preparePrint(
            state.text,
            document.querySelector('#print-content')!,
          );
          if (pdf) {
            const path = await bridge.exportPdf();
            if (path) status.textContent = `PDFを出力しました: ${path}`;
            else {
              refresh();
              status.textContent = 'PDF出力をキャンセルしました';
            }
          } else {
            await bridge.print();
            status.textContent = '印刷画面を開きました';
          }
        } finally {
          exclusive = false;
          editor.setReadOnly(state.readOnly);
          if (viewModes.mode === 'viewer')
            document.querySelector<HTMLIFrameElement>('#preview')!.focus();
          else editor.focus();
        }
      }),
    );
  } finally {
    printing = false;
  }
}

async function clipboardAction(cut: boolean): Promise<void> {
  if (clipboardBusy || !editor.canEdit) return;
  clipboardBusy = true;
  try {
    await operations.run(() =>
      cut
        ? editor.cut(bridge.writeClipboardText)
        : editor.pasteClipboard(bridge.readClipboard),
    );
  } finally {
    clipboardBusy = false;
  }
}

const edit = (action: () => Promise<unknown> | void) => () => {
  viewModes.showEditor();
  scrollSync.resumeFromCurrent();
  return action();
};
const changeView = (mode: 'split' | 'editor' | 'viewer') => {
  if (!editor.view.composing) viewModes.set(mode);
};
const handlers: Record<string, () => Promise<unknown> | void> = {
  'zoom-in': () => zoom.apply('in'),
  'zoom-out': () => zoom.apply('out'),
  'zoom-reset': () => zoom.apply('reset'),
  'view-split': () => changeView('split'),
  'view-editor': () => changeView('editor'),
  'view-viewer': () => changeView('viewer'),
  update: async () => {
    if (updateBusy) return;
    updateBusy = true;
    const button = document.querySelector<HTMLButtonElement>('#update')!;
    button.disabled = true;
    showLinkTarget(null);
    try {
      await runUpdate(
        bridge,
        async (...args) => {
          if (exclusive || modalOpen()) {
            throw new Error(
              '別の操作が進行中です。操作を終えてから更新を再試行してください。',
            );
          }
          return confirmDialog(...args);
        },
        (message) => {
          status.classList.remove('error');
          status.textContent = message;
        },
      );
    } finally {
      updateBusy = false;
      button.disabled = false;
    }
  },
  about: async () => {
    const version = await getVersion();
    if (exclusive || modalOpen()) return;
    await confirmDialog(
      'バージョン情報',
      `SaruMD\nバージョン ${version}\n\nMITライセンス`,
      [{ value: 'ok', label: 'OK' }],
    );
  },
  new: bridge.newDocument,
  open: bridge.open,
  'open-folder': bridge.openFolder,
  save: () => save(),
  'save-as': () => save(true),
  reload: () => operations.run(reload),
  print: () => printDocument(false),
  'export-pdf': () => printDocument(true),
  exit: bridge.requestExit,
  undo: edit(() => editor.undo()),
  cut: edit(() => clipboardAction(true)),
  paste: edit(() => clipboardAction(false)),
  delete: edit(() => editor.deleteSelection()),
  find: edit(() => editor.search()),
  'find-next': edit(() => editor.findNext()),
  'find-previous': edit(() => editor.findNext(true)),
  replace: edit(() => editor.replace()),
  timestamp: edit(() => editor.insertTimestamp()),
  'format-table': edit(() => editor.formatSelectedTable()),
};
for (const [id, handler] of Object.entries(handlers)) {
  document.getElementById(id)!.addEventListener('click', () => {
    if (ready && !exclusive && !modalOpen()) guard(async () => handler());
  });
}
document.addEventListener(
  'keydown',
  (event) => {
    const zoomCommand = zoomShortcut(event);
    if (zoomCommand !== null) event.preventDefault(); // Never invoke WebView's independent browser zoom.
    if (event.ctrlKey && !event.altKey && event.key.toLowerCase() === 'p')
      event.preventDefault();
    if (event.key === 'F5') event.preventDefault(); // Never let the browser reload the editor.
    if (
      !ready ||
      exclusive ||
      event.isComposing ||
      event.keyCode === 229 ||
      modalOpen()
    )
      return;
    const key = event.key.toLowerCase();
    if (zoomCommand !== null) {
      menus.close();
      event.stopPropagation();
      zoom.apply(zoomCommand);
      return;
    }
    if (
      event.altKey &&
      !event.ctrlKey &&
      !event.shiftKey &&
      !event.metaKey &&
      key === 'd'
    ) {
      event.preventDefault();
      menus.close();
      documentPath.focus();
      documentPath.select();
      return;
    }
    let editAction: string | undefined;
    if (!event.altKey && !event.ctrlKey) {
      if (event.key === 'F5' && !event.shiftKey) editAction = 'timestamp';
      else if (event.key === 'F3')
        editAction = event.shiftKey ? 'find-previous' : 'find-next';
      else if (event.key === 'Delete' && menus.isOpen()) editAction = 'delete';
    } else if (
      event.ctrlKey &&
      !event.altKey &&
      !event.shiftKey &&
      (menus.isOpen() || !editor.view.hasFocus)
    ) {
      // Text fields keep their native cut/paste/undo. Menu commands always target the source.
      const input =
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement;
      if (!input)
        editAction = (
          {
            z: 'undo',
            x: 'cut',
            v: 'paste',
            f: 'find',
            h: 'replace',
          } as Record<string, string>
        )[key];
    }
    if (editAction) {
      event.preventDefault();
      menus.close();
      guard(async () => handlers[editAction]());
      return;
    }
    if (!event.ctrlKey || event.altKey) return;
    const action =
      key === 'n'
        ? handlers.new
        : key === 'o'
          ? handlers.open
          : key === 's'
            ? () => save(event.shiftKey)
            : key === 'w'
              ? bridge.requestClose
              : key === 'p'
                ? handlers.print
                : undefined;
    if (action) {
      event.preventDefault();
      guard(async () => action());
    }
  },
  { capture: true },
);
window.addEventListener('focus', () => guard(checkExternal));
document.addEventListener('compositionend', () => guard(checkExternal));

async function start(): Promise<void> {
  // Load both bundled weights before CodeMirror measures its initial line layout.
  await Promise.all([
    document.fonts.load('14px "SaruMD Editor"'),
    document.fonts.load('700 14px "SaruMD Editor"'),
  ]);
  split = setupSplit();
  // Register targeted events BEFORE loading state; backend owns startup documents already.
  await getCurrentWebviewWindow().listen('document-close-requested', () => {
    if (ready) guard(() => operations.run(close));
  });
  await getCurrentWebviewWindow().listen<number>(
    'update-close-requested',
    (event) => {
      guard(() =>
        operations.run(async () => {
          try {
            await close(event.payload);
          } catch (error) {
            await bridge.cancelUpdate(event.payload);
            throw error;
          }
        }),
      );
    },
  );
  await getCurrentWebviewWindow().listen('update-cancelled', () => {
    status.textContent = '文書を保持して更新をキャンセルしました';
  });
  await getCurrentWebviewWindow().listen('document-external', () =>
    guard(checkExternal),
  );
  state.load(await bridge.snapshot());
  const resume = await bridge.takeResumeState();
  editor = new MarkdownEditor(
    document.querySelector('#editor')!,
    state.text,
    state.readOnly,
    onEdit,
    { persist: pasteImage, report },
    { open: bridge.link, report, hover: showLinkTarget },
  );
  await preview.ready;
  const removePaneActivity = setupPaneActivity(
    document.querySelector('#split')!,
    document.querySelector('#preview')!,
    preview,
  );
  preview.canScroll = () => ready && !exclusive && !printing && !modalOpen();
  scrollSync = new ScrollSync(
    [
      editorScrollPane(editor.view, () => preview.sourceLines),
      preview.scrollPane(),
    ],
    () => ready && !printing && preview.renderedText === state.text,
  );
  viewModes = new ViewModes(
    document.querySelector('#split')!,
    document.querySelector('#view-menu')!,
    {
      beforeChange: (visible) => scrollSync.setVisible(visible),
      changed: (mode, previous) => {
        showLinkTarget(null);
        if (mode !== 'viewer') editor.view.requestMeasure();
        if (mode === 'viewer' || (mode === 'split' && previous === 'viewer'))
          document.querySelector<HTMLIFrameElement>('#preview')!.focus();
        else editor.focus();
      },
    },
  );
  preview.layoutChanged = () => scrollSync.refresh(true);
  zoom = setupDocumentZoom(
    document.querySelector('#split')!,
    editor.view,
    preview,
    scrollSync,
    () => showLinkTarget(null),
  );
  preview.navigateToSource = (offset) => {
    if (
      ready &&
      !printing &&
      !exclusive &&
      !clipboardBusy &&
      !modalOpen() &&
      viewModes.mode !== 'viewer' &&
      preview.renderedText === state.text
    )
      editor.revealSource(offset, false);
  };
  editor.layoutChanged = () => scrollSync.refresh();
  const resize = new ResizeObserver((entries) =>
    scrollSync.refresh(
      entries.some((entry) => entry.target === editor.view.scrollDOM),
    ),
  );
  resize.observe(editor.view.scrollDOM);
  resize.observe(editor.view.contentDOM);
  window.addEventListener(
    'unload',
    () => {
      resize.disconnect();
      removePaneActivity();
      scrollSync.destroy();
    },
    { once: true },
  );
  ready = true;
  refresh();
  if (resume) {
    split.set(resume.sourceWidth);
    zoom.set(resume.zoom ?? 100);
    restoreSelection(editor.view, resume.selection);
    viewModes.set(resume.mode);
    scrollSync.restore(resume.scroll);
  }
  preview.update(state.text);
  if (viewModes.mode === 'viewer')
    document.querySelector<HTMLIFrameElement>('#preview')!.focus();
  else editor.focus();
  await checkExternal();
}
guard(start);
