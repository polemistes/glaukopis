import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Template, TemplateSummary } from '$lib/api/templates';
import { designOfType, typeOf } from '../typed';

// The window is mounted and pressed, so with the browser's Svelte: the tests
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
const pages = {
  paper: 'a4',
  width: 210,
  height: 297,
  font: 'Libertinus Serif',
  size: 10,
  lineSpacing: 12,
};
vi.mock('$lib/api/templates', async (original) => ({
  ...(await original<object>()),
  templatesList: async (): Promise<TemplateSummary[]> =>
    [
      ...['plain', 'novel', 'nature', 'brill-books', 'mla-9'].map(typeOf),
      { ...typeOf('nature'), id: 'mine', name: 'My letters', group: 'own', basedOn: 'nature' },
    ].map((type) => ({ ...type, pages }) as never),
  templatesDesign: async (id: string) => designOfType(id),
  templatesGet: async (id: string): Promise<Template> => typeOf(id),
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  stylesList: async () => [],
}));

const { flushSync, mount, unmount } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { usualType } = await import('../documents.svelte');
const { chooseType } = await import('../held-types.svelte');
const { publicationTypes } = await import('../publication-types.svelte');
const { settings } = await import('$lib/state/settings.svelte');
const { default: AboutDocumentWindow } = await import('./AboutDocumentWindow.svelte');
const { confirmations } = await import('$lib/ui/confirm.svelte');

// The browser's, which jsdom does not have.
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe() {}
    disconnect() {}
  },
);
Element.prototype.scrollIntoView ??= () => {};
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};

let shown: Record<string, unknown> | null = null;
const clear = () => {
  if (shown) void unmount(shown);
  shown = null;
  document.body.replaceChildren();
};
afterEach(() => {
  clear();
  publicationTypes.offered = false;
  settings.value.defaultTemplate = 'plain';
});
/** The window over a document, or over an element in it. */
function open(project: InstanceType<typeof Project>, at = PROJECT) {
  const onclose = vi.fn();
  const ongo = vi.fn();
  const props = { project, at, ongo, onclose };
  shown = mount(AboutDocumentWindow, { target: document.body, props });
  flushSync();
  return { onclose, ongo };
}

const all = (css: string) => [...document.querySelectorAll<HTMLElement>(css)];
const one = (css: string) => document.querySelector<HTMLElement>(css)!;
const press = (el: HTMLElement) => {
  el.click();
  flushSync();
};
const write = (css: string, words: string) => {
  const field = one(css) as HTMLInputElement;
  field.value = words;
  field.dispatchEvent(new InputEvent('input', { bubbles: true }));
  flushSync();
};
const settled = async () => {
  await new Promise((done) => setTimeout(done));
  flushSync();
};

/** The window over a document of a type, with a title and an author written in it. */
async function written(type: string) {
  const project = new Project(null);
  project.begin('The sea');
  await chooseType(project, PROJECT, type);
  const window = open(project);
  write('.details input', 'Wrath');
  write('[aria-label="Name of contributor 1"]', 'Anna Berge');
  return { project, ...window };
}
const section = async (label: string) => {
  press(all('nav button').find((el) => el.textContent === label)!);
  await settled();
};
const save = () => press(all('button').find((el) => el.textContent!.trim() === 'Save')!);
const details = (project: InstanceType<typeof Project>) => {
  const { title, contributors } = project.node(PROJECT)!.document;
  return [title, contributors?.map(({ name }) => name)];
};

describe('Document properties', () => {
  it('keep what was written under Details where a type is chosen by a double click', async () => {
    const { project, onclose } = await written('plain');
    await section('Document type');
    const novel = one('[data-template="novel"] .choose');
    press(novel);
    novel.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    await settled();
    expect(onclose).toHaveBeenCalled();
    expect(details(project)).toEqual(['Wrath', ['Anna Berge']]);
    expect(project.node(PROJECT)!.document.template).toBe('novel');
  });

  it('keep what was written under Details at a press beside the window, and let go of it by Escape where one says yes', async () => {
    const beside = await written('plain');
    const dialog = one('dialog');
    dialog.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    press(dialog);
    expect(beside.onclose).toHaveBeenCalledOnce();
    expect(details(beside.project)).toEqual(['Wrath', ['Anna Berge']]);
    clear();
    const escaped = await written('plain');
    one('dialog').dispatchEvent(new Event('cancel', { cancelable: true }));
    expect(escaped.onclose).not.toHaveBeenCalled();
    confirmations.answer('confirm');
    await vi.waitFor(() => expect(escaped.onclose).toHaveBeenCalledOnce());
    expect(details(escaped.project)[0]).toBeUndefined();
  });

  it('make no step of undo of their own where nothing was written', async () => {
    const { project } = await written('plain');
    save();
    const said = details(project);
    clear();
    project.setTitle(PROJECT, 'The land');
    open(project);
    save();
    expect(details(project)).toEqual(said);
    project.undo();
    expect(project.node(PROJECT)!.title).toBe('The sea');
  });

  it('offer no type made for one journal, publisher or style guide, but name the one that a document has', async () => {
    const offered = () => all('[data-template]').map((el) => el.dataset.template);
    const chosen = () => one('.template.chosen .name').textContent;
    await written('nature');
    await section('Document type');
    // A type of the writer's own that is based on one is offered as theirs are.
    expect([offered(), chosen()]).toEqual([['nature', 'mine', 'plain', 'novel'], 'Nature']);
    press(one('[data-template="novel"] .choose'));
    await vi.waitFor(() => expect(chosen()).toBe('Novel'));
    expect(offered()).toEqual(['mine', 'plain', 'novel']);
    write('.chooser .search input', 'nature');
    expect(offered()).toEqual([]);
    // Nor is one given to a new document, where it was the usual before.
    settings.value.defaultTemplate = 'nature';
    expect(usualType()).toBe('plain');
    // Turned on, they are the second step.
    publicationTypes.offered = true;
    write('.chooser .search input', '');
    expect(all('[data-step] [data-template]')).toHaveLength(3);
    expect(usualType()).toBe('nature');
  });

  it('are Properties of an element in the document', () => {
    const project = new Project(null);
    project.begin('The sea');
    const title = () => one('dialog h2').textContent!.trim();
    open(project);
    expect(title()).toBe('Document properties');
    clear();
    open(project, project.addChild(PROJECT)!);
    expect(title()).toBe('Properties');
  });

  it('and where one goes to what the checklist names', async () => {
    const { project, ongo } = await written('plain');
    project.setTitle(project.addChild(PROJECT)!, 'By Anna Berge');
    project.setDocument(PROJECT, {
      anonymous: true,
      contributors: [{ name: 'Anna Berge', role: 'author' }],
    });
    await section('Checklist');
    press(one('.remarks .link'));
    expect(ongo).toHaveBeenCalled();
    expect(details(project)[0]).toBe('Wrath');
  });
});
