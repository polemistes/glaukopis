import { beforeEach, describe, expect, it, vi } from 'vitest';

const opened = vi.hoisted(() => ({ current: null as unknown }));
vi.mock('$lib/notebook/open.svelte', () => ({ theNotebook: opened }));

const { phoneHooks } = await import('./hooks');
const { Notebook } = await import('$lib/notebook/model/notebook.svelte');

let notebook: InstanceType<typeof Notebook>;

beforeEach(() => {
  notebook = new Notebook();
  notebook.load(null, []);
  opened.current = notebook;
});

describe('the hook of the phone’s page for a snippet', () => {
  it('makes a text snippet with its words, named by the time where it is given no name', () => {
    const named = phoneHooks.note({ name: 'Owls', words: 'Grey-eyed' });
    const unnamed = phoneHooks.note({ words: 'Athena' });
    expect(notebook.snippet(named)).toMatchObject({ kind: 'text', name: 'Owls' });
    expect(notebook.snippet(unnamed)!.name).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}( \d+)?$/);
    expect(notebook.snippet(unnamed)!.about.way).toBe('written');
    expect(notebook.snippet(unnamed)!.words).toContain('athena');
  });

  it('gives it a page of the web as its source where one is given', () => {
    const id = phoneHooks.note({
      words: 'Athena',
      source: { url: 'https://owls.example/athena', title: 'The owl of Athena' },
    });
    const [source] = notebook.snippet(id)!.sources;
    expect(notebook.sources.get(source!)).toMatchObject({
      sort: 'web',
      url: 'https://owls.example/athena',
      title: 'The owl of Athena',
    });
    expect(notebook.snippet(phoneHooks.note({ words: 'Plain' }))!.sources).toEqual([]);
  });
});

describe('the hooks of the phone’s page for stacks', () => {
  it('make a stack of the snippets given, in their order, and name it', () => {
    const [a, b, c] = ['One', 'Two', 'Three'].map((name) => phoneHooks.note({ name }));
    const stack = phoneHooks.stack([c, a, b], 'Numbers');
    expect(notebook.stacks.get(stack)!.name).toBe('Numbers');
    expect(phoneHooks.held(stack)).toEqual({ snippets: [c, a, b], stacks: [] });
  });

  it('say where a snippet lies, and none where it lies loose or is not there', () => {
    const a = phoneHooks.note({ name: 'One' });
    const b = phoneHooks.note({ name: 'Two' });
    const stack = phoneHooks.stack([a]);
    expect(phoneHooks.lies(a)).toBe(stack);
    expect(phoneHooks.lies(b)).toBeNull();
    expect(phoneHooks.lies('nothing')).toBeNull();
    expect(phoneHooks.held('nothing')).toBeNull();
  });

  it('make no stack of snippets that are not there', () => {
    expect(() => phoneHooks.stack(['nothing'])).toThrow();
  });
});
