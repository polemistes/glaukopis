import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import type { Numbering, NumberSaid } from '$lib/api/numberings';
import type { Step } from '$lib/api/pages';
import type { Block, ParagraphBlock, TableCell } from '$lib/api/text';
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

  it('has the count begin again at each start ticked, and go on from the stretch before where that is unticked', () => {
    const { p, ids } = projectOf([
      verse('a', 'b'),
      { ...paragraph([words('Of the sea.')]), numberings: { L: { from: false } } },
      { ...verse('c', 'd'), numberings: { L: { from: true } } },
    ]);
    p.addNumberings(PROJECT, [{ ...L, again: 'start' }]);
    const again = 'Begin again here';
    const pressed = (nth: number) => {
      press(menuOf(p, ids[0], nth), again);
      return lines(p);
    };
    expect(lines(p)).toEqual(['1', '2', '1', '2']);
    const ticked = [1, 2, 3].map((nth) => stands(menuOf(p, ids[0], nth))[4]);
    expect(ticked).toEqual([`-${again}`, `+${again}`, `-${again}`]);
    expect(pressed(2)).toEqual(['1', '2', '3!', '4']);
    expect(pressed(2)).toEqual(['1', '2', '1', '2']);
    // At any other line it can be ticked as well.
    expect(pressed(3)).toEqual(['1', '2', '1', '1!']);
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
    const started = { ...paragraph([words('d')], 'quote'), numberings: { S: { from: true } } };
    const quoted = [started, paragraph([words('e')], 'quote')];
    const table: Block = { kind: 'table', id: 't', width: 0, rows: [[cellOf([verse('f')])]] };
    const { p, ids } = projectOf([nurse, verse('a', 'b'), ...quoted, table]);
    const kinds = { speaker: false, quote: false };
    p.addNumberings(PROJECT, [
      { ...L, kinds },
      { id: 'S', name: 'Stanza', numbers: 'passages', kinds },
      { id: 'C', name: 'Chosen', numbers: 'lines', chosen: true, kinds: { speaker: false } },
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
    // The one that is started nowhere is not on there, and the speaker is of the stretch that is counted.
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
    // A stretch of such a kind alone is numbered at its first line.
    expect(menuAt(quote).map(label)).toEqual(['Verse', 'Stanza']);
    expect(stands(menuAt(second)).slice(0, 2)).toEqual(['-Part of the one before', '-Numbered']);
    press(menuAt(quote), 'Stanza', 'Numbered');
    expect(shown(p, id).filter(({ n }) => n === 1)).toMatchObject([
      ...[{ label: '1' }, { label: '2', spot: { steps: quote } }],
    ]);
    // And what stands in a table where that is not ticked, which is of the same stretch.
    const cell: Step[] = [{ block: 4 }, { cell: [0, 0] }, { block: 0 }];
    press(menuAt(cell), 'Numbered');
    expect(p.numberSaid({ element: id, steps: cell, at: 0 }, L)).toEqual({ counted: true });
    p.turnNumberingAt(id, 'C', [{ steps: first, from: true }]);
    expect(menuAt(first).map(label)).toEqual(['Verse', 'Chosen']);
  });

  it('counts a line that is numbered by hand alone together with the one before it', () => {
    const nurse = [words('Nurse (9)')];
    const { p, ids } = projectOf([verse('a', '', 'c'), paragraph(nurse, 'speaker'), verse('d')]);
    p.addNumberings(PROJECT, [{ ...L, kinds: { speaker: false } }]);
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
    const paragraphs = [[{ block: 0 }]];
    const item = numberingItem({
      ...{ project: p, at: PROJECT, element: ids[0], paragraphs, alone: true },
    });
    expect(stands((item as { items: MenuItem[] }).items)).toEqual(['+Lines', '+Lines (2)', 'New…']);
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
  const C: Numbering = { id: 'C', name: 'Chosen', numbers: 'lines', chosen: true };
  const ways = (...blocks: number[]): Step[][] => blocks.map((block) => [{ block }]);
  const itemsOf = (p: Project, element: string, paragraphs: Step[][], alone = false) => {
    const item = numberingItem({ project: p, at: PROJECT, element, paragraphs, alone });
    return (item as { items: MenuItem[] }).items;
  };
  /** What each paragraph of a text says of where the numberings are started and stopped. */
  const turned = (p: Project, id: string) =>
    p.blocksOf(id).map((block) => (block as ParagraphBlock).numberings);
  const [START, STOP] = [{ C: { from: true } }, { C: { from: false } }];

  it('has those that reach them, ticked where they are on for all of them, and turns them on and off for exactly those', () => {
    const { p, ids } = projectOf([verse('a'), verse('b'), verse('c'), verse('d')]);
    const [id] = ids;
    p.addNumberings(PROJECT, [L, C]);
    expect(stands(itemsOf(p, id, ways(0, 2)))).toEqual(['+Verse', '-Chosen', 'New…']);
    press(itemsOf(p, id, ways(1, 2)), 'Chosen');
    expect(turned(p, id)).toEqual([undefined, START, undefined, STOP]);
    expect(stands(itemsOf(p, id, ways(1, 2)))[1]).toBe('+Chosen');
    // Where it is on for some and not for others, it is not ticked, and is turned on for all of them.
    expect(stands(itemsOf(p, id, ways(2, 3)))[1]).toBe('-Chosen');
    press(itemsOf(p, id, ways(1)), 'Chosen');
    expect(turned(p, id)).toEqual([undefined, undefined, START, STOP]);
    // Each is one step.
    p.undo();
    expect(turned(p, id)).toEqual([undefined, START, undefined, STOP]);
    p.undo();
    expect(turned(p, id)).toEqual([undefined, undefined, undefined, undefined]);
  });

  it('turns one on for the last of a text alone, so that it is on in none that follows', () => {
    const { p, ids } = projectOf([verse('a'), verse('b')], [verse('c')]);
    p.addNumberings(PROJECT, [C]);
    press(itemsOf(p, ids[0], ways(1)), 'Chosen');
    expect(turned(p, ids[0])).toEqual([undefined, { C: { from: true, after: false } }]);
    expect(lines(p)).toEqual(['1']);
    expect(stands(itemsOf(p, ids[1], ways(0)))[0]).toBe('-Chosen');
  });

  it('turns one on, and off, from the paragraph on that the cursor is in, also in the texts that follow', () => {
    const { p, ids } = projectOf([verse('a'), verse('b')], [verse('c'), verse('d')]);
    p.addNumberings(PROJECT, [C]);
    press(itemsOf(p, ids[0], ways(1), true), 'Chosen');
    expect([turned(p, ids[0]), lines(p)]).toEqual([
      [undefined, START],
      ['1', '2', '3'],
    ]);
    expect(stands(itemsOf(p, ids[1], ways(1), true))[0]).toBe('+Chosen');
    press(itemsOf(p, ids[1], ways(1), true), 'Chosen');
    expect([turned(p, ids[1]), lines(p)]).toEqual([
      [undefined, STOP],
      ['1', '2'],
    ]);
    p.undo();
    expect(lines(p)).toEqual(['1', '2', '3']);
  });

  it('is ticked by those of them that it counts, and by the others where it counts none', () => {
    const nurse = paragraph([words('Nurse')], 'speaker');
    const { p, ids } = projectOf([nurse, verse('a'), paragraph([words('b')])]);
    const [id] = ids;
    p.addNumberings(PROJECT, [{ ...C, kinds: { speaker: false } }]);
    press(itemsOf(p, id, ways(0, 1)), 'Chosen');
    press(itemsOf(p, id, ways(0)), 'Chosen');
    expect(turned(p, id)).toEqual([undefined, START, STOP]);
    const ticked = [ways(0), ways(0, 1), ways(0, 1, 2)].map(
      (some) => stands(itemsOf(p, id, some))[0],
    );
    expect(ticked).toEqual(['-Chosen', '+Chosen', '-Chosen']);
  });

  it('asks for a new one that is to be started for them, or from the one that the cursor is in', () => {
    const table: Block = {
      ...{ kind: 'table', id: 't', width: 0, rows: [[cellOf([paragraph([words('b')])])]] },
    };
    const { p, ids } = projectOf([verse('a'), verse('b'), table]);
    const [id] = ids;
    const [some, cell]: Step[][][] = [ways(0, 1), [[{ block: 2 }, { cell: [0, 0] }, { block: 0 }]]];
    press(itemsOf(p, id, some), t('number-new-numbering'));
    expect(asked.anew).toHaveBeenLastCalledWith({
      ...{ project: p, at: PROJECT, element: id },
      ...{ started: { paragraphs: some, alone: false }, inTable: false },
    });
    press(itemsOf(p, id, cell, true), t('number-new-numbering'));
    expect(asked.anew.mock.lastCall![0]).toMatchObject({
      ...{ started: { paragraphs: cell, alone: true }, inTable: true },
    });
  });

  it('has one that is turned off for the element in grey, and is not there where there is no paragraph', () => {
    const { p, ids } = projectOf([verse('a')]);
    p.addNumberings(PROJECT, [L]);
    p.turnNumbering(ids[0], 'L', false);
    expect(stands(itemsOf(p, ids[0], ways(0)))).toEqual(['-Verse (grey)', 'New…']);
    const none = { project: p, at: PROJECT, element: ids[0], paragraphs: ways(9), alone: true };
    expect(numberingItem(none)).toBeNull();
  });

  it('has the list of the element whose text it is, where the window has its properties', () => {
    const { p, ids } = projectOf([verse('a')]);
    writeBody(p.fragment(PROJECT, 'body')!, [verse('b')]);
    p.addNumberings(PROJECT, [L]);
    const items = (element: string) => itemsOf(p, element, ways(0), true);
    expect(stands(items(ids[0]))).toEqual(['+Verse', 'New…']);
    viewing.there = true;
    onTestFinished(() => {
      viewing.there = false;
      aboutDocumentUi.close();
    });
    expect(stands(items(ids[0]))).toEqual(['+Verse', 'New…', 'This element…']);
    press(items(ids[0]), 'This element…');
    expect(aboutDocumentUi.request).toEqual({ project: p, at: ids[0], section: 'numbering' });
    press(items(PROJECT), 'The whole document…');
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
