import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { format as manuscript } from '$lib/api/contract.generated';
import type { Template } from '$lib/api/templates';
import { suggestedParts } from '$lib/document/composition';
import { documents } from '$lib/preview/documents.svelte';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { PARTS } from '$lib/project/parts';
import type { MenuItem } from '$lib/ui/menu.svelte';
import articleFile from '../../../resources/templates/article.json';
import { addPartAfter, addPartUnder, insertPartItems } from './adding-parts';

/** A document of a type of the writer's own, with two chapters, the first with a scene in it. */
function aBook(suggests = true) {
  const p = new Project(null);
  p.begin('Wrath');
  const type = JSON.parse(JSON.stringify(articleFile)) as Template;
  Object.assign(type, { id: 'mine', name: 'My article', group: 'own', basedOn: 'article' });
  if (!suggests) Object.assign(type, { contents: [{ part: 'body' }], kinds: [] });
  p.holdType(PROJECT, { type, format: { ...structuredClone(manuscript), id: 'mine' } });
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
    for (const add of [addPartAfter, addPartUnder]) {
      const { p } = aBook();
      write(p);
      p.undoManager.clear();
      const before = names(p, PROJECT);
      const id = add(p, PROJECT, 'title-page')!;
      const [first, text] = p.tree().children.get(PROJECT)!;
      expect(first).toBe(id);
      expect(p.node(text)).toMatchObject({ title: '', empty: false });
      expect(p.node(PROJECT)?.empty).toBe(true);
      p.undo();
      expect(names(p, PROJECT)).toEqual(before);
      expect(p.node(PROJECT)?.empty).toBe(false);
      add(p, PROJECT, 'bibliography');
      expect(p.node(PROJECT)?.empty).toBe(false);
    }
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

  it('is named as Add a part names it, in the language of the document', () => {
    const { p, two } = aBook();
    p.setDocument(PROJECT, { language: 'nb' });
    addPartAfter(p, two, 'contents');
    addPartUnder(p, PROJECT, 'contents');
    const [after, under] = names(p, PROJECT).slice(-2);
    expect(after).toBe(under);
    expect(after).toBe('Innhold');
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
