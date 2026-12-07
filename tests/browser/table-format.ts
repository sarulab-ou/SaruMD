import '../../src/style.css';
import { MarkdownEditor } from '../../src/editor';
import { markdownHtml } from '../../src/markdown';
import { setupMenus } from '../../src/menu';
import { redo } from '@codemirror/commands';

const settle = async () => {
  for (let i = 0; i < 10; i++) await new Promise(requestAnimationFrame);
};
try {
  const template = new DOMParser().parseFromString(
    await (await fetch('/index.html')).text(),
    'text/html',
  );
  document.body.innerHTML = template.body.innerHTML;
  document.querySelectorAll('script').forEach((node) => node.remove());
  const table =
    '| 保存データ                  | NVIDIA | 猿渡研での提案 |\n| -------------------- | ------ | ------- |\n' +
    [
      '5G SRS I/Q',
      'Wi-Fi CSI',
      'UWB CIR',
      '同期RGB画像',
      'Depth画像',
      'LiDAR点群',
      '3D Gaussian Splatting',
      'IMU',
      'cm級位置Ground Truth',
      '6DoF姿勢Ground Truth',
      '屋内・屋外の多様な環境',
      '長期間の環境変化',
    ]
      .map(
        (value, i) =>
          `| ${value} | ${i === 3 ? '**2.5 ms (400 Hz)**' : i === 10 ? '限定的' : i % 2 ? '○' : '-'} | ${i === 4 ? '4本 (2×2または1×4)' : '○'} |`,
      )
      .join('\n');
  const original =
    '前の段落 sample_id_01 file_name.md __value__\n\n' + table + '\n\n後の段落';
  const editor = new MarkdownEditor(
    document.querySelector('#editor')!,
    original,
    false,
    () => {},
  );
  const button = document.querySelector<HTMLButtonElement>('#format-table')!;
  const menu = document.querySelector<HTMLElement>('#edit-menu')!;
  setupMenus(
    [
      {
        trigger: document.querySelector('#edit-menu-button')!,
        menu,
        key: 'e',
        onOpen: () => {
          button.disabled = !editor.canFormatTable;
        },
      },
    ],
    () => false,
  );
  button.addEventListener('click', () => editor.formatSelectedTable());
  const open = () =>
    document.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'e',
        altKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
  await document.fonts.ready;
  await settle();
  open();
  if (!button.disabled) throw new Error('Unselected table enabled');
  document.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  editor.view.dispatch({
    selection: {
      anchor: original.indexOf('|'),
      head: original.indexOf('|') + table.length + 1,
    },
  });
  open();
  if (button.disabled) throw new Error('Selected table disabled');
  button.click();
  await settle();
  const formatted = editor.view.state.doc.toString();
  if (
    !menu.hidden ||
    formatted === original ||
    markdownHtml(formatted) !== markdownHtml(original)
  )
    throw new Error('Menu did not format or changed rendering');
  const pipePositions = [...editor.view.contentDOM.querySelectorAll('.cm-line')]
    .filter((line) => line.textContent?.startsWith('|'))
    .map((line) => {
      const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
      const result: number[] = [];
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        for (let i = 0; i < node.textContent!.length; i++)
          if (node.textContent![i] === '|') {
            const range = document.createRange();
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            result.push(range.getBoundingClientRect().left);
          }
      }
      return result;
    });
  if (
    pipePositions.length !== 14 ||
    pipePositions.some((row) => row.length !== 4)
  )
    throw new Error('Expected 14 visible table lines');
  const deltas = pipePositions[0].map(
    (_, c) =>
      Math.max(...pipePositions.map((row) => row[c])) -
      Math.min(...pipePositions.map((row) => row[c])),
  );
  if (Math.max(...deltas) > 1)
    throw new Error(
      'Pipe columns are not visually aligned: ' +
        JSON.stringify({ deltas, pipePositions, formatted }),
    );
  const context = document.createElement('canvas').getContext('2d')!;
  const style = getComputedStyle(editor.view.contentDOM);
  context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const narrow = context.measureText('iiii').width;
  const wideLatin = context.measureText('WWWW').width;
  const japanese = context.measureText('日本').width;
  if (Math.abs(narrow - wideLatin) > 0.1 || Math.abs(narrow - japanese) > 0.1)
    throw new Error('Japanese and ASCII do not share a fixed grid');
  // A fixed grid alone is insufficient: BIZ UDGothic's underscore can be faint.
  const glyphCanvas = document.createElement('canvas');
  glyphCanvas.width = 80;
  glyphCanvas.height = 60;
  const glyphContext = glyphCanvas.getContext('2d')!;
  const underscoreInk = [14, 18].flatMap((size) =>
    [400, 700].map((weight) => {
      glyphContext.clearRect(0, 0, 80, 60);
      glyphContext.font = `${weight} ${size}px ${style.fontFamily}`;
      glyphContext.fillText('_', 10, 30);
      const data = glyphContext.getImageData(0, 0, 80, 60).data;
      let maxAlpha = 0;
      for (let i = 3; i < data.length; i += 4)
        maxAlpha = Math.max(maxAlpha, data[i]);
      if (maxAlpha < 128)
        throw new Error(`Underscore is too faint at ${size}px/${weight}`);
      for (const sample of ['iiii', 'WWWW', '日本', '____'])
        if (Math.abs(glyphContext.measureText(sample).width - size * 2) > 0.1)
          throw new Error(`Source font grid changed at ${size}px/${weight}`);
      return { size, weight, maxAlpha };
    }),
  );
  const selected = editor.view.state.selection.main;
  if (
    editor.view.state.doc.sliceString(selected.from, selected.to) !==
    formatted.slice(original.indexOf('|'), formatted.lastIndexOf('|') + 1)
  )
    throw new Error('Table selection lost');
  editor.formatSelectedTable();
  if (editor.view.state.doc.toString() !== formatted)
    throw new Error('Formatting is not idempotent');
  editor.undo();
  if (editor.view.state.doc.toString() !== original)
    throw new Error('Undo did not restore original');
  redo(editor.view);
  if (editor.view.state.doc.toString() !== formatted)
    throw new Error('Redo failed');
  await fetch('/__scroll_probe_result', {
    method: 'POST',
    body: JSON.stringify({
      status: 'PASS',
      pipeColumnDeltasPx: deltas,
      spaceWidthPx: editor.view.defaultCharacterWidth,
      fontFamily: style.fontFamily,
      monospaceWidths: { narrow, wideLatin, japanese },
      underscoreInk,
      renderingUnchanged: true,
      undoRedo: true,
      formatted,
    }),
  });
} catch (error) {
  await fetch('/__scroll_probe_result', {
    method: 'POST',
    body: JSON.stringify({ status: 'FAIL', error: String(error) }),
  });
}
