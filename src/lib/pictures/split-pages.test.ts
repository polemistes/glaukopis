import { describe, expect, it } from 'vitest';
import type { FileView, Fold } from '$lib/api/files';
import type { ImageFold, ImageSplit } from '$lib/api/splitting';
import { treeKeptNowhere, type SnippetTree } from '$lib/notebook/tree/snippets.svelte';
import { pixelPicturesIn, thingOf } from './elements';
import {
  angleOf,
  cardOf,
  commonPlace,
  isAsked,
  newStackName,
  placeAlike,
  splitCount,
  stackOfPages,
  toSplit,
  unsureCount,
  type SplitCard,
} from './split-pages';

const hashOf = (n: number) => String(n).padStart(64, 'f');
const halfOf = (hash: string, name: string): FileView =>
  ({ hash, name, width: 1000, height: 1600, alt: '' }) as FileView;

const sure = (at: number): Fold => ({ at, confidence: 0.95, sure: true });
const unsure = (): Fold => ({ at: 0.5, confidence: 0.2, sure: false });
const found = (
  n: number,
  width: number,
  height: number,
  fold: Fold | null,
  angle = 0,
): ImageFold => ({
  hash: hashOf(n),
  width,
  height,
  fold,
  angle,
});

/** A notebook with a stack of image snippets named by their pages, and the source of the book. */
function withBook(count = 4) {
  const nb = treeKeptNowhere();
  const source = nb.addSource({ sort: 'file', name: 'Book.pdf', locator: '1' });
  const ids = Array.from({ length: count }, (_, i) => {
    nb.holdFile({ hash: hashOf(i + 1), name: `Book ${i + 1}.jpg`, extension: 'jpg' }, source);
    return nb.addImageSnippet(
      { hash: hashOf(i + 1), extension: 'jpg', name: `Book ${i + 1}.jpg` },
      {
        name: `Page ${i + 1}`,
        sources: [source],
        tags: ['iliad'],
        about: { way: 'read', turned: 6 },
      },
    );
  });
  const stack = nb.addStack({ name: 'Book' });
  nb.layInStack(stack, ids);
  return { nb, ids, stack, source };
}

describe('the images that can be split', () => {
  it('are those of pixels in a stack at every depth, and those selected, and no drawing and no text', () => {
    const { nb, ids, stack } = withBook(2);
    const drawing = nb.addImageSnippet({ hash: hashOf(9), extension: 'SVG', name: 'owl.svg' });
    const text = nb.addTextSnippet({ name: 'Words' });
    const outer = nb.stack([stack, drawing, text])!;
    expect(pixelPicturesIn(nb.project, [outer]).map((s) => s.id)).toEqual(ids);
    expect(pixelPicturesIn(nb.project, [ids[1], ids[0]]).map((s) => s.id)).toEqual([
      ids[1],
      ids[0],
    ]);
    expect(pixelPicturesIn(nb.project, [drawing, text])).toEqual([]);
  });
});

describe('the card of an image', () => {
  it('is to be split where it is wider than high, the line where the fold was found', () => {
    const { nb, ids } = withBook(1);
    const card = cardOf(thingOf(nb.project, ids[0])!, found(1, 2400, 1600, sure(0.47)));
    expect([card.split, card.at, card.unsure, card.name]).toEqual([true, 0.47, false, 'Page 1']);
  });

  it('is not to be split where it is higher than wide, as a cover, or as high, or could not be looked into', () => {
    const { nb, ids } = withBook(3);
    const tall = cardOf(thingOf(nb.project, ids[0])!, found(1, 1200, 1600, unsure()));
    expect([tall.split, tall.unsure]).toEqual([false, false]);
    expect(cardOf(thingOf(nb.project, ids[1])!, found(2, 1600, 1600, unsure())).split).toBe(false);
    const gone = cardOf(thingOf(nb.project, ids[2])!, {
      hash: hashOf(3),
      width: null,
      height: null,
      fold: null,
      angle: 0,
    });
    expect([gone.split, gone.unsure, gone.fold]).toEqual([false, false, null]);
    expect(cardOf(thingOf(nb.project, ids[2])!, undefined).split).toBe(false);
  });

  it('is marked where it is to be split and the fold was not sure, the line in the middle', () => {
    const { nb, ids } = withBook(1);
    const card = cardOf(thingOf(nb.project, ids[0])!, found(1, 2400, 1600, unsure()));
    expect([card.split, card.unsure, card.at]).toEqual([true, true, 0.5]);
  });

  it('keeps the line within the frame', () => {
    const { nb, ids } = withBook(1);
    expect(cardOf(thingOf(nb.project, ids[0])!, found(1, 2400, 1600, sure(0.001))).at).toBe(0.02);
  });
});

/** Cards for the tests of the common place, made without a notebook. */
function cards(...specs: [number, Fold | null, boolean?][]): SplitCard[] {
  return specs.map(([at, fold, split = true], i) => ({
    id: `c${i}`,
    hash: hashOf(i + 1),
    extension: 'jpg',
    name: `Page ${i + 1}`,
    width: 2000,
    height: 1000,
    fold,
    split,
    at,
    unsure: split && !fold?.sure,
    angle: 0,
    own: null,
  }));
}

describe('the same place for all', () => {
  it('is the median of the folds found among those to be split', () => {
    const all = cards(
      [0.46, sure(0.46)],
      [0.5, sure(0.5)],
      [0.47, sure(0.47)],
      [0.9, sure(0.9)],
      [0.2, sure(0.2)],
    );
    expect(commonPlace(all)).toBe(0.47);
    // Of an even number, the mean of the two in the middle.
    expect(commonPlace(cards([0.4, sure(0.4)], [0.5, sure(0.5)]))).toBe(0.45);
  });

  it('leaves out those not to be split, and those where the fold was not sure, where there are some that were', () => {
    const all = cards(
      [0.3, sure(0.3), false],
      [0.44, sure(0.44)],
      [0.5, unsure()],
      [0.46, sure(0.46)],
      [0.7, unsure()],
    );
    expect(commonPlace(all)).toBe(0.45);
    // None sure: the places of those to be split, whatever they are; none to be split: the middle.
    expect(commonPlace(cards([0.4, unsure()], [0.6, unsure()], [0.1, sure(0.1), false]))).toBe(0.5);
    expect(commonPlace(cards([0.4, sure(0.4), false]))).toBe(0.5);
    expect(commonPlace([])).toBe(0.5);
  });

  it('puts every line to be split there, and marks none as not sure; those not to be split are left', () => {
    const all = cards(
      [0.46, sure(0.46)],
      [0.5, unsure()],
      [0.3, sure(0.3), false],
      [0.48, sure(0.48)],
    );
    const at = placeAlike(all);
    expect(at).toBe(0.47);
    expect(all.map((c) => c.at)).toEqual([0.47, 0.47, 0.3, 0.47]);
    expect(unsureCount(all)).toBe(0);
    expect(splitCount(all)).toBe(3);
  });

  it('is asked for the cards to be split only, in their order', () => {
    const all = cards([0.46, sure(0.46)], [0.5, sure(0.5), false], [0.48, sure(0.48)]);
    expect(toSplit(all, true)).toEqual([
      { hash: hashOf(1), at: 0.46, angle: 0 },
      { hash: hashOf(3), at: 0.48, angle: 0 },
    ]);
  });
});

describe('the new stack', () => {
  const answer = (n: number): ImageSplit => ({
    hash: hashOf(n),
    halves: [
      halfOf(`${n}a`.padStart(64, 'a'), `Book ${n} (left).jpg`),
      halfOf(`${n}b`.padStart(64, 'b'), `Book ${n} (right).jpg`),
    ],
    straightened: null,
  });

  /** The cards of a stack of four: the second is a cover, not to be split. */
  function fourCards(nb: SnippetTree, ids: string[]): SplitCard[] {
    return ids.map((id, i) =>
      cardOf(thingOf(nb.project, id)!, found(i + 1, i === 1 ? 800 : 2000, 1000, sure(0.46))),
    );
  }

  it('holds for each image its two halves in the order the core gave them, or the image itself, named as the old, in order', () => {
    const { nb, ids, stack } = withBook(4);
    const results = [answer(1), answer(3), answer(4)];
    const made = stackOfPages(nb.project, fourCards(nb, ids), results, {
      name: 'Book (pages)',
      after: stack,
      straighten: true,
    })!;
    expect(made.count).toBe(7);
    expect(made.whole).toBe(0);
    const inNew = nb.stacks.get(made.stack)!.snippets.map((id) => nb.snippet(id)!);
    expect(inNew.map((s) => s.name)).toEqual([
      'Page 1 1',
      'Page 1 2',
      'Page 2',
      'Page 3 1',
      'Page 3 2',
      'Page 4 1',
      'Page 4 2',
    ]);
    expect(nb.stacks.get(made.stack)!.name).toBe('Book (pages)');
    const hashes = inNew.map((s) => s.image!.hash);
    // The cover is the same file, in a snippet of its own; the halves are the files the core made.
    expect(hashes[2]).toBe(hashOf(2));
    expect(hashes[0]).toBe(answer(1).halves![0].hash);
    expect(hashes[1]).toBe(answer(1).halves![1].hash);
    expect(new Set(inNew.map((s) => s.id)).size).toBe(7);
  });

  it('leaves the old stack as it was, whole, with its own snippets', () => {
    const { nb, ids, stack } = withBook(4);
    stackOfPages(nb.project, fourCards(nb, ids), [answer(1), answer(3), answer(4)], {
      name: 'Book (pages)',
      after: stack,
      straighten: true,
    });
    expect(nb.stacks.get(stack)!.snippets).toEqual(ids);
    expect(nb.stacks.get(stack)!.name).toBe('Book');
    expect(ids.every((id) => nb.snippets.has(id))).toBe(true);
    expect([...nb.stacks.values()].map((s) => s.name).sort()).toEqual(['Book', 'Book (pages)']);
  });

  it('gives the halves the sources, tags and what is known of the image, but not what was of the whole image; and the words are not carried to them', () => {
    const { nb, ids, stack, source } = withBook(2);
    nb.setFileText(hashOf(1), 'Words read in both pages');
    const results = [answer(1)];
    const cardList = ids.map((id, i) =>
      cardOf(thingOf(nb.project, id)!, found(i + 1, i === 0 ? 2000 : 800, 1000, sure(0.46))),
    );
    const made = stackOfPages(nb.project, cardList, results, {
      name: 'Book (pages)',
      after: stack,
      straighten: true,
    })!;
    const [left, right, cover] = nb.stacks.get(made.stack)!.snippets.map((id) => nb.snippet(id)!);
    for (const half of [left, right]) {
      expect(half.sources).toEqual([source]);
      expect(half.tags).toEqual(['iliad']);
      expect(half.about).toEqual({ way: 'read', pixels: { width: 1000, height: 1600 } });
      const held = nb.files.get(half.image!.hash)!;
      expect([held.madeFrom, held.source, held.text]).toEqual([hashOf(1), source, undefined]);
    }
    // The image not split is the same file, and its words are as they were: they were of that image.
    expect(cover.sources).toEqual([source]);
    expect(cover.about).toEqual({ way: 'read', turned: 6 });
    expect(nb.files.get(hashOf(1))!.text).toBe('Words read in both pages');
  });

  it('puts the cover where the old stack had it, as the same image kept with its words', () => {
    const { nb, ids, stack } = withBook(3);
    nb.setFileText(hashOf(2), 'A cover with words');
    const cardList = ids.map((id, i) =>
      cardOf(thingOf(nb.project, id)!, found(i + 1, i === 1 ? 800 : 2000, 1000, sure(0.46))),
    );
    const made = stackOfPages(nb.project, cardList, [answer(1), answer(3)], {
      name: 'x',
      after: stack,
      straighten: true,
    })!;
    const cover = nb.snippet(nb.stacks.get(made.stack)!.snippets[2])!;
    expect(cover.image!.hash).toBe(hashOf(2));
    expect(nb.files.get(cover.image!.hash)!.text).toBe('A cover with words');
  });

  it('keeps an image that could not be split whole, and says how many', () => {
    const { nb, ids, stack } = withBook(3);
    const cardList = ids.map((id, i) =>
      cardOf(thingOf(nb.project, id)!, found(i + 1, 2000, 1000, sure(0.46))),
    );
    const results: ImageSplit[] = [
      answer(1),
      { hash: hashOf(2), halves: null, straightened: null },
      answer(3),
    ];
    const made = stackOfPages(nb.project, cardList, results, {
      name: 'x',
      after: stack,
      straighten: true,
    })!;
    expect(made.count).toBe(5);
    expect(made.whole).toBe(1);
    expect(nb.stacks.get(made.stack)!.snippets.map((id) => nb.snippet(id)!.name)).toEqual([
      'Page 1 1',
      'Page 1 2',
      'Page 2',
      'Page 3 1',
      'Page 3 2',
    ]);
  });

  it('is one step of undo, which takes the new stack away and leaves the old', () => {
    const { nb, ids, stack } = withBook(2);
    nb.checkpoint();
    const cardList = ids.map((id, i) =>
      cardOf(thingOf(nb.project, id)!, found(i + 1, 2000, 1000, sure(0.46))),
    );
    const made = stackOfPages(nb.project, cardList, [answer(1), answer(2)], {
      name: 'x',
      after: stack,
      straighten: true,
    })!;
    expect(nb.stacks.has(made.stack)).toBe(true);
    nb.undo();
    expect(nb.stacks.has(made.stack)).toBe(false);
    expect([...nb.snippets.keys()].sort()).toEqual([...ids].sort());
    expect(nb.stacks.get(stack)!.snippets).toEqual(ids);
  });

  it('stands after the old stack, beside it where that lies on the surface, and in the row where it does not', () => {
    const { nb, ids, stack } = withBook(1);
    const cardList = ids.map((id, i) =>
      cardOf(thingOf(nb.project, id)!, found(i + 1, 2000, 1000, sure(0.46))),
    );
    const loose = stackOfPages(nb.project, cardList, [answer(1)], {
      name: 'a',
      after: stack,
      straighten: true,
    })!;
    expect(nb.stacks.get(loose.stack)!.at).toBeNull();
    nb.place([{ id: stack, at: { x: 100, y: 50 } }]);
    const placed = stackOfPages(nb.project, cardList, [answer(1)], {
      name: 'b',
      after: stack,
      straighten: true,
    })!;
    const at = nb.stacks.get(placed.stack)!.at!;
    expect(at.y).toBe(50);
    expect(at.x).toBeGreaterThan(100);
    expect(nb.stacks.get(stack)!.at).toEqual({ x: 100, y: 50 });
  });

  it('is none where there are no images', () => {
    const { nb, stack } = withBook(1);
    expect(
      stackOfPages(nb.project, [], [], { name: 'x', after: stack, straighten: true }),
    ).toBeNull();
  });

  it('is named as the old stack with (pages) after it, and Pages for images chosen without one', () => {
    const { nb, ids, stack } = withBook(2);
    expect(newStackName(nb.project, [stack])).toBe('Book (pages)');
    expect(newStackName(nb.project, [ids[0]])).toBe('Pages');
    expect(newStackName(nb.project, ids)).toBe('Pages');
    const unnamed = nb.transact(() => {
      const made = nb.addStack({});
      nb.layInStack(made, [nb.addTextSnippet({})]);
      return made;
    });
    expect(newStackName(nb.project, [unnamed])).toMatch(/\(pages\)$/);
  });
});

describe('the angle of an image', () => {
  it('is the one the core found for it, none where it found none', () => {
    const { nb, ids } = withBook(2);
    const card = cardOf(thingOf(nb.project, ids[0])!, found(1, 2400, 1600, sure(0.47), -32));
    expect([card.angle, card.own]).toEqual([-32, null]);
    expect(cardOf(thingOf(nb.project, ids[1])!, undefined).angle).toBe(0);
  });

  it('is used where the pages are straightened, and not where they are not; one put by hand is always', () => {
    const { nb, ids } = withBook(1);
    const card = cardOf(thingOf(nb.project, ids[0])!, found(1, 2400, 1600, sure(0.47), -32));
    expect([angleOf(card, true), angleOf(card, false)]).toEqual([-32, 0]);
    card.own = 15;
    expect([angleOf(card, true), angleOf(card, false)]).toEqual([15, 15]);
    // By hand to nothing: this one is left as it lies, whatever was found.
    card.own = 0;
    expect([angleOf(card, true), angleOf(card, false)]).toEqual([0, 0]);
  });

  it('asks the core to make something of an image that is split, or only straightened, and of no other', () => {
    const { nb, ids } = withBook(3);
    const crooked = (n: number, width: number) =>
      cardOf(thingOf(nb.project, ids[n - 1])!, found(n, width, 1000, sure(0.46), -20 * n));
    const all = [
      crooked(1, 2000),
      crooked(2, 800),
      cardOf(thingOf(nb.project, ids[2])!, found(3, 800, 1000, null)),
    ];
    expect(all.map((c) => isAsked(c, true))).toEqual([true, true, false]);
    expect(all.map((c) => isAsked(c, false))).toEqual([true, false, false]);
    expect(toSplit(all, true)).toEqual([
      { hash: hashOf(1), at: 0.46, angle: -20 },
      { hash: hashOf(2), at: null, angle: -40 },
    ]);
    expect(toSplit(all, false)).toEqual([{ hash: hashOf(1), at: 0.46, angle: 0 }]);
  });

  it('makes of an image not split a snippet holding the straightened file, named as it, with what is known of it but not what was of the image as it lay', () => {
    const { nb, ids, stack, source } = withBook(3);
    const cardList = ids.map((id, i) =>
      cardOf(
        thingOf(nb.project, id)!,
        found(i + 1, i === 1 ? 800 : 2000, 1000, sure(0.46), i === 1 ? 17 : 0),
      ),
    );
    const straight = halfOf('5'.padStart(64, 'c'), 'Book 2 (edited).jpg');
    const results: ImageSplit[] = [
      answerOf(1),
      { hash: hashOf(2), halves: null, straightened: straight },
      answerOf(3),
    ];
    const made = stackOfPages(nb.project, cardList, results, {
      name: 'x',
      after: stack,
      straighten: true,
    })!;
    expect(made.count).toBe(5);
    expect(made.whole).toBe(0);
    const inNew = nb.stacks.get(made.stack)!.snippets.map((id) => nb.snippet(id)!);
    expect(inNew.map((s) => s.name)).toEqual([
      'Page 1 1',
      'Page 1 2',
      'Page 2',
      'Page 3 1',
      'Page 3 2',
    ]);
    const second = inNew[2];
    expect(second.image!.hash).toBe(straight.hash);
    expect(second.sources).toEqual([source]);
    expect(second.tags).toEqual(['iliad']);
    expect(second.about).toEqual({ way: 'read', pixels: { width: 1000, height: 1600 } });
    const held = nb.files.get(straight.hash)!;
    expect([held.madeFrom, held.text]).toEqual([hashOf(2), undefined]);
  });

  it('leaves an image not split as it lay, the same file, where the pages are not straightened', () => {
    const { nb, ids, stack } = withBook(2);
    const cardList = ids.map((id, i) =>
      cardOf(thingOf(nb.project, id)!, found(i + 1, i === 1 ? 800 : 2000, 1000, sure(0.46), 17)),
    );
    // Not asked for the second at all, since its angle is not used.
    const made = stackOfPages(nb.project, cardList, [answerOf(1)], {
      name: 'x',
      after: stack,
      straighten: false,
    })!;
    const inNew = nb.stacks.get(made.stack)!.snippets.map((id) => nb.snippet(id)!);
    expect(inNew.map((s) => s.name)).toEqual(['Page 1 1', 'Page 1 2', 'Page 2']);
    expect(inNew[2].image!.hash).toBe(hashOf(2));
  });

  it('is not a reason to say an image was not split, where one that could not be straightened lies whole', () => {
    const { nb, ids, stack } = withBook(2);
    const cardList = ids.map((id, i) =>
      cardOf(thingOf(nb.project, id)!, found(i + 1, i === 0 ? 800 : 2000, 1000, sure(0.46), 12)),
    );
    const made = stackOfPages(
      nb.project,
      cardList,
      [{ hash: hashOf(1), halves: null, straightened: null }, answerOf(2)],
      { name: 'x', after: stack, straighten: true },
    )!;
    expect(made.whole).toBe(0);
    expect(nb.snippet(nb.stacks.get(made.stack)!.snippets[0])!.image!.hash).toBe(hashOf(1));
  });
});

function answerOf(n: number): ImageSplit {
  return {
    hash: hashOf(n),
    halves: [
      halfOf(`${n}a`.padStart(64, 'a'), `Book ${n} (left).jpg`),
      halfOf(`${n}b`.padStart(64, 'b'), `Book ${n} (right).jpg`),
    ],
    straightened: null,
  };
}
