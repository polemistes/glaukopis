import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { format as manuscript } from '$lib/api/contract.generated';
import type { Template } from '$lib/api/templates';
import type { HeldType } from '$lib/project/model/changing/held-types';
import articleFile from '../../../resources/templates/article.json';

// The section is mounted and pressed, so with the browser's Svelte: the
// tests otherwise run with the server's, in which nothing is followed.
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
const { documents } = await import('$lib/preview/documents.svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { PARTS } = await import('$lib/project/parts');
const { menuState } = await import('$lib/ui/menu.svelte');
const { default: ContentsSection } = await import('./ContentsSection.svelte');

type P = InstanceType<typeof Project>;

/** A book that is a template of the writer's own, made from the journal article, which the project carries; and a chapter of it. */
function aBook() {
  const p = new Project(null);
  p.begin('Wrath');
  const template: Template = {
    ...(JSON.parse(JSON.stringify(articleFile)) as Template),
    id: 'my-article',
    name: 'My article',
    group: 'own',
    basedOn: 'article',
  };
  template.requirements = {
    words: 8000,
    abstractWords: 250,
    keywords: null,
    anonymous: false,
    note: 'Notes included',
  };
  const book = p.addChild(PROJECT, { title: 'Book' })!;
  const chapter = p.addChild(book, { title: 'Chapter' })!;
  p.setDocument(book, { template: 'my-article' });
  p.holdType(book, {
    type: template,
    format: { ...structuredClone(manuscript), id: 'my-article' },
  });
  return { p, book, chapter };
}

let done: (() => void) | null = null;
let loaded = false;

beforeEach(() => {
  // Nothing is to be loaded from the application in a test.
  loaded = documents.loaded;
  documents.loaded = true;
});

afterEach(() => {
  done?.();
  done = null;
  documents.loaded = loaded;
});

/** The section for an element, mounted inside a form of settings as Look has it. */
function shown(p: P, at: string, ongo = vi.fn(), editing: Template | null = null) {
  const target = document.createElement('div');
  target.className = 'settings';
  document.body.append(target);
  const section = mount(ContentsSection, { target, props: { project: p, at, ongo, editing } });
  flushSync();
  done = () => {
    unmount(section);
    target.remove();
  };
  const find = <T extends Element = HTMLElement>(selector: string) =>
    target.querySelector<T>(selector);
  return {
    target,
    ongo,
    find,
    field: (key: string) => find<HTMLInputElement>(`[data-requirement="${key}"]`)!,
    /** The lines that say where a value comes from, in order. */
    froms: () => [...target.querySelectorAll('[data-from]')].map((l) => l.textContent?.trim()),
  };
}

function press(element: HTMLElement | null) {
  element!.click();
  flushSync();
}

function type(field: HTMLInputElement, value: string) {
  field.value = value;
  field.dispatchEvent(new Event('change', { bubbles: true }));
  flushSync();
}

describe('the parts of a document, in Look', () => {
  /** The kinds listed, in their order. */
  const kinds = (target: HTMLElement) =>
    [...target.querySelectorAll('.place')].map((e) => e.getAttribute('data-kind'));

  /** The elements listed under a kind, by name. */
  const named = (target: HTMLElement, kind: string) =>
    [...target.querySelectorAll(`.place[data-kind="${kind}"] [data-element]`)].map(
      (e) => e.querySelector('.truncate')?.textContent,
    );
  /** What Add a part offers: the labels in order, a separator as '---'. */
  const offered = (view: ReturnType<typeof shown>) => {
    press(view.find('[data-add-part]'));
    const items = menuState.current!.items;
    return items.map((item) =>
      item.kind === 'separator' ? '---' : 'label' in item ? item.label : '?',
    );
  };
  /** Chooses a part in the menu Add a part opened. */
  const choose = (label: string) => {
    const item = menuState.current!.items.find((i) => 'label' in i && i.label === label);
    (item as { action: () => void }).action();
    menuState.close();
    flushSync();
  };

  it('lists no part where the document has none, and offers to add one', () => {
    const { p, book } = aBook();
    const view = shown(p, book);
    // The type suggests the title page, the abstract and more; none stands in the document.
    expect(kinds(view.target)).toEqual([]);
    expect(view.find('[data-element]')).toBeNull();
    expect(view.find('[data-make]')).toBeNull();
    expect(view.find('input[type="checkbox"][data-part-switch]')).toBeNull();
    expect(view.find('[data-add-part]')).not.toBeNull();
    // What a document once turned on and off is read by nothing.
    p.setDocument(book, { composition: { parts: { contents: true, 'title-page': false } } });
    flushSync();
    expect(kinds(view.target)).toEqual([]);
  });

  it('lists the kinds that stand in the document, at any depth, in the order the tree has them', () => {
    const { p, book, chapter } = aBook();
    const section = p.addChild(chapter, { title: 'Section' })!;
    const notes = p.addChild(section, { title: 'Works cited' })!;
    p.setKind([notes], 'bibliography');
    const short = p.addChild(book, { title: 'In short' })!;
    p.setKind([short], 'abstract');
    // A kind of the project based on a kind of the catalogue is that kind.
    const own = p.createKind({ name: 'Author’s note', colour: 'teal', template: '' })!;
    p.updateKind(own, { basedOn: 'front-section' });
    const note = p.addChild(book, { title: 'A note' })!;
    p.setKind([note], own);
    const view = shown(p, book);
    // The bibliography stands first in the tree though the type suggests it last.
    expect(kinds(view.target)).toEqual(['bibliography', 'abstract', 'front-section']);
    expect(named(view.target, 'bibliography')).toEqual(['Works cited']);
    expect(named(view.target, 'front-section')).toEqual(['A note']);
    // Each goes to its element when pressed.
    press(view.find(`[data-element="${notes}"]`));
    expect(view.ongo).toHaveBeenCalledWith(notes);
  });

  it('says beside a part what it stands under where that is not the document, and tells two of a kind apart', () => {
    const { p, book, chapter } = aBook();
    const second = p.addChild(book, { title: 'Chapter two' })!;
    const first = p.addChild(chapter, { title: 'References' })!;
    const later = p.addChild(second, { title: 'References' })!;
    p.setKind([first, later], 'bibliography');
    const direct = p.addChild(book, { title: 'Everything cited' })!;
    p.setKind([direct], 'bibliography');
    const view = shown(p, book);
    const under = (id: string) => view.find(`[data-element="${id}"] [data-under]`)?.textContent;
    expect(under(first)).toBe('Chapter');
    expect(under(later)).toBe('Chapter two');
    // One that stands under the document itself says nothing.
    expect(under(direct)).toBeUndefined();
    // They are not beside one another, so none is left unused.
    expect(view.find('.doubled')).toBeNull();
    // A later one beside another of its kind says that only the first is used.
    const beside = p.addChild(chapter, { title: 'More references' })!;
    p.setKind([beside], 'bibliography');
    flushSync();
    const marked = [...view.target.querySelectorAll('[data-element]')].filter((e) =>
      e.querySelector('.doubled'),
    );
    expect(marked.map((e) => e.getAttribute('data-element'))).toEqual([beside]);
    expect(marked[0].querySelector('.doubled')?.textContent).toBe('Only the first is used');
  });

  it('passes over a part that is left out, and what stands under an element that is', () => {
    const { p, book, chapter } = aBook();
    const gone = p.addChild(book, { title: 'Left out' })!;
    const inside = p.addChild(gone, { title: 'Inside' })!;
    p.setKind([inside], 'appendix');
    const hidden = p.addChild(chapter, { title: 'Hidden' })!;
    p.setKind([hidden], 'glossary');
    const kept = p.addChild(chapter, { title: 'Kept' })!;
    p.setKind([kept], 'glossary');
    p.setExcluded(gone, true);
    p.setExcluded(hidden, true);
    const view = shown(p, book);
    expect(kinds(view.target)).toEqual(['glossary']);
    expect(named(view.target, 'glossary')).toEqual(['Kept']);
    p.setExcluded(gone, false);
    flushSync();
    expect(kinds(view.target)).toEqual(['glossary', 'appendix']);
  });

  it('offers every part, the type’s first in its order, and offers again one that stands', () => {
    const { p, book } = aBook();
    const view = shown(p, book);
    // The article suggests these, in this order; the others follow in the catalogue's.
    const suggested = [
      'Title block',
      'Abstract',
      'Keywords',
      'Appendix',
      'Acknowledgements',
      'Bibliography',
    ];
    const first = offered(view);
    expect(first.slice(0, 6)).toEqual(suggested);
    expect(first[6]).toBe('---');
    expect(first.slice(7)).toEqual(
      PARTS.map((k) => k.label()).filter((label) => !suggested.includes(label)),
    );
    expect(first).toHaveLength(PARTS.length + 1);
    menuState.close();
    // Added, an abstract is listed; and it is still offered, of a kind a document has one of.
    press(view.find('[data-add-part]'));
    choose('Abstract');
    expect(kinds(view.target)).toEqual(['abstract']);
    expect(offered(view)).toEqual(first);
    menuState.close();
  });

  it('adds an element of a kind last under the document in one step, named as the document would, and goes to it', () => {
    const { p, book, chapter } = aBook();
    const view = shown(p, book);
    offered(view);
    choose('Abstract');
    // Last: it is printed where it stands, and the writer moves it.
    const [first, made] = p.tree().children.get(book)!;
    expect(first).toBe(chapter);
    expect(p.node(made)!.kind).toBe('abstract');
    expect(p.node(made)!.title).toBe('Abstract');
    press(view.find(`.place[data-kind="abstract"] [data-element="${made}"]`));
    expect(view.ongo).toHaveBeenCalledWith(made);
    // Of a kind it may have many, another is added each time.
    offered(view);
    choose('Appendix');
    offered(view);
    choose('Appendix');
    expect(named(view.target, 'appendix')).toEqual(['Appendix', 'Appendix']);
    // A second of a kind a document has one of, added again: only the first is used.
    offered(view);
    choose('Abstract');
    expect(named(view.target, 'abstract')).toEqual(['Abstract', 'Abstract']);
    expect(view.find('.place[data-kind="abstract"] .doubled')?.textContent).toBe(
      'Only the first is used',
    );
    // One step of undo for each.
    p.undo();
    flushSync();
    expect(named(view.target, 'abstract')).toEqual(['Abstract']);
  });

  it('names what is printed over a list as the document would have, in its language', () => {
    const { p, book } = aBook();
    p.setDocument(book, { language: 'nb' });
    const view = shown(p, book);
    // The type suggests no table of contents; it is among the others, and listed once it is added.
    expect(offered(view)).toContain('Table of contents');
    choose('Table of contents');
    const contents = p.tree().children.get(book)!.at(-1)!;
    expect(p.node(contents)!.kind).toBe('contents');
    expect(p.node(contents)!.title).toBe('Innhold');
    expect(kinds(view.target)).toEqual(['contents']);
  });

  it('keeps the parts of a document when its type is changed', () => {
    const { p, book } = aBook();
    const article = p.node(book)!.heldType!;
    const poems: HeldType = {
      type: {
        ...article.type,
        id: 'my-poems',
        name: 'My poems',
        contents: [{ part: 'body' }],
        kinds: [],
      },
      format: { ...article.format, id: 'my-poems' },
    };
    const view = shown(p, book);
    offered(view);
    choose('Dedication');
    offered(view);
    choose('Table of contents');
    const before = p
      .tree()
      .children.get(book)!
      .map((id) => [id, p.node(id)!.kind]);
    expect(kinds(view.target)).toEqual(['dedication', 'contents']);
    p.transact(() => {
      p.setDocument(book, { template: 'my-poems' });
      p.holdType(book, poems, true);
    });
    flushSync();
    // The elements and their kinds are as they were, and Look lists them.
    expect(
      p
        .tree()
        .children.get(book)!
        .map((id) => [id, p.node(id)!.kind]),
    ).toEqual(before);
    expect(kinds(view.target)).toEqual(['dedication', 'contents']);
    // The type that suggests none leaves the whole catalogue to choose from, in its order.
    expect(offered(view).filter((label) => label !== '---')).toEqual(PARTS.map((k) => k.label()));
    menuState.close();
  });

  it('sets what is required as the element’s own, and takes it away where it comes back to the template’s', () => {
    const { p, book } = aBook();
    const view = shown(p, book);
    expect(view.field('words').value).toBe('8000');
    expect(view.field('abstractWords').value).toBe('250');
    expect(view.field('keywords').value).toBe('');
    expect(view.field('anonymous').checked).toBe(false);
    expect(view.find('.note')?.textContent?.trim()).toBe('What the limits count: Notes included');

    type(view.field('words'), '10000');
    type(view.field('keywords'), '6');
    expect(p.node(book)!.document.composition).toEqual({
      requirements: { words: 10000, keywords: 6 },
    });
    expect(view.froms()).toEqual(['Changed here · Reset', 'Changed here · Reset']);
    // An empty field is no limit, otherwise than the template.
    type(view.field('words'), '');
    expect(p.node(book)!.document.composition?.requirements).toEqual({ words: null, keywords: 6 });
    expect(view.field('words').value).toBe('');
    // Back to what the template asks, the change goes.
    type(view.field('words'), '8000');
    expect(p.node(book)!.document.composition).toEqual({ requirements: { keywords: 6 } });
    // What cannot be a limit is not written, and the field shows what is.
    type(view.field('keywords'), '-4');
    expect(p.node(book)!.document.composition).toEqual({ requirements: { keywords: 6 } });
    expect(view.field('keywords').value).toBe('6');
    // A limit is a whole number, and shown as it is written.
    type(view.field('abstractWords'), '300.4');
    expect(p.node(book)!.document.composition?.requirements?.abstractWords).toBe(300);
    expect(view.field('abstractWords').value).toBe('300');
    type(view.field('abstractWords'), '250');
    expect(p.node(book)!.document.composition).toEqual({ requirements: { keywords: 6 } });

    press(view.field('anonymous'));
    expect(p.node(book)!.document.composition?.requirements?.anonymous).toBe(true);
    press(view.field('anonymous'));
    type(view.field('keywords'), '0');
    expect(p.yNodes.get(book)!.get('document')).toEqual({ template: 'my-article' });
  });

  it('lists nothing where the type suggests nothing and the document has no part, and offers the whole catalogue', () => {
    const { p, book } = aBook();
    const held = p.node(book)!.heldType!;
    p.holdType(book, { ...held, type: { ...held.type, contents: [{ part: 'body' }], kinds: [] } });
    const view = shown(p, book);
    expect(view.find('.place')).toBeNull();
    expect(offered(view)).toEqual(PARTS.map((k) => k.label()));
    menuState.close();
  });

  it('keeps what a type of the writer’s own suggests while it is edited, each to be taken out, and a part still added to the document', () => {
    const { p, book } = aBook();
    const type = p.node(book)!.heldType!.type;
    const view = shown(p, book, vi.fn(), type);
    // The list is the type's, with no element in the document yet, and no way to put one in but Add a part.
    expect(kinds(view.target)).toEqual([
      'title-page',
      'abstract',
      'keywords',
      'appendix',
      'acknowledgements',
      'bibliography',
    ]);
    expect(view.target.querySelectorAll('[data-take-out]')).toHaveLength(6);
    expect(view.find('[data-make]')).toBeNull();
    // Put into… offers what the type does not suggest, in the catalogue's order.
    press(view.find('[data-make-another]'));
    expect(menuState.current!.items.map((i) => ('label' in i ? i.label : '?'))).toEqual(
      PARTS.map((k) => k.label()).filter(
        (label) =>
          ![
            'Title block',
            'Abstract',
            'Keywords',
            'Appendix',
            'Acknowledgements',
            'Bibliography',
          ].includes(label),
      ),
    );
    menuState.close();
    // Add a part makes an element of the document, and it is listed under its kind.
    offered(view);
    choose('Keywords');
    expect(named(view.target, 'keywords')).toEqual(['Keywords']);
    expect(p.node(p.tree().children.get(book)!.at(-1)!)!.kind).toBe('keywords');
  });
});
