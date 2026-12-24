import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Block } from '$lib/api/text';
import type {
  AllAsked,
  AllTold,
  Laid,
  Laying,
  LookAsked,
  LookTold,
  MapBox,
  MapThing,
  PageMap,
  PageOf,
  PagesMade,
  Step,
} from '$lib/api/pages';
import { EditorState, type Transaction } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';

// What is done is followed, so with the browser's Svelte: the tests otherwise run with the
// server's, in which nothing is followed. What ties words is had by a view through its context,
// of which there is none here.
vi.mock('svelte', async () => ({
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  ...(await import('../../../../node_modules/svelte/src/index-client.js')),
  setContext: (_: unknown, value: unknown) => value,
}));
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../../node_modules/svelte/src/reactivity/index-client.js'),
);

/** The core, as far as what is done asks it: two pages laid by hand, with what stands on them. */
const core = {
  boxes: [] as MapBox[],
  /** The same of the second page, with its first letter. */
  second: {} as Partial<PageMap>,
  /** Whether the first page has a design of its own. */
  own: false,
  /** The first letter of the first page. */
  from: undefined as PageMap['from'],
  /** What was asked to be done to a page. */
  laid: [] as [page: number, what: Laying][],
  /** A text goes on from page to page on them. */
  runs: false,
};
const page: PageOf = {
  stamp: 1,
  width: 400,
  height: 600,
  label: '1',
  laid: { design: 'text', once: true },
};
const map = (number: number): PageMap => ({
  number,
  stamp: 1,
  left: false,
  design: 'text',
  margins: { inner: 50, outer: 50, top: 50, foot: 50 },
  boxes: number === 1 ? core.boxes : [],
  ...(number === 1 ? { from: core.from, own: core.own } : core.second),
});
vi.mock('$lib/api/pages', () => ({
  LACKING: 'lacking',
  pagesMake: async (): Promise<PagesMade> => {
    const laid = { ...page.laid!, ...(core.runs ? { runs: true } : {}) };
    return { pages: [{ ...page, laid }, page], single: false, trouble: [] };
  },
  pagesDrawn: async () => [],
  pagesMaps: async (_: string, numbers: number[]) => numbers.map(map),
  pagesFind: async () => null,
  pagesBoxes: async (_: string, id: string) =>
    core.boxes.filter((box) => box.said === id).map((box) => ({ ...box, page: 1 })),
  pagesLook: async (_: string, { style }: LookAsked): Promise<LookTold> => ({
    look: { font: 'Alpha', size: 10, lineSpacing: 14, align: 'justified' },
    path: `styles/${style}`,
  }),
  pagesAll: async (_: string, asked: AllAsked): Promise<AllTold> =>
    'page' in asked && asked.box
      ? { look: { width: 100, height: 50 }, path: `pages/text/boxes/${asked.box}` }
      : { look: { colours: { text: '#000000' } } },
  // Each thing that is done is told as another change of the design, as the core tells it.
  pagesLay: async (_: string, number: number, what: Laying): Promise<Laid> => {
    core.laid.push([number, what]);
    // One that is given a design has one of its own from then on.
    if (what.do === 'design')
      return { say: { [`pages/page-${what.id}`]: { own: true, based: what.name } }, page: number };
    return { say: { [`pages/${what.do}`]: 'laid' }, page: number };
  },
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
const { cleanType } = await import('$lib/project/model/changing/held-types');
const { writeBody } = await import('$lib/project/model/blocks');
const { inlineText } = await import('$lib/project/model/text');
const { has } = await import('$lib/i18n');
const { bodySchema } = await import('$lib/project/model/schema');
const { closeMenu, menuState } = await import('$lib/ui/menu.svelte');
const { keysFor, KEYS } = await import('$lib/shell/keys.svelte');
const { Adjusting } = await import('../adjusting.svelte');
const { layPage } = await import('../laying');
const { sayTogether, togetherSaid } = await import('../moving/apart');
const { Pages } = await import('../pages.svelte');
const { Taking } = await import('../taking.svelte');
const { GoingOn } = await import('../through/going-on.svelte');
const { Tying } = await import('../ties/tying.svelte');
const { tie } = await import('../ties/ties');
const { ACTIONS, actionOf, ADDS, HAS } = await import('./actions');
const { Doing } = await import('./doing.svelte');
const { putInPile } = await import('./pile');
const { THINGS } = await import('./things');
type ActionId = import('./actions').ActionId;
type Writes = import('./actions').Writes;
type Mark = import('../writing/marked').Mark;
type Telling = import('../told/telling.svelte').Telling;
type Thing = import('./things').Thing;
type Way = import('../ways').Way;

let close = () => {};
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  close();
  vi.useRealTimers();
});

/** An image, a table and an equation, as they stand in the second text after its first paragraph. */
const FIGURE: Block = {
  kind: 'figure',
  id: 'f',
  file: 'f',
  extension: 'png',
  name: '',
  alt: '',
  width: 100,
};
const TABLE: Block = {
  kind: 'table',
  id: 't',
  rows: [[{ content: [], colspan: 1, rowspan: 1, header: false }]],
  width: 0,
};
const EQUATION: Block = { kind: 'equation', id: 'e', tex: 'a = b' };
const BEGINS = {
  figure: { text: '@figure {count}.' },
  table: { text: '@table {count}.' },
  equation: { text: '({count})' },
};

/** A document of two texts, the second in a box of its own beside the first, and on its page the number of an element. */
async function setUp() {
  const project = new Project(null);
  project.begin('The sea');
  const one = project.addChild(PROJECT, { title: 'One', body: 'Twice a day the sea rises.' })!;
  const two = project.addChild(PROJECT, { title: 'Two', body: 'It falls again after.' })!;
  project.transact(() =>
    writeBody(project.fragment(two, 'body')!, [...project.blocksOf(two), FIGURE, TABLE, EQUATION]),
  );
  const type = cleanType({ id: 'essay', name: 'Essay' })!;
  project.holdType(PROJECT, { type, design: { captions: BEGINS } } as never);
  const text = (element: string, x: number): MapThing => ({
    kind: 'text',
    place: { element, steps: [{ block: 0 }] },
    style: 'text',
    x,
    y: 50,
    width: 100,
    height: 12,
    lines: [
      {
        x,
        y: 50,
        base: 60,
        width: 100,
        height: 12,
        words: [
          [x, 40, 0, 5],
          [x + 50, 40, 6, 11],
        ],
      },
    ],
  });
  const number: MapThing = {
    kind: 'text',
    place: { element: two, steps: ['number'] },
    style: 'heading-sign',
    x: 50,
    y: 400,
    width: 20,
    height: 12,
  };
  const thing = (kind: MapThing['kind'], block: number, style: string): MapThing => ({
    kind,
    place: { element: two, steps: [{ block }] },
    style,
    x: 200,
    y: 50 + 50 * block,
    width: 100,
    height: 30,
  });
  const [image, table, equation] = [
    thing('picture', 1, 'figure'),
    thing('table', 2, 'table'),
    thing('formula', 3, 'equation'),
  ];
  const box = (name: string, x: number, more: Partial<MapBox>): MapBox => ({
    name,
    carries: 'nothing',
    path: `pages/text/boxes/${name}`,
    x,
    y: 50,
    width: 100,
    height: 300,
    things: [],
    ...more,
  });
  Object.assign(core, {
    laid: [],
    runs: false,
    own: false,
    second: {},
    from: { element: one, steps: [{ block: 0 }], at: 0 },
    boxes: [
      box('text', 50, { carries: 'text', things: [text(one, 50)] }),
      box('side', 200, {
        carries: 'element',
        said: two,
        things: [text(two, 200), image, table, equation],
      }),
      box('number', 50, { carries: 'number', y: 400, height: 20, things: [number] }),
    ],
  });
  const pages = new Pages('left', project, PROJECT);
  const taking = new Taking(pages, project);
  const adjusting = new Adjusting(taking, pages, project, PROJECT);
  const goingOn = new GoingOn('left', pages, taking, adjusting, project, PROJECT, () => [1]);
  /** What is written in, as far as something is done with it: a text with the cursor in its first word, and what is marked there. */
  const steps = [{ block: 0 }];
  let state = EditorState.create({
    schema: bodySchema,
    doc: bodySchema.node('doc', null, [
      bodySchema.node('paragraph', null, [bodySchema.text('Twice a day the sea rises.')]),
    ]),
  });
  const written = {
    mark: null as Mark | null,
    across: false,
    head: { element: one, steps, at: 2 },
    copied: 0,
    text: () => state.doc,
  };
  const view = {
    get state() {
      return state;
    },
    dispatch: (tr: Transaction) => void (state = state.apply(tr)),
    focus: () => {},
    isDestroyed: false,
  } as unknown as EditorView;
  const writing: Writes = {
    get mark() {
      return written.mark;
    },
    get across() {
      return written.across;
    },
    head: written.head,
    copy: () => void written.copied++,
    word: () => ({ element: one, steps, from: 0, to: 5 }),
    line: () => ({ way: { ...paragraph, line }, map: map(1) }),
    with: (what) => {
      what(view);
      return true;
    },
    seen: () => ({ left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }),
    isOnMark: () => false,
    takeLine: () => {},
  };
  /** What was shown in the text. */
  const shown: unknown[] = [];
  const paragraph: Way = {
    page: 1,
    box: { name: 'text', nth: 0 },
    thing: { kind: 'text', place: { element: one, steps }, style: 'text' },
  };
  const line = { from: 0, to: 11, nth: 0 };
  let tying!: InstanceType<typeof Tying>;
  let doing!: InstanceType<typeof Doing>;
  close = $effect.root(() => {
    tying = new Tying(pages, taking, adjusting, { pointed: null } as Telling, project);
    doing = new Doing({
      project,
      at: PROJECT,
      pages,
      taking,
      adjusting,
      writing,
      tying,
      goingOn,
      pageNow: () => 2,
      lay: (n, what) => void layPage(project, PROJECT, 'left', n, what, pages.pages[n - 1]?.laid),
      add: () => {},
      write: () => {},
      press: async () => {},
      toText: (...what) => void shown.push(what),
    });
    pages.follow();
    taking.follow();
    tying.follow();
    goingOn.follow();
  });
  const settled = async () => {
    for (let i = 0; i < 6; i++) {
      flushSync();
      await vi.advanceTimersByTimeAsync(0);
    }
    flushSync();
  };
  await settled();
  /** The word of the first text that is taken, and a word of the other, as they are tied. */
  const at = (n: number) => ({ steps: [{ block: 0 }], at: n });
  const words = [
    { element: one, from: at(0), to: at(5) },
    { element: two, from: at(0), to: at(5) },
  ] as const;
  return {
    project,
    one,
    two,
    taking,
    adjusting,
    written,
    shown,
    tying,
    doing,
    settled,
    words,
    take: async (way: Way) => {
      await taking.take(way);
      await settled();
    },
    ways: {
      page: { page: 1 },
      paragraph,
      line: { ...paragraph, line },
      word: { ...paragraph, word: { from: 0, to: 5 } },
      box: { page: 1, box: { name: 'side', nth: 0 } },
      image: { page: 1, box: { name: 'side', nth: 0 }, thing: image },
      table: { page: 1, box: { name: 'side', nth: 0 }, table },
      cell: { page: 1, box: { name: 'side', nth: 0 }, table, cell: [0, 0] },
      equation: { page: 1, box: { name: 'side', nth: 0 }, thing: equation },
      number: { page: 1, box: { name: 'number', nth: 0 } },
    } satisfies Record<string, Way>,
    /** Something said before anything is done, a step of undo by itself. */
    before: (change: () => void) => {
      project.checkpoint();
      project.transact(change);
      project.checkpoint();
    },
    /** All that is said of the pages, as the project holds it, and what stands in the second text. */
    said: () => ({
      design: project.designSaid(PROJECT),
      text: project
        .blocksOf(two)
        .map((b) => (b.kind === 'paragraph' ? inlineText(b.content) : 'id' in b ? b.id : b.kind)),
      adjusted: [one, two].flatMap((id) =>
        project.adjustmentsOf(id).map(({ on, said }) => ({ on, said })),
      ),
    }),
  };
}
type There = Awaited<ReturnType<typeof setUp>>;

/** How something is come to that an action is done with, and what it changes in the project. */
interface Case {
  /** What there is before it: what is taken, a tie. */
  given: (there: There) => Promise<void> | void;
  /** What is done after it, where another press completes it. */
  then?: (there: There) => Promise<void> | void;
  /** What has changed in the project, or in what the action is of; undone where it is of the project. */
  changes: (there: There) => void;
  /** It changes nothing in the project. */
  nothing?: boolean;
}
const laid =
  (what: Laying['do'], page: number, more: Partial<Laying> = {}) =>
  ({ said }: There) => {
    expect(core.laid).toMatchObject([[page, { do: what, ...more }]]);
    expect(said().design).toEqual({ [`pages/${what}`]: 'laid' });
  };
const ofPage = (what: Laying['do']): Case => ({
  given: ({ take, ways }) => take(ways.page),
  changes: laid(what, 1),
});
const boxGone: Case = {
  given: ({ take, ways }) => take(ways.box),
  // Of this page alone, where it can be put back.
  changes: ({ said }) => expect(said().adjusted).toEqual([{ on: 'box', said: { here: 'out' } }]),
};
const tied = ({ project, before, words }: There) =>
  before(() => void tie(project, words[0], words[1]));

/** The switch *Caption*: what is taken stays taken, and pressed again the caption goes. */
const captionOf = (thing: 'image' | 'table' | 'equation', text: string[]): Case => ({
  given: ({ take, ways }) => take(ways[thing]),
  changes: ({ said, doing, project }) => {
    const is = () => doing.list().find((one) => one.id === 'caption')?.on;
    expect([said().text.slice(1), is()]).toEqual([text, true]);
    doing.run('caption');
    expect([said().text.slice(1), is()]).toEqual([['f', 't', 'e'], false]);
    project.undo();
  },
});
/** Shown in the text: a word where the cursor is, and what stands in the second text at its beginning. */
const inText = (
  thing: 'paragraph' | 'word' | 'image' | 'table' | 'equation' | 'cell',
  steps: Step[],
): Case => ({
  given: ({ take, ways }) => take(ways[thing]),
  changes: ({ shown, one, two }) => {
    const inFirst = thing === 'paragraph' || thing === 'word';
    const at = inFirst ? 2 : 0;
    expect(shown).toEqual([[{ element: inFirst ? one : two, steps }, at, at]]);
  },
  nothing: true,
});
const fieldIn = (thing: 'paragraph' | 'word'): Case => ({
  given: ({ take, ways }) => take(ways[thing]),
  then: () => {
    const items = menuState.current!.items.filter((item) => 'action' in item);
    (items[0] as { action(): void }).action();
    closeMenu();
  },
  changes: ({ written: now }) => expect(now.text().firstChild!.firstChild!.type.name).toBe('field'),
  nothing: true,
});

const CASES: Partial<Record<`${Thing} ${ActionId}`, Case>> = {
  // Where nothing is taken it is the page in view.
  'document add': { given: () => {}, changes: laid('after', 2) },
  'page add': ofPage('after'),
  'page addBefore': ofPage('before'),
  'page duplicate': ofPage('copy'),
  'page delete': ofPage('away'),
  'page earlier': { given: ({ take }) => take({ page: 2 }), changes: laid('move', 2, { to: 1 }) },
  'page later': { given: ({ take }) => take({ page: 1 }), changes: laid('move', 1, { to: 3 }) },
  'box delete': boxGone,
  // Another box is then asked for, and one that is empty is pressed: it comes after the first there.
  'box goOn': {
    given: async ({ doing, take, ways }) => {
      const bare = { ...core.boxes[1], name: 'bare', x: 320, carries: 'nothing' as const };
      core.boxes.push({ ...bare, said: undefined, things: [] });
      await doing.lent.pages.refresh(true);
      await take(ways.box);
    },
    then: async ({ doing, settled }) => {
      const { goingOn } = doing.lent;
      expect(doing.list().find((one) => one.id === 'goOn')?.on).toBe(true);
      expect(goingOn.open.map((one) => one.name)).toEqual(['bare']);
      goingOn.begin(1, { x: 330, y: 60 });
      await goingOn.end();
      await settled();
    },
    changes: ({ project, one, two, doing, taking }) => {
      const said = project.adjustmentsOf(one).map((of): [string, unknown] => [of.box!, of.said]);
      expect(Object.fromEntries(said)).toEqual({
        side: { textOrder: 1 },
        bare: { carries: { element: two }, textOrder: 2 },
      });
      expect([doing.lent.goingOn.from, taking.taken?.box?.name]).toEqual([null, 'bare']);
    },
  },
  'document captions': {
    given: () => {},
    changes: ({ said, doing }) => {
      expect(said().text.slice(1)).toEqual(['f', 'Figure . ', 'Table . ', 't', 'e', '()']);
      // All have one now.
      expect(doing.can('captions')).toBe(false);
    },
  },
  'image caption': captionOf('image', ['f', 'Figure . ', 't', 'e']),
  'table caption': captionOf('table', ['f', 'Table . ', 't', 'e']),
  'equation caption': captionOf('equation', ['f', 't', 'e', '()']),
  // It is the line that the cursor is on.
  'paragraph pageEnds': {
    given: ({ take, ways }) => take(ways.paragraph),
    changes: ({ said, doing }) => {
      expect(said().adjusted).toEqual([{ on: 'line', said: { pageEnds: true } }]);
      expect(doing.list().find((one) => one.id === 'pageEnds')?.on).toBe(true);
    },
  },
  'word copy': {
    given: async ({ take, ways, written: now }) => {
      const at = now.head;
      now.mark = { from: { ...at, at: 0 }, to: { ...at, at: 5 } };
      await take(ways.word);
    },
    changes: ({ written: now }) => expect(now.copied).toBe(1),
    nothing: true,
  },
  // What a field is to be is asked in a menu, and it comes where the cursor is.
  'paragraph field': fieldIn('paragraph'),
  'word field': fieldIn('word'),
  // Of a paragraph it is the word that the cursor is in.
  'paragraph tie': {
    given: ({ take, ways }) => take(ways.paragraph),
    then: ({ tying }) => tying.pressAt({ page: 1, x: 210, y: 55 }),
    changes: ({ said }) => expect(said().adjusted.map((one) => one.on)).toEqual(['tie', 'tie']),
  },
  'paragraph untie': {
    given: async (there) => {
      tied(there);
      await there.take(there.ways.paragraph);
    },
    changes: ({ said }) => expect(said().adjusted).toEqual([]),
  },
  'paragraph goToText': inText('paragraph', [{ block: 0 }]),
  'word goToText': inText('word', [{ block: 0 }]),
  'image goToText': inText('image', [{ block: 1 }]),
  'table goToText': inText('table', [{ block: 2 }]),
  'equation goToText': inText('equation', [{ block: 3 }]),
  'cell goToText': inText('cell', [{ block: 2 }, { cell: [0, 0] }, { block: 0 }]),
  'word tie': {
    given: ({ take, ways }) => take(ways.word),
    // It waits for a word in another text, which is then pressed.
    then: async ({ tying }) => {
      expect(tying.waiting).not.toBeNull();
      await tying.pressAt({ page: 1, x: 210, y: 55 });
    },
    changes: ({ said, tying }) => {
      expect(said().adjusted.map((one) => one.on)).toEqual(['tie', 'tie']);
      expect(tying.tie).not.toBeNull();
    },
  },
  'word untie': {
    given: async (there) => {
      tied(there);
      await there.take(there.ways.word);
    },
    changes: ({ said }) => expect(said().adjusted).toEqual([]),
  },
  'tie untie': {
    given: async (there) => {
      tied(there);
      there.tying.take(there.tying.ties[0].id);
      await there.settled();
    },
    changes: ({ said, tying }) => expect([said().adjusted, tying.tie]).toEqual([[], null]),
  },
  'number toName': {
    given: async ({ before, project, two, take, ways }) => {
      before(() => sayTogether(project, two, 'apart'));
      await take(ways.number);
    },
    changes: ({ project, two }) => expect(togetherSaid(project, two)).toBeNull(),
  },
  'number delete': {
    given: ({ take, ways }) => take(ways.number),
    changes: ({ said }) => expect(said().adjusted).toEqual([{ on: 'box', said: { here: 'out' } }]),
  },
};

/**
 * What the program cannot do yet, by the piece of the plan that brings it (step 4 in
 * `docs/plans/working-with-the-pages.md`). It stands in the table already, and is grey. **This list
 * may only grow shorter**: what is taken out of it gets its case above.
 */
const NOT_YET: Partial<Record<`${Thing} ${ActionId}`, 8 | 9 | 10>> = {
  'document paste': 8,
  'page copy': 8,
  'page paste': 8,
  'box cut': 8,
  'box copy': 8,
  'box paste': 8,
  'box front': 8,
  'box back': 8,
  'image cut': 8,
  'image copy': 8,
  'image paste': 8,
  'image delete': 8,
  'table cut': 8,
  'table copy': 8,
  'table paste': 8,
  'table delete': 8,
  'equation cut': 8,
  'equation copy': 8,
  'equation paste': 8,
  'equation delete': 8,
  'number cut': 8,
  'number copy': 8,
  'number paste': 8,
  'number front': 8,
  'number back': 8,
  'several cut': 8,
  'several copy': 8,
  'several paste': 8,
  'several delete': 8,
  'several front': 8,
  'several back': 8,
};

const table = THINGS.flatMap((thing) =>
  HAS[thing].map((id) => ({ thing, id, name: `${thing} ${id}` as const })),
);

describe('the table of what can be done', () => {
  it('has each action once, with a name and an icon, and its keys in the table of keys', () => {
    expect(new Set(table.map(({ name }) => name)).size).toBe(table.length);
    // Every action is of something.
    const used = new Set(table.map(({ id }) => id));
    expect(Object.keys(ACTIONS).filter((id) => !used.has(id as ActionId))).toEqual([]);
    const names = [
      ...Object.values(ACTIONS).map((one) => one.name),
      ...ADDS.flatMap(({ name, found }) => [name, found]),
    ];
    expect(names.filter((name) => !has(name))).toEqual([]);
    for (const id of Object.keys(ACTIONS) as ActionId[]) {
      const { keys } = actionOf(id);
      if (!keys) continue;
      expect(keysFor(keys)).not.toBe('');
      expect(KEYS.find((entry) => entry.id === keys)?.place).toBe('pages');
    }
  });

  it('has a case below for each, or says which piece of the plan brings it', () => {
    const [cased, lacking] = [Object.keys(CASES), Object.keys(NOT_YET)];
    const all: string[] = table.map(({ name }) => name);
    expect(all.filter((name) => !cased.includes(name) && !lacking.includes(name))).toEqual([]);
    expect(cased.filter((name) => lacking.includes(name))).toEqual([]);
    expect([...cased, ...lacking].filter((name) => !all.includes(name))).toEqual([]);
  });

  for (const { thing, id, name } of table) {
    const one = CASES[name];
    if (one)
      it(`${name}: is done, and one undo takes it back`, async () => {
        const there = await setUp();
        const { doing, project, said, settled } = there;
        await one.given(there);
        expect(doing.on.thing).toBe(thing);
        expect(doing.can(id)).toBe(true);
        const before = JSON.stringify(said());
        expect(doing.run(id)).toBe(true);
        await settled();
        await one.then?.(there);
        await settled();
        one.changes(there);
        if (one.nothing) return expect(JSON.stringify(said())).toBe(before);
        expect(JSON.stringify(said())).not.toBe(before);
        project.undo();
        expect(JSON.stringify(said())).toBe(before);
      });
    else
      it(`${name}: comes with piece ${NOT_YET[name]}, and is grey until then`, async () => {
        const { doing, ways } = await setUp();
        const way = ways[thing as keyof typeof ways] ?? null;
        expect(doing.can(id, { thing, way })).toBe(false);
        expect(doing.run(id, { thing, way })).toBe(false);
        // It is there all the same.
        expect(doing.list({ thing, way }).map((action) => action.id)).toContain(id);
      });
  }
});

describe('a box put elsewhere in the pile of its page', () => {
  it('is said for that page alone, with the letter that it begins with, in one step of undo', async () => {
    const { doing, project, one, said, settled } = await setUp();
    // What was said of the box there before stays.
    project.checkpoint();
    const from = { steps: [{ block: 0 }], at: 0 };
    project.adjust(one, { on: 'box', box: 'side', from, said: { away: 4 } });
    project.checkpoint();
    const before = JSON.stringify(said());
    expect(await putInPile(doing.lent, 1, 'side', 'text', true)).toBe(true);
    await settled();
    expect(said()).toMatchObject({
      design: {},
      adjusted: [{ on: 'box', said: { away: 4, order: -1 } }],
    });
    project.undo();
    expect(JSON.stringify(said())).toBe(before);
    expect(await putInPile(doing.lent, 1, 'side', 'text', false)).toBe(false);
  });

  it('is said in the design of a page that is laid by hand', async () => {
    const { doing, said, settled } = await setUp();
    core.own = true;
    await doing.lent.pages.refresh(true);
    await settled();
    await putInPile(doing.lent, 1, 'text', 'number', false);
    expect(said()).toMatchObject({ design: { 'pages/text/boxes/text/order': 1 }, adjusted: [] });
  });

  it('leaves the text as it goes through the boxes', async () => {
    const { doing, project, one } = await setUp();
    const [text, side, number] = core.boxes;
    core.boxes = [number, text, side, { ...side, name: 'then' }];
    await putInPile(doing.lent, 1, 'side', 'then', false);
    // The two are drawn the other way about, and the text of the element goes on as it did.
    const said = project.adjustmentsOf(one).map((of): [string, unknown] => [of.box!, of.said]);
    expect(Object.fromEntries(said)).toEqual({
      side: { order: 1, textOrder: 1 },
      then: { textOrder: 2 },
    });
  });
});

describe('what is done with what', () => {
  it('is told by what is taken: a line of its paragraph, and nothing of a kind', async () => {
    const { doing, take, ways } = await setUp();
    expect(doing.on.thing).toBe('document');
    const is = async (way: Way) => {
      await take(way);
      return doing.on.thing;
    };
    expect(await is(ways.line)).toBe('paragraph');
    expect(await is(ways.word)).toBe('word');
    expect(await is(ways.box)).toBe('box');
    expect(await is(ways.number)).toBe('number');
    expect(await is(ways.page)).toBe('page');
    expect(
      await is({ over: 'kind', kind: { id: 'quote', family: 'paragraph' }, page: 1 }),
    ).toBeNull();
    expect(doing.list()).toEqual([]);
  });

  it('is the same in a menu, with its keys, and in the keys', async () => {
    const { doing, take, ways, said, settled } = await setUp();
    await take(ways.box);
    const items = doing.items();
    expect(items.map((item) => 'label' in item && item.label)).toEqual(
      doing.list().map((one) => one.name),
    );
    expect(items.find((item) => 'label' in item && item.label === 'Delete')).toMatchObject({
      shortcut: 'Delete',
      disabled: false,
    });
    let here = false;
    const { 'pages-delete': key, 'pages-cut': cut } = doing.keys(() => here);
    expect(key.when!()).toBe(false);
    here = true;
    // What cannot be done leaves its key to others.
    expect([key.when!(), cut.when!()]).toEqual([true, false]);
    key.run(new KeyboardEvent('keydown'));
    await settled();
    expect(said().adjusted).toEqual([{ on: 'box', said: { here: 'out' } }]);
  });
});

describe('where what is said of a box applies', () => {
  it('is from its page on, where another box comes in its place; and on every page again', async () => {
    const { doing, project, one, two, adjusting, taking, take, settled } = await setUp();
    const { pages } = doing.lent;
    const aside = { ...core.boxes[1], name: 'aside', carries: 'nothing' as const, things: [] };
    core.second = {
      boxes: [aside],
      from: { element: two, steps: [{ block: 0 }], at: 0 },
    };
    project.sayDesign(PROJECT, { 'pages/text/boxes/aside': { carries: 'nothing', width: 100 } });
    await pages.refresh(true);
    await take({ page: 2, box: { name: 'aside', nth: 0 } });
    const names = () => adjusting.places.map((place) => place.name);
    expect(names()).toEqual(['This page', 'From here on', 'All pages']);
    expect(adjusting.place?.name).toBe('This page');
    adjusting.sayOfBox({ width: 80 });
    const before = project.designSaid(PROJECT);

    adjusting.choose(adjusting.places[1]);
    const said = project.adjustmentsOf(two).map((of) => [of.box, of.said.here]);
    const name = String(said.find(([, here]) => here === 'begins')?.[0]);
    expect(said).toContainEqual(['aside', 'stops']);
    expect(project.designSaid(PROJECT)).toMatchObject({
      [`pages/text/boxes/${name}/width`]: 80,
      [`pages/text/boxes/${name}`]: { carries: 'nothing', width: 100 },
    });
    // Once the pages have it, it is taken in the place of the other.
    core.second = { ...core.second, boxes: [{ ...aside, name }] };
    await settled();
    expect(taking.taken?.box?.name).toBe(name);
    project.undo();
    expect(project.designSaid(PROJECT)).toEqual(before);
    expect(project.adjustmentsOf(one)).toEqual([]);
  });
});

describe('where a box stands', () => {
  it('is said at the other side of the spine too, where it is at the same place on every page', async () => {
    const { project, adjusting, take, ways, said } = await setUp();
    const path = 'pages/text/left/boxes/side';
    project.sayDesign(PROJECT, { [`${path}/inner`]: 0 });
    await take(ways.box);
    adjusting.choose(adjusting.places.find((place) => place.name === 'All pages')!);
    adjusting.sayOfBox({ inner: 30, width: 120 });
    expect(said().design).toEqual({
      'pages/text/boxes/side/inner': 30,
      'pages/text/boxes/side/width': 120,
      // So far from the spine as brings its left edge to where it is on a page at the right.
      [`${path}/inner`]: 400 - 2 * 50 - 30 - 120,
    });
  });

  it('follows the text of its page, or is always on that, where the page alone has it', async () => {
    const { doing, project, adjusting, taking, take, settled } = await setUp();
    const { pages } = doing.lent;
    const drawn = { ...core.boxes[1], name: 'b1', carries: 'nothing' as const, drawn: true };
    core.boxes = [...core.boxes, { ...drawn, said: undefined, things: [] }];
    const [{ place }] = core.boxes[0].things;
    const from = { steps: place.steps, at: 0 };
    const kept = { carries: 'nothing', inner: 4, width: 90 };
    project.adjust(place.element!, { on: 'box', box: 'b1', drawn: true, from, said: kept });
    await pages.refresh(true);
    await take({ page: 1, box: { name: 'b1', nth: 0 } });
    expect(adjusting.follows).toEqual({ is: true, can: true });
    await adjusting.follow(false);
    await settled();
    // The page is laid by hand, and its own design says all of the box.
    const [[page, what]] = core.laid;
    expect([page, what.do]).toEqual([1, 'design']);
    const id = (what as { id: string }).id;
    expect(project.adjustmentsOf(place.element!)).toEqual([]);
    expect(project.designSaid(PROJECT)).toMatchObject({
      [`pages/page-${id}/boxes/b1`]: kept,
    });
    expect(taking.taken?.box?.name).toBe('b1');
  });
});

describe('a page added where a text goes on from page to page', () => {
  it('is asked for after this page or after the text, in the panel and in a menu', async () => {
    const { doing, take, ways, settled } = await setUp();
    await take(ways.page);
    expect(doing.asked('add')).toEqual([]);
    core.runs = true;
    await doing.lent.pages.refresh(true);
    await settled();
    const [heading, page, run, rule] = doing.items();
    expect(heading).toEqual({ kind: 'heading', label: 'Add page' });
    expect([page, run]).toMatchObject([{ label: 'After this page' }, { label: 'After “The sea”' }]);
    expect(rule).toEqual({ kind: 'separator' });
    if ('action' in run) run.action();
    await settled();
    expect(core.laid).toMatchObject([[1, { do: 'afterRun' }]]);
  });
});

describe('what a box contains', () => {
  it('can be a new element, made where new texts go, as one step of undo', async () => {
    const { project, adjusting, take, ways, said, settled } = await setUp();
    expect(adjusting.containNew()).toBeNull();
    await take(ways.box);
    const made = adjusting.containNew({ name: 'An owl' }, { same: true })!;
    await settled();
    expect(said().adjusted).toEqual([
      { on: 'box', said: { carries: { element: made }, same: true } },
    ]);
    const boxes = project.boxesOf(PROJECT)!;
    expect(project.node(made)?.title).toBe('An owl');
    expect(project.pathTo(made)).toEqual([PROJECT, boxes, made]);
    project.undo();
    expect(said().adjusted).toEqual([]);
    expect([project.node(made), project.boxesOf(PROJECT)]).toEqual([undefined, null]);
  });
});
