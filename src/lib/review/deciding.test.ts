/**
 * Deciding on changes, with the real history. Each kind of change that is made in an editor, by
 * another person, is rejected, and the text is then what it was, all of it and nothing more; and
 * is accepted, and is then done with.
 */

import { updateYFragment, yXmlFragmentToProseMirrorRootNode } from 'y-prosemirror';
import type { Node } from 'prosemirror-model';
import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import type { Numbering } from '$lib/api/numberings';
import { ProjectHistory } from '$lib/history/history.svelte';
import { writeRecords, type HistoryRecord } from '$lib/history/records';
import { Project, type Persistence } from '$lib/project/model/project.svelte';
import { bodySchema } from '$lib/project/model/schema';
import { PROJECT } from '$lib/project/model/types';
import type { Change } from './grouping';
import { Review } from './review.svelte';

/** A node as ProseMirror writes it. */
interface Json {
  type: string;
  attrs?: Record<string, unknown>;
  content?: Json[];
  text?: string;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
}

class Store implements Persistence {
  records: HistoryRecord[] = [];
  async append(update: Uint8Array, here: boolean, time: number) {
    this.records.push({ kind: 'change', here, time, until: time, update });
  }
  async saveState(state: Uint8Array) {
    if (this.records.length) return;
    const time = Date.now();
    this.records = [{ kind: 'start', here: true, time, until: time, update: state }];
  }
}

const words = (text: string, ...marks: string[]): Json => ({
  type: 'text',
  text,
  ...(marks.length ? { marks: marks.map((type) => ({ type })) } : {}),
});
const para = (content: (string | Json)[], attrs: Record<string, unknown> = {}): Json => ({
  type: 'paragraph',
  attrs,
  content: content.map((one) => (typeof one === 'string' ? words(one) : one)),
});
const note = (text: string): Json => ({ type: 'footnote', content: [words(text)] });
const citation = (locator: string): Json => ({
  type: 'citation',
  attrs: { items: [{ id: 'nagy1979', locator }], mode: 'normal' },
});
const place = (numbering: string, said?: object): Json => ({
  type: 'place',
  attrs: { numbering, ...(said ? { said } : {}) },
});
const lineMark = (numbers: object, more: object = {}): Json => ({
  type: 'linemark',
  attrs: { numbers, ...more },
});
const math = (tex: string): Json => ({ type: 'math', attrs: { tex } });
const cell = (text: string): Json => ({
  type: 'table_cell',
  content: [{ type: 'paragraph', ...(text ? { content: [words(text)] } : {}) }],
});
const row = (...texts: string[]): Json => ({ type: 'table_row', content: texts.map(cell) });

/** A text with something of every kind in it. */
const TEXT: Json[] = [
  para([
    'The first paragraph stands here. A second sentence is a longer one. Then the third ends it.',
  ]),
  para([
    'As Nagy says ',
    citation('73'),
    ', the wrath is old. The note stands here',
    note('Cf. the scholia on this.'),
    ' and the sentence goes on. The formula ',
    math('a^2'),
    ' is short.',
  ]),
  para(['Sing, goddess, the ', words('wrath', 'em'), ' of Achilles.'], {
    kind: 'quote',
    indent: 2,
  }),
  { type: 'figure', attrs: { id: 'f1', file: 'a'.repeat(64), extension: 'png', width: 50 } },
  para(['The shield of Achilles.'], { kind: 'caption', short: 'The shield' }),
  {
    type: 'tabular',
    attrs: { id: 't1', width: 80 },
    content: [
      {
        type: 'table',
        content: [
          row('Book one', 'The plague', 'Apollo'),
          row('Book two', 'The dream', 'Zeus'),
          row('Book three', '', 'Paris'),
        ],
      },
    ],
  },
  { type: 'equation', attrs: { id: 'e1', tex: 'E = mc^2' } },
  para(['The last paragraph says a little. It closes the text.']),
];

/** Ann and Bo with the same text, and Ann's review of what Bo does in it. */
async function setUp(content: Json[] = TEXT, other = { id: 'bo', name: 'Bo' }) {
  const ann = new Store();
  const a = new Project(ann);
  const b = new Project(new Store());
  a.load(null, []);
  a.begin('Wrath');
  b.load(Y.encodeStateAsUpdate(a.doc), []);
  a.doc.on('update', (u: Uint8Array, origin: unknown) => {
    if (origin !== 'remote') Y.applyUpdate(b.doc, u, 'remote');
  });
  b.doc.on('update', (u: Uint8Array, origin: unknown) => {
    if (origin !== 'remote') Y.applyUpdate(a.doc, u, 'remote');
  });
  a.setMe({ id: 'ann', name: 'Ann' });
  b.setMe(other);
  const write = (project: Project, blocks: Json[]) =>
    project.transact(() =>
      updateYFragment(
        project.doc,
        project.fragment(PROJECT, 'body')!,
        bodySchema.nodeFromJSON({ type: 'doc', content: blocks }),
        { mapping: new Map(), isOMark: new Map() },
      ),
    );
  write(a, content);
  const part = a.addChild(PROJECT, { title: 'Part' })!;
  await a.setHistory({ on: true });
  await new Promise((done) => setTimeout(done, 0));
  await b.snapshot();
  const flush = async () => {
    for (const project of [a, b, a, b]) await project.flush();
  };
  await flush();
  const history = new ProjectHistory(a, 'p', { read: async () => writeRecords(ann.records) });
  const source = { history, me: 'ann', choices: async () => [], turnOn: null };
  const review = new Review(a, source, PROJECT);
  const read = (): Node =>
    yXmlFragmentToProseMirrorRootNode(a.fragment(PROJECT, 'body')!, bodySchema);
  /** The text as it is now, everything that is said of it. */
  const text = () => read().toJSON() as Json;
  /** Bo does something with the text, in an editor of his. */
  const bo = async (does: Doing | Doing[], by = b) => {
    for (const one of [does].flat()) {
      const blocks = structuredClone(text().content ?? []);
      one(blocks);
      write(by, blocks);
      await flush();
    }
    await review.refresh();
  };
  const close = () => {
    review.close();
    history.stop();
  };
  return { a, b, part, review, text, bo, flush, close };
}

type Both = Awaited<ReturnType<typeof setUp>>;

/** What Bo does, by what it is called. */
type Doing = (blocks: Json[]) => void;

/** Puts something into the words of a paragraph, after some of them. */
function putIn(block: Json, after: string, thing: Json) {
  const at = block.content!.findIndex((one) => one.text?.includes(after));
  const { text } = block.content![at];
  const end = text!.indexOf(after) + after.length;
  block.content!.splice(at, 1, words(text!.slice(0, end)), thing, words(text!.slice(end)));
}

const rows = (blocks: Json[]) => blocks[5].content![0].content!;

const DOINGS: Record<string, Doing | Doing[]> = {
  'a word put in': (t) => {
    t[0].content![0].text = t[0].content![0].text!.replace('second', 'second and better');
  },
  'a sentence put in, that begins as the next': (t) => {
    t[0].content![0].text = t[0].content![0].text!.replace(
      'A second',
      'A new one is here. A second',
    );
  },
  'a sentence taken out': (t) => {
    t[0].content![0].text = t[0].content![0].text!.replace(
      'A second sentence is a longer one. ',
      '',
    );
  },
  'words written anew': (t) => {
    t[7].content![0].text = 'The very last paragraph says much. It closes the text.';
  },
  'a word made bold': (t) => {
    t[0].content = [
      words('The first paragraph stands '),
      words('here', 'strong'),
      words('. A second sentence is a longer one. Then the third ends it.'),
    ];
  },
  'italics taken away': (t) => {
    t[2].content = [words('Sing, goddess, the wrath of Achilles.')];
  },
  'a note put in': (t) => putIn(t[0], 'stands here.', note('Cf. Nagy.')),
  'a note put in at the end': (t) => void t[7].content!.push(note('And so it ends.')),
  'a note taken out': (t) => void t[1].content!.splice(3, 1),
  'the words of a note changed': (t) => {
    t[1].content![3].content![0].text = 'Cf. the old scholia on that.';
  },
  'a citation taken out': (t) => void t[1].content!.splice(1, 1),
  'a citation changed': (t) => {
    t[1].content![1] = citation('75');
  },
  'a formula taken out': (t) => void t[1].content!.splice(5, 1),
  'a formula changed': (t) => {
    t[1].content![5] = math('b^2');
  },
  'a number put at a place': (t) => putIn(t[0], 'stands here.', place('V', { number: '3' })),
  'numbers put at two places of a sentence': [
    (t) => putIn(t[0], 'A second ', place('V')),
    (t) => putIn(t[0], 'longer ', place('V', { shown: true })),
  ],
  'a number typed at a line': (t) => void t[7].content!.unshift(lineMark({ L: { number: '312' } })),
  'a new line put in': (t) => putIn(t[7], 'says a little. ', { type: 'hard_break' }),
  'a paragraph put in': (t) => void t.splice(1, 0, para(['Something new. It has two sentences.'])),
  'a paragraph with a note put in': (t) =>
    void t.splice(1, 0, para(['Something new', note('Said by Bo.'), ' stands here.'])),
  'a paragraph with a note taken out': (t) => void t.splice(1, 1),
  'a quotation taken out': (t) => void t.splice(2, 1),
  'a caption taken out': (t) => void t.splice(4, 1),
  'two paragraphs taken out': (t) => void t.splice(1, 2),
  'the last paragraph taken out': (t) => void t.pop(),
  'a paragraph cut, and pasted at the end': [
    (t) => void t.splice(2, 1),
    (t) => void t.push(structuredClone(TEXT[2])),
  ],
  'a paragraph moved above another': (t) => void t.splice(1, 0, ...t.splice(2, 1)),
  'a paragraph divided': (t) => {
    const { text } = t[0].content![0];
    const at = text!.indexOf(' A second');
    t.splice(0, 1, para([text!.slice(0, at)]), para([text!.slice(at + 1)]));
  },
  'a paragraph with a note divided before that': (t) => {
    const [line] = t.splice(1, 1);
    t.splice(1, 0, para(line.content!.splice(0, 2)), para(line.content!));
  },
  'a paragraph divided in three': (t) =>
    void t.splice(
      0,
      1,
      para(['The first paragraph stands here.']),
      para(['A second sentence is a longer one.']),
      para(['Then the third ends it.']),
    ),
  'two paragraphs joined': (t) => {
    t[0].content!.push(...t[1].content!);
    t.splice(1, 1);
  },
  'an image put in': (t) =>
    void t.splice(1, 0, { type: 'figure', attrs: { id: 'f2', file: 'b'.repeat(64) } }),
  'an image taken out': (t) => void t.splice(3, 1),
  'an image and its caption taken out': (t) => void t.splice(3, 2),
  'an equation taken out': (t) => void t.splice(6, 1),
  'a table taken out': (t) => void t.splice(5, 1),
  'an image changed': (t) => void (t[3].attrs!.width = 100),
  'an equation changed': (t) => void (t[6].attrs!.tex = 'E = m'),
  'a table put in': (t) =>
    void t.splice(1, 0, {
      type: 'tabular',
      attrs: { id: 't2' },
      content: [{ type: 'table', content: [row('One', 'Two')] }],
    }),
  'the words of a cell changed': (t) => {
    rows(t)[1].content![1] = cell('The false dream');
  },
  'a row put in': (t) => void rows(t).splice(1, 0, row('Book nought', '', 'Nobody')),
  'a row taken out': (t) => void rows(t).splice(1, 1),
  'a row with an empty cell taken out': (t) => void rows(t).splice(2, 1),
  'two cells joined': (t) => {
    const [first] = rows(t)[0].content!.splice(1, 1);
    rows(t)[0].content![0].attrs = { colspan: 2, rowspan: 1, colwidth: null };
    rows(t)[0].content![0].content!.push(...first.content!);
  },
  'a column put in': (t) =>
    rows(t).forEach((one, n) => void one.content!.splice(1, 0, cell(n ? '' : 'New'))),
  'a column taken out': (t) => rows(t).forEach((one) => void one.content!.splice(1, 1)),
};

const said = (changes: Change[]) =>
  changes.map((c) => ({
    kind: c.object ? `${c.object.kind} ${c.object.status}` : c.kind,
    by: c.by,
    words: c.stretches.map((s) =>
      s.pieces.map((p) => `${{ same: '', added: '+', removed: '-' }[p.status]}${p.text}`).join('|'),
    ),
  }));

/** Rejects all that is left, one after another, from the first or from the last; says what could not be. */
async function rejectAll({ review }: Both, last = false) {
  for (let n = 0; n < 12 && review.changes.length; n++) {
    const change = review.changes.filter((c) => review.canReject(c)).at(last ? -1 : 0);
    if (!change) break;
    await review.reject(change);
    await review.refresh();
  }
  return said(review.changes);
}

/** Has a stretch of words of a paragraph be others. */
const wording =
  (n: number, was: string, is: string): Doing =>
  (t) => {
    const part = t[n].content!.find((one) => one.text?.includes(was))!;
    part.text = part.text!.replace(was, is);
  };

/** Two things done near each other, neither of which is to be touched by what is decided of the other. */
const PAIRS: Record<string, [Doing, Doing]> = {
  'a note put in, and a word after it': [
    DOINGS['a note put in'] as Doing,
    wording(0, 'third ends', 'third one ends'),
  ],
  'a note taken out, and a word after it': [
    DOINGS['a note taken out'] as Doing,
    wording(1, 'is short', 'is very short'),
  ],
  'a citation taken out, and a word after it': [
    DOINGS['a citation taken out'] as Doing,
    wording(1, 'sentence goes', 'sentence always goes'),
  ],
  'a formula taken out, and a word before it': [
    DOINGS['a formula taken out'] as Doing,
    wording(1, 'As Nagy', 'As always Nagy'),
  ],
  'a sentence taken out, and a word in the next': [
    DOINGS['a sentence taken out'] as Doing,
    wording(0, 'third ends', 'third one ends'),
  ],
  'a sentence put in, and a word further on': [
    DOINGS['a sentence put in, that begins as the next'] as Doing,
    wording(0, 'third ends', 'third one ends'),
  ],
  'a paragraph taken out, and a word in the one after it': [
    (t) => void t.splice(t.length - 1, 1),
    wording(0, 'third ends', 'third one ends'),
  ],
  'a citation changed, and a word after it': [
    DOINGS['a citation changed'] as Doing,
    wording(1, 'sentence goes', 'sentence always goes'),
  ],
  'a paragraph divided, and a word in what is left of it': [
    DOINGS['a paragraph divided'] as Doing,
    wording(0, 'first paragraph', 'very first paragraph'),
  ],
  'two paragraphs joined, and a word in the second': [
    DOINGS['two paragraphs joined'] as Doing,
    (t) => {
      const words = t.flatMap((one) => one.content ?? []);
      const part = words.find((one) => one.text?.includes('goes on'))!;
      part.text = part.text!.replace('goes on', 'goes well on');
    },
  ],
  'an image taken out, and a word in the text before it': [
    DOINGS['an image taken out'] as Doing,
    wording(0, 'third ends', 'third one ends'),
  ],
  'a new line put in, and a word after it': [
    DOINGS['a new line put in'] as Doing,
    wording(7, 'closes', 'really closes'),
  ],
};

/** The words of a text, a paragraph each. */
const wordsOf = (text: Json) =>
  text.content!.map((one) => (one.content ?? []).map((part) => part.text ?? '').join(''));

describe('a change that is decided on', () => {
  it('is the one that was pressed, though a paragraph was put in above it meanwhile', async () => {
    const set = await setUp([para(['First.']), para(['Second.']), para(['Third.'])]);
    await set.bo((t) => {
      t[1].content![0].text = 'Second, by Bo.';
      t[2].content![0].text = 'Third, by Bo.';
    });
    const { review } = set;
    review.look(review.changes[1].key);
    set.b.transact(() =>
      set.b.fragment(PROJECT, 'body')!.insert(0, [new Y.XmlElement('paragraph')]),
    );
    await review.reject();
    expect(wordsOf(set.text())).toEqual(['', 'First.', 'Second, by Bo.', 'Third.']);
    set.close();
  });
});

describe('a change that is accepted', () => {
  it.each(Object.entries(DOINGS))('is done with: %s', async (_, does) => {
    for (const unit of ['sentence', 'paragraph'] as const) await isDoneWith(does, unit);
  });

  const isDoneWith = async (does: Doing | Doing[], unit: 'sentence' | 'paragraph') => {
    const set = await setUp();
    const { a, b, review } = set;
    review.setUnit(unit);
    // Something is left all the while, or the review would begin anew from now.
    b.addChild(PROJECT, { title: 'Another element' });
    await set.bo(does);
    const now = set.text();
    const left = () => review.changes.filter((c) => !c.change);
    for (const own of [false, true]) {
      review.setOwn(own);
      await review.refresh();
      expect(left().length > 0).toBe(!own);
      for (let n = 0; n < 12 && left().length; n++) await review.accept(left()[0]);
      await a.flush();
      await review.refresh();
      expect(said(left())).toEqual([]);
    }
    expect(review.changes.map((c) => c.change?.kind)).toEqual(['added']);
    expect(set.text()).toEqual(now);
    set.close();
  };
});

describe('one of two changes', () => {
  const cases = Object.entries(PAIRS).flatMap(([name, [a, b]]) => [
    [`${name}, the first decided on`, [a, b], a, b] as const,
    [`${name}, the second decided on`, [a, b], b, a] as const,
    [`${name}, done the other way about`, [b, a], a, b] as const,
  ]);

  /** What the review says where only one was done, and how the text is then. */
  const alone = async (does: Doing) => {
    const set = await setUp();
    await set.bo(does);
    set.close();
    return { changes: said(set.review.changes), text: set.text() };
  };

  it.each(cases)('is decided on alone: %s', async (_, order, one, other) => {
    const [mine, left] = [await alone(one), await alone(other)];
    for (const reject of [true, false]) {
      const set = await setUp();
      await set.bo([...order]);
      const { review } = set;
      const both = set.text();
      expect(said(review.changes)).toHaveLength(mine.changes.length + left.changes.length);
      // Those of the one, by their words.
      for (const { words } of mine.changes) {
        const change = review.changes.find((c) => said([c])[0].words.join() === words.join())!;
        if (reject) await review.reject(change);
        else await review.accept(change);
        await review.refresh();
      }
      expect(said(review.changes)).toEqual(left.changes);
      expect(set.text()).toEqual(reject ? left.text : both);
      // And then the other, the other way.
      for (let n = 0; n < 6 && review.changes.length; n++) {
        if (reject) await review.accept(review.changes[0]);
        else await review.reject(review.changes[0]);
        await review.refresh();
      }
      expect(set.text()).toEqual(reject ? left.text : mine.text);
      set.close();
    }
  });
});

describe('what another wrote', () => {
  it('is still theirs, and still to be looked at, where one puts a note in before it oneself', async () => {
    const set = await setUp();
    const { a, review } = set;
    await set.bo(wording(0, 'third ends', 'third one ends'));
    const theirs = said(review.changes);
    expect(theirs).toEqual([
      { kind: 'changed', by: ['bo'], words: ['Then the third |+one |ends it.'] },
    ]);
    await set.bo(DOINGS['a note put in'], a);
    expect(said(review.changes)).toEqual(theirs);
    await review.reject();
    await review.refresh();
    expect(said(review.changes)).toEqual([]);
    expect(wordsOf(set.text())[0]).toBe(
      'The first paragraph stands here. A second sentence is a longer one. Then the third ends it.',
    );
    set.close();
  });
});

describe('what was put in and accepted', () => {
  const taken = async (puts: Doing | Doing[], takes: Doing) => {
    const set = await setUp();
    set.b.addChild(PROJECT, { title: 'Another element' });
    await set.bo(puts);
    const text = () => set.review.changes.filter((c) => !c.change);
    for (let n = 0; n < 12 && text().length; n++) await set.review.accept(text()[0]);
    await set.bo(takes);
    set.close();
    return said(text());
  };

  it('is shown as taken out, where it is taken out again', async () => {
    const paragraph = await taken(DOINGS['a paragraph put in'], (t) => void t.splice(1, 1));
    expect(paragraph).toEqual([
      { kind: 'removed', by: ['bo'], words: ['-Something new. It has two sentences.'] },
    ]);
    const words = (await taken(DOINGS['a row put in'], (t) => void rows(t).splice(1, 1))).at(-1);
    expect(words).toEqual({ kind: 'removed', by: ['bo'], words: ['-Book nought', '-Nobody'] });
  });

  it('is gone through by its sentences, where it is written in', async () => {
    const more = await taken(DOINGS['a paragraph put in'], (t) => {
      t[1].content![0].text += ' And then a third.';
    });
    expect(more).toEqual([{ kind: 'added', by: ['bo'], words: ['+ And then a third.'] }]);
  });
});

describe('a change that is taken back', () => {
  it.each(Object.entries(DOINGS))('leaves the text as it was: %s', async (_, does) => {
    // Sentence by sentence from the first and from the last, by paragraph, and where both are the same person,
    // who wrote on two computers.
    for (const [last, unit, other] of [
      [false, 'sentence', undefined],
      [true, 'sentence', undefined],
      [false, 'paragraph', undefined],
      [false, 'sentence', { id: 'ann', name: 'Ann' }],
    ] as const) {
      const set = await setUp(TEXT, other);
      const before = set.text();
      set.review.setUnit(unit);
      set.review.setOwn(!!other);
      await set.bo(does);
      expect(set.review.changes.length).toBeGreaterThan(0);
      expect(set.text()).not.toEqual(before);
      expect(await rejectAll(set, last)).toEqual([]);
      expect(set.text()).toEqual(before);
      // Nor is it asked about where one's own changes are gone through too.
      set.review.setOwn(true);
      await set.review.refresh();
      expect(said(set.review.changes)).toEqual([]);
      set.close();
    }
  });

  it('is a row of a table alone, and not what someone did in another row or with a column', async () => {
    const set = await setUp();
    await set.bo([
      (t) => void rows(t).splice(1, 1),
      (t) => void (rows(t)[1].content![0] = cell('Book three, by Bo')),
    ]);
    const { review } = set;
    const row = review.changes.find((c) => c.kind === 'removed')!;
    expect(said([row])[0].words).toEqual(['-Book two', '-The dream', '-Zeus']);
    await review.reject(row);
    await review.refresh();
    const table = rows(set.text().content!);
    expect(table.map((one) => one.content!.map((c) => wordsOf(c)[0]))).toEqual([
      ['Book one', 'The plague', 'Apollo'],
      ['Book two', 'The dream', 'Zeus'],
      ['Book three, by Bo', '', 'Paris'],
    ]);
    expect(said(review.changes).map((c) => c.words)).toEqual([['Book three|+, by Bo']]);
    set.close();
  });

  it('is by those who put rows in or took them out, and not asked of one about their own', async () => {
    const set = await setUp();
    const { review, a, b } = set;
    const table = (project: Project) =>
      (project.fragment(PROJECT, 'body')!.get(5) as Y.XmlElement).get(0) as Y.XmlElement;
    a.transact(() => table(a).delete(2, 1));
    await set.flush();
    await review.refresh();
    expect(said(review.changes)).toEqual([]);
    b.transact(() => table(b).delete(1, 1));
    await set.flush();
    await review.refresh();
    expect(review.changes.find((c) => c.object)!.by).toEqual(['bo', 'ann']);
    set.close();
  });

  it('is a column with the table alone, where only a cell of it had words', async () => {
    const set = await setUp();
    await set.bo(DOINGS['a column taken out']);
    const { review } = set;
    for (const change of review.changes) expect(review.canReject(change)).toBe(!!change.object);
    await set.bo([(t) => void rows(t).push(row('Book four', 'The oath'))]);
    // Of a row that was accepted nothing goes.
    await review.accept(review.changes.find((c) => c.kind === 'added')!);
    await review.refresh();
    await review.reject(review.changes.find((c) => c.object)!);
    await review.refresh();
    expect(said(review.changes)).toEqual([]);
    const table = rows(set.text().content!);
    expect(table.map((one) => one.content!.map((c) => wordsOf(c)[0]).join('|'))).toEqual([
      'Book one|The plague|Apollo',
      'Book two|The dream|Zeus',
      'Book three||Paris',
      'Book four|The oath',
    ]);
    set.close();
  });

  it('is as it was made again where the taking back is undone', async () => {
    const set = await setUp();
    await set.bo(DOINGS['a paragraph with a note taken out']);
    const taken = set.text();
    await set.review.reject();
    set.a.undo();
    expect(set.text()).toEqual(taken);
    set.close();
  });

  it('is asked about again where the other does the same once more', async () => {
    const set = await setUp();
    const { b, part, review } = set;
    b.setExcluded(part, true);
    await set.flush();
    await review.refresh();
    const kinds = () => review.changes.map((c) => c.change?.kind);
    expect(kinds()).toContain('excluded');
    // Something is left, so that the review does not begin anew.
    await set.bo(DOINGS['a word put in']);
    await review.reject(review.changes.find((c) => c.change?.kind === 'excluded')!);
    await review.refresh();
    expect(kinds()).not.toContain('excluded');
    b.setExcluded(part, true);
    await set.flush();
    await review.refresh();
    expect(kinds()).toContain('excluded');
    // Of one that is only in boxes it is so too.
    b.setOnlyInBoxes(part, true);
    await set.flush();
    await review.refresh();
    expect(kinds()).toContain('onlyInBoxes');
    await review.reject(review.changes.find((c) => c.change?.kind === 'onlyInBoxes')!);
    await review.refresh();
    expect(kinds()).not.toContain('onlyInBoxes');
    set.close();
  });

  it('is the name of an element too, which is one line', async () => {
    const set = await setUp();
    set.b.setTitle(PROJECT, 'The wrath of Achilles');
    await set.flush();
    await set.review.refresh();
    expect(await rejectAll(set)).toEqual([]);
    expect(set.a.fragment(PROJECT, 'title')!.toArray()).toHaveLength(1);
    expect(set.a.name).toBe('Wrath');
    set.close();
  });
});

describe('a change of a numbering', () => {
  const V: Numbering = { id: 'V', name: 'Verse', numbers: 'places' };
  const L: Numbering = { id: 'L', numbers: 'lines', every: 5 };
  const NUMBERED: Json[] = [
    para([place('V', { number: '16' }), 'In the ', place('V'), 'beginning was the word.']),
    para(
      [
        lineMark({ L: { number: '312' }, V: { shown: false } }, { indent: 2 }),
        'Sing, goddess',
        { type: 'hard_break' },
        lineMark({ L: { counted: false } }),
        'the wrath',
      ],
      { kind: 'line', numberings: { L: { from: true, after: false } } },
    ),
  ];
  const numbered = async () => {
    const set = await setUp(NUMBERED);
    set.a.addNumberings(PROJECT, [V, L]);
    set.a.turnNumbering(set.part, 'L', false);
    await set.flush();
    const { review } = set;
    review.choose({ kind: 'session', moment: await review.history!.now(), by: ['bo'] });
    await review.refresh();
    /** All that is said of numberings, in the elements and in the text. */
    const all = () => ({
      own: set.a.node(PROJECT)!.numberings,
      off: set.a.node(set.part)!.numberingsOff,
      text: set.text(),
    });
    const bo = async (does: (b: Project) => void) => {
      does(set.b);
      await set.flush();
      await review.refresh();
      return review.changes.map(({ change, by, stretches }) => {
        const { kind, numbering } = change ?? {};
        return [kind, numbering?.id, by.join(), stretches.length].join(' ');
      });
    };
    return { ...set, all, bo };
  };

  it('is one of each numbering that was changed, turned on or off, or put in another order', async () => {
    const { a, b, all, bo, part, review, close } = await numbered();
    const before = all();
    expect(
      await bo(() => b.changeNumbering(PROJECT, 'L', { every: 1, position: 'right' })),
    ).toEqual(['numbering L bo 0']);
    await review.reject();
    expect(all()).toEqual(before);
    expect(await bo(() => b.orderNumberings(PROJECT, ['L', 'V']))).toEqual(['numberings  bo 0']);
    await review.reject();
    expect(all()).toEqual(before);
    const turned = () => {
      b.turnNumbering(part, 'L', true);
      b.turnNumbering(part, 'V', false);
      // Started at the first and not at the second, after which it is stopped as it was.
      b.turnNumberingAt(PROJECT, 'L', [
        { steps: [{ block: 0 }], from: true },
        { steps: [{ block: 1 }], from: null },
      ]);
    };
    expect(await bo(turned)).toEqual([
      'numbering-turned L bo 0',
      'numbering-on L bo 0',
      'numbering-off V bo 0',
    ]);
    for (let n = 0; n < 3; n++) {
      await review.reject(review.changes[0]);
      await review.refresh();
    }
    expect(review.changes).toEqual([]);
    expect(all()).toEqual(before);
    // One that was accepted is asked about again where it is changed once more.
    await bo(() => b.changeNumbering(PROJECT, 'L', { every: 1 }));
    await review.accept();
    await review.refresh();
    expect(review.changes).toEqual([]);
    expect(await bo(() => b.changeNumbering(PROJECT, 'L', { every: 2 }))).toEqual([
      'numbering L bo 0',
    ]);
    expect(a.node(PROJECT)!.numberings[1].every).toBe(2);
    close();
  });

  it('is by the one who changed it, though another changed the next to it since', async () => {
    const { a, b, bo, review, close } = await numbered();
    review.setOwn(true);
    await bo(() => b.changeNumbering(PROJECT, 'V', { every: 2 }));
    expect(await bo(() => a.changeNumbering(PROJECT, 'L', { every: 2 }))).toEqual([
      'numbering V bo 0',
      'numbering L ann 0',
    ]);
    // One that is gone is taken away by who did that, though the other changed it at the same moment.
    const both = () => {
      b.removeNumbering(PROJECT, 'L');
      a.changeNumbering(PROJECT, 'L', { every: 3 });
    };
    expect(await bo(both)).toContain('numbering L bo 2');
    close();
  });

  it('is one with its numbers in the text, where it is added or taken away', async () => {
    const { a, b, all, bo, review, close } = await numbered();
    const before = all();
    for (const [id, stretches] of [
      ['V', 3],
      ['L', 2],
    ] as const) {
      expect(await bo(() => b.removeNumbering(PROJECT, id))).toEqual([
        `numbering ${id} bo ${stretches}`,
      ]);
      await review.reject();
      await review.refresh();
      expect(review.changes).toEqual([]);
      expect(all()).toEqual(before);
    }
    await bo(() => b.removeNumbering(PROJECT, 'V'));
    await review.accept();
    await review.refresh();
    expect(review.changes).toEqual([]);

    const now = all();
    const add = () => {
      b.addNumberings(PROJECT, [{ ...V, id: 'P' }]);
      for (const at of [15, 0]) b.putPlace({ element: PROJECT, steps: [{ block: 0 }], at }, 'P');
    };
    expect((await bo(add))[0]).toMatch(/^numbering P bo [12]$/);
    expect(review.changes).toHaveLength(1);
    await review.reject();
    await review.refresh();
    expect(review.changes).toEqual([]);
    expect(a.node(PROJECT)!.numberings).toEqual(now.own);
    expect(JSON.stringify(all().text)).not.toContain('"P"');
    close();
  });
});

describe('an earlier version of a sentence', () => {
  it('is told of where its words were formatted, or a citation in it changed', async () => {
    const set = await setUp();
    const { review } = set;
    await set.bo([DOINGS['a word made bold'] as Doing, wording(0, 'paragraph', 'long paragraph')]);
    await review.loadVersions(review.changes[0]);
    const bold = (n: number) => review.versions!.list![n].pieces.some((p) => p.marks.strong);
    expect([0, 1, 2].map(bold)).toEqual([false, true, true]);
    await review.reject();
    const cite =
      (locator: string): Doing =>
      (t) =>
        void (t[1].content![1] = citation(locator));
    await set.bo([cite('75'), cite('77')]);
    await review.loadVersions(review.changes[0]);
    const pages = review.versions!.list!.map((v) => v.pieces[0].object!.attrs.items);
    expect(pages).toEqual(['73', '75', '77'].map((page) => citation(page).attrs!.items));
    set.close();
  });

  it('is used for that sentence alone, and what was done to another is still to be looked at', async () => {
    const set = await setUp();
    const { review } = set;
    await set.bo([
      wording(0, 'first', 'very first'),
      wording(0, 'third ends', 'third one ends'),
      wording(0, 'one ends it', 'one ends it all'),
    ]);
    const third = review.changes[1];
    await review.loadVersions(third);
    const versions = review.versions!.list!;
    expect(versions).toHaveLength(3);
    await review.useVersion(third, versions[1]);
    await review.refresh();
    expect(wordsOf(set.text())[0]).toBe(
      'The very first paragraph stands here. A second sentence is a longer one. Then the third one ends it.',
    );
    expect(said(review.changes)).toEqual([
      { kind: 'changed', by: ['bo'], words: ['The |+very |first paragraph stands here.'] },
    ]);
    set.close();
  });
});
