import { expect, it, vi } from 'vitest';
import { shapedImport } from '$lib/api/contract.generated';
import type { StoredFile } from '$lib/api/library';

// The dialog is mounted and pressed, so with the browser's Svelte: the tests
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
/** What the file is read as: the step of reading is over at once. */
const read = vi.hoisted(() => ({ as: null as unknown }));
vi.mock('$lib/ocr/ReadStep.svelte', () => ({
  default: (_: Node, props: { onread: (imported: unknown) => void }) =>
    queueMicrotask(() => props.onread(read.as)),
}));

const { flushSync, mount, unmount } = await import('svelte');
const { Project } = await import('$lib/project/model/project.svelte');
const { PROJECT } = await import('$lib/project/model/types');
const { default: PdfMapDialog } = await import('./PdfMapDialog.svelte');

const text = (text: string) => [{ kind: 'text', text, marks: {} }];

it('the elements made of a PDF have the numbers that stand in their names, until the writer leaves them out', async () => {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  const chapter = { level: 1, heading: text('Chapter 4: Spring'), numbered: 11, blocks: [] };
  read.as = { ...shapedImport, sections: [chapter], styles: [] };
  const project = new Project(null);
  project.begin('Essays');
  const target = document.body.appendChild(document.createElement('div'));
  const props = {
    file: { name: 'year.pdf', path: '/year.pdf' } as unknown as StoredFile,
    project,
    projectId: 'essays',
    at: PROJECT,
    onclose: vi.fn(),
  };
  const dialog = mount(PdfMapDialog, { target, props });
  await Promise.resolve();
  flushSync();
  expect(target.querySelector<HTMLInputElement>('[data-numbers] input')?.checked).toBe(false);
  const make = [...target.querySelectorAll('button')].find(
    (b) => b.textContent?.trim() === 'Import',
  );
  make!.click();
  flushSync();
  const [top] = project.tree().children.get(PROJECT)!;
  const [first] = project.tree().children.get(top)!;
  expect(project.node(first)?.title).toBe('Chapter 4: Spring');
  await unmount(dialog);
});
