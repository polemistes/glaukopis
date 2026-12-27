import { describe, expect, it } from 'vitest';
import type { FileView } from '$lib/api/files';
import { documentsDragged, imagesDragged } from './dragged';
import { PICTURES_DRAGGED } from './pictures.svelte';
import { FILES_DRAGGED, files } from './store.svelte';

describe('the images that are dragged', () => {
  it('are of several files those that are images, and none of a PDF', () => {
    files.files = ['picture', 'pdf', 'picture'].map(
      (kind, i) => ({ hash: `h${i}`, kind }) as FileView,
    );
    const drag = (kind: string, data: unknown) => imagesDragged({ kind, data, label: '' });
    expect(drag(FILES_DRAGGED, ['h2', 'h1', 'h0'])).toEqual(['h2', 'h0']);
    expect(drag(FILES_DRAGGED, ['h1'])).toEqual([]);
    expect(drag(PICTURES_DRAGGED, ['h9'])).toEqual(['h9']);
    expect(drag('references', ['h0'])).toEqual([]);
  });
});

describe('the documents that are dragged', () => {
  it('are the files that are read as documents, and are here', () => {
    const file = (hash: string, path: string, exists = true) =>
      ({ hash, path, exists }) as FileView;
    files.files = [
      file('w', 'a/letter.docx'),
      file('t', 'b/notes.txt'),
      file('p', 'c/scan.pdf'),
      file('g', 'd/gone.docx', false),
    ];
    const drag = (kind: string, data: unknown) =>
      documentsDragged({ kind, data, label: '' }).map((f) => f.hash);
    expect(drag(FILES_DRAGGED, ['p', 't', 'g', 'w'])).toEqual(['t', 'w']);
    expect(drag(FILES_DRAGGED, ['p'])).toEqual([]);
    expect(drag('files', ['w'])).toEqual([]);
  });
});
