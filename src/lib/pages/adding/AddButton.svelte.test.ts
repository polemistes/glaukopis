import { afterEach, describe, expect, it, vi } from 'vitest';

// The button is mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);

const { flushSync, mount, unmount } = await import('svelte');
const { menuState } = await import('$lib/ui/menu.svelte');
const { default: AddButton } = await import('./AddButton.svelte');

let done = () => {};
afterEach(() => {
  done();
  done = () => {};
  menuState.close();
});

function setUp(adding: 'box' | null = null) {
  const onadd = vi.fn();
  const target = document.createElement('div');
  document.body.append(target);
  const button = mount(AddButton, { target, props: { adding, onadd, pages: () => [] } });
  flushSync();
  done = () => {
    void unmount(button);
    target.remove();
  };
  const press = () => {
    target.querySelector<HTMLButtonElement>('[data-pages-add]')!.click();
    flushSync();
  };
  return { onadd, press, target };
}

describe('Add, in the bar of the pages', () => {
  it('offers a text box, a picture, a line, a shape, and a box for an image or an element, and each is drawn when it is chosen', () => {
    const { onadd, press, target } = setUp();
    expect(target.textContent).toContain('Add');
    press();
    const items = menuState.current?.items ?? [];
    expect(items.map((item) => ('label' in item ? item.label : ''))).toEqual([
      'Text box',
      'Image',
      'Line',
      'Shape',
      'Freeform',
      '',
      'Image box',
      'Element box',
    ]);
    const line = items[2];
    if (line.kind === undefined || line.kind === 'item') line.action();
    expect(onadd).toHaveBeenCalledWith('line');
    const frame = items[7];
    if (frame.kind === undefined || frame.kind === 'item') frame.action();
    expect(onadd).toHaveBeenCalledWith('element-frame');
  });

  it('gives up what is being drawn when it is pressed again', () => {
    const { onadd, press, target } = setUp('box');
    expect(target.querySelector('[data-pages-add]')?.getAttribute('aria-pressed')).toBe('true');
    press();
    expect(menuState.current).toBeNull();
    expect(onadd).toHaveBeenCalledWith(null);
  });
});
