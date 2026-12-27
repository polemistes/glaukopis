import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PagesMade, PagesRequest, PageDrawn, PageMap } from '$lib/api/pages';

// The pages follow the project, so with the browser's Svelte: the tests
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

/** The core, as far as the window knows it: what it was asked, and the pages it has. */
let core: {
  made: PagesRequest[];
  drawn: number[][];
  maps: number[][];
  stopped: string[];
  stamps: number[];
  make: (request: PagesRequest) => Promise<PagesMade>;
};
const made = (): PagesMade => ({
  pages: core.stamps.map((stamp, i) => ({ stamp, width: 400, height: 600, label: `${i + 1}` })),
  single: false,
  trouble: [],
});

vi.mock('$lib/api/pages', () => ({
  LACKING: 'lacking',
  pagesMake: (request: PagesRequest) => {
    core.made.push(structuredClone(request));
    return core.make(request);
  },
  pagesDrawn: async (_: string, numbers: number[]): Promise<PageDrawn[]> => {
    core.drawn.push(numbers);
    return numbers.map((number) => ({
      number,
      stamp: core.stamps[number - 1],
      svg: `<svg>${core.stamps[number - 1]}</svg>`,
    }));
  },
  pagesMaps: async (_: string, numbers: number[]): Promise<PageMap[]> => {
    core.maps.push(numbers);
    return numbers.map((number) => ({
      number,
      stamp: core.stamps[number - 1],
      left: false,
      boxes: [],
    }));
  },
  pagesFind: async (_: string, __: unknown, from: number) => ({
    page: from,
    x: 0,
    y: 0,
    width: 1,
    height: 1,
  }),
  pagesStop: async (key: string) => void core.stopped.push(key),
}));
vi.mock('$lib/document/documents.svelte', () => ({
  documents: {
    choice: () => ({ style: 'harvard', template: 'plain' }),
    choiceRead: async () => ({ style: 'harvard', template: 'plain' }),
  },
  styleAsked: (_: unknown, style: string) => ({ style }),
}));
const carrying = { here: '' };
vi.mock('$lib/document/carrying-fonts', () => ({
  carriedLooked: async () => {},
  carriedHere: () => carrying.here,
  carryFonts: async (project: { keepFonts(of: object[]): void }, used: unknown) => {
    if (used) project.keepFonts([OWN]);
  },
}));
const OWN = { hash: 'a'.repeat(64), name: 'Own.ttf', extension: 'ttf', families: ['Own'] };
vi.mock('$lib/document/designs', () => ({
  designAt: (project: { designSaid(of: string): object }, at: string) => ({
    changes: [project.designSaid(at)],
  }),
}));

const { flushSync } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { fillBody } = await import('$lib/project/model/text');
const { PROJECT } = await import('$lib/project/model/types');
const { AFTER, Pages } = await import('./pages.svelte');
const { files } = await import('$lib/files/store.svelte');

/** A project of two parts with a paragraph each. */
function book() {
  const project = new Project(null);
  project.begin('Wrath');
  const first = project.addChild(PROJECT, { title: 'One', body: 'Sing, goddess' })!;
  const second = project.addChild(PROJECT, { title: 'Two', body: 'of Achilles' })!;
  const write = (id: string, text: string) =>
    project.transact(() => fillBody(project.fragment(id, 'body')!, text));
  return { project, first, second, write };
}

let made_: string[] = [];
let let_go: string[] = [];
let close = () => {};

/** The pages of the project, followed as a component follows them. */
function shown(project: InstanceType<typeof Project>) {
  const pages = new Pages('side', project, PROJECT);
  close = $effect.root(() => pages.follow());
  flushSync();
  return pages;
}
/** What was begun is done, with nothing of the time that is waited for. */
const settled = () => vi.advanceTimersByTimeAsync(0);

beforeEach(() => {
  vi.useFakeTimers();
  core = {
    made: [],
    drawn: [],
    maps: [],
    stopped: [],
    stamps: [1, 2, 3, 4, 5, 6, 7, 8],
    make: async () => made(),
  };
  made_ = [];
  let_go = [];
  let n = 0;
  URL.createObjectURL = () => {
    made_.push(`blob:${++n}`);
    return `blob:${n}`;
  };
  URL.revokeObjectURL = (url) => void let_go.push(url);
});
afterEach(() => {
  close();
  vi.useRealTimers();
});

describe('the pages of a document', () => {
  it('are made at once when they are shown, and the texts are sent once', async () => {
    const { project, first, write } = book();
    const pages = shown(project);
    await settled();
    expect(pages.pages).toHaveLength(8);
    expect(core.made).toHaveLength(1);
    expect(core.made[0].document.sections.every((s) => s.blocks)).toBe(true);

    write(first, 'Sing, o goddess');
    await vi.advanceTimersByTimeAsync(AFTER.most);
    expect(core.made).toHaveLength(2);
    // Only the text that was written in is sent again.
    expect(core.made[1].document.sections.map((s) => !!s.blocks)).toEqual([true, false]);
  });

  it('are made again only when the writing pauses', async () => {
    const { project, first, write } = book();
    shown(project);
    await settled();
    for (const text of ['a', 'ab', 'abc']) {
      write(first, text);
      await vi.advanceTimersByTimeAsync(AFTER.least / 2);
    }
    expect(core.made).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(AFTER.most);
    expect(core.made).toHaveLength(2);
  });

  it('are made again at once for what is said of them, and when that is taken back', async () => {
    const { project, first } = book();
    const pages = shown(project);
    await settled();
    core.make = async () => ({ ...made(), asleep: ['a'], called: { b: 'Scene 2' } });
    project.checkpoint();
    project.sayDesign(PROJECT, { 'styles/text/size': { by: 0.5 } });
    flushSync();
    await settled();
    expect(core.made).toHaveLength(2);
    expect(core.made[1].changes).toEqual([{ 'styles/text/size': { by: 0.5 } }]);
    expect(pages.madeWith).toBe(project.pagesChanged);
    expect([...pages.asleep]).toEqual(['a']);
    expect(pages.called).toEqual({ b: 'Scene 2' });
    project.undo();
    flushSync();
    await settled();
    expect(core.made).toHaveLength(3);
    // What is said of an element that has no part in these pages is heard, and changes nothing.
    project.sayDesign(first, { 'styles/text/size': 9 });
    await vi.advanceTimersByTimeAsync(AFTER.most);
    expect(core.made).toHaveLength(3);
    expect(pages.madeWith).toBe(project.pagesChanged);
  });

  it('are not made again for what changes nothing in the document', async () => {
    const { project } = book();
    const pages = shown(project);
    await settled();
    pages.later();
    await vi.advanceTimersByTimeAsync(AFTER.most);
    expect(core.made).toHaveLength(1);
  });

  it('are made once again where the document came to carry a font they are set in, with that, and are then as they were', async () => {
    const { project } = book();
    const lacking = { family: 'Own', whose: 'computer' as const, files: ['/fonts/own.ttf'] };
    core.make = async (request) => ({ ...made(), ...(request.fonts ? {} : { fonts: [lacking] }) });
    const pages = shown(project);
    pages.look([1], []);
    await settled();
    expect(core.made[0].fonts).toBeUndefined();
    const drawn = core.drawn.length;
    for (let i = 0; i < 4; i++) await vi.advanceTimersByTimeAsync(AFTER.most);
    expect(core.made.map((request) => request.fonts)).toEqual([undefined, [OWN.hash]]);
    expect(core.drawn).toHaveLength(drawn);
  });

  it('are made again when the file of a font that the document carries has come', async () => {
    const { project } = book();
    project.keepFonts([OWN]);
    const pages = shown(project);
    await settled();
    carrying.here = OWN.hash;
    pages.later();
    await vi.advanceTimersByTimeAsync(AFTER.most);
    expect(core.made.map((request) => request.fonts)).toEqual([[OWN.hash], [OWN.hash]]);
    carrying.here = '';
  });

  it('are never made twice at once, and what was written meanwhile is made after', async () => {
    const { project, first, write } = book();
    let there = (_: PagesMade) => {};
    core.make = () => new Promise((done) => (there = done));
    const pages = shown(project);
    await settled();
    write(first, 'one');
    await vi.advanceTimersByTimeAsync(AFTER.most);
    write(first, 'two');
    await vi.advanceTimersByTimeAsync(AFTER.most);
    expect(core.made).toHaveLength(1);
    expect(pages.working).toBe(true);
    there(made());
    await settled();
    expect(core.made).toHaveLength(2);
    expect(JSON.stringify(core.made[1])).toContain('two');
    there(made());
    await settled();
    expect(pages.working).toBe(false);
  });

  it('are sent whole where the core has not kept what was sent before', async () => {
    const { project, first, write } = book();
    shown(project);
    await settled();
    write(first, 'new');
    core.make = async (request) => {
      if (request.document.sections.some((s) => !s.blocks))
        throw { kind: 'lacking', message: 'texts are lacking' };
      return made();
    };
    await vi.advanceTimersByTimeAsync(AFTER.most);
    expect(core.made).toHaveLength(3);
    expect(core.made[2].document.sections.every((s) => s.blocks)).toBe(true);
  });

  it('say why they could not be made, stay as they were, and are made when tried again', async () => {
    const { project, first, write } = book();
    const pages = shown(project);
    await settled();
    core.make = async () => {
      throw { kind: 'failed', message: 'There is no Pandoc' };
    };
    write(first, 'new');
    await vi.advanceTimersByTimeAsync(AFTER.most);
    expect(pages.failure).toBe('There is no Pandoc');
    expect(pages.pages).toHaveLength(8);
    core.make = async () => made();
    await pages.refresh(true);
    expect(pages.failure).toBeNull();
  });

  it('are let go of when they are no longer shown', async () => {
    const { project } = book();
    const pages = shown(project);
    await settled();
    pages.look([1], [1]);
    await settled();
    close();
    expect(core.stopped).toEqual(['side']);
    expect(let_go).toEqual(made_);
  });
});

describe('an image in the text that is not on this computer', () => {
  it('is seen on the pages when it has come from another, though nothing else is changed', async () => {
    const { project, first } = book();
    const file = 'c'.repeat(64);
    project.addFigure(first, { hash: file, extension: 'png', name: 'map' });
    files.files = [];
    files.loaded = true;
    const place = { element: first, steps: [{ block: 1 }] };
    const usual = core.make;
    core.make = async () => ({
      ...made(),
      trouble: files.get(file)?.exists ? [] : [{ kind: 'picture', page: 1, name: 'map', place }],
    });
    const pages = shown(project);
    await settled();
    const before = core.made.length;
    expect(pages.trouble).toHaveLength(1);
    files.put({ hash: file, exists: true } as never);
    flushSync();
    await vi.advanceTimersByTimeAsync(AFTER.most);
    expect([core.made.length, pages.trouble]).toEqual([before + 1, []]);
    // And the pages are not made once more for it.
    pages.later();
    await vi.advanceTimersByTimeAsync(AFTER.most);
    expect(core.made.length).toBe(before + 1);
    core.make = usual;
  });
});

describe('the pictures of the pages', () => {
  it('are asked for where they are in view first, and then those beside them', async () => {
    const pages = shown(book().project);
    await settled();
    pages.look([3, 4], [1, 2, 3, 4, 5, 6]);
    await settled();
    expect(core.drawn).toEqual([
      [3, 4],
      [1, 2, 5, 6],
    ]);
    expect(pages.picture(3)).toBe('<svg>3</svg>');
    expect(pages.picture(7)).toBeUndefined();
    // Looked at again, nothing is asked for.
    pages.look([4, 5], [2, 3, 4, 5, 6]);
    await settled();
    expect(core.drawn).toHaveLength(2);
  });

  it('are kept for a page that only has another number', async () => {
    const { project, first, write } = book();
    const pages = shown(project);
    await settled();
    pages.look([1, 2, 3], [1, 2, 3]);
    await settled();
    core.stamps = [1, 99, 2, 3, 4];
    write(first, 'longer');
    await vi.advanceTimersByTimeAsync(AFTER.most);
    expect(core.drawn).toEqual([[1, 2, 3], [2]]);
    expect(pages.picture(3)).toBe('<svg>2</svg>');
    expect(pages.picture(2)).toBe('<svg>99</svg>');
  });

  it('stay where they are until those of the pages as they now are have come', async () => {
    const { project, first, write } = book();
    const pages = shown(project);
    await settled();
    pages.look([1], [1]);
    await settled();
    const before = pages.picture(1);
    const api = await import('$lib/api/pages');
    let come = (_: PageDrawn[]) => {};
    vi.spyOn(api, 'pagesDrawn').mockImplementationOnce(() => new Promise((done) => (come = done)));
    core.stamps = [11];
    write(first, 'other');
    await vi.advanceTimersByTimeAsync(AFTER.most);
    expect(pages.pages[0].stamp).toBe(11);
    expect(pages.picture(1)).toBe(before);
    come([{ number: 1, stamp: 11, svg: '<svg/>' }]);
    await settled();
    expect(pages.picture(1)).not.toBe(before);
  });

  it('are let go far from what is looked at', async () => {
    core.stamps = Array.from({ length: 200 }, (_, i) => i + 1);
    const pages = shown(book().project);
    await settled();
    pages.look([1, 2], [1, 2, 3, 4]);
    await settled();
    expect(pages.picture(1)).toBeDefined();
    pages.look([150], [148, 149, 150, 151, 152]);
    await settled();
    expect(pages.picture(150)).toBeDefined();
    expect(pages.picture(1)).toBeUndefined();
  });
});

describe('a page with what goes on past its edges', () => {
  it('has the page that faces it, as much as is seen of it', async () => {
    const past = 9;
    core.make = async () => {
      const { pages, ...rest } = made();
      return { ...rest, pages: pages.map((one) => ({ ...one, past })) };
    };
    const pages = shown(book().project);
    await settled();
    // The first stands alone at the right.
    expect(pages.paper(1, true)).toMatchObject({ width: 400, height: 600, past });
    expect(pages.paper(1, true)?.facing).toBeUndefined();
    expect(pages.paper(2, true)?.facing).toEqual({ left: false, width: 400, past });
    expect(pages.paper(3, true)?.facing).toEqual({ left: true, width: 400, past });
    expect(pages.paper(3, false)?.facing).toEqual({ left: true, width: 0 });
    expect(pages.paper(99, true)).toBeUndefined();
  });
});

describe('what stands where on the pages', () => {
  it('is asked for once, and anew when the pages are made anew, though a page looks as it did', async () => {
    const { project, first, write } = book();
    const pages = shown(project);
    await settled();
    await pages.maps([1, 2]);
    expect((await pages.map(2))?.number).toBe(2);
    await Promise.all([pages.map(3), pages.map(3)]);
    expect(core.maps).toEqual([[1, 2], [3]]);
    write(first, 'other');
    await vi.advanceTimersByTimeAsync(AFTER.most);
    await pages.map(2);
    expect(core.maps).toEqual([[1, 2], [3], [2]]);
    expect(await pages.map(99)).toBeNull();
  });

  it('finds what is read again where its text is the same and its page is another', async () => {
    const { project, first, second, write } = book();
    const pages = shown(project);
    await settled();
    const read = () => ({
      page: 5,
      spot: { element: second, steps: [{ block: 0 }], at: 0 },
      text: project.stampOf(second)!,
    });
    pages.read = read();
    // Nothing is sought while the page is as it was.
    write(first, 'one');
    await vi.advanceTimersByTimeAsync(AFTER.most);
    expect(pages.readOn).toBeNull();
    // Every page after the second has another number on it, and looks otherwise.
    core.stamps = [1, 2, 33, 34, 35, 36, 37, 38, 39];
    write(first, 'two');
    await vi.advanceTimersByTimeAsync(AFTER.most);
    expect(pages.readOn).toBe(3);
    // Where one writes in the text that is read, the letter may stand elsewhere.
    core.stamps = [1, 2, 43, 44, 45, 46];
    write(second, 'three');
    await vi.advanceTimersByTimeAsync(AFTER.most);
    expect(pages.readOn).toBeNull();
  });

  it('is sought in the pages as the text is now', async () => {
    const { project, first, write } = book();
    const pages = shown(project);
    await settled();
    write(first, 'just written');
    const found = await pages.find({ element: first, steps: [{ block: 0 }], at: 3 }, 4);
    expect(core.made).toHaveLength(2);
    expect(found?.page).toBe(4);
  });
});
