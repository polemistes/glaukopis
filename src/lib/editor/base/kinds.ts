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
  ordinaryKind,
  POINT_KINDS,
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
  return { ...Object.fromEntries(known), '0': ordinaryKind() };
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
  /** What stands in a paragraph that holds no text of its own: the sign of a break. */
  text?: string;
}

/**
 * The cues by which the editor shows some kinds where one
 * writes, by where they stand and their room: these are the editor's own and
 * reach no document. Whether a kind is italic, bold, in capitals or in a
 * colour is not among them: that is the design's, and shown as each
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
  break: { align: 'center', spaceBefore: '12pt', spaceAfter: '12pt', text: '* * *' },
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

/** The rules that set a kind on screen under its selector, from the cues it comes to and the kinds it has them through. */
function kindRules(
  selector: string,
  family: KindFamily,
  look: Cue,
  through: ReadonlySet<string>,
): string[] {
  const rules: string[] = [];
  const words = family === 'words';
  const own = declarations(look, family);
  for (const base of through) if (CUES_MORE[base]) own.push(CUES_MORE[base]);
  if (own.length) rules.push(`${selector} { ${own.join(' ')} }`);
  if (!words && look.text) {
    // The sign of a break, drawn where the paragraph holds nothing: in text
    // that is drawn, and in the editor, where an empty paragraph holds a
    // line break and nothing else.
    const sign = `content: "${css(look.text)}"; letter-spacing: 0.4em; color: var(--ink-3);`;
    rules.push(`${selector}:empty::before { ${sign} }`);
    // Also with the name of the kind beside it, or a numbering that is started there: `data-blank` says that nothing stands after its last break.
    rules.push(
      `${selector}[data-blank]:not(:has(> :not(.run-label, .numbering-turns)))::before { ${sign} }`,
    );
    rules.push(`${selector}:has(> .ProseMirror-trailingBreak:only-child)::before { ${sign} }`);
  }
  if (words && through.has('mention')) {
    // A mentioned word stands in the quotation marks of the language of the
    // text, which what holds the text has as `lang`, and not of its own. The
    // pages have them from the same list, in which a tag comes after a shorter one of the same.
    const inText = (tag: string) => selector.replace('.prose', `.prose:lang(${tag})`);
    for (const { languages, marks } of quotes) {
      const selectors = languages.length ? languages.map(inText) : [selector];
      const said = marks.map((mark) => `"${css(mark)}"`).join(' ');
      rules.push(`${selectors.join(', ')} { quotes: ${said}; }`);
    }
    rules.push(`${selector}::before { content: open-quote; }`);
    rules.push(`${selector}::after { content: close-quote; }`);
  }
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

/** The quotation marks a mentioned word stands in, in a text of this language. */
export function quotesIn(language: string | null | undefined): readonly string[] {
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

/** The selectors of a kind in some texts: of its paragraphs, but where it is of words alone, and of the words that are of it. None for an id that cannot stand in one. */
function selectorsOf(kind: KindShown, texts: string): { of: KindFamily; selector: string }[] {
  const id = selectorId(kind.id);
  if (!id) return [];
  const words = { of: 'words' as const, selector: `${texts} .kind[data-kind="${id}"]` };
  if (isOfWords(kind.id, [kind])) return [words];
  return [{ of: 'paragraph', selector: `${texts} p[data-kind="${id}"]` }, words];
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
      return selectorsOf(kind, texts).flatMap(({ of, selector }) =>
        kindRules(selector, of, look, through),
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

/**
 * The rules by which the text of a document shows how its kinds are set on its
 * pages (`shown`, told by the core of the document's design): italic or not,
 * bold or not, in small capitals or capitals, in a colour; each where that is
 * otherwise than the running text, and nothing else. Under `scope`, the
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
    if (!declared.length) continue;
    const mine = own.find((k) => k.id === id) ?? (OF_ANY_TEXT.includes(id) ? { id } : null);
    const all = mine ? selectorsOf(mine, `${scope} ${TEXTS}`).map(({ selector }) => selector) : [];
    if (all.length) rules.push(`${all.join(', ')} { ${declared.join(' ')} }`);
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

/** Sets on screen what every text can have, a point of a list and a caption, before anything is drawn. */
export const showKindsOfAnyText = (page: Document = document) =>
  showSheet('kinds-of-any-text', kindsCss(OF_ANY_TEXT.map((id) => ({ id }))), page);
