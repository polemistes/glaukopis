/**
 * The tools of pictures in the menu of elements, in any tree (stage 8 of
 * `docs/plans/a-general-writing-program.md`): in the menu of an element in
 * the diagram, the text and the surface of a project, and in Snippets' menu
 * of what is selected. Each is offered where it applies to what is chosen:
 *
 * - **Edit**, on one picture of pixels: it opens in the image editor of a side;
 * - **Without its details**, on one picture: a copy without what it says of
 *   itself takes its place;
 * - **Read the text**, where the texts hold pictures, at any depth;
 * - **Make text of it**, where pictures are among what is chosen or under it;
 * - **Make a PDF**, on one group (an element with elements under it);
 * - **Split the pages…**, on one stack that holds pictures of pixels;
 * - **Pages to Snippets…**, on one element whose text holds a PDF;
 * - the pictures themselves opened in another program, copied, shown in
 *   their folder (`files/outward.ts`).
 */

import BookImage from '@lucide/svelte/icons/book-image';
import Columns2 from '@lucide/svelte/icons/columns-2';
import Eraser from '@lucide/svelte/icons/eraser';
import FileText from '@lucide/svelte/icons/file-text';
import Layers from '@lucide/svelte/icons/layers';
import Pencil from '@lucide/svelte/icons/pencil';
import ScanText from '@lucide/svelte/icons/scan-text';
import * as Y from 'yjs';
import { fileWithoutDetails } from '$lib/api/files';
import { outwardItems } from '$lib/files/outward';
import { files } from '$lib/files/store.svelte';
import { t } from '$lib/i18n';
import { isUnlisted } from '$lib/project/elsewhere';
import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { notifyError, notifyOk } from '$lib/ui/toast.svelte';
import { fileEnding } from '$lib/util/file-name';
import { pdfPages } from '$lib/notebook/pdf-pages.svelte';
import { bookItemsIn, bookMaking, makeTextOf } from './book.svelte';
import { canEditImage, snippetImageEdit } from './edit-image.svelte';
import { heldPicturesIn, isGroup, picturesIn, pixelPicturesIn } from './elements';
import { intoLibraryOf } from './library';
import { imageReading } from './reading.svelte';
import { splitPages } from './split-pages.svelte';

/** The PDFs an element's text holds as files, by their hashes, each once. */
export function pdfsOf(project: Project, id: string): string[] {
  const out: string[] = [];
  const visit = (parent: Y.XmlElement | Y.XmlFragment) => {
    for (const child of parent.toArray()) {
      if (!(child instanceof Y.XmlElement)) continue;
      if (child.nodeName === 'file') {
        const hash = child.getAttribute('hash') as unknown;
        const extension = child.getAttribute('extension') as unknown;
        if (typeof hash === 'string' && hash && String(extension).toLowerCase() === 'pdf')
          if (!out.includes(hash)) out.push(hash);
      } else visit(child);
    }
  };
  const body = project.fragment(id, 'body');
  if (body) visit(body);
  return out;
}

/** A copy of a picture without what it says of itself takes its place in the element. */
export async function withoutDetails(project: Project, id: string) {
  const picture = project.pictureOf(id);
  if (!picture) return;
  try {
    const made = await fileWithoutDetails(picture.hash);
    if (made.hash === picture.hash) {
      notifyOk(t('notebook-without-details-nothing'));
      return;
    }
    await intoLibraryOf(project, [made.hash]);
    if (project.closed) return;
    project.checkpoint();
    project.setPicture(id, { hash: made.hash, extension: fileEnding(made.name), name: made.name });
    project.checkpoint();
    // The copy is in Files where the picture is.
    void files.reload();
    notifyOk(
      t(isUnlisted(project) ? 'notebook-without-details-done' : 'pictures-without-details-done', {
        name: made.name,
      }),
    );
  } catch (error) {
    notifyError(t('notebook-without-details-failed'), error);
  }
}

/** Whether one of the long runs of pictures goes on: no other is begun. */
function busy(): boolean {
  return imageReading.busy || bookMaking.busy || splitPages.busy;
}

/** The tools of pictures for what is chosen, where any applies; nothing where none does. */
export function pictureItems(project: Project, ids: readonly string[]): MenuItem[] {
  const items: MenuItem[] = [];
  // Not on the top of a tree, which holds all of it: what it offers would be read through every element.
  if (ids.includes(PROJECT)) return items;
  const one = ids.length === 1 ? ids[0] : null;
  if (one && canEditImage(project, one))
    items.push({
      label: t('notebook-edit-image'),
      icon: Pencil,
      disabled: snippetImageEdit.busy,
      action: () => snippetImageEdit.begin(project, one),
    });
  if (one && project.pictureOf(one))
    items.push({
      label: t('notebook-without-details'),
      icon: Eraser,
      action: () => void withoutDetails(project, one),
    });
  const held = heldPicturesIn(project, ids);
  if (held.length)
    items.push({
      label: t('notebook-read-text'),
      icon: ScanText,
      disabled: busy(),
      action: () => void imageReading.read(project, held),
    });
  if (picturesIn(project, ids).length)
    items.push({
      label: t('notebook-make-text'),
      icon: FileText,
      disabled: busy(),
      action: () => void makeTextOf(project, ids),
    });
  // A PDF of a group is offered where anything under it makes a page: a picture, or a text with words.
  if (one && isGroup(project, one) && bookItemsIn(project, [one]).length)
    items.push({
      label: t('notebook-make-pdf'),
      icon: BookImage,
      disabled: busy(),
      action: () => void bookMaking.make(project, one),
    });
  // The pages of a stack of pictures cut in two, in a new stack beside it (record 0137; the plan of
  // the surface anew, part 6): one stack that holds pictures of pixels, never a picture, pictures
  // chosen or a folder; pictures chosen loose are made a stack first.
  if (one && isGroup(project, one) && pixelPicturesIn(project, [one]).length)
    items.push({
      label: t('notebook-split-pages'),
      icon: Columns2,
      disabled: busy(),
      action: () => void splitPages.ask(project, ids),
    });
  const pdf = one ? pdfsOf(project, one)[0] : undefined;
  if (pdf)
    items.push({
      label: t('notebook-pages-to-snippets'),
      icon: Layers,
      action: () => void pdfPages.ask(pdf),
    });
  // The pictures themselves, out of Glaukopis: opened in another program, copied, shown in their folder.
  if (held.length)
    items.push(
      { kind: 'separator' },
      ...outwardItems(held, t('files-copy-images', { count: held.length })),
    );
  return items;
}
