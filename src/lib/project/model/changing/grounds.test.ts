import { describe, expect, it } from 'vitest';
import {
  groundImageRead,
  groundImagesIn,
  groundImagesSwapped,
  groundImageWritten,
  type GroundImage,
} from './grounds';
import { Project } from '../project.svelte';
import { PROJECT } from '../types';

const A = 'a1'.repeat(32);
const B = 'b2'.repeat(32);
const sea: GroundImage = {
  file: A,
  extension: 'jpg',
  name: 'A sea, (1) 100%.jpg',
  fit: 'whole',
  opacity: 0.4,
};

describe('an image as a ground', () => {
  it('is read as it was written, whatever its file is called', () => {
    const said = groundImageWritten(sea);
    expect(said).toBe(`image(${A}.jpg A%20sea%2C%20(1)%20100%25.jpg, whole, 40%)`);
    expect(groundImageRead(said)).toEqual(sea);
    const usual = { ...sea, name: '', fit: 'fill', opacity: 1 } as const;
    expect(groundImageWritten(usual)).toBe(`image(${A}.jpg)`);
    expect(groundImageRead(`image(${A}.JPG)`)).toEqual(usual);
    for (const none of [
      '#aabbcc',
      `image(${A}.jpg, large)`,
      'image(sea.jpg)',
      'linear(0, #fff, #000)',
    ])
      expect(groundImageRead(none)).toBeNull();
  });

  it('is found wherever it is said, and has another file where that is swapped', () => {
    const said = groundImageWritten(sea);
    const design = {
      pages: {
        text: { ground: said, boxes: { a: { ground: `image(${B}.png)` }, b: { width: 3 } } },
      },
      row: [said, '#fff'],
    };
    expect(groundImagesIn(design).map((one) => one.file)).toEqual([A, B]);
    const other = { file: 'c'.repeat(64), extension: 'png', name: 'Sea' };
    const swapped = groundImagesSwapped(design, A, other);
    expect(groundImagesIn(swapped)).toEqual([
      { ...sea, ...other },
      groundImageRead(`image(${B}.png)`),
    ]);
    expect(swapped.pages.text.boxes).toEqual(design.pages.text.boxes);
    expect(groundImagesSwapped(design, 'd'.repeat(64), other)).toBe(design);
  });
});

describe('a project with an image behind its pages', () => {
  it('uses it as one in a text, wherever it is said, and has another in its place where it is swapped', () => {
    const p = new Project(null);
    p.begin('Wrath');
    const chapter = p.addChild(PROJECT, { title: 'One' })!;
    p.sayDesign(PROJECT, { 'pages/text/ground': groundImageWritten(sea) });
    const box = { ground: `image(${B}.png Owl)`, width: 40 };
    p.adjust(chapter, { on: 'box', box: 'a', drawn: true, said: box });
    const of = (file: string, extension: string, name: string) => ({ hash: file, extension, name });
    expect(p.usedPictures()).toEqual([of(A, 'jpg', sea.name), of(B, 'png', 'Owl')]);
    expect(p.usedPictures(chapter)).toEqual([of(B, 'png', 'Owl')]);
    const bare = { hash: 'c'.repeat(64), extension: 'png', name: 'Owl, bare' };
    expect(p.swapPicture(B, bare)).toBe(1);
    expect(p.adjustmentsOf(chapter)[0].said).toEqual({
      ground: `image(${bare.hash}.png Owl%2C%20bare)`,
      width: 40,
    });
    p.sayDesign(PROJECT, { 'pages/text/ground': undefined });
    expect(p.usedPictures()).toEqual([bare]);
  });
});
