import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SnippetTree } from './tree/snippets.svelte';

// The panel is mounted and typed in, so with the browser's Svelte: the tests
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

const held = vi.hoisted(() => ({ notebook: null as unknown }));
vi.mock('./tree/open.svelte', () => ({
  theSnippets: {
    get current() {
      return held.notebook;
    },
    failure: null,
    open: async () => held.notebook,
  },
}));

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
Element.prototype.scrollTo ??= () => {};

const { flushSync, mount, unmount } = await import('svelte');
const { treeKeptNowhere } = await import('./tree/snippets.svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { openProjects } = await import('$lib/project/open-projects.svelte');
const { default: SnippetsPanel } = await import('./SnippetsPanel.svelte');

let done: (() => void) | null = null;

afterEach(() => {
  done?.();
  done = null;
  vi.restoreAllMocks();
});

function setUp(fill: (nb: InstanceType<typeof SnippetTree>) => void) {
  const nb = treeKeptNowhere();
  fill(nb);
  held.notebook = nb;
  const project = new Project(null);
  project.begin('Wrath');
  const target = document.body.appendChild(document.createElement('div'));
  const panel = mount(SnippetsPanel, { target, props: { project, onclose: () => {} } });
  flushSync();
  done = () => {
    unmount(panel);
    target.remove();
  };
  /** The rows drawn, each by its name, a stack's after a sign. */
  const titles = () =>
    Array.from(target.querySelectorAll<HTMLElement>('[data-note], [data-stack-row]')).map(
      (row) => `${row.dataset.stackRow ? '▸ ' : ''}${row.querySelector('.title')!.textContent}`,
    );
  const search = (words: string) => {
    const field = target.querySelector<HTMLInputElement>('input[type="search"]')!;
    field.value = words;
    field.dispatchEvent(new Event('input'));
    flushSync();
  };
  const chooseBox = (value: string) => {
    const select = target.querySelector<HTMLSelectElement>('[data-pane-box] select')!;
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    flushSync();
  };
  return { nb, project, target, titles, search, chooseBox };
}

describe('the snippets in the document pane', () => {
  it('lists the loose stacks and snippets newest first, each by its name, and finds snippets flat by their words', () => {
    const { titles, search, target } = setUp((nb) => {
      const a = nb.addTextSnippet({ name: 'Owls', made: '2026-11-13T10:00:00Z' });
      nb.addText(a, 'Owls hunt at night.');
      const b = nb.addTextSnippet({ name: 'Herons', made: '2026-11-15T10:00:00Z' });
      nb.addText(b, 'They stand still.');
      const c = nb.addTextSnippet({ name: 'Swans', made: '2026-11-12T10:00:00Z' });
      nb.addText(c, 'Owls are no swans.');
      const stack = nb.addStack({ name: 'Birds', made: '2026-11-14T10:00:00Z' });
      nb.layInStack(stack, [c]);
    });
    expect(titles()).toEqual(['Herons', '▸ Birds', 'Owls']);
    search('owls');
    expect(titles()).toEqual(['Owls', 'Swans']);
    // A snippet found in a stack says which.
    expect(target.querySelector('[data-in-stack]')?.textContent).toContain('Birds');
    search('nothing like it');
    expect(titles()).toEqual([]);
  });

  it('opens a stack where it stands, its snippets and then its stacks under it', () => {
    const { titles, target } = setUp((nb) => {
      const a = nb.addTextSnippet({ name: 'A' });
      const b = nb.addTextSnippet({ name: 'B' });
      const inner = nb.addStack({ name: 'Inner' });
      nb.layInStack(inner, [b]);
      const outer = nb.addStack({ name: 'Outer' });
      nb.layInStack(outer, [inner, a]);
    });
    expect(titles()).toEqual(['▸ Outer']);
    target.querySelector<HTMLElement>('[data-stack-toggle]')!.click();
    flushSync();
    expect(titles()).toEqual(['▸ Outer', 'A', '▸ Inner']);
  });

  it('shows the box chosen, and all snippets again', () => {
    const { nb, titles, chooseBox } = setUp((nb) => {
      const other = nb.addBox('Other');
      nb.addTextSnippet({ name: 'Here', made: '2026-11-13T10:00:00Z' });
      nb.addTextSnippet({ name: 'There', box: other, made: '2026-11-14T10:00:00Z' });
      const stack = nb.addStack({
        name: 'Stacked there',
        box: other,
        made: '2026-11-12T10:00:00Z',
      });
      nb.layInStack(stack, [nb.addTextSnippet({ name: 'In it', box: other })]);
    });
    expect(titles()).toEqual(['There', 'Here', '▸ Stacked there']);
    const other = nb.boxes.find((b) => b.name === 'Other')!.id;
    chooseBox(other);
    expect(titles()).toEqual(['There', '▸ Stacked there']);
    chooseBox('');
    expect(titles()).toEqual(['There', 'Here', '▸ Stacked there']);
  });

  it('draws only the rows in view of many', () => {
    const { titles } = setUp((nb) => {
      for (let i = 0; i < 500; i++)
        nb.addTextSnippet({
          name: `N${i}`,
          made: new Date(Date.UTC(2026, 10, 1, 0, i)).toISOString(),
        });
    });
    const drawn = titles();
    expect(drawn[0]).toBe('N499');
    expect(drawn.length).toBeGreaterThan(5);
    expect(drawn.length).toBeLessThan(40);
  });

  it('offers the notebook where it is empty', () => {
    const { target } = setUp(() => {});
    expect(target.querySelector('.empty h3')?.textContent).toBe('No snippets yet');
    expect(target.querySelector('.empty button')?.textContent?.trim()).toBe('Open Snippets');
  });
});
