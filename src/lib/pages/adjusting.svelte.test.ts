import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  AdjustedAt,
  LookAsked,
  LookTold,
  MapLine,
  MapThing,
  PageMap,
  PagesMade,
  PagesRequest,
} from '$lib/api/pages';

// What is said is followed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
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

/**
 * The core, as far as the window knows it: a page with a paragraph of two
 * lines, whose letters and margins are as large as what is said makes them.
 */
const core = {
  made: [] as PagesRequest[],
  stamp: 0,
  element: 'a',
  within: [] as string[],
  spaces: -0.8 as number | undefined,
  /** Where the second line begins. */
  divided: 12,
  asleep: [] as string[],
  /** What stands on the page, where it is not the paragraph. */
  things: null as MapThing[] | null,
  /** Those who wait for the pages, while they are held back. */
  waits: null as (() => void)[] | null,
};
const steps = [{ block: 0 }];
/** What a length comes to that is said so, over what it is. */
const over = (length: number, said: unknown): number =>
  typeof said === 'number'
    ? said
    : said && typeof said === 'object'
      ? length + (said as { by: number }).by
      : length;
/** What a length comes to by all that is said of it. */
function comesTo(length: number, path: string, at: (a: AdjustedAt) => unknown): number {
  const request = core.made.at(-1)!;
  for (const changes of request.changes ?? []) length = over(length, changes[path]);
  for (const id of [...core.within].reverse()) length = over(length, request.within?.[id]?.[path]);
  for (const one of request.adjusted ?? [])
    if (!core.asleep.includes(one.id)) length = over(length, at(one));
  return length;
}
const line = (from: number, to: number, y: number): MapLine => ({
  x: 50,
  y,
  base: y + 10,
  width: 290,
  height: 12,
  room: 300,
  ...(core.spaces === undefined ? {} : { spaces: core.spaces }),
  words: [
    [50, 100, from, from + 5],
    [160, 180, from + 6, to],
  ],
});
const margins = { inner: 50, outer: 50, top: 50, foot: 50 };
const map = (): PageMap => ({
  number: 1,
  stamp: core.stamp,
  left: false,
  margins: {
    ...margins,
    inner: comesTo(50, 'pages/text/inner', (a) => (a.on === 'page' ? a.said.inner : undefined)),
  },
  paths: Object.fromEntries(
    ['inner', 'outer', 'top', 'foot', 'width', 'height'].map((s) => [s, `pages/text/${s}`]),
  ) as PageMap['paths'],
  within: core.within,
  from: { element: core.element, steps, at: 0 },
  boxes: [
    {
      name: 'text',
      carries: 'text',
      x: 50,
      y: 50,
      width: 300,
      height: 500,
      things: core.things ?? [
        {
          kind: 'text',
          place: { element: core.element, steps },
          style: 'text',
          x: 50,
          y: 50,
          width: 300,
          height: 30,
          lines: [line(0, core.divided - 1, 50), line(core.divided, 26, 64)],
        },
      ],
    },
  ],
});
vi.mock('$lib/api/pages', () => ({
  LACKING: 'lacking',
  pagesMake: async (request: PagesRequest): Promise<PagesMade> => {
    if (core.waits) await new Promise<void>((done) => core.waits!.push(done));
    core.made.push(structuredClone(request));
    return {
      pages: [{ stamp: ++core.stamp, width: 400, height: 600, label: '1' }],
      single: false,
      trouble: [],
      asleep: core.asleep,
    };
  },
  pagesDrawn: async () => [],
  pagesMaps: async () => [map()],
  pagesFind: async () => null,
  pagesLook: async (_: string, asked: LookAsked): Promise<LookTold> => {
    const of = (setting: string, usual: number) =>
      comesTo(usual, `styles/text/${setting}`, (a) =>
        a.on === 'paragraph' ? a.said[setting] : undefined,
      );
    return {
      look: {
        font: 'Alpha',
        size: of('size', 10),
        lineSpacing: of('lineSpacing', 14),
        align: 'justified',
      },
      path: `styles/${asked.style}`,
      ...(asked.to ? { words: `${asked.at} to ${asked.to}` } : {}),
    };
  },
  pagesAll: async () => ({ look: { colours: { text: '#000000' } } }),
  pagesStop: async () => {},
}));
vi.mock('$lib/document/documents.svelte', async (original) => ({
  ...(await original<object>()),
  documents: {
    choice: () => ({ style: 'harvard', template: 'plain' }),
    choiceRead: async () => ({ style: 'harvard', template: 'plain' }),
  },
  styleAsked: (_: unknown, style: string) => ({ style }),
}));

const { flushSync } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { writeBody } = await import('$lib/project/model/blocks');
const { tableAt } = await import('./fixtures');
const { Adjusting } = await import('./adjusting.svelte');
const { Pages } = await import('./pages.svelte');
const { Taking } = await import('./taking.svelte');
const { PT_PER } = await import('./adjusting');
type Way = import('./ways').Way;

let close = () => {};

async function setUp() {
  const project = new Project(null);
  project.begin('The sea');
  const part = project.addChild(PROJECT, { title: 'Part One', body: '' })!;
  const tides = project.addChild(part, { title: 'The tides', body: 'Twice a day the sea rises.' })!;
  Object.assign(core, { element: tides, within: [tides, part] });
  project.checkpoint();
  const pages = new Pages('left', project, PROJECT);
  const taking = new Taking(pages, project);
  const adjusting = new Adjusting(taking, pages, project, PROJECT);
  close = $effect.root(() => {
    pages.follow();
    taking.follow();
  });
  const settled = async () => {
    for (let i = 0; i < 4; i++) {
      flushSync();
      await vi.advanceTimersByTimeAsync(0);
    }
    flushSync();
  };
  await settled();
  const thing = { kind: 'text' as const, place: { element: tides, steps }, style: 'text' };
  const paragraph: Way = { page: 1, box: { name: 'text', nth: 0 }, thing };
  const take = async (way: Partial<Way>) => {
    taking.take({ page: 1, ...way });
    await settled();
  };
  const to = (name: string) => adjusting.choose(adjusting.places.find((x) => x.name === name)!);
  return {
    project,
    part,
    tides,
    pages,
    taking,
    adjusting,
    settled,
    take,
    paragraph,
    to,
    second: { ...paragraph, line: { from: core.divided, to: 26, nth: 0 } } as Way,
    /** What is said of the pages, by whom, each as the project holds it. */
    all: () => ({
      ...(Object.keys(project.designSaid(PROJECT)).length
        ? { everywhere: project.designSaid(PROJECT) }
        : {}),
      ...(Object.keys(project.designSaid(part)).length ? { part: project.designSaid(part) } : {}),
      ...(Object.keys(project.designSaid(tides)).length
        ? { tides: project.designSaid(tides) }
        : {}),
      ...(project.adjustmentsOf(tides).length
        ? { here: project.adjustmentsOf(tides).map(({ id: _, element: __, ...a }) => a) }
        : {}),
    }),
  };
}
const at = (so: number) => ({ steps, at: so });
const text = (setting: string, value: unknown) => ({ [`styles/text/${setting}`]: value });

beforeEach(() => {
  vi.useFakeTimers();
  Object.assign(core, {
    made: [],
    stamp: 0,
    spaces: -0.8,
    divided: 12,
    asleep: [],
    waits: null,
    things: null,
  });
});
afterEach(() => {
  close();
  vi.useRealTimers();
});

describe('asking, fixing and letting go', () => {
  it('more is so much more than it would be, seen on the pages at once, and undone step by step', async () => {
    const { project, adjusting, taking, take, paragraph, settled, all } = await setUp();
    await take(paragraph);
    expect([adjusting.dial?.id, adjusting.dial?.value]).toEqual(['size', 10]);
    expect([adjusting.place?.name, adjusting.said, adjusting.fixed]).toEqual([
      'Everywhere like this',
      false,
      false,
    ]);
    adjusting.ask(1);
    await settled();
    adjusting.ask(1);
    await settled();
    expect(all()).toEqual({ everywhere: text('size', { by: 1 }) });
    expect(core.made).toHaveLength(3);
    expect(adjusting.dial?.value).toBe(11);
    expect([adjusting.said, adjusting.fixed]).toEqual([true, false]);
    expect(taking.taken).toMatchObject(paragraph);
    project.undo();
    await settled();
    expect([all(), adjusting.dial?.value]).toEqual([
      { everywhere: text('size', { by: 0.5 }) },
      10.5,
    ]);
    project.redo();
    await settled();
    expect(adjusting.dial?.value).toBe(11);
    project.undo();
    project.undo();
    await settled();
    expect([all(), adjusting.said, adjusting.dial?.value]).toEqual([{}, false, 10]);
  });

  it('pressed again before the pages are there it goes on from what it will be', async () => {
    const { adjusting, take, paragraph, settled, all } = await setUp();
    await take(paragraph);
    core.waits = [];
    for (const value of [10.5, 11, 11.5]) {
      adjusting.ask(1);
      flushSync();
      expect(adjusting.dial?.value).toBe(value);
    }
    const waits = core.waits;
    await settled();
    core.waits = null;
    waits.forEach((done) => done());
    expect(adjusting.dial?.value).toBe(11.5);
    await settled();
    expect(adjusting.dial?.value).toBe(11.5);
    expect(all()).toEqual({ everywhere: text('size', { by: 1.5 }) });
  });

  it('what is typed is fixed, and is another number where more is asked of it', async () => {
    const { adjusting, take, paragraph, settled, all } = await setUp();
    await take(paragraph);
    expect(adjusting.fix(12)).toBe(true);
    await settled();
    expect([adjusting.fixed, adjusting.dial?.value]).toEqual([true, 12]);
    adjusting.ask(-1);
    await settled();
    expect(all()).toEqual({ everywhere: text('size', 11.5) });
    // No letters are smaller than one point, and nothing is as small as nought.
    expect([adjusting.fix(0.5), adjusting.fix(0), adjusting.fix(-3)]).toEqual([
      false,
      false,
      false,
    ]);
    expect(all()).toEqual({ everywhere: text('size', 11.5) });
  });

  it('the pin fixes it as it is, and lets go of it', async () => {
    const { adjusting, take, paragraph, settled, all } = await setUp();
    await take(paragraph);
    adjusting.pin();
    await settled();
    expect([all(), adjusting.fixed]).toEqual([{ everywhere: text('size', 10) }, true]);
    adjusting.pin();
    await settled();
    expect([all(), adjusting.fixed, adjusting.said]).toEqual([{}, false, false]);
  });

  it('a margin of one page goes with its first letter, beside what else is said of the page', async () => {
    const { adjusting, take, to, settled, all } = await setUp();
    await take({ margin: 'inner' });
    to('Only this page');
    adjusting.ask(1);
    await settled();
    expect(adjusting.dial?.value).toBeCloseTo(50 + PT_PER.mm);
    await take({});
    expect([adjusting.dial?.id, adjusting.place?.name]).toEqual(['width', 'All pages']);
    to('Only this page');
    adjusting.fix(420);
    await settled();
    const by = Math.round(PT_PER.mm * 1e4) / 1e4;
    expect(all()).toEqual({
      here: [{ on: 'page', from: at(0), said: { inner: { by }, width: 420 } }],
    });
    // It is said here, and so this is where it is shown next.
    await take({ margin: 'inner' });
    expect([adjusting.place?.name, adjusting.said]).toEqual(['Only this page', true]);
    adjusting.letGo();
    await settled();
    expect(all().here).toEqual([{ on: 'page', from: at(0), said: { width: 420 } }]);
  });
});

describe('a table', () => {
  it('has its width and those of its columns in one adjustment, whichever of its cells was taken', async () => {
    const { project, tides, adjusting, taking, take, to, settled, all } = await setUp();
    const para = (text: string) => ({
      kind: 'paragraph' as const,
      name: 'text',
      indent: 0,
      content: [{ kind: 'text' as const, text, marks: {} }],
    });
    const cell = (text: string) => ({
      content: [para(text)],
      colspan: 1,
      rowspan: 1,
      header: false,
    });
    const rows = [0, 1, 2].map(() => [cell('three'), cell('cells'), cell('here')]);
    const table = { kind: 'table' as const, id: 't', caption: [], rows, width: 0 };
    project.transact(() =>
      writeBody(project.fragment(tides, 'body')!, [para('One'), para('Two'), table]),
    );
    const [whole, ...texts] = tableAt(50).map((one) => ({
      ...one,
      place: { ...one.place, element: tides },
    }));
    core.things = [whole, ...texts];
    await settled();
    await vi.advanceTimersByTimeAsync(3000);
    await settled();
    const { kind, place, style } = whole;
    const of = { box: { name: 'text', nth: 0 }, table: { kind, place, style } };
    await take({ ...of, cell: [1, 1] });
    expect([adjusting.dial?.name, adjusting.place?.name]).toEqual(['Column width', 'Only here']);
    adjusting.ask(1);
    await settled();
    expect(taking.taken?.cell).toEqual([1, 1]);
    await take({ ...of, cell: [2, 1] });
    expect(adjusting.said).toBe(false);
    adjusting.fix(80);
    await take(of);
    expect([adjusting.dial?.name, adjusting.dial?.value]).toEqual(['Width', 300]);
    adjusting.ask(-1);
    const from = { steps: place.steps, at: 0 };
    const by = Math.round(PT_PER.mm * 1e4) / 1e4;
    const width = { by: -Math.round(5 * PT_PER.mm * 1e4) / 1e4 };
    const columns = { 'column-2:width': { by }, 'column-3:width': 80 };
    expect(all()).toEqual({ here: [{ on: 'table', from, said: { ...columns, width } }] });
    // For all tables it is a change of the design, and the columns stay what they are here.
    to('All tables');
    expect(all()).toEqual({
      everywhere: { 'styles/table/width': width },
      here: [{ on: 'table', from, said: columns }],
    });
    await settled();
    await take({ ...of, cell: [0, 1] });
    expect(adjusting.said).toBe(true);
  });
});

describe('the label of a table', () => {
  it('is said of it alone in its text, and of all tables in the design, where one by itself can still have another', async () => {
    const { project, tides, adjusting, take, to, settled, all } = await setUp();
    const para = (text: string) => ({
      kind: 'paragraph' as const,
      name: 'text',
      indent: 0,
      content: [{ kind: 'text' as const, text, marks: {} }],
    });
    const rows = [[{ content: [para('a')], colspan: 1, rowspan: 1, header: false }]];
    const table = { kind: 'table' as const, id: 't', caption: [], rows, width: 0 };
    project.transact(() =>
      writeBody(project.fragment(tides, 'body')!, [para('One'), para('Two'), table]),
    );
    const [whole] = tableAt(50).map((one) => ({ ...one, place: { ...one.place, element: tides } }));
    core.things = [whole];
    await settled();
    await vi.advanceTimersByTimeAsync(3000);
    await settled();
    const { kind, place, style } = whole;
    await take({ box: { name: 'text', nth: 0 }, table: { kind, place, style } });
    const label = () => adjusting.dials.find((dial) => dial.id === 'label')!;
    expect(label().value).toBe('');
    expect(label().choices?.map((one) => one.label)).toEqual(['No label', 'Figure', 'Table']);
    expect(adjusting.places.map((one) => one.name)).toEqual([
      'Only here',
      'In “The tides”',
      'In “Part One”',
      'All tables',
    ]);
    adjusting.chooseDial('label');
    // Of it alone, it is said in the text, and is no adjustment.
    adjusting.fix('table');
    expect(project.labelSaid(tides, place.steps)).toBe('table');
    expect(all()).toEqual({});
    // Said of all tables, it is a change of the design, and the table says nothing of its own.
    to('All tables');
    expect(project.labelSaid(tides, place.steps)).toBeNull();
    expect(all()).toEqual({ everywhere: { 'labels/table': 'table' } });
    // Taken again once the pages are made anew, it has the label of all tables.
    await settled();
    const of = { box: { name: 'text', nth: 0 }, table: { kind, place, style } };
    await take(of);
    expect(label().value).toBe('table');
    // One by itself can still have none.
    adjusting.chooseDial('label');
    to('Only here');
    adjusting.fix('');
    expect(project.labelSaid(tides, place.steps)).toBe('');
    expect(all()).toEqual({ everywhere: { 'labels/table': 'table' } });
    // And it is undone as anything else is.
    project.undo();
    expect(project.labelSaid(tides, place.steps)).toBeNull();
  });
});

describe('some words', () => {
  it('of a word that was divided since, both halves keep what is said of it', async () => {
    const { project, tides, adjusting, take, second, all } = await setUp();
    project.adjust(tides, { on: 'words', from: at(12), to: at(20), said: { size: 12 } });
    project.checkpoint();
    await take({ ...second, word: { from: 12, to: 17, nth: 0 } });
    expect([adjusting.place?.name, adjusting.fixed]).toEqual(['Only here', true]);
    adjusting.fix(13);
    expect(all().here).toEqual([{ on: 'words', from: at(12), to: at(20), said: { size: 13 } }]);
  });

  it('what is asked of a word holds wherever that comes to stand', async () => {
    const { adjusting, take, second, all } = await setUp();
    await take({ ...second, word: { from: 12, to: 17, nth: 0 } });
    adjusting.ask(1);
    expect(all().here).toEqual([
      { on: 'words', from: at(12), to: at(17), said: { size: { by: 0.5 } } },
    ]);
  });
});

describe('a line', () => {
  it('asked looser is a wish in its surroundings, asked again in the place of the one before', async () => {
    const { adjusting, take, second, settled, all } = await setUp();
    await take(second);
    expect(adjusting.place?.name).toBe('Only here');
    adjusting.ask(1);
    const asked = { words: '12 to 26', width: 300, font: 'Alpha', size: 10 };
    expect(all()).toEqual({
      here: [{ on: 'line', from: at(12), to: at(26), said: { spaces: { over: -0.8 } }, asked }],
    });
    // The paragraph is divided otherwise for it, and the line is the same all the same.
    Object.assign(core, { divided: 10, spaces: 0.1 });
    await settled();
    expect([adjusting.dial?.value, adjusting.said, adjusting.fixed]).toEqual([0.1, true, false]);
    adjusting.ask(1);
    await settled();
    expect(all().here).toEqual([
      {
        on: 'line',
        from: at(10),
        to: at(26),
        said: { spaces: { over: 0.1 } },
        asked: { ...asked, words: '10 to 26' },
      },
    ]);
    adjusting.pin();
    await settled();
    expect(all().here).toEqual([{ on: 'line', from: at(10), to: at(26), said: { whole: true } }]);
    expect(adjusting.fixed).toBe(true);
    adjusting.letGo();
    await settled();
    expect(all()).toEqual({});
  });

  it('a wish that sleeps is none of the line, and another can be made beside it', async () => {
    const { project, tides, adjusting, take, second, settled } = await setUp();
    await take(second);
    adjusting.ask(1);
    core.asleep = [project.adjustmentsOf(tides)[0].id];
    await settled();
    expect(adjusting.said).toBe(false);
    adjusting.ask(1);
    await settled();
    expect(project.adjustmentsOf(tides)).toHaveLength(2);
    expect(adjusting.said).toBe(true);
  });

  it('in an element has the spaces of its text, and no pin; what was asked goes along and back', async () => {
    const { project, adjusting, take, second, to, settled, all } = await setUp();
    await take(second);
    adjusting.ask(1);
    const wish = all();
    await settled();
    to('In “The tides”');
    const by = { by: 0.05 };
    const spaces = { ...text('spaceMin', by), ...text('spaceBest', by), ...text('spaceMax', by) };
    expect(all()).toEqual({ tides: spaces });
    expect([adjusting.canFix, adjusting.said]).toEqual([false, true]);
    await settled();
    core.spaces = 0.3;
    adjusting.ask(1);
    await settled();
    // Here again it is asked of the line as it was before anything was said.
    to('Only here');
    expect(all()).toEqual(wish);
    project.undo();
    expect(all().tides).toMatchObject(text('spaceMax', { by: 0.1 }));
  });
});

describe('where it holds', () => {
  it('what was said since it was taken goes along, as one step of undo, and what was said before stays', async () => {
    const { project, adjusting, take, paragraph, to, settled, all } = await setUp();
    await take(paragraph);
    adjusting.ask(1);
    await settled();
    // Taken anew: that was said earlier.
    await take(paragraph);
    adjusting.ask(1);
    adjusting.chooseDial('spacing');
    adjusting.fix(15);
    await settled();
    expect(all()).toEqual({
      everywhere: { ...text('size', { by: 1 }), ...text('lineSpacing', 15) },
    });
    to('In “Part One”');
    await settled();
    expect(all()).toEqual({
      everywhere: text('size', { by: 0.5 }),
      part: { ...text('size', { by: 0.5 }), ...text('lineSpacing', 15) },
    });
    expect([adjusting.place?.name, adjusting.dial?.id]).toEqual(['In “Part One”', 'spacing']);
    to('Only here');
    await settled();
    const here = { on: 'paragraph', from: at(0), to: at(26) };
    expect(all()).toEqual({
      everywhere: text('size', { by: 0.5 }),
      here: [{ ...here, said: { size: { by: 0.5 }, lineSpacing: 15 } }],
    });
    project.undo();
    expect(all().part).toBeDefined();
    project.undo();
    expect(all().everywhere).toEqual({ ...text('size', { by: 1 }), ...text('lineSpacing', 15) });
    expect(all().part).toBeUndefined();
  });

  it('after something was undone the place is shown where something is said', async () => {
    const { project, adjusting, take, paragraph, to, settled } = await setUp();
    await take(paragraph);
    adjusting.ask(1);
    to('Only here');
    await settled();
    expect(adjusting.place?.name).toBe('Only here');
    project.undo();
    await settled();
    expect([adjusting.place?.name, adjusting.said]).toEqual(['Everywhere like this', true]);
    // A place that is chosen with nothing said there yet is kept, and so is one that was let go.
    to('In “Part One”');
    expect(adjusting.place?.name).toBe('In “Part One”');
    adjusting.ask(1);
    adjusting.letGo();
    await settled();
    expect([adjusting.place?.name, adjusting.said]).toEqual(['In “Part One”', false]);
  });

  it('nothing goes along of what was undone, let go of, or said by another', async () => {
    const { project, adjusting, take, paragraph, to, settled, all } = await setUp();
    await take(paragraph);
    adjusting.ask(1);
    await settled();
    project.undo();
    to('In “The tides”');
    expect(all()).toEqual({});
    adjusting.ask(1);
    project.sayDesign(project.pathTo(core.element).at(-1)!, text('size', 20));
    to('Everywhere like this');
    expect(all()).toEqual({ tides: text('size', 20) });
    to('In “The tides”');
    adjusting.letGo();
    to('In “Part One”');
    await settled();
    expect(all()).toEqual({});
  });

  it('is shown first where something is said, and stays where it was said while that is taken', async () => {
    const { project, part, adjusting, take, paragraph, settled } = await setUp();
    project.sayDesign(part, text('lineSpacing', 16));
    await settled();
    await take(paragraph);
    expect(adjusting.place?.name).toBe('In “Part One”');
    adjusting.chooseDial('spacing');
    adjusting.letGo();
    await settled();
    expect([adjusting.place?.name, adjusting.dial?.id]).toEqual(['In “Part One”', 'spacing']);
    await take(paragraph);
    expect([adjusting.place?.name, adjusting.dial?.id]).toEqual(['Everywhere like this', 'size']);
  });

  it('a font is chosen, goes along, and is let go of', async () => {
    const { adjusting, take, paragraph, to, settled, all } = await setUp();
    await take(paragraph);
    adjusting.chooseDial('font');
    adjusting.fix('Beta');
    to('In “The tides”');
    await settled();
    expect(all()).toEqual({ tides: text('font', 'Beta') });
    expect([adjusting.said, adjusting.fixed, adjusting.canFix]).toEqual([true, false, false]);
    adjusting.letGo();
    expect(all()).toEqual({});
  });
});

describe('everything about what is taken', () => {
  const dial = (adjusting: InstanceType<typeof Adjusting>, id: string) =>
    adjusting.groups.flatMap((group) => group.dials).find((one) => one.id === id)!;

  it('is said at the place that is shown, and goes along with what the bar said to another', async () => {
    const { adjusting, take, paragraph, to, settled, all } = await setUp();
    await take(paragraph);
    to('Only here');
    adjusting.fix('start', dial(adjusting, 'align'));
    await settled();
    adjusting.ask(1);
    await settled();
    expect(all().here).toMatchObject([{ said: { align: 'start', size: { by: 0.5 } } }]);
    expect(adjusting.stands(dial(adjusting, 'align'))).toMatchObject({
      said: true,
      canFix: false,
    });
    to('In “The tides”');
    await settled();
    expect(all()).toEqual({
      tides: { ...text('align', 'start'), ...text('size', { by: 0.5 }) },
    });
    // The place stays, whatever else is said.
    adjusting.letGo(dial(adjusting, 'align'));
    await settled();
    expect([all(), adjusting.place?.name]).toEqual([
      { tides: text('size', { by: 0.5 }) },
      'In “The tides”',
    ]);
  });

  it('a dial of the bar is the same one there', async () => {
    const { adjusting, take, paragraph, settled } = await setUp();
    await take(paragraph);
    expect(adjusting.fix(12, dial(adjusting, 'size'))).toBe(true);
    await settled();
    expect([adjusting.dial?.value, adjusting.fixed]).toEqual([12, true]);
    adjusting.pin(dial(adjusting, 'size'));
    await settled();
    expect(adjusting.said).toBe(false);
    // What cannot be so is refused.
    expect(adjusting.fix(null, dial(adjusting, 'size'))).toBe(false);
  });

  it('is of the document where nothing is taken, whose colours are said by their names', async () => {
    const { project, adjusting, taking, settled } = await setUp();
    expect(adjusting.groups).toEqual([]);
    adjusting.whole = true;
    await taking.whole(true);
    await settled();
    expect(adjusting.now?.way.over).toBe('document');
    expect(adjusting.places.map((place) => place.name)).toEqual(['The whole document']);
    adjusting.sayNamed('colours', 'accent', '#aa0000');
    adjusting.sayNamed('colours', 'text', '#222222');
    expect(project.designSaid(PROJECT)).toEqual({
      'colours/accent': '#aa0000',
      'colours/text': '#222222',
    });
    expect(adjusting.namedBy('colours')).toEqual({ own: ['accent'], changed: ['text'] });
    project.undo();
    adjusting.sayNamed('colours', 'accent', null);
    expect(project.designSaid(PROJECT)).toEqual({});
  });
});
