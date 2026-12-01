import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SnippetTree } from './tree/snippets.svelte';

// The tags are mounted and changed under them, so with the browser's Svelte.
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
// What is asked first is answered here: yes, and what was asked is kept.
const asked = vi.hoisted(() => ({ questions: [] as unknown[] }));
vi.mock('$lib/ui/confirm.svelte', () => ({
  confirm: async (q: unknown) => {
    asked.questions.push(q);
    return true;
  },
}));

const { flushSync, mount, tick, unmount } = await import('svelte');
const { treeKeptNowhere } = await import('./tree/snippets.svelte');
const { default: TagFilter } = await import('./TagFilter.svelte');

let done = () => {};
afterEach(() => {
  done();
  done = () => {};
  asked.questions = [];
});

function setUp(notebook: SnippetTree) {
  const target = document.body.appendChild(document.createElement('div'));
  const state = $state({ on: [] as string[] });
  const tags = mount(TagFilter, {
    target,
    props: {
      notebook,
      get on() {
        return state.on;
      },
      ontags: (next: string[]) => (state.on = next),
    },
  });
  flushSync();
  done = () => {
    unmount(tags);
    target.remove();
  };
  const rows = () =>
    Array.from(target.querySelectorAll<HTMLElement>('[data-tag-row]')).map((r) => ({
      tag: r.dataset.tagRow,
      count: r.querySelector('.count')!.textContent,
      on: r.getAttribute('aria-pressed') === 'true',
    }));
  const row = (tag: string) => target.querySelector<HTMLElement>(`[data-tag-row="${tag}"]`)!;
  return { target, state, rows, row };
}

describe('the tags in the filter of Snippets', () => {
  it('shows the tags as words are sorted, with their counts; a press turns one on and off', () => {
    const nb = treeKeptNowhere();
    const a = nb.addSnippet({ tags: ['owls', 'Athena'] });
    nb.addSnippet({ tags: ['owls'] });
    const { rows, row, state, target } = setUp(nb);
    expect(rows()).toEqual([
      { tag: 'Athena', count: '1', on: false },
      { tag: 'owls', count: '2', on: false },
    ]);
    row('owls').click();
    flushSync();
    row('Athena').click();
    flushSync();
    expect(state.on).toEqual(['owls', 'Athena']);
    expect(rows().map((r) => r.on)).toEqual([true, true]);
    row('owls').click();
    flushSync();
    expect(state.on).toEqual(['Athena']);
    nb.removeTag([a], 'Athena');
    nb.deleteTag('owls');
    flushSync();
    expect(target.querySelector('[data-tag-filter]')).toBeNull();
  });

  it('renames a tag in place by F2, asking first where a tag of that name is there, and the tag that was on stays on', async () => {
    const nb = treeKeptNowhere();
    const a = nb.addSnippet({ tags: ['owl'] });
    const b = nb.addSnippet({ tags: ['owls'] });
    const { row, state, target } = setUp(nb);
    row('owl').click();
    flushSync();
    row('owl').dispatchEvent(new KeyboardEvent('keydown', { key: 'F2', bubbles: true }));
    flushSync();
    await tick();
    const input = target.querySelector<HTMLInputElement>('[data-naming]')!;
    input.value = 'owls';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    flushSync();
    await tick();
    await Promise.resolve();
    flushSync();
    expect(asked.questions).toEqual([
      { title: 'Rename owl to owls?', message: 'owl and owls will be one tag.', confirm: 'Rename' },
    ]);
    expect(nb.snippet(a)!.tags).toEqual(['owls']);
    expect(nb.snippet(b)!.tags).toEqual(['owls']);
    expect(state.on).toEqual(['owls']);
  });
});
