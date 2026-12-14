import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Template } from '$lib/api/templates';
import { suggestedParts } from '$lib/document/composition';
import { documents } from '$lib/document/documents.svelte';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { PARTS } from '$lib/project/parts';
import type { MenuItem } from '$lib/ui/menu.svelte';
import articleFile from '../../../resources/templates/article.json';
import { addPartAfter, addPartOfType, insertPartItems } from './adding-parts';

/** A document of a type of the writer's own, with two chapters, the first with a scene in it. */
function aBook(suggests = true) {
  const p = new Project(null);
  p.begin('Wrath');
  const type = JSON.parse(JSON.stringify(articleFile)) as Template;
  Object.assign(type, { id: 'mine', name: 'My article', group: 'own', basedOn: 'article' });
  if (!suggests) Object.assign(type, { contents: [{ part: 'body' }], kinds: [] });
  p.holdType(PROJECT, { type });
  const one = p.addChild(PROJECT, { title: 'One' })!;
  const scene = p.addChild(one, { title: 'Scene' })!;
  const two = p.addChild(PROJECT, { title: 'Two' })!;
  return { p, type, one, scene, two };
}

const said = (items: MenuItem[]) =>
  items.map((i) =>
    i.kind === 'separator' ? '—' : i.kind === 'heading' ? `# ${i.label}` : i.label,
  );
const names = (p: Project, under: string) =>
  (p.tree().children.get(under) ?? []).map((id) => p.node(id)?.title);

let loaded = false;
beforeEach(() => {
  // Nothing is to be loaded from the application in a test.
  loaded = documents.loaded;
  documents.loaded = true;
});
afterEach(() => {
  documents.loaded = loaded;
});

describe('the parts Insert offers', () => {
  it('are those of the type under its name, every other, and the document’s own in their colours', () => {
    const { p, type, one } = aBook();
    p.createKind({ name: 'Interlude', colour: 'rose', template: '', begins: '', basedOn: '' });
    const items = insertPartItems(p, one);
    const first = suggestedParts(type).map((id) => PARTS.find((k) => k.id === id)!.label());
    const others = PARTS.map((k) => k.label()).filter((label) => !first.includes(label));
    expect(said(items)).toEqual(['# My article', ...first, '—', ...others, '—', 'Interlude']);
    expect(first[0]).toBe('Title block');
    expect(items.at(-1)).toMatchObject({ colour: expect.stringMatching(/^#/) });
    // A part the document has already is offered as before, and nothing marks it.
    addPartAfter(p, one, 'abstract');
    expect(said(insertPartItems(p, one))).toEqual(said(items));
    expect(items.some((i) => 'checked' in i)).toBe(false);
  });

  it('begin with every part, under no name, where the type suggests none', () => {
    const { p, one } = aBook(false);
    expect(said(insertPartItems(p, one))).toEqual(PARTS.map((k) => k.label()));
  });
});

describe('a part put in', () => {
  it('stands after the element written in, at its level, and one undo takes it away', () => {
    const { p, one, scene } = aBook();
    const id = addPartAfter(p, one, 'abstract')!;
    expect(names(p, PROJECT)).toEqual(['One', 'Abstract', 'Two']);
    expect(p.node(id)?.kind).toBe('abstract');
    addPartAfter(p, scene, 'epigraph');
    expect(names(p, one)).toEqual(['Scene', 'Epigraph']);
    p.undo();
    expect(names(p, one)).toEqual(['Scene']);
    p.undo();
    expect(names(p, PROJECT)).toEqual(['One', 'Two']);
  });

  it('is the first element of the document from the text of its top', () => {
    const { p } = aBook();
    addPartAfter(p, PROJECT, 'title-page');
    expect(names(p, PROJECT)).toEqual(['Title block', 'One', 'Two']);
  });

  it('that belongs in front stands before the text of the top, and any other after it', () => {
    const write = (p: Project) =>
      p.moveText(p.addChild(PROJECT, { body: 'Sing, goddess.' })!, PROJECT);
    const { p } = aBook();
    write(p);
    p.undoManager.clear();
    const before = names(p, PROJECT);
    const id = addPartAfter(p, PROJECT, 'title-page')!;
    const [first, text] = p.tree().children.get(PROJECT)!;
    expect(first).toBe(id);
    expect(p.node(text)).toMatchObject({ title: '', empty: false });
    expect(p.node(PROJECT)?.empty).toBe(true);
    p.undo();
    expect(names(p, PROJECT)).toEqual(before);
    expect(p.node(PROJECT)?.empty).toBe(false);
    addPartAfter(p, PROJECT, 'bibliography');
    expect(p.node(PROJECT)?.empty).toBe(false);
  });

  it('is told of, to be shown', () => {
    const { p } = aBook();
    const told: string[] = [];
    const item = insertPartItems(p, PROJECT, (id) => told.push(id)).find(
      (i) => 'label' in i && i.label === 'Title block',
    ) as { action: () => void };
    item.action();
    expect(told).toEqual([p.tree().children.get(PROJECT)![0]]);
  });

  it('is named in the language of the document', () => {
    const { p, two } = aBook();
    p.setDocument(PROJECT, { language: 'nb' });
    addPartAfter(p, two, 'contents');
    expect(names(p, PROJECT).at(-1)).toBe('Innhold');
  });

  it('of the document’s own is named after it', () => {
    const { p, one } = aBook();
    const own = p.createKind({
      name: 'Interlude',
      colour: 'rose',
      template: '',
      begins: '',
      basedOn: '',
    })!;
    const id = addPartAfter(p, one, own)!;
    expect(p.node(id)).toMatchObject({ title: 'Interlude', kind: own });
  });
});

describe('a part of the type put where the type has it', () => {
  /** A document of *Journal article*: title block, abstract, keywords, the text, appendix, acknowledgements, notes, bibliography. */
  function article(...elements: [string, string?][]) {
    const p = new Project(null);
    p.begin('Wrath');
    const type = JSON.parse(JSON.stringify(articleFile)) as Template;
    p.holdType(PROJECT, { type });
    under(p, PROJECT, ...elements);
    p.undoManager.clear();
    return { p, type };
  }
  function under(p: Project, at: string, ...elements: [string, string?][]) {
    for (const [title, kind] of elements) {
      const id = p.addChild(at, { title })!;
      if (kind) p.setKind([id], kind);
    }
  }
  /** A text of its own, which stands before everything under it. */
  function write(p: Project, at: string) {
    const from = p.addChild(at, { body: 'Sing.' })!;
    p.moveText(from, at);
    p.remove([from]);
  }

  it('stands after the nearest before it, and one undo takes it away', () => {
    const { p, type } = article(
      ['Title', 'title-page'],
      ['One'],
      ['Two'],
      ['Works', 'bibliography'],
    );
    const id = addPartOfType(p, PROJECT, type, 'abstract')!;
    expect(p.node(id)?.kind).toBe('abstract');
    addPartOfType(p, PROJECT, type, 'keywords');
    addPartOfType(p, PROJECT, type, 'appendix');
    expect(names(p, PROJECT)).toEqual([
      'Title',
      'Abstract',
      'Keywords',
      'One',
      'Two',
      'Appendix',
      'Works',
    ]);
    p.undo();
    expect(names(p, PROJECT)).toEqual(['Title', 'Abstract', 'Keywords', 'One', 'Two', 'Works']);
  });

  it('fills an empty document in the order of the type, in whatever order they are added', () => {
    const { p, type } = article();
    for (const part of ['bibliography', 'abstract', 'appendix', 'title-page', 'keywords'])
      addPartOfType(p, PROJECT, type, part);
    expect((p.tree().children.get(PROJECT) ?? []).map((id) => p.node(id)?.kind)).toEqual([
      'title-page',
      'abstract',
      'keywords',
      'appendix',
      'bibliography',
    ]);
  });

  it('stands before the text of the top, which is made an element, where the type has it before the text', () => {
    const { p, type } = article(['Summary', 'abstract'], ['One']);
    write(p, PROJECT);
    p.undoManager.clear();
    addPartOfType(p, PROJECT, type, 'appendix');
    expect(names(p, PROJECT)).toEqual(['Summary', 'One', 'Appendix']);
    expect(p.node(PROJECT)?.empty).toBe(false);
    addPartOfType(p, PROJECT, type, 'title-page');
    expect(names(p, PROJECT)).toEqual(['Title block', '', 'Summary', 'One', 'Appendix']);
    expect(p.node(PROJECT)?.empty).toBe(true);
    p.undo();
    expect(names(p, PROJECT)).toEqual(['Summary', 'One', 'Appendix']);
    expect(p.node(PROJECT)?.empty).toBe(false);
  });

  it('stands under a text with nothing under it', () => {
    const { p, type } = article();
    write(p, PROJECT);
    addPartOfType(p, PROJECT, type, 'bibliography');
    expect(names(p, PROJECT)).toEqual(['Bibliography']);
    expect(p.node(PROJECT)?.empty).toBe(false);
  });

  it('follows what is there, where that stands in another order than the type has', () => {
    const { p, type } = article(
      ['One'],
      ['Works', 'bibliography'],
      ['Two'],
      ['Summary', 'abstract'],
    );
    addPartOfType(p, PROJECT, type, 'title-page');
    addPartOfType(p, PROJECT, type, 'keywords');
    addPartOfType(p, PROJECT, type, 'appendix');
    expect(names(p, PROJECT)).toEqual([
      'Title block',
      'One',
      'Works',
      'Two',
      'Appendix',
      'Summary',
      'Keywords',
    ]);
  });

  it('takes no notice of what is left out of the document, nor of a part the type does not have', () => {
    const { p, type } = article(['Old', 'abstract'], ['Before', 'foreword'], ['One']);
    const [old] = p.tree().children.get(PROJECT)!;
    p.setExcluded(old, true);
    addPartOfType(p, PROJECT, type, 'abstract');
    expect(names(p, PROJECT)).toEqual(['Old', 'Before', 'Abstract', 'One']);
  });

  it('stands among the elements of the document within another that it is added to', () => {
    const { p, type } = article(['Title', 'title-page'], ['An article in it']);
    const inner = p.tree().children.get(PROJECT)![1];
    under(p, inner, ['One']);
    addPartOfType(p, inner, type, 'title-page');
    addPartOfType(p, inner, type, 'bibliography');
    expect(names(p, inner)).toEqual(['Title block', 'One', 'Bibliography']);
    expect(names(p, PROJECT)).toEqual(['Title', 'An article in it']);
  });

  it('is put by what is printed, and a cover, which is on no page, makes no element of the text', () => {
    const { p, type } = article(['Front', 'cover']);
    type.contents = [{ kind: 'cover' }, { part: 'title-page' }, { part: 'body' }];
    addPartOfType(p, PROJECT, type, 'title-page');
    expect(names(p, PROJECT)).toEqual(['Front', 'Title block']);

    const { p: other } = article();
    write(other, PROJECT);
    addPartOfType(other, PROJECT, type, 'cover');
    expect(names(other, PROJECT)).toEqual(['Cover']);
    expect(other.node(PROJECT)?.empty).toBe(false);
    addPartOfType(other, PROJECT, type, 'title-page');
    expect(names(other, PROJECT)).toEqual(['Title block', '', 'Cover']);
  });
});
