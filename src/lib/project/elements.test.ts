import { afterEach, describe, expect, it } from 'vitest';
import { toasts } from '$lib/ui/toast.svelte';
import {
  canJoinElements,
  elementMenu,
  indent,
  outdent,
  putDragged,
  removeElements,
  setAsItems,
  shift,
  standsAt,
} from './elements';
import type { ElementsPayload } from '$lib/projects/elements-of';
import { closedHere, openHere } from '$lib/projects/elsewhere';
import { Project } from './model/project.svelte';
import { picker } from './picker.svelte';
import { PROJECT } from './model/types';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { levelsAt } from '$lib/document/levels';
import { makeOwnPart } from './own-part.svelte';
import { PARTS } from './model/parts';

function project() {
  const p = new Project(null);
  p.begin('Wrath');
  const a = p.addChild(PROJECT, { title: 'A' })!;
  const b = p.addChild(PROJECT, { title: 'B' })!;
  const c = p.addChild(PROJECT, { title: 'C' })!;
  const names = () => {
    const tree = p.tree();
    return tree.sequence
      .map((id) => `${'-'.repeat(tree.depth.get(id) ?? 0)}${p.node(id)!.title}`)
      .join(' ');
  };
  return { p, a, b, c, names };
}

describe('the keys in the menu of an element', () => {
  /** The items that have a key, of those whose key is another thing among words. */
  const keyed = (where: 'diagram' | 'text' | 'paragraph') => {
    const p = new Project(null);
    p.begin('Book');
    const id = p.addChild(PROJECT, { title: 'One' })!;
    const nothing = () => {};
    const actions = { copy: nothing, cut: nothing, paste: nothing };
    return elementMenu(p, [id], actions, null, where).flatMap((item) =>
      'shortcut' in item && item.shortcut ? [item.label] : [],
    );
  };

  it('are those that do so where the menu is opened', () => {
    const words = ['Cut', 'Copy', 'Paste under it', 'Delete'];
    const adding = ['Add child element', 'Add sibling element'];
    expect(keyed('diagram')).toEqual(expect.arrayContaining([...adding, ...words]));
    expect(keyed('text')).toEqual(expect.arrayContaining(adding));
    expect(keyed('text').filter((label) => words.includes(label))).toEqual([]);
    expect(keyed('paragraph').filter((label) => [...adding, ...words].includes(label))).toEqual([]);
  });
});

describe('joining elements', () => {
  it('is offered where all of them can be: not with one that has elements under it, nor with a clone', () => {
    const { p, a, b, c } = project();
    expect(canJoinElements(p, [a, b])).toBe(true);
    expect(canJoinElements(p, [a])).toBe(false);
    p.setInclude(b, c);
    expect(canJoinElements(p, [a, b])).toBe(false);
    p.addChild(a);
    expect(canJoinElements(p, [a, c])).toBe(false);
  });
});

describe('moving an element by the keys', () => {
  it('up and down among those beside it, and no further', () => {
    const { p, b, c, names } = project();
    expect(shift(p, p.tree(), b, -1)).toBe(true);
    expect(names()).toBe('Wrath -B -A -C');
    expect(shift(p, p.tree(), b, -1)).toBe(false);
    expect(shift(p, p.tree(), c, 1)).toBe(false);
    expect(shift(p, p.tree(), b, 1)).toBe(true);
    expect(names()).toBe('Wrath -A -B -C');
  });

  it('under the one before it, and out again after its parent', () => {
    const { p, a, b, c, names } = project();
    expect(indent(p, p.tree(), a)).toBe(false);
    expect(indent(p, p.tree(), b)).toBe(true);
    expect(indent(p, p.tree(), c)).toBe(true);
    expect(names()).toBe('Wrath -A --B --C');
    expect(outdent(p, p.tree(), b)).toBe(true);
    expect(names()).toBe('Wrath -A --C -B');
    // A child of the project has nothing beside the project to go out to.
    expect(outdent(p, p.tree(), a)).toBe(false);
  });

  it('not under a clone, which can have nothing under it', () => {
    const { p, a, b, c, names } = project();
    p.setInclude(b, a);
    expect(indent(p, p.tree(), c)).toBe(false);
    expect(names()).toBe('Wrath -A -B -C');
  });

  it('leaves the element in view where it is, and what is under it within it', () => {
    const { p, a, b, c, names } = project();
    indent(p, p.tree(), b);
    indent(p, p.tree(), c);
    // Seen from A: A is the top, and B and C are its children.
    expect(indent(p, p.tree(a), a)).toBe(false);
    expect(shift(p, p.tree(a), a, 1)).toBe(false);
    expect(outdent(p, p.tree(a), a)).toBe(false);
    expect(outdent(p, p.tree(a), b)).toBe(false);
    expect(indent(p, p.tree(a), c)).toBe(true);
    expect(names()).toBe('Wrath -A --B ---C');
    expect(outdent(p, p.tree(b), c)).toBe(false);
    expect(outdent(p, p.tree(a), c)).toBe(true);
    expect(names()).toBe('Wrath -A --B --C');
  });

  it('is one step to undo', () => {
    const { p, b, names } = project();
    p.checkpoint();
    indent(p, p.tree(), b);
    p.undo();
    expect(names()).toBe('Wrath -A -B -C');
  });
});

describe('the places in the menu that an element can be moved or copied to', () => {
  it('have no clone among them, which can have nothing under it, and it is grey in the tree', () => {
    const { p, a, b, c } = project();
    p.setInclude(b, c);
    for (const label of ['Move to', 'Copy to']) {
      const menu = elementMenu(p, [a], {}).find((i) => i.kind === 'submenu' && i.label === label);
      if (menu?.kind !== 'submenu') throw new Error('no such menu');
      const places = menu.items.flatMap((i) => ('action' in i && 'label' in i ? [i] : []));
      expect(places.map((i) => i.label)).toEqual(['Choose where…', 'Wrath', 'C']);
      places[0].action();
      const refused = [PROJECT, a, b, c].map((id) => !!picker.current!.refuse!(id));
      expect(refused).toEqual([false, true, true, false]);
      picker.answer(null);
    }
  });
});

describe('elements dragged to a place in the order', () => {
  const dragged = (p: Project, ids: string[]): ElementsPayload => ({
    project: p,
    at: PROJECT,
    ids,
    grab: { x: 0, y: 0 },
  });

  it('are moved there, or copied, in one step', () => {
    const { p, a, b, c, names } = project();
    p.checkpoint();
    expect(putDragged(p, dragged(p, [c]), { parent: a, index: 0 }, false)).toEqual([c]);
    expect(names()).toBe('Wrath -A --C -B');
    expect(putDragged(p, dragged(p, [a]), { parent: PROJECT, index: 2 }, false)).toEqual([a]);
    expect(names()).toBe('Wrath -B -A --C');
    p.undo();
    expect(names()).toBe('Wrath -A --C -B');
    const made = putDragged(p, dragged(p, [b]), { parent: a, index: 1 }, true);
    expect(made.length).toBe(1);
    expect(made[0]).not.toBe(b);
    expect(names()).toBe('Wrath -A --C --B -B');
  });

  it('are left as they are where one would stand where it stands', () => {
    const { p, a, b, names } = project();
    expect(standsAt(p.tree(), b, PROJECT, 1)).toBe(true);
    expect(standsAt(p.tree(), b, PROJECT, 2)).toBe(true);
    expect(standsAt(p.tree(), b, PROJECT, 0)).toBe(false);
    expect(standsAt(p.tree(), b, PROJECT, 3)).toBe(false);
    expect(standsAt(p.tree(), b, a, 0)).toBe(false);
    p.checkpoint();
    const steps = p.undoManager.undoStack.length;
    expect(putDragged(p, dragged(p, [b]), { parent: PROJECT, index: 2 }, false)).toEqual([]);
    expect(p.undoManager.undoStack.length).toBe(steps);
    expect(names()).toBe('Wrath -A -B -C');
    // A copy made there is a copy all the same.
    expect(putDragged(p, dragged(p, [b]), { parent: PROJECT, index: 2 }, true).length).toBe(1);
    expect(names()).toBe('Wrath -A -B -B -C');
  });

  it('are moved from the project beside, taken away there, and with Ctrl copied', () => {
    const { p, a, names } = project();
    const other = project();
    const copied = putDragged(p, dragged(other.p, [other.b]), { parent: a, index: 0 }, true);
    expect(copied.length).toBe(1);
    expect(names()).toBe('Wrath -A --B -B -C');
    expect(other.names()).toBe('Wrath -A -B -C');
    const moved = putDragged(p, dragged(other.p, [other.b]), { parent: a, index: 0 }, false);
    expect(moved.length).toBe(1);
    expect(names()).toBe('Wrath -A --B --B -B -C');
    expect(other.names()).toBe('Wrath -A -C');
  });

  it('only the copy remembers the document it came from; what is moved says of none that it was copied from it', () => {
    const { p, a } = project();
    const other = project();
    for (const id of ['pa', 'pb']) closedHere(id);
    openHere('pa', other.p);
    openHere('pb', p);
    const copied = putDragged(p, dragged(other.p, [other.b]), { parent: a, index: 0 }, true);
    expect(p.sourcesOf(copied[0])).toMatchObject([{ sort: 'element', project: 'pa' }]);
    const moved = putDragged(p, dragged(other.p, [other.b]), { parent: a, index: 0 }, false);
    expect(p.sourcesOf(moved[0])).toEqual([]);
    expect(other.p.node(other.b)).toBeUndefined();
    for (const id of ['pa', 'pb']) closedHere(id);
  });
});

describe('deleting one element', () => {
  afterEach(() => {
    for (const toast of [...toasts.list]) toasts.dismiss(toast.id);
  });

  it('with text offers its undo, though the element is gone when that is asked', () => {
    const p = new Project(null);
    p.begin('Wrath');
    const a = p.addChild(PROJECT, { title: 'A', body: 'Sing, goddess, the wrath.' })!;
    expect(removeElements(p, [a])).toBe(1);
    expect(toasts.list.filter((toast) => toast.action)).toHaveLength(1);
  });

  it('with no text and nothing under it goes without a word', () => {
    const p = new Project(null);
    p.begin('Wrath');
    const a = p.addChild(PROJECT, { title: 'A' })!;
    expect(removeElements(p, [a])).toBe(1);
    expect(toasts.list).toEqual([]);
  });
});

describe('Set as and Label, in the menu of an element', () => {
  /** A book whose design has three levels, and two other parts; *Part* called as the writer calls it. */
  function book() {
    const { p, a, b } = project();
    p.holdType(PROJECT, {
      type: { id: 'book', name: 'Book' } as never,
      design: {
        levels: ['part', 'chapter', 'section'],
        others: ['preface', 'appendix'],
        parts: { part: { called: 'Del' } },
      } as never,
    });
    const under = p.addChild(a, { title: 'Under A' })!;
    return { p, a, b, under };
  }
  /** The entries of a submenu of an element's menu, a heading as `# `, a separator as '---'. */
  function submenu(p: Project, ids: string[], label: string) {
    const menu = elementMenu(p, ids, {}).find((i) => i.kind === 'submenu' && i.label === label);
    if (!menu || menu.kind !== 'submenu') throw new Error(`no menu ${label}`);
    return menu.items;
  }
  const said = (items: MenuItem[]) =>
    items.map((i) =>
      i.kind === 'separator'
        ? '---'
        : i.kind === 'heading'
          ? `# ${i.label}`
          : `${i.label}${'checked' in i && i.checked ? ' ✓' : ''}`,
    );
  const press = (items: MenuItem[], label: string) =>
    (items.find((i) => 'label' in i && i.label === label) as { action: () => void }).action();

  it('offers as it stands, the levels and the other parts by what they are called, more, and one of one’s own', () => {
    const { p, under } = book();
    const items = submenu(p, [under], 'Set as');
    expect(said(items)).toEqual([
      'As it stands ✓',
      '# Levels',
      'Del',
      'Chapter',
      'Section',
      '# Other parts',
      'Preface',
      'Appendix',
      'More…',
      '---',
      'A part of your own…',
    ]);
    const more = items.find((i) => i.kind === 'submenu');
    expect(
      more?.kind === 'submenu' && more.items.map((i) => ('label' in i ? i.label : '')),
    ).toEqual(
      PARTS.filter((part) => part.id !== 'preface' && part.id !== 'appendix').map((part) =>
        part.label(),
      ),
    );
  });

  it('sets every element chosen as it, by its id, in one step of undo, and as it stands takes it back', () => {
    const { p, a, b } = book();
    press(submenu(p, [a, b], 'Set as'), 'Chapter');
    expect([p.node(a)?.as, p.node(b)?.as]).toEqual(['chapter', 'chapter']);
    expect(said(submenu(p, [a], 'Set as'))).toContain('Chapter ✓');
    p.undo();
    expect([p.node(a)?.as, p.node(b)?.as]).toEqual([null, null]);
    press(submenu(p, [a], 'Set as'), 'Appendix');
    expect(p.node(a)?.as).toBe('appendix');
    press(submenu(p, [a], 'Set as'), 'As it stands');
    expect(p.node(a)?.as).toBeNull();
  });

  it('makes a part of one’s own with an id that is made up, called as the writer says, in one step', () => {
    const { p, a } = book();
    const id = makeOwnPart(p, [a], 'Interlude', PROJECT)!;
    expect(id).not.toMatch(/interlude/i);
    expect(p.node(a)?.as).toBe(id);
    expect(levelsAt(p, a).others.map((o) => o.called)).toEqual([
      'Preface',
      'Appendix',
      'Interlude',
    ]);
    expect(said(submenu(p, [a], 'Set as'))).toContain('Interlude ✓');
    p.undo();
    expect(p.node(a)?.as).toBeNull();
    expect(levelsAt(p, a).others.map((o) => o.id)).toEqual(['preface', 'appendix']);
  });

  it('adds a part chosen under More… to the other parts of the document, in the same step', () => {
    const { p, a } = book();
    const more = submenu(p, [a], 'Set as').find((i) => i.kind === 'submenu');
    if (more?.kind !== 'submenu') throw new Error('no More…');
    press(more.items, 'Epigraph');
    expect(p.node(a)?.as).toBe('epigraph');
    expect(levelsAt(p, a).others.map((o) => o.id)).toEqual(['preface', 'appendix', 'epigraph']);
    expect(said(submenu(p, [a], 'Set as'))).toContain('Epigraph ✓');
    p.undo();
    expect(p.node(a)?.as).toBeNull();
    expect(levelsAt(p, a).others.map((o) => o.id)).toEqual(['preface', 'appendix']);
  });

  it('labels elements with the writer’s own labels, which change nothing that is set', () => {
    const { p, a } = book();
    const character = p.createKind({ name: 'Character', colour: 'rose', template: '' })!;
    const items = submenu(p, [a], 'Label');
    expect(said(items)).toEqual([
      'Character',
      '---',
      'None ✓',
      '---',
      'New label…',
      'Labels of this document…',
    ]);
    press(items, 'Character');
    expect(p.node(a)).toMatchObject({ kind: character, as: null });
    // A part of the catalogue is no label.
    p.setKind([a], 'abstract');
    expect(p.node(a)?.kind).toBe(character);
  });
});

it('shows only keys that do what the item does where the menu is opened', () => {
  const { p, a } = project();
  const keyed = (id: string, where: 'diagram' | 'timeline') =>
    elementMenu(p, [id], { edit: () => {}, rename: () => {} }, null, where).flatMap((i) =>
      'shortcut' in i && i.shortcut ? [i.label] : [],
    );
  // The key of Properties opens those of the document that is shown, and not of the element.
  expect(keyed(PROJECT, 'diagram')).toContain('Document properties…');
  expect(keyed(a, 'diagram')).toContain('Delete');
  expect(keyed(a, 'diagram')).not.toContain('Properties…');
  expect(keyed(a, 'timeline')).toEqual([]);
});

it('has Properties… of an element in the document, and Document properties… of the document', () => {
  const { p, a } = project();
  const named = (id: string) =>
    elementMenu(p, [id], {}).flatMap((i) =>
      'label' in i && i.label.toLowerCase().includes('properties') ? [i.label] : [],
    );
  expect([named(PROJECT), named(a)]).toEqual([['Document properties…'], ['Properties…']]);
});

describe('an element typeset from', () => {
  const item = (p: Project, id: string) =>
    elementMenu(p, [id], {}).find((i) => 'label' in i && i.label === 'Typeset from here') as {
      checked?: boolean;
      disabled?: boolean;
      action: () => void;
    };

  it('is checked in its menu, where it is turned on and off, and always at the top, which is grey', async () => {
    const { p, a, b } = project();
    expect(item(p, PROJECT)).toMatchObject({ checked: true, disabled: true });
    expect(item(p, a)).toMatchObject({ checked: undefined, disabled: false });
    p.setDocument(a, { template: 'plain' });
    p.holdType(a, { type: { id: 'plain', name: '' } as never }, true);
    expect(item(p, a).checked).toBe(true);
    expect(item(p, b).checked).toBeUndefined();
    item(p, a).action();
    expect([p.node(a)!.document.template, item(p, a).checked]).toEqual([undefined, undefined]);
    item(p, a).action();
    expect([p.node(a)!.document.template, item(p, a).checked]).toEqual(['plain', true]);
  });

  it('has new texts for the boxes on its pages go in one that the menu of that says', () => {
    const { p, a, b } = project();
    const here = (id: string) =>
      elementMenu(p, [id], {}).find((i) => 'label' in i && i.label === 'New texts here') as {
        checked?: boolean;
        action: () => void;
      };
    const boxes = p.addChild(PROJECT, { title: 'Boxes' })!;
    p.yNodes.get(boxes)!.set('boxes', true);
    expect([here(boxes).checked, here(a).checked]).toEqual([true, undefined]);
    here(a).action();
    expect(p.node(PROJECT)!.newTextsIn).toBe(a);
    expect([here(boxes).checked, here(a).checked, here(b).checked]).toEqual([
      undefined,
      true,
      undefined,
    ]);
    here(a).action();
    expect(p.node(PROJECT)!.newTextsIn).toBeNull();
    // In a chapter that is typeset by itself it is of that.
    p.setDocument(a, { template: 'plain' });
    const under = p.addChild(a, { title: 'Under A' })!;
    here(under).action();
    expect([p.node(PROJECT)!.newTextsIn, p.node(a)!.newTextsIn]).toEqual([null, under]);
  });

  it('is said to be not printed, and is printed again, but for Boxes, of which nothing is said', () => {
    const { p, a, b } = project();
    const item = (...ids: string[]) =>
      elementMenu(p, ids, {}).find((i) => 'label' in i && i.label === 'Not printed') as {
        checked: boolean;
        disabled: boolean;
        action: () => void;
      };
    const boxes = p.addChild(PROJECT, { title: 'Boxes' })!;
    p.transact(() => {
      p.yNodes.get(boxes)!.set('boxes', true);
      p.setExcluded(boxes, true);
    });
    expect([item(boxes).checked, item(boxes).disabled, item(a).disabled]).toEqual([
      false,
      true,
      false,
    ]);
    // One that stands in a box is printed, until that is said of it.
    p.adjust(PROJECT, { on: 'box', box: 'b1', drawn: true, said: { carries: { element: a } } });
    expect(item(a).checked).toBe(false);
    item(a, b, boxes).action();
    expect([a, b, boxes].map((id) => p.node(id)!.excluded)).toEqual([true, true, true]);
    expect(item(a, b, boxes).checked).toBe(true);
    item(a, b, boxes).action();
    expect([a, b, boxes].map((id) => p.node(id)!.excluded)).toEqual([false, false, true]);
  });

  it('has its status, its heading, whether it is printed and what it is a clone of each as a step of undo of its own', () => {
    const { p, a, b, c } = project();
    p.checkpoint();
    const choose = (id: string, ...path: string[]) => {
      let items = elementMenu(p, [id], {}) as { label?: string; items?: never[] }[];
      for (const label of path) {
        const item = items.find((i) => i.label === label) as unknown as {
          items?: never[];
          action?: () => void;
        };
        if (item.items) items = item.items;
        else item.action!();
      }
    };
    const said = () =>
      [p.node(a)!, p.node(b)!].map((n) => [n.status, n.printed, n.excluded].join(' '));
    const before = said();
    choose(a, 'Status', 'Draft');
    choose(b, 'Status', 'Done');
    choose(b, 'Name as a heading', 'Not printed');
    choose(b, 'Not printed');
    p.checkpoint();
    p.setInclude(c, a);
    choose(c, 'Clone of “A”', 'No longer a clone');
    p.undo();
    expect(p.node(c)!.include).toBe(a);
    p.undo();
    p.undo();
    p.undo();
    expect(said()).toEqual(['draft  false', 'done  false']);
    p.undo();
    p.undo();
    expect(said()).toEqual(before);
  });

  it('is set as what the document it stands in has, and not as what its own type has', () => {
    const { p, a, b } = project();
    const type = (levels: string[]) => ({
      type: { id: 'x', name: '' } as never,
      design: { levels } as never,
    });
    p.holdType(PROJECT, type(['part', 'chapter']));
    p.setDocument(a, { template: 'x' });
    p.holdType(a, type(['section']));
    const levels = (id: string, at?: string) =>
      setAsItems(p, [id], undefined, at).flatMap((i) =>
        'label' in i && ['Part', 'Chapter', 'Section'].includes(i.label) ? [i.label] : [],
      );
    const under = p.addChild(a, { title: 'Under A' })!;
    for (const id of [a, b]) expect(levels(id)).toEqual(['Part', 'Chapter']);
    // What stands in it is of either, by whose pages are shown.
    expect(levels(under)).toEqual(['Section']);
    expect(levels(under, PROJECT)).toEqual(['Part', 'Chapter']);
    expect(levels(a, a)).toEqual(['Part', 'Chapter']);
  });
});

describe('the keys that the menu of an element says', () => {
  it('are those that do the same there', () => {
    const p = new Project(null);
    p.begin('Book');
    const a = p.addChild(PROJECT, { title: 'A' })!;
    const keyOf = (id: string, label: string, where: 'diagram' | 'text') => {
      const entry = elementMenu(p, [id], {}, null, where).find(
        (i) => 'label' in i && i.label === label,
      );
      return (entry as { shortcut?: string } | undefined)?.shortcut;
    };
    // Ctrl+Shift+D is of the document, whatever is chosen in it.
    expect(keyOf(PROJECT, 'Document properties…', 'diagram')).toBe('Ctrl+Shift+D');
    expect(keyOf(a, 'Properties…', 'diagram')).toBeUndefined();
    // In the text Delete takes away a letter.
    expect(keyOf(a, 'Delete', 'diagram')).toBe('Delete');
    expect(keyOf(a, 'Delete', 'text')).toBeUndefined();
  });
});

describe('the menu of the top of the document', () => {
  it('puts a part in, the first, set as it, and does not make the top one', () => {
    const { p, a } = project();
    const menu = elementMenu(p, [PROJECT], {}).find(
      (item) => item.kind === 'submenu' && item.label === 'Part',
    );
    if (!menu || menu.kind !== 'submenu') throw new Error('no menu of parts');
    const item = menu.items.find((i) => 'label' in i && i.label === 'Title block');
    (item as { action: () => void }).action();
    const [first, second] = p.tree().children.get(PROJECT)!;
    expect(p.node(first)?.as).toBe('title-page');
    expect(second).toBe(a);
    expect(p.node(PROJECT)?.as).toBeNull();
  });
});

describe('an element deleted from its menu', () => {
  const deletions = (p: Project, id: string) =>
    elementMenu(p, [id], {}).filter((i) => 'label' in i && i.label.startsWith('Delete'));
  const labels = (p: Project, id: string) =>
    deletions(p, id).map((i) => ('label' in i ? i.label : ''));

  it('alone, where there is something under its name to keep', () => {
    const { p, a, b } = project();
    expect(labels(p, a)).toEqual(['Delete']);
    p.addChild(a, { title: 'Under' });
    expect(labels(p, a)).toEqual(['Delete and promote sub-elements', 'Delete with sub-elements']);
    const words = p.addChild(b, { title: 'Words', body: 'Sing, goddess.' })!;
    expect(labels(p, words)).toEqual(['Delete, keep the text', 'Delete']);
    p.addChild(words, { title: 'Deeper' });
    expect(labels(p, words)).toEqual([
      'Delete, keep the text and the sub-elements',
      'Delete with sub-elements',
    ]);
  });

  it('is said with Undo, which takes back that and not what was done before it', () => {
    const { p, a, b } = project();
    p.addChild(a, { title: 'Under A' });
    p.checkpoint();
    p.setTitle(b, 'Changed');
    p.checkpoint();
    removeElements(p, [a]);
    const { message, action } = toasts.list.at(-1)!;
    expect(message).toContain('A');
    // It is undone by the key, and Undo in the message pressed as well.
    p.undo();
    action!.run();
    expect([!!p.node(a), p.node(b)!.title]).toEqual([true, 'Changed']);
    expect(toasts.list.some((one) => one.message === message)).toBe(false);
  });

  it('leaves its text at the end of what stands before it', () => {
    const { p, a } = project();
    const words = p.addChild(PROJECT, { title: 'Words', body: 'Sing, goddess.', index: 1 })!;
    (deletions(p, words)[0] as { action: () => void }).action();
    expect(p.node(words)).toBeUndefined();
    expect(p.fragment(a, 'body')!.toString()).toContain('Sing, goddess.');
  });
});

describe('the number of an element in its menu', () => {
  const numbers = (p: Project, ids: string[]) => {
    const menu = elementMenu(p, ids, {}).find((i) => 'label' in i && i.label === 'Number');
    const items = menu?.kind === 'submenu' ? menu.items : [];
    return items.filter((i) => 'action' in i);
  };
  const checked = (p: Project, ids: string[]) =>
    numbers(p, ids)
      .filter((i) => i.checked)
      .map((i) => i.label);

  it('is as the document has it, with or without, for all that are chosen', () => {
    const { p, a, b } = project();
    expect(numbers(p, [a]).map((i) => i.label)).toEqual([
      'As the document has it',
      'With a number',
      'Without a number',
    ]);
    expect(checked(p, [a, b])).toEqual(['As the document has it']);
    numbers(p, [a, b])[2].action();
    expect(checked(p, [a, b])).toEqual(['Without a number']);
    numbers(p, [a])[1].action();
    expect(checked(p, [a, b])).toEqual([]);
    expect(checked(p, [a])).toEqual(['With a number']);
    // Each is one step of undo.
    p.undo();
    expect(checked(p, [a, b])).toEqual(['Without a number']);
    p.undo();
    expect(checked(p, [a, b])).toEqual(['As the document has it']);
  });

  it('is not there for the document, nor for what has no name', () => {
    const { p } = project();
    expect(numbers(p, [PROJECT])).toEqual([]);
    expect(numbers(p, [p.addChild(PROJECT, { title: '' })!])).toEqual([]);
  });
});
