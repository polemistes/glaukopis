/**
 * A document made of an element (`docs/plans/the-inbox-and-surfaces.md`,
 * stage 4): a new document whose top is the element, with all that stands
 * under it, its sources and what is known of it, and what the document it
 * stood in knew of the files its texts show. It is the one way a thing
 * becomes a document of its own: what is taken in from outside, an element
 * of a surface saved as a document, an element dropped on a folder.
 *
 * The document is named as the element is, by the beginning of a name that
 * is too long for a document; one without a name by its first words, and one
 * without words as a document without a name is.
 */

import * as Y from 'yjs';
import type { ProjectInfo } from '$lib/api/projects';
import { makeProject } from './changes';
import { t } from '$lib/i18n';
import { projects } from '../projects.svelte';
import { openProjectId, writeElsewhere } from '../elsewhere';
import { makePortable, portable, type Portable, type PortableElement } from '../portable';
import { shapingOf } from '$lib/project/model/earlier/shaping';
import { TIDY } from '$lib/project/model/origins';
import type { Project } from '$lib/project/model/project.svelte';
import { blocksText, inlineText } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';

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
  /** Nothing is remembered for the undo of the list: for many made at once, and where whoever asks remembers it. */
  quiet?: boolean;
  /** It is remembered for the undo of the list, and not said there: whoever asks says that it was made. */
  unsaid?: boolean;
  /**
   * The document the element stands in, by its id, which a copy remembers:
   * said where the tree was opened only for this, and is not the one in
   * view. Where nothing is said, the document open in the view that it is.
   */
  came?: string | null;
  /** The id the document is to have, where two computers are to make the same document of the same element. */
  id?: string;
  /** The document of that id, where it is there already with nothing in it: it was begun, and could not be written. */
  begun?: ProjectInfo;
  /** The elements under the top keep the ids they had, for the same. */
  keepIds?: boolean;
  /** What is said of the elements that does not go with them, by the names it is kept under: what a document has no use for. */
  leave?: readonly string[];
  /** The associations among the elements do not go with them. */
  noLinks?: boolean;
  /**
   * The texts go as they stand, and are not read and written anew: of a document of an earlier version (`portable`). What
   * is made of them is brought into shape before it is written. Where that cannot be done it is written as it stood, so
   * that nothing of it is lost, and this fails when all is done.
   */
  asWritten?: boolean;
}

/** The elements without what is said of them under these names, at every depth. */
function without(elements: PortableElement[], leave: readonly string[]): PortableElement[] {
  return elements.map((e) => ({
    ...e,
    facts: Object.fromEntries(Object.entries(e.facts).filter(([key]) => !leave.includes(key))),
    children: without(e.children, leave),
  }));
}

/** The first words of a text, cut at a word where it is long; empty where it has none. */
export function firstWords(text: string, length = NAME_LENGTH): string {
  const line = text.replace(/\s+/g, ' ').trim();
  if (line.length <= length) return line;
  const cut = line.slice(0, length + 1);
  const at = cut.lastIndexOf(' ');
  return `${(at > length / 2 ? cut.slice(0, at) : line.slice(0, length)).trimEnd()}…`;
}

/** The most signs the core lets the name of a document have (`NAME_LIMIT` in `projects.rs`). */
const NAME_LIMIT = 200;

/**
 * A name that the core takes: what was written as a title, and not as a
 * name, is cut where it is too long for one, as the core cuts the title of
 * a document that is written (`fit_name`). The title itself is kept whole.
 */
export function fitName(title: string): string {
  const signs = [...title.replace(/\s+/g, ' ').trim()];
  if (signs.length <= NAME_LIMIT) return signs.join('');
  return `${signs
    .slice(0, NAME_LIMIT - 1)
    .join('')
    .trimEnd()}…`;
}

/** What a document made of the one element carried is called. */
export function nameOfCarried(carried: Portable): string {
  const [element] = carried.elements;
  if (!element) return '';
  return inlineText(element.name).trim() || firstWords(blocksText(element.text));
}

/**
 * Brings a document that was just made of texts of an earlier version into shape, and gives why where it cannot be: it is
 * worked out apart, and the document stays as it is then.
 */
function shapeMade(made: Project, name: string): { why: unknown } | null {
  try {
    const shaping = shapingOf(name, Y.encodeStateAsUpdate(made.doc), []);
    if (shaping) Y.applyUpdate(made.doc, shaping.change, TIDY);
    return null;
  } catch (why) {
    return { why };
  }
}

/**
 * Makes a document of an element of a tree that is open, in a folder or at
 * the top, and gives the new document's id. The document is written and on
 * disk when this returns, and is not opened in the view. Where it cannot be
 * written, the failure is thrown and nothing is taken out; and where nothing
 * was remembered of it, what was begun goes to the trash, so that no empty
 * document is left for each time it is tried.
 */
export async function documentOf(from: Project, id: string, to: DocumentTo = {}): Promise<string> {
  const came = to.came === undefined ? openProjectId(from) : to.came;
  let carried = portable(from, [id], to.move ? null : came, to.asWritten);
  if (id === PROJECT || carried.elements.length !== 1)
    throw new Error(t('project-send-no-element'));
  if (to.leave?.length) carried = { ...carried, elements: without(carried.elements, to.leave) };
  if (to.noLinks) carried = { ...carried, links: [] };
  const name = fitName(nameOfCarried(carried)) || t('project-untitled');
  const folder = to.folder ?? null;
  const info =
    to.begun ??
    (to.quiet || to.id
      ? await projects.create(name, folder, to.id)
      : await makeProject(name, folder, { quietly: to.unsaid }));
  let unshaped: { why: unknown } | null = null;
  try {
    unshaped = await writeElsewhere(info.id, (made) => {
      makePortable(made, carried, { under: PROJECT }, info.id, {
        fill: true,
        keepIds: to.keepIds,
        moved: to.move,
      });
      return to.asWritten ? shapeMade(made, name) : null;
    });
  } catch (error) {
    if (to.quiet && !to.id)
      await projects
        .remove(info.id)
        .catch((e) => console.warn('a document that was not written could not be put away', e));
    throw error;
  }
  // The day it was collected is the day of the document, where the element says one.
  const collected = carried.elements[0].facts.made;
  if (typeof collected === 'string' && collected) await projects.date(info.id, collected);
  if (unshaped) throw unshaped.why;
  if (to.move) {
    from.checkpoint();
    from.remove([id]);
    from.checkpoint();
  }
  return info.id;
}
