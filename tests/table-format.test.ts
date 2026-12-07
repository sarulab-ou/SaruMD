import { expect, it } from 'vitest';
import { formatTable, textColumns } from '../src/table-format';
import { markdownHtml } from '../src/markdown';

it('aligns Japanese and Latin text by display columns and keeps rendering and idempotence', () => {
  const original =
    '| 保存データ | NVIDIA | 猿渡研での提案 |\n| -------- | ----- | ------- |\n| 5G SRS I/Q | ○ | ○ |\n| 同期RGB画像 | ○ | ○ |\n| 3D Gaussian Splatting | - | ○ |\n| 屋内・屋外の多様な環境 | 限定的 | ○ |';
  const formatted = formatTable(original)!;
  expect(formatted).not.toBeNull();
  const positions = formatted.split('\n').map((line) =>
    line
      .split('|')
      .slice(0, -1)
      .map((_, i, parts) => textColumns(parts.slice(0, i + 1).join('|'))),
  );
  for (const row of positions) expect(row).toEqual(positions[0]);
  expect(markdownHtml(formatted)).toBe(markdownHtml(original));
  expect(formatTable(formatted)).toBe(formatted);
});

it('preserves left/right/center alignment, missing cells, blank lines and indentation', () => {
  const original =
    '\n  名前 | 数 | 中央\n  :-- | --: | :-:\n  日本語 | 123 | x\n  a | 4\n';
  const formatted = formatTable(original)!;
  expect(formatted).not.toBeNull();
  expect(formatted.startsWith('\n  |')).toBe(true);
  expect(formatted.endsWith('\n')).toBe(true);
  expect(markdownHtml(formatted)).toBe(markdownHtml(original));
  expect(formatted.split('\n')[2]).toMatch(/:---+.*---+:.*:---+:/);
});

it('keeps escaped pipes, backslash parity, inline code and markup intact', () => {
  const original = String.raw`| 列 | 内容 |
| --- | --- |
| a\|b | ${'`'}x\|y${'`'} |
| c\\ | **[link](https://example.com)** |`;
  const formatted = formatTable(original)!;
  expect(formatted).not.toBeNull();
  expect(markdownHtml(formatted)).toBe(markdownHtml(original));
  expect(formatted).toContain(String.raw`a\|b`);
  expect(formatted).toContain(String.raw`c\\`);
});

it('counts fullwidth, halfwidth, combining characters and emoji without splitting graphemes', () => {
  expect(textColumns('ABC日本語')).toBe(9);
  expect(textColumns('Ａｶ')).toBe(3);
  expect(textColumns('e\u0301')).toBe(1);
  expect(textColumns('👩‍💻🇯🇵')).toBe(4);
});

it('rejects prose, fences, extra cells, tabs and excessive padding without discarding data', () => {
  for (const input of [
    'a | b',
    '|a|b|\n|---|---|\n|x|y|z|',
    '```md\n|a|\n|---|\n```',
    '|a|\n|---|\n\nprose',
    '|a\tb|\n|---|',
    '|' + 'a'.repeat(3000) + '|\n|---|\n' + '|x|\n'.repeat(1000),
  ])
    expect(formatTable(input)).toBeNull();
});
