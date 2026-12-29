/**
 * Elements that are copied, as other programs take them: the name of each as a heading, by how deep it stands, and its
 * text as what is copied from the text is (`editor/clipboard.ts`), with all that is under it, in the order of the text.
 * In Glaukopis they are pasted as the elements themselves (`clipboard.svelte.ts`).
 *
 * It is made after the key has been answered, a little at a time, so that the window waits for no branch however large.
 */

import type { Node } from 'prosemirror-model';
import { filesCopied } from '$lib/api/clipboard';
import type { OwnKind } from '$lib/api/documents';
import { documents } from '$lib/document/documents.svelte';
import { copiedInParts } from '$lib/editor/clipboard';
import { inSchema, pointedAt, seenIn, textRead } from '$lib/editor/copied-texts';
import { imagesIn } from '$lib/figures/copied-images';
import { t } from '$lib/i18n';
import { putWritten } from '$lib/references/copying';
import type { Written } from '$lib/references/written';
import { notifyOk } from '$lib/ui/toast.svelte';
import { clipboard, copyElements, cutElements } from './clipboard.svelte';
import { kindsAt } from './model/document-kinds';
import { kindHere, ordinaryKind } from './model/families';
import type { Project } from './model/project.svelte';
import { bodySchema } from './model/schema';

/** So long is worked at a time, in milliseconds, before the window has its turn. */
const AT_A_TIME = 12;

/** So many paragraphs are written at a time, or a few more, up to one of running text. */
const PART = 16;

/** Lets the window have its turn where it has waited long enough. */
function turns(): () => Promise<void> {
  let since = performance.now();
  return async () => {
    if (performance.now() - since < AT_A_TIME) return;
    await new Promise((done) => setTimeout(done));
    since = performance.now();
  };
}

/** The elements given and all that is under each, in the order of the text, or each as it was given (`asGiven`). */
function withAllUnder(project: Project, tops: readonly string[], asGiven: boolean): string[] {
  const { children, sequence } = project.tree();
  const chosen = new Set(tops);
  const all: string[] = [];
  const add = (id: string) => {
    all.push(id);
    children.get(id)?.forEach(add);
  };
  (asGiven ? tops : sequence.filter((id) => chosen.has(id))).forEach(add);
  return all;
}

/**
 * Elements, which are none under another of them, as words and as HTML. `at` is what their document is seen from, by
 * which they are numbered and set.
 */
export async function elementsWritten(
  project: Project,
  at: string,
  tops: readonly string[],
  asGiven = false,
): Promise<Written> {
  const turn = turns();
  const { depth } = project.tree();
  const over = depth.get(at) ?? 0;
  const fields = new Map<Node, string>();
  const headings = new Map<Node, number>();
  const blocks: Node[] = [];
  /** Of each of them the kinds of the document that its element is of. */
  const kindsOf = new Map<Node, readonly OwnKind[]>();
  for (const id of withAllUnder(project, tops, asGiven)) {
    await turn();
    const own = kindsAt(project, id);
    const name = textRead(project, at, id, 'title', fields)?.firstChild;
    if (name?.content.size) {
      const line = bodySchema.nodes.paragraph.create(null, inSchema(bodySchema, name.content));
      headings.set(line, Math.max(1, (depth.get(id) ?? 1) - over));
      kindsOf.set(line, own);
      blocks.push(line);
    }
    const text = textRead(project, at, id, 'body', fields);
    if (text && (text.childCount > 1 || text.firstChild?.content.size || text.firstChild?.isLeaf))
      text.forEach((block) => {
        kindsOf.set(block, own);
        blocks.push(block);
      });
  }
  // Nothing may have asked for it where no text is shown.
  await documents.shownFor(project, at);
  const written = copiedInParts({
    ...seenIn(project, at),
    pointed: pointedAt(project, at),
    field: (one) => fields.get(one) ?? '',
    headings,
    image: await imagesIn(blocks),
  });
  /** The kinds that what is written of a part goes by: no part has something of two documents that have others. */
  let own: readonly OwnKind[] = [];
  /** Whether a paragraph may go on what stands before it: a point of a list, a line of code, what someone says. */
  const goesOn = ({ type, attrs }: Node) =>
    type.name === 'paragraph' && kindHere(String(attrs.kind), own) !== ordinaryKind();
  let part: Node[] = [];
  for (const block of blocks) {
    const its = kindsOf.get(block)!;
    if (part.length && (its !== own || (part.length >= PART && !goesOn(block)))) {
      written.add(part, own);
      part = [];
      await turn();
    }
    own = its;
    part.push(block);
  }
  written.add(part, own);
  return written.whole();
}

/** Rises with every copy that is made in the window: what is still being made of one before is not put on the clipboard. */
let copies = 0;
const other = () => void copies++;
for (const event of ['copy', 'cut']) window.addEventListener(event, other, true);
filesCopied.addEventListener('copy', other);

/** Gives elements that are held to other programs. */
export function giveOut(project: Project, at: string, tops: readonly string[], asGiven = false) {
  const mine = ++copies;
  const written = elementsWritten(project, at, tops, asGiven).then((made) => {
    if (mine !== copies) throw new Error('something else was copied since');
    return made;
  });
  putWritten(written).then(
    // Told as a copy of the page is, which this is none of.
    () => filesCopied.dispatchEvent(new Event('copy')),
    (error) => {
      if (mine === copies) console.warn('the elements were not put on the clipboard', error);
    },
  );
}

/**
 * Holds elements of a document, each with all under it, copied or cut, to be pasted as the elements they are, gives them
 * to other programs, and says how many there are.
 */
export function holdElements(project: Project, at: string, ids: string[], cut = false) {
  const n = cut ? cutElements(project, ids) : copyElements(project, ids);
  if (!n) return;
  giveOut(project, at, clipboard.held!.ids);
  notifyOk(t(cut ? 'diagram-cut' : 'diagram-copied', { count: n }));
}
