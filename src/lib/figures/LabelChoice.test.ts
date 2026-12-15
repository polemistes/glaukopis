import { afterEach, describe, expect, it, vi } from 'vitest';

// The choice is mounted and used, so with the browser's Svelte: the tests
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

const { flushSync, mount, unmount } = await import('svelte');
const { default: LabelChoice } = await import('./LabelChoice.svelte');
const { NEW_LABEL, AS_FOR_ALL } = await import('./labels');

let done = () => {};
afterEach(() => done());

function setUp(props: { kind?: 'figure' | 'table'; label: string | null; usually?: string }) {
  const said: (string | null)[] = [];
  const target = document.body.appendChild(document.createElement('div'));
  const choice = mount(LabelChoice, {
    target,
    props: {
      kind: props.kind ?? 'figure',
      label: props.label,
      usually: props.usually ?? '',
      own: ['Map'],
      onchange: (label: string | null) => said.push(label),
    },
  });
  flushSync();
  done = () => {
    void unmount(choice);
    target.remove();
  };
  const select = () => target.querySelector<HTMLSelectElement>('[data-label-choice]');
  const choose = (value: string) => {
    const s = select()!;
    s.value = value;
    s.dispatchEvent(new Event('change', { bubbles: true }));
    flushSync();
  };
  return { target, said, select, choose };
}

describe('the label of an image in its panel', () => {
  it('is chosen among none, Figure, Table, those of the document and a new one', () => {
    const { select, choose, said } = setUp({ label: null });
    expect([...select()!.options].map((o) => o.textContent)).toEqual([
      'No label',
      'Figure',
      'Table',
      'Map',
      'New label…',
    ]);
    expect(select()!.value).toBe('');
    choose('figure');
    choose('Map');
    choose('');
    expect(said).toEqual(['figure', 'Map', '']);
  });

  it('is as for all images first, where all are said to have one', () => {
    const { select, choose, said } = setUp({ label: null, usually: 'figure' });
    expect(select()!.options[0].textContent).toBe('As for all images: Figure');
    expect(select()!.value).toBe(AS_FOR_ALL);
    choose('');
    choose(AS_FOR_ALL);
    expect(said).toEqual(['', null]);
  });

  it('can be one written anew, which nothing written leaves as it was', () => {
    const { target, choose, said, select } = setUp({ kind: 'table', label: 'table' });
    choose(NEW_LABEL);
    const field = target.querySelector<HTMLInputElement>('[data-label-written]')!;
    expect(field).not.toBeNull();
    field.value = '  Plan ';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    flushSync();
    expect(said).toEqual(['Plan']);
    // It is then among them, and chosen.
    expect([...select()!.options].map((o) => o.value)).toContain('Plan');
    expect(select()!.value).toBe('Plan');
    choose(NEW_LABEL);
    const again = target.querySelector<HTMLInputElement>('[data-label-written]')!;
    again.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    flushSync();
    expect(said).toEqual(['Plan']);
    expect(select()).not.toBeNull();
  });
});
