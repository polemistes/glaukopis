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
    ['plain', 'novel'].map((id) => ({ ...typeOf(id), pages }) as never),
  templatesDesign: async (id: string) => designOfType(id),
  templatesGet: async (id: string): Promise<Template> => typeOf(id),
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  stylesList: async () => [],
}));

const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { chooseType } = await import('../held-types.svelte');
const { all, clear, one, named, press, settled, show, stubBrowser, write } =
  await import('$lib/pages/fields/testing');
const { default: AboutDocumentWindow } = await import('./AboutDocumentWindow.svelte');
stubBrowser();
// The browser's, which jsdom does not have.
Element.prototype.scrollIntoView ??= () => {};
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};
afterEach(clear);

/** The window over a document of a type, with a title and an author written in it. */
async function written(type: string) {
  const project = new Project(null);
  project.begin('The sea');
  await chooseType(project, PROJECT, type);
  const onclose = vi.fn();
  const ongo = vi.fn();
  show(AboutDocumentWindow, { project, at: PROJECT, ongo, onclose });
  write(one<HTMLInputElement>('.details input'), 'Wrath');
  write(named('Name of contributor 1'), 'Anna Berge');
  return { project, onclose, ongo };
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

  it('make no step of undo of their own where nothing was written', async () => {
    const { project } = await written('plain');
    save();
    const said = details(project);
    clear();
    project.setTitle(PROJECT, 'The land');
    show(AboutDocumentWindow, { project, at: PROJECT, ongo: () => {}, onclose: () => {} });
    save();
    expect(details(project)).toEqual(said);
    project.undo();
    expect(project.node(PROJECT)!.title).toBe('The sea');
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
