import { afterEach, describe, expect, it, vi } from 'vitest';

// The row is mounted and written in, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../../node_modules/svelte/src/reactivity/index-client.js'),
);

vi.mock('$lib/api/pages', () => ({
  pagesFont: vi.fn(async (family: string) => ({
    ...{ weights: [400], italic: false, features: [], names: {}, formulas: false },
    widths: family === 'Wide' ? [0.75, 1] : [1],
  })),
}));

vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  fontsList: async () => ['Wide', 'Narrow', 'Zapf'].map((name) => ({ name, whose: 'computer' })),
}));

const { clear, key, named, press, say, settled, show, stubBrowser, write } =
  await import('../fields/testing');
const { menuState } = await import('$lib/ui/menu.svelte');
const { default: Row } = await import('./Row.svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { writeBody } = await import('$lib/project/model/blocks');
const { inlineText, paragraph } = await import('$lib/project/model/text');
const { captionSaid } = await import('$lib/document/captions');
const { sayDesignIn } = await import('$lib/document/designs');
stubBrowser();
// The editor asks where its letters are, which jsdom does not know.
Range.prototype.getClientRects ??= () => [] as unknown as DOMRectList;
Range.prototype.getBoundingClientRect ??= () => new DOMRect();
afterEach(clear);

/** A row of a setting that is words, and what is fixed by it. */
function words(id: string, value: string) {
  const fix = vi.fn(() => true);
  const adjusting = { fix, stands: () => ({ said: false, fixed: false, canFix: false }) };
  show(Row, { adjusting, dial: { id, name: 'Words', of: 'words', value } });
  return { fix, field: named('Words') };
}

describe('a setting that is a few words', () => {
  it('is told without the spaces at its ends', () => {
    const { fix, field } = words('notesTitle', 'Notes');
    say(field, ' Endnotes ');
    expect(fix).toHaveBeenCalledWith('Endnotes', expect.anything());
  });

  it('keeps them where it is printed between two others, also where nothing else is changed', () => {
    const { fix, field } = words('contentsBetween', ',');
    say(field, ' – ');
    expect(fix).toHaveBeenLastCalledWith(' – ', expect.anything());
    say(field, ', ');
    expect(fix).toHaveBeenLastCalledWith(', ', expect.anything());
    expect(fix).toHaveBeenCalledTimes(2);
  });
});

describe('a setting that is a whole number', () => {
  it('goes by its own step, the pages of a book by the two of a leaf', () => {
    const fix = vi.fn(() => true);
    const adjusting = { fix, stands: () => ({ said: false, fixed: false, canFix: false }) };
    const dial = { id: 'spinePages', name: 'Pages', of: 'count', value: 200, step: 2, least: 0 };
    show(Row, { adjusting, dial });
    document.querySelector<HTMLButtonElement>('[data-more]')!.click();
    expect(fix).toHaveBeenLastCalledWith(202, expect.anything());
  });
});

describe('the width of the letters', () => {
  it('is grey where their font has one width alone', async () => {
    const isIdle = async (font: string) => {
      const adjusting = {
        stands: () => ({ said: false, fixed: false, canFix: false }),
        ...{ shownOf: { told: { look: { font } } }, carried: [] },
      };
      const dial = { id: 'width', name: 'Width', of: 'share', value: 1, step: 0.05 };
      show(Row, { adjusting, dial });
      await settled();
      const is = document.querySelector('[data-setting="width"]')!.hasAttribute('data-idle');
      clear();
      return is;
    };
    expect(await isIdle('Narrow')).toBe(true);
    expect(await isIdle('Wide')).toBe(false);
  });
});

describe('the font of a look', () => {
  const beside = { family: 'Wide', scripts: { Grek: 'Narrow' } };
  /** The row of a font that is said so, and what is fixed by it. */
  function row(dial: object) {
    const fix = vi.fn(() => true);
    const adjusting = {
      ...{ fix, carried: [], instead: {}, scripts: async () => ({ used: [], all: ['Hebr'] }) },
      stands: () => ({ said: false, fixed: false, canFix: false }),
      shownOf: { whole: { look: { fonts: { text: beside, heading: 'Narrow' } } } },
    };
    show(Row, { adjusting, dial: { id: 'font', name: 'Font', of: 'font', ...dial } });
    const has = (what: string) => document.querySelectorAll(what).length;
    return { fix, now: () => ({ add: has('[data-add-script]'), rows: has('[data-font-script]') }) };
  }
  const chosen = async (words: string) => {
    press(document.querySelector<HTMLElement>('.face')!);
    await settled();
    write(named('Find a font'), words);
    key('Enter');
  };

  it('has those for scripts with it where it is its own', async () => {
    const { fix, now } = row({ value: beside });
    expect(now()).toEqual({ add: 1, rows: 1 });
    press(named('Remove Greek'));
    expect(fix).toHaveBeenLastCalledWith('Wide', expect.anything());
    press(document.querySelector<HTMLElement>('[data-add-script]')!);
    await settled();
    (menuState.current!.items[0] as { action: () => void }).action();
    const both = { family: 'Wide', scripts: { Grek: 'Narrow', Hebr: 'Wide' } };
    expect(fix).toHaveBeenLastCalledWith(both, expect.anything());
  });

  it('has none where it is one of the document’s by its name, nor where there is none', () => {
    expect(row({ value: beside, named: '@text' }).now()).toEqual({ add: 0, rows: 0 });
    clear();
    expect(row({ value: '', none: 'As the text' }).now()).toEqual({ add: 0, rows: 0 });
  });

  it('that is said by a name is that name alone, and one of its own begins with none for a script', async () => {
    const own = row({ value: beside });
    await chosen('headings');
    expect(own.fix).toHaveBeenLastCalledWith('@heading', expect.anything());
    clear();
    const byName = row({ value: beside, named: '@text' });
    await chosen('zapf');
    expect(byName.fix).toHaveBeenLastCalledWith('Zapf', expect.anything());
  });
});

describe('what captions begin with', () => {
  /** The row of the images of a document with one image, whose caption says this. */
  function row(text: string, line = 'Fig. ') {
    const p = new Project(null);
    p.begin('The sea');
    const image = { kind: 'figure', id: 'f', file: 'f', extension: 'png', name: '', alt: '' };
    const caption = text ? [paragraph([{ kind: 'text', text, marks: {} }], 'caption')] : [];
    p.transact(() =>
      writeBody(p.fragment(PROJECT, 'body')!, [{ ...image, width: 100 } as never, ...caption]),
    );
    sayDesignIn(p, PROJECT, { 'captions/figure': { text: line, kind: '' } });
    const adjusting = {
      stands: () => ({ said: false, fixed: false, canFix: false }),
      ...{ shownOf: { way: { over: 'document', page: 1 } }, carried: [] },
      about: { project: p, at: PROJECT, pages: [], single: false, called: {} },
      change: (does: () => void) => does(),
      fix: (value: object) => sayDesignIn(p, PROJECT, { 'captions/figure': value }),
    };
    const value = captionSaid(p, PROJECT, 'figure');
    const dial = { id: 'captionFigure', name: 'Images', of: 'begins', value, choices: [] };
    show(Row, { adjusting, dial });
    const update = document.querySelector<HTMLButtonElement>('[data-update-captions]')!;
    const says = () =>
      p.blocksOf(PROJECT).flatMap((b) => (b.kind === 'paragraph' ? [inlineText(b.content)] : []));
    return { update, says };
  }

  it('is given to those that are there by a button, which is grey where there is none or all begin so', async () => {
    expect(row('').update.disabled).toBe(true);
    clear();
    expect(row('Fig. Harbour').update.disabled).toBe(true);
    clear();
    const { update, says } = row('Harbour');
    expect(update.textContent!.trim()).toBe('Update captions');
    expect(update.disabled).toBe(false);
    update.click();
    await settled();
    expect(says()).toEqual(['Fig. Harbour']);
    expect(update.disabled).toBe(true);
  });

  it('can be given as it is being written, before it is told', async () => {
    const { update, says } = row('Harbour', '');
    expect(update.disabled).toBe(true);
    const editor = document.querySelector<HTMLElement>('.ProseMirror')!;
    editor.focus();
    editor.replaceChildren(document.createTextNode('Photo:'));
    await settled();
    await settled();
    expect(update.disabled).toBe(false);
    editor.dispatchEvent(new FocusEvent('blur'));
    update.click();
    expect(says()).toEqual(['Photo: Harbour']);
  });
});
