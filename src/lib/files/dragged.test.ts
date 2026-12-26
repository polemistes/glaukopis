import { describe, expect, it } from 'vitest';
import type { FileView } from '$lib/api/files';
import { imagesDragged } from './dragged';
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
