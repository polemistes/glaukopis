import { describe, expect, it } from 'vitest';
import type {
  ElementChange,
  Items,
  BranchChanges,
  ObjectChange,
  Passage,
  Piece,
  Place,
  Run,
} from '$lib/history/types';
import { group, type Change } from './grouping';
import { growth } from '$lib/util/growth';

// ---- passages made by hand ----

const CLIENTS: Record<string, number> = { anna: 11, bo: 12, me: 13 };
let clock = 0;
let blocks = 0;

function made(client: number, length: number): { items: Items; runs: Run[] } {
  const start = clock;
  clock += Math.max(1, length);
  return { items: { [client]: [[start, start + length]] }, runs: [[client, start, length]] };
}

function same(text: string, marks: Record<string, unknown> = {}): Piece {
  return { status: 'same', text, marks, by: null, ...made(1, text.length) };
}

function added(text: string, by = 'anna'): Piece {
  return { status: 'added', text, marks: {}, by, ...made(CLIENTS[by], text.length) };
}

function removed(text: string, by = 'anna'): Piece {
  return { status: 'removed', text, marks: {}, by, ...made(CLIENTS[by], text.length) };
}

function formatted(
  text: string,
  marks: Record<string, unknown>,
  before: Record<string, unknown>,
  by = 'anna',
): Piece {
  // As the history says it: nobody wrote it, and someone formatted it.
  const said = { marks, marksBefore: before, by: null, marksBy: by };
  return { status: 'same', text, ...said, ...made(1, text.length) };
}

function object(kind: string, status: Piece['status'], by = 'anna'): Piece {
  return {
    status,
    text: '￼',
    object: { kind, label: kind, attrs: {} },
    marks: {},
    by: status === 'same' ? null : by,
    ...made(CLIENTS[by], 1),
  };
}

function place(element: string, path: Place['path'], part: Place['part'] = 'body'): Place {
  return { element, part, path };
}

function passage(
  element: string,
  path: Place['path'],
  pieces: Piece[],
  options: { before?: boolean; after?: boolean; part?: Place['part']; kind?: string } = {},
): Passage {
  return {
    place: place(element, path, options.part),
    block: `1:${++blocks}`,
    kind: options.kind ?? 'paragraph',
    before: options.before ?? true,
    after: options.after ?? true,
    pieces,
  };
}

function written(
  element: string,
  path: Place['path'],
  text: string,
  by = 'anna',
  part: Place['part'] = 'body',
): Passage {
  return passage(element, path, [added(text, by)], { before: false, part });
}

function deleted(element: string, path: Place['path'], text: string, by = 'anna'): Passage {
  return passage(element, path, [removed(text, by)], { after: false });
}

function changes(
  passages: Passage[],
  more: { objects?: ObjectChange[]; elements?: ElementChange[] } = {},
): BranchChanges {
  return { at: 'm', passages, objects: more.objects ?? [], elements: more.elements ?? [] };
}

/** A change as it is now, with the words that are new in brackets and those deleted in braces. */
function shown(c: Change): string {
  return c.stretches
    .map((s) =>
      s.pieces
        .map((p) =>
          p.status === 'added' ? `[${p.text}]` : p.status === 'removed' ? `{${p.text}}` : p.text,
        )
        .join(''),
    )
    .join(' | ');
}

// ---- the tests ----

describe('a sentence', () => {
  it('changed in several places is one change, with the words that changed marked', () => {
    const found = group(
      changes([
        passage(
          'a',
          [0],
          [
            same('The '),
            removed('grey'),
            added('black'),
            same(' cat sat on the '),
            added('old '),
            same('mat. It slept.'),
          ],
        ),
      ]),
    );
    expect(found).toHaveLength(1);
    expect(found[0].kind).toBe('changed');
    expect(shown(found[0])).toBe('The {grey}[black] cat sat on the [old ]mat.');
    expect(found[0].stretches[0].now).toEqual({ from: 0, to: 33 });
    expect(found[0].stretches[0].then).toEqual({ from: 0, to: 28 });
    expect(found[0].by).toEqual(['anna']);
  });

  it('changed in one word leaves the sentences around it alone', () => {
    const found = group(
      changes([
        passage(
          'a',
          [0],
          [same('The cat sat. The '), removed('dog'), added('hound'), same(' ran. It slept.')],
        ),
      ]),
    );
    expect(found.map(shown)).toEqual(['The {dog}[hound] ran.']);
    expect(found[0].stretches[0].now).toEqual({ from: 13, to: 27 });
  });

  it('and the next, each changed, are two changes', () => {
    const found = group(
      changes([
        passage(
          'a',
          [0],
          [same('A '), added('big '), same('cat sat. A '), removed('small '), same('dog ran.')],
        ),
      ]),
    );
    expect(found.map(shown)).toEqual(['A [big ]cat sat.', 'A {small }dog ran.']);
  });

  it('changed by two people is one change, by both', () => {
    const found = group(
      changes([
        passage(
          'a',
          [0],
          [
            same('The '),
            added('black ', 'anna'),
            same('cat sat on the '),
            removed('old ', 'bo'),
            same('mat.'),
          ],
        ),
      ]),
    );
    expect(found).toHaveLength(1);
    expect(found[0].by).toEqual(['anna', 'bo']);
  });

  it('formatted otherwise is a change of that sentence', () => {
    const found = group(
      changes([
        passage(
          'a',
          [0],
          [same('It is sung. The '), formatted('Iliad', { em: true }, {}), same(' is old.')],
        ),
      ]),
    );
    expect(found.map(shown)).toEqual(['The Iliad is old.']);
    expect(found[0].kind).toBe('changed');
    // Marks as they were are no change.
    expect(
      group(changes([passage('a', [0], [formatted('Same.', { em: true }, { em: true })])])),
    ).toEqual([]);
  });

  it('split in two by a change is one change', () => {
    const found = group(
      changes([
        passage(
          'a',
          [0],
          [same('The cat sat'), removed(' and t'), added('. T'), same('he dog ran. Then.')],
        ),
      ]),
    );
    expect(found.map(shown)).toEqual(['The cat sat{ and t}[. T]he dog ran.']);
  });

  it('keeps its key while more is written in it, and above it', () => {
    const first = group(
      changes([passage('a', [0], [same('The '), added('black '), same('cat sat.')])]),
    );
    const { passage: was, pieces } = first[0].stretches[0];
    const written = [same('The '), pieces[1], same('cat sat on the '), added('mat'), same('.')];
    const later = group(changes([{ ...passage('a', [1], written), block: was.block }]));
    expect(later[0].key).toBe(first[0].key);
  });
});

describe('new and deleted text', () => {
  it('of several sentences is one change', () => {
    const found = group(
      changes([
        passage('a', [0], [same('Old one. '), added('New here. New there. '), same('Old two.')]),
      ]),
    );
    expect(found).toHaveLength(1);
    expect(found[0].kind).toBe('added');
    expect(shown(found[0])).toBe('[New here. New there. ]');
    const gone = group(
      changes([
        passage(
          'a',
          [0],
          [same('Old one. '), removed('Gone here. Gone there. '), same('Old two.')],
        ),
      ]),
    );
    expect(gone.map((c) => c.kind)).toEqual(['removed']);
  });

  it('a paragraph written, and several in a row with their notes, are one change', () => {
    const found = group(
      changes([
        written('a', [2], 'First new paragraph.'),
        written('a', [3], 'Second new one.'),
        written('a', [3, 'note', 0], 'A note in it.'),
        written('a', [4], 'Third.'),
        written('a', [6], 'Apart from them.'),
      ]),
    );
    expect(found.map((c) => [c.kind, c.stretches.length])).toEqual([
      ['added', 4],
      ['added', 1],
    ]);
    expect(found[0].stretches.every((s) => s.whole)).toBe(true);
  });

  it('a paragraph deleted is one change', () => {
    const found = group(changes([deleted('a', [1], 'It was here. And this.')]));
    expect(found.map((c) => c.kind)).toEqual(['removed']);
    expect(shown(found[0])).toBe('{It was here. And this.}');
  });

  it('a paragraph deleted that held nothing is no change, nor part of its element removed', () => {
    const empty = passage('a', [2], [], { after: false });
    expect(group(changes([empty]))).toEqual([]);
    const found = group(
      changes(
        [
          deleted('gone', [0], 'Its text.'),
          passage('gone', [0], [], { after: false, part: 'title' }),
        ],
        {
          elements: [
            { element: 'gone', kind: 'removed', before: { parent: 'root', after: null }, by: 'bo' },
          ],
        },
      ),
    );
    expect(found.map((c) => c.change?.kind ?? c.kind)).toEqual(['removed']);
    expect(found[0].stretches.map((s) => s.passage.place.part)).toEqual(['body']);
  });

  it('within a list and after it', () => {
    const found = group(
      changes([
        written('a', [3, 1, 0], 'An item.'),
        written('a', [3, 2, 0], 'Another.'),
        written('a', [4], 'After.'),
      ]),
    );
    expect(found).toHaveLength(1);
  });
});

describe('a paragraph that was divided', () => {
  const [first, second, third] = [
    'The cat sat on the mat. ',
    'The dog ran after it.',
    'And the owl looked on.',
  ];

  it('is one change, with what went out of it and the new paragraph; what else was done in it is another', () => {
    const found = group(
      changes([
        passage('a', [0], [same('The '), added('black '), same(first.slice(4)), removed(second)]),
        written('a', [1], second),
        passage('a', [2], [same('More '), added('words '), same('here.')]),
      ]),
    );
    expect(found.map((c) => c.kind)).toEqual(['changed', 'divided', 'changed']);
    expect(shown(found[0])).toBe('The [black ]cat sat on the mat.');
    expect(shown(found[1])).toBe(`{${second}} | [${second}]`);
    expect(found[1].stretches.map((s) => s.whole)).toEqual([false, true]);
  });

  it('within a sentence or in three is one, and so is one of which the beginning is the new', () => {
    const [head, tail] = ['The cat sat', ' on the mat.'];
    const within = [passage('a', [0], [same(head), removed(tail)]), written('a', [1], tail.trim())];
    expect(group(changes(within)).map((c) => c.kind)).toEqual(['divided']);
    const three = [
      passage('a', [0], [same(first), removed(`${second} ${third}`)]),
      written('a', [1], second),
      written('a', [2], third),
      written('a', [3], 'Something of another kind, and new.'),
    ];
    const found = group(changes(three));
    expect(found.map((c) => [c.kind, c.stretches.length])).toEqual([
      ['divided', 3],
      ['added', 1],
    ]);
    const before = [written('a', [0], first), passage('a', [1], [removed(first), same(second)])];
    expect(group(changes(before)).map((c) => c.kind)).toEqual(['divided']);
    expect(group(changes(before), { unit: 'paragraph' }).map((c) => c.kind)).toEqual(['divided']);
  });

  it('is none where the new paragraph has other words, or does not stand beside it', () => {
    const cut = passage('a', [0], [same(first), removed(second)]);
    for (const other of [written('a', [1], third), written('a', [3], second)]) {
      const kinds = group(changes([cut, other])).map((c) => c.kind);
      expect(kinds).not.toContain('divided');
      expect(kinds).toHaveLength(2);
    }
  });

  it('and one that was joined to another is one change as well', () => {
    const joined = [passage('a', [0], [same(first), added(second)]), deleted('a', [1], second)];
    const [one, ...rest] = group(changes(joined));
    expect([one.kind, rest.length]).toEqual(['joined', 0]);
    expect(shown(one)).toBe(`[${second}] | {${second}}`);
  });
});

describe('an image', () => {
  const image = (block: string, status: 'added' | 'removed', width = 60): ObjectChange => ({
    place: { element: 'a', part: 'body', path: [2] },
    block,
    kind: 'figure',
    status,
    [status === 'added' ? 'after' : 'before']: { id: 'f', width },
    by: 'bo',
  });

  it('that was taken out and is there again as it was is no change', () => {
    const again = [image('1:1', 'removed'), image('2:1', 'added')];
    expect(group(changes([], { objects: again }))).toEqual([]);
    const other = [image('1:1', 'removed'), image('2:1', 'added', 80)];
    expect(group(changes([], { objects: other }))).toHaveLength(2);
  });
});

describe('a paragraph moved', () => {
  it('is one change, from where it was to where it is', () => {
    const text = 'The wrath of Achilles is the subject of the poem, and it is sung by the Muse.';
    const found = group(
      changes([
        deleted('a', [1], text),
        passage('a', [2], [same('Unchanged. '), added('A new sentence.')]),
        written('b', [0], text.replace('sung by', 'sung, as always, by'), 'bo'),
      ]),
    );
    const moved = found.filter((c) => c.kind === 'moved');
    expect(moved).toHaveLength(1);
    expect(moved[0].stretches.map((s) => s.passage.place.element)).toEqual(['a', 'b']);
    expect(moved[0].by).toEqual(['bo', 'anna']);
    expect(found.filter((c) => c.kind === 'added')).toHaveLength(1);
  });

  it('is not what has other words', () => {
    const found = group(
      changes([
        deleted('a', [1], 'The wrath of Achilles is sung.'),
        written('a', [5], 'Hector dies at the end of the poem.'),
      ]),
    );
    expect(found.map((c) => c.kind)).toEqual(['removed', 'added']);
  });
});

describe('elements', () => {
  const at = (parent: string | null, after: string | null) => ({ parent, after });

  it('each added, removed, moved, set out of the document or said to print its name or not is one', () => {
    const found = group(
      changes(
        [
          written('new', [0], 'A new element', 'anna', 'title'),
          written('new', [0], 'Its text. Two sentences.'),
          written('new', [1], 'And a paragraph.'),
          passage('old', [0], [same('Some '), added('more '), same('text.')]),
        ],
        {
          elements: [
            { element: 'new', kind: 'added', after: at('root', 'old'), by: 'anna' },
            { element: 'gone', kind: 'removed', before: at('root', 'old'), by: 'bo' },
            {
              element: 'old',
              kind: 'moved',
              before: at('root', null),
              after: at('root', 'x'),
              by: 'bo',
            },
            { element: 'x', kind: 'excluded', by: 'anna' },
            { element: 'x', kind: 'printed', by: 'anna' },
          ],
        },
      ),
      { sequence: ['root', 'x', 'old', 'new'] },
    );
    expect(found.map((c) => `${c.element}:${c.change?.kind ?? c.kind}`)).toEqual([
      'x:excluded',
      'x:printed',
      'old:moved',
      'old:changed',
      'gone:removed',
      'new:added',
    ]);
    const made = found.find((c) => c.element === 'new')!;
    expect(made.stretches).toHaveLength(3);
    expect(made.stretches[0].passage.place.part).toBe('title');
  });
});

describe('objects', () => {
  it('a figure put in, with what is said of it, is one change', () => {
    const found = group(
      changes([written('a', [2], 'The shield of Achilles.', 'anna')], {
        objects: [
          {
            place: place('a', [2]),
            block: '1:99',
            kind: 'figure',
            status: 'added',
            after: { file: 'x' },
            by: 'anna',
          },
        ],
      }),
    );
    expect(found).toHaveLength(1);
    expect(found[0].kind).toBe('object');
    expect(found[0].object?.kind).toBe('figure');
    expect(found[0].stretches).toHaveLength(1);
  });

  it('a citation put into a sentence where nothing else changed is one of its own', () => {
    const found = group(
      changes([
        passage(
          'a',
          [0],
          [same('The wrath is divine '), object('citation', 'added'), same('. It is sung.')],
        ),
      ]),
    );
    expect(found).toHaveLength(1);
    expect(found[0].kind).toBe('object');
    expect(found[0].stretches[0].pieces).toHaveLength(1);
  });

  it('a citation that was changed where it stands is a change, by the one who changed it', () => {
    const cited = (page: string) => ({ kind: 'citation', label: page, attrs: { page } });
    const is = { ...object('citation', 'same'), object: cited('75') };
    const piece: Piece = { ...is, objectBefore: cited('73'), marksBy: 'anna' };
    const pieces = [same('As '), piece, same(' says.')];
    for (const unit of ['sentence', 'paragraph'] as const) {
      const found = group(changes([passage('a', [0], pieces)]), { unit, me: 'me' });
      expect(found.map((c) => c.by)).toEqual([['anna']]);
    }
    expect(group(changes([passage('a', [0], pieces)]))[0].kind).toBe('object');
    expect(group(changes([passage('a', [0], pieces)]), { me: 'anna' })).toEqual([]);
  });

  it('and one put in with words is part of their sentence', () => {
    const found = group(
      changes([
        passage(
          'a',
          [0],
          [
            same('The wrath is divine'),
            added(', as Nagy says '),
            object('citation', 'added'),
            same('. It is sung.'),
          ],
        ),
      ]),
    );
    expect(found.map((c) => c.kind)).toEqual(['changed']);
    expect(found[0].stretches[0].now).toEqual({ from: 0, to: 36 });
  });

  it('and one put in where the words of the sentence changed as well goes with them', () => {
    const found = group(
      changes([
        passage(
          'a',
          [0],
          [
            same('The '),
            added('great '),
            same('wrath is divine '),
            object('citation', 'added'),
            same('. It is sung.'),
          ],
        ),
      ]),
    );
    expect(found.map((c) => c.kind)).toEqual(['changed']);
  });
});

describe('notes', () => {
  it('are gone through sentence by sentence', () => {
    const found = group(
      changes([
        passage('a', [3, 'note', 0], [same('See Nagy. '), added('And Lord. '), same('Both.')], {
          kind: 'note',
        }),
      ]),
    );
    expect(found.map(shown)).toEqual(['[And Lord. ]']);
  });

  it('one put in, with its text, is one change', () => {
    const found = group(
      changes([
        passage(
          'a',
          [3],
          [same('It is divine.'), object('footnote', 'added'), same(' It is sung.')],
        ),
        written('a', [3, 'note', 0], 'Cf. Nagy 1979.'),
      ]),
    );
    expect(found).toHaveLength(1);
    expect(found[0].kind).toBe('added');
    expect(found[0].stretches).toHaveLength(2);
  });
});

describe('by paragraph', () => {
  it('each passage that changed is one', () => {
    const found = group(
      changes([
        passage(
          'a',
          [0],
          [same('A '), added('big '), same('cat sat. A '), removed('small '), same('dog ran.')],
        ),
      ]),
      { unit: 'paragraph' },
    );
    expect(found).toHaveLength(1);
    expect(found[0].stretches[0].whole).toBe(true);
  });
});

describe('one’s own changes', () => {
  it('are left out, unless they are asked for, and shown where another changed the sentence too', () => {
    const branch = changes([
      passage('a', [0], [same('The '), added('black ', 'me'), same('cat sat.')]),
      passage(
        'a',
        [1],
        [same('The '), added('big ', 'me'), same('dog '), added('really ', 'anna'), same('ran.')],
      ),
    ]);
    expect(group(branch, { me: 'me' }).map(shown)).toEqual(['The [big ]dog [really ]ran.']);
    expect(group(branch, { me: 'me', own: true })).toHaveLength(2);
  });

  it('are known where the words are formatted and nothing else', () => {
    const by = (person: string) =>
      group(
        changes([
          passage(
            'a',
            [0],
            [same('The '), formatted('Iliad', { em: true }, {}, person), same(' is old.')],
          ),
        ]),
        { me: 'me' },
      ).map((c) => c.by);
    expect(by('me')).toEqual([]);
    expect(by('anna')).toEqual([['anna']]);
  });
});

describe('the order of the text', () => {
  it('is that of the elements, then of their names and texts', () => {
    const found = group(
      changes([
        passage('b', [1], [same('B two '), added('x'), same('.')]),
        passage('a', [0], [same('A one '), added('y'), same('.')]),
        passage('b', [0], [same('B one '), added('z'), same('.')]),
        passage('b', [0], [same('B title '), added('w')], { part: 'title' }),
      ]),
      { sequence: ['a', 'b'] },
    );
    expect(found.map(shown)).toEqual(['A one [y].', 'B title [w]', 'B one [z].', 'B two [x].']);
  });
});

describe('a text much written anew', () => {
  it('is grouped in little time', () => {
    const sentence = (n: number) =>
      `Sentence ${n} of the passage says something about wrath and song. `;
    /** A text of `n` passages written, `n` deleted, and `n / 2` with new words in them. */
    const text = (n: number) => {
      const passages: Passage[] = [];
      for (let i = 0; i < n; i++) passages.push(written('a', [i], sentence(i).repeat(6)));
      for (let i = 0; i < n; i++) passages.push(deleted('b', [i], sentence(i + 5000).repeat(6)));
      for (let i = 0; i < n / 2; i++)
        passages.push(
          passage(
            'c',
            [i],
            [same(sentence(i).repeat(3)), added('New words here. '), same(sentence(i).repeat(3))],
          ),
        );
      return passages;
    };
    const grouped = (passages: Passage[]) =>
      group(changes(passages), { language: 'en', sequence: ['a', 'b', 'c'] });
    expect(grouped(text(2000)).length).toBeGreaterThan(1000);
    // Four times as many passages take about four times as long, not sixteen.
    expect(growth((n) => grouped(text(n)), 250, { times: 3 })).toBeLessThan(8);
  });
});
