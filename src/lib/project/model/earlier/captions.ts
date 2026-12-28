/**
 * The captions of images and tables, and the numbers of those and of equations, made paragraphs. An image held the words of its
 * caption and a table had a part for them, and each said of itself whether it was numbered, or left it to the document, which
 * printed the number and the word before it by itself. Now a caption is a paragraph after an image or an equation and before
 * a table, and its number is a count that stands in it.
 *
 * - The words are put into a paragraph beside the thing, with the comments on them, and the thing keeps its id, by which the
 *   text points to it.
 * - It gets a number where one was printed, with the word and the sign that stood about it. One that was printed without a
 *   caption gets a paragraph with its number alone.
 * - An image with neither words in it nor anything said of its number is as one is now, so that it cannot be told from one
 *   that was put in since. It is given the number that its document type printed only where the document is as v0.3.3 or an
 *   older version left it (`isUntouched`).
 */

import * as Y from 'yjs';
import { captionKind, captionsOf, type Captioned } from '../captions';
import { CAPTION_NUMBER } from '../families';
import { heldBy, type Held, type Part, type Run } from '../made-alike';
import { blocksOfElement } from '../text';
import type { Batch } from './batch';
import type { Text } from './text';

/** What said whether a thing is numbered, in v0.3.3 and in the packages after it. */
const SAID = ['numbered', 'label'];

const NUMBER: [string, unknown][] = [['kind', { lang: '', name: CAPTION_NUMBER }]];

const words = (text: string, marks: [string, unknown][] = []): Held => ({
  runs: [[text, marks] as Run],
});
const element = (name: string, attrs: [string, unknown][] = [], parts: Held[] = []): Held => ({
  name,
  attrs,
  parts,
});

/** What a number is printed with: the word before it, and what parts it from the words of the caption. */
interface Label {
  word: string;
  separator: string;
}

const CAPTIONED: Readonly<Record<string, Captioned>> = {
  figure: 'figure',
  tabular: 'table',
  equation: 'equation',
};

/** The name of a label of the program's own, or else a word of the writer's. */
function labelOf(text: Text, of: Captioned, label: string): Label | null {
  if (!label) return null;
  const { looks, element } = text;
  const its = label === 'table' ? 'tables' : 'figures';
  const said = (what: string, usual: string) => {
    const one = looks.lookOf(element, its, what);
    return typeof one === 'string' ? one : usual;
  };
  const usual = label === 'table' ? 'Table' : 'Figure';
  const called = said('label', usual).trim();
  return {
    word:
      label !== 'table' && label !== 'figure'
        ? label
        : called === usual
          ? looks.word(element, usual)
          : called,
    separator: said('separator', '. '),
  };
}

/** What the number of a thing was printed with; nothing where it had none. */
function labelFor(text: Text, thing: Y.XmlElement, of: Captioned, isOld: boolean): Label | null {
  const { looks, element } = text;
  // An equation with no formula in it, and a table with no rows, were nowhere.
  if (looks.isOnCover(element) || !blocksOfElement(thing).length) return null;
  const said: unknown = thing.getAttribute('label');
  if (typeof said === 'string') return labelOf(text, of, said);
  const numbered: unknown = thing.getAttribute('numbered');
  if (numbered === true || numbered === 'true') return labelOf(text, of, of);
  // Of an equation that was no more than what it was where nothing was said of it.
  const isLeft = of === 'equation' || !(numbered === false || numbered === 'false');
  if (!isLeft || !isOld) return null;
  const all = looks.labelOfAll(element, of);
  if (all !== undefined) return labelOf(text, of, all);
  return looks.lookOf(element, `${of}s`, 'numbered') === true ? labelOf(text, of, of) : null;
}

/** A count, with what stands about it. */
function numbered(text: Text, of: Captioned, { word, separator }: Label, isSaid: boolean): Held[] {
  if (of === 'equation') {
    const [before, after] = ['beforeNumber', 'afterNumber'].map((side, n) => {
      const said = text.looks.lookOf(text.element, 'equations', side);
      return typeof said === 'string' ? said : '()'[n];
    });
    // As the types begin it; other signs go with the count.
    return before === '(' && after === ')'
      ? [words('('), element('field', [['says', 'count']]), words(')')]
      : [
          element('field', [
            ...(after ? [['after', after] as [string, unknown]] : []),
            ...(before ? [['before', before] as [string, unknown]] : []),
            ['says', 'count'],
          ]),
        ];
  }
  const out: Held[] = [];
  if (word) out.push(words(`${word} `, NUMBER));
  out.push(
    element('field', [
      ['marks', { kind: { lang: '', name: CAPTION_NUMBER } }],
      ['says', 'count'],
    ]),
  );
  if (!isSaid) return out;
  separator.split('\n').forEach((part, n) => {
    if (n) out.push(element('hard_break'));
    const sign = part.trimEnd();
    // The space to go on from is of no kind, and nor is what comes after it.
    const runs: Run[] = [];
    if (sign) runs.push([sign, NUMBER]);
    if (part.length > sign.length) runs.push([part.slice(sign.length), []]);
    if (runs.length) out.push({ runs });
  });
  return out;
}

const partsOf = (of: Y.XmlElement): Part[] => of.toArray() as Part[];

/** Whether there is anything in a part of a caption. */
const isSomething = (part: Part): boolean =>
  part instanceof Y.XmlText
    ? (part.toDelta() as { insert: unknown }[]).some((run) => !!String(run.insert).trim())
    : part.nodeName !== 'hard_break';

/** Whether a count stands in a caption already, which the writer put there: the packages after v0.3.3 let one. */
const holdsCount = (part: Part): boolean =>
  part instanceof Y.XmlElement &&
  part.nodeName === 'field' &&
  part.getAttribute('says') === 'count';

/** Whether something has a caption beside it, as they are now. */
function hasCaption(thing: Y.XmlElement, text: Text): boolean {
  const beside = (one: unknown) =>
    one instanceof Y.XmlElement && one.nodeName === 'paragraph' ? blocksOfElement(one) : [];
  const before = beside(thing.prevSibling);
  const blocks = [...before, ...blocksOfElement(thing), ...beside(thing.nextSibling)];
  return captionsOf(blocks, before.length, text.own).length > 0;
}

/** The images, tables and equations in a text, in its order. */
function* thingsIn(holder: Y.XmlFragment | Y.XmlElement): Generator<Y.XmlElement> {
  for (const part of holder.toArray() as unknown[]) {
    if (!(part instanceof Y.XmlElement)) continue;
    if (CAPTIONED[part.nodeName]) yield part;
    if (part.nodeName !== 'figure' && part.nodeName !== 'paragraph') yield* thingsIn(part);
  }
}

/** Gives each of the things in a text its caption, and its number in that. */
export function* captionsIn(text: Text): Generator<Batch> {
  for (const thing of thingsIn(text.text)) {
    const of = CAPTIONED[thing.nodeName];
    const holder =
      of === 'figure'
        ? thing
        : partsOf(thing).find(
            (part): part is Y.XmlElement =>
              part instanceof Y.XmlElement && part.nodeName === 'table_caption',
          );
    const held = holder && of !== 'equation' ? partsOf(holder) : [];
    // A table of now has no part for its caption; the others are told by what is in them, or by the document.
    const isOld = of === 'table' ? !!holder : held.length > 0 || text.isUntouched;
    const label = labelFor(text, thing, of, isOld);
    if (!label && !(of === 'figure' ? held.length : of === 'table' && holder)) continue;

    const batch = text.batch();
    const isSaid = held.some(isSomething);
    // One that has got a caption since is as the writer has it.
    const counts = label && !held.some(holdsCount) && (held.length > 0 || !hasCaption(thing, text));
    const number = counts ? numbered(text, of, label, isSaid) : [];
    let made: Y.XmlElement | null = null;
    if (isSaid || number.length) {
      const caption = element(
        'paragraph',
        [
          ['indent', 0],
          ['kind', captionKind(of)],
        ],
        isSaid ? held.map((part) => heldBy(part)) : [],
      );
      const [put] =
        of === 'table'
          ? batch.putBefore(thing, [caption])
          : batch.put(thing.parent as Y.XmlFragment, thing, [caption]);
      made = put as Y.XmlElement;
      if (isSaid) batch.moveComments(holder!, made);
    }
    if (of === 'figure') for (const part of held) batch.take(part);
    else if (holder) batch.take(holder);
    batch.unsay(thing, SAID);
    if (batch.empty) continue;
    yield batch;

    // By itself: the word is of the words of documents, which the writer may have changed on one computer and not on another.
    // What they wrote themselves stands once in any case.
    if (!made || !number.length) continue;
    const its = text.batch();
    its.put(made, null, number);
    yield its;
  }
}
