import { basicSetup } from 'codemirror';
import { Compartment, EditorState, Transaction } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { markdown } from '@codemirror/lang-markdown';
import {
  indentWithTab,
  undo,
  undoDepth,
  isolateHistory,
} from '@codemirror/commands';
import {
  search,
  openSearchPanel,
  findNext,
  findPrevious,
} from '@codemirror/search';
import {
  imagePaste,
  insertPastedImage,
  type ImagePasteOptions,
} from './image-paste';
import { formatTimestamp, type ClipboardContents } from './editing';
import { editorLinks, type EditorLinks } from './editor-links';
import { ensureSyntaxTree } from '@codemirror/language';
import { formatTable } from './table-format';

export class MarkdownEditor {
  readonly view: EditorView;
  layoutChanged?: () => void;
  private readonly access = new Compartment();
  constructor(
    parent: HTMLElement,
    text: string,
    readOnly: boolean,
    onEdit: (text: string) => void,
    private readonly paste?: ImagePasteOptions,
    private readonly links?: EditorLinks,
  ) {
    this.view = new EditorView({
      parent,
      state: this.state(text, readOnly, onEdit),
    });
  }
  private state(
    text: string,
    readOnly: boolean,
    onEdit: (text: string) => void,
  ): EditorState {
    return EditorState.create({
      doc: text,
      extensions: [
        basicSetup,
        markdown(),
        this.links ? editorLinks(this.links) : [],
        this.paste ? imagePaste(this.paste) : [],
        search({ top: true }),
        keymap.of([
          indentWithTab,
          {
            key: 'F5',
            run: () => {
              this.insertTimestamp();
              return true;
            },
          },
          {
            key: 'Mod-h',
            run: (view) => {
              if (view.composing) return false;
              openSearchPanel(view);
              view.dom
                .querySelector<HTMLInputElement>('input[name="replace"]')
                ?.focus();
              return true;
            },
          },
        ]),
        EditorState.phrases.of({
          Find: '検索',
          Replace: '置換',
          next: '次へ',
          previous: '前へ',
          all: 'すべて選択',
          'match case': '大文字小文字',
          regexp: '正規表現',
          'by word': '単語単位',
          replace: '置換',
          'replace all': 'すべて置換',
          close: '閉じる',
          'Go to line': '行へ移動',
          go: '移動',
          'Fold line': '行を折りたたむ',
          'Unfold line': '行を展開',
        }),
        EditorView.lineWrapping,
        this.access.of([
          EditorState.readOnly.of(readOnly),
          EditorView.editable.of(!readOnly),
        ]),
        EditorView.contentAttributes.of({
          'aria-label': 'Markdownソース編集',
          spellcheck: 'false',
        }),
        EditorView.theme({
          '&': {
            height: '100%',
            fontSize: 'calc(14px * var(--document-scale, 1))',
          },
          '.cm-scroller': {
            overflow: 'auto',
            overflowAnchor: 'none',
            fontFamily:
              '"Cascadia Code", "BIZ UDGothic", "Yu Gothic UI", Consolas, monospace',
            lineHeight: '1.85',
          },
          '.cm-content': { padding: '20px 0' },
          '.cm-line': { padding: '0 22px' },
          '.cm-gutters': {
            background: '#f8f9fb',
            color: '#929baa',
            border: 'none',
          },
          '.cm-activeLine': { background: '#edf3ff88' },
          '.cm-focused': { outline: 'none' },
        }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) onEdit(update.state.doc.toString());
          if (update.geometryChanged || update.viewportChanged)
            requestAnimationFrame(() => this.layoutChanged?.());
        }),
      ],
    });
  }
  // Explicit reload is the only operation which intentionally resets Undo history.
  reload(
    text: string,
    readOnly: boolean,
    onEdit: (text: string) => void,
    preservePosition = false,
  ): void {
    const selection = this.view.state.selection.main;
    const scrollTop = this.view.scrollDOM.scrollTop;
    let next = this.state(text, readOnly, onEdit);
    if (preservePosition)
      next = next.update({
        selection: {
          anchor: Math.min(selection.anchor, next.doc.length),
          head: Math.min(selection.head, next.doc.length),
        },
      }).state;
    this.view.setState(next);
    if (preservePosition) this.view.scrollDOM.scrollTop = scrollTop;
  }
  search(): void {
    this.view.focus();
    openSearchPanel(this.view);
  }
  replace(): void {
    this.search();
    this.view.dom
      .querySelector<HTMLInputElement>('input[name="replace"]')
      ?.focus();
  }
  findNext(backwards = false): void {
    this.view.focus();
    (backwards ? findPrevious : findNext)(this.view);
  }
  revealSource(offset: number, focus = true): void {
    if (this.view.composing || !Number.isSafeInteger(offset)) return;
    const position = Math.max(0, Math.min(this.view.state.doc.length, offset));
    if (focus) this.focus();
    this.view.dispatch({
      selection: { anchor: position },
      effects: EditorView.scrollIntoView(position, { y: 'center' }),
    });
  }
  get canEdit(): boolean {
    return !this.view.state.readOnly && !this.view.composing;
  }
  get hasSelection(): boolean {
    return this.view.state.selection.ranges.some((range) => !range.empty);
  }
  get canUndo(): boolean {
    return this.canEdit && undoDepth(this.view.state) > 0;
  }
  undo(): void {
    if (this.canUndo) undo(this.view);
    this.focus();
  }
  deleteSelection(): void {
    if (this.canEdit && this.hasSelection)
      this.insertText('', 'delete.selection');
    this.focus();
  }
  insertTimestamp(date = new Date()): void {
    if (this.canEdit) this.insertText(formatTimestamp(date));
    this.focus();
  }
  private tableEdit(): { from: number; to: number; text: string } | null {
    if (
      !this.canEdit ||
      this.view.state.selection.ranges.length !== 1 ||
      !this.hasSelection
    )
      return null;
    const { doc, selection } = this.view.state;
    const range = selection.main;
    const from = doc.lineAt(range.from).from;
    const to = doc.lineAt(range.to - 1).to;
    if (to - from > 512 * 1024) return null;
    const tree = ensureSyntaxTree(this.view.state, to, 50);
    if (!tree) return null;
    for (let node = tree.resolveInner(from, 1); node; node = node.parent!)
      if (['FencedCode', 'CodeBlock', 'CodeText'].includes(node.name))
        return null;
    // Japanese fallback glyphs need not be exactly twice Cascadia's ASCII width.
    // Use actual source-font metrics when available, with Unicode columns as fallback.
    let measure: ((text: string) => number) | undefined;
    if (typeof CanvasRenderingContext2D !== 'undefined') {
      const context = document.createElement('canvas').getContext('2d');
      if (context) {
        const style = getComputedStyle(this.view.contentDOM);
        context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const space = context.measureText(' ').width;
        if (space > 0)
          measure = (value) => context.measureText(value).width / space;
      }
    }
    const text = formatTable(doc.sliceString(from, to), measure);
    return text === null ? null : { from, to, text };
  }
  get canFormatTable(): boolean {
    return this.tableEdit() !== null;
  }
  formatSelectedTable(): void {
    const edit = this.tableEdit();
    if (!edit) return;
    if (this.view.state.doc.sliceString(edit.from, edit.to) === edit.text) {
      this.focus();
      return;
    }
    const backwards =
      this.view.state.selection.main.anchor >
      this.view.state.selection.main.head;
    this.view.dispatch({
      changes: { from: edit.from, to: edit.to, insert: edit.text },
      selection: {
        anchor: backwards ? edit.from + edit.text.length : edit.from,
        head: backwards ? edit.from : edit.from + edit.text.length,
      },
      annotations: [
        Transaction.userEvent.of('input.table'),
        isolateHistory.of('full'),
      ],
    });
    this.focus();
  }
  private insertText(text: string, userEvent = 'input'): void {
    this.view.dispatch({
      ...this.view.state.replaceSelection(text.replace(/\r\n?/g, '\n')),
      annotations: [
        Transaction.userEvent.of(userEvent),
        isolateHistory.of('full'),
      ],
      scrollIntoView: true,
    });
  }
  async cut(writeText: (text: string) => Promise<void>): Promise<void> {
    if (!this.canEdit || !this.hasSelection) return;
    const { doc, selection } = this.view.state;
    const text = selection.ranges
      .map((range) => doc.sliceString(range.from, range.to))
      .join('\n');
    await writeText(text); // A failed clipboard write must never remove the original text.
    if (
      !this.canEdit ||
      this.view.state.doc !== doc ||
      !this.view.state.selection.eq(selection)
    )
      throw new Error(
        '切り取り中に編集位置が変わったため、本文は削除していません。',
      );
    this.insertText('', 'delete.cut');
    this.focus();
  }
  async pasteClipboard(read: () => Promise<ClipboardContents>): Promise<void> {
    if (!this.canEdit) return;
    const { doc, selection } = this.view.state;
    const contents = await read();
    if (
      !this.canEdit ||
      this.view.state.doc !== doc ||
      !this.view.state.selection.eq(selection)
    )
      throw new Error(
        '貼り付け中に編集位置が変わったため、挿入を中止しました。',
      );
    if (contents.type === 'image') {
      if (!this.paste) throw new Error('画像の貼り付けを利用できません。');
      await insertPastedImage(
        this.view,
        () => Promise.resolve(contents.png),
        this.paste,
      );
    } else this.insertText(contents.text, 'input.paste');
    this.focus();
  }
  setReadOnly(value: boolean): void {
    this.view.dispatch({
      effects: this.access.reconfigure([
        EditorState.readOnly.of(value),
        EditorView.editable.of(!value),
      ]),
    });
  }
  focus(): void {
    this.view.focus();
  }
}
