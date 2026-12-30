import { afterEach, describe, expect, it, vi } from 'vitest';
import { pagesKnown } from '$lib/api/contract.generated';
import type {
  AllAsked,
  AllTold,
  CarriesSaid,
  Laid,
  Laying,
  LookAsked,
  MapBox,
  MapThing,
  PageMap,
  PagesMade,
} from '$lib/api/pages';
import type { ElementOfType, Template, TemplateSummary } from '$lib/api/templates';
import { laidOver, type Said } from '$lib/project/model/laid';
import { designOfType, forType, KINDS, plainDesign, TYPES, typeOf } from '$lib/document/typed';

/**
 * **If Glaukopis had no document types, the writer could make all those that it has, with the tools that are
 * there.** Here each type that comes with it is made from a plain document, by the functions that the window
 * calls as one does it: what its design has otherwise than the plain document is gone through path by path, and
 * each is said by that in the window which says such a thing. What nothing says fails, and is to be built or
 * told in `LACKING`. Only what a kind is called and what it is based on (`MADE_WITH`) is said where it is made.
 *
 * The engine is not here: what it tells of a page, a box and a style is worked out of the design in few lines
 * (`told`, `mapOf`), as it does (`crates/pages/src/tell/everything.rs`), and what it answers where a design of
 * pages is made of a page (`laying.rs`).
 */

// What is said is followed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../../node_modules/svelte/src/reactivity/index-client.js'),
);

/** The ids that are made up next: those by which a type calls what is made, so that the two can be compared. No id is ever shown. */
const ids = vi.hoisted(() => [] as string[]);
vi.mock('$lib/util/id', async (original) => {
  const own = await original<{ newId: () => string }>();
  return { ...own, newId: () => ids.shift() ?? own.newId() };
});

/** The types of the writer's own that were saved. */
const mine = new Map<string, Template>();

// ---- the engine, as far as the window asks it here ----

const engine = {
  design: (): Said => ({}),
  stamp: 0,
};
const isRecord = (value: unknown): value is Said =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const at = (of: unknown, ...names: string[]) =>
  names.reduce<unknown>((there, name) => (isRecord(there) ? there[name] : undefined), of);
/** The designs of pages that there are, the running text's first. */
const designs = () => {
  const all = Object.keys((engine.design().pages ?? {}) as Said).filter((name) => name !== 'text');
  return ['text', ...all];
};
/** A design of pages and those that it is based on, the nearest first. */
function chain(name: string): string[] {
  const based = at(engine.design(), 'pages', name, 'based');
  return name === 'text' ? ['text'] : [name, ...chain(typeof based === 'string' ? based : 'text')];
}
/** Where a design of pages says something, or the one that it is based on. */
function whereSaid(name: string, ...of: string[]): { path: string; value: unknown } {
  const there = chain(name).find((one) => {
    const value = at(engine.design(), 'pages', one, ...of);
    return value !== undefined && value !== null;
  });
  const path = ['pages', there ?? 'text', ...of].join('/');
  return { path, value: there && at(engine.design(), 'pages', there, ...of) };
}
const usual = (set: keyof typeof pagesKnown) => pagesKnown[set].usual as Said;
/** The boxes of a design of pages: one that is let go of is none. */
function boxesOf(name: string): string[] {
  const all = new Set(['text']);
  for (const one of chain(name).reverse())
    for (const [box, said] of Object.entries(
      (at(engine.design(), 'pages', one, 'boxes') ?? {}) as Said,
    ))
      if (said === null) all.delete(box);
      else all.add(box);
  return [...all];
}
const PICTURE: MapThing = {
  kind: 'picture',
  place: { element: null, steps: [{ block: 0 }] },
  style: 'figure',
  ...{ x: 10, y: 10, width: 100, height: 100 },
};
const mapOf = (number: number): PageMap => {
  const name = designs()[number - 1];
  const boxes = boxesOf(name).map((box): MapBox => {
    const { value } = whereSaid(name, 'boxes', box, 'carries');
    const element = at(value, 'element');
    const carries = isRecord(value) ? (element === undefined ? 'figure' : 'element') : value;
    return {
      name: box,
      carries: (carries ?? (box === 'text' ? 'text' : 'nothing')) as MapBox['carries'],
      path: whereSaid(name, 'boxes', box).path,
      ...(typeof element === 'string' ? { said: element } : {}),
      ...(element === '' ? { waits: 'element' as const } : {}),
      ...{ x: 10, y: 10, width: 100, height: 100 },
      // One for an image has one in it, while the pages are laid.
      things: carries === 'figure' ? [PICTURE] : [],
    };
  });
  const margins = { inner: 50, outer: 50, top: 50, foot: 50 };
  return {
    ...{ number, stamp: engine.stamp, left: false, design: name, margins, boxes, within: [] },
    paths: Object.fromEntries(
      ['inner', 'outer', 'top', 'foot', 'width', 'height'].map((s) => [s, whereSaid(name, s).path]),
    ) as PageMap['paths'],
  };
};
/** What is told of a style: how the design has it, over what nobody said. */
const ofStyle = (style: string): AllTold => ({
  look: {
    ...usual('text'),
    based: 'text',
    ...((at(engine.design(), 'styles', style) ?? {}) as Said),
  },
  path: `styles/${style}`,
});
/** What stands under a name of the design, as `notes/before`. */
const under = (set: keyof typeof pagesKnown, name = set as string, path = name): AllTold => {
  const said = at(engine.design(), ...path.split('/'));
  const all = Object.entries({ ...usual(set), ...((said ?? {}) as Said) });
  return {
    look: Object.fromEntries(all.map(([of, value]) => [`${name}/${of}`, value])),
    paths: Object.fromEntries(all.map(([of]) => [`${name}/${of}`, `${path}/${of}`])),
  };
};
const together = (...all: AllTold[]): AllTold => ({
  look: Object.assign({}, ...all.map(({ look }) => look)),
  path: all.find(({ path }) => path !== undefined)?.path,
  paths: Object.assign({}, ...all.map(({ paths }) => paths)),
});
function told(asked: AllAsked): AllTold {
  if ('style' in asked) return ofStyle(asked.style);
  if ('level' in asked) {
    const { level, look } = asked;
    const styles = {
      number: `heading-${level}-sign`,
      name: `heading-${level}`,
      after: `text-after-heading-${level}`,
      text: 'text',
      entry: `contents-${level}`,
    };
    return ofStyle(styles[look]);
  }
  if ('document' in asked) {
    const design = engine.design();
    const whole = ['levels', 'others', 'colours', 'fonts', 'single'];
    return together(
      ...(['notes', 'contents', 'spine', 'captions'] as const).map((set) => under(set)),
      under('uses', 'uses', 'uses/all'),
      {
        look: {
          ...Object.fromEntries(whole.map((name) => [name, design[name] ?? false])),
          ...{ designs: designs(), 'boxes/notes': null },
        },
        paths: {
          ...Object.fromEntries(whole.map((name) => [name, name])),
          'boxes/notes': 'pages/text/boxes/notes',
        },
      },
    );
  }
  const name = designs()[asked.page - 1];
  const says = (set: 'page' | 'box', ...of: string[]) => {
    const all = Object.keys(usual(set)).map((setting) => {
      const { path, value } = whereSaid(name, ...of, setting);
      // What nobody says of a box yet is said with what else is said of it.
      const box = of.length ? `${whereSaid(name, ...of).path}/${setting}` : path;
      return [setting, value ?? usual(set)[setting], value === undefined ? box : path] as const;
    });
    return {
      look: Object.fromEntries(all.map(([setting, value]) => [setting, value])),
      paths: Object.fromEntries(all.map(([setting, , path]) => [setting, path])),
    };
  };
  if (asked.box) return says('box', 'boxes', asked.box);
  const columns = says('box', 'boxes', 'text');
  const ofText = (all: Said) =>
    Object.fromEntries(Object.entries(all).map(([of, one]) => [`boxes/text/${of}`, one]));
  return together(says('page'), {
    look: ofText(columns.look),
    paths: ofText(columns.paths!) as Record<string, string>,
  });
}

vi.mock('$lib/api/pages', async (original) => ({
  ...(await original<object>()),
  pagesMake: async (): Promise<PagesMade> => ({
    pages: designs().map((design, i) => {
      const panels = whereSaid(design, 'panels').value as unknown[] | undefined;
      return {
        ...{ stamp: ++engine.stamp, width: 400, height: 600, label: String(i + 1) },
        ...(panels ? { folds: panels.slice(1).map((_, n) => (n + 1) * 100) } : {}),
        laid: { design },
      };
    }),
    single: false,
    trouble: [],
  }),
  pagesDrawn: async () => [],
  pagesMaps: async (_: string, numbers: number[]) => numbers.map(mapOf),
  pagesFind: async () => null,
  pagesAll: async (_: string, asked: AllAsked) => told(asked),
  pagesLook: async (_: string, { kind, style, element }: LookAsked) => {
    // An element is called here by the level that it is of.
    const like = (element ?? '').replace(/^one: /, '');
    if (kind !== 'picture')
      return together(
        ofStyle(`heading-${like}`),
        under('uses', 'uses', `uses/${like}`),
        under('parts', 'parts', `parts/${like}`),
      );
    const { look, path } = ofStyle(style);
    return { look: { ...usual('text'), ...usual('picture'), ...look }, path };
  },
  pagesLay: async (_: string, page: number, laying: Laying): Promise<Laid | null> => {
    if (laying.do !== 'make') return null;
    const { id, name } = laying;
    // By the id alone, so that it is called as in the type that is made: the engine puts a word before it.
    return { say: { [`pages/${id}`]: { name, based: designs()[page - 1] } }, page };
  },
  pagesStop: async () => {},
}));
vi.mock('$lib/api/templates', async (original) => ({
  ...(await original<object>()),
  templatesList: async (): Promise<Partial<TemplateSummary>[]> =>
    [...Object.keys(TYPES), ...mine.keys()].map((id) => ({ id, name: id })),
  templatesDesign: async (id: string) =>
    mine.has(id) ? laidOver(plainDesign(), mine.get(id)!.design) : designOfType(id),
  templatesGet: async (id: string): Promise<Template> =>
    structuredClone(mine.get(id)) ?? typeOf(id),
  templatesSaveOwn: async (type: Template) => {
    mine.set('mine', structuredClone({ ...type, id: 'mine', group: 'own' as const }));
    return { id: 'mine' };
  },
  templatesDesignForType: async (design: Said, changes: Said[]) => forType(design, changes),
}));
vi.mock('$lib/api/design', async (original) => ({
  ...(await original<object>()),
  designShown: async () => ({}),
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  stylesList: async () => [],
}));

const { flushSync } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { differing, isSame, saidAll, valueAt } = await import('$lib/project/model/laid');
const { designNow } = await import('$lib/document/held-choices');
const { chooseType } = await import('$lib/document/held-types.svelte');
const { newForBox, placeForNew } = await import('$lib/document/boxes');
const { choiceName, optionName, withOption } = await import('$lib/document/choices');
const { documentAsType, ownTypeOf, partsForType, saveOwnType } =
  await import('$lib/document/own-types');
const { DIGITS, sayKind, standsInMenu } = await import('$lib/document/kinds-said');
const { namedInBoxes } = await import('$lib/project/model/changing/in-boxes');
const { REQUIRED, suggestedParts } = await import('$lib/project/model/composition');
const { partSpec } = await import('$lib/project/model/parts');
const { paragraph } = await import('$lib/project/model/text');
const { addCataloguePart, levelsAt } = await import('$lib/document/levels');
const { Adjusting } = await import('../adjusting.svelte');
const { namesAt, withParts } = await import('../adjusting');
const { saidOf } = await import('../adding/adding');
const { Changing } = await import('../choosing/changing.svelte');
const { newStyle } = await import('../boxes/contained');
const { drawBox, holdElsewhere } = await import('../drawn-boxes');
const { laying, layPage, writeLaid } = await import('../laying');
const { addLevel, addOther, LEVEL_LINES, OTHER_LINES, sayLine, takeLevelAway } =
  await import('../levels/lines');
const { sayAt } = await import('../numbers/numbers');
const { Pages } = await import('../pages.svelte');
const { stylesOf } = await import('../styles/styles');
const { Taking } = await import('../taking.svelte');
type Way = import('../ways').Way;
type Line = import('../levels/lines').Line;

// ---- a type made by hand ----

let close = () => {};
afterEach(() => close());

/** A plain document with its pages in a view, and what a writer does there. */
async function atWork() {
  const project = new Project(null);
  project.begin('By hand');
  await chooseType(project, PROJECT, 'plain');
  let [seen, design] = [-1, {} as Said];
  engine.design = () => {
    if (seen !== project.pagesChanged)
      [seen, design] = [project.pagesChanged, designNow(project, PROJECT)];
    return design;
  };
  const pages = new Pages('left', project, PROJECT);
  const taking = new Taking(pages, project);
  const adjusting = new Adjusting(taking, pages, project, PROJECT);
  adjusting.whole = true;
  close = $effect.root(() => {
    pages.follow();
    taking.follow();
  });
  /** Waits until the pages are there with all that was said, and what is told of what is taken. */
  const settled = async () => {
    const isThere = () =>
      pages.madeWith >= project.pagesChanged &&
      (!taking.taken || (taking.seen === pages.pages && taking.known === taking.takes));
    for (let i = 0; i < 100; i++) {
      flushSync();
      await new Promise((done) => setTimeout(done));
      flushSync();
      if (i && isThere()) return;
    }
    throw new Error('the pages did not come');
  };
  await settled();

  /** Takes something, or the whole document, once what is told of it has come. */
  const take = async (way: Partial<Way> | null) => {
    // The pages have come with what was said before.
    await settled();
    if (way) await taking.take({ page: 1, ...way });
    else {
      taking.letGo();
      await taking.whole(true);
    }
    flushSync();
  };
  /** The dial of what is taken that says something at a path for everything like it, and nothing else where there is one. */
  const dialAt = (path: string) => {
    const all = adjusting.dials.flatMap((dial) =>
      adjusting.places.flatMap((place) => {
        // From a page on it is said in every design, and here of one at a time.
        if (place.at === 'on') return [];
        const names = place.at === 'here' ? [] : namesAt(dial, place);
        return withParts(names).includes(path) ? [{ dial, place, names }] : [];
      }),
    );
    return all.sort((a, b) => a.names.length - b.names.length)[0];
  };
  /** Turns the dial that says something at a path to what a design has there, at the place where that is said; whether there is one. */
  const turn = (path: string, design: Said): boolean => {
    const { dial, place, names } = dialAt(path) ?? {};
    if (!dial || !place || !names) return false;
    const value = valueAt(design, path);
    adjusting.choose(place);
    if (value === undefined) adjusting.letGo(dial);
    // Said as a part of what it would be, as 120 %.
    else if (/\/(scale|lineScale)$/.test(path)) adjusting.part(value as number, dial);
    // How near letters may come is told as less than nought.
    else if (dial.id === 'letterSpacing') {
      const [least, most] = names.map((name) => Number(valueAt(design, name) ?? 0));
      adjusting.fix([-least, most], dial);
    } else if (dial.id === 'same') adjusting.fix(value ? 'same' : 'on', dial);
    else adjusting.fix(value, dial);
    flushSync();
    return true;
  };
  return { project, pages, taking, adjusting, settled, take, turn, dialAt };
}
type Work = Awaited<ReturnType<typeof atWork>>;

/** A design as one says it by hand, where the types say it in another way that comes to the same; and what of it nothing in the window says. */
function asByHand(design: Said): { design: Said; lacks: string[] } {
  const out = structuredClone(design) as Said & { pages: Record<string, Said>; styles: Said };
  const lacks: string[] = [];
  const based = (name: string): string[] => {
    const over = (out.pages[name]?.based as string | undefined) ?? 'text';
    return name === 'text' ? ['text'] : [name, ...based(over)];
  };
  const says = (name: string, box: string, of: string) =>
    based(name)
      .map((one) => at(out.pages, one, 'boxes', box, of))
      .find((value) => value !== undefined);
  const styles: [Said, string][] = [];
  for (const [name, page] of Object.entries(out.pages)) {
    if ('left' in page) lacks.push(`pages/${name}/left`);
    delete page.left;
    // A box says of its text itself how that looks: by hand it is given a style of its own, which says that.
    for (const [box, said] of Object.entries((page.boxes ?? {}) as Record<string, Said | null>)) {
      if (!said?.style) continue;
      const over = based(name)
        .map((one) => at(out.pages, one, 'boxes', box, 'style'))
        .filter(isRecord)
        .reverse();
      const called = `${name} ${box}`;
      out.styles[called] = Object.assign(
        { based: says(name, box, 'textStyle') ?? 'text' },
        ...over,
      );
      styles.push([said, called]);
    }
  }
  for (const [said, called] of styles) {
    delete said.style;
    said.textStyle = called;
  }
  // The plain document has let go of its box for the number of the page: another is drawn for that.
  for (const [name, page] of Object.entries(out.pages)) {
    const boxes = (page.boxes ?? {}) as Said;
    if ('number' in boxes) page.boxes = { ...boxes, 'the number': boxes.number };
    delete (page.boxes as Said | undefined)?.number;
    if (name === 'text') page.boxes = { ...((page.boxes ?? {}) as Said), number: null };
  }
  // What is said of a level that the type has not does nothing.
  const has = [...((out.levels ?? []) as string[]), ...((out.others ?? []) as string[])];
  for (const name of Object.keys(out.styles)) {
    const level = /^heading-(.*?)(-sign)?$/.exec(name)?.[1];
    const isPlain = name in (plainDesign().styles as Said);
    if (level && !isPlain && !/^\d+$/.test(level) && !has.includes(level)) delete out.styles[name];
  }
  // Which parts and which numberings a type has is chosen as it is saved: those that the topmost element has are its.
  delete out.others;
  delete out.numberings;
  return { design: out, lacks };
}

/** What is said of a kind where it is made (`project/PassageKindDialog.svelte`), and nowhere else. */
const MADE_WITH = ['name', 'basedOn'];

/** What nobody said, though a design has a place for it. */
function bare(design: Said): Said {
  const out = structuredClone(design) as Record<string, Said>;
  delete out.others;
  for (const [name, one] of Object.entries(out.uses ?? {}))
    if (!at(one, 'page') && !at(one, 'begins')) delete out.uses[name];
  for (const [name, one] of Object.entries((out.captions ?? {}) as Record<string, Said>)) {
    for (const of of ['text', 'kind']) if (!one[of]) delete one[of];
    if (!Object.keys(one).length) delete out.captions[name];
  }
  for (const [digit, kind] of Object.entries(out.keys ?? {})) if (!kind) delete out.keys[digit];
  for (const [kind, one] of Object.entries((out.kinds ?? {}) as Record<string, Said>)) {
    for (const of of MADE_WITH) delete one[of];
    // As it stands in the two menus, whether that is said of the one or of both.
    const [menu, wordsMenu] = (['paragraph', 'words'] as const).map((of) =>
      standsInMenu(one, false, of),
    );
    Object.assign(one, { menu, wordsMenu });
    if (menu && !wordsMenu) for (const of of ['menu', 'wordsMenu']) delete one[of];
    if (!Object.keys(one).length) delete out.kinds[kind];
  }
  for (const [id, one] of Object.entries((out.parts ?? {}) as Record<string, Said>)) {
    // Called by the word of the document's language, which the id has by itself.
    if (one.called === `@${id}`) delete one.called;
    if (!Object.keys(one).length) delete out.parts[id];
  }
  // A box that is let go of is not there, but for that of the number, which lies under all designs (`plain.json`).
  const pages = (out.pages ?? {}) as Record<string, Said>;
  const has = (name: string, box: string): boolean =>
    !!at(pages, name, 'boxes', box) ||
    (name !== 'text' && has((pages[name]?.based as string | undefined) ?? 'text', box));
  for (const [name, page] of Object.entries(pages))
    for (const box of Object.keys((page.boxes ?? {}) as Said))
      if (box !== 'number' && !has(name, box)) delete (page.boxes as Said)[box];
  // A style that was made for the text of a box does nothing where that is gone.
  const used = Object.values(pages).flatMap((page) =>
    Object.values((page.boxes ?? {}) as Said).map((box) => at(box, 'textStyle')),
  );
  for (const name of Object.keys(out.styles ?? {}))
    if (name.includes(' ') && !used.includes(name)) delete out.styles[name];
  for (const page of Object.values((out.pages ?? {}) as Record<string, Said>)) {
    delete page.name;
    if (page.based === 'text') delete page.based;
    if (!Object.keys((page.boxes ?? {}) as Said).length) delete page.boxes;
    for (const box of Object.values((page.boxes ?? {}) as Record<string, Said | null>))
      for (const [setting, nothing] of [
        ['empty', false],
        ['carries', 'nothing'],
      ] as const)
        if (box?.[setting] === nothing) delete box[setting];
  }
  for (const [name, one] of Object.entries(out))
    if (!Object.keys(one ?? {}).length) delete out[name];
  return out;
}

/** What is to be known of a style to say something of it: by a level, by what stands on the pages, or by the list of them all. */
function wayTo({ project }: Work, style: string, setting: string): Partial<Way> | null {
  const { levels, others } = levelsAt(project, PROJECT);
  const looks = [
    [/^heading-(.+)-sign$/, 'number'],
    [/^heading-(.+)$/, 'name'],
    [/^text-after-heading-(.+)$/, 'after'],
    [/^contents-(.+)$/, 'entry'],
  ] as const;
  for (const [of, look] of looks) {
    const level = [...levels, ...others].find(({ id }) => id === of.exec(style)?.[1]);
    if (level) return { over: 'level', level: { ...level, look } };
  }
  // How wide an image is, is said of images.
  if (setting === 'wide') {
    const place = { element: PROJECT, steps: [{ block: 0 }] };
    return { box: { name: 'text', nth: 0 }, thing: { kind: 'picture', place, style } };
  }
  const listed = stylesOf(project, PROJECT).find(({ kind }) => kind.id === style);
  return listed ? { over: 'kind', kind: listed.kind } : null;
}

/**
 * Makes the design of the document that is worked at what `target` is, by what the window calls; or no more of it than
 * what `only` has by its path. Gives the paths that nothing says.
 */
async function make(
  work: Work,
  target: Said,
  type: Template,
  only?: ReadonlySet<string>,
): Promise<string[]> {
  /** Whether something at a path, or under it, is to be made. */
  const isWanted = (path: string) =>
    !only || [...only].some((one) => one === path || one.startsWith(`${path}/`));
  const { project, adjusting, settled, take, turn } = work;
  const now = () => designNow(project, PROJECT);
  const lacks: string[] = [];
  const step = (change: () => void) => adjusting.change(change);
  /** Every page that is made by a design. */
  const everyLike = (name: string) =>
    adjusting.places.find((place) => place.at === 'everywhere' && (place.of ?? 'text') === name)!;

  // ---- the levels ----
  const levels = (target.levels ?? []) as string[];
  for (const id of (now().levels ?? []) as string[])
    if (!levels.includes(id)) takeLevelAway(project, PROJECT, id);
  for (const [i, id] of levels.entries()) {
    if (((now().levels ?? []) as string[]).includes(id)) continue;
    ids.push(id);
    const beside = i ? { id: levels[i - 1], under: true } : undefined;
    addLevel(project, PROJECT, `@${id}`, beside);
  }
  // The parts that it says something of are added to it as one adds an element of each.
  for (const id of Object.keys((target.parts ?? {}) as Said))
    if (!levelsAt(project, PROJECT).has(id)) step(() => addCataloguePart(project, PROJECT, id));

  // ---- the numbers of pages, and the kinds of paragraph ----
  for (const [key, said] of Object.entries((target.numbering ?? {}) as Said)) {
    const hold = key === 'all' || key === 'levels' ? key : 'every';
    sayAt(project, PROJECT, { hold, ...(hold === 'every' ? { key } : {}) }, said as Said);
  }
  for (const [kind, said] of Object.entries((target.kinds ?? {}) as Record<string, Said>)) {
    // As one that is made in its window, but by the id that the type has for it.
    const made = MADE_WITH.map((of) => [`kinds/${kind}/${of}`, said[of]]);
    step(() => project.sayDesign(PROJECT, Object.fromEntries(made)));
    const { printed = true, asWritten = false } = said as {
      printed?: boolean;
      asWritten?: boolean;
    };
    const [menu, wordsMenu] = [
      standsInMenu(said, false, 'paragraph'),
      standsInMenu(said, false, 'words'),
    ];
    step(() => sayKind(project, PROJECT, kind, { printed, asWritten, menu, wordsMenu }));
  }
  for (const digit of DIGITS) {
    const kind = valueAt(target, `keys/${digit}`);
    const had = valueAt(now(), `keys/${digit}`);
    if (kind === had) continue;
    step(() => sayKind(project, PROJECT, String(kind ?? had), { key: kind ? digit : '' }));
  }
  await settled();

  // ---- the designs of pages, each made of a page by the one that it is based on ----
  const pages = target.pages as Record<string, Said>;
  const isMade = (name: string) => designs().includes(name);
  const made = async (name: string): Promise<void> => {
    if (isMade(name)) return;
    const over = (pages[name].based as string | undefined) ?? 'text';
    await made(over);
    ids.push(name);
    await layPage(
      project,
      PROJECT,
      'left',
      designs().indexOf(over) + 1,
      laying('make', { name }),
      [],
    );
    await settled();
  };
  for (const name of Object.keys(pages)) if (isWanted(`pages/${name}`)) await made(name);

  // ---- the boxes on them ----
  for (const name of Object.keys(pages).sort((a, b) => chain(a).length - chain(b).length))
    for (const [box, said] of Object.entries(
      (pages[name].boxes ?? {}) as Record<string, Said | null>,
    )) {
      const page = designs().indexOf(name) + 1;
      const path = `pages/${name}/boxes/${box}`;
      if (!isMade(name) || !isWanted(path)) continue;
      if (!said) {
        if (!boxesOf(name).includes(box)) continue;
        await take({ page, box: { name: box, nth: 0 } });
        adjusting.choose(everyLike(name));
        await adjusting.letBoxGo();
        await settled();
        continue;
      }
      if (!boxesOf(name).includes(box)) {
        // Drawn on a page, and then said to be on every page like it, by the name that the type has for it.
        const drawn = saidOf(
          'box',
          { rect: { x: 10, y: 10, width: 50, height: 50 } },
          mapOf(page),
          {
            width: 400,
          },
        );
        let called: string | null = null;
        step(() => (called = drawBox(project, PROJECT, mapOf(page), drawn)));
        const [one] = project.adjustedIn(PROJECT);
        // While an option is changed it is on every such page already.
        const there = `pages/${name}/boxes/${called}/`;
        const already = Object.entries(project.designSaid(PROJECT)).flatMap(([of, value]) =>
          of.startsWith(there)
            ? [
                [of, undefined],
                [`${path}/${of.slice(there.length)}`, value],
              ]
            : [],
        );
        if (one) step(() => holdElsewhere(project, PROJECT, { drawn: one }, PROJECT, path));
        else step(() => project.sayDesign(PROJECT, Object.fromEntries(already)));
        await settled();
      }
      if ('carries' in said) {
        await take({ page, box: { name: box, nth: 0 } });
        adjusting.choose(everyLike(name));
        const id = at(said.carries, 'element');
        const brought = type.elements?.find((one) => one.id === id);
        if (brought && !project.node(String(id))) {
          if (!project.node(PROJECT)!.newTextsIn) {
            ids.push('boxes');
            step(() => placeForNew(project, PROJECT));
          }
          ids.push(brought.id);
          adjusting.containNew({ name: brought.name, blocks: brought.blocks });
        } else adjusting.sayOfBox({ carries: said.carries as CarriesSaid });
        await settled();
      }
    }

  // ---- all else, each by the setting that says it ----
  let was = '';
  // What a page is itself comes before its boxes, which can stand in one of its panels.
  const isOfBox = (path: string) => Number(path.includes('/boxes/'));
  const paths = [...differing(bare(now()), bare(target))].sort();
  for (const path of paths.sort((a, b) => isOfBox(a) - isOfBox(b))) {
    if (!isWanted(path)) continue;
    const [first, name, rest, ...more] = path.split('/');
    const value = valueAt(target, path);
    const say = async (way: Partial<Way> | null, of: string, one = path) => {
      if (was !== of) await take(way);
      was = of;
      if (turn(one, target)) return;
      // Some settings are there only once another is said, as where a sign stands.
      await take(way);
      if (!turn(one, target)) lacks.push(one);
    };
    if (first === 'styles') {
      const settings = rest ? [rest] : Object.keys((value ?? {}) as Said);
      if (!valueAt(now(), `styles/${name}`) && !wayTo(work, name, '')) {
        step(() => newStyle(project, PROJECT, name));
        await settled();
      }
      for (const setting of settings) {
        // A size that is said is no part of another any more.
        const whole = { scale: 'size', lineScale: 'lineSpacing' }[setting];
        if (whole && valueAt(target, `styles/${name}/${whole}`) !== undefined) continue;
        const way = wayTo(work, name, setting);
        if (was !== `${name} ${setting === 'wide'}`) await take(way);
        was = `${name} ${setting === 'wide'}`;
        const one = `styles/${name}/${setting}`;
        const level = way?.level;
        // The number of a level is said among what the level does.
        if (setting === 'sign' && level)
          sayLine(project, PROJECT, level.id, 'number', valueAt(target, one));
        else if (way && !turn(one, target)) {
          await take(way);
          if (!turn(one, target)) lacks.push(one);
        } else if (!way) lacks.push(one);
      }
    } else if (first === 'parts' || (first === 'uses' && name !== 'all')) {
      const { levels: all } = levelsAt(project, PROJECT);
      const lines = all.some(({ id }) => id === name) ? LEVEL_LINES : OTHER_LINES;
      const said = rest
        ? { [rest]: value }
        : first === 'uses' && value === undefined
          ? { page: '' }
          : ((value ?? {}) as Said);
      for (const [line, of] of Object.entries(said))
        if (lines.some((one) => one === line)) sayLine(project, PROJECT, name, line as Line, of);
        else {
          // Said at an element of it.
          await take({ over: 'element', element: `one: ${name}` });
          was = `element ${name}`;
          if (!turn(`${first}/${name}/${line}`, target)) lacks.push(`${first}/${name}/${line}`);
        }
    } else if (first === 'contents' && name === 'has')
      sayLine(project, PROJECT, rest, 'contents', value);
    else if (path === 'uses/all')
      for (const of of Object.keys(value as Said)) await say(null, 'document', `${path}/${of}`);
    else if (first === 'colours' || first === 'fonts')
      adjusting.sayNamed(first, name, (value as string | undefined) ?? null);
    else if (first === 'pages') {
      const page = designs().indexOf(name) + 1;
      const box = rest === 'boxes' ? more[0] : null;
      // A box that is there without a word, as that of the text, says more than nothing.
      const paths =
        box && more.length < 2 && isRecord(value)
          ? Object.keys(value).map((setting) => `${path}/${setting}`)
          : [path];
      for (const one of paths)
        if (box) await say({ page, box: { name: box, nth: 0 } }, `${name} ${box}`, one);
        else await say({ page }, name, one);
    } else if (first === 'captions')
      for (const of of name ? [`${first}/${name}`] : Object.keys((value ?? {}) as Said)) {
        if (was !== 'document') await take(null);
        was = 'document';
        const { dial } = work.dialAt(of) ?? {};
        const now = { text: '', kind: '', ...((valueAt(target, of) ?? {}) as Said) };
        if (!dial || !adjusting.fix(now, dial)) lacks.push(path);
      }
    else await say(null, 'document');
  }
  await settled();
  return lacks;
}

// ---- what the types say ----

/** What nothing in the window says yet, by the type, with why. */
const LACKING: Record<string, string[]> = {
  // A text at the inner side is aligned otherwise on the pages at the left: it is changed where it is said, but cannot be begun.
  magazine: ['pages/text/left'],
};

/** What sort of thing is said at a path of a design, and of what sort: what says it says all such. */
function sortOf(design: Said, path: string): string {
  const [first, name, rest, of, setting] = path.split('/');
  const isLevel = ((design.levels ?? []) as string[]).includes(name);
  switch (first) {
    case 'styles': {
      const looks = ['sign$', '^heading-', '-after-', '^(contents|list)', '-\\d$'];
      return [
        first,
        looks.find((look) => new RegExp(look).test(name)) ?? sortOfStyle(name),
        rest,
      ].join(' ');
    }
    case 'pages': {
      if (rest !== 'boxes') return `page ${rest}`;
      const said = valueAt(design, `pages/${name}/boxes/${of}`);
      const carries = at(said, 'carries');
      const what = of === 'text' ? 'text' : isRecord(carries) ? Object.keys(carries)[0] : carries;
      return ['box', what ?? '', said === null ? 'gone' : setting].join(' ');
    }
    case 'parts':
    case 'uses':
      return [first, name === 'all' ? name : isLevel ? 'level' : 'other', rest].join(' ');
    case 'numbering':
      return [first, ['all', 'levels'].includes(name) ? name : 'every', rest].join(' ');
    case 'colours':
    case 'fonts':
    case 'keys':
      return first;
    case 'kinds':
      return `${first} ${rest}`;
    default:
      return first === 'contents' && name === 'has' ? 'contents has' : path;
  }
}
const sortOfStyle = (name: string) => {
  const kind = KINDS.find(({ id }) => id === name);
  return ['figure', 'lead'].includes(name) ? name : (kind?.family ?? 'paragraph');
};

/** What a design has otherwise than another, each by the path of one thing that is said. */
const saidIn = (was: Said, now: Said): string[] =>
  [...differing(was, now)].flatMap((path) => {
    const value = valueAt(now, path);
    // What a size was a part of goes with the size that is said.
    if (value === undefined && /\/(scale|lineScale)$/.test(path)) return [];
    // A box is let go of whole, and what it contains is one thing.
    if (!isRecord(value) || path.endsWith('/carries')) return [path];
    return [...saidAll(value)].map(([under]) => `${path}/${under}`);
  });

/** Every type with its design, and with each option of its choices laid into that. */
function* allDesigns(): Generator<{ id: string; design: Said }> {
  for (const id of Object.keys(TYPES)) {
    const design = designOfType(id);
    yield { id, design };
    for (const option of (TYPES[id].choices ?? []).flatMap((choice) => choice.options))
      yield { id, design: laidOver(design, option.design) as Said };
  }
}

describe('all that the types that come with Glaukopis say', () => {
  it('is said by hand from a plain document, whatever it is of', async () => {
    const seen = new Set<string>();
    const lacking: Record<string, string[]> = {};
    const plain = bare(asByHand(designOfType('plain')).design);
    for (const { id, design: whole } of allDesigns()) {
      const { design, lacks } = asByHand(whole);
      if (lacks.length) (lacking[id] ??= []).push(...lacks);
      // Once for each sort of thing that is said: the novel and the poster are made whole below.
      const fresh = saidIn(plain, bare(design)).filter((path) => {
        const sort = sortOf(design, path);
        return !seen.has(sort) && !!seen.add(sort);
      });
      // Where a sign stands is said of what has one.
      for (const path of fresh.filter((one) => one.endsWith('/signOver')))
        fresh.push(path.replace(/Over$/, ''));
      if (!fresh.length) continue;
      const work = await atWork();
      const not = await make(work, design, typeOf(id), new Set(fresh));
      const now = designNow(work.project, PROJECT);
      const [made, wanted] = [bare(now), bare(design)];
      const other = fresh.filter(
        (path) =>
          !isSame(valueAt(made, path), valueAt(wanted, path)) &&
          !isSame(valueAt(now, path), valueAt(design, path)),
      );
      close();
      if (not.length || other.length) (lacking[id] ??= []).push(...not, ...other);
    }
    const told = Object.entries(lacking).map(([id, paths]) => [id, [...new Set(paths)].sort()]);
    expect(Object.fromEntries(told)).toEqual(LACKING);
    // So many sorts of things there are, so that none is passed by.
    expect(seen.size).toBeGreaterThan(200);
  }, 120_000);

  it('has its place in the window also where it is beside the design', () => {
    const types = Object.values(TYPES);
    const says = new Set(types.flatMap((type) => Object.keys(type)));
    expect([...says].filter((what) => !(what in BESIDE)).sort()).toEqual([]);
    // Every requirement has a field (`document/window/Requirements.svelte`).
    const required = types.flatMap(({ requirements }) => Object.keys(requirements ?? {}));
    const fields: readonly string[] = REQUIRED;
    expect([...new Set(required)].filter((what) => !fields.includes(what))).toEqual([]);
    // Every part that a type lists can be put into a document, and is then asked about as that is saved.
    const parts = types.flatMap(({ contents = [], kinds = [] }) => [
      ...contents.map((item) => ('part' in item ? item.part : item.kind)),
      ...kinds,
    ]);
    const made = ['body', 'notes'];
    expect([...new Set(parts)].filter((id) => !made.includes(id) && !partSpec(id))).toEqual([]);
    // What a type calls otherwise is its bibliography, which has the name of the element, and its notes.
    const called = types.flatMap((type) => Object.keys(type.called ?? {}));
    expect([...new Set(called)].sort()).toEqual(['bibliography', 'notes']);
  });
});

/** What a type says beside its design, and by what it is said by hand. */
const BESIDE: Record<string, string> = {
  id: 'made up as it is saved',
  name: 'asked as it is saved (`document/window/OwnTypeSaving.svelte`)',
  group: 'the writer’s own',
  source:
    'where the requirements of a journal were read, which are the program’s to tell: the writer has the description and the note',
  basedOn: 'a convenience: one of the writer’s own is whole',
  design: 'all that is said of the pages, above',
  elements: 'what boxes contain (`boxes/Contains.svelte`)',
  style: 'the reference style, in Document properties',
  called: 'the names in the document that is saved',
  contents: 'the parts that are checked as it is saved',
  kinds: 'the same',
  passageKinds: 'at the kind: Paragraph kind menu',
  kindKeys: 'at the kind: Key',
  requirements: 'the fields of the checklist',
  choices: '*Choices*',
  outputs: 'which kinds of file a type makes comes with those',
};

// ---- two of them, whole and saved ----

/** What stands in an element that a type brings: its words, and what its fields say. */
const words = ({ blocks = [] }: ElementOfType) =>
  blocks.map((block) =>
    block.kind === 'paragraph'
      ? block.content.map((i) =>
          i.kind === 'text' ? i.text : i.kind === 'field' ? [i.says, i.of ?? null] : i,
        )
      : block,
  );

describe('a type made by hand and saved', () => {
  it.each(['novel', 'poster'])(
    'is as that of the program: %s',
    async (id) => {
      const type = typeOf(id);
      const whole = designOfType(id);
      const work = await atWork();
      const { project, settled } = work;
      expect(await make(work, asByHand(whole).design, type)).toEqual([]);

      // Its choices: each option is changed to what it is, and the first is what the document then has again.
      const changing = new Changing(project, PROJECT);
      const options = new Map<string, Said>();
      for (const choice of type.choices ?? []) {
        changing.make();
        const { id: made } = changing.all.at(-1)!;
        changing.call(made, choiceName(choice));
        for (const [i, option] of choice.options.entries()) {
          if (i) changing.makeOption(made);
          const { id: now } = changing.all.at(-1)!.options[i];
          changing.callOption(made, now, optionName(choice, option));
          const { design, lacks } = asByHand(laidOver(whole, option.design) as Said);
          options.set(`${choiceName(choice)}: ${optionName(choice, option)}`, design);
          changing.begin(made, now);
          await settled();
          expect(await make(work, design, type)).toEqual([]);
          changing.done();
          await settled();
          // What is lacking of an option is told above.
          expect(lacks.every((path) => LACKING[id]?.includes(path))).toBe(true);
        }
        changing.choose(made, changing.all.at(-1)!.options[0].id);
        await settled();
      }

      // An element of each part, in their order, with the text among them; and the bibliography, by its name.
      const parts = (whole.others ?? []) as string[];
      const level = ((whole.levels ?? []) as string[]).at(-1)!;
      const is: Record<string, string> = {};
      const body = type.contents.findIndex((item) => 'part' in item && item.part === 'body');
      const before = type.contents
        .slice(0, body)
        .map((item) => ('part' in item ? item.part : item.kind));
      const isPlain = id === 'poster';
      for (const part of isPlain ? [] : parts) {
        if (!before.includes(part as never) && !Object.values(is).includes(level))
          is[project.addChild(PROJECT, { title: 'One', body: 'It was night.' })!] = level;
        is[addOther(project, PROJECT, part)!] = part;
      }
      const works = addOther(project, PROJECT, 'bibliography')!;
      is[works] = 'bibliography';
      if (type.called?.bibliography) project.setTitle(works, type.called.bibliography);
      project.setDocument(PROJECT, { style: type.style });
      const { order } = partsForType(project, PROJECT, is);
      const checked = order.filter((one) => one === 'body' || (!isPlain && parts.includes(one)));
      const of = await documentAsType(project, PROJECT);
      const saved = ownTypeOf(of, type.name, '', isPlain ? undefined : checked, 'By hand');

      expect(bare(saved.design!)).toEqual(bare(asByHand(whole).design));
      if (!isPlain) expect(saved.design!.others).toEqual(parts);
      // Each choice makes of it what that of the program does.
      const chosen = new Map(
        saved.choices!.flatMap((choice) =>
          choice.options.map((option) => [
            `${choice.name}: ${option.name}`,
            bare(withOption(saved.design!, choice, option)),
          ]),
        ),
      );
      expect(options.size).toBeGreaterThan(4);
      expect([...chosen.keys()]).toEqual([...options.keys()]);
      for (const [name, design] of options) expect(chosen.get(name), name).toEqual(bare(design));
      // The elements of its boxes have the same in them. Their names are words, as the writer’s own are, and do not
      // follow the language of the next document.
      const elements = (all: ElementOfType[] = []) =>
        Object.fromEntries(all.map((one) => [one.id, words(one)]));
      const named = namedInBoxes([whole, type.choices]);
      expect(elements(saved.elements)).toEqual(
        elements(type.elements!.filter((one) => named.includes(one.id))),
      );
      // It suggests the same parts, but for a cover, which the novel has in no pages: its afterword stands in its
      // order, and not after the rest.
      const suggested = (one: Template) =>
        suggestedParts(one)
          .filter((part) => part !== 'cover')
          .sort();
      if (!isPlain) expect(suggested(saved)).toEqual(suggested(type));
      expect(saved).toMatchObject({
        style: type.style,
        requirements: type.requirements,
        outputs: type.outputs,
        description: 'By hand',
        ...(type.called ? { called: type.called } : {}),
      });
    },
    120_000,
  );
});

describe('a type saved of a document that was changed', () => {
  it.each(['poster', 'leaflet', 'book-cover'])(
    'has its row of pages, those laid by hand too, and the elements of all their boxes: %s',
    async (id) => {
      const project = new Project(null);
      project.begin('One sheet');
      await chooseType(project, PROJECT, id);
      const before = designNow(project, PROJECT);
      // A page more, with a text of its own and one that stands elsewhere in the document.
      const chapter = project.addChild(PROJECT, { title: 'One', body: 'It was night.' })!;
      const told = newForBox(project, PROJECT, { name: 'Printed by', blocks: [paragraph([])] });
      const boxes = {
        by: { carries: { element: told }, foot: 10 },
        more: { carries: { element: chapter } },
      };
      const then = [
        ...((valueAt(before, 'uses/all/then') as string[] | undefined) ?? []),
        'page-a',
      ];
      project.transact(() =>
        writeLaid(project, PROJECT, {
          page: 2,
          say: { 'pages/page-a': { own: true, based: 'text', boxes }, 'uses/all/then': then },
        }),
      );
      const was = designNow(project, PROJECT);
      await saveOwnType(project, PROJECT, 'Mine');
      // The document has the pages that it had.
      expect(designNow(project, PROJECT)).toEqual(was);

      const other = new Project(null);
      other.begin('Another');
      await chooseType(other, PROJECT, 'mine');
      const now = designNow(other, PROJECT);
      const waits = structuredClone(was) as { pages: Record<string, { boxes: typeof boxes }> };
      waits.pages['page-a'].boxes.more.carries.element = '';
      expect(now).toEqual(waits);
      const names = (p: typeof project) =>
        (p.tree(PROJECT).children.get(p.ofTypeIn(PROJECT)!) ?? []).map((of) => p.node(of)!.title);
      expect(names(other)).toEqual(names(project));
      expect(names(other)).toContain('Printed by');
    },
  );
});
