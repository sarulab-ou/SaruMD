/** Keep the last document pane selected while menus and the address bar have focus. */
export function setupPaneActivity(
  root: HTMLElement,
  frame: HTMLIFrameElement,
  preview: { setActive(active: boolean): void },
): () => void {
  const source = root.querySelector<HTMLElement>('.source-pane')!;
  const removals: (() => void)[] = [];
  const select = (pane: 'editor' | 'viewer') => {
    root.dataset.activePane = pane;
    preview.setActive(pane === 'viewer');
  };
  const listen = (target: EventTarget, type: string, callback: () => void) => {
    target.addEventListener(type, callback);
    removals.push(() => target.removeEventListener(type, callback));
  };
  listen(source, 'focusin', () => select('editor'));
  listen(source, 'pointerdown', () => select('editor'));
  listen(frame, 'focus', () => select('viewer'));
  listen(frame.contentWindow!, 'focus', () => select('viewer'));
  listen(frame.contentDocument!, 'focusin', () => select('viewer'));
  listen(frame.contentDocument!, 'pointerdown', () => select('viewer'));
  select(document.activeElement === frame ? 'viewer' : 'editor');
  return () => removals.forEach((remove) => remove());
}
