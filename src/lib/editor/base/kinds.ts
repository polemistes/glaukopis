/**
 * The kinds of paragraph and of words that come with the application, with
 * the words the tools name them by: the catalogue of the editor. What a
 * kind is for the shape of a text, as whether it may stand on words too, is
 * said once, in `project/model/families.ts`, and taken from there;
 * a kind carries no look, which every layout has. A kind is a label and
 * nothing more: no kind follows another on Enter, and Tab does the same in
 * every kind. Also the kinds at hand of a project, and the cues
 * on screen of a kind of the writer's own. The core has the same catalogue
 * (`crates/document/src/kinds.rs`); a test holds the two alike.
 */

import type { ShownKind } from '$lib/api/design';
import type { KindFamily } from '$lib/api/documents';
import { contrast, mix } from '$lib/theme/own';
import { has, t } from '$lib/i18n';
import quotes from '../../../../crates/document/src/quotes.json';
import { keysFor } from '$lib/shell/keys.svelte';
import {
  baseOf,
  KIND_FACTS,
  WORD_KINDS,
  ordinaryKind,
  renamed,
  type BasedKind,
  type Grouping,
} from '$lib/project/model/families';
import type { Project } from '$lib/project/model/project.svelte';
import type { PassageKindRecord } from '$lib/project/model/types';

export { WORD_KINDS };

/** The groups the tools show the kinds in. They are the menu's only. */
export type KindGroup = 'text' | 'quotation' | 'verse' | 'script' | 'list' | 'more' | 'words';

export interface KindSpec {
  id: string;
  family: KindFamily;
  /** How another program is given paragraphs of it, as `families.ts` has it; `words` for a kind of words. */
  group: Grouping | 'words';
  /** The id of the kind it is based on, where it is based on one. */
  basedOn?: string;
  label(): string;
  /** What is said under its name in the menu, where its name does not say it. */
  hint(): string | undefined;
  shortcut?: string;
}

/** The words of each kind, by id. */
const WORDS: Record<string, string> = {
  text: 'editor-text',
  quote: 'editor-quotation',
  epigraph: 'editor-epigraph',
  attribution: 'editor-attribution',
  line: 'editor-verse',
  speaker: 'editor-speaker',
  direction: 'editor-direction',
  scene: 'editor-scene',
  action: 'editor-action',
  character: 'editor-character',
  dialogue: 'editor-dialogue',
  parenthetical: 'editor-parenthetical',
  transition: 'editor-transition',
  headword: 'editor-headword',
  gloss: 'editor-gloss',
  item: 'editor-list',
  numbered: 'editor-numbered-list',
  todo: 'editor-todo',
  caption: 'editor-caption',
  'table-caption': 'editor-table-caption',
  code: 'editor-code',
  break: 'editor-break',
  draft: 'editor-draft',
  foreign: 'editor-foreign',
  title: 'editor-title-of-work',
  term: 'editor-term',
  mention: 'editor-mention',
  'caption-number': 'editor-caption-number',
  highlight: 'editor-highlight',
};

const BASED_ON: Record<string, string> = {
  epigraph: 'quote',
  attribution: 'quote',
  'table-caption': 'caption',
};

const SHORTCUTS: Record<string, string> = {
  quote: keysFor('writing-quotation'),
  item: keysFor('writing-list'),
  numbered: keysFor('writing-numbered'),
  todo: keysFor('writing-todo'),
};

/** The kinds that come with the application, in the order the tools list them: the order of `families.ts`, which is the core's. */
export const CATALOGUE: KindSpec[] = Object.entries(KIND_FACTS).map(([id, facts]) => {
  const words = WORDS[id] ?? `editor-${id}`;
  return {
    id,
    family: facts.grouping === 'words' ? 'words' : 'paragraph',
    group: facts.grouping,
    ...(BASED_ON[id] ? { basedOn: BASED_ON[id] } : {}),
    ...(SHORTCUTS[id] ? { shortcut: SHORTCUTS[id] } : {}),
    label: () => t(words),
    hint: () => (has(`${words}-hint`) ? t(`${words}-hint`) : undefined),
  };
});

/** The groups of the kind menu, each with the kinds of the catalogue it shows, in order. */
export const GROUPS: { id: KindGroup; kinds: readonly string[]; label(): string }[] = [
  { id: 'text', kinds: ['text'], label: () => t('editor-kinds-text') },
  {
    id: 'quotation',
    kinds: ['quote', 'epigraph', 'attribution'],
    label: () => t('editor-kinds-quotation'),
  },
  { id: 'verse', kinds: ['line', 'speaker', 'direction'], label: () => t('editor-kinds-verse') },
  {
    id: 'script',
    kinds: ['scene', 'action', 'character', 'dialogue', 'parenthetical', 'transition'],
    label: () => t('editor-kinds-script'),
  },
  { id: 'list', kinds: ['item', 'numbered', 'todo'], label: () => t('editor-kinds-list') },
  {
    id: 'more',
    kinds: ['caption', 'table-caption', 'headword', 'gloss', 'code', 'break', 'draft'],
    label: () => t('editor-kinds-more'),
  },
  {
    id: 'words',
    kinds: ['foreign', 'title', 'term', 'mention', 'caption-number', 'highlight'],
    label: () => t('editor-kinds-words'),
  },
];

/** The group of the menu a kind of the catalogue is shown in; `more` for one that is in none. */
export function groupOf(id: string): KindGroup {
  const at = renamed(id);
  return GROUPS.find((g) => g.kinds.includes(at))?.id ?? 'more';
}

/**
 * The kinds that are written together, which the kind menu offers first
 * while the cursor is among them: lines of verse with speakers and
 * directions, the parts of a script, a headword and its gloss, a quotation
 * and what goes with it, the kinds of item.
 */
const FELLOWS: readonly (readonly string[])[] = [
  ['line', 'speaker', 'direction'],
  ['scene', 'action', 'character', 'dialogue', 'parenthetical', 'transition'],
  ['headword', 'gloss'],
  ['quote', 'epigraph', 'attribution'],
  ['item', 'numbered', 'todo'],
  ['caption', 'table-caption'],
];

/** The kind of the catalogue a kind is, or is based on (`baseOf`). */
export const catalogueKindOf = baseOf;

/**
 * The kinds written together with a kind, of the catalogue and the
 * writer's own (those based on one of them), in the catalogue's order and
 * the writer's own after; the kind itself alone where it has no fellows.
 */
export function fellowsOf(id: string, own: readonly BasedKind[] = []): string[] {
  const base = catalogueKindOf(id, own);
  const fellows = FELLOWS.find((f) => f.includes(base));
  if (!fellows) return [renamed(id)];
  return [
    ...fellows,
    ...own.filter((k) => fellows.includes(catalogueKindOf(k.id, own))).map((k) => k.id),
  ];
}

/** The kinds that are always at hand. */
export const PLAIN_KINDS: readonly string[] = ['text', 'quote', 'item', 'numbered'];

const byId = new Map(CATALOGUE.map((s) => [s.id, s]));

/** A kind of the catalogue by its id, by its old id too; nothing for a kind of the writer's own, or one that is not known. */
export function specOf(id: string): KindSpec | undefined {
  return byId.get(renamed(id));
}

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
 * The name of a kind: what the list of its document calls it, and else of
 * the catalogue by its words. One that is neither, of the writer's own that
 * was deleted since, is set as the ordinary kind, and is called so.
 */
export function kindName(id: string, own: readonly { id: string; name?: string }[] = []): string {
  const named = (one: string) =>
    nameSaid(own.find((k) => k.id === one)?.name) ?? specOf(one)?.label();
  return named(id) ?? named(ordinaryKind()) ?? '';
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
  own: readonly { id: string }[] = [],
): Record<string, string> {
  const known = Object.entries(said ?? {}).filter(
    ([, kind]) => !!specOf(kind) || own.some(({ id }) => id === kind),
  );
  return { ...Object.fromEntries(known), '0': ordinaryKind() };
}

/** The digit that gives a kind, among the keys of a type; nothing where none does. */
export function digitOfKind(
  keys: Readonly<Record<string, string>>,
  kind: string,
): string | undefined {
  const id = renamed(kind);
  return KEY_DIGITS.find((d) => keys[d] !== undefined && renamed(keys[d]) === id);
}

/** Whether a kind is at hand where nobody has said it: a plain one, and one that the project's texts use. */
export const isInHand = (project: Project, kind: string): boolean =>
  PLAIN_KINDS.includes(renamed(kind)) ||
  [...project.nodes.values()].some((node) => node.uses.some((id) => renamed(id) === renamed(kind)));

/**
 * The kinds at hand of a project, by id: the plain kinds, and every kind the
 * project's texts use, but for what the document says itself of a kind, that
 * it stands in the menu or does not (`menuSaid`); in the catalogue's
 * order, the writer's own kinds after, each once. Text is always at hand.
 */
export function inHand(project: Project, said: Readonly<Record<string, boolean>> = {}): string[] {
  const wanted = new Set<string>(PLAIN_KINDS);
  for (const node of project.nodes.values()) for (const id of node.uses) wanted.add(renamed(id));
  for (const [id, is] of Object.entries(said))
    if (is) wanted.add(renamed(id));
    else if (renamed(id) !== 'text') wanted.delete(renamed(id));
  // The plain kinds first, then the rest in the catalogue's order, then the writer's own.
  const out: string[] = PLAIN_KINDS.filter((id) => wanted.has(id));
  for (const spec of CATALOGUE)
    if (wanted.has(spec.id) && !PLAIN_KINDS.includes(spec.id)) out.push(spec.id);
  for (const kind of project.passageKinds) if (wanted.has(kind.id)) out.push(kind.id);
  return out;
}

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
 * The cues by which the editor shows the kinds of the catalogue where one
 * writes, by where they stand and their room: these are the editor's own and
 * reach no document. Whether a kind is italic, bold, in capitals or in a
 * colour is not among them: that is the design's, and shown as each
 * document's design says it (`kindsShownCss`). The style sheet of the
 * catalogue's kinds is made from them (`catalogueKindsCss`), and a kind of
 * the writer's own is set from them by `passageKindsCss`, through the kinds
 * it is based on, so that it stands as that one does. A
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
  'table-caption': { spaceBefore: '9pt', spaceAfter: '2pt' },
  code: { monospace: true, lineSpacing: 1, align: 'left', size: 10.3, indentLeft: '16.5pt' },
  break: { align: 'center', spaceBefore: '12pt', spaceAfter: '12pt', text: '* * *' },
};

/** What some kinds have on screen beyond the measures, which a kind based on them has too. */
const CUES_MORE: Record<string, string> = {
  quote: 'color: var(--ink-2);',
  caption: 'color: var(--ink-2);',
  code: 'font-variant-numeric: lining-nums; hanging-punctuation: none;',
  draft: 'color: var(--ink-3); border-left: 2px dashed var(--line-strong); padding-left: 0.8em;',
  highlight:
    'background: var(--highlight); border-radius: 2px; box-decoration-break: clone; -webkit-box-decoration-break: clone;',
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

/**
 * The cues of a kind as they come to be on screen: those of the kinds from
 * `start` on, through the catalogue and the writer's own kinds, the nearest
 * over the rest; and the kinds of the catalogue it passed through, for what
 * they have beyond the cues. A kind of the writer's own starts at what it is
 * based on; a kind of the catalogue starts at itself.
 */
function screenLook(start: string | null | undefined, own: readonly BasedKind[], self?: string) {
  const cues: Cue[] = [];
  const through = new Set<string>();
  const seen = new Set<string>(self ? [self] : []);
  let at: string | undefined = start ? renamed(start) : undefined;
  for (let depth = 0; at && depth < 8 && !seen.has(at); depth++) {
    seen.add(at);
    const catalogued = specOf(at);
    if (catalogued) {
      through.add(at);
      cues.unshift(CUES[at] ?? {});
      at = catalogued.basedOn;
      continue;
    }
    const other = own.find((k) => k.id === at);
    if (!other) break;
    at = other.basedOn ? renamed(other.basedOn) : undefined;
  }
  return { look: Object.assign({}, ...cues) as Cue, through };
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

/** The rules that set a kind on screen under its selector, from the cues it comes to and the kinds of the catalogue it passed through. */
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
    through.has('highlight') ? `background-color: ${HIGHLIGHT};` : '',
    italic ? 'font-style: italic;' : '',
    bold ? 'font-weight: bold;' : '',
    caps === 'upper' ? 'text-transform: uppercase;' : '',
    caps === 'small' ? 'font-variant: small-caps;' : '',
    colour ? `color: ${colour};` : '',
  ];
  return { block: block.join(' '), words: words.filter(Boolean).join(' ') };
}

/** The colour behind highlighted words on white paper, as `--highlight` of `app.css` comes to there. */
const HIGHLIGHT = '#fceba6';

/** The quotation marks a mentioned word stands in, in a text of this language. */
export function quotesIn(language: string | null | undefined): readonly string[] {
  const tag = (language ?? '').toLowerCase();
  const is = (known: string) =>
    tag === known.toLowerCase() || tag.startsWith(`${known.toLowerCase()}-`);
  // A tag comes after a shorter one of the same.
  return (quotes.findLast(({ languages }) => languages.some(is)) ?? quotes[0]).marks;
}

/** The selector of a kind of the writer's own, of paragraphs or of words; nothing for an id that cannot stand in one. */
function ownSelector(kind: Pick<PassageKindRecord, 'id' | 'family'>, scope = ''): string | null {
  const id = selectorId(kind.id);
  if (!id) return null;
  return kind.family === 'words'
    ? `${scope}.prose .kind[data-kind="${id}"]`
    : `${scope}.prose p[data-kind="${id}"]`;
}

/**
 * The style sheet for the kinds of the writer's own: a rule for each, on
 * `.prose p[data-kind=ID]` for a kind of paragraph and
 * `.prose .kind[data-kind=ID]` for a kind of words, from the cues of what
 * it is based on. So a kind stands where one writes as its base does; how
 * it is set, the design says (`kindsShownCss`).
 */
export function passageKindsCss(kinds: PassageKindRecord[]): string {
  const rules: string[] = [];
  for (const kind of kinds) {
    const selector = ownSelector(kind);
    if (!selector) continue;
    const { look, through } = screenLook(kind.basedOn, kinds, kind.id);
    rules.push(...kindRules(selector, kind.family, look, through));
  }
  return rules.join('\n');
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
  own: readonly Pick<PassageKindRecord, 'id' | 'family'>[],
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
    const spec = specOf(id);
    const mine = own.find((k) => k.id === id);
    const selectors = mine
      ? [ownSelector(mine, `${scope} `)]
      : spec
        ? [
            ...(spec.family === 'paragraph' ? [`${scope} .prose p[data-kind="${id}"]`] : []),
            ...(spec.family === 'words' || WORD_KINDS.includes(id)
              ? [`${scope} .prose .kind[data-kind="${id}"]`]
              : []),
          ]
        : [];
    const all = selectors.filter((one): one is string => !!one);
    if (all.length) rules.push(`${all.join(', ')} { ${declared.join(' ')} }`);
  }
  return rules.join('\n');
}

/**
 * The style sheet for the kinds of the catalogue, from their cues: a rule
 * on the paragraphs of each kind of paragraph, and on the words of each
 * kind that may stand on words (a speaker and a direction within a line
 * have the cues of their paragraphs).
 */
export function catalogueKindsCss(): string {
  const rules: string[] = [];
  for (const spec of CATALOGUE) {
    const { look, through } = screenLook(spec.id, []);
    if (spec.family === 'paragraph')
      rules.push(...kindRules(`.prose p[data-kind="${spec.id}"]`, 'paragraph', look, through));
    if (WORD_KINDS.includes(spec.id))
      rules.push(...kindRules(`.prose .kind[data-kind="${spec.id}"]`, 'words', look, through));
  }
  return rules.join('\n');
}

/**
 * Sets the kinds of the catalogue on screen: a style sheet at the end of
 * the head of the page, made once, so that it comes after `app.css` and is
 * what a rule there of the same weight would say of a kind.
 */
export function showCatalogueKinds(page: Document = document) {
  let sheet = page.getElementById('catalogue-kinds');
  if (!sheet) {
    sheet = page.createElement('style');
    sheet.id = 'catalogue-kinds';
    page.head.appendChild(sheet);
  }
  sheet.textContent = catalogueKindsCss();
}
