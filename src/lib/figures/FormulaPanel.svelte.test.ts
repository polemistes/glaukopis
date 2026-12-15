import { afterEach, describe, expect, it, vi } from 'vitest';

// The panel is mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../node_modules/svelte/src/reactivity/index-client.js'),
);
// What is shown of the formula is asked of the core, which is not here.
vi.mock('./math.svelte', () => ({ mathematics: { of: () => null } }));

const { flushSync, mount, unmount } = await import('svelte');
const { default: FormulaPanel } = await import('./FormulaPanel.svelte');

let done = () => {};

afterEach(() => {
  done();
  done = () => {};
});

function panel(tex: string) {
  const target = document.createElement('div');
  document.body.append(target);
  const mounted = mount(FormulaPanel, {
    target,
    props: { tex, display: true, numbered: false, ondone: () => {}, oncancel: () => {} },
  });
  flushSync();
  done = () => {
    unmount(mounted);
    target.remove();
  };
  const field = target.querySelector('textarea')!;
  const button = target.querySelector<HTMLButtonElement>('button[aria-label="May break here"]')!;
  /** Presses the button with the cursor at a place. */
  const press = (at: number) => {
    field.setSelectionRange(at, at);
    button.click();
    flushSync();
  };
  const refused = () => target.querySelector('.refused')?.textContent ?? null;
  return { field, press, refused };
}

describe('the button that says where a formula may break', () => {
  it('puts the mark where the cursor is', () => {
    const { field, press, refused } = panel('a + b = c + d');
    press(6);
    expect(field.value).toBe('a + b \\allowbreak = c + d');
    expect(refused()).toBeNull();
  });

  it('puts nothing within a fraction, and says why', () => {
    const { field, press, refused } = panel('\\frac{a + b}{c} = d');
    press(8);
    expect(field.value).toBe('\\frac{a + b}{c} = d');
    expect(refused()).toBe(
      'A formula cannot break within a fraction, braces or brackets that grow.',
    );
    // Where it can, it is put in, and nothing more is said.
    press(15);
    expect(field.value).toBe('\\frac{a + b}{c} \\allowbreak = d');
    expect(refused()).toBeNull();
  });
});
