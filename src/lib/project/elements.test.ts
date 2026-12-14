import { afterEach, describe, expect, it } from 'vitest';
import { toasts } from '$lib/ui/toast.svelte';
import {
  elementMenu,
  indent,
  outdent,
  putDragged,
  removeElements,
  shift,
  standsAt,
  type ElementsPayload,
} from './elements';
import { closedHere, openHere } from './elsewhere';
import { Project } from './model/project.svelte';
import { PROJECT } from './model/types';
import { PARTS } from './parts';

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

describe('the kinds an element can be made', () => {
  /** The labels of the entries of the Kind menu of an element, a separator as '---'. */
  function kindsOffered(p: Project, id: string): string[] {
    const menu = elementMenu(p, [id], {});
    const kind = menu.find((item) => item.kind === 'submenu' && item.label === 'Part');
    if (!kind || kind.kind !== 'submenu') throw new Error('no menu of kinds');
    return kind.items.map((item) =>
      item.kind === 'separator' ? '---' : 'label' in item ? item.label : '?',
    );
  }

  it('are every part of the catalogue in one list, the type’s first in its order, with no More…', () => {
    const { p, a } = project();
    p.setDocument(PROJECT, { template: 'mine' });
    p.holdType(PROJECT, {
      type: {
        id: 'mine',
        name: 'Mine',
        group: 'own',
        description: '',
        basedOn: 'plain',
        contents: [{ part: 'bibliography' }, { part: 'body' }, { kind: 'appendix' }],
        kinds: ['dedication'],
        passageKinds: [],
        requirements: {
          words: null,
          abstractWords: null,
          keywords: null,
          anonymous: false,
          note: '',
        },
        outputs: [{ id: 'document', targets: ['pdf'] }],
      },
    });
    const offered = kindsOffered(p, a);
    expect(offered).not.toContain('More…');
    const ofType = ['Bibliography', 'Appendix', 'Dedication'];
    expect(offered.slice(0, 3)).toEqual(ofType);
    expect(offered[3]).toBe('---');
    // Every other part follows in the catalogue's order, none twice.
    const rest = offered.slice(4, 4 + PARTS.length - 3);
    expect(rest).toEqual(PARTS.map((k) => k.label()).filter((label) => !ofType.includes(label)));
    expect(offered[4 + rest.length]).toBe('---');
  });

  it('are the whole catalogue for a type that suggests none, and a part that stands is offered still', () => {
    const { p, a, b } = project();
    p.setKind([b], 'abstract');
    expect(kindsOffered(p, a).slice(0, PARTS.length)).toEqual(PARTS.map((k) => k.label()));
    expect(kindsOffered(p, b).slice(0, PARTS.length)).toEqual(PARTS.map((k) => k.label()));
  });
});

describe('the menu of the top of the document', () => {
  const partMenu = (p: Project) => {
    const menu = elementMenu(p, [PROJECT], {}).find(
      (item) => item.kind === 'submenu' && item.label === 'Part',
    );
    if (!menu || menu.kind !== 'submenu') throw new Error('no menu of parts');
    return menu.items;
  };

  it('puts a part in, the first, and does not make the top one', () => {
    const { p, a } = project();
    const item = partMenu(p).find((i) => 'label' in i && i.label === 'Title block');
    (item as { action: () => void }).action();
    const [first, second] = p.tree().children.get(PROJECT)!;
    expect(p.node(first)?.kind).toBe('title-page');
    expect(second).toBe(a);
    expect(p.node(PROJECT)?.kind).toBeNull();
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
