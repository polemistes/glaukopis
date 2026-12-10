/**
 * A document made of an element (`docs/plans/the-inbox-and-surfaces.md`,
 * stage 4): a new document whose top is the element, with all that stands
 * under it, its sources and what is known of it, and what the document it
 * stood in knew of the files its texts show. It is the one way a thing
 * becomes a document of its own: what is taken in from outside, an element
 * of a surface saved as a document, an element dropped on a folder.
 *
 * The document is named as the element is; one without a name by its first
 * words, and one without words as a document without a name is.
 */

import { makeProject } from '$lib/home/changes';
import { t } from '$lib/i18n';
import { projects } from '$lib/state/projects.svelte';
import { openProjectId, writeElsewhere } from './elsewhere';
import { makePortable, portable, type Portable } from './model/portable';
import type { Project } from './model/project.svelte';
import { blocksText, inlineText } from './model/text';
import { PROJECT } from './model/types';

/** How long a name made of the first words may be. */
const NAME_LENGTH = 60;

export interface DocumentTo {
  /** The folder the document is made in; at the top where none. */
  folder?: string | null;
  /**
   * The element is taken out of where it stood once the document is on
   * disk: it is moved. Else it is copied, and where it stood in a document,
   * the new one remembers that document as every copy does.
   */
  move?: boolean;
  /** Nothing is remembered for the undo of the list: for many made at once. */
  quiet?: boolean;
}

/** The first words of a text, cut at a word where it is long; empty where it has none. */
export function firstWords(text: string, length = NAME_LENGTH): string {
  const line = text.replace(/\s+/g, ' ').trim();
  if (line.length <= length) return line;
  const cut = line.slice(0, length + 1);
  const at = cut.lastIndexOf(' ');
  return `${(at > length / 2 ? cut.slice(0, at) : line.slice(0, length)).trimEnd()}…`;
}

/** What a document made of the one element carried is called. */
export function nameOfCarried(carried: Portable): string {
  const [element] = carried.elements;
  if (!element) return '';
  return inlineText(element.name).trim() || firstWords(blocksText(element.text));
}

/**
 * Makes a document of an element of a tree that is open, in a folder or at
 * the top, and gives the new document's id. The document is written and on
 * disk when this returns, and is not opened in the view. Where it cannot be
 * written, the failure is thrown and nothing is taken out.
 */
export async function documentOf(from: Project, id: string, to: DocumentTo = {}): Promise<string> {
  const carried = portable(from, [id], to.move ? null : openProjectId(from));
  if (id === PROJECT || carried.elements.length !== 1)
    throw new Error(t('project-send-no-element'));
  const name = nameOfCarried(carried) || t('project-untitled');
  const folder = to.folder ?? null;
  const info = to.quiet ? await projects.create(name, folder) : await makeProject(name, folder);
  await writeElsewhere(info.id, (made) =>
    makePortable(made, carried, { under: PROJECT }, info.id, { fill: true }),
  );
  if (to.move) {
    from.checkpoint();
    from.remove([id]);
    from.checkpoint();
  }
  return info.id;
}
