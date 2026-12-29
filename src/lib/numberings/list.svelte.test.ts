import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DesignSaid, DesignShown } from '$lib/api/design';
import type { Numbering } from '$lib/api/numberings';
import type { Design } from '$lib/api/pages';
import type { ParagraphBlock } from '$lib/api/text';
import type { Template } from '$lib/api/templates';
import type { MenuItem } from '$lib/ui/menu.svelte';

// The list is mounted and pressed, so with the browser's Svelte: the tests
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
/** What the core tells of the numberings of a design: those that it has, with what the document says of them otherwise. */
vi.mock('$lib/api/design', async (original) => ({
  ...(await original<object>()),
  designShown: async ({ design, changes }: DesignSaid): Promise<Partial<DesignShown>> => {
    const all = structuredClone((design?.numberings ?? {}) as Record<string, object>);
    for (const said of changes ?? [])
      for (const [path, value] of Object.entries(said)) {
        const [of, id, name] = path.split('/');
        if (of === 'numberings') Object.assign(all[id], { [name]: value });
      }
    return { numberings: Object.entries(all).map(([id, of]) => ({ id, ...of }) as Numbering) };
  },
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  fontsList: async () => [],
  fontsScripts: async () => ['Grek', 'Hebr'],
}));

const { giveKinds } = await import('$lib/document/typed');
const { flushSync, mount, unmount } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { writeBody } = await import('$lib/project/model/blocks');
const { paragraph } = await import('$lib/project/model/text');
const { newForBox } = await import('$lib/document/boxes');
const { confirmations } = await import('$lib/ui/confirm.svelte');
const { closeMenu, menuState } = await import('$lib/ui/menu.svelte');
const { settings } = await import('$lib/state/settings.svelte');
const { askNewNumbering, askNumbering } = await import('./asking.svelte');
const { numberingItem } = await import('./menu');
const { default: NumberingHost } = await import('./NumberingHost.svelte');
const { default: NumberingList } = await import('./NumberingList.svelte');
const { shown: shownIn, words } = await import('./testing');

// The browser's, which jsdom does not have.
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    disconnect() {}
  },
);
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};

type Shown = InstanceType<typeof Project>;
const shown: Record<string, unknown>[] = [];
afterEach(() => {
  closeMenu();
  for (const one of shown.splice(0)) void unmount(one);
  document.body.replaceChildren();
  settings.set('savedNumberings', []);
});

/** What was done has been told, by the project and by the core. */
const settled = async () => {
  await new Promise((done) => setTimeout(done, 20));
  flushSync();
};
const all = (css: string) => [...document.querySelectorAll<HTMLElement>(css)];
const one = <T extends HTMLElement = HTMLElement>(css: string) => document.querySelector<T>(css)!;
const press = async (css: string) => {
  one(css).click();
  await settled();
};
const say = async (setting: string, value: string) => {
  const field = one<HTMLInputElement>(`[data-numbering-setting="${setting}"] :is(input, select)`);
  field.value = value;
  field.dispatchEvent(new Event('change', { bubbles: true }));
  await settled();
};
/** Chooses in the menu that is open, by the words of a line, or of one in what opens from it. */
const choose = async (...words: string[]) => {
  let items = menuState.current!.items;
  for (const [n, label] of words.entries()) {
    const item = items.find((one) => 'label' in one && one.label === label)!;
    if (n < words.length - 1) items = (item as { items: typeof items }).items;
    else (item as { action: () => void }).action();
  }
  closeMenu();
  await settled();
};

async function list(project: Shown, element = PROJECT) {
  shown.push(mount(NumberingList, { target: document.body, props: { project, element } }));
  await settled();
}
function sea() {
  const project = new Project(null);
  project.begin('The sea');
  const chapter = project.addChild(PROJECT, { title: 'Winds' })!;
  project.undoManager.clear();
  return { project, chapter };
}
const own = (project: Shown, id = PROJECT) =>
  project.node(id)!.numberings.map(({ id: _id, ...of }) => of);
const rows = () => all('[data-numbering] .name').map((el) => el.textContent!.trim());

describe('the list of the numberings of an element', () => {
  it('adds one by one press, open to be changed, each change being a step of undo', async () => {
    const { project } = sea();
    await list(project);
    await press('[data-numbering-new]');
    expect(own(project)).toEqual([{ numbers: 'lines' }]);
    expect(rows()).toEqual(['Lines Left margin']);
    const told = (name: string) =>
      one<HTMLInputElement>(`[data-numbering-setting="${name}"] :is(input, select)`)?.value;
    expect(['numbers', 'every', 'position'].map(told)).toEqual(['lines', '5', 'left']);
    await say('every', '10');
    await say('position', 'right');
    expect(own(project)).toEqual([{ numbers: 'lines', every: 10, position: 'right' }]);
    project.undo();
    await settled();
    expect(own(project)).toEqual([{ numbers: 'lines', every: 10 }]);
    // What cannot be read is marked, and is not kept.
    await say('every', 'often');
    expect(one('.invalid').getAttribute('aria-invalid')).toBe('true');
    expect(own(project)).toEqual([{ numbers: 'lines', every: 10 }]);
    project.undo();
    project.undo();
    await settled();
    expect([own(project), rows()]).toEqual([[], []]);
  });

  it('shows of the others only what has something to say', async () => {
    const { project, chapter } = sea();
    project.addNumbering(PROJECT, { numbers: 'lines' }, 'l');
    await list(project);
    await press('[data-numbering-open]');
    await press('[data-numbering-more]');
    const settingsShown = () =>
      all('[data-numbering-setting]').map((el) => el.dataset.numberingSetting);
    // No element is over the topmost one, and there is no other numbering.
    expect(settingsShown()).toEqual([
      ...['numbers', 'every', 'position', 'name', 'kinds', 'empty', 'form', 'text'],
      ...['refers', 'begin', 'step', 'again', 'first', 'distance', 'font', 'size', 'colour'],
      'style',
    ]);
    expect(all('[data-numbering-put]')).toHaveLength(0);
    // Added in the list, it is on from the top of the element, and its count goes on through all of it.
    expect(one<HTMLSelectElement>('[data-numbering-setting="again"] select').value).toBe('never');
    await say('numbers', 'places');
    expect(settingsShown()).not.toContain('kinds');
    await say('position', 'above');
    expect(settingsShown()).toEqual(expect.arrayContaining(['align', 'after']));
    expect(settingsShown()).not.toContain('distance');
    for (const mounted of shown.splice(0)) void unmount(mounted);
    project.addNumbering(chapter, { numbers: 'lines' }, 'c');
    await list(project, chapter);
    await press('[data-numbering="c"] [data-numbering-open]');
    await press('[data-numbering-more]');
    expect(settingsShown()).toContain('belongs');
    await say('belongs', PROJECT);
    expect([own(project, chapter), own(project).length]).toEqual([[], 2]);
  });

  it('has fonts for single scripts beside a font of its own, and beside no other', async () => {
    const { project } = sea();
    project.addNumbering(PROJECT, { numbers: 'lines', look: { font: 'Andika' } }, 'l');
    await list(project);
    await press('[data-numbering-open]');
    await press('[data-numbering-more]');
    await press('[data-numbering-setting="font"] [data-add-script]');
    await choose('Greek');
    const font = { family: 'Andika', scripts: { Grek: 'Andika' } };
    expect(own(project)).toEqual([{ numbers: 'lines', look: { font } }]);
    expect(all('[data-font-script]')).toHaveLength(1);
    project.undo();
    for (const look of [undefined, { font: '@heading' }]) {
      project.changeNumbering(PROJECT, 'l', { look });
      await settled();
      expect(all('[data-add-script]')).toHaveLength(0);
    }
  });

  it('has the number of another put into the text by its name, which follows when that is called something else', async () => {
    const { project } = sea();
    project.addNumbering(PROJECT, { numbers: 'places', name: 'Chapter' }, 'c');
    project.addNumbering(PROJECT, { numbers: 'places', name: 'Verse' }, 'v');
    await list(project);
    await press('[data-numbering="v"] [data-numbering-open]');
    await press('[data-numbering-more]');
    await press('[data-numbering-setting="refers"] [data-numbering-put]');
    await choose('Chapter');
    const field = () => one<HTMLInputElement>('[data-numbering-setting="refers"] input').value;
    expect(field()).toBe('%n%{Chapter}');
    await say('refers', '%{chapter}:%n');
    expect(project.node(PROJECT)!.numberings[1].refers).toBe('%{c}:%n');
    project.changeNumbering(PROJECT, 'c', { name: 'Book' });
    await settled();
    expect(field()).toBe('%{Book}:%n');
    await say('refers', '%{Chapter}:%n');
    expect(all('[data-numbering-setting="refers"] .invalid')).toHaveLength(1);
    expect(project.node(PROJECT)!.numberings[1].refers).toBe('%{c}:%n');
  });

  it('calls each the same wherever one is named, also where several have no name', async () => {
    const { project } = sea();
    for (const id of ['p1', 'p2', 'p3']) project.addNumbering(PROJECT, { numbers: 'places' }, id);
    await list(project);
    const listed = all('[data-numbering] .name > span').map((el) => el.textContent);
    expect(listed).toEqual(['Places', 'Places (2)', 'Places (3)']);
    await press('[data-numbering="p1"] [data-numbering-open]');
    await press('[data-numbering-more]');
    const again = [
      ...one<HTMLSelectElement>('[data-numbering-setting="again"] select').options,
    ].map((option) => option.textContent!.trim());
    expect(again.slice(-2)).toEqual(['At each “Places (2)”', 'At each “Places (3)”']);
    await press('[data-numbering-setting="text"] [data-numbering-put]');
    const offered = menuState.current!.items.map((item) => ('label' in item ? item.label : '-'));
    expect(offered).toEqual(['Places (2)', 'Places (3)']);
    await choose('Places (3)');
    expect(project.node(PROJECT)!.numberings[0].text).toBe('%n%{p3}');
    const field = () => one<HTMLInputElement>('[data-numbering-setting="text"] input').value;
    expect(field()).toBe('%n%{Places (3)}');
    await say('text', '%{Places (2)}%n');
    expect(project.node(PROJECT)!.numberings[0].text).toBe('%{p2}%n');
  });

  it('has the count begin with the same number where that is written in another form', async () => {
    const { project, chapter } = sea();
    writeBody(project.fragment(chapter, 'body')!, [paragraph([words('Of the winds.')])]);
    project.addNumbering(PROJECT, { numbers: 'paragraphs', form: 'a' }, 'p');
    const begins = () => [
      one<HTMLInputElement>('[data-numbering-setting="begin"] input').value,
      shownIn(project, chapter)[0].label,
    ];
    await list(project);
    await press('[data-numbering-open]');
    await press('[data-numbering-more]');
    await say('begin', 'c');
    expect(begins()).toEqual(['c', 'c']);
    await say('form', '1');
    expect(begins()).toEqual(['3', '3']);
    // Both are one step.
    project.undo();
    await settled();
    expect(own(project)).toEqual([{ numbers: 'paragraphs', form: 'a', begin: 'c' }]);
    expect(begins()).toEqual(['c', 'c']);
  });

  it('has them put in another order and taken away, and those from over it turned off alone', async () => {
    const { project, chapter } = sea();
    project.addNumbering(PROJECT, { numbers: 'places', name: 'Chapter' }, 'c');
    project.addNumbering(PROJECT, { numbers: 'lines' }, 'l');
    await list(project);
    await press('[data-numbering="l"] [data-numbering-menu]');
    await choose('Move up');
    expect(rows()).toEqual(['Lines Left margin', 'Chapter Places · In the text']);
    await press('[data-numbering="c"] [data-numbering-menu]');
    await choose('Remove');
    expect(rows()).toEqual(['Lines Left margin']);
    for (const mounted of shown.splice(0)) void unmount(mounted);

    await list(project, chapter);
    expect(all('h4').map((el) => el.textContent)).toEqual(['From The sea']);
    expect(all('[data-numbering-open], [data-numbering-menu]')).toHaveLength(0);
    await press('[data-numbering="l"] input');
    expect(project.node(chapter)!.numberingsOff).toEqual(['l']);
    const under = project.addChild(chapter, { title: 'Storms' })!;
    for (const mounted of shown.splice(0)) void unmount(mounted);
    // Turned off over it, it is turned on again there.
    await list(project, under);
    expect(one<HTMLInputElement>('[data-numbering="l"] input')).toMatchObject({
      ...{ checked: false, disabled: true },
    });
  });

  it('has the box of one that is turned off over the element too say so, once it is pressed', async () => {
    const { project, chapter } = sea();
    const section = project.addChild(chapter, { title: 'Storms' })!;
    writeBody(project.fragment(section, 'body')!, [paragraph([words('Of storms.')])]);
    project.addNumbering(PROJECT, { numbers: 'paragraphs' }, 'p');
    project.turnNumbering(section, 'p', false);
    project.turnNumbering(chapter, 'p', false);
    await list(project, section);
    const box = () => {
      const { checked, disabled } = one<HTMLInputElement>('[data-numbering="p"] input');
      return { checked, disabled };
    };
    // It is turned off here, and so can be turned on here.
    expect(box()).toEqual({ checked: false, disabled: false });
    await press('[data-numbering="p"] input');
    expect(shownIn(project, section)).toEqual([]);
    expect(box()).toEqual({ checked: false, disabled: true });
  });

  it('has in an element that only a box shows nothing from over Boxes, which does not reach it', async () => {
    const { project } = sea();
    project.addNumbering(PROJECT, { numbers: 'lines' }, 'l');
    const header = newForBox(project, PROJECT, { name: 'The header' });
    await list(project, header);
    expect(rows()).toEqual([]);
    await press('[data-numbering-new]');
    await press('[data-numbering-more]');
    expect(all('[data-numbering-setting="belongs"]')).toHaveLength(0);
  });

  it('saves them under a name, and adds them where they are chosen', async () => {
    const { project, chapter } = sea();
    project.addNumbering(PROJECT, { numbers: 'places', name: 'Chapter' }, 'c');
    project.addNumbering(PROJECT, { numbers: 'places', again: { at: 'c' } }, 'v');
    await list(project);
    const name = async (words: string) => {
      const field = one<HTMLInputElement>('[data-numberings-naming] input');
      field.value = words;
      field.dispatchEvent(new InputEvent('input', { bubbles: true }));
      flushSync();
      one<HTMLFormElement>('[data-numberings-naming]').requestSubmit();
      await settled();
    };
    await press('[data-numberings-saved]');
    await choose('Save as…');
    await name('Verses');
    expect(all('[data-numberings-naming]')).toHaveLength(0);
    // The same name again asks whether it is to be replaced.
    await press('[data-numberings-saved]');
    await choose('Save as…');
    await name('verses');
    expect(confirmations.current?.title).toBe('Replace “Verses”?');
    confirmations.answer('cancel');
    await settled();
    expect(all('[data-numberings-naming]')).toHaveLength(1);
    for (const mounted of shown.splice(0)) void unmount(mounted);

    await list(project, chapter);
    await press('[data-numberings-saved]');
    await choose('Verses');
    const [first, second] = project.node(chapter)!.numberings;
    expect(first.id).not.toBe('c');
    expect(second.again).toEqual({ at: first.id });
    await press('[data-numberings-saved]');
    await choose('Delete', 'Verses');
    confirmations.answer('confirm');
    await settled();
    expect(settings.value.savedNumberings).toEqual([]);
    expect(own(project, chapter)).toHaveLength(2);
  });

  it('has those of the document type, which the document says otherwise and lets be as they were', async () => {
    const { project, chapter } = sea();
    const type = {
      id: 'mind',
      name: 'Mind',
      group: 'journal',
      contents: [],
    } as unknown as Template;
    const design = {
      numberings: { t: { numbers: 'page-lines', every: 1, empty: true } },
    } as unknown as Design;
    project.setDocument(PROJECT, { template: 'mind' });
    project.holdType(PROJECT, { type, design }, true);
    await list(project);
    await settled();
    expect(rows()).toEqual(['Lines on the page Left margin']);
    expect(one('h4').textContent).toBe('From the document type');
    await press('[data-numbering-open]');
    await say('every', '5');
    // What it is without a word is said, since the type says another.
    expect(project.designSaid(PROJECT)).toEqual({ 'numberings/t/every': null });
    await say('every', '10');
    expect(project.designSaid(PROJECT)).toEqual({ 'numberings/t/every': 10 });
    await press('[data-numbering-more]');
    await press('[data-numbering-setting="empty"] input');
    expect(project.designSaid(PROJECT)['numberings/t/empty']).toBe(false);
    await press('[data-numbering-as-type]');
    expect(project.designSaid(PROJECT)).toEqual({});
    await press('[data-numbering] input');
    expect(project.node(PROJECT)!.numberingsOff).toEqual(['t']);
    for (const mounted of shown.splice(0)) void unmount(mounted);
    // In an element of the document it is turned on and off alone.
    await list(project, chapter);
    expect(all('[data-numbering-open]')).toHaveLength(0);
  });
});

describe('the settings of a numbering, asked for anywhere', () => {
  async function host() {
    shown.push(mount(NumberingHost, { target: document.body, props: {} }));
    await settled();
  }

  it('hold as they are changed, and close as the numbering is taken away', async () => {
    const { project, chapter } = sea();
    project.addNumbering(PROJECT, { numbers: 'lines' }, 'l');
    await host();
    askNumbering({ project, at: PROJECT, element: chapter, id: 'l' });
    await settled();
    expect(one('.subtitle').textContent).toBe('Lines');
    await say('every', '1');
    expect(own(project)).toEqual([{ numbers: 'lines', every: 1 }]);
    await press('[data-numbering-remove]');
    expect([own(project), all('dialog').length]).toEqual([[], 0]);
  });

  /** What each paragraph of a text says of where a numbering is started and stopped. */
  const turned = (project: Shown, id: string, of: string) =>
    project.blocksOf(id).map((block) => (block as ParagraphBlock).numberings?.[of]);

  it('are those of a new one, which is there once it is added, and is started for the paragraphs it was asked for', async () => {
    const { project, chapter } = sea();
    const poem = project.addChild(chapter, { title: 'A song', body: 'One.\n\nTwo.' })!;
    project.undoManager.clear();
    const paragraphs = [[{ block: 0 }]];
    const ask = async (alone: boolean) => {
      const started = { paragraphs, alone };
      askNewNumbering({ project, at: PROJECT, element: poem, started });
      await settled();
    };
    await host();
    await ask(false);
    const rows = all('[data-numbering-setting]').map((row) => row.dataset.numberingSetting);
    expect(rows).toEqual(['numbers', 'every', 'position']);
    await say('every', '1');
    await press('[data-numbering-more]');
    await say('belongs', PROJECT);
    expect(own(project)).toEqual([]);
    await press('[data-numbering-add]');
    const [of] = project.node(PROJECT)!.numberings;
    expect(of).toMatchObject({ numbers: 'lines', every: 1, chosen: true, again: 'start' });
    expect(turned(project, poem, of.id)).toEqual([{ from: true }, { from: false }]);
    expect(shownIn(project, poem).map(({ label }) => label)).toEqual(['1']);
    project.undo();
    expect([own(project), turned(project, poem, of.id)]).toEqual([[], [undefined, undefined]]);
    expect(all('dialog')).toHaveLength(0);
    // With the cursor alone it is on from its paragraph on.
    await ask(true);
    await press('[data-numbering-add]');
    const [{ id }] = project.node(poem)!.numberings;
    expect(turned(project, poem, id)).toEqual([{ from: true }, undefined]);
  });

  it('have the count of a new one begin again at each start, but where the writer says when it does', async () => {
    const { project, chapter } = sea();
    writeBody(project.fragment(chapter, 'body')!, [paragraph([words('Of the winds.')])]);
    const again = () => one<HTMLSelectElement>('[data-numbering-setting="again"] select').value;
    const ask = async () => {
      const started = { paragraphs: [[{ block: 0 }]], alone: true };
      askNewNumbering({ project, at: PROJECT, element: chapter, started });
      await settled();
      await press('[data-numbering-more]');
    };
    await host();
    await ask();
    expect(again()).toBe('start');
    // The stretches themselves cannot begin again at each of them. What is said no more for that, the writer has not said.
    await say('numbers', 'passages');
    expect(again()).toBe('never');
    await say('numbers', 'lines');
    expect(again()).toBe('start');
    await say('again', 'never');
    await say('numbers', 'paragraphs');
    expect(again()).toBe('never');
    await press('[data-numbering-add]');
    expect(own(project, chapter)).toEqual([{ numbers: 'paragraphs', chosen: true }]);
  });

  it('say which kinds are counted: of a new one all but the captions, and then as they are ticked', async () => {
    const { project, chapter } = sea();
    giveKinds(project);
    const said = ['Who is there?', 'A friend.', 'Of whom?', 'Of the house.'];
    writeBody(project.fragment(chapter, 'body')!, [
      paragraph([words('Nurse')], 'speaker'),
      ...said.map((one) => paragraph([words(one)])),
    ]);
    const numbers = () => shownIn(project, chapter).map(({ label }) => label);
    const openKinds = () => press('[data-numbering-setting="kinds"] button');
    const tick = (id: string) => press(`[data-numbering-kinds] [data-kind="${id}"] input`);
    await host();
    // All of it is marked, and New… chosen in the menu of the text.
    const paragraphs = [0, 1, 2, 3, 4].map((block) => [{ block }]);
    const menu = numberingItem({
      project,
      at: PROJECT,
      element: chapter,
      paragraphs,
      alone: false,
    });
    const made = (menu as { items: MenuItem[] }).items.at(-1) as { action: () => void };
    made.action();
    await settled();
    await press('[data-numbering-more]');
    await openKinds();
    const kinds = all('[data-numbering-kinds] [data-kind]').map((el) => ({
      id: el.dataset.kind,
      on: el.querySelector('input')!.checked,
    }));
    // The names of elements and what is in tables are of no kind. A draft note is not among them at all.
    expect(kinds.filter(({ on }) => !on).map(({ id }) => id)).toEqual([
      ...['caption', 'table-caption', 'heading', 'table'],
    ]);
    expect(kinds.map(({ id }) => id)).not.toContain('draft');
    // A kind that is unticked is not counted, though the numbering is on for all of them.
    await tick('speaker');
    await press('[data-numbering-add]');
    expect(own(project, chapter)).toMatchObject([{ kinds: { speaker: false } }]);
    expect(numbers()).toEqual(['1', '2', '3', '4']);
    expect(shownIn(project, chapter)[0].spot.steps).toEqual([{ block: 1 }]);
    // Ticked again in the settings it is, and nothing is said of it.
    const [{ id }] = project.node(chapter)!.numberings;
    askNumbering({ project, at: PROJECT, element: chapter, id });
    await settled();
    await press('[data-numbering-more]');
    await openKinds();
    await tick('speaker');
    expect(own(project, chapter)[0].kinds).toBeUndefined();
    expect(numbers()).toEqual(['1', '2', '3', '4', '5']);
  });

  it('offer the kinds of the document of the element that it belongs to, each once', async () => {
    const { project, chapter } = sea();
    giveKinds(project, PROJECT, ['quote']);
    project.setDocument(chapter, { template: 'article' });
    project.sayDesign(PROJECT, { 'kinds/note/name': 'Note', 'kinds/note/printed': false });
    project.sayDesign(chapter, { 'kinds/note/name': 'Note', 'kinds/quote/name': 'Citation' });
    for (const [at, id] of [
      [PROJECT, 'over'],
      [chapter, 'here'],
    ])
      project.addNumbering(at, { numbers: 'lines' }, id);
    await host();
    const kindsOf = async (id: string) => {
      askNumbering({ project, at: PROJECT, element: chapter, id });
      await settled();
      await press('[data-numbering-more]');
      await press('[data-numbering-setting="kinds"] button');
      const kinds = all('[data-numbering-kinds] [data-kind]').map((el) => el.dataset.kind);
      return ['note', 'quote'].map((kind) => kinds.filter((one) => one === kind).length);
    };
    expect(await kindsOf('here')).toEqual([1, 1]);
    // Of the whole it is a kind that is not printed, which no numbering counts.
    expect(await kindsOf('over')).toEqual([0, 1]);
  });
});

describe('a number under nought', () => {
  /** A numbering of the lines of a verse of five. */
  async function lines() {
    const { writeBody } = await import('$lib/project/model/blocks');
    const { shown: numbersIn, verse } = await import('./testing');
    const { project, chapter } = sea();
    writeBody(project.fragment(chapter, 'body')!, [verse('a', 'b', 'c', 'd', 'e')]);
    project.addNumbering(PROJECT, { numbers: 'lines', every: 1 }, 'l');
    await list(project);
    const numbers = () => numbersIn(project, chapter);
    return { project, chapter, numbers, labels: () => numbers().map((of) => of.label) };
  }

  it('is what the count begins with, and goes on from towards nought', async () => {
    const { project, labels } = await lines();
    await press('[data-numbering-open]');
    await press('[data-numbering-more]');
    await say('begin', '-3');
    expect(own(project)).toMatchObject([{ begin: '-3' }]);
    expect(labels()).toEqual(['-3', '-2', '-1', '0', '1']);
  });

  it('is typed at a number, and the count goes on from it towards nought', async () => {
    const { sayTyped } = await import('./field.svelte');
    const { project, chapter, numbers, labels } = await lines();
    const [number] = numbers();
    const rect = new DOMRect(0, 0, 0, 0);
    sayTyped({ project, at: PROJECT, element: chapter, number, rect }, '−3');
    expect(labels()).toEqual(['−3', '−2', '−1', '0', '1']);
  });
});
