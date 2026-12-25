/**
 * What a document says otherwise than its design, in words: so that the
 * writer is told what of it goes when another document type is chosen. Each
 * line is a thing and what was changed of it, by the names that the panel beside
 * the pages has for them: "Paragraph: Size, Line spacing".
 */

import type { DesignChanges } from '$lib/api/pages';
import { fromStep } from '$lib/document/design-paths';
import { t } from '$lib/i18n';
import type { Project } from '$lib/project/model/project.svelte';
import { GROUPS, settingName, type Kind } from './everything/groups';
import { namesOf, SETTINGS } from './everything/settings';
import { textName } from './told';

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

/** What a change is of, and what of that: nothing where there are no words for it. */
function told(project: Project, path: string): [of: string, what: string] | null {
  const [part, name, ...rest] = path.split('/').map(fromStep);
  const last = rest.at(-1) ?? '';
  const pair = (of: string, what: string | null): [string, string] | null =>
    what === null ? null : [of, what];
  switch (part) {
    case 'styles':
      return rest.length === 1
        ? pair(textName(project, name), nameIn(kindOfStyle(name), last))
        : null;
    case 'pages': {
      const within = rest[0] === 'left' ? rest.slice(1) : rest;
      const of = name === 'text' ? t('pages-all-pages') : t('pages-title');
      if (within[0] !== 'boxes') return within.length === 1 ? pair(of, nameIn('page', last)) : null;
      const [, box, setting, ...further] = within;
      if (setting === undefined && box === 'notes')
        return [t('adjust-group-notes'), settingName('notesAt')];
      if (further.length || setting === undefined) return null;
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
    case 'lines':
      return pair(t(`adjust-group-${part}`), nameIn('document', `${part}/${name}`));
    case 'uses':
      return pair(t('adjust-group-pages'), nameIn('element', `uses/${last}`));
    case 'parts':
      return pair(
        t('pages-thing-heading'),
        last === 'numbered' ? settingName('number') : nameIn('element', `parts/${last}`),
      );
    case 'keys':
      return [t('editor-paragraph-kind'), t('editor-kind-key')];
    case 'kinds':
      return last === 'begins' || last === 'menu'
        ? [textName(project, name), t(`editor-kind-${last}`)]
        : null;
    case 'colours':
    case 'fonts':
      return [settingName(part), name];
    case 'divisions':
    case 'single':
    case 'firstLeft':
    case 'boundRight':
      return [t('pages-whole-document'), settingName(part)];
    default:
      return null;
  }
}

/** The changes in words, a line for each thing that something was changed of; those that have no words are told of together, last. */
export function changesTold(project: Project, changes: DesignChanges): string[] {
  const things = new Map<string, Set<string>>();
  let others = false;
  for (const path of Object.keys(changes)) {
    const one = told(project, path);
    if (!one) others = true;
    else things.set(one[0], (things.get(one[0]) ?? new Set()).add(one[1]));
  }
  const lines = [...things].map(([of, what]) =>
    t('pages-changed', { of, what: [...what].join(', ') }),
  );
  return others ? [...lines, t('pages-changed-others')] : lines;
}
