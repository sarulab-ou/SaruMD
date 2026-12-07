import { afterEach, expect, it, vi } from 'vitest';
import { setupPaneActivity } from '../src/pane-activity';

afterEach(() => document.body.replaceChildren());

it('tracks editor and iframe interaction, retains selection over menus, and cleans up', () => {
  document.body.innerHTML =
    '<button id="menu">表示</button><main id="split"><section class="source-pane"><input></section><iframe></iframe></main>';
  const root = document.querySelector<HTMLElement>('#split')!;
  const frame = root.querySelector('iframe')!;
  const setActive = vi.fn();
  const remove = setupPaneActivity(root, frame, { setActive });
  expect(root.dataset.activePane).toBe('editor');
  expect(setActive).toHaveBeenLastCalledWith(false);
  frame.contentDocument!.dispatchEvent(new Event('pointerdown'));
  expect(root.dataset.activePane).toBe('viewer');
  expect(setActive).toHaveBeenLastCalledWith(true);
  document.querySelector<HTMLButtonElement>('#menu')!.focus();
  expect(root.dataset.activePane).toBe('viewer');
  root.querySelector('input')!.focus();
  expect(root.dataset.activePane).toBe('editor');
  frame.contentWindow!.dispatchEvent(new Event('focus'));
  expect(root.dataset.activePane).toBe('viewer');
  remove();
  root.querySelector('.source-pane')!.dispatchEvent(new Event('pointerdown'));
  expect(root.dataset.activePane).toBe('viewer');
});
