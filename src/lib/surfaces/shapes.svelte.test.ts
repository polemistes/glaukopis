import { describe, expect, it } from 'vitest';
import { treeKeptNowhere } from '$lib/notebook/tree/snippets.svelte';
import { sizeIn } from './source';
import { pictureFileOf, pictureShown, shapeOf } from './shapes.svelte';

const hashOf = (letter: string) => letter.repeat(64);

describe('the shape of the picture a card is', () => {
  it('is known of an element whose text is one picture, from what was kept of it when it was taken in', () => {
    const nb = treeKeptNowhere();
    const cut = nb.addImageSnippet(
      { hash: hashOf('a'), extension: 'png', name: 'cut.png' },
      { name: 'A cut', about: { way: 'screen', pixels: { width: 600, height: 200 } } },
    );
    expect(pictureFileOf(nb.project, cut)).toBe(hashOf('a'));
    expect(shapeOf(nb.project, cut)).toEqual({ ratio: 3, wide: 600, named: true });
    // A text is no picture, and has no shape.
    const text = nb.addTextSnippet({ name: 'Words' });
    expect(pictureFileOf(nb.project, text)).toBeNull();
    expect(shapeOf(nb.project, text)).toBeNull();
  });

  it('is unknown where nothing was kept, until the picture is shown; and as it was shown, whatever was kept', () => {
    const nb = treeKeptNowhere();
    const bare = nb.addImageSnippet({ hash: hashOf('b'), extension: 'png', name: 'bare.png' });
    expect(shapeOf(nb.project, bare)).toBeNull();
    pictureShown(hashOf('b'), 300, 400);
    expect(shapeOf(nb.project, bare)).toMatchObject({ ratio: 0.75, wide: 300 });
    // What was kept was of the picture before it was cropped: the picture itself says more.
    const cropped = nb.addImageSnippet(
      { hash: hashOf('c'), extension: 'png', name: 'cropped.png' },
      { about: { pixels: { width: 1000, height: 1000 } } },
    );
    expect(shapeOf(nb.project, cropped)!.ratio).toBe(1);
    pictureShown(hashOf('c'), 1000, 500);
    expect(shapeOf(nb.project, cropped)!.ratio).toBe(2);
  });

  it('has the sides of a photograph held sideways changed, as it is shown upright', () => {
    const nb = treeKeptNowhere();
    const photo = nb.addImageSnippet(
      { hash: hashOf('d'), extension: 'jpg', name: 'photo.jpg' },
      { about: { pixels: { width: 4000, height: 3000 }, turned: 6 } },
    );
    expect(shapeOf(nb.project, photo)).toMatchObject({ ratio: 0.75, wide: 3000 });
  });

  it('gives the card of a picture the size of its picture wherever cards are laid in lines', () => {
    const nb = treeKeptNowhere();
    const wide = nb.addImageSnippet(
      { hash: hashOf('e'), extension: 'png', name: 'wide.png' },
      { about: { pixels: { width: 1160, height: 290 } } },
    );
    // The usual width, a name over the picture, and the picture a quarter as high as it is wide.
    expect(sizeIn(nb.project, wide)).toEqual({ width: 240, height: 26 + 8 + 58 });
  });
});
