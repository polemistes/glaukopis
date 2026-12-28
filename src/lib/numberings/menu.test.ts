import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { TABLES, type Numbering, type NumberSaid } from '$lib/api/numberings';
import type { Step } from '$lib/api/pages';
import type { Block, TableCell } from '$lib/api/text';
import { t } from '$lib/i18n';
import { writeBody } from '$lib/project/model/blocks';
import type { Project } from '$lib/project/model/project.svelte';
import { linemark, paragraph } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import { aboutDocumentUi } from '$lib/sides/about-document.svelte';
import { viewing } from '$lib/sides/viewing.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { sayTyped } from './field.svelte';
import { makeNumbers, typedLike } from './making';
import { numberingItem, numberMenu } from './menu';
import { numbersMeant, numbersOfLines } from './numbers';
import { numberingsAt } from './putting.svelte';
import { heldDraft } from './settings';
import { lines, projectOf, shown, verse, words } from './testing';
import { likeAt } from './typed';

const asked = vi.hoisted(() => ({ numbering: vi.fn(), anew: vi.fn() }));
vi.mock('./asking.svelte', () => ({ askNumbering: asked.numbering, askNewNumbering: asked.anew }));
beforeEach(() => vi.clearAllMocks());

const L: Numbering = { id: 'L', name: 'Verse', numbers: 'lines' };

const cellOf = (content: Block[]): TableCell => ({
  ...{ content, colspan: 1, rowspan: 1, header: false },
});

const label = (item: MenuItem) => ('label' in item ? item.label : '-');
const itemOf = (menu: MenuItem[], ...names: string[]): MenuItem => {
  const [first, ...rest] = names;
  const found = menu.find((item) => label(item) === first);
  if (!found) throw new Error(`no ${first} among ${menu.map(label).join()}`);
  return rest.length && found.kind === 'submenu' ? itemOf(found.items, ...rest) : found;
};
const press = (menu: MenuItem[], ...names: string[]) => {
  const item = itemOf(menu, ...names);
  if (item.kind === 'separator' || item.kind === 'heading' || item.kind === 'submenu') return;
  item.action();
};
/** The items as they stand: ticked, not, or grey. */
const stands = (menu: MenuItem[]) =>
  menu.flatMap((item) => {
    if (item.kind === 'separator' || item.kind === 'heading') return [];
    const tick = 'checked' in item ? (item.checked ? '+' : '-') : '';
    return [`${tick}${item.label}${item.disabled ? ' (grey)' : ''}`];
  });

/** The menu of some lines of the first element, by how manieth they are. */
const menuOf = (p: Project, id: string, ...which: number[]) => {
  const numbers = shown(p, id).filter((_, n) => which.includes(n));
  return numberMenu({
    project: p,
    at: PROJECT,
    numbers: numbers.map((number) => ({ element: id, number })),
  });
};

describe('the menu of a number', () => {
  it('has what can be done with it, ticked where it is so', () => {
    const { p, ids } = projectOf([verse('a', 'b')]);
    p.addNumberings(PROJECT, [L]);
    expect(stands(menuOf(p, ids[0], 1))).toEqual([
      '-Part of the one before',
      '+Numbered',
      '-Shown',
      'Position',
      '-Begin again here',
      'As counted (grey)',
      'Settings…',
    ]);
    // Nothing is before the first, of which it could be a part, and the count begins at it.
    expect(stands(menuOf(p, ids[0], 0))).toContain('-Part of the one before (grey)');
    expect(stands(menuOf(p, ids[0], 0))).toContain('+Begin again here (grey)');
    press(menuOf(p, ids[0], 1), 'Settings…');
    expect(asked.numbering).toHaveBeenCalledWith({
      project: p,
      at: PROJECT,
      element: PROJECT,
      id: 'L',
    });
  });

  it('says each thing by hand, and says it no more where it would be so without', () => {
    const { p, ids } = projectOf([verse('a', 'b', 'c')]);
    p.addNumberings(PROJECT, [L]);
    const [id] = ids;
    const said = () => p.numberSaid({ element: id, ...shown(p, id)[1].spot }, L);
    const twice = (...names: string[]) => {
      const out: (NumberSaid | null)[] = [];
      for (let n = 0; n < 2; n++) {
        press(menuOf(p, id, 1), ...names);
        out.push(said());
      }
      return out;
    };
    expect(twice('Part of the one before')).toEqual([{ joined: true }, null]);
    expect(twice('Numbered')).toEqual([{ counted: false }, null]);
    expect(twice('Shown')).toEqual([{ shown: true }, null]);
    expect(twice('Begin again here')).toEqual([{ again: true }, null]);
    press(menuOf(p, id, 1), 'Position', 'Above');
    expect(said()).toEqual({ position: 'above' });
    expect(stands((itemOf(menuOf(p, id, 1), 'Position') as { items: MenuItem[] }).items)).toEqual([
      '-Left margin',
      '-Right margin',
      '-Inner margin',
      '-Outer margin',
      '-In the text',
      '+Above',
    ]);
    press(menuOf(p, id, 1), 'Position', 'Left margin');
    expect(said()).toBeNull();
  });

  it('is of all that is selected at once, as one step', () => {
    const { p, ids } = projectOf([verse('a', 'b', 'c', 'd')]);
    p.addNumberings(PROJECT, [L]);
    press(menuOf(p, ids[0], 1, 2), 'Part of the one before');
    expect(lines(p)).toEqual(['1', '1!', '1!', '2']);
    expect(stands(menuOf(p, ids[0], 1, 2))[0]).toBe('+Part of the one before');
    expect(stands(menuOf(p, ids[0], 1, 3))[0]).toBe('-Part of the one before');
    press(menuOf(p, ids[0], 1, 2, 3), 'Numbered');
    expect(lines(p)).toEqual(['1', '-', '-', '-']);
    press(menuOf(p, ids[0], 1, 2, 3), 'As counted');
    expect(lines(p)).toEqual(['1', '2', '3', '4']);
    p.undo();
    p.undo();
    expect(lines(p)).toEqual(['1', '1!', '1!', '2']);
    p.undo();
    expect(lines(p)).toEqual(['1', '2', '3', '4']);
  });

  it('numbers a line that is not counted, and has nothing to show or begin at one', () => {
    const { p, ids } = projectOf([verse('a', '', 'c')]);
    p.addNumberings(PROJECT, [L]);
    const menu = menuOf(p, ids[0], 1);
    expect(stands(menu).slice(1, 5)).toEqual([
      '-Numbered',
      '-Shown (grey)',
      'Position',
      '-Begin again here (grey)',
    ]);
    press(menu, 'Numbered');
    expect(lines(p)).toEqual(['1', '2!', '3']);
  });

  it('numbers a line of a kind that is not counted, where no other lines are meant that are', () => {
    const nurse = paragraph([words('Nurse')], 'speaker');
    const quoted = [paragraph([words('d')], 'quote'), paragraph([words('e')], 'quote')];
    const table: Block = { kind: 'table', id: 't', width: 0, rows: [[cellOf([verse('f')])]] };
    const { p, ids } = projectOf([nurse, verse('a', 'b'), ...quoted, table]);
    p.addNumberings(PROJECT, [
      { ...L, kinds: { quote: false } },
      { id: 'S', name: 'Stanza', numbers: 'passages', kinds: { quote: false } },
      { id: 'C', name: 'Chosen', numbers: 'lines', chosen: true },
      { id: 'V', name: 'Place', numbers: 'places' },
    ]);
    const [id] = ids;
    /** The menu of the first lines of some paragraphs. */
    const menuAt = (...ways: Step[][]) => {
      const numbers = numbersMeant(p, PROJECT, id, (all) =>
        ways.flatMap((steps) => numbersOfLines(all, steps, { from: 0, to: 0 })),
      );
      const asked = numbers.map((number) => ({ element: id, number }));
      return numberMenu({ project: p, at: PROJECT, numbers: asked });
    };
    const [first, verses, quote, second]: Step[][] = [0, 1, 2, 3].map((block) => [{ block }]);
    // Among lines that are counted, one that is not is not what is meant.
    expect(stands((itemOf(menuAt(first, verses), 'Verse') as { items: MenuItem[] }).items)[1]).toBe(
      '+Numbered',
    );
    // The one that holds where it is turned on does not hold there, and the speaker is of the passage that is counted.
    const menu = menuAt(first);
    expect(stands(menu)).toEqual([
      ...['-Part of the one before (grey)', '-Numbered', '-Shown (grey)', 'Position'],
      ...['-Begin again here (grey)', 'As counted (grey)', 'Settings…'],
    ]);
    press(menu, 'Numbered');
    expect(p.numberSaid({ element: id, steps: first, at: 0 }, L)).toEqual({ counted: true });
    expect(lines(p)).toEqual(['1!', '2', '1', '3']);
    press(menuAt(first), 'Numbered');
    expect(lines(p)).toEqual(['1', '1', '2']);
    expect(p.numberSaid({ element: id, steps: first, at: 0 }, L)).toBeNull();
    // A passage of such a kind is numbered at its first line.
    expect(menuAt(quote).map(label)).toEqual(['Verse', 'Stanza']);
    expect(stands(menuAt(second)).slice(0, 2)).toEqual(['-Part of the one before', '-Numbered']);
    press(menuAt(quote), 'Stanza', 'Numbered');
    expect(shown(p, id).filter(({ n }) => n === 1)).toMatchObject([
      ...[{ label: '1' }, { label: '2', spot: { steps: quote } }],
    ]);
    // And what stands in a table where that is not ticked.
    const cell: Step[] = [{ block: 4 }, { cell: [0, 0] }, { block: 0 }];
    press(menuAt(cell), 'Verse', 'Numbered');
    expect(p.numberSaid({ element: id, steps: cell, at: 0 }, L)).toEqual({ counted: true });
    p.holdNumbering([{ element: id, steps: first }], 'C', true);
    expect(menuAt(first).map(label)).toEqual(['Verse', 'Chosen']);
  });

  it('counts a line that is numbered by hand alone together with the one before it', () => {
    const nurse = [words('Nurse (9)')];
    const { p, ids } = projectOf([verse('a', '', 'c'), paragraph(nurse, 'speaker'), verse('d')]);
    p.addNumberings(PROJECT, [L]);
    const [id] = ids;
    const [part, numbered] = ['Part of the one before', 'Numbered'];
    // An empty line that was ticked.
    press(menuOf(p, id, 1), numbered);
    expect(lines(p)).toEqual(['1', '2!', '3', '4']);
    press(menuOf(p, id, 1), part);
    expect(lines(p)).toEqual(['1', '1!', '2', '3']);
    expect(stands(menuOf(p, id, 1)).slice(0, 2)).toEqual([`+${part}`, `+${numbered}`]);
    press(menuOf(p, id, 1), part);
    expect(lines(p)).toEqual(['1', '2!', '3', '4']);
    // One that a number was typed at.
    const number = shown(p, id)[1];
    const rect = { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 };
    sayTyped({ project: p, at: PROJECT, element: id, number, rect }, '7');
    expect(lines(p)).toEqual(['1', '7!', '8', '9']);
    press(menuOf(p, id, 1), part);
    expect(lines(p)).toEqual(['1', '1!', '2', '3']);
    // One of a kind that is not counted, which has the number that was typed in its text.
    const like = likeAt(nurse, 6, 9)!;
    const [by] = numberingsAt(p, PROJECT, id);
    makeNumbers(p, PROJECT, typedLike(p, PROJECT, like, by), by);
    expect(lines(p)).toEqual(['1', '1!', '2', '9!', '10']);
    press(menuOf(p, id, 3), part);
    expect(lines(p)).toEqual(['1', '1!', '2', '2!', '3']);
  });

  it('has a menu for each numbering where there are several', () => {
    const { p, ids } = projectOf([verse('a', 'b')]);
    p.addNumberings(PROJECT, [L, { id: 'S', name: 'Stanza', numbers: 'paragraphs' }]);
    const menu = menuOf(p, ids[0], 0, 1);
    expect(menu.map(label)).toEqual(['Verse', 'Stanza']);
    press(menu, 'Stanza', 'Shown');
    expect(
      p.numberSaid({ element: ids[0], steps: [{ block: 0 }], at: 0 }, { ...L, id: 'S' }),
    ).toEqual({
      shown: false,
    });
  });

  it('calls two that have no name as the list of them does', () => {
    const { p, ids } = projectOf([verse('a', 'b')]);
    p.addNumberings(PROJECT, [
      { id: 'L', numbers: 'lines' },
      { id: 'M', numbers: 'lines' },
    ]);
    expect(menuOf(p, ids[0], 0, 1).map(label)).toEqual(['Lines', 'Lines (2)']);
    const paragraphs = [{ element: ids[0], steps: [{ block: 0 }] }];
    const held = numberingItem({ project: p, at: PROJECT, paragraphs, kinds: ['line'] });
    expect(stands((held as { items: MenuItem[] }).items)).toEqual(['+Lines', '+Lines (2)', 'New…']);
  });

  it('takes a number at a place away where it is to be none', () => {
    const place = { kind: 'place' as const, numbering: 'P' };
    const { p, ids } = projectOf([paragraph([words('a'), place, words('b'), place])]);
    p.addNumberings(PROJECT, [{ id: 'P', numbers: 'places' }]);
    press(menuOf(p, ids[0], 0, 1), 'Remove');
    expect(shown(p, ids[0])).toEqual([]);
    p.undo();
    expect(shown(p, ids[0]).length).toBe(2);
  });

  it('of the name of an element has the settings alone', () => {
    const { p, ids } = projectOf([], [verse('a')]);
    p.setPrinted(ids, true);
    p.addNumberings(PROJECT, [{ ...L, kinds: { heading: true } }]);
    const [name] = shown(p, ids[0]);
    expect(name.spot.steps).toEqual(['name']);
    expect(stands(menuOf(p, ids[0], 0))).toEqual(['Settings…']);
  });
});

describe('Numbering, in the menu of some paragraphs', () => {
  const at = (element: string, ...blocks: number[]) =>
    blocks.map((block) => ({ element, steps: [{ block }] }));
  const itemsOf = (p: Project, paragraphs: ReturnType<typeof at>) =>
    (
      numberingItem({ project: p, at: PROJECT, paragraphs, kinds: ['line'] }) as {
        items: MenuItem[];
      }
    ).items;

  it('has those that reach them, ticked where they hold, and turns them on and off there alone', () => {
    const { p, ids } = projectOf([verse('a'), paragraph([words('b')]), verse('c')]);
    p.addNumberings(PROJECT, [
      { ...L, kinds: { text: false } },
      { id: 'C', name: 'Chosen', numbers: 'lines', chosen: true },
    ]);
    const [id] = ids;
    const held = () =>
      p.blocksOf(id).map((block) => (block.kind === 'paragraph' ? block.numberings : null));
    expect(stands(itemsOf(p, at(id, 0, 2)))).toEqual(['+Verse', '-Chosen', 'New…']);
    press(itemsOf(p, at(id, 0)), 'Verse');
    expect(held()).toEqual([{ L: false }, undefined, undefined]);
    // Where it holds for some and not for others, it is not ticked, and is turned on for the others.
    expect(stands(itemsOf(p, at(id, 0, 2)))[0]).toBe('-Verse');
    press(itemsOf(p, at(id, 0, 2)), 'Verse');
    expect(held()).toEqual([undefined, undefined, undefined]);
    press(itemsOf(p, at(id, 0, 1)), 'Verse');
    expect(held()).toEqual([{ L: false }, { L: false }, undefined]);
    press(itemsOf(p, at(id, 2)), 'Chosen');
    expect(held()[2]).toEqual({ C: true });
    p.undo();
    expect(held()).toEqual([{ L: false }, { L: false }, undefined]);
  });

  it('says where it holds, and leaves to its kinds what is counted there', () => {
    const { p, ids } = projectOf([
      paragraph([words('Nurse')], 'speaker'),
      verse('a'),
      paragraph([words('b')]),
    ]);
    const [id] = ids;
    p.addNumberings(PROJECT, [{ ...L, chosen: true, kinds: { text: false } }]);
    const held = () =>
      p.blocksOf(id).map((block) => (block.kind === 'paragraph' ? block.numberings : null));
    const on = { L: true };
    press(itemsOf(p, at(id, 0, 1)), 'Verse');
    expect([held(), lines(p)]).toEqual([[on, on, undefined], ['1']]);
    // Where only such are selected as it does not count, it is told whether it is on there.
    expect(stands(itemsOf(p, at(id, 0)))[0]).toBe('+Verse');
    press(itemsOf(p, at(id, 0)), 'Verse');
    expect(held()).toEqual([undefined, on, undefined]);
    expect(stands(itemsOf(p, at(id, 0)))[0]).toBe('-Verse');
    // Among others that it counts, they say nothing of that.
    expect(stands(itemsOf(p, at(id, 0, 1, 2)))[0]).toBe('+Verse');
    press(itemsOf(p, at(id, 2)), 'Verse');
    expect([held(), lines(p)]).toEqual([[undefined, on, on], ['1']]);
    // Ticked, that kind is counted where it is on.
    p.changeNumbering(PROJECT, 'L', { kinds: undefined });
    expect(lines(p)).toEqual(['1', '2']);
    press(itemsOf(p, at(id, 0, 1, 2)), 'Verse');
    expect([held(), lines(p)]).toEqual([[undefined, undefined, undefined], []]);
  });

  it('asks for a new one that counts the kinds that say themselves that they are, and what is in a table where that is marked', () => {
    const { p, ids } = projectOf([
      paragraph([words('Nurse')], 'speaker'),
      paragraph([words('Enter all.')], 'direction'),
      paragraph([words('a')]),
      { kind: 'table', id: 't', width: 0, rows: [[cellOf([paragraph([words('b')])])]] },
    ]);
    const chorus = p.createPassageKind({
      ...{ name: 'Chorus', family: 'paragraph', basedOn: 'speaker' },
    })!;
    const song = p.createPassageKind({ name: 'Song', family: 'paragraph', basedOn: 'line' })!;
    const asks = (paragraphs: { element: string; steps: Step[] }[], kinds: string[]) => {
      const item = numberingItem({ project: p, at: PROJECT, paragraphs, kinds });
      press((item as { items: MenuItem[] }).items, t('number-new-numbering'));
      return asked.anew.mock.lastCall![0] as { paragraphs: unknown; kinds: string[] };
    };
    const [id] = ids;
    const all = ['speaker', 'direction', 'text', chorus, song];
    // It is turned on for all that is marked, so that one that is ticked is counted.
    expect(asks(at(id, 0, 1, 2), all)).toMatchObject({
      ...{ paragraphs: at(id, 0, 1, 2), kinds: ['text', song] },
    });
    expect(asks(at(id, 0), ['speaker']).kinds).toEqual([]);
    const cell = { element: id, steps: [{ block: 3 }, { cell: [0, 0] }, { block: 0 }] as Step[] };
    expect(asks([cell], ['text']).kinds).toEqual(['text', TABLES]);
    // So it is counted where it stands.
    const draft = heldDraft(['text', TABLES], p.passageKinds);
    expect(draft).toMatchObject({ chosen: true, kinds: { [TABLES]: true, line: false } });
    p.addNumbering(PROJECT, draft, 'N');
    p.holdNumbering([cell], 'N', true);
    expect(lines(p)).toEqual(['1']);
  });

  it('has one that is turned off for the element in grey, and asks for a new one', () => {
    const { p, ids } = projectOf([verse('a')]);
    p.addNumberings(PROJECT, [L]);
    p.turnNumbering(ids[0], 'L', false);
    expect(stands(itemsOf(p, at(ids[0], 0)))).toEqual(['-Verse (grey)', 'New…']);
    press(itemsOf(p, at(ids[0], 0)), t('number-new-numbering'));
    expect(asked.anew).toHaveBeenCalledWith({
      project: p,
      at: PROJECT,
      element: ids[0],
      paragraphs: at(ids[0], 0),
      kinds: ['line'],
    });
    expect(
      numberingItem({ project: p, at: PROJECT, paragraphs: at(ids[0], 9), kinds: [] }),
    ).toBeNull();
  });

  it('has the list of the element whose text it is, where the window has its properties', () => {
    const { p, ids } = projectOf([verse('a')]);
    writeBody(p.fragment(PROJECT, 'body')!, [verse('b')]);
    p.addNumberings(PROJECT, [L]);
    expect(stands(itemsOf(p, at(ids[0], 0)))).toEqual(['+Verse', 'New…']);
    viewing.there = true;
    onTestFinished(() => {
      viewing.there = false;
      aboutDocumentUi.close();
    });
    expect(stands(itemsOf(p, at(ids[0], 0)))).toEqual(['+Verse', 'New…', 'This element…']);
    press(itemsOf(p, at(ids[0], 0)), 'This element…');
    expect(aboutDocumentUi.request).toEqual({ project: p, at: ids[0], section: 'numbering' });
    press(itemsOf(p, at(PROJECT, 0)), 'The whole document…');
    expect(aboutDocumentUi.request).toEqual({ project: p, at: PROJECT, section: 'numbering' });
  });
});

it('a mark that says something else of the line is kept when the number is as counted', () => {
  const { p, ids } = projectOf([
    verse([linemark({ margin: 'x', numbers: { L: { number: '7' } } }), words('a')]),
  ]);
  p.addNumberings(PROJECT, [L]);
  press(menuOf(p, ids[0], 0), 'As counted');
  expect(p.blocksOf(ids[0])[0]).toMatchObject({ content: [{ kind: 'linemark', margin: 'x' }, {}] });
});
