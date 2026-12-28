import { describe, expect, it } from 'vitest';
import type { Node } from 'prosemirror-model';
import { bodySchema, titleSchema } from '$lib/project/model/schema';
import { seenText } from '$lib/editor/clipboard';
import { sliceOf, type Texts } from './copied';
import type { Stretch } from './marked';

const t = (text: string, marks?: string[]) => ({
  type: 'text',
  text,
  ...(marks ? { marks: marks.map((type) => ({ type })) } : {}),
});
const p = (...content: unknown[]) => ({ type: 'paragraph', content });
const body = (...content: unknown[]) => bodySchema.nodeFromJSON({ type: 'doc', content });
const title = (words: string) =>
  titleSchema.nodeFromJSON({
    type: 'doc',
    content: [{ type: 'title', content: [t(words, ['em'])] }],
  });

const bodies: Record<string, Node> = {
  // "One two three" with "two" in italics, then a paragraph with a note at its end.
  a: body(
    p(t('One '), t('two', ['em']), t(' three')),
    p(t('Four five'), { type: 'footnote', content: [t('A note of it')] }),
  ),
  b: body(p(t('Six seven eight'))),
  // Two lines, each set in and with an annotation: its mark counts as a letter before its words.
  c: body(
    p(
      { type: 'linemark', attrs: { indent: 2, margin: 'x' } },
      t('Nine '),
      { type: 'hard_break' },
      { type: 'linemark', attrs: { indent: 1 } },
      t('ten'),
    ),
  ),
};
const titles: Record<string, Node> = { a: title('The sea'), b: title('The land') };

const texts: Texts = {
  schema: bodySchema,
  body: (element) => bodies[element] ?? null,
  title: (element) => titles[element] ?? null,
  depth: () => 1,
  made: async ({ from }) => (from === 0 ? 'Contents' : ''),
};

const at = (
  element: string,
  steps: Stretch['place']['steps'],
  from: number,
  to: number,
): Stretch => ({
  place: { element, steps },
  kind: 'text',
  style: 'text',
  from,
  to,
});

const copied = async (...stretches: Stretch[]) => {
  const slice = await sliceOf(texts, stretches);
  return slice && { words: seenText(slice, { language: 'en' }), slice };
};

describe('what is copied of what is marked on the pages', () => {
  it('has the words of a note at its sign alone, where that stands within what is selected', async () => {
    const note = [{ block: 1 }, { note: 9 }] as Stretch['place']['steps'];
    const got = await copied(at('a', [{ block: 0 }], 0, 13), at('a', [{ block: 1 }], 0, 10));
    const words = 'One two three\n\nFour five [A note of it]';
    expect(got?.words).toBe(words);
    const around = [
      at('a', [{ block: 1 }], 0, 9),
      at('a', note, 0, 12),
      at('a', [{ block: 1 }], 9, 10),
    ];
    expect((await copied(at('a', [{ block: 0 }], 0, 13), ...around))?.words).toBe(words);
    // By themselves they are what is copied.
    expect((await copied(at('a', note, 2, 6)))?.words).toBe('note');
  });

  it('is half a word where half a word is selected', async () => {
    const got = await copied(at('a', [{ block: 0 }], 5, 11));
    expect(got?.words).toBe('wo thr');
    // Within one paragraph it is open at both ends, as a copy from the text is.
    expect([got?.slice.openStart, got?.slice.openEnd]).toEqual([1, 1]);
    expect(
      got?.slice.content
        .child(0)
        .child(0)
        .marks.map((m) => m.type.name),
    ).toEqual(['em']);
  });

  it('is the paragraphs from the one to the other, with the note at its sign', async () => {
    const got = await copied(at('a', [{ block: 0 }], 4, 13), at('a', [{ block: 1 }], 0, 10));
    expect(got?.words).toBe('two three\n\nFour five [A note of it]');
    expect(got?.slice.content.childCount).toBe(2);
  });

  it('is the texts of several elements in order, a name a paragraph of its own words', async () => {
    const got = await copied(
      at('a', [{ block: 1 }], 5, 9),
      at('b', ['name'], 0, 8),
      at('b', [{ block: 0 }], 0, 9),
    );
    expect(got?.words).toBe('five\n\nThe land\n\nSix seven');
    const name = got!.slice.content.child(1);
    expect(name.type.name).toBe('paragraph');
    expect(name.firstChild?.marks.map((m) => m.type.name)).toEqual(['em']);
    expect([got?.slice.openStart, got?.slice.openEnd]).toEqual([1, 1]);
  });

  it('has how far each line is set in and its annotation, also of the first, where all of that is selected', async () => {
    const marks = async (...stretches: Stretch[]) => {
      const out: unknown[] = [];
      (await copied(...stretches))!.slice.content.descendants(({ type, attrs }) => {
        if (type.name === 'linemark') out.push([attrs.indent, attrs.margin]);
      });
      return out;
    };
    const [c, b] = [
      (from: number, to: number) => at('c', [{ block: 0 }], from, to),
      at('b', [{ block: 0 }], 0, 3),
    ];
    // From the first word of it to the last, which has a space after it.
    expect(await marks(c(1, 5), b)).toEqual([[2, 'x']]);
    expect(await marks(b, c(1, 11))).toEqual([
      [2, 'x'],
      [1, null],
    ]);
    expect(await marks(c(1, 11))).toHaveLength(2);
    // From within a line, or a part of one, as a copy from the text.
    expect(await marks(c(3, 11), b)).toEqual([[1, null]]);
    expect(await marks(b, c(1, 3))).toEqual([]);
  });

  it('is the words of a note where only they are selected', async () => {
    const got = await copied(at('a', [{ block: 1 }, { note: 9 }], 2, 6));
    expect(got?.words).toBe('note');
  });

  it('is what the program made as the words it shows', async () => {
    const got = await copied(at('a', [{ made: 0 }], 0, 8), at('b', [{ block: 0 }], 0, 3));
    expect(got?.words).toBe('Contents\n\nSix');
  });

  it('is nothing where nothing of the text is there', async () => {
    expect(await copied(at('gone', [{ block: 0 }], 0, 3))).toBeNull();
  });
});
