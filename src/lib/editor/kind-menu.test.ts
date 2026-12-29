import type { EditorView } from 'prosemirror-view';
import { TextSelection } from 'prosemirror-state';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Template, TemplateSummary } from '$lib/api/templates';
import { documents } from '$lib/document/documents.svelte';
import { sayKind } from '$lib/document/kinds-said';
import { designOfType, kindsOfTypes, typeOf } from '$lib/document/typed';
import { kindsAt } from '$lib/project/model/document-kinds';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { paragraphKinds, wordsKinds } from './kind-menu';
import { editorOf, shapeOf } from './testing';

// Words that are given a kind are scrolled to, for which jsdom has no places.
Range.prototype.getClientRects ??= () => [] as unknown as DOMRectList;
Range.prototype.getBoundingClientRect ??= () => new DOMRect();

let view: EditorView;
beforeEach(() => {
  documents.kindsOfTypes = kindsOfTypes();
  documents.templates = kindsOfTypes().map(({ id }) => ({
    ...{ id, name: id, group: typeOf(id).group },
  })) as TemplateSummary[];
});
afterEach(() => view?.destroy());

function aDocument(type: string) {
  const p = new Project(null);
  p.begin('Wrath');
  p.holdType(PROJECT, { type: typeOf(type) as Template, design: designOfType(type) }, true);
  p.checkpoint();
  return p;
}

type Entry = Extract<MenuItem, { label: string }>;
/** The lines of a menu by their names, with `—` where it is parted. */
const names = (items: readonly MenuItem[]): string[] =>
  items.map((item) => (item.kind === 'separator' ? '—' : (item as Entry).label));
function under(items: readonly MenuItem[], ...way: string[]): MenuItem[] {
  return way.reduce<readonly MenuItem[]>((at, label) => {
    const found = at.find((item) => item.kind !== 'separator' && (item as Entry).label === label);
    if (!found) throw new Error(`nothing is called ${label} among ${names(at).join(', ')}`);
    return (found as { items?: MenuItem[] }).items ?? [found];
  }, items) as MenuItem[];
}
const press = (items: readonly MenuItem[], ...way: string[]) =>
  (under(items, ...way)[0] as { action(): void }).action();

describe('the menu of the kinds of paragraph', () => {
  it('has the kinds of the document, then what every text can have, then the other types, and the making of one', () => {
    const p = aDocument('novel');
    view = editorOf(['quote: Sing|']);
    const items = paragraphKinds(p, PROJECT, view);
    expect(names(items)).toEqual([
      ...['Text', 'Quotation', 'Epigraph', 'Attribution', 'Break', 'Draft note', '—'],
      ...['List', 'Numbered list', 'To do', 'Caption', 'Table caption', '—'],
      ...['Other document types', '—', 'Make a kind…'],
    ]);
    const [quotation] = under(items, 'Quotation') as Entry[];
    expect(quotation).toMatchObject({ checked: true, shortcut: 'Ctrl+Alt+1' });
    expect(under(items, 'List')[0]).toMatchObject({ checked: false, shortcut: 'Ctrl+Alt+3' });
    // One that is not to stand there does not, also where a text is of it.
    sayKind(p, PROJECT, 'quote', { menu: false });
    expect(names(paragraphKinds(p, PROJECT, view))).not.toContain('Quotation');
  });

  it('brings a kind of another type into the document, and gives it', () => {
    const p = aDocument('novel');
    view = editorOf(['text: Sing|']);
    const items = paragraphKinds(p, PROJECT, view);
    expect(names(under(items, 'Other document types', 'Play'))).toEqual([
      ...['Speaker', 'Stage direction', 'Verse'],
    ]);
    press(items, 'Other document types', 'Play', 'Verse');
    expect(shapeOf(view)).toEqual(['line: Sing|']);
    expect(kindsAt(p, PROJECT).map(({ id }) => id)).toContain('line');
    const now = paragraphKinds(p, PROJECT, view);
    expect(names(now)).toContain('Verse');
    expect(names(under(now, 'Other document types'))).not.toContain('Poems');
  });

  it('has the ordinary kind and those that it is of already, of a text in no document', () => {
    view = editorOf(['text: Sing|', 'quote: The wrath']);
    const items = paragraphKinds(null, null, view);
    expect(names(items).slice(0, 3)).toEqual(['Text', 'Quotation', '—']);
    expect(names(items)).not.toContain('Make a kind…');
    press(items, 'Other document types', 'Poems', 'Verse');
    expect(shapeOf(view)[0]).toBe('line: Sing|');
  });
});

describe('the menu of the kinds of words', () => {
  it('has those of the document, and brings one of another type', () => {
    const p = aDocument('novel');
    view = editorOf(['text: Sing|']);
    view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 1, 5)));
    const items = wordsKinds(p, PROJECT, view);
    expect(names(items)).toEqual([
      ...['Foreign words', 'Title of a work', '—', 'Other document types', '—'],
      'Make a kind of words…',
    ]);
    press(items, 'Other document types', 'Journal article', 'Term');
    const marks = () => view.state.doc.firstChild!.firstChild!.marks.map((mark) => mark.attrs.name);
    expect(marks()).toEqual(['term']);
    const now = wordsKinds(p, PROJECT, view);
    expect(under(now, 'Term')[0]).toMatchObject({ checked: true });
    // The same again takes it away.
    press(now, 'Term');
    expect(marks()).toEqual([]);
  });

  it('begins with the other types where the document has none', () => {
    view = editorOf(['text: Sing|']);
    expect(names(wordsKinds(aDocument('letter'), PROJECT, view))[0]).toBe('Other document types');
  });
});
