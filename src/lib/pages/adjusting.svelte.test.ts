import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  AdjustedAt,
  AllAsked,
  LookAsked,
  LookTold,
  MapBox,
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
  /** By which paths the design says more of a text than its style does, as where its element begins. */
  paths: {} as Record<string, string>,
  /** The boxes with such a text in them, with what each says of all text in it. */
  boxes: undefined as Record<string, string[]> | undefined,
  /** The boxes that lie on it besides that of the text; and which of them have no room, by what they contain. */
  more: [] as MapBox[],
  /** What is said of how large some of them are and where they stand, by their names; of any other the same is told of each. */
  sides: {} as Record<string, Record<string, unknown>>,
  /** The design that the page is told to be of; where it is not told, no other is of its design yet. */
  laid: undefined as { design: string } | undefined,
  /** Where the page is folded: it has a panel more than that. */
  folds: undefined as number[] | undefined,
  full: () => [] as string[],
  /** Where a place in the text is found on the pages. */
  found: null as { page: number } | null,
  /** Those who wait for the pages, while they are held back. */
  waits: null as (() => void)[] | null,
};
const OF_SIDES = {
  ...{ inner: null, outer: null, top: null, foot: null, width: null, height: null },
  ...{ borderWidthTop: null, borderTop: null },
};
const steps = [{ block: 0 }];
/** Past the last letter of any text: all the words of a paragraph are asked for. */
const LAST = 2 ** 32 - 1;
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
    ...core.more,
  ],
});
vi.mock('$lib/api/pages', () => ({
  LACKING: 'lacking',
  pagesMake: async (request: PagesRequest): Promise<PagesMade> => {
    if (core.waits) await new Promise<void>((done) => core.waits!.push(done));
    core.made.push(structuredClone(request));
    return {
      pages: [
        {
          ...{ stamp: ++core.stamp, width: 400, height: 600, label: '1', laid: core.laid },
          ...(core.folds ? { folds: core.folds } : {}),
        },
      ],
      single: false,
      trouble: core.full().map((box) => ({ kind: 'over', page: 1, box, lines: 9 })),
      asleep: core.asleep,
    };
  },
  pagesDrawn: async () => [],
  pagesMaps: async () => [map()],
  pagesFind: async () => core.found,
  pagesLay: async (...[, , what]: [string, number, { do: string; id: string; element: string }]) =>
    what.do === 'apart'
      ? { say: { [`uses/#${what.element}/page`]: `design-${what.id}` }, page: 1 }
      : null,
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
        moreLines: of('moreLines', 0),
        // Of a table and of a cell that nobody has said how wide it is.
        ...(asked.kind === 'table' ? { width: null, columnWidth: null } : {}),
        ...(core.paths['uses/begins'] ? { 'uses/begins': 'text' } : {}),
        ...(core.paths['parts/together'] ? { 'parts/together': 'over' } : {}),
        ...(core.paths['parts/named'] ? { 'parts/named': true } : {}),
        // As the letters are drawn, whatever name they were said by.
        colour: '#000000',
      },
      paths: core.paths,
      ...(core.boxes ? { boxes: core.boxes } : {}),
      path: `styles/${asked.style}`,
      ...(asked.to === LAST
        ? { words: `all of ${JSON.stringify(asked.steps)}` }
        : asked.to
          ? { words: `${asked.at} to ${asked.to}` }
          : {}),
    };
  },
  pagesAll: async (_: string, asked: AllAsked) =>
    'page' in asked
      ? {
          ...(asked.box ? { path: `pages/text/boxes/${asked.box}` } : {}),
          look: {
            ...margins,
            inner: map().margins!.inner,
            width: 400,
            height: 600,
            ...(asked.box ? { same: false, from: 'margins', asContent: false } : {}),
            ...(asked.box && core.sides[asked.box] ? OF_SIDES : {}),
            ...(asked.box ? core.sides[asked.box] : {}),
          },
          ...(asked.box ? {} : { paths: map().paths }),
        }
      : { look: { colours: { text: '#000000' } } },
  pagesStop: async () => {},
}));
vi.mock('$lib/document/documents.svelte', async (original) => ({
  ...(await original<object>()),
  documents: {
    choice: () => ({ style: 'harvard', template: 'plain' }),
    choiceRead: async () => ({ style: 'harvard', template: 'plain' }),
    shownAt: () => undefined,
  },
  styleAsked: (_: unknown, style: string) => ({ style }),
}));

const { flushSync } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { writeBody } = await import('$lib/project/model/blocks');
const { sayDesignIn } = await import('$lib/document/designs');
const { cleanType } = await import('$lib/project/model/changing/held-types');
const { tableAt } = await import('./fixtures');
const { Adjusting } = await import('./adjusting.svelte');
const { Pages } = await import('./pages.svelte');
const { Taking } = await import('./taking.svelte');
const { PT_PER } = await import('./adjusting');
const { default: Row } = await import('./everything/Row.svelte');
const {
  choose,
  clear,
  key,
  one,
  press: pressed,
  say,
  show,
  stubBrowser,
} = await import('./fields/testing');
stubBrowser();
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
  /** One row of the panel: that of the size of a text, or the first there is, or another that is turned to. */
  let id = 'size';
  const row = {
    turn: (to: string) => void (id = to),
    get dial() {
      return adjusting.dialOf(id) ?? adjusting.dials[0];
    },
    get said() {
      return adjusting.stands(row.dial).said;
    },
    get fixed() {
      return adjusting.stands(row.dial).fixed;
    },
    get canFix() {
      return adjusting.stands(row.dial).canFix;
    },
    get canLess() {
      return adjusting.stands(row.dial).canLess;
    },
    ask: (way: -1 | 1) => adjusting.ask(way, row.dial),
    fix: (value: unknown) => adjusting.fix(value, row.dial),
    part: (share: number) => adjusting.part(share, row.dial),
    pin: () => adjusting.pin(row.dial),
    letGo: () => adjusting.letGo(row.dial),
  };
  return {
    project,
    part,
    tides,
    pages,
    taking,
    adjusting,
    row,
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
      ...(Object.keys(project.withinSaid(part)).length ? { part: project.withinSaid(part) } : {}),
      ...(Object.keys(project.withinSaid(tides)).length
        ? { tides: project.withinSaid(tides) }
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
    found: null,
    things: null,
    more: [],
    sides: {},
    laid: undefined,
    folds: undefined,
    full: () => [],
    paths: {},
    boxes: undefined,
  });
});
afterEach(() => {
  clear();
  close();
  vi.useRealTimers();
});

describe('asking, fixing and letting go', () => {
  it('a colour said of one paragraph by its name in the document is told by that, and not said again', async () => {
    const { project, take, paragraph, settled, all, row, to } = await setUp();
    await take(paragraph);
    to('Only here');
    row.turn('colour');
    row.fix('@text');
    await settled();
    expect([row.dial?.value, row.dial?.named]).toEqual(['#000000', '@text']);
    expect(all().here).toMatchObject([{ said: { colour: '@text' } }]);
    project.undo();
    await settled();
    expect(row.dial?.named).toBeUndefined();
  });

  it('more is so much more than it would be, seen on the pages at once, and undone step by step', async () => {
    const { project, adjusting, taking, take, paragraph, settled, all, row } = await setUp();
    await take(paragraph);
    expect([row.dial?.id, row.dial?.value]).toEqual(['size', 10]);
    expect([adjusting.place?.name, row.said, row.fixed]).toEqual(['All text', false, false]);
    row.ask(1);
    await settled();
    row.ask(1);
    await settled();
    expect(all()).toEqual({ everywhere: text('size', { by: 1 }) });
    expect(core.made).toHaveLength(3);
    expect(row.dial?.value).toBe(11);
    expect([row.said, row.fixed]).toEqual([true, false]);
    expect(taking.taken).toMatchObject(paragraph);
    project.undo();
    await settled();
    expect([all(), row.dial?.value]).toEqual([{ everywhere: text('size', { by: 0.5 }) }, 10.5]);
    project.redo();
    await settled();
    expect(row.dial?.value).toBe(11);
    project.undo();
    project.undo();
    await settled();
    expect([all(), row.said, row.dial?.value]).toEqual([{}, false, 10]);
  });

  it('pressed again before the pages are there it goes on from what it will be', async () => {
    const { take, paragraph, settled, all, row } = await setUp();
    await take(paragraph);
    core.waits = [];
    for (const value of [10.5, 11, 11.5]) {
      row.ask(1);
      flushSync();
      expect(row.dial?.value).toBe(value);
    }
    const waits = core.waits;
    await settled();
    core.waits = null;
    waits.forEach((done) => done());
    expect(row.dial?.value).toBe(11.5);
    await settled();
    expect(row.dial?.value).toBe(11.5);
    expect(all()).toEqual({ everywhere: text('size', { by: 1.5 }) });
  });

  it('what is typed is fixed, and is another number where more is asked of it', async () => {
    const { take, paragraph, settled, all, row } = await setUp();
    await take(paragraph);
    expect(row.fix(12)).toBe(true);
    await settled();
    expect([row.fixed, row.dial?.value]).toEqual([true, 12]);
    row.ask(-1);
    await settled();
    expect(all()).toEqual({ everywhere: text('size', 11.5) });
    // No letters are smaller than one point, and nothing is as small as nought.
    expect([row.fix(0.5), row.fix(0), row.fix(-3)]).toEqual([false, false, false]);
    expect(all()).toEqual({ everywhere: text('size', 11.5) });
  });

  it('the pin fixes it as it is, and lets go of it', async () => {
    const { take, paragraph, settled, all, row } = await setUp();
    await take(paragraph);
    row.pin();
    await settled();
    expect([all(), row.fixed]).toEqual([{ everywhere: text('size', 10) }, true]);
    row.pin();
    await settled();
    expect([all(), row.fixed, row.said]).toEqual([{}, false, false]);
  });

  it('a margin of one page goes with its first letter, beside what else is said of the page', async () => {
    const { adjusting, take, to, settled, all, row } = await setUp();
    await take({});
    row.turn('inner');
    to('This page');
    row.ask(1);
    await settled();
    expect(row.dial?.value).toBeCloseTo(50 + PT_PER.mm);
    row.turn('pageWidth');
    // Its margin was said for this page alone, and so this is where it is shown.
    expect([row.dial?.value, adjusting.place?.name]).toEqual([400, 'This page']);
    row.fix(420);
    await settled();
    const by = Math.round(PT_PER.mm * 1e4) / 1e4;
    expect(all()).toEqual({
      here: [{ on: 'page', from: at(0), said: { inner: { by }, width: 420 } }],
    });
    // It is said here, and so this is where it is shown next.
    await take({});
    row.turn('inner');
    expect([adjusting.place?.name, row.said]).toEqual(['This page', true]);
    row.letGo();
    await settled();
    expect(all().here).toEqual([{ on: 'page', from: at(0), said: { width: 420 } }]);
  });
});

describe('a line more or fewer', () => {
  const all = `all of ${JSON.stringify(steps)}`;
  /** In which surroundings it is asked of the paragraph as it stands. */
  const asked = (size = 10, words = all) => ({ words, width: 0, font: 'Alpha', size });
  const end = 'Twice a day the sea rises.'.length;
  const of = { on: 'paragraph', from: at(0), to: at(end) };

  it('is asked of a paragraph in its words, and stands apart from what else is said of it', async () => {
    const { project, take, paragraph, settled, all, row, to } = await setUp();
    await take(paragraph);
    to('Only here');
    row.ask(1);
    await settled();
    row.turn('moreLines');
    expect([row.dial?.id, row.dial?.value, row.said]).toEqual(['moreLines', 0, false]);
    row.ask(1);
    await settled();
    row.ask(1);
    await settled();
    const size = { ...of, said: { size: { by: 0.5 } } };
    const here = () => all().here!.toSorted((a, b) => Number(!!a.asked) - Number(!!b.asked));
    expect(here()).toEqual([size, { ...of, said: { moreLines: 2 }, asked: asked(10.5) }]);
    expect([row.dial?.value, row.said]).toEqual([2, true]);
    // Written, it is so too; and what is said of its letters afterwards leaves it as it was asked.
    row.fix(-1);
    await settled();
    row.turn('size');
    row.fix(12);
    await settled();
    expect(here()).toEqual([
      { ...of, said: { size: 12 } },
      { ...of, said: { moreLines: -1 }, asked: asked(10.5) },
    ]);
    row.turn('moreLines');
    row.letGo();
    await settled();
    expect(here()).toEqual([{ ...of, said: { size: 12 } }]);
    project.undo();
    expect(here()).toHaveLength(2);
  });

  it('that sleeps is said no more in the panel, and can be asked again', async () => {
    const { project, tides, take, paragraph, settled, all, row, to } = await setUp();
    const was = asked(10, 'other words');
    const id = project.adjust(tides, {
      ...{ on: 'paragraph', from: at(0), to: at(end) },
      said: { moreLines: 1 },
      asked: was,
    })!;
    core.asleep = [id];
    await settled();
    await take(paragraph);
    to('Only here');
    row.turn('moreLines');
    expect([row.dial?.value, row.said]).toEqual([0, false]);
    row.ask(1);
    await settled();
    expect(row.dial?.value).toBe(1);
    // That which sleeps is there still, until it is let go of.
    const here = all().here!.map((one) => one.asked);
    expect(here).toHaveLength(2);
    expect(here).toEqual(expect.arrayContaining([was, asked()]));
  });

  it('asked before what is asked had surroundings holds as it did, until it is asked anew', async () => {
    const { project, tides, take, paragraph, settled, all, row, to } = await setUp();
    project.adjust(tides, {
      ...{ on: 'paragraph', from: at(0), to: at(end) },
      said: { size: { by: 1 }, moreLines: 1 },
    });
    await settled();
    await take(paragraph);
    to('Only here');
    row.ask(1);
    await settled();
    expect(all().here).toEqual([{ ...of, said: { size: { by: 1.5 }, moreLines: 1 } }]);
    row.turn('moreLines');
    row.ask(1);
    await settled();
    expect(all().here).toHaveLength(2);
    expect(all().here).toEqual(
      expect.arrayContaining([
        { ...of, said: { size: { by: 1.5 } } },
        { ...of, said: { moreLines: 2 }, asked: asked(11.5) },
      ]),
    );
  });

  it('is asked of each paragraph that is marked, in the words of that, in one step of undo', async () => {
    const { project, tides, taking, take, paragraph, settled, all, row, to } = await setUp();
    const para = (text: string) => ({
      kind: 'paragraph' as const,
      name: 'text',
      indent: 0,
      content: [{ kind: 'text' as const, text, marks: {} }],
    });
    project.transact(() =>
      writeBody(project.fragment(tides, 'body')!, ['Twice', 'a day', 'it rises.'].map(para)),
    );
    project.checkpoint();
    await vi.advanceTimersByTimeAsync(3000);
    await settled();
    await take(paragraph);
    const over = [0, 1, 2].map((block) => ({ element: tides, steps: [{ block }] }));
    taking.follows = { head: null, now: async () => paragraph, over: () => over };
    to('Only here');
    row.turn('moreLines');
    row.ask(-1);
    row.ask(-1);
    await settled();
    await vi.advanceTimersByTimeAsync(3000);
    await settled();
    const said = () => all().here?.map(({ from, said, asked }) => [from, said, asked?.words]) ?? [];
    expect(said()).toHaveLength(3);
    expect(said()).toEqual(
      expect.arrayContaining(
        over.map(({ steps }) => [
          { steps, at: 0 },
          { moreLines: -2 },
          `all of ${JSON.stringify(steps)}`,
        ]),
      ),
    );
    project.undo();
    expect(said().map(([, said]) => said)).toEqual(Array(3).fill({ moreLines: -1 }));
    project.undo();
    expect(said()).toEqual([]);
  });
});

describe('holding elsewhere', () => {
  it('goes along to a wider place, and stays where it was said as a narrower one is chosen', async () => {
    const { project, take, to, paragraph, settled, all, row } = await setUp();
    await take(paragraph);
    const [a, b] = [text('size', { by: 0.5 }), text('size', { by: 1 })];
    // From fewer to more, and no longer where it was.
    to('In “The tides”');
    row.ask(1);
    to('In “Part One”');
    expect(all()).toEqual({ part: a });
    to('All text');
    expect(all()).toEqual({ everywhere: a });
    // From more to fewer nothing is taken from the rest, and what is said next is of the fewer.
    to('In “The tides”');
    await settled();
    expect([all(), row.said]).toEqual([{ everywhere: a }, false]);
    row.ask(1);
    row.ask(1);
    expect(all()).toEqual({ everywhere: a, tides: b });
    to('Only here');
    expect(all()).toEqual({ everywhere: a, tides: b });
    // Each is taken back by itself.
    project.undo();
    project.undo();
    expect(all()).toEqual({ everywhere: a });
    project.undo();
    expect(all()).toEqual({ part: a });
  });
});

describe('a kind that only a chapter on the pages has', () => {
  it('comes into the whole as it is there once something is said of it for the whole, in one step of undo', async () => {
    const { project, tides, take, to, paragraph, all, row } = await setUp();
    const design = {
      kinds: { verse: { name: 'Verse' } },
      styles: { verse: { italic: true, size: 9 } },
    };
    const type = cleanType({ id: 'poems', name: 'Poems' })!;
    project.holdType(PROJECT, { type, design: { styles: { text: { size: 10 } } } } as never);
    project.setDocument(tides, { template: 'poems' });
    project.holdType(tides, { type, design } as never, true);
    project.checkpoint();
    await take({ ...paragraph, thing: { ...paragraph.thing!, style: 'verse' } });
    // What is said of it in the chapter alone is said there, and the whole has nothing of it.
    to('In “The tides”');
    row.fix(8);
    expect(all()).toEqual({ tides: { 'styles/verse/size': 8 } });
    project.undo();
    to('Every Verse');
    row.fix(12);
    expect(all()).toEqual({
      everywhere: {
        'kinds/verse/name': 'Verse',
        ...{ 'styles/verse': design.styles.verse, 'styles/verse/size': 12 },
      },
    });
    project.undo();
    expect(all()).toEqual({});
  });
});

describe('a text in a box', () => {
  /** Three headers, two of which say themselves how large their text is, the one that is taken among them. */
  const headers = () => {
    core.paths = { size: 'pages/text/boxes/head/style/size' };
    core.boxes = {
      'pages/text/boxes/head/style': ['align', 'size'],
      'pages/opening/boxes/head/style': ['size'],
      'pages/last/boxes/head/style': ['align'],
    };
  };
  const goes = {
    'pages/text/boxes/head/style/size': null,
    'pages/opening/boxes/head/style/size': null,
  };

  it('what is said of all such texts holds in each, whatever its box said, until it is said no more', async () => {
    const { project, take, paragraph, to, row, all, settled } = await setUp();
    headers();
    await take(paragraph);
    to('All text');
    row.ask(1);
    // Larger than it is there, and not than such a text would be without the box.
    expect(all()).toEqual({ everywhere: { 'styles/text/size': 10.5, ...goes } });
    row.ask(1);
    expect(all().everywhere).toMatchObject({ 'styles/text/size': 11 });
    project.undo();
    project.undo();
    expect(all()).toEqual({});
    row.fix(14);
    await settled();
    expect([row.said, all()]).toEqual([true, { everywhere: { 'styles/text/size': 14, ...goes } }]);
    row.letGo();
    expect([row.said, all()]).toEqual([false, {}]);
  });

  it('what was said of one goes along to all as it is seen', async () => {
    const { take, paragraph, to, row, all, settled, project } = await setUp();
    headers();
    await take(paragraph);
    to('Only here');
    row.ask(1);
    await settled();
    expect(row.dial.value).toBe(10.5);
    to('All text');
    expect(all()).toEqual({ everywhere: { 'styles/text/size': 10.5, ...goes } });
    project.undo();
    expect(all().here).toMatchObject([{ said: { size: { by: 0.5 } } }]);
  });
});

describe('a table', () => {
  it('has its width and those of its columns in one adjustment, whichever of its cells was taken', async () => {
    const { project, tides, adjusting, taking, take, to, settled, all, row } = await setUp();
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
    row.turn('columnWidth');
    expect([row.dial?.name, adjusting.place?.name]).toEqual(['Column width', 'Only here']);
    row.ask(1);
    await settled();
    expect(taking.taken?.cell).toEqual([1, 1]);
    await take({ ...of, cell: [2, 1] });
    expect(row.said).toBe(false);
    row.fix(80);
    await take(of);
    row.turn('hungWidth');
    expect([row.dial?.name, row.dial?.value]).toEqual(['Width', 300]);
    row.ask(-1);
    const from = { steps: place.steps, at: 0 };
    const by = Math.round(PT_PER.mm * 1e4) / 1e4;
    const width = { by: -Math.round(5 * PT_PER.mm * 1e4) / 1e4 };
    const columns = { 'column-2:columnWidth': { by }, 'column-3:columnWidth': 80 };
    expect(all()).toEqual({ here: [{ on: 'table', from, said: { ...columns, width } }] });
    // For all tables it is a change of the design, and the columns stay what they are here.
    to('All tables');
    expect(all()).toEqual({
      everywhere: { 'styles/table/width': width },
      here: [{ on: 'table', from, said: columns }],
    });
    await settled();
    await take({ ...of, cell: [0, 1] });
    expect(row.said).toBe(true);
  });
});

describe('a box that is on the pages of one element alone', () => {
  it('has what is of all its pages said in that element, and leaves nothing of it elsewhere when it is deleted', async () => {
    const { project, part, tides, take, to, adjusting, settled, all } = await setUp();
    const path = 'pages/text/boxes/head';
    const head = { name: 'head', carries: 'element' as const, said: tides, path, things: [] };
    core.more = [{ ...head, x: 50, y: 10, width: 90, height: 12 }];
    const said = { [`${path}/carries`]: { element: tides }, [`${path}/width`]: 90 };
    sayDesignIn(project, PROJECT, said, part);
    await settled();
    await take({ box: { name: 'head', nth: 0 } });
    to('In “Part One”');
    adjusting.fix('same', adjusting.dialOf('same')!);
    await settled();
    expect(all()).toEqual({ part: { ...said, [`${path}/same`]: true } });
    await adjusting.letBoxGo();
    expect(all()).toEqual({});
  });
});

describe('several boxes', () => {
  /** Two boxes of a design, one over the other, both taken. */
  async function both() {
    const set = await setUp();
    const { project, tides, taking, adjusting, settled } = set;
    const box = (name: string, y: number, carries: MapBox['carries']): MapBox => ({
      ...{ name, carries, path: `pages/text/boxes/${name}`, x: 50, y, width: 90, height: 12 },
      ...(carries === 'element' ? { said: tides } : {}),
      things: [],
    });
    core.more = [box('one', 10, 'element'), box('two', 40, 'nothing')];
    core.laid = { design: 'text' };
    sayDesignIn(project, PROJECT, {
      'pages/text/boxes/one/carries': { element: tides },
      'pages/text/boxes/two/carries': 'nothing',
    });
    await settled();
    taking.takeAll(['one', 'two'].map((name) => ({ page: 1, box: { name, nth: 0 } })));
    expect(adjusting.groups).toEqual([]);
    await settled();
    return { ...set, said: () => new Map(set.all().here?.map((one) => [one.box!, one.said])) };
  }

  it('have what is said of one, each on its page, in one step of undo', async () => {
    const { project, adjusting, settled, said } = await both();
    expect(adjusting.together.map((one) => one.there?.box?.name)).toEqual(['one', 'two']);
    const top = () => adjusting.dialOf('fromTop')!;
    expect([top().value, top().mixed]).toEqual([50, undefined]);
    // What is of a box on all its pages is not among them.
    expect(adjusting.dialOf('onFacing')).toBeUndefined();
    expect(adjusting.fix(20, top())).toBe(true);
    expect(top().value).toBe(20);
    const each = (top: unknown) =>
      new Map([
        ['one', { top }],
        ['two', { top }],
      ]);
    expect(said()).toEqual(each(20));
    await settled();
    expect(adjusting.stands(top()).said).toBe(true);
    // Less and more are asked of each.
    adjusting.fix(30, adjusting.dialOf('fromOuter')!);
    expect(said().get('two')).toEqual({ top: 20, outer: 30, width: null });
    project.undo();
    adjusting.letGo(top());
    expect(said()).toEqual(new Map());
    project.undo();
    expect(said()).toEqual(each(20));
    project.undo();
    expect(said()).toEqual(new Map());
  });

  it('that stand on their side lie as they did once Rotation is reset, which is said of none of them then', async () => {
    const { project, pages, adjusting, settled, said } = await both();
    /** The pages tell of the two as so much is said of each: where they stand before they are turned, and how. */
    const made = async (turn: number) => {
      const sides = { inner: 0, width: 90, turn: 0 };
      core.sides = {
        one: { ...sides, top: -40, ...said().get('one') },
        two: { ...sides, top: -10, ...said().get('two') },
      };
      core.more = core.more.map((box) => ({ ...box, turn }));
      await pages.refresh(true);
      await settled();
    };
    await made(0);
    const turn = () => adjusting.dialOf('turn')!;
    adjusting.fix(90, turn());
    // Both 90 wide and 12 high, turned about the middle: 95 across the page, and 16 and 46 down it.
    const onSide = { turn: 90, inner: 39, width: 12, height: 90 };
    const turned = new Map([
      ['one', { ...onSide, top: -79 }],
      ['two', { ...onSide, top: -49 }],
    ]);
    expect(said()).toEqual(turned);
    await made(90);
    expect(adjusting.stands(turn()).said).toBe(true);
    adjusting.letGo(turn());
    const lying = { inner: 0, width: 90, height: 12 };
    expect(said()).toEqual(
      new Map([
        ['one', { ...lying, top: -40 }],
        ['two', { ...lying, top: -10 }],
      ]),
    );
    await made(0);
    expect(adjusting.stands(turn()).said).toBe(false);
    project.undo();
    expect(said()).toEqual(turned);
    // Those that the document has on their side stand so again.
    const has = ['one', 'two'].map((name) => [`pages/text/boxes/${name}/turn`, 90]);
    sayDesignIn(project, PROJECT, Object.fromEntries(has));
    adjusting.fix(0, turn());
    await made(0);
    adjusting.letGo(turn());
    const { turn: _, ...stands } = onSide;
    expect(said()).toEqual(
      new Map([
        ['one', { ...stands, top: -79 }],
        ['two', { ...stands, top: -49 }],
      ]),
    );
  });
});

describe('where a box stands', () => {
  it('is from the far side once that is written, and it is no longer said to be so wide or so high', async () => {
    const { project, tides, take, to, adjusting, settled, all } = await setUp();
    const path = 'pages/text/boxes/head';
    const head = { name: 'head', carries: 'element' as const, said: tides, path, things: [] };
    core.more = [{ ...head, x: 50, y: 10, width: 90, height: 12 }];
    sayDesignIn(project, PROJECT, { [`${path}/carries`]: { element: tides } });
    await settled();
    await take({ box: { name: 'head', nth: 0 } });
    to('This page');
    const said = () => all().here?.map((one) => one.said);
    // It stands from the inner side and is so wide: the outer side would say nothing beside these.
    adjusting.fix(30, adjusting.dialOf('fromOuter')!);
    expect(said()).toEqual([{ outer: 30, width: null }]);
    // What is let go of is not shown as fixed.
    expect(adjusting.stands(adjusting.dialOf('boxWidth')!)).toMatchObject({ fixed: false });
    adjusting.fix(20, adjusting.dialOf('fromFoot')!);
    expect(said()).toEqual([{ outer: 30, width: null, foot: 20, height: null }]);
    // Each is one step of undo; and the near side takes nothing away.
    project.undo();
    expect(said()).toEqual([{ outer: 30, width: null }]);
    project.undo();
    adjusting.fix(10, adjusting.dialOf('fromInner')!);
    adjusting.fix(null, adjusting.dialOf('fromOuter')!);
    expect(said()).toEqual([{ inner: 10, outer: null }]);
  });
});

describe('a box that is turned onto its side', () => {
  const path = 'pages/text/boxes/title';
  /** A box of the design, 90 wide and 12 high, that is taken, with what is said of it at each place, the widest first. */
  async function title() {
    const set = await setUp();
    const { project, tides, pages, take, settled } = set;
    const byName = (said: object) =>
      Object.fromEntries(
        Object.entries(said).flatMap(([at, so]) =>
          at === `${path}/carries` ? [] : [[at.slice(path.length + 1), so]],
        ),
      );
    const saidAt = {
      'All pages': () => byName(project.designSaid(PROJECT)),
      'In “The tides”': () => byName(project.withinSaid(tides)),
      'This page': () =>
        Object.assign({}, ...project.adjustmentsOf(tides).map(({ said }) => said)) as object,
    };
    /** The pages come with all that is said of it: where it stands before it is turned, and how. */
    const made = async () => {
      const own = { inner: 0, top: 40, width: 90, turn: 0 };
      const said = Object.assign(own, ...Object.values(saidAt).map((of) => of()));
      core.sides = { title: said };
      const box = { name: 'title', carries: 'element' as const, said: tides, path, things: [] };
      core.more = [{ ...box, x: 50, y: 90, width: 90, height: 12, turn: said.turn }];
      await pages.refresh(true);
      await settled();
    };
    core.laid = { design: 'text' };
    sayDesignIn(project, PROJECT, { [`${path}/carries`]: { element: tides } });
    await made();
    await take({ box: { name: 'title', nth: 0 } });
    return { ...set, saidAt, made };
  }
  const lying = { inner: 0, top: 40, width: 90, height: 12 };
  /** Turned a quarter about its middle, which is 95 across the page and 96 down it. */
  const onSide = { inner: 39, top: 1, width: 12, height: 90 };

  it('lies as it did once Rotation is reset, with the room that it has so, at each place, in one step of undo', async () => {
    const { project, adjusting, to, saidAt, made } = await title();
    const turn = () => adjusting.dialOf('turn')!;
    for (const place of ['All pages', 'In “The tides”', 'This page'] as const) {
      to(place);
      adjusting.fix(90, turn());
      expect(saidAt[place](), place).toEqual({ turn: 90, ...onSide });
      await made();
      adjusting.letGo(turn());
      expect(saidAt[place](), place).toEqual(lying);
      await made();
      expect(adjusting.stands(turn()).said, place).toBe(false);
      project.undo();
      expect(saidAt[place](), place).toEqual({ turn: 90, ...onSide });
      project.undo();
      expect(saidAt[place](), place).toEqual({});
      await made();
    }
    // One that the document has on its side stands so again.
    sayDesignIn(project, PROJECT, { [`${path}/turn`]: 90 });
    await made();
    to('This page');
    adjusting.fix(0, turn());
    await made();
    adjusting.letGo(turn());
    expect(saidAt['This page']()).toEqual(onSide);
  });

  it('lies as it did also where Rotation is reset before the pages have come with it turned', async () => {
    const { project, adjusting, settled, to, saidAt, made } = await title();
    const turn = () => adjusting.dialOf('turn')!;
    for (const place of ['All pages', 'In “The tides”', 'This page'] as const) {
      to(place);
      core.waits = [];
      adjusting.fix(90, turn());
      await settled();
      expect(saidAt[place](), place).toEqual({ turn: 90, ...onSide });
      show(Row, { adjusting, dial: turn() });
      pressed(one('[data-let-go]'));
      clear();
      expect(saidAt[place](), place).toEqual(lying);
      // Turned again before they come, it stands on its side as it did.
      adjusting.fix(90, turn());
      expect(saidAt[place](), place).toEqual({ turn: 90, ...onSide });
      for (let i = 0; i < 3; i++) project.undo();
      expect(saidAt[place](), place).toEqual({});
      core.waits.forEach((come) => come());
      core.waits = null;
      await made();
    }
  });

  it('is turned past its side step by step, however soon after each other', async () => {
    const { adjusting, saidAt, made, to } = await title();
    to('All pages');
    adjusting.fix(89, adjusting.dialOf('turn')!);
    await made();
    adjusting.ask(1, adjusting.dialOf('turn')!);
    expect(saidAt['All pages']()).toEqual({ turn: 90, ...onSide });
    adjusting.ask(1, adjusting.dialOf('turn')!);
    expect(saidAt['All pages']()).toEqual({ turn: 91, ...lying });
  });

  it('does so too where the turning and something else of it were said of two pages that have become one', async () => {
    const { project, tides, adjusting, to, saidAt, made } = await title();
    const of = (at: number, said: object) =>
      project.adjust(tides, { on: 'box', box: 'title', from: { steps, at }, said: { ...said } });
    of(3, { turn: 90, ...onSide });
    of(0, { opacity: 0.5 });
    await made();
    to('This page');
    adjusting.letGo(adjusting.dialOf('turn')!);
    expect(saidAt['This page']()).toEqual({ ...lying, opacity: 0.5 });
  });
});

describe('where a box is placed from', () => {
  it('leaves it where it is, and says how far it is from there, one step of undo, also for all pages afterwards', async () => {
    const { project, tides, take, to, adjusting, settled } = await setUp();
    const path = 'pages/text/boxes/head';
    const head = { name: 'head', carries: 'element' as const, said: tides, path, things: [] };
    core.more = [{ ...head, x: 60, y: 90, width: 100, height: 12 }];
    const carries = { [`${path}/carries`]: { element: tides } };
    sayDesignIn(project, PROJECT, carries);
    await settled();
    await take({ box: { name: 'head', nth: 0 } });
    to('This page');
    const said = () => project.adjustmentsOf(tides).map((one) => one.said);
    adjusting.fix('page', adjusting.dialOf('from')!);
    // From the edges, and no more from the margins, which are 50 of each side.
    const sides = { inner: 60, top: 90, outer: 240, foot: 498 };
    expect(said()).toEqual([{ from: 'page', ...sides }]);
    to('All pages');
    expect(said()).toEqual([]);
    const all = Object.entries({ from: 'page', ...sides }).map(([name, so]) => [
      `${path}/${name}`,
      so,
    ]);
    expect(project.designSaid(PROJECT)).toEqual({ ...carries, ...Object.fromEntries(all) });
    project.undo();
    project.undo();
    expect([said(), project.designSaid(PROJECT)]).toEqual([[], carries]);
  });

  it('leaves it where it is too as that is reset, placed as the document type has it, or the document', async () => {
    const { project, tides, take, to, adjusting, settled } = await setUp();
    // The type places it from the page: 60 and 90 from its edges, while the margins are 50.
    const typed = { from: 'page', inner: 60, top: 90, width: 100 };
    const pages = { text: { boxes: { title: { carries: { element: tides }, ...typed } } } };
    const type = cleanType({ id: 'poster', name: 'Poster' })!;
    project.holdType(PROJECT, { type, design: { pages } } as never);
    const path = 'pages/text/boxes/title';
    const title = { name: 'title', carries: 'element' as const, said: tides, path, things: [] };
    core.more = [{ ...title, x: 60, y: 90, width: 100, height: 12 }];
    core.laid = { design: 'text' };
    const byName = (said: object) =>
      Object.fromEntries(Object.entries(said).map(([at, so]) => [at.slice(path.length + 1), so]));
    /** What is said of it at each place, the widest first. */
    const saidAt = {
      'All pages': () => byName(project.designSaid(PROJECT)),
      'In “The tides”': () => byName(project.withinSaid(tides)),
      'This page': () => ({ ...project.adjustmentsOf(tides)[0]?.said }),
    };
    /** Placed from other edges, or let go of, at a place; and what is said of it there then, as the pages come with it. */
    const placed = async (place: keyof typeof saidAt, from?: string) => {
      to(place);
      if (from) adjusting.fix(from, adjusting.dialOf('from')!);
      else adjusting.letGo(adjusting.dialOf('from')!);
      core.sides = { title: Object.assign({}, typed, ...Object.values(saidAt).map((of) => of())) };
      await settled();
      return saidAt[place]();
    };
    core.sides = { title: typed as never };
    await settled();
    await take({ box: { name: 'title', nth: 0 } });
    const fromMargins = { inner: 10, top: 40 };
    for (const place of ['All pages', 'In “The tides”', 'This page'] as const) {
      expect(await placed(place, 'margins')).toEqual({ from: 'margins', ...fromMargins });
      expect(await placed(place)).toEqual({ inner: 60, top: 90 });
      // One step of undo.
      project.undo();
      expect(saidAt[place]()).toEqual({ from: 'margins', ...fromMargins });
      project.undo();
    }
    // Over what the document says it is placed as that has it.
    await placed('All pages', 'margins');
    await placed('This page', 'page');
    expect(await placed('This page')).toEqual(fromMargins);
  });
});

describe('all boxes that a text runs through', () => {
  /** Two boxes with one text, the one wider than the other and further from the inner margin, each with what else it says; the first is taken. */
  async function both(b1: Record<string, unknown> = {}, b2: Record<string, unknown> = {}) {
    const set = await setUp();
    const { project, tides, take, to, adjusting, settled } = set;
    const carries = { element: tides };
    const own = {
      b1: { inner: 0, top: 100, width: 90, ...b1 },
      b2: { inner: 100, top: 100, width: 200, ...b2 },
    };
    for (const [box, said] of Object.entries(own))
      project.adjust(PROJECT, { on: 'box', box, drawn: true, said: { carries, ...said } });
    const box = { carries: 'element' as const, said: tides, drawn: true, things: [] };
    const at = (name: string, x: number, width: number) =>
      ({ ...box, name, path: `pages/text/boxes/${name}`, x, y: 150, width, height: 12 }) as const;
    core.more = [at('b1', 50, 90), at('b2', 150, 200)];
    core.sides = { b1: { turn: 0, ...own.b1 }, b2: { turn: 0, ...own.b2 } };
    await settled();
    await take({ box: { name: 'b1', nth: 0 } });
    adjusting.through = {
      boxes: ['b1', 'b2'].map((name) => ({ page: 1, name, drawn: true })),
    } as never;
    to('All boxes of “The tides”');
    const said = (name: string) =>
      Object.fromEntries(project.adjustmentsOf(PROJECT).map(({ box, said }) => [box, said[name]]));
    /** Presses − or + at a setting as it stands in the panel. */
    const press = async (id: string, way: 'less' | 'more') => {
      const { target } = show(Row, { adjusting, dial: adjusting.dialOf(id)! });
      target.querySelector<HTMLButtonElement>(`[data-${way}]`)!.click();
      await settled();
      clear();
    };
    return { ...set, said, press };
  }

  it('are made wider and moved each from what it has itself, and a number that is written goes for all', async () => {
    const { adjusting, project, settled, said } = await both();
    const step = PT_PER.mm;
    adjusting.ask(1, adjusting.dialOf('boxWidth')!);
    adjusting.ask(1, adjusting.dialOf('boxWidth')!);
    await settled();
    expect(said('width')).toEqual({
      ...{ b1: expect.closeTo(90 + 2 * step, 2), b2: expect.closeTo(200 + 2 * step, 2) },
    });
    adjusting.ask(-1, adjusting.dialOf('fromInner')!);
    await settled();
    expect(said('inner')).toEqual({
      ...{ b1: expect.closeTo(-step, 2), b2: expect.closeTo(100 - step, 2) },
    });
    project.undo();
    expect(said('inner')).toEqual({ b1: 0, b2: 100 });
    adjusting.fix(30, adjusting.dialOf('fromInner')!);
    expect(said('inner')).toEqual({ b1: 30, b2: 30 });
  });

  it('come each before others, stand turned and are as high as they have it themselves, a little less or more', async () => {
    const { adjusting, project, press, said } = await both(
      { order: 1, textOrder: 1, turn: 0, most: 0.5 },
      { order: 5, textOrder: 4, turn: 30, most: 0.8 },
    );
    await press('order', 'more');
    expect(said('order')).toEqual({ b1: 2, b2: 6 });
    await press('textOrder', 'more');
    expect(said('textOrder')).toEqual({ b1: 2, b2: 5 });
    await press('turn', 'less');
    expect(said('turn')).toEqual({ b1: -1, b2: 29 });
    await press('boxMost', 'less');
    expect(said('most')).toEqual({ b1: 0.45, b2: 0.75 });
    // Each is one step of undo.
    project.undo();
    expect([said('most'), said('turn')]).toEqual([
      { b1: 0.5, b2: 0.8 },
      { b1: -1, b2: 29 },
    ]);
    // A number that is written goes for all.
    show(Row, { adjusting, dial: adjusting.dialOf('order')! });
    say(one<HTMLInputElement>('[data-setting="order"] input'), '7');
    expect(said('order')).toEqual({ b1: 7, b2: 7 });
  });

  it('have each a little less or more than it has itself at every number of a box, in one step of undo', async () => {
    const half = PT_PER.mm / 2;
    const line = { border: '#000000', borderTop: '#000000' };
    const { project, press, said } = await both(
      {
        ...{
          away: 5,
          shrink: 0.5,
          inset: 4,
          insetTop: 2,
          insetBottom: 2,
          insetStart: 2,
          insetEnd: 2,
        },
        ...{
          ...line,
          columns: 2,
          gap: 10,
          gapLine: 1,
          borderWidth: 1,
          corners: 3,
          borderWidthTop: 2,
        },
      },
      {
        ...{
          away: 8,
          shrink: 0.8,
          inset: 6,
          insetTop: 7,
          insetBottom: 8,
          insetStart: 9,
          insetEnd: 5,
        },
        ...{
          ...line,
          columns: 4,
          gap: 20,
          gapLine: 3,
          borderWidth: 4,
          corners: 9,
          borderWidthTop: 5,
        },
      },
    );
    const rows = [
      ['boxAway', 'away', half],
      ['shrink', 'shrink', 0.05],
      ['inset', 'inset', half],
      ['insetTop', 'insetTop', half],
      ['insetBottom', 'insetBottom', half],
      ['insetStart', 'insetStart', half],
      ['insetEnd', 'insetEnd', half],
      ['columns', 'columns', 1],
      ['gap', 'gap', half],
      ['gapLine', 'gapLine', 0.1],
      ['corners', 'corners', half],
      ['borderWidth', 'borderWidth', 0.25],
      ['borderAtTop', 'borderWidthTop', 0.25],
    ] as const;
    for (const [id, name, step] of rows) {
      const { b1, b2 } = said(name) as Record<string, number>;
      for (const [way, by] of [
        ['more', step],
        ['less', -step],
      ] as const) {
        await press(id, way);
        expect(said(name), `${id} ${way}`).toEqual({
          ...{ b1: expect.closeTo(b1 + by, 2), b2: expect.closeTo(b2 + by, 2) },
        });
        project.undo();
        expect(said(name), id).toEqual({ b1, b2 });
      }
    }
  });

  it('are asked for no less where a number is nothing to one of them, which does not hold the others back', async () => {
    const ground = { ground: '#eeeeee' };
    const { press, said } = await both({ ...ground, corners: 9 }, { ground: null, corners: 0 });
    await press('corners', 'less');
    expect(said('corners')).toEqual({ b1: expect.closeTo(9 - PT_PER.mm / 2, 2), b2: 0 });
  });

  it('keep each the colour of its line at one side as that is made thicker for all, and all get one that is chosen', async () => {
    const { adjusting, project, settled, press, said } = await both(
      { border: '#000000', borderWidth: 1 },
      { border: '#000000', borderWidth: 1, borderWidthTop: 5, borderTop: '#8a1c1c' },
    );
    await press('borderAtTop', 'more');
    await press('borderAtTop', 'more');
    expect(said('borderWidthTop')).toEqual({ b1: 1.5, b2: 5.5 });
    expect(said('borderTop')).toEqual({ b1: undefined, b2: '#8a1c1c' });
    project.undo();
    project.undo();
    show(Row, { adjusting, dial: adjusting.dialOf('borderAtTop')! });
    say(one<HTMLInputElement>('[data-setting="borderAtTop"] input'), '3');
    await settled();
    expect(said('borderWidthTop')).toEqual({ b1: 3, b2: 3 });
    expect(said('borderTop')).toEqual({ b1: undefined, b2: '#8a1c1c' });
    // The colour is chosen for all, also where it is that of the one that is selected: from all its sides, of which nothing is said.
    pressed(one('.face'));
    pressed(one('[data-colour="#000000"]'));
    await settled();
    expect(said('borderTop')).toEqual({ b1: undefined, b2: '#000000' });
    expect(said('borderWidthTop')).toEqual({ b1: 3, b2: 3 });
  });

  it('all get the number that is written, also where the one that is selected has it already', async () => {
    const { adjusting, project, settled, said } = await both(
      { order: 1, turn: 30, most: 0.5, width: 72 },
      { order: 5, turn: 0, most: 0.8 },
    );
    const rows = [
      ['order', 'order', 1, 5],
      ['turn', 'turn', 30, 0],
      ['boxMost', 'most', 0.5, 0.8],
      ['boxWidth', 'width', 72, 200],
    ] as const;
    for (const [id, name, own, other] of rows) {
      show(Row, { adjusting, dial: adjusting.dialOf(id)! });
      const field = one<HTMLInputElement>(`[data-setting="${id}"] input`);
      // Only entered, and given Enter, nothing was written.
      field.focus();
      key('Enter', field);
      await settled();
      expect(said(name), id).toEqual({ b1: own, b2: other });
      say(field, field.value);
      await settled();
      expect(said(name), id).toEqual({ b1: own, b2: own });
      clear();
      project.undo();
      expect(said(name), id).toEqual({ b1: own, b2: other });
    }
  });

  it('all get what is chosen, also where the one that is selected has it already', async () => {
    const { adjusting, project, settled, said } = await both(
      {
        ...{ ground: '#ffffff', textStyle: 'quote', stands: 'end' },
        ...{ shape: 'square', around: 'shape', away: 5 },
      },
      {
        ...{ ground: '#000000', textStyle: 'poem', stands: 'start' },
        ...{ shape: 'round', around: 'none', away: 5 },
      },
    );
    const list = (value: string) => () => choose(one<HTMLSelectElement>('select'), value);
    const opened = (css: string) => () => {
      pressed(one('.face'));
      pressed(one(css));
    };
    const rows = [
      ['ground', 'ground', opened('[data-colour="#ffffff"]'), '#ffffff'],
      ['textStyle', 'textStyle', opened('[data-style-choice="quote"]'), 'quote'],
      ['standsInBox', 'stands', list('end'), 'end'],
      ['shape', 'shape', () => pressed(one('[data-shape="square"]')), 'square'],
      ['around', 'around', list('shape'), 'shape'],
    ] as const;
    for (const [id, name, does, is] of rows) {
      const before = said(name);
      show(Row, { adjusting, dial: adjusting.dialOf(id)! });
      does();
      await settled();
      clear();
      expect(said(name).b2, id).toBe(is);
      project.undo();
      expect(said(name), id).toEqual(before);
    }
  });

  it('are each as high as they are now, where they are no longer as high as their text', async () => {
    const { adjusting, project, pages, settled, said } = await both();
    core.more[1] = { ...core.more[1], height: 40 };
    const press = async () => {
      await pages.refresh(true);
      await settled();
      show(Row, { adjusting, dial: adjusting.dialOf('asContent')! });
      pressed(one('input'));
      await settled();
      clear();
    };
    await press();
    expect(said('height')).toEqual({ b1: 12, b2: 40 });
    project.undo();
    expect(said('height')).toEqual({});
    // One that is said to reach from the top to the foot is as high as that, and stays so.
    core.sides.b2.foot = 30;
    await press();
    expect(said('height')).toEqual({ b1: 12 });
  });

  it('stand each in the panel after its own, or before it, on a page that is folded', async () => {
    core.folds = [100, 200, 300];
    const { project, press, said } = await both({ panel: 1 }, { panel: 3 });
    await press('panel', 'more');
    expect(said('panel')).toEqual({ b1: 2, b2: 4 });
    project.undo();
    expect(said('panel')).toEqual({ b1: 1, b2: 3 });
    await press('panel', 'less');
    expect(said('panel')).toEqual({ b1: 0, b2: 2 });
  });

  it('stay each where it is, placed from other edges', async () => {
    const { adjusting, pages, settled, said } = await both();
    adjusting.fix('page', adjusting.dialOf('from')!);
    await settled();
    expect([said('from'), said('inner'), said('top')]).toEqual([
      { b1: 'page', b2: 'page' },
      { b1: 50, b2: 150 },
      { b1: 150, b2: 150 },
    ]);
    // Reset, they are placed from the margins again, and stay as well.
    await pages.refresh(true);
    await settled();
    adjusting.letGo(adjusting.dialOf('from')!);
    await settled();
    expect([said('from'), said('inner'), said('top')]).toEqual([
      { b1: undefined, b2: undefined },
      { b1: 0, b2: 100 },
      { b1: 100, b2: 100 },
    ]);
  });

  /** What is said of where each stands, how large it is and how it is turned. */
  const stand = ({ project }: Awaited<ReturnType<typeof both>>) =>
    Object.fromEntries(
      project
        .adjustmentsOf(PROJECT)
        .map(({ box, said: { carries: _, ...rest } }): [string, object] => [box!, rest]),
    );
  /** As the pages tell of the two once they are turned so: where they stand before that, and what is said of them. */
  const turned = async (set: Awaited<ReturnType<typeof both>>, b1: number, b2: number) => {
    const turns = { b1, b2 };
    const on = Object.entries(stand(set)).map(([name, said]) => {
      const turn = turns[name as 'b1' | 'b2'];
      return [name, { ...core.sides[name], ...said, turn }];
    });
    core.sides = Object.fromEntries(on);
    core.more = core.more.map((box) => ({ ...box, turn: turns[box.name as 'b1' | 'b2'] }));
    await set.pages.refresh(true);
    await set.settled();
  };

  it('are turned each about its own middle, with the room that it takes there, in one step of undo', async () => {
    const set = await both();
    const { adjusting, project, settled } = set;
    const before = stand(set);
    expect(adjusting.fix(90, adjusting.dialOf('turn')!)).toBe(true);
    await settled();
    // Both 12 high, their middles 95 and 250 across the page and 156 down it.
    const onSide = {
      b1: { turn: 90, inner: 39, width: 12, top: 61, height: 90 },
      b2: { turn: 90, inner: 194, width: 12, top: 6, height: 200 },
    };
    expect(stand(set)).toEqual(onSide);
    // Reset, each lies where it did.
    await turned(set, 90, 90);
    adjusting.letGo(adjusting.dialOf('turn')!);
    await settled();
    expect(stand(set)).toEqual({
      b1: { ...before.b1, height: 12 },
      b2: { ...before.b2, height: 12 },
    });
    project.undo();
    expect(stand(set)).toEqual(onSide);
    project.undo();
    expect(stand(set)).toEqual(before);
    // By any other angle they are turned where they stand.
    await turned(set, 0, 0);
    adjusting.fix(30, adjusting.dialOf('turn')!);
    await settled();
    expect(stand(set)).toEqual({
      b1: { ...before.b1, turn: 30 },
      b2: { ...before.b2, turn: 30 },
    });
  });

  it('are turned so also where the one that is selected stands on its side already', async () => {
    const set = await both();
    const { adjusting, settled } = set;
    await turned(set, -90, 0);
    adjusting.fix(90, adjusting.dialOf('turn')!);
    await settled();
    expect(stand(set)).toEqual({
      b1: { inner: 0, top: 100, width: 90, turn: 90 },
      b2: { turn: 90, inner: 194, width: 12, top: 6, height: 200 },
    });
  });

  it('lie each as it did, and go on past their sides, also before the pages have come with them turned', async () => {
    const set = await both({ turn: 89 }, { turn: 89 });
    const { adjusting, settled } = set;
    const { b1, b2 } = stand(set) as Record<string, object>;
    const turn = () => adjusting.dialOf('turn')!;
    core.waits = [];
    adjusting.ask(1, turn());
    await settled();
    expect(stand(set)).toMatchObject({
      b1: { turn: 90, height: 90 },
      b2: { turn: 90, height: 200 },
    });
    adjusting.ask(1, turn());
    await settled();
    const lying = (turn?: number) => ({
      b1: { ...b1, turn, height: 12 },
      b2: { ...b2, turn, height: 12 },
    });
    expect(stand(set)).toEqual(lying(91));
    adjusting.ask(-1, turn());
    await settled();
    adjusting.letGo(turn());
    await settled();
    expect(stand(set)).toEqual(lying());
  });

  it('that the design has lie as they did, each with its own room, once Rotation is reset', async () => {
    const { project, tides, pages, take, to, adjusting, settled } = await setUp();
    const at = (name: string) => `pages/text/boxes/${name}`;
    const own = { b1: { inner: 0, width: 90 }, b2: { inner: 100, width: 200 } };
    /** What is said of both: where each stands, how large it is and how it is turned. */
    const said = () => {
      const all = Object.entries(project.designSaid(PROJECT));
      const of = (name: string) =>
        all.flatMap(([path, so]) =>
          path.startsWith(at(name)) ? [[path.slice(at(name).length + 1), so]] : [],
        );
      const { carries: _, ...b1 } = Object.fromEntries(of('b1'));
      const { carries: __, ...b2 } = Object.fromEntries(of('b2'));
      return { b1, b2 };
    };
    const made = async () => {
      const now = said();
      const box = { carries: 'element' as const, said: tides, y: 150, height: 12, things: [] };
      const one = (name: 'b1' | 'b2'): MapBox => {
        const { inner, width } = own[name];
        const { turn = 0 } = now[name];
        return { ...box, name, path: at(name), x: 50 + inner, width, turn };
      };
      core.more = [one('b1'), one('b2')];
      const sides = (name: 'b1' | 'b2') => ({ turn: 0, top: 100, ...own[name], ...now[name] });
      core.sides = { b1: sides('b1'), b2: sides('b2') };
      await pages.refresh(true);
      await settled();
    };
    const carries = ['b1', 'b2'].map((name) => [`${at(name)}/carries`, { element: tides }]);
    sayDesignIn(project, PROJECT, Object.fromEntries(carries));
    await made();
    await take({ box: { name: 'b1', nth: 0 } });
    adjusting.through = {
      boxes: ['b1', 'b2'].map((name) => ({ page: 1, name, path: at(name), design: 'text' })),
    } as never;
    to('All boxes of “The tides”');
    adjusting.fix(90, adjusting.dialOf('turn')!);
    await settled();
    // Both 12 high, their middles 95 and 250 across the page and 156 down it.
    const onSide = {
      b1: { turn: 90, inner: 39, width: 12, top: 61, height: 90 },
      b2: { turn: 90, inner: 194, width: 12, top: 6, height: 200 },
    };
    expect(said()).toEqual(onSide);
    await made();
    adjusting.letGo(adjusting.dialOf('turn')!);
    await settled();
    expect(said()).toEqual({
      b1: { ...own.b1, top: 100, height: 12 },
      b2: { ...own.b2, top: 100, height: 12 },
    });
    project.undo();
    expect(said()).toEqual(onSide);
  });
});

describe('a text in a box of several pages', () => {
  const place = { x: 50, y: 10, width: 90, height: 12 };
  const path = 'pages/text/boxes/b1';
  /** A box of the design, taken, with what is said of it for all pages. */
  async function ofAll() {
    const set = await setUp();
    const { project, take, settled, to } = set;
    sayDesignIn(project, PROJECT, { [path]: { carries: 'nothing', width: 90, empty: true } });
    core.more = [{ name: 'b1', carries: 'nothing', path, things: [], ...place }];
    await settled();
    await take({ box: { name: 'b1', nth: 0 } });
    to('All pages');
    const said = () => {
      const { [path]: whole, ...more } = project.designSaid(PROJECT);
      const deeper = Object.entries(more).map(([one, value]) => [
        one.slice(path.length + 1),
        value,
      ]);
      return { ...(whole as object), ...Object.fromEntries(deeper) } as Record<string, unknown>;
    };
    return { ...set, said };
  }

  it('begins as the same on each where all of it has room in the box that is put there, and else goes on', async () => {
    for (const isFull of [false, true]) {
      const { project, tides, take, to, settled } = await setUp();
      const carries = { element: tides };
      const said = { carries, width: 90 };
      project.adjust(PROJECT, { on: 'box', box: 'b1', drawn: true, said });
      const box = { name: 'b1', carries: 'element' as const, said: tides, drawn: true, path };
      const { things } = map().boxes[0];
      core.more = [{ ...box, things, ...place }];
      core.full = () => (isFull ? ['b1'] : []);
      await settled();
      await take({ box: { name: 'b1', nth: 0 } });
      to('All pages');
      expect(project.designSaid(PROJECT)).toEqual({
        [`${path}/carries`]: carries,
        [`${path}/width`]: 90,
        ...(isFull ? {} : { [`${path}/same`]: true }),
      });
      close();
    }
  });

  it('is the same on each where it is new, and is made once it is said where new texts go', async () => {
    const { adjusting, project, said } = await ofAll();
    let made = '';
    const make = () => adjusting.containNew({}, { empty: true }, (id) => (made = id));
    expect(make()).toBeNull();
    adjusting.newTexts.asked!(null);
    expect([made, said().carries]).toEqual(['', 'nothing']);
    make();
    adjusting.newTexts.asked!({ name: 'Aside' });
    expect(project.node(project.pathTo(made).at(-2)!)?.title).toBe('Aside');
    expect(said()).toMatchObject({ carries: { element: made }, same: true });
    project.undo();
    expect(said()).toEqual({ carries: 'nothing', width: 90, empty: true });
  });

  it('is so where it was there already and has room, and else goes on, in one step of undo', async () => {
    const { adjusting, project, tides, settled, said } = await ofAll();
    core.full = () => (said().same ? ['b1'] : []);
    const done = adjusting.contain(tides);
    await settled();
    await done;
    expect(said().carries).toEqual({ element: tides });
    expect(said().same).toBeUndefined();
    project.undo();
    expect(said().carries).toBe('nothing');
    core.full = () => [];
    const again = adjusting.contain(tides);
    await settled();
    await again;
    expect(said()).toMatchObject({ carries: { element: tides }, same: true });
  });

  it('that has no room goes on in the box that it was given to, also where another is taken while the pages are made', async () => {
    const { adjusting, project, taking, tides, settled, said } = await ofAll();
    const other = 'pages/text/boxes/b2';
    sayDesignIn(project, PROJECT, { [other]: { carries: 'nothing', width: 40, empty: true } });
    core.more = [...core.more, { ...core.more[0], name: 'b2', path: other, y: 40 }];
    await settled();
    core.full = () => {
      if (!said().same) return [];
      taking.take({ page: 1, box: { name: 'b2', nth: 0 } });
      return ['b1'];
    };
    const done = adjusting.contain(tides);
    await settled();
    await done;
    expect(adjusting.now?.way.box?.name).toBe('b2');
    expect(said().carries).toEqual({ element: tides });
    expect(said().same).toBeUndefined();
    const ofOther = Object.entries(project.designSaid(PROJECT)).filter(([name]) =>
      name.startsWith(other),
    );
    expect(ofOther).toEqual([[other, { carries: 'nothing', width: 40, empty: true }]]);
  });
});

describe('the pages of an element', () => {
  it('its number is set by itself, of it alone, also where it is taken and not its name', async () => {
    const { project, tides, take, to, adjusting, settled } = await setUp();
    core.paths = { 'parts/together': 'parts/chapter/together' };
    const place = { element: tides, steps: ['name' as const] };
    const box = { x: 50, y: 50, width: 300, height: 14 };
    // The number, which came from no letter, before the words of the name.
    const words: MapLine['words'] = [
      [50, 8, 0, 0],
      [70, 80, 0, 9],
    ];
    const lines = [{ ...line(0, 9, 50), words }];
    core.things = [{ kind: 'text', place, style: 'heading', ...box, lines }];
    core.found = { page: 1 };
    await take({ over: 'element', element: tides });
    to('Only here');
    adjusting.fix('apart', adjusting.dialOf('setTogether')!);
    for (let i = 0; i < 4; i++) await settled();
    const said = project.designSaid(PROJECT);
    expect(said[`uses/#${tides}/page`]).toMatch(/^design-/);
    expect(project.adjustmentsOf(tides)).toMatchObject([{ said: { setTogether: 'apart' } }]);
    project.undo();
    expect(project.designSaid(PROJECT)).toEqual({});
  });

  it('its name is printed or not, of it alone as its menu says it, and of all like it in the design', async () => {
    const { project, tides, take, to, adjusting, settled, all } = await setUp();
    core.paths = { 'parts/named': 'parts/chapter/named' };
    await take({ over: 'element', element: tides });
    const named = () => adjusting.dialOf('named')!;
    const printed = () => project.node(tides)!.printed;
    to('Only here');
    const made = core.made.length;
    adjusting.fix(false, named());
    // What was just said goes along where it is to hold for more.
    to('In “Part One”');
    expect([printed(), all()]).toEqual([null, { part: { 'parts/chapter/named': false } }]);
    project.undo();
    expect([printed(), all()]).toEqual([false, {}]);
    await settled();
    // The pages are made with it at once.
    expect(core.made.length).toBeGreaterThan(made);
    await take({ over: 'element', element: tides });
    expect(adjusting.stands(named())).toMatchObject({ said: true, place: { name: 'Only here' } });
    adjusting.letGo(named());
    expect(printed()).toBeNull();
    project.undo();
    expect(printed()).toBe(false);
  });

  it('are said of it alone in the design of the document, as its own pages are', async () => {
    const { tides, take, to, adjusting, settled, all } = await setUp();
    core.paths = { 'uses/begins': 'uses/chapter/begins' };
    await take({ over: 'element', element: tides });
    to('Only here');
    adjusting.fix('right', adjusting.dialOf('usesBegins')!);
    await settled();
    expect(all()).toEqual({ everywhere: { [`uses/#${tides}/begins`]: 'right' } });
    // Taken again, it is shown where it is said.
    await take({ over: 'element', element: tides });
    expect(adjusting.place?.name).toBe('Only here');
    expect(adjusting.stands(adjusting.dialOf('usesBegins')!).said).toBe(true);
  });
});
