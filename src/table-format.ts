import { Marked } from 'marked';

const segments = new Intl.Segmenter('ja', { granularity: 'grapheme' });

/** Monospaced text columns: Japanese/fullwidth glyphs and emoji occupy two cells. */
export function textColumns(text: string): number {
  let width = 0;
  for (const { segment } of segments.segment(text)) {
    if (/\p{Emoji_Presentation}|\uFE0F/u.test(segment)) {
      width += 2;
      continue;
    }
    for (const character of segment) {
      if (/[\p{Mark}\p{Default_Ignorable_Code_Point}]/u.test(character))
        continue;
      const cp = character.codePointAt(0)!;
      width +=
        (cp >= 0x1100 && cp <= 0x115f) ||
        cp === 0x2329 ||
        cp === 0x232a ||
        (cp >= 0x2e80 && cp <= 0xa4cf && cp !== 0x303f) ||
        (cp >= 0xac00 && cp <= 0xd7a3) ||
        (cp >= 0xf900 && cp <= 0xfaff) ||
        (cp >= 0xfe10 && cp <= 0xfe19) ||
        (cp >= 0xfe30 && cp <= 0xfe6f) ||
        (cp >= 0xff01 && cp <= 0xff60) ||
        (cp >= 0xffe0 && cp <= 0xffe6) ||
        (cp >= 0x1b000 && cp <= 0x1b2ff) ||
        (cp >= 0x1f200 && cp <= 0x1f251) ||
        (cp >= 0x20000 && cp <= 0x3fffd)
          ? 2
          : 1;
    }
  }
  return width;
}

/** GFM pipe boundaries depend on backslash parity, including inside inline code. */
function cells(line: string): string[] {
  const text = line.trim();
  const result: string[] = [];
  let from = 0,
    slashes = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '|' && slashes % 2 === 0) {
      result.push(text.slice(from, i).trim());
      from = i + 1;
    }
    slashes = char === '\\' ? slashes + 1 : 0;
  }
  result.push(text.slice(from).trim());
  if (text.startsWith('|')) result.shift();
  if (from === text.length) result.pop();
  return result;
}

/** Format one complete selected GFM table; reject prose, code and lossy ragged rows. */
export function formatTable(
  text: string,
  measure = textColumns,
): string | null {
  if (text.length > 512 * 1024 || text.includes('\t')) return null;
  const lines = text.split('\n');
  let start = 0,
    end = lines.length;
  while (start < end && !lines[start].trim()) start++;
  while (end > start && !lines[end - 1].trim()) end--;
  const body = lines.slice(start, end);
  if (
    body.length < 2 ||
    body.length > 10000 ||
    body.some((line) => /^ {4}|^\s*$/.test(line))
  )
    return null;
  const tokens = new Marked({ gfm: true })
    .lexer(body.join('\n'))
    .filter((token) => token.type !== 'space');
  if (
    tokens.length !== 1 ||
    tokens[0].type !== 'table' ||
    tokens[0].rows.length !== body.length - 2
  )
    return null;
  const rows = body.map(cells);
  const count = rows[0].length;
  if (
    !count ||
    count > 128 ||
    rows[1].length !== count ||
    rows.some((row) => row.length > count)
  )
    return null;
  if (rows[1].some((cell) => !/^:?-+:?$/.test(cell))) return null;
  const align = rows[1].map((cell) =>
    cell.startsWith(':') && cell.endsWith(':')
      ? 'center'
      : cell.endsWith(':')
        ? 'right'
        : cell.startsWith(':')
          ? 'left'
          : 'none',
  );
  const widths: number[] = align.map((value) =>
    value === 'center' ? 5 : value === 'none' ? 3 : 4,
  );
  rows.forEach((row, i) => {
    if (i !== 1)
      row.forEach(
        (cell, c) =>
          (widths[c] = Math.max(widths[c], Math.ceil(measure(cell)))),
      );
  });
  // Bound padding amplification from one very wide cell across many short rows.
  const indent = body[0].match(/^ */)![0];
  if (
    body.length * (indent.length + widths.reduce((a, b) => a + b + 3, 2)) >
    2 * 1024 * 1024
  )
    return null;
  const formatted = rows.map((row, i) => {
    let actual = 0,
      expected = 0;
    const padded = widths.map((width, c) => {
      if (i === 1) {
        const left = align[c] === 'center' || align[c] === 'left' ? ':' : '';
        const right = align[c] === 'center' || align[c] === 'right' ? ':' : '';
        return left + '-'.repeat(width - left.length - right.length) + right;
      }
      const value = row[c] ?? '';
      const measured = measure(value);
      const padding = width - measured;
      const left =
        align[c] === 'right'
          ? Math.floor(padding)
          : align[c] === 'center'
            ? Math.floor(padding / 2)
            : 0;
      expected += width;
      const right = Math.max(
        0,
        Math.round(expected - actual - left - measured),
      );
      actual += left + measured + right;
      return ' '.repeat(left) + value + ' '.repeat(right);
    });
    return `${indent}| ${padded.join(' | ')} |`;
  });
  return [...lines.slice(0, start), ...formatted, ...lines.slice(end)].join(
    '\n',
  );
}
