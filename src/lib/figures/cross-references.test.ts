/**
 * What a cross-reference says in the text, held to what it says on the pages: one document with something of every kind
 * that can be referred to, and some that cannot, each referred to in every form. `written.json` in
 * `tests/cross-references/` is what the window hands over of it, for its numbers and for its pages, and `told.json` is
 * what the core tells of the numbers, and what the pages print of each cross-reference. The core's test
 * (`crates/core/src/export/form/window.rs`) reads the first and makes the second. Where the document here is changed, run this
 * with `CROSS_REFERENCES_WRITE=1`, then the core's with the same, and look at what they wrote.
 */

import { expect, it, vi } from 'vitest';
import type { DesignNumbers, NumbersAsked } from '$lib/api/design';
import type { Block, Inline, RefForm } from '$lib/api/text';
import { newForBox } from '$lib/document/boxes';
import { writeBody } from '$lib/project/model/blocks';
import { buildDocument } from '$lib/project/model/document';
import { Project } from '$lib/project/model/project.svelte';
import { paragraph } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';

/** What the core tells of the document, and what each cross-reference in its last element says on the pages. */
interface Told {
  numbers: DesignNumbers;
  said: string[];
}

const files = import.meta.glob('/tests/cross-references/*.json', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;
const read = (name: string) => JSON.parse(files[`/tests/cross-references/${name}.json`] ?? 'null');
const told: Told | null = read('told');

/** The same ids each time. */
const ids = vi.hoisted(() => ({ next: 0 }));
vi.mock('$lib/util/id', () => ({ newId: () => `id${++ids.next}` }));
const asked: NumbersAsked[] = [];
vi.mock('$lib/api/design', () => ({
  designNumbers: async (said: NumbersAsked) => {
    asked.push(said);
    return (
      told?.numbers ?? {
        ...{ elements: {}, things: {}, fields: {}, is: {} },
        notes: { at: 'foot', anew: [] },
        made: {},
      }
    );
  },
}));

const { numbering, pointerText } = await import('./numbering.svelte');

const text = (words: string, marks: Record<string, true | { id: string }> = {}): Inline => ({
  kind: 'text',
  text: words,
  marks,
});
const place = (id: string): Inline => text('here', { target: { id } });
const count = (id: string): Inline => ({ kind: 'field', says: 'count', ...(id ? { id } : {}) });
const line = (kind: string, ...content: Inline[]): Block => paragraph(content, kind);
const image = (id: string): Block => ({
  kind: 'figure',
  id,
  file: 'a'.repeat(64),
  extension: 'png',
  name: '',
  alt: '',
  width: 50,
});
const table = (id: string, ...cell: Block[]): Block => {
  const content = cell.length ? cell : [line('text', text('A cell.'))];
  return {
    kind: 'table',
    id,
    rows: [[{ content, colspan: 1, rowspan: 1, header: false }]],
    width: 0,
  };
};
const equation = (id: string): Block => ({ kind: 'equation', id, tex: 'a = b' });
const caption = (...content: Inline[]) => line('caption', ...content);

/** The document, and what its cross-references refer to: each by a word for it, with its id. */
function written() {
  const p = new Project(null);
  p.begin('Wrath');
  const top = p.addChild(PROJECT, { title: 'The sea' })!;
  // What an image without a number is called is in the language of the document, which is typeset by itself.
  p.setDocument(top, { language: 'nb', template: 'own' });
  const say = (id: string, ...blocks: Block[]) =>
    p.transact(() => writeBody(p.fragment(id, 'body')!, blocks));
  const own = p.createPassageKind({ name: 'To do', family: 'paragraph', basedOn: 'draft' })!;
  p.sayDesign(top, {
    levels: ['chapter', 'section', 'point'],
    others: ['preface', 'interlude', 'appendix'],
    'parts/chapter/numbered': 'named',
    'parts/section/numbered': 'always',
    'parts/section/again': 'chapter',
    'parts/point/numbered': 'always',
    'parts/interlude/numbered': 'always',
    'parts/appendix/numbered': 'always',
    'styles/heading-chapter/sign': 'Chapter 1.',
    'styles/heading-section/sign': '1.1',
    'styles/heading-point/sign': '',
    'styles/heading-interlude/sign': 'Interlude',
    'styles/heading-appendix/sign': 'Appendix A',
  });
  const add = (under: string, title: string, ...blocks: Block[]) => {
    const id = p.addChild(under, { title })!;
    say(id, ...blocks);
    return id;
  };

  const cover = add(
    top,
    'The cover',
    image('image-of-the-cover'),
    caption(text('Figure '), count('')),
  );
  p.setAs([cover], 'cover');
  const preface = add(top, 'Before all', line('text', place('in-the-preface')));
  p.setAs([preface], 'preface');
  const waves = add(
    top,
    'Waves',
    image('image'),
    caption(
      text('Figure '),
      count(''),
      text('. A wave, '),
      place('in-a-caption'),
      text(', scene '),
      count('second'),
    ),
    image('image-without-caption'),
    line('text', text('Between.')),
    image('image-without-number'),
    caption(text('A bare one.')),
    line('table-caption', text('Table '), count('count-of-table'), text('. Heights')),
    table(
      'table',
      image('image-in-a-cell'),
      caption(text('Figure '), count('')),
      line('text', place('in-a-cell')),
    ),
    line('text', text('Between.')),
    table('table-without-caption'),
    equation('equation'),
    caption(text('('), count(''), text(')')),
    equation('equation-without-number'),
    line('text', text('Law '), count('law'), text('. It rises.')),
    line('text', text('And '), {
      ...(count('count-in-words') as object),
      before: 'No. ',
      after: ';',
    } as Inline),
    line('text', text('A note.'), {
      kind: 'footnote',
      content: [text('Law '), count('law-in-a-note'), text(', '), place('in-a-note')],
    }),
    line('draft', text('Law '), count('law-in-a-draft-note'), text(', '), place('in-a-draft-note')),
    line(
      own,
      text('Law '),
      count('law-in-a-kind-of-draft-note'),
      text(', '),
      place('in-a-kind-of-draft-note'),
    ),
    line('text', text('Law '), count('law-after-the-draft-notes')),
  );
  const tides = add(waves, 'Tides');
  const high = add(tides, 'High water');
  const row: Block[] = [
    image('image-in-a-row'),
    caption(text('Figure '), count('')),
    image('other-in-a-row'),
    caption(text('Figure '), count('')),
  ];
  const nameless = add(top, '', { kind: 'row', items: row });
  const interlude = add(top, 'A pause');
  p.setAs([interlude], 'interlude');
  // An image that a tool made an element of.
  const vase = p.addPicture(
    { hash: 'b'.repeat(64), extension: 'jpg', name: 'vase.jpg' },
    { under: waves },
    { name: 'vase.jpg' },
  );
  const [made] = p.node(vase)!.set;
  say(vase, ...p.blocksOf(vase), caption(text('Figure '), count(''), text('. A vase')));
  const winds = add(
    top,
    'Winds, by name',
    equation('equation-in-the-appendix'),
    caption(text('('), count(''), text(')')),
  );
  p.setAs([winds], 'appendix');
  const north = add(winds, 'In the north');
  const works = add(top, 'Works');
  p.setAs([works], 'bibliography');
  const left = add(top, 'Left out', image('image-left-out'), caption(text('Figure '), count('')));
  p.setExcluded(left, true);
  const inside = add(left, 'Under what is left out');
  // What stands in the place of an element: of one that is in the document too, and of one that is not.
  const again = add(top, 'Tides again');
  p.setInclude(again, tides);
  const elsewhere = add(
    PROJECT,
    'Elsewhere',
    image('image-of-a-clone'),
    caption(text('Figure '), count('')),
  );
  const deeper = add(elsewhere, 'Deeper');
  const clone = add(top, 'A clone');
  p.setInclude(clone, elsewhere);

  // What boxes on a page after all of the text show: an element of the text, whose name is printed over it, and one with
  // another under it that is not; one that stands in *Boxes*; and a header, which is on many pages.
  const boxed = add(
    top,
    'In a box',
    image('image-in-a-box'),
    caption(text('Map '), count('')),
    line('text', text('Rule '), count('rule'), text(', '), place('in-a-box')),
  );
  const plain = add(top, 'In a box without its name', line('text', text('Words.')));
  const within = add(plain, 'Under what is in a box');
  const inBoxes = (name: string, ...blocks: Block[]) => {
    const id = newForBox(p, top, { name });
    say(id, ...blocks);
    return id;
  };
  const beside = inBoxes(
    'Beside the text',
    image('image-in-boxes'),
    caption(text('Plan '), count('')),
  );
  const unshown = inBoxes('In no box', image('image-in-no-box'), caption(text('Plan '), count('')));
  const header = inBoxes('A header', line('text', place('in-a-header')));
  const shows = (element: string, more = {}) => ({ carries: { element }, ...more });
  p.sayDesign(top, {
    'pages/text/boxes/header': shows(header, { same: true, top: -30 }),
    'pages/after': {
      boxes: {
        text: null,
        one: shows(boxed, { heading: true, height: 200 }),
        two: shows(plain, { top: 220, height: 100 }),
        three: shows(beside, { top: 340, height: 200 }),
      },
    },
    'uses/all': {
      page: { design: 'text', repeats: 'one' },
      then: [{ design: 'after', repeats: 'not' }],
    },
  });

  const elements = {
    cover,
    preface,
    waves,
    tides,
    high,
    nameless,
    interlude,
    vase,
    winds,
    north,
    works,
    left,
    inside,
    again,
    elsewhere,
    deeper,
    clone,
    boxed,
    'boxed without its name': plain,
    'under what is boxed': within,
    beside,
    unshown,
    header,
  };
  const things = [
    ...[
      'image',
      'image-without-caption',
      'image-without-number',
      'image-in-a-cell',
      'image-in-a-row',
    ],
    ...[
      'other-in-a-row',
      made.id,
      'image-left-out',
      'table',
      'table-without-caption',
      'count-of-table',
    ],
    ...[
      'equation',
      'equation-without-number',
      'equation-in-the-appendix',
      'second',
      'law',
      'count-in-words',
    ],
    ...[
      'law-in-a-note',
      'law-in-a-draft-note',
      'law-in-a-kind-of-draft-note',
      'law-after-the-draft-notes',
    ],
    ...[
      'in-the-preface',
      'in-a-caption',
      'in-a-cell',
      'in-a-note',
      'in-a-draft-note',
      'in-a-kind-of-draft-note',
    ],
    ...['image-in-a-box', 'rule', 'in-a-box', 'image-in-boxes', 'image-in-no-box', 'in-a-header'],
    'gone',
    'image-of-the-cover',
  ];
  const forms: RefForm[] = ['full', 'number', 'name', 'page'];
  const all = [...Object.entries(elements), ...things.map((id) => [id, id] as const)].flatMap(
    ([name, target]) => forms.map((form) => ({ name, target, form })),
  );
  const last = add(
    top,
    'What refers to them',
    ...all.map(({ target, form }) => line('text', { kind: 'crossref', target, form })),
  );
  return { p, top, all, last };
}

it('a cross-reference says the same in the text as on the pages, whatever it refers to', async () => {
  const { p, top, all, last } = written();
  numbering.of(p, top);
  await vi.waitFor(() => expect(asked).toHaveLength(1));
  const { document: _, ...design } = asked[0];
  const now = { asked: asked[0], pages: { document: buildDocument(p, top), ...design }, last };
  if (import.meta.env.CROSS_REFERENCES_WRITE) {
    // Node's own module, by a name the type check does not follow: the page's sources know no Node.
    const fs = await import(/* @vite-ignore */ `node:${'fs'}`);
    fs.writeFileSync('./tests/cross-references/written.json', `${JSON.stringify(now, null, 1)}\n`);
    return;
  }
  expect(JSON.parse(JSON.stringify(now))).toEqual(read('written'));

  await new Promise((done) => setTimeout(done, 0));
  const { byId } = numbering.of(p, top);
  const said = all.map(({ name, target, form }) => {
    const pointed = byId.get(target);
    const words = pointerText(pointed, form);
    // The number of a page is not known in the text, which says whose it is.
    const isPage = !!words && (form === 'page' || pointed?.kind === 'words');
    return `${name}, ${form}: ${isPage ? 'a page' : words.replaceAll('\u00a0', ' ') || '?'}`;
  });
  const printed = all.map(({ name, form }, n) => `${name}, ${form}: ${told!.said[n]}`);
  expect(said).toEqual(printed);
});
