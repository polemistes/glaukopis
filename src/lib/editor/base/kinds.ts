/**
 * The kinds of paragraph and of words as the editor and the tools speak of them: what each is called, the keys that give
 * them, and how they stand where one writes. Which kinds there are the document of a text says (`kindsAt`), and what is asked of
 * one is asked in `project/model/families.ts`. A kind is a label and nothing more: no kind follows another on Enter, and Tab
 * does the same in every kind.
 */

import type { ShownKind } from '$lib/api/design';
import type { KindFamily } from '$lib/api/documents';
import { contrast, mix } from '$lib/theme/own';
import { has, t } from '$lib/i18n';
import quotes from '../../../../crates/document/src/quotes.json';
import {
  CAPTION,
  CAPTION_NUMBER,
  isOfWords,
  isThere,
  kindHere,
  OF_ANY_TEXT,
  ordinaryIn,
  ordinaryKind,
  POINT_KINDS,
  pointOf,
  TABLE_CAPTION,
  wayOf,
  type BasedKind,
} from '$lib/project/model/families';

// ---- what they are called ----

/** What the program calls what every text can have, and an ordinary paragraph where the document says no name of it. */
const WORDS: Readonly<Record<string, string>> = {
  [ordinaryKind()]: 'editor-text',
  [POINT_KINDS.sign]: 'editor-list',
  [POINT_KINDS.number]: 'editor-numbered-list',
  [POINT_KINDS.tick]: 'editor-todo',
  [CAPTION]: 'editor-caption',
  [TABLE_CAPTION]: 'editor-table-caption',
  [CAPTION_NUMBER]: 'editor-caption-number',
};

/**
 * What a list of kinds calls one of its kinds, as it is said to the writer. A name that begins with an at-sign is one of
 * the program's words, by the name of its message (`@editor-verse`), and is said in the language of the window: so a kind
 * that a document type brings is called *Speaker* or *Replikk*. Any other name is as it was written. Nothing, where the
 * list has no name of it, or a word that there is none of.
 */
export function nameSaid(name: string | undefined): string | undefined {
  if (!name?.startsWith('@')) return name || undefined;
  const word = name.slice(1);
  return has(word) ? t(word) : undefined;
}

/**
 * The name of a kind: what the list of its document calls it, or the program where every text can have it. One that the
 * document does not have is set as the ordinary kind, and is called so.
 */
export function kindName(id: string, own: readonly { id: string; name?: string }[] = []): string {
  const at = kindHere(id, own);
  const name = nameSaid(own.find((k) => k.id === at)?.name);
  return name ?? (at in WORDS ? t(WORDS[at]) : '');
}

// ---- the keys of the kinds ----

/** The digits Ctrl+Alt gives kinds of paragraph with, in their order. */
export const KEY_DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

/**
 * The kinds of paragraph Ctrl+Alt with a digit gives in a document, by the
 * digit: what is said there (`document/kinds-said.ts`), of the kinds there
 * are, and the ordinary kind for 0. Only that, where there is no document.
 */
export function kindKeysOf(
  said: Readonly<Record<string, string>> | null,
  own: readonly BasedKind[] = [],
): Record<string, string> {
  const known = Object.entries(said ?? {}).filter(([, kind]) => isThere(kind, own));
  return { ...Object.fromEntries(known), '0': ordinaryIn(own) };
}

/** The digit that gives a kind, among the keys of a type; nothing where none does. */
export const digitOfKind = (
  keys: Readonly<Record<string, string>>,
  kind: string,
): string | undefined => KEY_DIGITS.find((digit) => keys[digit] === kind);

// ---- the cues on screen ----

/**
 * How the editor sets a kind apart where one writes, beyond what the design
 * says of it: where it stands, its room, its size. Lengths with their unit.
 */
interface Cue {
  size?: number;
  lineSpacing?: number;
  align?: 'left' | 'center' | 'right' | 'justified';
  indentLeft?: string;
  indentRight?: string;
  firstLine?: string;
  spaceBefore?: string;
  spaceAfter?: string;
  monospace?: boolean;
}

/**
 * The cues by which the editor shows some kinds where one
 * writes, by where they stand and their room: these are the editor's own and
 * reach no document. Whether a kind is italic, bold, in capitals or in a
 * colour, and what stands about its words, is not among them: that is the design's, and shown as each
 * document's design says it (`kindsShownCss`). They go by the ids that these
 * kinds have in the document types that come with the program: a kind of a document has
 * those of its id, over those of the kinds it is based on (`kindsCss`), and one that is neither stands as text. A
 * centimetre is about 2.4em on screen and 12pt about an em, so the
 * measures in points are those of the screen; `app.css` has only what
 * depends on the paragraphs around, and the signs before a list's items.
 * Only what is set off from the text by nature stands in on screen: a
 * quotation, its attribution, code and an epigraph, and the lists, whose
 * signs hang; the lines of a verse and the parts of a play or a script are
 * not set in, as they would be on the page.
 */
const CUES: Record<string, Cue> = {
  quote: { indentLeft: '16.5pt', size: 11.5 },
  attribution: {
    indentLeft: '1.27cm',
    align: 'right',
    spaceBefore: '0pt',
    firstLine: '0pt',
  },
  epigraph: {
    indentLeft: '4cm',
    indentRight: '0pt',
    spaceBefore: '6pt',
    spaceAfter: '18pt',
    firstLine: '0pt',
  },
  speaker: { spaceBefore: '7pt' },
  direction: { spaceBefore: '2.4pt', spaceAfter: '2.4pt' },
  scene: { spaceBefore: '16.5pt', align: 'left' },
  action: { align: 'left' },
  character: { spaceBefore: '10.6pt', spaceAfter: '0pt' },
  dialogue: { spaceBefore: '0pt', spaceAfter: '0pt' },
  parenthetical: { spaceBefore: '0pt', spaceAfter: '0pt' },
  transition: { align: 'right', spaceBefore: '10.6pt' },
  headword: { spaceBefore: '6pt', spaceAfter: '0pt', firstLine: '0pt' },
  gloss: { spaceBefore: '0pt', spaceAfter: '6pt' },
  item: { indentLeft: '18.9pt' },
  numbered: { indentLeft: '18.9pt' },
  todo: { indentLeft: '18.9pt' },
  caption: { size: 10.8, align: 'center', spaceBefore: '2pt', spaceAfter: '9pt', firstLine: '0pt' },
  'table-caption': {
    size: 10.8,
    align: 'center',
    spaceBefore: '9pt',
    spaceAfter: '2pt',
    firstLine: '0pt',
  },
  code: { monospace: true, lineSpacing: 1, align: 'left', size: 10.3, indentLeft: '16.5pt' },
  break: { align: 'center', spaceBefore: '12pt', spaceAfter: '12pt' },
};

/** What some kinds have on screen beyond the measures, which a kind based on them has too. */
const CUES_MORE: Record<string, string> = {
  quote: 'color: var(--ink-2);',
  caption: 'color: var(--ink-2);',
  'table-caption': 'color: var(--ink-2);',
  code: 'font-variant-numeric: lining-nums; hanging-punctuation: none;',
  draft: 'color: var(--ink-3); border-left: 2px dashed var(--line-strong); padding-left: 0.8em;',
};

/**
 * A length in points, from how it is written: `1.27cm`, `12pt`, `0.5in`,
 * `25mm`, or a number of points. Nothing where it cannot be read.
 */
export function points(length: string | number | undefined): number | null {
  if (typeof length === 'number') return Number.isFinite(length) ? length : null;
  if (!length) return null;
  const m = /^\s*(-?\d+(?:[.,]\d+)?)\s*(pt|mm|cm|in|)\s*$/i.exec(length);
  if (!m) return null;
  const value = Number(m[1].replace(',', '.'));
  if (!Number.isFinite(value)) return null;
  switch (m[2].toLowerCase()) {
    case 'cm':
      return (value * 72) / 2.54;
    case 'mm':
      return (value * 72) / 25.4;
    case 'in':
      return value * 72;
    default:
      return value;
  }
}

/** Points as ems of the text in the editor, where a centimetre is about 2.4em. */
function em(pt: number): string {
  return `${Math.round(((pt * 2.4) / (72 / 2.54)) * 100) / 100}em`;
}

const css = (text: string) =>
  text
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/[\r\n]+/g, ' ');

/** An id as it can stand in a selector: letters, digits, hyphens and underscores; nothing otherwise. */
function selectorId(id: string): string | null {
  return /^[A-Za-z0-9_-]+$/.test(id) ? id : null;
}

/** The cues of a kind as they come to be on screen: its own over those of the kinds it is based on; and all of these, for what they have beyond the cues. */
function screenLook(kind: string, own: readonly BasedKind[]) {
  const through = wayOf(kind, own);
  const cues = through.map((id) => CUES[id] ?? {}).reverse();
  return { look: Object.assign({}, ...cues) as Cue, through: new Set(through) };
}

/** The declarations the cues of a kind come to on screen; of a kind of words, only those words can have. */
function declarations(look: Cue, family: KindFamily): string[] {
  const out: string[] = [];
  if (family === 'paragraph') {
    if (look.align) out.push(`text-align: ${look.align === 'justified' ? 'justify' : look.align};`);
    const indentLeft = points(look.indentLeft);
    // The name of a run and the numbers in the margin stand where the paragraph would without it (app.css).
    if (indentLeft !== null)
      out.push(`--inset: ${em(indentLeft)}; margin-left: ${em(indentLeft)};`);
    const indentRight = points(look.indentRight);
    if (indentRight !== null) out.push(`margin-right: ${em(indentRight)};`);
    const firstLine = points(look.firstLine);
    if (firstLine !== null) out.push(`text-indent: ${em(firstLine)};`);
    const before = points(look.spaceBefore);
    if (before !== null) out.push(`margin-top: ${em(before)};`);
    const after = points(look.spaceAfter);
    if (after !== null) out.push(`margin-bottom: ${em(after)};`);
    if (look.lineSpacing && Number.isFinite(look.lineSpacing))
      out.push(`line-height: ${Math.round(look.lineSpacing * 1.62 * 100) / 100};`);
    if (look.monospace) out.push('white-space: pre-wrap;');
  }
  if (look.size && Number.isFinite(look.size))
    out.push(`font-size: ${Math.round((look.size / 12) * 100) / 100}em;`);
  if (look.monospace !== undefined)
    out.push(`font-family: ${look.monospace ? 'var(--font-mono)' : 'inherit'};`);
  return out;
}

/** What stands in a paragraph and is none of its words: what the window draws beside it, and what an editor holds an empty one open by. */
const NO_WORDS =
  '.run-label, .numbering-turns, .linemark, .line-margin, .line-number, .place-number, .ProseMirror-separator, .ProseMirror-trailingBreak';
/** A paragraph without words, in text that is drawn, where `data-blank` says that nothing stands after its last break, and in an editor. */
const EMPTY = `:is(:empty, :is([data-blank], :has(> .ProseMirror-trailingBreak)):not(:has(> :not(${NO_WORDS}))))`;
/** One whose last line has something in it: what stood after the words of another would be on a line of its own. */
const ENDS_FULL = ':not([data-blank]):not(:has(> .ProseMirror-trailingBreak))';

/** The rules that set a kind on screen under its selector, from the cues it comes to and the kinds it has them through; and what a paragraph of it prints where it has no words (`sign`). */
function kindRules(
  selector: string,
  family: KindFamily,
  look: Cue,
  through: ReadonlySet<string>,
  sign: string,
): string[] {
  const rules: string[] = [];
  const own = declarations(look, family);
  for (const base of through) if (CUES_MORE[base]) own.push(CUES_MORE[base]);
  if (own.length) rules.push(`${selector} { ${own.join(' ')} }`);
  if (family === 'paragraph' && sign)
    rules.push(
      `${selector}${EMPTY}::before { content: "${css(sign)}"; letter-spacing: 0.4em; color: var(--ink-3); }`,
    );
  return rules;
}

/**
 * How a kind looks where it is copied to another program, as styles that such a program knows: the room about a
 * paragraph of it and where it stands (`block`), and its letters (`words`), as the design of the document has them
 * (`shown`). The size of its letters is left to the text it comes into. `setIn` is how far a paragraph is set in besides,
 * in points.
 */
export function kindLook(
  id: string,
  family: KindFamily,
  own: readonly BasedKind[],
  shown: Readonly<Record<string, ShownKind>> = {},
  setIn = 0,
): { block: string; words: string } {
  const { look, through } = screenLook(id, own);
  const block: string[] = [];
  const room = (name: string, length: string | undefined) => {
    const pt = points(length);
    if (pt !== null) block.push(`${name}: ${Math.round(pt * 10) / 10}pt;`);
  };
  if (family === 'paragraph') {
    if (look.align)
      block.push(`text-align: ${look.align === 'justified' ? 'justify' : look.align};`);
    if (look.indentLeft || setIn)
      room('margin-left', `${(points(look.indentLeft) ?? 0) + setIn}pt`);
    room('margin-right', look.indentRight);
    room('text-indent', look.firstLine);
    // The lines of code stand close.
    room('margin-top', look.monospace ? '0pt' : look.spaceBefore);
    room('margin-bottom', look.monospace ? '0pt' : look.spaceAfter);
  }
  const { italic, bold, caps, colour } = shown[id] ?? {};
  const words = [
    look.monospace ? 'font-family: monospace;' : '',
    italic ? 'font-style: italic;' : '',
    bold ? 'font-weight: bold;' : '',
    caps === 'upper' ? 'text-transform: uppercase;' : '',
    caps === 'small' ? 'font-variant: small-caps;' : '',
    colour ? `color: ${colour};` : '',
  ];
  return { block: block.join(' '), words: words.filter(Boolean).join(' ') };
}

/** What stands about the words of a kind in a text of a language, before them and after, as it is read. */
export function signsIn(
  { signBefore = '', signAfter = '' }: ShownKind = {},
  language: string | null | undefined,
): [before: string, after: string] {
  const [open, close] = quotesOf(language);
  return [signBefore.replaceAll(QUOTATION_MARK, open), signAfter.replaceAll(QUOTATION_MARK, close)];
}

/** The quotation marks of a language. */
export function quotesOf(language: string | null | undefined): readonly string[] {
  const tag = (language ?? '').toLowerCase();
  const is = (known: string) =>
    tag === known.toLowerCase() || tag.startsWith(`${known.toLowerCase()}-`);
  // A tag comes after a shorter one of the same.
  return (quotes.findLast(({ languages }) => languages.some(is)) ?? quotes[0]).marks;
}

/** A kind as a style sheet of kinds needs it. */
type KindShown = BasedKind & { id: string; family?: KindFamily };

/** Every text, as a selector. */
const TEXTS = '.prose';
/** The texts that stand outside the sides of a project, as a note and a card on a surface: each document has the kinds that it says, and these every one that there is. */
export const TEXTS_ELSEWHERE = `${TEXTS}:where(:not([data-document] *))`;

/** The selectors of a kind in some texts: of its paragraphs, but where it is of words alone, and of the words that are of it. A paragraph of a kind that is not among `own` is of the ordinary one. None for an id that cannot stand in one. */
function selectorsOf(
  kind: KindShown,
  own: readonly BasedKind[],
  texts: string,
): { of: KindFamily; selector: string }[] {
  const id = selectorId(kind.id);
  if (!id) return [];
  const words = { of: 'words' as const, selector: `${texts} .kind[data-kind="${id}"]` };
  if (isOfWords(kind.id, [kind])) return [words];
  const others = [...OF_ANY_TEXT, ...own.map((one) => one.id)].filter(
    (one) => one !== id && selectorId(one),
  );
  const paragraph =
    id === ordinaryIn(own)
      ? `p:not(${[...new Set(others)].map((one) => `[data-kind="${one}"]`).join(', ')})`
      : `p[data-kind="${id}"]`;
  return [{ of: 'paragraph', selector: `${texts} ${paragraph}` }, words];
}

/**
 * The style sheet for some kinds: a rule for each, on
 * `.prose p[data-kind=ID]` and `.prose .kind[data-kind=ID]`, from the cues of
 * the kind and of what it is based on, which `own` tells. So a kind stands where one writes as its base does; how
 * it is set, the design says (`kindsShownCss`). `texts` is the selector of the texts that have them.
 */
export function kindsCss(
  kinds: readonly KindShown[],
  own: readonly BasedKind[] = kinds,
  texts = TEXTS,
): string {
  return kinds
    .flatMap((kind) => {
      const { look, through } = screenLook(kind.id, own);
      return selectorsOf(kind, own, texts).flatMap(({ of, selector }) =>
        kindRules(selector, of, look, through, kind.sign ?? ''),
      );
    })
    .join('\n');
}

/**
 * A colour as it can be read on the ground of the text: as it is, where it can
 * be; else with as much of the ink mixed in as that takes, as a dark colour on
 * the ground of a dark theme.
 */
export function readable(colour: string, ground: string, ink: string): string {
  if (!/^#[0-9a-f]{6}$/i.test(colour) || !/^#[0-9a-f]{6}$/i.test(ground)) return colour;
  if (!/^#[0-9a-f]{6}$/i.test(ink)) return colour;
  for (let share = 0; share < 1; share += 0.1) {
    const now = share ? mix(colour, ink, share) : colour;
    if (contrast(now, ground) >= 3) return now;
  }
  return ink;
}

/** What a design says for the quotation mark of the language of the text, before words or after them. */
export const QUOTATION_MARK = '@quotation-mark';

/** What stands about words as a style sheet says it: the quotation marks are those of the text that they stand in (`quotesCss`). */
const drawn = (said: string, side: 'before' | 'after'): string[] =>
  said
    .split(QUOTATION_MARK)
    .flatMap((words, n) => [
      ...(n ? [`var(--quote-${side})`] : []),
      ...(words ? [`"${css(words)}"`] : []),
    ]);

/**
 * What stands about the words of a kind, before the first of them and after the last, where it has any. A point of a list has
 * its bullet drawn before it, so there the sign stands as the mark of an item in the line. What stands after them is in the
 * place of the mark for the end of a paragraph, whose look it has nothing of.
 */
function signsAbout(
  selector: string,
  family: KindFamily,
  isPoint: boolean,
  { signBefore = '', signAfter = '' }: ShownKind,
): string[] {
  const [before, after] = [drawn(signBefore, 'before'), drawn(signAfter, 'after')];
  const rules: string[] = [];
  if (family === 'words') {
    if (before.length) rules.push(`${selector}::before { content: ${before.join(' ')}; }`);
    if (after.length) rules.push(`${selector}::after { content: ${after.join(' ')}; }`);
    return rules;
  }
  const full = `${selector}:not(${EMPTY})`;
  if (!isPoint && before.length) rules.push(`${full}::before { content: ${before.join(' ')}; }`);
  // The mark of an item is one string.
  if (isPoint && before.length === 1)
    rules.push(`${full} { display: list-item; list-style: inside ${before[0]}; }`);
  if (after.length)
    rules.push(`${selector}${ENDS_FULL}::after { all: unset; content: ${after.join(' ')}; }`);
  return rules;
}

/**
 * The rules by which the text of a document shows how its kinds are set on its
 * pages (`shown`, told by the core of the document's design): italic or not,
 * bold or not, in small capitals or capitals, in a colour; each where that is
 * otherwise than the running text, and nothing else; and what stands about its words. Under `scope`, the
 * selector of what holds the text of that document. A colour is made readable
 * on `ground`.
 */
export function kindsShownCss(
  shown: Readonly<Record<string, ShownKind>>,
  own: readonly KindShown[],
  scope: string,
  ground: { paper: string; ink: string },
): string {
  const rules: string[] = [];
  for (const [id, kind] of Object.entries(shown)) {
    const declared: string[] = [];
    if (kind.italic !== undefined)
      declared.push(`font-style: ${kind.italic ? 'italic' : 'normal'};`);
    if (kind.bold !== undefined) declared.push(`font-weight: ${kind.bold ? 600 : 'normal'};`);
    if (kind.caps === 'upper') declared.push('text-transform: uppercase;');
    else if (kind.caps === 'small')
      declared.push('font-variant-caps: small-caps; letter-spacing: 0.03em;');
    else if (kind.caps === 'none')
      declared.push('text-transform: none; font-variant-caps: normal;');
    if (kind.colour) declared.push(`color: ${readable(kind.colour, ground.paper, ground.ink)};`);
    const mine = own.find((k) => k.id === id) ?? (OF_ANY_TEXT.includes(id) ? { id } : null);
    const all = mine ? selectorsOf(mine, own, `${scope} ${TEXTS}`) : [];
    if (all.length && declared.length)
      rules.push(`${all.map(({ selector }) => selector).join(', ')} { ${declared.join(' ')} }`);
    for (const { of, selector } of all)
      rules.push(...signsAbout(selector, of, pointOf(id, own) !== null, kind));
  }
  return rules.join('\n');
}

/** Puts a style sheet of kinds at the end of the head of the page, in the place of the one that it had by that id: so it comes after `app.css`, and is what a rule there of the same weight would say of a kind. */
export function showSheet(id: string, css: string, page: Document = document) {
  let sheet = page.getElementById(id);
  if (!sheet) {
    sheet = page.createElement('style');
    sheet.id = id;
    page.head.appendChild(sheet);
  }
  if (sheet.textContent !== css) sheet.textContent = css;
}

/**
 * The quotation marks of the language of each text, which what holds the text has as `lang`, for what stands about its words: not
 * those of the language of the words. The pages have them from the same list, in which a tag comes after a shorter one of the same.
 */
export const quotesCss = (): string =>
  quotes
    .map(({ languages, marks: [before, after] }) => {
      const texts = languages.length ? languages.map((tag) => `${TEXTS}:lang(${tag})`) : [TEXTS];
      return `${texts.join(', ')} { --quote-before: "${css(before)}"; --quote-after: "${css(after)}"; }`;
    })
    .join('\n');

/** Sets on screen what every text can have, a point of a list and a caption, before anything is drawn. */
export const showKindsOfAnyText = (page: Document = document) =>
  showSheet(
    'kinds-of-any-text',
    [quotesCss(), kindsCss(OF_ANY_TEXT.map((id) => ({ id })))].join('\n'),
    page,
  );
