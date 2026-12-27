import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pictures } from '$lib/files/pictures.svelte';
import type { DropEvent } from '$lib/ui/drag.svelte';
import { toasts } from '$lib/ui/toast.svelte';
import { Project } from './model/project.svelte';
import { PROJECT } from './model/types';

const { importDropped } = vi.hoisted(() => ({ importDropped: vi.fn() }));
vi.mock('$lib/references/references.svelte', async (original) => ({
  ...(await original<object>()),
  importDropped,
}));

const { filesDropped } = await import('./drops');

/** What was asked to be brought in, and the element each was to go under. */
let brought: [string[], string | undefined][] = [];

/** Lets files go over an element of the project, as it stands in the diagram, or elsewhere. */
async function dropOn(
  project: Project,
  id: string,
  files: string[],
  shown: 'node' | 'section' | 'outline' | 'other' = 'node',
) {
  const box = document.createElement('div');
  box.dataset[shown] = id;
  document.body.append(box);
  document.elementFromPoint = () => box;
  const kept: string[] = [];
  const payload = { kind: 'os-files', data: files, label: '' };
  const event: DropEvent = { payload, x: 1, y: 1, copy: true, alone: false, target: box };
  await filesDropped(event, {
    project,
    documentsIn: async (paths, under) => void brought.push([paths as string[], under]),
    keep: (ref) => kept.push(ref),
  });
  return kept;
}

let p: Project;
let chapter: string;
beforeEach(() => {
  p = new Project(null);
  p.begin('Iliad');
  chapter = p.addChild(PROJECT, { title: 'Chapter' })!;
  p.undoManager.clear();
  brought = [];
  vi.spyOn(pictures, 'addFile').mockImplementation(async (path) => ({
    ...{ hash: path[1].repeat(64), extension: 'png', name: path, width: 100, height: 50 },
    ...{ size: 1, added: '', alt: '' },
  }));
  importDropped.mockResolvedValue({ concerned: ['nagy'] });
});
afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
  for (const { id } of [...toasts.list]) toasts.dismiss(id);
});

describe('files let go of on an element', () => {
  it('are put at the end of its text, several images in one step of undo', async () => {
    await dropOn(p, chapter, ['/a.png', '/b.png']);
    const files = () =>
      p.blocksOf(chapter).flatMap((b) => (b.kind === 'figure' ? [b.file[0]] : []));
    expect(files()).toEqual(['a', 'b']);
    p.undo();
    expect(files()).toEqual([]);
    p.redo();
    expect(files()).toEqual(['a', 'b']);
  });

  it('are not put into a clone, which has no text: images are not, and a work is not said to be cited there', async () => {
    const clone = p.addChild(PROJECT, { title: 'Clone' })!;
    p.setInclude(clone, chapter);
    const kept = await dropOn(p, clone, ['/a.png', '/nagy.pdf']);
    expect(p.node(clone)!.empty).toBe(true);
    expect(kept).toEqual([]);
    expect(toasts.list.map((one) => one.message)).toEqual([
      'Drop an image on the element it belongs to',
    ]);
  });

  it('go into it where they are documents, on its box, in the text and on its row, and into the one in view beside them all', async () => {
    for (const shown of ['node', 'section', 'outline', 'other'] as const)
      await dropOn(p, chapter, ['/sea.docx', '/lake.md'], shown);
    const both = ['/sea.docx', '/lake.md'];
    expect(brought).toEqual([
      [both, chapter],
      [both, chapter],
      [both, chapter],
      [both, undefined],
    ]);
  });

  it('go nowhere where they are documents let go of on a clone', async () => {
    const clone = p.addChild(PROJECT, { title: 'Clone' })!;
    p.setInclude(clone, chapter);
    await dropOn(p, clone, ['/sea.docx']);
    expect(brought).toEqual([]);
    expect(toasts.list.map((one) => one.message)).toEqual([
      'Drop a document on the element it belongs to',
    ]);
  });
});
