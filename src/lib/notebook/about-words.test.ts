import { describe, expect, it } from 'vitest';
import { aboutWords } from './about-words';

const lines = (known: Parameters<typeof aboutWords>[0]) =>
  aboutWords(known).map((l) => [l.name, l.value]);

describe('what is known of how a thing came, in words', () => {
  it('says the way it came, then what else is known, and nothing that is not', () => {
    expect(
      lines({ way: 'camera', device: 'Pixel', writer: 'Ann Smith', caption: 'An owl' }),
    ).toEqual([
      ['Came', 'Camera of a phone'],
      ['Device', 'Pixel'],
      ['Collected by', 'Ann Smith'],
      ['Caption', 'An owl'],
    ]);
    expect(lines({})).toEqual([]);
  });

  it('says of a part of the screen the windows that showed in it, under the way it came, the one in front first', () => {
    expect(
      lines({
        way: 'screen',
        windows: [
          { program: 'okular', title: 'Iliad.pdf – Okular' },
          { program: 'XTerm' },
          { title: 'Notes' },
        ],
        device: 'myrrine',
      }),
    ).toEqual([
      ['Came', 'Cut from the screen'],
      ['Window', 'Iliad.pdf – Okular (okular)'],
      ['Window', 'XTerm'],
      ['Window', 'Notes'],
      ['Device', 'myrrine'],
    ]);
  });

  it('says what a page said of itself after the rest, and a size as its width and height', () => {
    expect(
      lines({
        way: 'image',
        pixels: { width: 640, height: 480 },
        page: { author: 'Pallas', site: 'Owls' },
      }),
    ).toEqual([
      ['Came', 'Image in Firefox'],
      ['Size', '640 × 480'],
      ['Author', 'Pallas'],
      ['Site', 'Owls'],
    ]);
  });
});
