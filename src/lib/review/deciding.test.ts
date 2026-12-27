/**
 * Deciding on changes, with the real history. Each kind of change that is made in an editor, by
 * another person, is rejected, and the text is then what it was, all of it and nothing more; and
 * is accepted, and is then done with.
 */

import { updateYFragment, yXmlFragmentToProseMirrorRootNode } from 'y-prosemirror';
import type { Node } from 'prosemirror-model';
import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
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
const math = (tex: string): Json => ({ type: 'math', attrs: { tex } });
const cell = (text: string): Json => ({
  type: 'table_cell',
  content: [{ type: 'paragraph', ...(text ? { content: [words(text)] } : {}) }],
});
const row = (...texts: string[]): Json => ({ type: 'table_row', content: texts.map(cell) });

/** A text with something of every kind in it. */
const TEXT: Json[] = [
  para([
    'The first paragraph stands here. The second sentence is a longer one. The third ends it.',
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
async function setUp(content: Json[] = TEXT) {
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
  b.setMe({ id: 'bo', name: 'Bo' });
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
  const like = (blocks: Json[]) =>
    bodySchema.nodeFromJSON({ type: 'doc', content: blocks }).toJSON() as Json;
  /** Bo does something with the text, in an editor of his. */
  const bo = async (does: (blocks: Json[]) => void) => {
    const blocks = structuredClone(text().content ?? []);
    does(blocks);
    write(b, blocks);
    await flush();
    await review.refresh();
  };
  const close = () => {
    review.close();
    history.stop();
  };
  return { a, b, review, history, text, like, bo, flush, close };
}

type Both = Awaited<ReturnType<typeof setUp>>;

/** What Bo does, by what it is called. */
type Doing = (blocks: Json[]) => void;

const rows = (blocks: Json[]) => blocks[5].content![0].content!;

const DOINGS: Record<string, Doing> = {
  'a word put in': (t) => {
    t[0].content![0].text = t[0].content![0].text!.replace('second', 'second and better');
  },
  'a sentence put in, that begins as the next': (t) => {
    t[0].content![0].text = t[0].content![0].text!.replace(
      'The second',
      'The new one is here. The second',
    );
  },
  'a sentence taken out': (t) => {
    t[0].content![0].text = t[0].content![0].text!.replace(
      'The second sentence is a longer one. ',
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
      words('. The second sentence is a longer one. The third ends it.'),
    ];
  },
  'italics taken away': (t) => {
    t[2].content = [words('Sing, goddess, the wrath of Achilles.')];
  },
  'a note put in': (t) => {
    t[0].content = [
      words('The first paragraph stands here.'),
      note('Cf. Nagy.'),
      words(' The second sentence is a longer one. The third ends it.'),
    ];
  },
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
  'a new line put in': (t) => {
    t[7].content = [
      words('The last paragraph says a little. '),
      { type: 'hard_break' },
      words('It closes the text.'),
    ];
  },
  'a paragraph put in': (t) => void t.splice(1, 0, para(['Something new. It has two sentences.'])),
  'a paragraph with a note put in': (t) =>
    void t.splice(1, 0, para(['Something new', note('Said by Bo.'), ' stands here.'])),
  'a paragraph with a note taken out': (t) => void t.splice(1, 1),
  'a quotation taken out': (t) => void t.splice(2, 1),
  'a caption taken out': (t) => void t.splice(4, 1),
  'two paragraphs taken out': (t) => void t.splice(1, 2),
  'the last paragraph taken out': (t) => void t.pop(),
  'a paragraph moved': (t) => void t.push(...t.splice(2, 1)),
  'a paragraph divided': (t) =>
    void t.splice(
      0,
      1,
      para(['The first paragraph stands here.']),
      para(['The second sentence is a longer one. The third ends it.']),
    ),
  'two paragraphs joined': (t) => {
    t[0].content!.push(...t[1].content!);
    t.splice(1, 1);
  },
  'an image put in': (t) =>
    void t.splice(1, 0, { type: 'figure', attrs: { id: 'f2', file: 'b'.repeat(64) } }),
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
  'a column put in': (t) =>
    rows(t).forEach((one, n) => void one.content!.splice(1, 0, cell(n ? '' : 'New'))),
  'a column taken out': (t) => rows(t).forEach((one) => void one.content!.splice(1, 1)),
};

/** What is not right yet: accepted, and rejected. */
const NOT_ACCEPTED = [
  'a note put in',
  'a new line put in',
  'a citation changed',
  'a formula changed',
];
const NOT_REJECTED = [
  'a note put in',
  'a note put in at the end',
  'a citation changed',
  'a formula changed',
  'a paragraph',
  'a quotation',
  'a caption',
  'two paragraphs',
  'the last paragraph',
  'a row',
  'a column',
];
const without = (names: string[]) =>
  Object.entries(DOINGS).filter(([name]) => !names.some((one) => name.startsWith(one)));

const said = (changes: Change[]) =>
  changes.map((c) => ({
    kind: c.object ? `${c.object.kind} ${c.object.status}` : c.kind,
    by: c.by,
    words: c.stretches.map((s) =>
      s.pieces.map((p) => `${{ same: '', added: '+', removed: '-' }[p.status]}${p.text}`).join('|'),
    ),
  }));

/** Rejects all that is left, one after another; says what could not be. */
async function rejectAll({ review }: Both) {
  for (let n = 0; n < 12 && review.changes.length; n++) {
    const change = review.changes.find((c) => review.canReject(c));
    if (!change) break;
    await review.reject(change);
    await review.refresh();
  }
  return said(review.changes);
}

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
  it.each(without(NOT_ACCEPTED))('is done with: %s', async (_, does) => {
    const set = await setUp();
    const { a, b, review } = set;
    // Something is left all the while, or the review would begin anew from now.
    b.addChild(PROJECT, { title: 'Another element' });
    await set.bo(does);
    const now = set.text();
    const left = () => review.changes.filter((c) => !c.change);
    for (const own of [false, true]) {
      review.setOwn(own);
      await review.refresh();
      expect(left().length > 0).toBe(!own);
      while (left().length) await review.accept(left()[0]);
      await a.flush();
      await review.refresh();
      expect(said(left())).toEqual([]);
    }
    expect(review.changes.map((c) => c.change?.kind)).toEqual(['added']);
    expect(set.text()).toEqual(now);
    set.close();
  });
});

describe('what was put in and accepted', () => {
  const taken = async (puts: Doing, takes: Doing) => {
    const set = await setUp();
    set.b.addChild(PROJECT, { title: 'Another element' });
    await set.bo(puts);
    const text = () => set.review.changes.filter((c) => !c.change);
    while (text().length) await set.review.accept(text()[0]);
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
  it.each(without(NOT_REJECTED))('leaves the text as it was: %s', async (_, does) => {
    const set = await setUp();
    const before = set.text();
    await set.bo(does);
    expect(set.review.changes.length).toBeGreaterThan(0);
    expect(set.text()).not.toEqual(before);
    expect(await rejectAll(set)).toEqual([]);
    expect(set.text()).toEqual(before);
    // Nor is it asked about where one's own changes are gone through too.
    set.review.setOwn(true);
    await set.review.refresh();
    expect(said(set.review.changes)).toEqual([]);
    set.close();
  });
});
