import { EditorState } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bodySchema } from '$lib/project/model/schema';
import { languageName, t } from '$lib/i18n';
import type { Project } from '$lib/project/model/project.svelte';
import type { Why } from './plugin';

// The language `zz` has a dictionary that cannot be read; `xx` has none.
// What "broken" may be cannot be looked up, and "Weltschmertz" is wrong in every language.
vi.mock('$lib/api/spelling', () => ({
  spellingPrepare: vi.fn(async (language: string | null) => {
    if (language === 'zz') throw new Error('the dictionary zz_ZZ.aff is not a dictionary');
    if (language === 'xx') return null;
    return {
      dictionaries: [{ tag: language ?? 'en', name: 'en_US', source: 'application', dir: '' }],
      script: 'Latn',
      words: language ?? 'en',
    };
  }),
  spellingCheck: vi.fn(async (_language: string | null, words: string[]) =>
    words.map((word) => word !== 'Weltschmertz'),
  ),
  spellingSuggest: vi.fn(async (_language: string | null, word: string) => {
    if (word === 'broken') throw new Error('the suggester failed');
    return [];
  }),
  spellingAddWord: vi.fn(async () => {}),
  spellingRemoveWord: vi.fn(async () => {}),
}));

const { spelling } = await import('./spelling.svelte');
const { openWhyMenu, openWordMenu, replaceIn, spellingFor } = await import('./menu');
const { spellingPlugin } = await import('./plugin');
const { menuState } = await import('$lib/ui/menu.svelte');
const { spellingAddWord, spellingSuggest } = await import('$lib/api/spelling');
const { openDrawnWordMenu, spellingMarks } = await import('./drawn');

const anchor = { left: 0, right: 0, top: 0, bottom: 0, width: 0, height: 0 };
const labels = () => (menuState.current?.items ?? []).map((i) => ('label' in i ? i.label : '-'));

/** Why F7 finds nothing in a text of a language. */
async function whyIn(language: string): Promise<Why> {
  await spelling.prepare(language);
  let said: Why | null = null;
  const { doc, paragraph } = bodySchema.nodes;
  const view = new EditorView(document.body.appendChild(document.createElement('div')), {
    state: EditorState.create({
      doc: doc.create(null, [paragraph.create(null, [bodySchema.text('Sing')])]),
      plugins: [
        spellingPlugin({
          language: () => language,
          ignored: () => new Set(),
          none: (_view, why) => (said = why),
        }),
      ],
    }),
  });
  view.someProp('handleKeyDown', (f) => f(view, new KeyboardEvent('keydown', { key: 'F7' })));
  view.destroy();
  return said!;
}

describe('a dictionary that cannot be read', () => {
  it('is not said to be none: F7 says it could not be read, and why, and the log has it', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await spelling.prepare('zz')).toBeNull();
    expect(spelling.failed.get('zz')).toBe('the dictionary zz_ZZ.aff is not a dictionary');
    expect(error).toHaveBeenCalled();
    expect(await whyIn('zz')).toBe('failed');
    expect(await whyIn('xx')).toBe('no-dictionary');

    openWhyMenu(anchor, 'failed', 'zz');
    expect(labels()).toEqual([
      t('spelling-failed', { language: languageName('zz') }),
      'the dictionary zz_ZZ.aff is not a dictionary',
    ]);
    menuState.close();
    error.mockRestore();
  });
});

describe('what a word may be', () => {
  it('that could not be looked up is said so, not that there is nothing like it, and logged', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    await openWordMenu({
      language: 'en',
      word: 'broken',
      anchor,
      replace: () => {},
      project: null,
    });
    expect(labels()[0]).toBe(t('spelling-suggest-failed'));
    expect(error).toHaveBeenCalledWith(
      'spelling: what "broken" may be could not be looked up',
      expect.any(Error),
    );
    menuState.close();

    await openWordMenu({ language: 'en', word: 'whole', anchor, replace: () => {}, project: null });
    expect(labels()[0]).toBe(t('spelling-no-suggestions'));
    menuState.close();
    error.mockRestore();
  });
});

describe('a misspelt word in a passage of another language', () => {
  /** Adds the word of the menu that is open to the writer's own. */
  const add = () => {
    const item = menuState.current?.items.find(
      (i) => 'label' in i && i.label === t('spelling-add-word'),
    );
    (item as { action: () => void }).action();
    menuState.close();
  };
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  beforeEach(() => {
    vi.mocked(spellingSuggest).mockClear();
    vi.mocked(spellingAddWord).mockClear();
  });

  it('has suggestions of that language, and is added to its words, in an editor', async () => {
    const { doc, paragraph } = bodySchema.nodes;
    const german = [bodySchema.marks.lang.create({ tag: 'de' })];
    const view = new EditorView(document.body.appendChild(document.createElement('div')), {
      state: EditorState.create({
        doc: doc.create(null, [
          paragraph.create(null, [
            bodySchema.text('Full of '),
            bodySchema.text('Weltschmertz', german),
          ]),
        ]),
        plugins: [
          spellingPlugin(
            spellingFor(
              () => 'en',
              () => new Set(),
              () => null,
            ),
          ),
        ],
      }),
    });
    await wait(400);
    view.someProp('handleKeyDown', (f) => f(view, new KeyboardEvent('keydown', { key: 'F7' })));
    await wait(20);
    expect(vi.mocked(spellingSuggest).mock.calls).toEqual([['de', 'Weltschmertz']]);
    add();
    await wait(0);
    expect(vi.mocked(spellingAddWord).mock.calls).toEqual([['de', 'Weltschmertz']]);
    view.destroy();
  });

  it('and in text that is drawn without one', async () => {
    const el = document.body.appendChild(document.createElement('div'));
    el.innerHTML = '<p>Full of <span class="lang" lang="nl">Weltschmertz</span></p>';
    // In view at once, and what is misspelt in it under the pointer.
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(private seen: (entries: unknown[]) => void) {}
        observe = (target: Element) => this.seen([{ target, isIntersecting: true }]);
        unobserve() {}
      },
    );
    document.elementFromPoint = () => el.querySelector('.misspelt');
    const marks = spellingMarks(el, {
      project: {} as Project,
      element: 'a',
      part: 'body',
      language: 'en',
      ignored: new Set(),
      html: el.innerHTML,
    });
    await wait(200);
    expect(openDrawnWordMenu(new MouseEvent('contextmenu'), () => {})).toBe(true);
    await wait(20);
    add();
    await wait(0);
    expect(vi.mocked(spellingAddWord).mock.calls).toEqual([['nl', 'Weltschmertz']]);
    marks.destroy();
    el.remove();
    vi.unstubAllGlobals();
  });
});

describe('a word put in place of a misspelt one', () => {
  it('has the marks that the word had, also where it is all of a target or of a link', () => {
    const { marks, nodes } = bodySchema;
    for (const mark of [
      marks.target.create({ id: 'w1' }),
      marks.link.create({ href: 'https://example.org/' }),
    ]) {
      const { doc, paragraph } = nodes;
      const text = (words: string, ...on: (typeof mark)[]) => bodySchema.text(words, on);
      const words = [text('The '), text('Achiles', mark), text(' sang.')];
      const view = new EditorView(document.body.appendChild(document.createElement('div')), {
        state: EditorState.create({ doc: doc.create(null, [paragraph.create(null, words)]) }),
      });
      replaceIn(view, { from: 5, to: 12, word: 'Achiles', asked: 'Achiles' }, 'Achilles');
      const now: unknown[] = [];
      view.state.doc.descendants((node) => {
        if (node.isText) now.push([node.text, node.marks]);
      });
      expect(now).toEqual([
        ['The ', []],
        ['Achilles', [mark]],
        [' sang.', []],
      ]);
      expect(view.state.selection.from).toBe(13);
      view.destroy();
    }
  });
});
