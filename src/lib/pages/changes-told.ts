/**
 * What a document says otherwise than its design, in words: so that the
 * writer is told what of it goes when another document type is chosen. Each
 * line is a thing and what was changed of it, by the names that the bar over
 * a page has for them: "Paragraph: Size, Line spacing".
 */

import type { DesignChanges, Margin } from '$lib/api/pages';
import { t } from '$lib/i18n';
import type { Project } from '$lib/project/model/project.svelte';
import { marginName, textName } from './told';

/** The settings of a text that the bar has names for. */
const OF_TEXT: Record<string, string> = {
  font: 'pages-font',
  size: 'pages-size',
  lineSpacing: 'pages-line-spacing',
  numbered: 'pages-number',
  sign: 'pages-number',
  width: 'pages-width',
  spaceMin: 'pages-spaces',
  spaceBest: 'pages-spaces',
  spaceMax: 'pages-spaces',
};
const SIZES: Record<string, string> = { width: 'pages-width', height: 'pages-height' };
const MARGINS: readonly string[] = ['inner', 'outer', 'top', 'foot'] satisfies Margin[];

/** A name in the path of a change, as it is; and as it stands in the path. */
export const stepOf = (step: string) => step.replace(/~1/g, '/').replace(/~0/g, '~');
export const asStep = (name: string) => name.replace(/~/g, '~0').replace(/\//g, '~1');

/** What a change is of, and what of that: nothing where the bar has no words for it. */
function told(project: Project, path: string): [of: string, what: string] | null {
  const [part, name, ...rest] = path.split('/').map(stepOf);
  const last = rest.at(-1) ?? '';
  if (part === 'styles') {
    if (rest.length !== 1 || !OF_TEXT[last]) return null;
    return [textName(project, name), t(OF_TEXT[last])];
  }
  if (part !== 'pages') return null;
  const of = name === 'text' ? t('pages-all-pages') : t('pages-title');
  if (rest.includes('boxes'))
    return SIZES[last] && !rest.includes('style') ? [t('pages-box'), t(SIZES[last])] : null;
  if (MARGINS.includes(last)) return [of, marginName(last as Margin)];
  return SIZES[last] ? [of, t(SIZES[last])] : null;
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
