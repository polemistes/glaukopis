/**
 * What a document says otherwise than its design, in words: so that the
 * writer is told what of it goes when another document type is chosen. Each
 * line is a thing and what was changed of it, by the names that the panel beside
 * the pages has for them: "Paragraph: Size, Line spacing".
 */

import type { DesignChanges } from '$lib/api/pages';
import { fromStep } from '$lib/project/model/design-paths';
import { nameTold } from '$lib/fonts/design-names';
import { levelsAt, type Levels } from '$lib/document/levels';
import { t } from '$lib/i18n';
import { settingName as numberingSetting } from '$lib/numberings/names';
import type { Project } from '$lib/project/model/project.svelte';
import { BY_BOX } from './adjusting';
import { GROUPS, settingName, type Kind } from './everything/groups';
import { designName } from './names';
import { namesOf, SETTINGS } from './everything/settings';
import { textName, type About } from './told';

/** What the settings of a thing of some kind are called, by the names that the design has for them. */
const names = new Map<Kind, Map<string, string>>();
function nameIn(kind: Kind, said: string): string | null {
  let known = names.get(kind);
  if (!known) {
    known = new Map();
    const all = GROUPS[kind].flatMap(([, ...settings]) => settings).map((id) => SETTINGS[id]);
    // One that says this and nothing else comes before one that says several things at once.
    for (const one of [...all].sort((a, b) => namesOf(a).length - namesOf(b).length))
      for (const name of namesOf(one)) if (!known.has(name)) known.set(name, one.id);
    names.set(kind, known);
  }
  const id = known.get(said);
  return id === undefined ? null : settingName(id, kind);
}

/** What a text is whose style has a name, as far as what can be said of it goes. */
function kindOfStyle(style: string): Kind {
  const [first] = style.split('-');
  if (first === 'figure') return 'picture';
  if (first === 'table') return 'table';
  if (first === 'heading') return 'heading';
  if (first === 'contents' || first === 'list') return 'entry';
  return first === 'equation' ? 'formula' : 'paragraph';
}

/** What may be said of a box that is not the text's, by what it may be. */
const BOXES: readonly Kind[] = ['box', 'picture-box'];

/**
 * What is said of a level or an other part (`PartSaid` of the core), by the words that *Levels* has for it; `heading`
 * and `byline` are the styles of its name and of the line of its authors.
 */
const OF_PART: Readonly<Record<string, string>> = {
  called: 'levels-line-called',
  like: 'levels-line-like',
  numbered: 'levels-line-numbered',
  again: 'levels-line-again',
  named: 'levels-line-named',
  together: 'levels-line-together',
  after: 'levels-line-after',
  text: 'levels-line-text',
  heading: 'levels-look-name',
  authors: 'adjust-authors',
  byline: 'adjust-authors',
};

/** What is said of a kind besides how it looks, by the words that the rows have; it is called and based on what its type says. */
const OF_KIND: Readonly<Record<string, string>> = {
  begins: 'editor-kind-begins',
  printed: 'editor-kind-printed',
  asWritten: 'editor-kind-as-written',
  menu: 'editor-kind-menu',
  wordsMenu: 'editor-kind-words-menu',
};

/** What is said of the numbers of pages (`PageNumbers`), by the words that their rows have. */
const OF_NUMBERS: Readonly<Record<string, string>> = {
  shown: 'pages-numbers-shown',
  counted: 'pages-numbers-counted',
  from: 'pages-numbers-first',
  written: 'pages-numbers-written',
};

/** What a change is of, and what of that: nothing where there are no words for it. */
function told(
  about: Pick<About, 'project' | 'at'>,
  levels: () => Levels,
  path: string,
  value: unknown,
): [of: string, what: string] | null {
  const [part, name, ...rest] = path.split('/').map(fromStep);
  const last = rest.at(-1) ?? '';
  const pair = (of: string, what: string | null): [string, string] | null =>
    what === null ? null : [of, what];
  switch (part) {
    case 'styles':
      return rest.length === 1
        ? pair(textName(about, name), nameIn(kindOfStyle(name), last))
        : null;
    case 'pages': {
      const within = rest[0] === 'left' ? rest.slice(1) : rest;
      const of = name === 'text' ? t('pages-all-pages') : t('pages-title');
      // A design that is all the document's own, or a page laid by hand.
      if (!within.length) return [t('pages-title'), designName(name, calledOf(value))];
      if (within[0] !== 'boxes') return within.length === 1 ? pair(of, nameIn('page', last)) : null;
      const [, box, setting, ...further] = within;
      if (setting === undefined && box === 'notes')
        return [t('adjust-group-notes'), settingName('notesAt')];
      // One that was added to those pages, or taken from them.
      if (setting === undefined) return pair(of, box === undefined ? null : t('pages-box'));
      if (further.length) return null;
      if (box === 'text') return pair(of, nameIn('text-box', setting));
      if (setting === 'carries') return [t('pages-box'), t('pages-carries')];
      if (setting === 'adds') return [t('pages-box'), t('pages-add-pages')];
      return pair(
        t('pages-box'),
        BOXES.map((kind) => nameIn(kind, setting)).find((name) => name) ?? null,
      );
    }
    case 'notes':
    case 'contents':
      return pair(t(`adjust-group-${part}`), nameIn('document', `${part}/${name}`));
    case 'numberings':
      return pair(t('numberings-title'), rest.length ? numberingSetting(rest[0]) : null);
    case 'uses':
      return pair(
        usedBy(about.project, levels, name),
        last ? nameIn('element', `uses/${last}`) : settingName('usesPage'),
      );
    case 'parts':
      return pair(levels().called(name), last in OF_PART ? t(OF_PART[last]) : null);
    case 'levels':
      return [t('pages-whole-document'), t('levels-title')];
    case 'others':
      return [t('pages-whole-document'), t('levels-others')];
    case 'numbering':
      // Said to be nothing, all that the type says there is let go of: whether they are shown among it.
      return pair(t('pages-numbers'), t(OF_NUMBERS[last] ?? OF_NUMBERS.shown));
    case 'captions': {
      const id = `caption${name.charAt(0).toUpperCase()}${name.slice(1)}`;
      return pair(t('adjust-group-captions'), id in SETTINGS ? settingName(id) : null);
    }
    case 'spine':
      return pair(t('adjust-panel-spine'), nameIn('document', `spine/${name}`));
    case 'keys':
      return [t('editor-paragraph-kind'), t('editor-kind-key')];
    case 'kinds':
      return last in OF_KIND ? [textName(about, name), t(OF_KIND[last])] : null;
    case 'ordinary':
      return [t('pages-whole-document'), t('pages-ordinary')];
    case 'colours':
    case 'fonts':
      return [settingName(part), nameTold(name)];
    case 'single':
    case 'firstLeft':
    case 'boundRight':
      return [t('pages-whole-document'), settingName(part)];
    default:
      return null;
  }
}

/** What the writer calls a design of pages, by all that is said of it. */
const calledOf = (said: unknown): string | undefined => {
  const name = (said as { name?: unknown } | null | undefined)?.name;
  return typeof name === 'string' ? name : undefined;
};

/** What has the pages that are said to be of a design: all elements or those so deep, a level or an other part by what it is called, or one element. */
function usedBy(project: Project, levels: () => Levels, name: string): string {
  if (name.startsWith('#')) return project.node(name.slice(1))?.title || t('project-untitled');
  return /^(all|level-\d+)$/.test(name) ? t('adjust-group-pages') : levels().called(name);
}

/**
 * The changes in words, a line for each thing that something was changed of; those that have no words are told of
 * together, last. `at` is the element whose document they are said in, or is over what they are said in.
 */
export function changesTold(project: Project, at: string, changes: DesignChanges): string[] {
  let known: Levels | undefined;
  const levels = () => (known ??= levelsAt(project, at));
  const things = new Map<string, Set<string>>();
  let others = false;
  for (const [path, value] of Object.entries(changes)) {
    // A box lets go of what is said of all texts like that in it, and that is told of them.
    if (value === null && BY_BOX.test(path)) continue;
    const one = told({ project, at }, levels, path, value);
    if (!one) others = true;
    else things.set(one[0], (things.get(one[0]) ?? new Set()).add(one[1]));
  }
  const lines = [...things].map(([of, what]) =>
    t('pages-changed', { of, what: [...what].join(', ') }),
  );
  return others ? [...lines, t('pages-changed-others')] : lines;
}
