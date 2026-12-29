/**
 * An image that was copied elsewhere and is pasted on the pages while nothing is written in there: in another program, as a
 * file or as an image, or in a text of Glaukopis, with its caption; a table and an equation of a text too. It is held as what
 * is copied on the pages is (`clip.svelte.ts`), and put on them as that (`copying.ts`), in the middle of what is seen of
 * the page where it gets a box of its own.
 *
 * The clipboard of the system is read by the paste that the web view makes, and for a button or a menu as it is pressed
 * (`shell/paste.ts`). It is looked at only where something may have been copied elsewhere since what is held was; and what is
 * on it is taken once (`Clip.sign`), so that what is copied on the pages after that is what is pasted. What was on it already
 * as something is copied on the pages, and was never pasted, is passed over in the same way (`copyHere`).
 */

import { DOMParser as SchemaParser } from 'prosemirror-model';
import { prosemirrorToYXmlFragment } from 'y-prosemirror';
import * as Y from 'yjs';
import type { Block } from '$lib/api/text';
import { marksHeld } from '$lib/editor/base/field-marks';
import { pictures } from '$lib/files/pictures.svelte';
import { t } from '$lib/i18n';
import { kindsAt } from '$lib/project/model/document-kinds';
import { captionSide, type BasedKind } from '$lib/project/model/families';
import { bodySchema } from '$lib/project/model/schema';
import { readBody } from '$lib/project/model/text';
import { behindDialog } from '$lib/shell/keys.svelte';
import {
  clipboardNow,
  pastedByMiddle,
  pastedPaths,
  pastedWords,
  pastesThroughGtk,
} from '$lib/shell/paste';
import { elementWith } from '../adding/picture';
import { usualAt } from '../adding/usual';
import type { Way } from '../ways';
import { clip, type ThingHeld } from './clip.svelte';
import { copyForTexts, copyWays, idOf, nameFor, thingHeld } from './copying';
import type { Lent } from './lent';

/** What was copied elsewhere, told from anything else by its sign: some blocks for each thing, once it is read. One of a text of Glaukopis is told by its id, `id`. */
interface Outside {
  sign: string;
  id?: string;
  read: () => Promise<Block[][]>;
}

/** The images of a paste. With text beside them, as when something is copied from a page of the web, the text is what was meant. */
function imagesOf(data: DataTransfer): Outside | null {
  const paths = pastedPaths(data);
  const images = [...data.files]
    .map((file, i) => ({ file, path: paths[i] ?? null }))
    .filter(({ file }) => file.type.startsWith('image/'));
  if (!images.length || pastedWords(data)) return null;
  const read = async () => {
    const all: Block[][] = [];
    for (const { file, path } of images) {
      const picture = path
        ? await pictures.addFile(path)
        : await pictures.addBlob(file, file.name || t('editor-pasted-picture'));
      if (picture) all.push(elementWith(picture).blocks);
    }
    return all;
  };
  const sign = images.map(({ file, path }) => path ?? `${file.name} ${file.size}`).join('\n');
  return { sign, read };
}

/** One image, table or equation that was copied in a text of Glaukopis, with its captions and nothing else. */
function thingOf(data: DataTransfer, own: readonly BasedKind[]): Outside | null {
  const html = data.getData('text/html');
  // Each has an id there, by which it is known from those of other programs.
  if (!html.includes('data-id="')) return null;
  const { body } = new DOMParser().parseFromString(html, 'text/html');
  const text = new Y.Doc().getXmlFragment('body');
  // Read as an editor reads what it copied itself: every space is one, and what is no word has its marks.
  const read = SchemaParser.fromSchema(bodySchema).parse(body, { preserveWhitespace: true });
  prosemirrorToYXmlFragment(marksHeld(read), text);
  const blocks = readBody(text).filter(
    (block) => block.kind !== 'paragraph' || block.content.length,
  );
  const sign = idOf(blocks);
  const isCaption = (block: Block) =>
    block.kind === 'paragraph' && captionSide(block.name, own) !== null;
  const isAlone = blocks.filter((block) => !isCaption(block)).length === 1;
  return sign && isAlone ? { sign, id: sign, read: async () => [blocks] } : null;
}

const NOTHING = { elements: [], links: [], kinds: [], passageKinds: [], references: [] };

/** What of a paste can be put on the pages, `own` being the kinds of the document that they are of; nothing of any other. */
export const outsideOf = (data: DataTransfer, own: readonly BasedKind[] = []): Outside | null =>
  thingOf(data, own) ?? imagesOf(data);

/**
 * The sign of what is on the clipboard of the system now, null where that is nothing for the pages. Nothing is told where a
 * paste alone may read it: a web view that reads it itself asks the writer first, or is refused.
 */
async function signNow(own: readonly BasedKind[]): Promise<string | null | undefined> {
  const data = pastesThroughGtk ? await clipboardNow() : null;
  return data ? (outsideOf(data, own)?.sign ?? null) : undefined;
}

/** Has what some ways lead to held, copied or cut, and `way`, the one that is taken alone, on the clipboard of the system where that is for texts too. Whether anything was held. */
export async function copyHere(
  lent: Lent,
  way: Way | null,
  ways: readonly Way[],
  cut = false,
): Promise<boolean> {
  const isThere = !!way && copyForTexts(lent, way);
  // Read at once, while the window has the keys, and not waited for.
  const older = clip.isOlder && !isThere ? signNow(kindsAt(lent.project, lent.at)) : null;
  const isHeld = await copyWays(lent, ways, cut);
  if (isHeld && older) void clip.passOver(older);
  return isHeld;
}

/** Has what was copied elsewhere held, where it is newer than what is; it comes to stand in the middle of what is seen of a page. */
export async function takeOutside(
  lent: Pick<Lent, 'project' | 'at' | 'pages' | 'middleOf'>,
  data: DataTransfer | null,
  page: number,
) {
  const { project, at } = lent;
  const found = clip.isOlder && data && outsideOf(data, kindsAt(project, at));
  clip.looked();
  if (!found || found.sign === clip.sign) return;
  const [map, size] = [await lent.pages.map(page), lent.pages.pages[page - 1]];
  const all = await found.read();
  if (!map || !size || !all.length) return;
  // One that stands in this project is a copy of that; one that was cut out of its text is the same again.
  const there = found.id ? project.whereIsThing(found.id) : null;
  const held = all.map((blocks): ThingHeld => {
    const figure = blocks.find((block) => block.kind === 'figure');
    const picture = figure && pictures.get(figure.file);
    const added = figure ? 'picture' : 'element-frame';
    const element = { id: idOf(blocks), name: nameFor(blocks), text: blocks };
    const rect = usualAt(added, map, size, lent.middleOf(page), picture);
    const own = there && thingHeld(project, there.element, there.steps, rect);
    if (own) return own;
    return {
      ...{ is: 'thing', id: idOf(blocks), element: '', within: null, box: null },
      portable: { ...NOTHING, elements: [{ ...element, facts: {}, children: [] }] },
      rect,
    };
  });
  const cut = !!found.id && !there;
  clip.hold({ all: held, from: { project, at, page }, cut, times: -1 });
  clip.seen(found.sign);
}

/** Whether what has the keys takes a paste itself. */
const isWritten = (node: Element | null) =>
  !!node?.closest('input, textarea, select, [contenteditable="true"]');

/**
 * Takes the pastes that the web view makes while the pages have the keys and nothing is written in, for as long as they
 * are shown: `paste` puts there what is held then, on the page that `page` tells. WebKit pastes where nothing can be written
 * only where `beforepaste` was cancelled. Gives what ends it.
 */
export function watchPastes(
  lent: Lent,
  isHere: () => boolean,
  page: () => number,
  paste: () => void,
): () => void {
  const isOurs = (event: Event) =>
    !event.defaultPrevented && isHere() && !isWritten(document.activeElement) && !behindDialog();
  const onbeforepaste = (event: Event) => {
    if (isOurs(event)) event.preventDefault();
  };
  const onpaste = (event: ClipboardEvent) => {
    const data = event.clipboardData;
    // The middle button puts what was last selected anywhere, which is nothing of the pages.
    if (!isOurs(event) || !data || pastedByMiddle(data)) return;
    event.preventDefault();
    event.stopPropagation();
    void takeOutside(lent, data, page()).then(paste);
  };
  window.addEventListener('beforepaste', onbeforepaste, true);
  window.addEventListener('paste', onpaste, true);
  return () => {
    window.removeEventListener('beforepaste', onbeforepaste, true);
    window.removeEventListener('paste', onpaste, true);
  };
}
