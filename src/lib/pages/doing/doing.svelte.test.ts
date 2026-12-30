import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Block } from '$lib/api/text';
import type {
  AllAsked,
  AllTold,
  Laid,
  Laying,
  LookAsked,
  LookTold,
  BoxSaid,
  MapBox,
  MapThing,
  PageMap,
  PageOf,
  PagesMade,
  Step,
} from '$lib/api/pages';
import { EditorState, TextSelection, type Transaction } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';
import type * as Y from 'yjs';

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
  /** What acts on the first page of what is said of a page alone, by its ids. */
  adjusted: [] as string[],
  /** What is said of a box besides how large it is, by its name. */
  looks: {} as Record<string, object>,
  /** There is the first page alone. */
  only: false,
  /** The second page is one that is left empty. */
  blank: false,
  none: false,
  /** A text goes on from page to page on them. */
  runs: false,
  /** The boxes in the design of a page that is made, as the core tells them. */
  made: {} as Record<string, object>,
  /** On which pages what boxes name stands, by its id. */
  boxed: {} as Record<string, [number, number]>,
  /** How often something was put on the clipboard of the system. */
  written: 0,
  /** The pages are being made until this is over. */
  making: null as Promise<void> | null,
  /** What lies on the clipboard of the system, and whether that can be read without a paste, as on Linux. */
  lies: null as DataTransfer | null,
  isRead: false,
};
/** The boxes of a page that is made, as the core tells them: what named something waits to be told what. */
const MADE = { side: { carries: { element: '' }, empty: true } };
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
    await core.making;
    const laid = { ...page.laid!, ...(core.runs ? { runs: true } : {}) };
    const first = { ...page, laid, adjusted: core.adjusted };
    const other = { ...page, laid: core.blank ? undefined : page.laid };
    const pages = core.none ? [] : core.only ? [first] : [first, other];
    return { pages, single: false, trouble: [], boxed: core.boxed };
  },
  pagesDrawn: async () => [],
  pagesMaps: async (_: string, numbers: number[]) => numbers.map(map),
  pagesFind: async () => null,
  pagesBoxes: async (_: string, id: string) =>
    core.boxes.filter((box) => box.said === id).map((box) => ({ ...box, page: 1 })),
  pagesLook: async (_: string, { style }: LookAsked): Promise<LookTold> => ({
    look: { font: 'Alpha', size: 10, lineSpacing: 14, align: 'justified', ...core.looks[style] },
    path: `styles/${style}`,
  }),
  pagesAll: async (_: string, asked: AllAsked): Promise<AllTold> =>
    'page' in asked && asked.box
      ? {
          look: { width: 100, height: 50, ...core.looks[asked.box] },
          path: `pages/text/boxes/${asked.box}`,
        }
      : { look: { colours: { text: '#000000' } } },
  // Each thing that is done is told as another change of the design, as the core tells it.
  pagesLay: async (_: string, number: number, what: Laying): Promise<Laid> => {
    core.laid.push([number, what]);
    // One that is given a design has one of its own from then on, called after what it was made with.
    if (what.do === 'design')
      return { say: { [`pages/page-${what.id}`]: { own: true, based: what.name } }, page: number };
    const page = { own: true, based: 'text', boxes: core.made };
    const made = what.do === 'copy' || what.do === 'after' ? page : 'laid';
    return { say: { [`pages/${what.do}`]: made }, page: number };
  },
  pagesStop: async () => {},
}));
vi.mock('$lib/shell/paste', async (original) => ({
  ...(await original<object>()),
  clipboardNow: async () => core.lies,
  get pastesThroughGtk() {
    return core.isRead;
  },
}));
vi.mock('$lib/files/pictures.svelte', async (original) => {
  const { pictures, ...rest } = await original<typeof import('$lib/files/pictures.svelte')>();
  const addBlob = async (_: Blob, name: string) => ({ hash: name, name, extension: 'png' });
  const none = { load: async () => {}, get: () => null };
  return { ...rest, pictures: Object.assign(pictures, { addBlob, ...none }) };
});
vi.mock('$lib/references/copying', async (original) => ({
  ...(await original<object>()),
  putWritten: async () => void core.written++,
}));
vi.mock('$lib/document/documents.svelte', async (original) => ({
  ...(await original<object>()),
  documents: {
    choice: () => ({ style: 'harvard', template: 'plain' }),
    choiceRead: async () => ({ style: 'harvard', template: 'plain' }),
    shownAt: () => undefined,
    styleOf: () => undefined,
    kindsOfTypes: [],
  },
  styleAsked: (_: unknown, style: string) => ({ style }),
}));

const { flushSync } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { placeForNew } = await import('$lib/document/boxes');
const { NewTexts } = await import('$lib/document/new-texts.svelte');
const { cleanType } = await import('$lib/project/model/changing/held-types');
const { writeBody } = await import('$lib/project/model/blocks');
const { setProject } = await import('$lib/editor/base/references.svelte');
const { hooksOf } = await import('$lib/editor/base/ui.svelte');
const { likeThis } = await import('$lib/numberings/like.svelte');
const { putting } = await import('$lib/numberings/putting.svelte');
const { paragraph: paragraphOf } = await import('$lib/project/model/text');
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
const { Moving } = await import('../moving/moving.svelte');
const { EditingPoints } = await import('../shapes/editing-points.svelte');
const { clip } = await import('./clip.svelte');
const { pasteOn } = await import('./copying');
const { ACTIONS, actionOf, ADDS, HAS } = await import('./actions');
const { Doing } = await import('./doing.svelte');
const { putInPile } = await import('./pile');
const { THINGS } = await import('./things');
const { wordsRead, wordsWritten } = await import('../fields/fields-text');
type LineOf = import('../writing/flow').LineOf;
type ActionId = import('./actions').ActionId;
type Writes = import('./lent').Writes;
type Mark = import('../writing/marked').Mark;
type Across = import('../moving/across').Across;
type Telling = import('../told/telling.svelte').Telling;
type Thing = import('./things').Thing;
type Way = import('../ways').Way;

/** What can be put into the line that a box prints itself. */
const LINE_FIELDS = [{ said: '{next}', name: 'Page of the next box' }];

let close = () => {};
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  close();
  clip.held = null;
  putting.end();
  likeThis.asked = null;
  setProject(null);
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
  rows: [
    [
      {
        content: [{ kind: 'paragraph', name: 'text', content: [], indent: 0 }],
        ...{ colspan: 1, rowspan: 1, header: false },
      },
    ],
  ],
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
  // It is said where new texts go, and not asked.
  placeForNew(project, PROJECT);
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
    {
      ...thing('table', 2, 'table'),
      cells: [
        { at: [0, 0] as [number, number], column: 0, x: 200, y: 150, width: 100, height: 30 },
      ],
    },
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
    made: MADE,
    runs: false,
    boxed: {},
    only: false,
    blank: false,
    none: false,
    adjusted: [],
    looks: {},
    written: 0,
    making: null,
    lies: null,
    isRead: false,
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
    inLine: null as LineOf | null,
    /** The cursor is in a box where nothing is written yet. */
    empty: false,
    head: { element: one, steps, at: 2 },
    copied: 0,
    pasted: 0,
    /** So many times the words beside a line were asked for. */
    annotated: 0,
    /** The first text is these words, some of which are selected. */
    select: (text: string, from: number, to: number) => {
      const words = paragraphOf([{ kind: 'text', text, marks: {} }]);
      project.transact(() => writeBody(project.fragment(one, 'body')!, [words]));
      const doc = bodySchema.node('doc', null, [
        bodySchema.node('paragraph', null, [bodySchema.text(text)]),
      ]);
      const selection = TextSelection.create(doc, 1 + from, 1 + to);
      state = EditorState.create({ schema: bodySchema, doc, selection });
    },
    /** The cursor is in the line that a box prints itself, which is in no element. */
    intoLine: () => {
      written.inLine = { element: null, part: 'line', onward: 0, box: 'side' };
      state = EditorState.create({ doc: wordsRead('More on ', LINE_FIELDS) });
    },
    text: () => state.doc,
  };
  const view = {
    get state() {
      return state;
    },
    dispatch: (tr: Transaction) => void (state = state.apply(tr)),
    focus: () => {},
    isDestroyed: false,
    editable: true,
  } as unknown as EditorView;
  setProject(project);
  hooksOf.set(view, { element: one, at: PROJECT } as never);
  const writing: Writes = {
    get mark() {
      return written.mark;
    },
    get across() {
      return written.across;
    },
    get inLine() {
      return written.inLine;
    },
    onward: () => null,
    paragraphs: { view, element: one },
    printed: { words: () => '', say: () => {}, fields: () => LINE_FIELDS },
    get empty() {
      return written.empty ? ({ page: 1, box: 'side' } as Writes['empty']) : null;
    },
    // It has a text then, with no letter in it.
    first: (text, then) => {
      expect(text).toBe('');
      written.empty = false;
      then?.();
    },
    head: written.head,
    copy: () => void written.copied++,
    paste: () => void written.pasted++,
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
  let moving!: InstanceType<typeof Moving>;
  let points!: InstanceType<typeof EditingPoints>;
  const turned: number[] = [];
  close = $effect.root(() => {
    tying = new Tying(pages, taking, adjusting, { pointed: null } as Telling, project);
    // The first page stands in the corner of the window, a pixel for each point.
    const across: Across = {
      at: (x, y) => ({ page: 1, x, y }),
      sheet: (x, y) => ({ x, y }),
      scale: () => 1,
      map: (n) => pages.mapNow(n),
      size: (n) => pages.pages[n - 1],
      scroller: () => undefined,
      hold: () => {},
    };
    moving = new Moving(project, PROJECT, pages, taking, adjusting, across);
    points = new EditingPoints(project, pages, taking, adjusting, moving);
    doing = new Doing({
      project,
      at: PROJECT,
      pages,
      taking,
      adjusting,
      writing,
      tying,
      goingOn,
      moving,
      points,
      pageNow: () => 2,
      middleOf: () => ({ x: 200, y: 300 }),
      show: () => {},
      toPage: () => {},
      turn: (way) => void turned.push(way),
      takeAllOn: () => {},
      lay: (n, what) => void layPage(project, PROJECT, 'left', n, what, pages.pages),
      numbers: { menu: () => false, selected: () => [] },
      annotate: () => void written.annotated++,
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
    moving,
    points,
    turned,
    settled,
    words,
    take: async (way: Way) => {
      await taking.take(way);
      await settled();
    },
    takeAll: async (...names: string[]) => {
      taking.takeAll(names.map((name) => ({ page: 1, box: { name, nth: 0 } })));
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
      numbers: [PROJECT, one].flatMap((id) => project.node(id)?.numberings.map((of) => of.numbers)),
      places: project
        .blocksOf(one)
        .flatMap((b) => (b.kind === 'paragraph' ? b.content : []))
        .flatMap((i, n) => (i.kind === 'place' ? [n] : [])),
      text: project
        .blocksOf(two)
        .map((b) => (b.kind === 'paragraph' ? inlineText(b.content) : 'id' in b ? b.id : b.kind)),
      cells: project
        .blocksOf(two)
        .flatMap((b) => (b.kind === 'table' ? b.rows.flat() : []))
        .map(({ content }) => content.map(({ kind }) => kind)),
      adjusted: [PROJECT, one, two].flatMap((id) =>
        project.adjustmentsOf(id).map(({ on, box, said }) => ({ on, box, said })),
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
    expect(Object.keys(said().design)).toEqual([`pages/${what}`]);
  };
const ofPage = (what: Laying['do']): Case => ({
  given: ({ take, ways }) => take(ways.page),
  changes: laid(what, 1),
});
/** Boxes of a design are taken out of this page alone, where they can be put back. */
const out =
  (...boxes: string[]): Case['changes'] =>
  ({ said }) => {
    const { design, adjusted } = said();
    const all = adjusted.map(({ box, said: of }) => [box, of]).sort();
    expect([design, all]).toEqual([{}, boxes.sort().map((box) => [box, { here: 'out' }])]);
  };
const boxGone: Case = { given: ({ take, ways }) => take(ways.box), changes: out('side') };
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
const fieldIn = (thing: 'paragraph' | 'word' | 'box'): Case => ({
  given: async ({ take, ways, doing, written: now }) => {
    await take(ways[thing]);
    // In a box it can be put only where the cursor waits for the first letter.
    if (thing === 'box') expect(doing.can('field')).toBe(false);
    now.empty = thing === 'box';
  },
  then: () => {
    const items = menuState.current!.items.filter((item) => 'action' in item);
    (items[0] as { action(): void }).action();
    closeMenu();
  },
  changes: ({ written: now }) => expect(now.text().firstChild!.firstChild!.type.name).toBe('field'),
  nothing: true,
});

/** A switch, which each press in a text then puts a number by; pressed again it is off. */
const placing = (thing: 'paragraph' | 'word'): Case => ({
  given: inBox(thing),
  changes: ({ said, doing, project, one }) => {
    const is = () => doing.list().find((of) => of.id === 'placeNumbers')?.on;
    expect([said().numbers, putting.on?.of.numbers, is()]).toEqual([['places'], 'places', true]);
    expect(putting.press({ element: one, steps: [{ block: 0 }], at: 6 })).toBe(true);
    expect(said().places).toEqual([1]);
    project.undo();
    doing.run('placeNumbers');
    expect([putting.on, is()]).toEqual([null, false]);
  },
});

/** With the cursor in the line that a box prints itself. */
const inLine = async ({ take, ways, written: now }: There) => {
  now.intoLine();
  await take(ways.box);
};

const wordsOf = (project: InstanceType<typeof Project>, id: string) =>
  project
    .blocksOf(id)
    .map((block) => (block.kind === 'paragraph' ? inlineText(block.content) : block.kind))
    .join(' ');
/** The words of the texts that stand in no text but in boxes, where new ones go. */
const made = ({ project }: There) => {
  const boxes = project.node(PROJECT)!.newTextsIn;
  return boxes ? (project.tree().children.get(boxes) ?? []).map((id) => wordsOf(project, id)) : [];
};
/** What is said of a box of a design on its page alone. */
const saidOf = ({ said }: There, name: string) =>
  (said().adjusted.find((one) => one.box === name)?.said ?? {}) as BoxSaid;
/** The boxes that were drawn on the pages, by what is said of them, the last in front. */
const drawn = ({ said }: There) =>
  said()
    .adjusted.map((one) => one.said)
    // Those on a page with no text are of the design that it has alone.
    .concat(Object.values(said().design).flatMap((one) => (one ? [one as BoxSaid] : [])))
    .flatMap((one) => ('carries' in one ? [one as BoxSaid] : []))
    .sort((a, b) => Number(a.order) - Number(b.order));

/** Copied: it is held, and nothing in the project is another. */
const copied = (given: Case['given'], is: 'box' | 'thing' | 'page'): Case => ({
  given,
  changes: () => {
    const { all, cut } = clip.held!;
    expect([Array.isArray(all) ? all[0].is : all.is, cut]).toEqual([is, false]);
    // An image, a table and an equation can be put into a text where one writes, too.
    expect(core.written).toBe(is === 'thing' ? 1 : 0);
  },
  nothing: true,
});
const cutOf = (given: Case['given'], gone: Case['changes']): Case => ({
  given,
  changes: (there) => {
    expect(clip.held?.cut).toBe(true);
    gone(there);
  },
});
/** Put there again, once it was copied: what was put there is seen by `there`. */
const pasted = (given: (there: There) => Promise<void> | void, there: Case['changes']): Case => ({
  given: async (all) => {
    await given(all);
    all.doing.run('copy');
    await all.settled();
  },
  changes: there,
});
const inBox =
  (thing: keyof There['ways']) =>
  ({ take, ways }: There) =>
    take(ways[thing]);
const both = ({ takeAll }: There) => takeAll('side', 'number');
const frontOf =
  (names: string[]): Case['changes'] =>
  ({ said }) => {
    const orders = said().adjusted.map(({ said: of }) => (of as BoxSaid).order);
    expect(orders).toHaveLength(names.length);
  };
const texts =
  (...left: string[]): Case['changes'] =>
  ({ said }) =>
    expect(said().text.slice(1)).toEqual(left);
/** An image, a table or an equation that is put where one is selected in a text is in that once more, right after it. */
const twice =
  (id: string): Case['changes'] =>
  (there) => {
    const { text } = there.said();
    const after = text[text.indexOf(id) + 1];
    expect([text.length, drawn(there)]).toEqual([5, []]);
    expect(['f', 't', 'e'].includes(after)).toBe(false);
  };
/** Where one writes what is pasted goes into the text, as the key has it. */
const pastedIn = (thing: 'paragraph' | 'word'): Case => ({
  given: inBox(thing),
  then: async ({ settled }) => settled(),
  changes: ({ written: now }) => expect(now.pasted).toBe(1),
  nothing: true,
});

/** A point of a shape by its key, dragged so far. */
const drag = ({ points }: There, run: number, nth: number, [x, y]: [number, number]) => {
  points.press(
    new MouseEvent('pointerdown') as PointerEvent,
    { what: 'point', of: { run, nth } },
    1,
  );
  const at = { clientX: x, clientY: y };
  window.dispatchEvent(new MouseEvent('pointermove', at));
  window.dispatchEvent(new MouseEvent('pointerup', at));
};
const TRIANGLE = {
  runs: [
    {
      points: [
        { x: 0.5, y: 0 },
        { x: 1, y: 1 },
        { x: 0, y: 1 },
      ],
    },
  ],
};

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
      goingOn.begin(1, { x: 330, y: 60 }, false);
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
  // A point is then dragged, and the box is as large as the shape has become.
  'box points': {
    given: async ({ take, ways }) => {
      core.boxes[1] = { ...core.boxes[1], ground: '#cccccc' };
      core.looks.side = { shape: 'square', corners: 0, inner: 150, top: 0, height: 300 };
      await take(ways.box);
    },
    then: async (there) => {
      expect(there.points.on).toBe(true);
      drag(there, 0, 1, [100, 0]);
      await there.settled();
    },
    changes: ({ said }) => {
      const [{ said: of }] = said().adjusted;
      expect(of).toEqual({
        inner: 150,
        width: 200,
        shape: {
          runs: [
            {
              points: [
                { x: 0, y: 0 },
                { x: 1, y: 0 },
                { x: 0.5, y: 1 },
                { x: 0, y: 1 },
              ],
            },
          ],
        },
      });
    },
  },
  // An image stays where it is, and its points within it.
  'image points': {
    given: async ({ take, ways }) => {
      core.looks.figure = { shape: TRIANGLE };
      await take(ways.image);
    },
    then: async (there) => {
      drag(there, 0, 0, [90, -40]);
      await there.settled();
    },
    changes: ({ said }) => {
      const { runs } = said().adjusted[0].said.shape as typeof TRIANGLE;
      expect(runs[0].points).toEqual([
        { x: 1, y: 0 },
        { x: 1, y: 1 },
        { x: 0, y: 1 },
      ]);
    },
  },
  'page copy': copied(inBox('page'), 'page'),
  // It comes after the page, with a copy of the text that stood in a box of it.
  'page paste': pasted(inBox('page'), (there) => {
    expect(core.laid.map(([page, what]) => [page, what.do])).toEqual([
      [1, 'copy'],
      [1, 'after'],
    ]);
    const { project, two } = there;
    const [page] = Object.values(there.said().design) as { boxes: Record<string, BoxSaid> }[];
    const { element } = page.boxes.side.carries as { element: string };
    expect(element).not.toBe(two);
    expect([made(there), wordsOf(project, element)]).toEqual([
      [wordsOf(project, two)],
      wordsOf(project, two),
    ]);
  }),
  // Where nothing is taken it comes on the page in view.
  'document paste': pasted(
    async ({ take, ways, doing, settled, taking }) => {
      await take(ways.number);
      doing.run('copy');
      await settled();
      taking.letGo();
    },
    (there) => expect(drawn(there)).toMatchObject([{ carries: 'number' }]),
  ),
  'box cut': cutOf(inBox('box'), out('side')),
  'box copy': copied(inBox('box'), 'box'),
  'box paste': pasted(inBox('box'), (there) => {
    const { project, two } = there;
    const [box] = drawn(there);
    const { element } = box.carries as { element: string };
    expect([element === two, wordsOf(project, element)]).toEqual([false, wordsOf(project, two)]);
    // A little aside from the other, and in front of all.
    expect([box.inner, box.top]).toEqual([168, 18]);
  }),
  'box front': { given: inBox('box'), changes: frontOf(['side']) },
  'box back': { given: inBox('box'), changes: frontOf(['side']) },
  'image cut': cutOf(inBox('image'), texts('t', 'e')),
  'image copy': copied(inBox('image'), 'thing'),
  'image paste': pasted(inBox('image'), twice('f')),
  'image delete': { given: inBox('image'), changes: texts('t', 'e') },
  'table cut': cutOf(inBox('table'), texts('f', 'e')),
  'table copy': copied(inBox('table'), 'thing'),
  'table paste': pasted(inBox('table'), twice('t')),
  'table delete': { given: inBox('table'), changes: texts('f', 'e') },
  'equation cut': cutOf(inBox('equation'), texts('f', 't')),
  'equation copy': copied(inBox('equation'), 'thing'),
  'equation paste': pasted(inBox('equation'), twice('e')),
  'equation delete': { given: inBox('equation'), changes: texts('f', 't') },
  'number cut': cutOf(inBox('number'), out('number')),
  'paragraph paste': pastedIn('paragraph'),
  'word paste': pastedIn('word'),
  'cell paste': {
    given: async ({ take, ways, doing, settled }) => {
      await take(ways.image);
      doing.run('copy');
      await settled();
      await take(ways.cell);
    },
    changes: ({ project, two }) => {
      const [, , table] = project.blocksOf(two);
      const [[cell]] = table.kind === 'table' ? table.rows : [[]];
      expect(cell.content).toMatchObject([{ kind: 'figure', file: 'f' }]);
    },
  },
  'number copy': copied(inBox('number'), 'box'),
  'number paste': pasted(inBox('number'), (there) =>
    expect(drawn(there)).toMatchObject([{ carries: 'number' }]),
  ),
  'number front': {
    given: async ({ take, ways }) => {
      core.boxes = [core.boxes[2], ...core.boxes.slice(0, 2)];
      await take(ways.number);
    },
    changes: frontOf(['number']),
  },
  'number back': { given: inBox('number'), changes: frontOf(['number']) },
  'several cut': cutOf(both, out('side', 'number')),
  'several copy': copied(both, 'box'),
  'several paste': pasted(both, (there) => {
    const [first, second] = drawn(there);
    expect([first.carries, second.carries]).toEqual([{ element: expect.any(String) }, 'number']);
    // They stand to each other as they did.
    expect([first.inner! - second.inner!, second.top! - first.top!]).toEqual([150, 350]);
  }),
  'several delete': { given: both, changes: out('side', 'number') },
  'several front': { given: ({ takeAll }) => takeAll('text', 'side'), changes: frontOf(['', '']) },
  'several back': { given: both, changes: frontOf(['', '']) },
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
  'onward field': {
    ...fieldIn('word'),
    given: inLine,
    changes: ({ written: now }) => expect(wordsWritten(now.text())).toMatch('{next}'),
  },
  'onward copy': {
    given: async (there) => {
      const { written: now } = there;
      const at = { element: null, steps: [{ onward: 0 }] };
      now.mark = { from: { ...at, at: 0 }, to: { ...at, at: 4 } };
      await inLine(there);
    },
    changes: ({ written: now }) => expect(now.copied).toBe(1),
    nothing: true,
  },
  'box field': fieldIn('box'),
  // Where the cursor is: at the beginning, of a numbering that is made for the element since it has none.
  'paragraph insertNumber': {
    given: inBox('paragraph'),
    changes: ({ said }) => expect([said().numbers, said().places]).toEqual([['places'], [0]]),
  },
  // A number that was typed is what is made one, with the signs about it.
  'word insertNumber': {
    given: async ({ take, ways, written: now }) => {
      now.select('See [12] there', 4, 8);
      await take(ways.word);
    },
    changes: ({ said, project, one }) => {
      expect(said().places).toEqual([1]);
      expect(wordsOf(project, one)).not.toMatch('12');
    },
  },
  'paragraph placeNumbers': placing('paragraph'),
  'word placeNumbers': placing('word'),
  'paragraph annotation': {
    given: inBox('paragraph'),
    changes: ({ written: now }) => expect(now.annotated).toBe(1),
    nothing: true,
  },
  'word likeThis': {
    given: async ({ take, ways, written: now, doing }) => {
      await take(ways.word);
      expect(doing.can('likeThis')).toBe(false);
      now.select('See [12] there', 4, 8);
      await take(ways.word);
    },
    changes: ({ one }) =>
      expect(likeThis.asked).toMatchObject({ element: one, at: PROJECT, typed: { number: '12' } }),
    nothing: true,
  },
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
  'number delete': { given: ({ take, ways }) => take(ways.number), changes: out('number') },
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
      // What is an item of a menu of the text too has the key that it has there, which the editor takes.
      const place = id === 'insertNumber' ? 'writing' : 'pages';
      expect(KEYS.find((entry) => entry.id === keys)?.place).toBe(place);
    }
  });

  it('has a case below for each', () => {
    expect(Object.keys(CASES).sort()).toEqual(table.map(({ name }) => name).sort());
  });

  for (const { thing, id, name } of table)
    it(`${name}: is done, and one undo takes it back`, async () => {
      const one = CASES[name]!;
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
    const { 'pages-delete': key, 'pages-paste': paste } = doing.keys(() => here);
    expect(key.when!()).toBe(false);
    here = true;
    // What cannot be done leaves its key to others: nothing is held to be put there.
    expect([key.when!(), paste.when!()]).toEqual([true, false]);
    key.run(new KeyboardEvent('keydown'));
    await settled();
    expect(said().adjusted).toEqual([{ on: 'box', box: 'side', said: { here: 'out' } }]);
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

describe('a page added while one that is left empty is in view', () => {
  it('comes after the nearest page before that, where the empty one stood', async () => {
    const { doing, settled } = await setUp();
    core.blank = true;
    await doing.lent.pages.refresh(true);
    await settled();
    for (const on of [doing.on, { thing: 'page' as const, way: { page: 2 } }]) {
      expect(doing.can('add', on)).toBe(true);
      doing.run('add', on);
      expect(core.laid.at(-1)).toMatchObject([1, { do: 'after' }]);
    }
    // Nothing else is done to it.
    expect(doing.can('duplicate', { thing: 'page', way: { page: 2 } })).toBe(false);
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

describe('a document that has no pages, as the writer deleted them', () => {
  it('can be given one, and nothing else is done there', async () => {
    const { doing, taking, settled } = await setUp();
    core.none = true;
    await doing.lent.pages.refresh(true);
    await settled();
    expect([doing.lent.pages.hasNone, taking.taken]).toEqual([true, null]);
    expect(
      doing
        .list()
        .filter(({ can }) => can)
        .map(({ id }) => id),
    ).toEqual(['add', 'captions']);
    doing.run('add');
    await settled();
    expect(core.laid).toMatchObject([[expect.any(Number), { do: 'after' }]]);
  });
});

describe('the box of the main text', () => {
  it('is deleted with others: the page is laid by hand, and keeps what was said of what stays there', async () => {
    const there = await setUp();
    const { doing, project, one, said, settled, takeAll, before } = there;
    const from = { steps: [{ block: 0 }], at: 0 };
    before(() => project.adjust(one, { on: 'box', box: 'side', from, said: { away: 4 } }));
    await takeAll('text', 'number');
    const was = JSON.stringify(said());
    expect(doing.can('delete')).toBe(true);
    doing.run('delete');
    await settled();
    const [[, what]] = core.laid;
    expect(what).toMatchObject({ do: 'design', name: 'text' });
    const boxes = `pages/page-${what.do === 'design' ? what.id : ''}/boxes`;
    expect(said().design).toMatchObject({
      ...{ [`${boxes}/text`]: null, [`${boxes}/number`]: null },
      [`${boxes}/side/away`]: 4,
    });
    expect(said().adjusted).toEqual([]);
    project.undo();
    expect(JSON.stringify(said())).toBe(was);
  });

  it('is not selected on the page that its text comes to, once it is deleted', async () => {
    const { doing, take, taking, settled } = await setUp();
    await take({ page: 1, box: { name: 'text', nth: 0 } });
    doing.run('delete');
    await settled();
    expect(core.laid).toHaveLength(1);
    expect(taking.taken).toBeNull();
  });

  it('is deleted with all others of the only page for those that come, too', async () => {
    const { doing, said, settled, takeAll } = await setUp();
    core.only = true;
    await doing.lent.pages.refresh(true);
    await settled();
    await takeAll('text', 'side', 'number');
    doing.run('delete');
    await settled();
    const gone = ['text', 'side', 'number'].map((name) => [`pages/text/boxes/${name}`, null]);
    expect([said().design, said().adjusted]).toEqual([Object.fromEntries(gone), []]);
  });

  it('leaves a box that begins there, and one that ends there, as they were', async () => {
    const { doing, project, one, two, said, settled, takeAll, before } = await setUp();
    const from = { steps: [{ block: 0 }], at: 0 };
    before(() => {
      const say = (box: string, here: string) =>
        project.adjust(one, { on: 'box', box, from, said: { here } })!;
      core.adjusted = [say('side', 'begins'), say('number', 'ends')];
    });
    // As the design has it.
    before(() =>
      project.sayDesign(PROJECT, { 'pages/text/boxes/side': { carries: { element: two } } }),
    );
    await doing.lent.pages.refresh(true);
    await settled();
    await takeAll('text');
    doing.run('delete');
    await settled();
    // The letter goes on to the next page, where it begins for those after: this page has it by itself.
    const own = Object.entries(said().design).filter(([path]) =>
      /^pages\/page-.*\/boxes\/b/.test(path),
    );
    expect(own.map(([, box]) => box)).toEqual([{ carries: { element: two } }]);
    const marks = said().adjusted.map(({ box, said: of }) => [box, of.here]);
    expect(Object.fromEntries(marks)).toEqual({ side: 'begins', number: 'stops' });
  });

  it('leaves what is said of them by the number of the page, which has that still', async () => {
    const { doing, project, said, settled, takeAll, before } = await setUp();
    before(() => {
      const say = (box: string, here: string) =>
        project.adjust(PROJECT, { on: 'box', box, said: { here, onPage: 1 } })!;
      core.adjusted = [say('side', 'begins'), say('number', 'ends')];
    });
    const was = said().adjusted;
    await doing.lent.pages.refresh(true);
    await settled();
    await takeAll('text');
    doing.run('delete');
    await settled();
    expect(said().adjusted).toEqual(was);
    expect(Object.keys(said().design).filter((path) => /\/boxes\/b/.test(path))).toEqual([]);
  });
});

describe('what lies on the clipboard of the system as something is cut on the pages', () => {
  /** An image that is copied in another program. */
  const copyElsewhere = (name: string) => {
    const files = [new File(['a'], name, { type: 'image/png' })];
    core.lies = { files, types: ['Files'], getData: () => '' } as unknown as DataTransfer;
  };
  const leaveWindow = () => window.dispatchEvent(new FocusEvent('blur'));
  /** As a menu opens, or the panel is pressed. */
  const leaveElement = () => {
    const button = document.body.appendChild(document.createElement('button'));
    button.focus();
    button.blur();
    button.remove();
  };
  /** A box is cut while an image lies there that was copied before; `pasted` puts what there is, and tells of all that was put. */
  const cut = async (isRead: boolean) => {
    const there = await setUp();
    const { take, ways, doing, settled, project } = there;
    Object.assign(clip, { isOlder: true, sign: undefined });
    core.isRead = isRead;
    copyElsewhere('Harbour.png');
    await take(ways.box);
    doing.run('cut');
    await settled();
    await take(ways.page);
    /** What the elements have that boxes contain. */
    const texts = () =>
      drawn(there).map((box) => {
        const { element } = box.carries as { element: string };
        const [block] = project.blocksOf(element);
        return block.kind === 'figure' ? block.name : wordsOf(project, element);
      });
    const pasted = async () => {
      doing.run('paste');
      await settled();
      return texts().sort();
    };
    return { ...there, pasted };
  };
  const BOX = 'It falls again after. figure table equation';

  it('is not pasted in the place of that, also where a menu was opened or the window was left', async () => {
    const { pasted } = await cut(true);
    leaveElement();
    expect(await pasted()).toEqual([BOX]);
    leaveWindow();
    expect(await pasted()).toEqual([BOX, BOX]);
    // What is copied after it is, and stays what is pasted.
    copyElsewhere('Beach.png');
    leaveWindow();
    expect(await pasted()).toEqual(['Beach.png', BOX, BOX]);
    leaveElement();
    expect(await pasted()).toEqual(['Beach.png', 'Beach.png', BOX, BOX]);
  });

  it('is not pasted in the place of that where a menu was opened, also where it cannot be read', async () => {
    const { pasted } = await cut(false);
    leaveElement();
    expect(await pasted()).toEqual([BOX]);
    copyElsewhere('Beach.png');
    leaveWindow();
    expect(await pasted()).toEqual(['Beach.png', BOX]);
  });

  it('is pasted where it is copied once more in a text of the window, but not by a key that copies nothing', async () => {
    const { pasted } = await cut(true);
    const text = document.body.appendChild(document.createElement('p'));
    const copy = () => text.dispatchEvent(new Event('copy', { bubbles: true, cancelable: true }));
    copy();
    expect(await pasted()).toEqual([BOX]);
    // An editor writes the clipboard itself.
    text.addEventListener('copy', (event) => event.preventDefault());
    copy();
    expect(await pasted()).toEqual(['Harbour.png', BOX]);
    text.remove();
  });
});

describe('what is held', () => {
  const again = async ({ doing, settled }: There) => {
    doing.run('paste');
    await settled();
  };

  it('is the same text again where it was cut, and a copy of it after that', async () => {
    const there = await setUp();
    const { take, ways, doing, settled, project, two } = there;
    await take(ways.box);
    doing.run('cut');
    await settled();
    await take(ways.page);
    await again(there);
    const elements = () => drawn(there).map((box) => (box.carries as { element: string }).element);
    expect(elements()).toEqual([two]);
    await again(there);
    expect(elements()).toHaveLength(2);
    expect(new Set(elements()).size).toBe(2);
    expect(made(there)).toEqual([wordsOf(project, two)]);
    // Undone, what was put there last is held as it was before: a copy, and with that undone too what was cut.
    project.undo();
    await again(there);
    expect(new Set(elements()).size).toBe(2);
    project.undo();
    project.undo();
    expect(elements()).toEqual([]);
    await again(there);
    expect(elements()).toEqual([two]);
    expect(made(there)).toEqual([]);
  });

  it('is the same text also where that had none of it in the box, which another box has', async () => {
    const there = await setUp();
    const { take, ways, doing, settled, two } = there;
    const [, side] = core.boxes;
    core.boxes[1] = { ...side, things: [], empty: true } as MapBox;
    core.boxes.push({ ...side, name: 'more', x: 320 });
    core.boxed = { [two]: [1, 1] };
    await doing.lent.pages.refresh(true);
    await take(ways.box);
    doing.run('cut');
    await settled();
    await take(ways.page);
    await again(there);
    expect(drawn(there)).toMatchObject([{ carries: { element: two } }]);
    expect(made(there)).toEqual([]);
  });

  it('is the same text also where another box has it that it did not come to, and a copy after that', async () => {
    const there = await setUp();
    const { take, ways, doing, settled, project, two } = there;
    const [, side] = core.boxes;
    core.boxes.push({ ...side, name: 'more', x: 320, things: [], empty: true } as MapBox);
    core.boxed = { [two]: [1, 1] };
    await doing.lent.pages.refresh(true);
    await take(ways.box);
    doing.run('cut');
    await settled();
    await take(ways.page);
    await again(there);
    expect(drawn(there)).toMatchObject([{ carries: { element: two } }]);
    expect(made(there)).toEqual([]);
    await again(there);
    expect(made(there)).toEqual([wordsOf(project, two)]);
  });

  it('has a text that goes through more boxes come last in the copy, where they say their order', async () => {
    const there = await setUp();
    const { take, ways, doing, settled, two } = there;
    core.boxes.push({ ...core.boxes[1], name: 'more', x: 320, order: 9 });
    core.looks = { side: { textOrder: 2 }, more: { textOrder: 1 } };
    await doing.lent.pages.refresh(true);
    await take(ways.box);
    doing.run('copy');
    await settled();
    await again(there);
    expect(drawn(there)).toMatchObject([{ carries: { element: two }, textOrder: 3 }]);
    // Where they say none it is by the pile, in which it lies in front.
    core.looks = {};
    await again(there);
    expect(
      drawn(there)
        .map((box) => box.textOrder)
        .sort(),
    ).toEqual([3, undefined]);
  });

  it('is the same image again where it was cut, with what was said of it, and a copy of it after that', async () => {
    const there = await setUp();
    const { take, ways, doing, settled, project, said, two, before } = there;
    const at = { steps: [{ block: 1 }], at: 0 };
    const turned = { on: 'picture' as const, from: at, said: { turn: 10 } };
    before(() => void project.adjust(two, turned));
    const picture = () => project.adjustmentsOf(two).filter((one) => one.on === 'picture');
    await take(ways.image);
    doing.run('cut');
    await settled();
    expect([said().text.slice(1), picture()]).toEqual([['t', 'e'], []]);
    await take(ways.page);
    await again(there);
    // It has a box of its own, with an element that has it and nothing else.
    expect(said().text).not.toContain('f');
    const has = () =>
      drawn(there).map((one) => {
        const { element } = one.carries as { element: string };
        const [block] = project.blocksOf(element);
        return { element, id: 'id' in block ? block.id : '' };
      });
    const [{ element, id }] = has();
    expect(id).toBe('f');
    const of = (id: string) => project.adjustmentsOf(id).filter((one) => one.on === 'picture');
    expect(of(element)).toMatchObject([{ said: { turn: 10 } }]);
    // What was put there again is a copy, and nothing of what was said of the first is said of it.
    await again(there);
    const copies = has().filter((one) => one.id !== 'f');
    expect([has().length, copies.map((one) => of(one.element))]).toEqual([2, [[]]]);
    project.undo();
    project.undo();
    expect([said().text.slice(1), picture()]).toEqual([['t', 'e'], []]);
    project.undo();
    expect([said().text.slice(1), picture().length]).toEqual([['f', 't', 'e'], 1]);
  });

  it('is an image that had a place of its own with the look of the box that it had', async () => {
    const there = await setUp();
    const { take, ways, doing, settled, project, two, before } = there;
    const look = { carries: { figure: 'f' }, turn: 10, corners: 4, inner: 3, order: 7 };
    before(() => void project.adjust(two, { on: 'box', box: 'b1', drawn: true, said: look }));
    const [, side] = core.boxes;
    core.boxes.push({ ...side, name: 'b1', carries: 'figure', said: 'f', things: [], drawn: true });
    await doing.lent.pages.refresh(true);
    await take({ page: 1, box: { name: 'b1', nth: 0 } });
    doing.run('cut');
    await settled();
    expect(drawn(there)).toEqual([]);
    await take(ways.page);
    await again(there);
    expect(drawn(there)).toMatchObject([{ turn: 10, corners: 4 }]);
    await again(there);
    const [, ...more] = drawn(there).filter((one) => !('corners' in one));
    expect([drawn(there).length, more.length]).toEqual([2, 0]);
  });

  it('is an image, a table or an equation in the box that is selected: in its text, after what stands of that there', async () => {
    const there = await setUp();
    const { take, ways, doing, settled, said, project, one } = there;
    const texts = () => project.blocksOf(one).map((block) => block.kind);
    for (const [way, kind] of [
      [ways.image, 'figure'],
      [ways.table, 'table'],
    ] as const) {
      await take(way);
      doing.run('cut');
      await settled();
      await take({ page: 1, box: { name: 'text', nth: 0 } });
      await again(there);
      expect(texts()).toEqual(['paragraph', kind]);
      expect(drawn(there)).toEqual([]);
      // It is the same again, and one undo takes it out.
      expect(project.whereIsThing(kind === 'figure' ? 'f' : 't')?.element).toBe(one);
      project.undo();
      expect(texts()).toEqual(['paragraph']);
      project.undo();
      expect(said().text.slice(1)).toEqual(['f', 't', 'e']);
    }
  });

  it('is an image in a box that has nothing in it, and in the place of another; the same once more has a box of its own', async () => {
    const there = await setUp();
    const { take, ways, doing, settled, project, two, before } = there;
    const [, side] = core.boxes;
    core.boxes.push({ ...side, name: 'b1', carries: 'nothing', said: undefined, things: [] });
    core.boxes.at(-1)!.drawn = true;
    const bare = { carries: 'nothing', inner: 3, order: 7 } as const;
    before(() => void project.adjust(two, { on: 'box', box: 'b1', drawn: true, said: bare }));
    await doing.lent.pages.refresh(true);
    await take(ways.image);
    doing.run('copy');
    await settled();
    const box = { page: 1, box: { name: 'b1', nth: 0 } };
    await take(box);
    await again(there);
    const [{ carries }] = drawn(there);
    const { element } = carries as { element: string };
    const file = () => project.blocksOf(element).map((block) => 'file' in block && block.file);
    expect(file()).toEqual(['f']);
    // The box as the pages have it then, with another image.
    const [image] = side.things.filter((one) => one.kind === 'picture');
    const place = { element, steps: [{ block: 0 }] };
    Object.assign(core.boxes.at(-1)!, {
      carries: 'element',
      said: element,
      things: [{ ...image, place }],
    });
    await doing.lent.pages.refresh(true);
    await take(box);
    await again(there);
    expect(drawn(there)).toHaveLength(2);
    project.undo();
    const body = project.fragment(element, 'body')!;
    before(() => (body.get(0) as Y.XmlElement).setAttribute('file', 'other'));
    await take(box);
    await again(there);
    expect([drawn(there).length, file()]).toEqual([1, ['f']]);
  });

  it('comes with a copy of its text on the pages of another element of the document that is typeset by itself', async () => {
    const there = await setUp();
    const { take, ways, doing, settled, project, two } = there;
    const leaflet = project.addChild(PROJECT, { title: 'Leaflet' })!;
    project.setDocument(leaflet, { template: 'essay' });
    // Its own new texts go under it.
    placeForNew(project, leaflet);
    const newTexts = new NewTexts(project, leaflet);
    const adjusting = Object.create(doing.lent.adjusting, { newTexts: { value: newTexts } });
    const on = { ...doing.lent, at: leaflet, adjusting };
    const elements = () => {
      const all = project
        .elementsOfPages()
        .flatMap((id) => project.adjustmentsOf(id).map((one) => (one.said as BoxSaid).carries));
      return all.flatMap((of) => (typeof of === 'object' && 'element' in of ? [of.element] : []));
    };
    for (const way of ['cut', 'copy'] as const) {
      await take(ways.box);
      doing.run(way);
      await settled();
      const before = elements();
      await pasteOn(on, 1);
      const [element] = elements().filter((id) => !before.includes(id));
      expect(project.tree(leaflet).sequence).toContain(element);
      expect(wordsOf(project, element)).toBe(wordsOf(project, two));
      expect(project.node(two)).toBeDefined();
    }
    // So is a page with it, also where the box is the same on every page.
    await take(ways.page);
    core.made = { side: { carries: { element: '' }, same: true } };
    doing.run('copy');
    await settled();
    await pasteOn(on, 1);
    const [page] = Object.values(project.designSaid(leaflet)) as {
      boxes: Record<string, BoxSaid>;
    }[];
    const { element } = page.boxes.side.carries as { element: string };
    expect(project.tree(leaflet).sequence).toContain(element);
  });

  it('is a box, or those of a page, that waits for something still where it waited for it', async () => {
    const there = await setUp();
    const { take, ways, doing, settled } = there;
    const bare = { carries: { element: '' }, empty: true };
    core.made = { ...MADE, bare };
    core.boxes.push({ ...core.boxes[1], name: 'bare', said: undefined, things: [] });
    await doing.lent.pages.refresh(true);
    await take({ page: 1, box: { name: 'bare', nth: 0 } });
    doing.run('copy');
    await settled();
    await again(there);
    expect(drawn(there)).toMatchObject([bare]);
    await take(ways.page);
    doing.run('copy');
    await settled();
    await again(there);
    const [page] = Object.values(there.said().design) as { boxes: Record<string, BoxSaid> }[];
    expect(page.boxes.bare).toEqual(bare);
    expect(page.boxes.side).toMatchObject({ empty: false });
  });

  /** The boxes that were drawn, wherever they are kept, by their names, with what each contains. */
  const drawnOnes = ({ project }: There) =>
    project
      .elementsOfPages()
      .flatMap((id) => project.adjustmentsOf(id))
      .flatMap((one) => (one.drawn ? [[one.box!, (one.said as BoxSaid).carries] as const] : []));

  it('is one box with a text of its own each time, also where the text has the box that it was copied from', async () => {
    const there = await setUp();
    const { take, doing, settled, project, two, before } = there;
    // As a box that contains an element of the text is kept, and an image in that which has a place of its own.
    const round = { carries: { element: two }, corners: 50 };
    before(() => {
      project.adjust(two, { on: 'box', box: 'round', drawn: true, said: round });
      const image = { carries: { figure: 'f' }, inner: 3 };
      project.adjust(two, { on: 'box', box: 'image', drawn: true, said: image });
    });
    const [, side] = core.boxes;
    core.boxes = [{ ...side, name: 'round', drawn: true }];
    await doing.lent.pages.refresh(true);
    await take({ page: 1, box: { name: 'round', nth: 0 } });
    doing.run('copy');
    await settled();
    for (const n of [1, 2]) {
      await again(there);
      const rounds = drawnOnes(there).filter(([name]) => name !== 'image');
      expect(rounds).toHaveLength(1 + n);
      expect(new Set(rounds.map(([, carries]) => JSON.stringify(carries))).size).toBe(1 + n);
      expect(drawnOnes(there)).toHaveLength(2 + n);
    }
    // One that was pasted is carried to another page, which is laid by hand since nothing is on it, and is there alone.
    const [name, carries] = drawnOnes(there).find(([one]) => !['round', 'image'].includes(one))!;
    const { element } = carries as { element: string };
    core.boxes.push({ ...side, name, said: element, drawn: true });
    await doing.lent.pages.refresh(true);
    await take({ page: 1, box: { name, nth: 0 } });
    const to = { x: 10, y: 10, width: 50, height: 50 };
    expect(await doing.lent.adjusting.carryBox(2, to)).toBe(name);
    expect(drawnOnes(there)).toHaveLength(3);
    const all = [drawnOnes(there), project.designSaid(PROJECT)];
    expect(JSON.stringify(all).split(element)).toHaveLength(2);
  });

  it('is a page with each of its boxes once, and an image with a place of its own is that of the text there', async () => {
    const there = await setUp();
    const { take, ways, doing, settled, project, two, before } = there;
    const image = { carries: { figure: 'f' }, inner: 3 };
    before(() => void project.adjust(two, { on: 'box', box: 'image', drawn: true, said: image }));
    const [, side] = core.boxes;
    core.boxes.unshift({ ...side, name: 'image', carries: 'figure', said: 'f', drawn: true });
    core.made = { image: { carries: { figure: '' }, empty: true, inner: 3 }, ...MADE };
    await doing.lent.pages.refresh(true);
    await take(ways.page);
    doing.run('copy');
    await settled();
    await again(there);
    const [page] = Object.values(there.said().design) as { boxes: Record<string, BoxSaid> }[];
    const { element } = page.boxes.side.carries as { element: string };
    const [figure] = project.node(element)!.set.map((one) => one.id);
    expect(figure).not.toBe('f');
    expect(page.boxes.image).toEqual({ carries: { figure }, empty: false, inner: 3 });
    expect(made(there)).toHaveLength(1);
    expect(drawnOnes(there)).toHaveLength(1);
  });

  it('comes on the pages of another document with its text', async () => {
    const from = await setUp();
    await from.take(from.ways.box);
    from.doing.run('copy');
    await from.settled();
    const text = wordsOf(from.project, from.two);
    close();
    const there = await setUp();
    expect(there.doing.can('paste')).toBe(true);
    await again(there);
    expect(there.project.node(from.two)).toBeUndefined();
    expect(made(there)).toEqual([text]);
  });
});

describe('the arrow keys', () => {
  const arrow = (key: string) => new KeyboardEvent('keydown', { key });
  it('move what is taken, one press after another as one step of undo', async () => {
    const there = await setUp();
    const { doing, take, ways, said, settled, project } = there;
    await take(ways.box);
    const { 'pages-move': move, 'pages-move-far': far } = doing.keys(() => true);
    expect(move.when!(arrow('ArrowUp'))).toBe(true);
    // Quicker than the pages can be made.
    core.making = new Promise(() => {});
    for (const key of ['ArrowRight', 'ArrowRight', 'ArrowDown']) move.run(arrow(key));
    far.run(arrow('ArrowRight'));
    await settled();
    const mm = 72 / 25.4;
    const { inner, top } = saidOf(there, 'side');
    expect(inner).toBeCloseTo(150 + 12 * mm, 1);
    expect(top).toBeCloseTo(mm, 1);
    project.undo();
    expect(said().adjusted).toEqual([]);
  });

  it('turn the pages where nothing is taken, and scroll them up and down', async () => {
    const { doing, turned } = await setUp();
    const { 'pages-move': move, 'pages-move-far': far } = doing.keys(() => true);
    expect([move, far].map((of) => of.when!(arrow('ArrowRight')))).toEqual([true, false]);
    expect(move.when!(arrow('ArrowDown'))).toBe(false);
    move.run(arrow('ArrowRight'));
    move.run(arrow('ArrowLeft'));
    expect(turned).toEqual([1, -1]);
  });
});

describe('what is dragged', () => {
  /** Pressed on things and dragged so far, and let go of there. */
  const drag = async (there: There, ways: Way[], by: [number, number], shiftKey = false) => {
    const at = (type: string, [x, y]: [number, number]) => {
      const event = new MouseEvent(type, { clientX: 220 + x, clientY: 220 + y, shiftKey });
      return event as PointerEvent;
    };
    expect(there.moving.press(at('pointerdown', [0, 0]), ways)).toBe(true);
    window.dispatchEvent(at('pointermove', by));
    const { shown } = there.moving;
    window.dispatchEvent(at('pointerup', by));
    await there.settled();
    return shown;
  };

  it('stands where it was let go of, and is one step of undo: the box of the main text as any other', async () => {
    const there = await setUp();
    const { take, ways, said, project } = there;
    await take(ways.box);
    const shown = await drag(there, [ways.box], [31, 32]);
    expect(shown?.all).toEqual([
      { page: 1, rect: { x: 231, y: 82, width: 100, height: 300 }, turn: 0 },
    ]);
    expect(saidOf(there, 'side')).toMatchObject({ inner: 181, top: 32 });
    project.undo();
    expect(said().adjusted).toEqual([]);
    const text: Way = { page: 1, box: { name: 'text', nth: 0 } };
    await take(text);
    // Up and down it keeps its place across.
    await drag(there, [text], [4, 32]);
    expect(saidOf(there, 'text')).toMatchObject({ top: 32 });
    expect(saidOf(there, 'text')).not.toHaveProperty('inner');
  });

  it('is several together, said of their page alone; with Shift it goes straight', async () => {
    const there = await setUp();
    const all = ['side', 'number'].map((name) => ({ page: 1, box: { name, nth: 0 } }));
    await there.takeAll('side', 'number');
    await drag(there, all, [23, 60], true);
    const tops = there.said().adjusted.map(({ box, said: of }) => [box, (of as BoxSaid).top]);
    // As one, their middle takes hold of the middle of the page.
    expect(Object.fromEntries(tops)).toEqual({ side: 65, number: 415 });
  });

  it('takes hold of nothing while Alt is held, also where the pointer rests', async () => {
    const there = await setUp();
    const { take, ways, moving } = there;
    await take(ways.box);
    const at = (type: string, x: number, y: number, altKey = false) =>
      new MouseEvent(type, { clientX: 220 + x, clientY: 220 + y, altKey }) as PointerEvent;
    const now = () => [moving.shown?.all[0].rect.y, moving.shown?.lines.ys.length];
    moving.press(at('pointerdown', 0, 0), [ways.box]);
    window.dispatchEvent(at('pointermove', 30, 97));
    // Its middle takes hold of the middle of the page.
    expect(now()).toEqual([150, 1]);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Alt' }));
    expect(now()).toEqual([147, 0]);
    window.dispatchEvent(new KeyboardEvent('keyup', { key: 'Alt' }));
    expect(now()).toEqual([150, 1]);
    // Nor does it keep its place across.
    window.dispatchEvent(at('pointermove', 2, 97, true));
    expect(moving.shown?.all[0].rect).toMatchObject({ x: 202, y: 147 });
    window.dispatchEvent(at('pointerup', 2, 97, true));
    await there.settled();
    expect(saidOf(there, 'side')).toMatchObject({ inner: 152, top: 97 });
  });

  it('is an image out of its text, which has a place of its own then', async () => {
    const there = await setUp();
    const { take, ways } = there;
    await take(ways.image);
    await drag(there, [ways.image], [-60, 130]);
    expect(drawn(there)).toMatchObject([{ carries: { figure: 'f' }, inner: 90, top: 180 }]);
    expect(there.said().text.slice(1)).toEqual(['f', 't', 'e']);
  });

  it('is an image that is as high as it comes to, until a corner gives it another form', async () => {
    const { take, moving, doing, settled, project, two, before, ...there } = await setUp();
    const b1 = { page: 1, box: { name: 'b1', nth: 0 } };
    const look = { carries: { figure: 'f' }, inner: 150, top: 0, width: 100 };
    before(() => void project.adjust(two, { on: 'box', box: 'b1', drawn: true, said: look }));
    const [, side] = core.boxes;
    core.boxes.push({ ...side, name: 'b1', carries: 'figure', said: 'f', things: [], drawn: true });
    await doing.lent.pages.refresh(true);
    await take(b1);
    const thing = moving.thingOf(b1)!;
    const size = async (width: number, height: number) => {
      await moving.stand([{ thing, to: { ...thing.rect, width, height } }]);
      await settled();
      const said = there.said().adjusted.find((one) => one.box === 'b1')!.said as BoxSaid;
      return [said.width, said.height];
    };
    expect(await size(50, 150)).toEqual([50, undefined]);
    expect(await size(200, 310)).toEqual([200, 310]);
  });

  it('is the box of an image that is all it has, which is taken as it is dragged', async () => {
    const there = await setUp();
    const { take, taking, moving, ways, settled, project } = there;
    const [text, side, number] = core.boxes;
    const picture = side.things.find((thing) => thing.kind === 'picture')!;
    core.boxes = [text, { ...side, things: [picture] }, number];
    await there.doing.lent.pages.refresh(true);
    await take(ways.image);
    expect(moving.boxes.map((one) => [one.way, !!one.placed])).toEqual([[ways.box, false]]);
    moving.nudge(10, 0);
    await settled();
    expect(saidOf(there, 'side')).toMatchObject({ inner: 160 });
    project.undo();
    await take(ways.image);
    await drag(there, [ways.image], [30, 20]);
    expect(taking.taken).toEqual(ways.box);
    expect(saidOf(there, 'side')).toMatchObject({ inner: 180, top: 20 });
  });
});

describe('a box turned a quarter', () => {
  it('stands on its side about its middle, with the room that it takes there', async () => {
    const there = await setUp();
    const { take, ways, adjusting, settled, project, said } = there;
    core.looks = { side: { turn: 0 } };
    await take(ways.box);
    // It is 100 wide and 300 high, and its middle 250 across the page and 200 down.
    expect(adjusting.fix(-90, adjusting.dialOf('turn')!)).toBe(true);
    await settled();
    const at = { turn: -90, inner: 50, width: 300, top: 100, height: 100 };
    expect(saidOf(there, 'side')).toEqual(at);
    project.undo();
    expect(said().adjusted).toEqual([]);
    // One that stands so, told of as it is before it is turned: it is moved with its room, and lies down where it stood.
    const [text, side, number] = core.boxes;
    core.boxes = [text, { ...side, turn: -90, x: 100, y: 150, width: 300, height: 100 }, number];
    core.looks = { side: { turn: -90, inner: 150, width: 100, top: 0, height: 300 } };
    await there.doing.lent.pages.refresh(true);
    await take(ways.page);
    await take(ways.box);
    there.moving.nudge(10, 20);
    await settled();
    expect(saidOf(there, 'side')).toEqual({ inner: 160, width: 100, top: 20, height: 300 });
    project.undo();
    await settled();
    adjusting.fix(0, adjusting.dialOf('turn')!);
    await settled();
    expect(saidOf(there, 'side')).toEqual({ ...at, turn: 0 });
    project.undo();
    core.boxes = [text, side, number];
    core.looks = { side: { turn: 0 } };
    await there.doing.lent.pages.refresh(true);
    await take(ways.page);
    await take(ways.box);
    // By any other angle it is turned as it is.
    adjusting.fix(30, adjusting.dialOf('turn')!);
    await settled();
    expect(saidOf(there, 'side')).toEqual({ turn: 30 });
  });
});

describe('a box that was drawn and turned a quarter', () => {
  it('lies as it did when what is said of its turning is taken away', async () => {
    const { take, adjusting, settled, project, two, before, doing, said } = await setUp();
    const look = { inner: 150, width: 100, top: 0, height: 300, turn: -90 };
    before(() => void project.adjust(two, { on: 'box', box: 'b1', drawn: true, said: look }));
    const [, side] = core.boxes;
    const lies = { x: 100, y: 150, width: 300, height: 100 };
    core.boxes.push({ ...side, ...lies, name: 'b1', things: [], drawn: true, turn: -90 });
    core.looks = { b1: look };
    await doing.lent.pages.refresh(true);
    await take({ page: 1, box: { name: 'b1', nth: 0 } });
    adjusting.letGo(adjusting.dialOf('turn')!);
    await settled();
    // As it is told of before it is turned: 300 wide and 100 high, about the same middle.
    expect(said().adjusted.find((one) => one.box === 'b1')!.said).toEqual({
      ...{ inner: 50, width: 300, top: 100, height: 100 },
    });
  });
});

describe('Centre on page', () => {
  it('puts what is taken in the middle of its page, several as one', async () => {
    const there = await setUp();
    const { doing, take, takeAll, ways, said, settled } = there;
    const { moving } = doing.lent;
    await take(ways.box);
    expect(moving.canCentre('x')).toBe(true);
    moving.centre('x');
    await settled();
    // The page is 400 wide, and its inner margin 50.
    expect(saidOf(there, 'side')).toMatchObject({ inner: 100 });
    await takeAll('text', 'side');
    moving.centre('y');
    await settled();
    const tops = said().adjusted.map(({ said: of }) => (of as BoxSaid).top);
    expect(tops).toEqual([100, 100]);
  });

  it('puts those of two pages in the middle of their own', async () => {
    const there = await setUp();
    const { doing, project, two, taking, settled } = there;
    const { moving, pages } = doing.lent;
    const aside = { ...core.boxes[1], name: 'aside', carries: 'nothing' as const, things: [] };
    core.second = {
      boxes: [{ ...aside, x: 60, width: 40 }],
      from: { element: two, steps: [{ block: 0 }], at: 0 },
    };
    project.sayDesign(PROJECT, { 'pages/text/boxes/aside': { carries: 'nothing', width: 40 } });
    await pages.refresh(true);
    taking.takeAll([
      { page: 1, box: { name: 'side', nth: 0 } },
      { page: 2, box: { name: 'aside', nth: 0 } },
    ]);
    await settled();
    moving.centre('x');
    await settled();
    // Each page is 400 wide with an inner margin of 50, which is at the right of the second.
    const inner = (name: string) =>
      project.adjustmentsOf(two).find((one) => one.box === name)?.said.inner ??
      (saidOf(there, name) as BoxSaid).inner;
    expect([inner('side'), inner('aside')]).toEqual([100, 130]);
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
      { on: 'box', box: 'side', said: { carries: { element: made }, same: true } },
    ]);
    const boxes = project.node(PROJECT)!.newTextsIn!;
    expect(project.node(made)?.title).toBe('An owl');
    expect(project.pathTo(made)).toEqual([PROJECT, boxes, made]);
    project.undo();
    expect(said().adjusted).toEqual([]);
    // Where they go is said still.
    expect([project.node(made), project.node(PROJECT)!.newTextsIn]).toEqual([undefined, boxes]);
  });
});

describe('the points of a shape on the page', () => {
  it('are put, turned over and taken away, each one step of undo, until Escape ends it', async () => {
    const there = await setUp();
    const { points, take, ways, project, said, settled } = there;
    core.boxes[1] = { ...core.boxes[1], ground: '#cccccc' };
    core.looks.side = { shape: 'square', corners: 0, inner: 150, top: 0, height: 300 };
    await take(ways.box);
    expect([points.can, points.on]).toEqual([true, false]);
    points.edit(true);
    const before = JSON.stringify(said());
    const now = () => (said().adjusted.at(-1)?.said.shape as typeof TRIANGLE).runs[0].points;
    const key = (name: string) => points.key(new KeyboardEvent('keydown', { key: name }));
    const pressed = new MouseEvent('pointerdown') as PointerEvent;
    points.put(pressed, { run: 0, nth: 0 }, 0.5, 1);
    expect(JSON.stringify(said())).toBe(before);
    window.dispatchEvent(new MouseEvent('pointerup'));
    expect(now()[1]).toEqual({ x: 0.5, y: 0 });
    expect([...points.chosen]).toEqual(['0:1']);
    await settled();
    // What is shown is what was made of them, though the page that is told of here is as it was.
    expect(key('Delete')).toBe(true);
    await settled();
    project.undo();
    project.undo();
    expect(JSON.stringify(said())).toBe(before);
    // All are chosen with the key of an A, whatever letter the keyboard writes with it.
    const all = { key: 'α', code: 'KeyA', ctrlKey: true };
    expect(points.key(new KeyboardEvent('keydown', all))).toBe(true);
    expect(points.chosen.size).toBe(4);
    points.edit(false);
    points.edit(true);
    // With none chosen the key is for the points all the same, and never for the box.
    expect([key('Delete'), JSON.stringify(said())]).toEqual([true, before]);
    expect([key('Escape'), points.on, key('Delete')]).toEqual([true, false, false]);
  });
});
