import { EditorState } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { describe, expect, it } from 'vitest';
import { ySyncPlugin } from 'y-prosemirror';
import * as Y from 'yjs';
import type { Template } from '$lib/api/templates';
import type { Block, Inline, ParagraphBlock } from '$lib/api/text';
import { term } from '$lib/i18n';
import { writeBody } from '../blocks';
import { captionedOf, captionsOf } from '../captions';
import { buildDocument } from '../document';
import { kindsAt, ordinaryKindAt } from '../document-kinds';
import { captionSide } from '../families';
import { EarlierForm, FORM, formOf, holdsOldShape } from '../form';
import { LABELS_AS, migrate } from '../migrate';
import { linesOf } from '../lines';
import {
  countText,
  NOTHING_COUNTED,
  paragraphsOf,
  unitsOf,
  type CountedTo,
  type NumberAt,
} from '../numberings';
import { holding, keyOf, numberingsReaching } from '../numberings-reach';
import { Project } from '../project.svelte';
import { bodySchema, MARKER } from '../schema';
import { blocksText, inlineText, paragraph, readBody } from '../text';
import { PROJECT } from '../types';
import { bringForward, bringInto, isEarlier, NotAllThere, stillHolds } from './earlier';
import { CAPTIONS, FIRST, LABELS, LINES, NOTHING, NUMBERED, REST } from './fixtures';
import { countedBefore } from './lines';
import { wordsOf } from './words';

const ALL = { CAPTIONS, FIRST, LABELS, LINES, NOTHING, NUMBERED, REST };

function docOf({ state }: { state: string }): Y.Doc {
  const doc = new Y.Doc();
  Y.applyUpdate(
    doc,
    Uint8Array.from(atob(state), (c) => c.charCodeAt(0)),
  );
  return doc;
}

/** All that brings a document into the shape of this version, as the pass over the projects does it. */
const convert = (doc: Y.Doc) => bringInto(doc, () => migrate(doc, 'A project', 'en', term), term);

/** A document of an earlier version as a project of this one. */
function opened(of: { state: string }): Project {
  const doc = docOf(of);
  convert(doc);
  const project = new Project(null);
  project.load(Y.encodeStateAsUpdate(doc), []);
  return project;
}

const named = (project: Project, title: string): string =>
  project.tree().sequence.find((id) => project.node(id)!.title === title)!;
const blocksOf = (project: Project, title: string): Block[] =>
  readBody(project.fragment(named(project, title), 'body')!);

const t = (text: string, marks: Record<string, unknown> = {}): Inline =>
  ({ kind: 'text', text, marks }) as Inline;

/** The words that a comment is on, as its places say. */
function commented(project: Project, said: string): string {
  const thread = [...project.comments.values()].find((one) => one.passage?.text === said)!;
  const [from, to] = [thread.passage!.from, thread.passage!.to].map((place) =>
    Y.createAbsolutePositionFromRelativePosition(Y.decodeRelativePosition(place), project.doc)!,
  );
  expect(from.type).toBe(to.type);
  const words = (from.type as Y.XmlText).toDelta() as { insert: string }[];
  return words
    .map((run) => run.insert)
    .join('')
    .slice(from.index, to.index);
}

describe('a document of an earlier version', () => {
  it.each(Object.keys(ALL) as (keyof typeof ALL)[])(
    'opens after it was brought forward, with every word of it: %s',
    (name) => {
      const old = docOf(ALL[name]);
      if (name !== 'NOTHING') {
        expect(holdsOldShape(old)).toBe(true);
        expect(() => new Project(null).load(Y.encodeStateAsUpdate(old), [])).toThrow(EarlierForm);
      }
      const project = opened(ALL[name]);
      expect(project.tree().sequence.length).toBe(
        // The project of v0.1.0 had two maps, and gets a top over them.
        old.getMap('nodes').size + (name === 'FIRST' ? 1 : 0),
      );
      // What was brought forward is brought forward no more, and nothing of it is written.
      const state = Y.encodeStateAsUpdate(project.doc);
      expect(isEarlier(project.doc)).toBe(false);
      expect(bringForward(project.doc, term)).toBe(false);
      expect(Y.encodeStateAsUpdate(project.doc)).toEqual(state);
    },
  );

  it.each(Object.keys(ALL) as (keyof typeof ALL)[])(
    'is left as it is when that is done again before anything else is: %s',
    (name) => {
      const doc = docOf(ALL[name]);
      expect(bringForward(doc, term)).toBe(true);
      const state = Y.encodeStateAsUpdate(doc);
      expect(isEarlier(doc)).toBe(false);
      expect(bringForward(doc, term)).toBe(false);
      expect(Y.encodeStateAsUpdate(doc)).toEqual(state);
    },
  );

  it.each(Object.keys(ALL) as (keyof typeof ALL)[])(
    'loses nothing where its texts are shown by an editor: %s',
    (name) => {
      const project = opened(ALL[name]);
      const before = wordsOf(project.doc);
      const views = project.tree().sequence.map((id) => {
        const place = document.body.appendChild(document.createElement('div'));
        const plugins = [ySyncPlugin(project.fragment(id, 'body')!)];
        return new EditorView(place, {
          state: EditorState.create({ schema: bodySchema, plugins }),
        });
      });
      expect(wordsOf(project.doc)).toEqual(before);
      for (const view of views) view.destroy();
      document.body.innerHTML = '';
    },
  );

  it('is handed to the pages with what it became', () => {
    const project = opened(LINES);
    const handed = buildDocument(project, named(project, 'Given'));
    const [verse] = handed.sections.flatMap((section) => section.blocks) as ParagraphBlock[];
    const place = verse.content[0] as { numbering: string };
    // Of the numberings of the project those that hold there, with what the paragraph names among them.
    expect(handed.numberings!.find((of) => of.id === place.numbering)).toMatchObject({
      numbers: 'places',
      position: 'left',
    });
    const captions = opened(CAPTIONS);
    const blocks = buildDocument(captions, named(captions, 'Things')).sections.flatMap(
      (section) => section.blocks,
    );
    expect(blocks.slice(0, 6).map((b) => (b.kind === 'paragraph' ? b.name : b.kind))).toEqual([
      ...['text', 'figure', 'caption', 'figure', 'figure', 'caption'],
    ]);
  });

  it('says no form where nothing of it is of an earlier version', () => {
    const doc = docOf(NOTHING);
    bringForward(doc, term);
    expect(formOf(doc)).toBe(1);
    const other = docOf(CAPTIONS);
    const changes: number[] = [];
    other.on('update', () => changes.push(formOf(other)));
    bringForward(other, term);
    // In a change of its own, before anything else.
    expect(changes).toEqual([FORM, FORM]);
  });

  it.each(Object.keys(ALL) as (keyof typeof ALL)[])(
    'has every word once where two computers brought it forward before they met: %s',
    (name) => {
      const [one, other] = [docOf(ALL[name]), docOf(ALL[name])];
      const vector = Y.encodeStateVector(one);
      for (const doc of [one, other]) bringForward(doc, term);
      // The very same change.
      expect(Y.encodeStateAsUpdate(one, vector)).toEqual(Y.encodeStateAsUpdate(other, vector));
      for (const doc of [one, other]) doc.transact(() => migrate(doc, 'A project', 'en', term));
      const words = wordsOf(one);
      const numbers = [one.clientID, other.clientID];
      Y.applyUpdate(one, Y.encodeStateAsUpdate(other));
      Y.applyUpdate(other, Y.encodeStateAsUpdate(one));
      expect(wordsOf(one)).toEqual(words);
      for (const [id, its] of words) expect(wordsOf(other).get(id)).toEqual(its);
      expect(isEarlier(one)).toBe(false);
      // And each still writes under its own number.
      expect([one.clientID, other.clientID]).toEqual(numbers);
    },
  );

  it('has every word once also where each was written on before it was brought forward', () => {
    const [one, other] = [docOf(CAPTIONS), docOf(CAPTIONS)];
    const write = (doc: Y.Doc, words: string) => {
      const nodes = doc.getMap<Y.Map<unknown>>('nodes');
      const body = [...nodes].find(([id]) => id !== PROJECT)![1].get('body') as Y.XmlFragment;
      const last = body.get(body.length - 1) as Y.XmlElement;
      (last.get(0) as Y.XmlText).insert(0, words);
    };
    write(one, 'One ');
    write(other, 'Other ');
    for (const doc of [one, other]) convert(doc);
    Y.applyUpdate(one, Y.encodeStateAsUpdate(other));
    Y.applyUpdate(other, Y.encodeStateAsUpdate(one));
    const [a, b] = [one, other].map((doc) => [...wordsOf(doc).values()].flatMap((w) => w.body));
    expect(a).toEqual(b);
    expect(a.filter((line) => line.includes('The shield'))).toHaveLength(1);
    expect(a.at(-1)).toMatch(/^(One Other|Other One) After it all\.$/);
  });

  it('has what was written once also where the words of documents are others on one of them', () => {
    const [one, other] = [docOf(CAPTIONS), docOf(CAPTIONS)];
    bringForward(one, term);
    bringForward(other, (language, id) => (id === 'document-figure' ? 'Fig.' : term(language, id)));
    Y.applyUpdate(one, Y.encodeStateAsUpdate(other));
    const all = [...wordsOf(one).values()].flatMap((its) => its.body);
    expect(all.filter((line) => line.startsWith('One that is numbered'))).toHaveLength(1);
    expect(all).toEqual([...wordsOf(docOf(CAPTIONS)).values()].flatMap((its) => its.body));
  });

  it('keeps the moments that were given a name, and has nothing to undo', () => {
    const old = docOf(CAPTIONS);
    const project = opened(CAPTIONS);
    expect(project.doc.getMap('moments').toJSON()).toEqual(old.getMap('moments').toJSON());
    expect([project.canUndo, project.canRedo]).toEqual([false, false]);
  });

  it('is not given out where something of it would be lost', () => {
    const doc = docOf(CAPTIONS);
    const before = wordsOf(doc);
    const id = [...before.keys()].find((one) => one !== PROJECT)!;
    bringForward(doc, term);
    doc.transact(() => migrate(doc, 'A project', 'en', term));
    stillHolds(doc, before);
    const body = doc.getMap<Y.Map<unknown>>('nodes').get(id)!.get('body') as Y.XmlFragment;
    const caption = body.get(2) as Y.XmlElement;
    (caption.get(0) as Y.XmlText).delete(0, 1);
    expect(() => stillHolds(doc, before)).toThrow(NotAllThere);
    (caption.get(0) as Y.XmlText).insert(0, 'T');
    stillHolds(doc, before);
    // And where an editor would take something out of it.
    const unknown = new Y.XmlElement('of-another-version');
    unknown.insert(0, [new Y.XmlText('Words')]);
    body.insert(0, [unknown]);
    expect(() => stillHolds(doc, wordsOf(doc))).toThrow(
      `the element ${id} would hold what cannot be shown`,
    );
  });
});

/** The things of a text, those in a row too, each with its captions. */
function* thingsIn(blocks: readonly Block[]): Generator<[Block, ParagraphBlock[]]> {
  for (const [n, block] of blocks.entries()) {
    if (captionedOf(block)) yield [block, captionsOf(blocks, n)];
    if (block.kind === 'row') yield* thingsIn(block.items);
  }
}

/** What stands at each thing of a text, with its number in the text: counted with those that have the same words before them. */
function captionsRead(blocks: readonly Block[]) {
  const counted = new Map<string, number>();
  return [...thingsIn(blocks)].map(([block, captions]) => {
    const [caption] = captions;
    let number: string | null = null;
    const at = caption?.content.findIndex((i) => i.kind === 'field') ?? -1;
    if (at >= 0) {
      const before = inlineText(caption.content.slice(0, at));
      counted.set(before, (counted.get(before) ?? 0) + 1);
      number = String(counted.get(before));
    }
    const id = 'id' in block ? block.id : '';
    return {
      kind: block.kind,
      id,
      number,
      says: caption && inlineText(caption.content, false, () => number ?? ''),
    };
  });
}

describe('the captions of an earlier version', () => {
  it('are paragraphs beside what they are of, with a number where one was printed', () => {
    const blocks = blocksOf(opened(CAPTIONS), 'Things');
    expect(captionsRead(blocks).map(({ id, says }) => [id, says])).toEqual([
      ['f1', 'The shield of Achilles, x'],
      ['f2', undefined],
      ['f3', 'Figure 1. One that is numbered\nin two lines '],
      ['f4', 'Figure 2'],
      ['f5', 'One that is not'],
      ['f6', undefined],
      // Its words had been deleted, and an empty text was left.
      ['f7', undefined],
      ['t1', 'Forms of the word'],
      ['t2', undefined],
      ['t3', 'Table 1. Numbered '],
      ['t4', 'Table 2'],
      ['t5', 'Not numbered'],
      ['t6', undefined],
      ['e1', '(1)'],
      ['e2', undefined],
      ['f8', 'Left'],
      ['t7', 'Right'],
      ['e3', '(2)'],
    ]);
    // Everything in them is there, with its marks, and what the number is said with is of its own kind.
    const [, , third] = [...thingsIn(blocks)].map(([, captions]) => captions[0]);
    const kind = { kind: { name: 'caption-number', lang: '' } };
    expect(third).toEqual(
      paragraph(
        [
          t('Figure ', kind),
          { kind: 'field', says: 'count', marks: kind },
          t('.', kind),
          t(' '),
          t('One that is numbered'),
          { kind: 'break' },
          t('in two lines '),
          { kind: 'citation', items: [{ id: 'r1', locator: '73' }], mode: 'normal' },
        ],
        'caption',
      ),
    );
    expect(captionsOf(blocks, 1)[0].content).toEqual([
      t('The shield of '),
      t('Achilles', { em: {} }),
      t(', '),
      { kind: 'math', tex: 'x' },
    ]);
  });

  it('have the numbers and the words that the document type or its look gave them', () => {
    const project = opened(NUMBERED);
    for (const [title, { things, label, tableLabel }] of Object.entries(NUMBERED.told)) {
      if (title === 'The cover') continue;
      const now = captionsRead(blocksOf(project, title));
      expect([title, now.map(({ kind, id, number }) => [kind, id, number])]).toEqual([
        title,
        things,
      ]);
      for (const { kind, number, says } of now) {
        if (number === null || kind === 'equation') continue;
        const [word, separator] = kind === 'table' ? tableLabel : label;
        const begins = `${word} ${number}`;
        expect(says === begins || says.startsWith(begins + separator)).toBe(true);
      }
    }
    // What stands on the cover alone was counted with nothing.
    expect(captionsRead(blocksOf(project, 'The cover'))[0].number).toBeNull();
    // Nothing is left of what said so.
    expect(JSON.stringify(project.doc.getMap('nodes').toJSON())).not.toMatch(
      /numbered=\\?"true|table_caption/,
    );
  });

  it('have the labels that the packages after v0.3.3 gave them, by the thing or for all', () => {
    const project = opened(LABELS);
    const says = (title: string) =>
      captionsRead(blocksOf(project, title)).map(({ says }) => says ?? '');
    const by = 'Plate 1: By hand';
    expect(says('None by the type')).toEqual([
      ...['As is said for all', '', 'Figure 1. A figure', 'No figure', 'Map 1. Of Troy', 'Map 2'],
      ...['Table 1. A table that is an image', by, 'As is said for all', 'Table 2. Numbered'],
      ...['', '(1)', ''],
    ]);
    expect(says('All of them')).toEqual([
      ...['Figure 1. As is said for all', 'Figure 2', 'Figure 3. A figure', 'No figure'],
      ...['Map 1. Of Troy', 'Map 2', 'Table 1. A table that is an image', by],
      ...['As is said for all', 'Table 2. Numbered', '(1)', '(2)', ''],
    ]);
  });

  it('keep the comments on their words, and what points to them', () => {
    const project = opened(CAPTIONS);
    for (const words of ['shield', 'the word', 'After it'])
      expect(commented(project, words)).toBe(words);
    const { facts } = { facts: project.node(named(project, 'Things'))! };
    expect(facts.set.filter((one) => one.kind === 'figure').map((one) => one.id)).toEqual([
      'f1',
      'f2',
      'f3',
      'f4',
      'f5',
      'f6',
      'f7',
      'f8',
    ]);
  });

  it('stand on a sheet of rich text as in any other text', () => {
    const project = opened(REST);
    const blocks = blocksOf(project, 'A sheet');
    expect(blocks.map((b) => (b.kind === 'paragraph' ? b.name : b.kind))).toEqual([
      ...['text', 'text', 'text', 'table-caption', 'table', 'figure', 'caption', 'text', 'text'],
    ]);
    expect(captionsRead(blocks).map(({ says }) => says)).toEqual(['Table 1. In a sheet', 'An owl']);
    expect(commented(project, 'In a sheet')).toBe('In a sheet');
    expect(commented(project, 'one')).toBe('one');
  });

  it('are not given to an image that was put in since', () => {
    // An image without a caption, in a document of a type that numbered them, opened by this version already.
    const project = new Project(null);
    project.begin('New');
    project.setDocument(PROJECT, { template: 'nature' });
    const figure = new Y.XmlElement('figure');
    figure.setAttribute('id', 'f');
    project.fragment(PROJECT, 'body')!.insert(0, [figure]);
    expect(isEarlier(project.doc)).toBe(false);
  });
});

/** What is printed beside each line of the texts, by the names of the elements, as the old program told it (`Told.lines`). */
function linesPrinted(project: Project): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  const numbers = new Map<string, number>();
  let counted: CountedTo = NOTHING_COUNTED;
  for (const id of project.tree().sequence) {
    const blocks = readBody(project.fragment(id, 'body')!);
    const reaching = holding(numberingsReaching(project, id)).map((one) => {
      const key = keyOf(one);
      if (!numbers.has(key)) numbers.set(key, numbers.size);
      return { n: numbers.get(key)!, of: one.of };
    });
    const kinds = kindsAt(project, id);
    const all = countText(unitsOf(blocks, false, reaching, kinds), reaching, counted);
    counted = all.after;
    const beside = all.numbers.filter(
      (one): one is NumberAt & { printed: string } =>
        !!one.printed && ['left', 'right'].includes(one.position),
    );
    out[project.node(id)!.title] = [...paragraphsOf(blocks)]
      .filter(({ p }) => !captionSide(p.name))
      .flatMap(({ p, steps }) => {
        let from = 0;
        return linesOf(p.content).map(({ mark, content }) => {
          const long = [...(mark ? [mark] : []), ...content].reduce(
            (sum, i) => sum + (i.kind === 'text' ? i.text.length : 1),
            0,
          );
          const its = beside.filter(
            ({ spot }) =>
              JSON.stringify(spot.steps) === JSON.stringify(steps) &&
              spot.at >= from &&
              spot.at <= from + long,
          );
          from += long + 1;
          return its.map((one) => (one.position === 'left' ? 'L' : 'R') + one.printed).join();
        });
      });
  }
  return out;
}

describe('the numbers of lines of an earlier version', () => {
  it('are printed as they were, whatever was said of them', () => {
    const now = linesPrinted(opened(LINES));
    for (const [title, { lines }] of Object.entries(LINES.told))
      expect([title, now[title]]).toEqual([title, lines]);
  });

  it('are the same as well where anything at all was said of them', () => {
    // The same throws of the dice each time.
    let seed = 7;
    const dice = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    const one = <T>(...of: T[]): T => of[dice(of.length)];
    for (let round = 0; round < 60; round++) {
      const doc = docOf(NOTHING);
      const [id, n] = [...doc.getMap<Y.Map<unknown>>('nodes')].find(([at]) => at !== PROJECT)!;
      const body = n.get('body') as Y.XmlFragment;
      const expected: string[] = [];
      const paragraphs: Y.XmlElement[] = [];
      for (let stretch = 0; stretch < 4; stretch++) {
        const every = one(1, 2, 3, 5);
        const from = one('', '', '1', '4', '40', '0098', '4-6', '1094a3', 'x');
        const only = one('', '', '', 'line');
        const side = stretch % 2 ? 'left' : 'right';
        const lines: Parameters<typeof countedBefore>[0][number][] = [];
        for (let p = 0; p < 1 + dice(3); p++) {
          const kind = one('line', 'line', 'text', 'speaker');
          const paragraph = new Y.XmlElement('paragraph');
          const said = { kind, indent: 0, numbering: 'counted', every, side, from, only };
          for (const [name, value] of Object.entries(said))
            if (value !== '') paragraph.setAttribute(name, value as string);
          const parts: (Y.XmlElement | Y.XmlText)[] = [];
          for (let l = 0; l < 1 + dice(5); l++) {
            if (l) parts.push(new Y.XmlElement('hard_break'));
            const number = one('', '', '', '', '', '3', '12', '4-6', '0099', '7b', '*', '1094a1');
            const [isOut, isHidden, isShown] = [!dice(8), !dice(8), !dice(8)];
            const words = one('words', 'words', 'words', '', ' ');
            const mark = new Y.XmlElement('linemark');
            if (number) mark.setAttribute('number', number);
            if (isOut) mark.setAttribute('counted', false as never);
            if (isHidden) mark.setAttribute('hidden', true as never);
            if (isShown) mark.setAttribute('shown', true as never);
            if (number || isOut || isHidden || isShown) parts.push(mark);
            if (words) parts.push(new Y.XmlText(words));
            const isCounted =
              kind !== 'speaker' && (!only || only === kind) && !isOut && !!words.trim();
            lines.push({ isCounted, number, isHidden, isShown: isShown && !isHidden });
          }
          paragraph.insert(0, parts);
          paragraphs.push(paragraph);
        }
        for (const { label, isPrinted } of countedBefore(lines, every, from))
          expected.push(isPrinted ? (side === 'left' ? 'L' : 'R') + label : '');
      }
      body.delete(0, body.length);
      // In a table too, where nothing is counted that is not said to be.
      const isInTable = round % 3 === 2;
      const around = isInTable ? ['table_cell', 'table_row', 'table', 'tabular'] : [];
      const standing = around.reduce<Y.XmlElement[]>((parts, name) => {
        const el = new Y.XmlElement(name);
        el.insert(0, parts);
        return [el];
      }, paragraphs);
      body.insert(0, standing);
      convert(doc);
      const project = new Project(null);
      project.load(Y.encodeStateAsUpdate(doc), []);
      expect([round, linesPrinted(project)[project.node(id)!.title]]).toEqual([round, expected]);
    }
  });

  it('are of numberings of the project that are on only where they are started', () => {
    const project = opened(LINES);
    const all = project.node(PROJECT)!.numberings;
    expect(all.filter((of) => of.numbers === 'lines')).toHaveLength(6);
    for (const of of all) expect(of.numbers === 'places' || of.chosen).toBe(true);
    const [, first, nurse, , after] = blocksOf(project, 'Verse') as ParagraphBlock[];
    const lines = Object.keys(first.numberings!)[0];
    expect(all.find((of) => of.id === lines)).toEqual({
      id: lines,
      numbers: 'lines',
      every: 5,
      position: 'left',
      chosen: true,
      // The kinds that were not counted then are not ticked now.
      kinds: { table: true, attribution: false, speaker: false, direction: false, break: false },
    });
    expect(first.content[0]).toEqual({ kind: 'linemark', numbers: { [lines]: { number: '1' } } });
    // On from the first through a speaker, who is not counted, and only what was said by hand is said.
    expect(first.numberings).toEqual({ [lines]: { from: true } });
    expect(nurse.numberings).toBeUndefined();
    expect(after.numberings).toBeUndefined();
    expect(after.content.filter((i) => i.kind === 'linemark')).toEqual([
      { kind: 'linemark', margin: 'ia. trim.', numbers: { [lines]: { counted: false } } },
    ]);
  });

  it('are started once and stopped once with speakers among them, and stopped where a kind that is counted was left out', () => {
    const doc = docOf(NOTHING);
    const [id, n] = [...doc.getMap<Y.Map<unknown>>('nodes')].find(([at]) => at !== PROJECT)!;
    const paragraph = (words: string, kind: string, from?: string) => {
      const made = new Y.XmlElement('paragraph');
      const said = { numbering: 'counted', every: 1, only: 'line', from };
      for (const [name, value] of Object.entries({ kind, indent: 0, ...(from ? said : {}) }))
        made.setAttribute(name, value as string);
      made.insert(0, [new Y.XmlText(words)]);
      return made;
    };
    const body = n.get('body') as Y.XmlFragment;
    body.delete(0, body.length);
    body.insert(0, [
      ...[paragraph('Nurse', 'speaker', '1'), paragraph('a', 'line', '1')],
      ...[paragraph('Medea', 'speaker', '1'), paragraph('She weeps.', 'direction', '1')],
      ...[paragraph('b', 'line', '1'), paragraph('She leaves.', 'direction', '1')],
      ...[paragraph('Not numbered', 'line'), paragraph('c', 'line', '7')],
      ...[paragraph('A word on it', 'text', '7'), paragraph('d', 'line', '7')],
      ...[paragraph('Another alone', 'line', '40'), paragraph('Not numbered', 'line')],
    ]);
    convert(doc);
    const project = new Project(null);
    project.load(Y.encodeStateAsUpdate(doc), []);
    const { title } = project.node(id)!;
    const blocks = blocksOf(project, title) as ParagraphBlock[];
    expect(blocks.map((p) => Object.values(p.numberings ?? {}))).toEqual([
      ...[[], [{ from: true }], [], [], [], [{ after: false }], []],
      ...[[{ from: true }], [{ from: false }], [{ from: true, after: false }]],
      ...[[{ from: true, after: false }], []],
    ]);
    expect(linesPrinted(project)[title]).toEqual([
      ...['', 'L1', '', '', 'L2', '', '', 'L7', '', 'L8', 'L40', ''],
    ]);
  });

  it('stand as often and on the side that the design of the packages after v0.3.3 said', () => {
    const doc = docOf(LINES);
    const [id, n] = [...doc.getMap<Y.Map<unknown>>('nodes')].find(
      ([, one]) => 'look' in ((one.get('document') as object) ?? {}),
    )!;
    n.delete('document');
    n.set('design:lines/every', 2);
    n.set('heldType', { type: { id: 'plain' }, design: { lines: { every: 5, side: 'right' } } });
    convert(doc);
    const project = new Project(null);
    project.load(Y.encodeStateAsUpdate(doc), []);
    expect(linesPrinted(project)[project.node(id)!.title]).toEqual([
      '',
      'R2',
      '',
      'R4',
      '',
      'L2',
      '',
      'L4',
    ]);
  });

  it('that were typed and nothing else stand at places, and that of a point of a list stays with it', () => {
    const project = opened(LINES);
    const [verse, prose] = blocksOf(project, 'Given') as ParagraphBlock[];
    expect(verse.content.filter((i) => i.kind === 'place').map((i) => i.said)).toEqual([
      { number: '1' },
      { number: '12' },
    ]);
    expect(prose.content[0]).toMatchObject({
      kind: 'place',
      said: { number: '1094a', shown: false },
    });
    const points = blocksOf(project, 'Odd').filter(
      (b) => b.kind === 'paragraph' && b.name === 'numbered',
    );
    expect(points.map((b) => (b as ParagraphBlock).content[0])).toMatchObject([
      { kind: 'linemark', number: '3' },
      { kind: 'linemark', number: '5' },
    ]);
  });

  it('keep the comments on the words beside them', () => {
    const project = opened(LINES);
    for (const words of ['Nurse', 'not counted']) expect(commented(project, words)).toBe(words);
  });
});

describe('the inline numbers of an earlier version', () => {
  it('are numbers at places, raised or in the margin, and words in a note', () => {
    const project = opened(REST);
    const numberings = project.node(PROJECT)!.numberings;
    const [verse] = blocksOf(project, 'Inline') as ParagraphBlock[];
    const place = verse.content[0];
    expect(place).toMatchObject({ kind: 'place', said: { number: '3:16' } });
    const id = (place as { numbering: string }).numbering;
    expect(numberings.find((of) => of.id === id)).toEqual({ id, numbers: 'places' });
    expect(verse.content.map((i) => (i.kind === 'text' ? i.text : i.kind))).toEqual([
      ...['place', 'For God so loved ', 'place', 'the world', 'footnote'],
    ]);
    const note = verse.content.at(-1) as { content: Inline[] };
    expect(inlineText(note.content)).toBe('As in 327a there.');

    const [margin] = blocksOf(project, 'In the margin') as ParagraphBlock[];
    const its = margin.content.find((i) => i.kind === 'place')!;
    expect(numberings.find((of) => of.id === its.numbering)?.position).toBe('left');
    for (const words of ['loved', 'the world']) expect(commented(project, words)).toBe(words);
  });

  it('keep the marks that the packages after v0.3.3 gave them', () => {
    const doc = docOf(REST);
    const [id, n] = [...doc.getMap<Y.Map<unknown>>('nodes')].find(([, one]) =>
      (one.get('body') as Y.XmlFragment).toString().includes('327a'),
    )!;
    const marked = (at: Y.XmlFragment): Y.XmlElement[] =>
      (at.toArray() as unknown[]).flatMap((one) =>
        !(one instanceof Y.XmlElement) ? [] : one.nodeName === 'refmark' ? [one] : marked(one),
      );
    for (const one of marked(n.get('body') as Y.XmlFragment))
      one.setAttribute('marks', { strong: true } as never);
    convert(doc);
    const [verse] = readBody(
      doc.getMap<Y.Map<unknown>>('nodes').get(id)!.get('body') as Y.XmlFragment,
    ) as ParagraphBlock[];
    expect(verse.content[0]).toMatchObject({ kind: 'place', marks: { strong: true } });
    const note = verse.content.at(-1) as { content: Inline[] };
    expect(note.content[1]).toEqual(t('327a', { strong: {} }));
  });
});

describe('the kinds that an earlier version had for every document', () => {
  const words = (kind: string, marks: Record<string, unknown> = {}) =>
    paragraph([t(`Of ${kind}`, marks)], kind);
  const kindOf = (id: string, name: string, more: Record<string, unknown> = {}) => ({
    id,
    name: `@editor-${name}`,
    family: 'paragraph',
    basedOn: '',
    ...more,
  });

  /** A project with a chapter that is typeset by itself, with an element under it, and a letter that is of no kind but one. */
  function project(isOfThen: boolean) {
    const p = new Project(null);
    p.begin('Wrath');
    const [one, chapter, letter] = ['One', 'Chapter', 'Letter'].map((title) =>
      p.addChild(PROJECT, { title })!,
    );
    const under = p.addChild(chapter, { title: 'Under it' })!;
    p.setDocument(chapter, { template: 'article' });
    p.setDocument(letter, { template: 'letter' });
    const aside = p.createPassageKind({ name: 'Aside', family: 'paragraph', basedOn: 'draft' })!;
    const texts = {
      [one]: [
        words(isOfThen ? 'verse' : 'line'),
        words('draft'),
        words('text', { kind: { name: 'title' } }),
      ],
      [chapter]: [words('epigraph'), words('code'), words(aside)],
      [under]: [words('numbered'), words('text', { kind: { name: 'speaker' } }), words('gone')],
      [letter]: [words('text'), words('item'), words('caption')],
    };
    p.transact(() => {
      for (const id in texts) writeBody(p.fragment(id, 'body')!, texts[id]);
      if (isOfThen) p.doc.getMap('meta').delete(LABELS_AS);
    });
    return { p, one, chapter, under, letter, aside };
  }

  it('are said by each document, as many as its own texts are of, with what the program said of each', () => {
    const { p, one, chapter, under, letter, aside } = project(true);
    convert(p.doc);
    const own = { id: aside, name: 'Aside', basedOn: 'draft' };
    expect(kindsAt(p, one)).toMatchObject([
      kindOf('draft', 'draft', { printed: false }),
      kindOf('line', 'verse'),
      kindOf('title', 'title-of-work', { family: 'words' }),
      own,
    ]);
    // The id that a verse had before is said no more.
    expect(p.fragment(one, 'body')!.toString()).toContain('kind="line"');
    // What a kind is based on is there too, also that of one of the writer's own.
    expect(kindsAt(p, chapter)).toMatchObject([
      kindOf('code', 'code', { asWritten: true }),
      kindOf('draft', 'draft', { printed: false }),
      kindOf('epigraph', 'epigraph', { basedOn: 'quote' }),
      kindOf('quote', 'quotation'),
      kindOf('speaker', 'speaker'),
      own,
    ]);
    expect(kindsAt(p, under)).toBe(kindsAt(p, chapter));
    expect(p.designSaid(chapter)).toMatchObject({
      'kinds/code/menu': true,
      'kinds/speaker/menu': true,
      'kinds/speaker/wordsMenu': true,
    });
    expect([p.designSaid(letter), 'kinds/title/menu' in p.designSaid(PROJECT)]).toEqual([
      {},
      false,
    ]);
  });

  it('are said with the ordinary one where a document holds a type that brings none, and of no project of this version', () => {
    const { p, one, chapter } = project(false);
    expect(isEarlier(p.doc)).toBe(false);
    // But where the texts alone are of an earlier one, as what was in Snippets.
    expect(isEarlier(p.doc, true)).toBe(true);
    const type = { id: 'article', name: 'Article' } as Template;
    const quote = { name: '@editor-quotation' };
    p.holdType(chapter, { type, design: { kinds: { quote } } }, true);
    expect(isEarlier(p.doc)).toBe(false);

    p.holdType(chapter, { type, design: { kinds: { quote: { menu: true } } } }, true);
    p.sayDesign(chapter, { 'kinds/code/name': 'Listing', 'kinds/quote/menu': false });
    convert(p.doc);
    expect(kindsAt(p, one).map(({ id }) => id)).toEqual([p.passageKinds[0].id]);
    expect(kindsAt(p, chapter).map(({ id, name }) => [id, name])).toEqual([
      ['quote', '@editor-quotation'],
      ['code', 'Listing'],
      ['draft', '@editor-draft'],
      ['epigraph', '@editor-epigraph'],
      ['speaker', '@editor-speaker'],
      ['text', '@editor-text'],
      [p.passageKinds[0].id, 'Aside'],
    ]);
    expect(p.designSaid(chapter)).toMatchObject({ ordinary: 'text', 'kinds/quote/menu': false });
    expect(ordinaryKindAt(p, chapter)).toBe('text');
    expect(isEarlier(p.doc)).toBe(false);
  });
});

describe('what an earlier version called otherwise', () => {
  it('is called what it is called now, and the highlight that was a kind of words is the ground of the words', () => {
    const p = new Project(null);
    p.begin('Wrath');
    const one = p.addChild(PROJECT, { title: 'One' })!;
    const canto = p.createPassageKind({ name: 'Canto', family: 'paragraph', basedOn: 'verse' })!;
    const old = { kind: { name: 'highlight' } };
    const field = { kind: 'field', says: 'page', marks: old } as unknown as Inline;
    p.transact(() =>
      writeBody(p.fragment(one, 'body')!, [
        paragraph([t('Sing, '), t('goddess', { ...old, em: true }), t(', the wrath')], 'verse'),
        paragraph([t('A point'), field], 'list'),
        paragraph([t('In blue', { ...old, ground: { value: '#a5d8ff' } })]),
        paragraph([t('Of a term', { kind: { name: 'term' } })], canto),
      ]),
    );
    expect(isEarlier(p.doc, true)).toBe(true);
    convert(p.doc);
    const yellow = { ground: { value: MARKER } };
    expect(readBody(p.fragment(one, 'body')!)).toMatchObject([
      {
        name: 'line',
        content: [t('Sing, '), t('goddess', { em: {}, ...yellow }), t(', the wrath')],
      },
      { name: 'item', content: [t('A point'), { kind: 'field', marks: yellow }] },
      { name: 'text', content: [t('In blue', { ground: { value: '#a5d8ff' } })] },
      { name: canto, content: [t('Of a term', { kind: { name: 'term' } })] },
    ]);
    expect(p.passageKind(canto)?.basedOn).toBe('line');
    expect(isEarlier(p.doc)).toBe(false);
  });
});

describe('what else an earlier version had', () => {
  it('lines of the page that a document had numbered are a numbering of it, or turned off', () => {
    const project = opened(REST);
    const [of] = project.node(named(project, 'Lines of the page'))!.numberings;
    expect(of).toMatchObject({ numbers: 'page-lines', every: 1 });
    expect(project.node(named(project, 'No lines of the page'))!.numberingsOff).toEqual(['lines']);
    expect(JSON.stringify(project.doc.getMap('nodes').toJSON())).not.toContain('lineNumbers');
  });

  it('a font, a size and a colour of words go wherever they stand, and the words and the comments on them stay', () => {
    const project = opened(REST);
    expect(blocksOf(project, 'Out of a sheet')).toEqual([
      paragraph([t('Some words here', { em: {} })]),
    ]);
    expect(commented(project, 'words')).toBe('words');
  });

  it('a copy that is as its original was made is not said to be behind it', () => {
    const doc = docOf(REST);
    const nodes = doc.getMap<Y.Map<unknown>>('nodes');
    const project = opened(REST);
    // The two copies have got other names than their originals, and one original was written in since.
    const [copy, behind] = ['A copy', 'A copy that is behind'].map((title) =>
      named(project, title),
    );
    for (const id of [copy, behind]) {
      const title = nodes.get(id)!.get('title') as Y.XmlFragment;
      const { node } = nodes.get(id)!.get('origin') as { node: string };
      title.delete(0, title.length);
      title.insert(
        0,
        (nodes.get(node)!.get('title') as Y.XmlFragment)
          .toArray()
          .map((one) => one.clone() as Y.XmlElement),
      );
    }
    convert(doc);
    const now = new Project(null);
    now.load(Y.encodeStateAsUpdate(doc), []);
    expect([copy, behind].map((id) => now.copyOf(id)!.changed)).toEqual([false, true]);
  });

  it('a clone and a copy that remembers its original are left as they are', () => {
    const [old, project] = [docOf(REST), opened(REST)];
    const id = named(project, 'A clone');
    const was = old.getMap<Y.Map<unknown>>('nodes').get(id)!;
    expect(project.doc.getMap<Y.Map<unknown>>('nodes').get(id)!.get('include')).toBe(
      was.get('include'),
    );
    expect(project.node(named(project, 'A copy'))!.origin?.node).toBe(named(project, 'Inline'));
  });
});

describe('a project of v0.1.0', () => {
  const kindsIn = (blocks: readonly Block[]) =>
    blocks.map((b) =>
      b.kind === 'paragraph'
        ? `${b.name} ${b.indent} ${inlineText(b.content)}`
        : b.kind === 'parallel'
          ? [b.left, b.right].map((side) =>
              side.map((p) =>
                p.kind === 'paragraph' ? `${p.name} ${inlineText(p.content)}` : '?',
              ),
            )
          : b.kind,
    );

  it('has its quotations, its script and its kinds as paragraphs', () => {
    const project = opened(FIRST);
    expect(kindsIn(blocksOf(project, 'Quoted'))).toEqual([
      'text 0 Before.',
      'quote 0 Sing, goddess, the wrath.',
      'quote 1 Of Achilles.',
      'item 0 A point quoted',
      'figure',
      'caption 0 An owl',
      'line 2 A verse quoted',
      'text 0 After.',
    ]);
    expect(kindsIn(blocksOf(project, 'Script'))).toEqual([
      'scene 0 Int. Palace – night',
      'action 0 She enters.',
      'character 0 Nurse',
      'dialogue 0 If only.',
      'epigraph 0 An epigraph',
      'k1 0 A kind of the writer',
      'text 0 Of no kind',
    ]);
    expect(commented(project, 'Achilles')).toBe('Achilles');
  });

  it('has its verse as lines, numbered as they were', () => {
    const project = opened(FIRST);
    expect(kindsIn(blocksOf(project, 'Verse')).slice(0, 5)).toEqual([
      'speaker 0 Nurse',
      'line 0 If only the Argo had never flown',
      'line 1 through the dark Clashing Rocks',
      'direction 0 She weeps.',
      'line 0 ',
    ]);
    // From the first on, which was always shown, the empty line counted too; then from 41, every second.
    expect(linesPrinted(project).Verse).toEqual([
      ...['', 'L1', '', '', '', '', 'L5', '', ''],
      ...['L41', 'L42', '', 'L44'],
      ...['', '', ''],
    ]);
    expect(commented(project, 'Argo')).toBe('Argo');
  });

  it('has its lists as points, as deep as they stood and with their numbers', () => {
    const project = opened(FIRST);
    const blocks = blocksOf(project, 'Lists');
    expect(kindsIn(blocks)).toEqual([
      'item 0 one',
      'item 0 two',
      'numbered 1 nested',
      'numbered 1 more',
      'item 0 three',
      'numbered 0 first',
      'numbered 0 second',
      'numbered 0 another first',
      'text 0 Between.',
      'numbered 0 a',
      'text 1 a goes on',
      'numbered 0 b',
      'quote 1 a quotation in b',
      'numbered 0 c',
      'figure',
      'numbered 0 d',
    ]);
    const given = blocks
      .map((b) => (b.kind === 'paragraph' ? b : null))
      .map((p) => {
        const first = p?.content[0];
        return first?.kind === 'linemark' ? first.number : p?.new ? 'new' : '';
      });
    expect(given).toEqual(['', '', '3', '', '', '', '', 'new', '', '', '', '2', '', '3', '', '4']);
    expect(commented(project, 'nested')).toBe('nested');
  });

  it('has only paragraphs in two texts side by side, parted where something else stood in one', () => {
    const project = opened(FIRST);
    expect(kindsIn(blocksOf(project, 'Beside'))).toEqual(
      [
        [
          ['line Εἴθ᾽ ὤφελ᾽', 'line μὴ'],
          ['text If only.', 'item a point', 'quote a quotation'],
        ],
        [['text An image:'], ['text ']],
        'figure',
        'caption 0 Figure Its caption',
        [['text and on'], ['text ']],
        'table-caption 0 Table What it says',
        'table',
        'equation',
        'caption 0 ()',
        'text 0 After.',
      ].map((one) => (typeof one === 'string' ? one.replace(/(Figure|Table) /, '$1 . ') : one)),
    );
    expect(linesPrinted(project).Beside.slice(0, 2)).toEqual(['L1', 'L2']);
    expect(commented(project, 'Its caption')).toBe('Its caption');
  });

  it('has the paragraphs of a passage as they were in it, for the hours in which passages held any', () => {
    // Made by hand from the schema of 12 October: no version was given out with it.
    const doc = docOf(NOTHING);
    const [id, n] = [...doc.getMap<Y.Map<unknown>>('nodes')].find(([one]) => one !== PROJECT)!;
    const element = (
      name: string,
      said: Record<string, unknown>,
      ...parts: (Y.XmlElement | Y.XmlText)[]
    ) => {
      const made = new Y.XmlElement(name);
      for (const [key, value] of Object.entries(said)) made.setAttribute(key, value as string);
      made.insert(0, parts);
      return made;
    };
    const line = (words: string, said: Record<string, unknown> = {}) =>
      element(
        'paragraph',
        { kind: 'line', indent: 0, counted: true, ...said },
        new Y.XmlText(words),
      );
    const body = n.get('body') as Y.XmlFragment;
    body.delete(0, body.length);
    body.insert(0, [
      element(
        'passage',
        { family: 'verse', numbering: 'counted', every: 2 },
        line('a', { number: '7' }),
        line('b'),
        line('c', { counted: false, margin: 'ia.' }),
        line('d'),
        line('e'),
      ),
    ]);
    const project = new Project(null);
    convert(doc);
    project.load(Y.encodeStateAsUpdate(doc), []);
    expect(linesPrinted(project)[project.node(id)!.title]).toEqual(['L7', 'L8', '', '', 'L10']);
    expect(kindsIn(blocksOf(project, 'Plain'))).toEqual(
      ['a', 'b', 'c', 'd', 'e'].map((one) => `line 0 ${one}`),
    );
  });

  it('says the words that it said', () => {
    const project = opened(FIRST);
    for (const [title, words] of Object.entries(FIRST.told)) {
      const now = blocksText(blocksOf(project, title), true).replace(
        /^(Figure|Table) \.? ?|^\(\)$/gm,
        '',
      );
      const lines = (of: string) => of.split('\n').filter((line) => line.trim());
      expect(lines(now)).toEqual(lines(words));
    }
  });
});
