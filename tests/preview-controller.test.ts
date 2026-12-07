import { afterEach, expect, it, vi } from 'vitest';
import { Preview } from '../src/preview';
import { mappedMarkdownHtml } from '../src/markdown';

class WorkerStub {
  static current: WorkerStub;
  onmessage!: (event: MessageEvent) => void;
  onerror: unknown;
  sent: { revision: number; text: string }[] = [];
  constructor() {
    WorkerStub.current = this;
  }
  postMessage(message: { revision: number; text: string }) {
    this.sent.push(message);
  }
  reply(revision: number, html: string) {
    this.onmessage(new MessageEvent('message', { data: { revision, html } }));
  }
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

async function setup() {
  vi.useFakeTimers();
  vi.stubGlobal('Worker', WorkerStub);
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-same-origin');
  document.body.append(frame);
  vi.spyOn(frame.contentWindow!, 'scrollTo').mockImplementation(
    () => undefined,
  );
  const image = vi.fn().mockResolvedValue('data:image/png;base64,eA==');
  const preview = new Preview(frame, image, vi.fn(), vi.fn());
  // jsdom doesn't navigate srcdoc; initialize its static article and signal load.
  frame.contentDocument!.body.innerHTML = '<article></article>';
  frame.dispatchEvent(new Event('load'));
  await preview.ready;
  return { frame, image, preview, worker: WorkerStub.current };
}

it('scrolls up with k/i and down with j, including repeat, and respects guards', async () => {
  const { frame, preview } = await setup();
  const doc = frame.contentDocument!;
  const scroll = vi
    .spyOn(frame.contentWindow!, 'scrollBy')
    .mockImplementation(() => {});
  const press = (key: string, options: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...options,
    });
    doc.dispatchEvent(event);
    return event;
  };
  expect(press('j').defaultPrevented).toBe(true);
  expect(scroll.mock.calls.at(-1)![1]).toBeGreaterThan(0);
  for (const key of ['k', 'i']) {
    expect(press(key).defaultPrevented).toBe(true);
    expect(scroll.mock.calls.at(-1)![1]).toBeLessThan(0);
  }
  press('j', { repeat: true });
  press('k', { repeat: true });
  expect(scroll.mock.calls.at(-1)![1]).toBeLessThan(0);
  expect(scroll).toHaveBeenCalledTimes(5);
  scroll.mockClear();
  for (const options of [
    { ctrlKey: true },
    { altKey: true },
    { metaKey: true },
    { shiftKey: true },
    { isComposing: true },
    { keyCode: 229 },
  ])
    for (const key of ['j', 'k', 'i']) press(key, options);
  preview.canScroll = () => false;
  press('j');
  press('k');
  preview.canScroll = () => true;
  preview.setActive(false);
  expect(doc.documentElement.dataset.active).toBe('false');
  press('i');
  press('k');
  preview.setActive(true);
  const input = doc.createElement('input');
  doc.body.append(input);
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'j', bubbles: true, cancelable: true }),
  );
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'k', bubbles: true, cancelable: true }),
  );
  expect(scroll).not.toHaveBeenCalled();
});

it('forwards Alt+V from the sandboxed preview to the View menu', async () => {
  const { frame } = await setup();
  const received = vi.fn();
  document.addEventListener('keydown', received, { once: true });
  frame.contentDocument!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'v',
      altKey: true,
      bubbles: true,
      cancelable: true,
    }),
  );
  expect(received).toHaveBeenCalledOnce();
  expect(received.mock.calls[0][0].altKey).toBe(true);
  expect(received.mock.calls[0][0].key).toBe('v');
});

it('forwards Alt+T from the preview to the Tools menu', async () => {
  const { frame } = await setup();
  const received = vi.fn();
  document.addEventListener('keydown', received, { once: true });
  frame.contentDocument!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 't',
      altKey: true,
      bubbles: true,
      cancelable: true,
    }),
  );
  expect(received).toHaveBeenCalledOnce();
  expect(received.mock.calls[0][0].altKey).toBe(true);
  expect(received.mock.calls[0][0].key).toBe('t');
});

it('forwards zoom keys including numpad identity and suppresses the iframe default zoom', async () => {
  const { frame, preview } = await setup();
  preview.setZoom(180);
  expect(
    frame.contentDocument!.documentElement.style.getPropertyValue(
      '--document-scale',
    ),
  ).toBe('1.8');
  for (const [key, code] of [
    [';', 'Semicolon'],
    ['+', 'Equal'],
    ['Add', 'NumpadAdd'],
    ['-', 'Minus'],
    ['0', 'Digit0'],
  ]) {
    const received = vi.fn();
    document.addEventListener('keydown', received, { once: true });
    const event = new KeyboardEvent('keydown', {
      key,
      code,
      ctrlKey: true,
      shiftKey: key === '+',
      bubbles: true,
      cancelable: true,
    });
    frame.contentDocument!.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(received).toHaveBeenCalledOnce();
    expect(received.mock.calls[0][0].code).toBe(code);
    expect(received.mock.calls[0][0].shiftKey).toBe(key === '+');
  }
});

it('accepts a bounded snapshot during continuous input, then refuses older results', async () => {
  const { frame, preview, worker } = await setup();
  preview.update('first');
  vi.advanceTimersByTime(200);
  const first = worker.sent[0].revision;
  preview.update('still typing');
  worker.reply(first, '<p>first</p>');
  await Promise.resolve();
  await Promise.resolve();
  expect(frame.contentDocument!.querySelector('article')!.textContent).toBe(
    'first',
  );
  expect(preview.renderedText).toBe('first');
  vi.advanceTimersByTime(200);
  const latest = worker.sent[1].revision;
  worker.reply(latest, '<p>latest</p>');
  await Promise.resolve();
  await Promise.resolve();
  worker.reply(first, '<p>stale</p>');
  await Promise.resolve();
  expect(frame.contentDocument!.querySelector('article')!.textContent).toBe(
    'latest',
  );
  expect(preview.renderedText).toBe('still typing');
});

it('blocks external image loading by default and never gives links script URLs', async () => {
  const { frame, image, preview, worker } = await setup();
  preview.update('image');
  vi.advanceTimersByTime(200);
  worker.reply(
    worker.sent[0].revision,
    '<img data-winmd-src="https://example.invalid/pixel"><a href="javascript:alert(1)">link</a>',
  );
  await Promise.resolve();
  await Promise.resolve();
  expect(frame.contentDocument!.querySelector('img')).toBeNull();
  expect(
    frame.contentDocument!.querySelector('article')!.textContent,
  ).toContain('ブロック中');
  expect(image).not.toHaveBeenCalled();
  expect(frame.contentDocument!.querySelector('a')!.hasAttribute('href')).toBe(
    false,
  );
});

it('keeps local links inside the click bridge and strips their metadata from print output', async () => {
  const { frame, preview, worker } = await setup();
  const source = '[今回の記録](latest-continuation.md) / [JSON](summary.json)';
  preview.update(source);
  vi.advanceTimersByTime(200);
  worker.reply(worker.sent[0].revision, mappedMarkdownHtml(source));
  await Promise.resolve();
  await Promise.resolve();
  const anchors = [...frame.contentDocument!.querySelectorAll('a')];
  expect(anchors.map((a) => a.getAttribute('data-winmd-link'))).toEqual([
    'latest-continuation.md',
    'summary.json',
  ]);
  expect(anchors.map((a) => a.getAttribute('href'))).toEqual(['#', '#']);
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0);
    return 0;
  });
  const target = document.createElement('article');
  const pending = preview.preparePrint(source, target);
  await Promise.resolve();
  worker.reply(worker.sent.at(-1)!.revision, mappedMarkdownHtml(source));
  await pending;
  expect(target.querySelector('[data-winmd-link],a[href]')).toBeNull();
  expect(target.textContent).toBe('今回の記録 / JSON\n');
});

it('prints the latest unsaved text and keeps raw HTML and blocked images safe', async () => {
  const { preview, worker } = await setup();
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0);
    return 0;
  });
  const target = document.createElement('article');
  document.body.append(target);
  preview.update('old');
  vi.advanceTimersByTime(200);
  const old = worker.sent[0].revision;
  const pending = preview.preparePrint('unsaved 最新', target);
  await Promise.resolve();
  const latest = worker.sent.at(-1)!;
  expect(latest.text).toBe('unsaved 最新');
  worker.reply(old, '<p>old</p>');
  worker.reply(
    latest.revision,
    '<h1 data-winmd-line="1">unsaved 最新</h1><script>bad()</script><img data-winmd-src="https://tracking.invalid/x"><input type="checkbox" checked>',
  );
  await pending;
  expect(target.querySelector('h1')?.textContent).toBe('unsaved 最新');
  expect(target.querySelector('script,img')).toBeNull();
  expect(target.querySelector('[data-winmd-line]')).toBeNull();
  expect(target.textContent).toContain('ブロック中');
  expect(target.querySelector<HTMLInputElement>('input')!.disabled).toBe(true);
});

it('navigates on plain clicks but preserves links, selection, modifiers and stale snapshots', async () => {
  const { frame, preview, worker } = await setup();
  const source = '# 題\n\nクリック **強調** [リンク](https://example.com)';
  const navigate = vi.fn();
  preview.navigateToSource = navigate;
  preview.update(source);
  vi.advanceTimersByTime(200);
  worker.reply(worker.sent.at(-1)!.revision, mappedMarkdownHtml(source));
  await Promise.resolve();
  await Promise.resolve();
  const doc = frame.contentDocument!;
  const strong = doc.querySelector('strong')!;
  const text = strong.firstChild!;
  Object.defineProperty(doc, 'caretPositionFromPoint', {
    configurable: true,
    value: () => ({ offsetNode: text, offset: 1 }),
  });
  strong.dispatchEvent(new MouseEvent('click', { bubbles: true, button: 0 }));
  expect(navigate).toHaveBeenLastCalledWith(source.indexOf('強調') + 1);
  navigate.mockClear();
  doc
    .querySelector('a')!
    .dispatchEvent(new MouseEvent('click', { bubbles: true }));
  strong.dispatchEvent(
    new MouseEvent('click', { bubbles: true, ctrlKey: true }),
  );
  const selection = doc.getSelection()!;
  const range = doc.createRange();
  range.selectNodeContents(strong);
  selection.addRange(range);
  strong.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  selection.removeAllRanges();
  preview.update('newer source');
  strong.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  expect(navigate).not.toHaveBeenCalled();
});

it('preserves rendered inline/display math in the printable document', async () => {
  const { preview, worker } = await setup();
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0);
    return 0;
  });
  const source = String.raw`式 $x^2$\n\n$$\frac{a}{b}$$`;
  const target = document.createElement('article');
  document.body.append(target);
  const pending = preview.preparePrint(source, target);
  await Promise.resolve();
  const latest = worker.sent.at(-1)!;
  worker.reply(latest.revision, mappedMarkdownHtml(source));
  await pending;
  expect(target.querySelectorAll('math')).toHaveLength(2);
  expect(target.querySelector('mfrac')).not.toBeNull();
  expect(
    target.querySelector(
      '[data-winmd-math],[data-winmd-line],[data-winmd-from]',
    ),
  ).toBeNull();
});
