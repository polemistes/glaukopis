/**
 * Where what is dropped on a project from the desktop goes, and a document that is
 * dragged from the list of files. Pictures become
 * figures and files that hold tables become tables: where they were
 * dropped, in a text that is being written, or else at the end of the
 * element they were dropped on. Documents become trees of their own, under
 * the element they were dropped on, or the one in view beside them all. The
 * rest is taken into the library, and where it was dropped on an element,
 * what it is is cited at the end of its text. A clone has no text of its own
 * and nothing under it: what is dropped on one is dropped on no element.
 */

import { isDocumentPath, isPlainTextPath } from '$lib/api/imported';
import { isReadPath } from '$lib/api/ocr';
import { captionFor } from '$lib/document/captions';
import { insertFigure } from '$lib/editor/base/commands';
import { letGoAt } from '$lib/editor/base/dragged';
import { widthFor } from './model/picture-width';
import { viewsByDom } from '$lib/editor/base/ui.svelte';
import { documentsDragged } from '$lib/files/dragged';
import { isPicturePath, pictures } from '$lib/files/pictures.svelte';
import { t } from '$lib/i18n';
import type { DocumentFile } from '$lib/opened/side-api.svelte';
import { importDropped } from '$lib/references/references.svelte';
import { tablesDropped } from '$lib/tables/ask';
import type { DropEvent } from '$lib/ui/drag.svelte';
import { notify } from '$lib/ui/toast.svelte';
import type { Project } from './model/project.svelte';

/** What the view does with what was dropped. */
export interface Dropping {
  project: Project | null;
  /** Makes trees of documents, under an element, or the one in view where none is said. */
  documentsIn(files: readonly DocumentFile[], under?: string): Promise<void>;
  /** Keeps a copy of a reference that was cited in the project. */
  keep(id: string): void;
}

/**
 * What becomes a tree of its own when it is dropped on the bar over the
 * map: a document, and a PDF or a picture, whose text is read. Elsewhere a
 * PDF is taken into the library, and a picture becomes a figure.
 */
export const mapOfIt = (path: string) =>
  isDocumentPath(path) || isPlainTextPath(path) || isReadPath(path);

/** An element where something is held or let go: on its box, on it in the text, or on its row in the outline. */
export interface ElementUnder {
  id: string;
  where: 'diagram' | 'text' | 'outline';
  /** Whether it is a clone, which takes nothing. */
  clone: boolean;
}

/** The element under a point of the window: the one that lights up while files are held there, and takes them. */
export function elementUnder(project: Project, x: number, y: number): ElementUnder | null {
  const shown = document
    .elementFromPoint(x, y)
    ?.closest<HTMLElement>('[data-node], [data-section], [data-outline]');
  if (!shown) return null;
  const { node, section, outline } = shown.dataset;
  const id = node ?? section ?? outline!;
  const where = node ? 'diagram' : section ? 'text' : 'outline';
  return { id, where, clone: !!project.node(id)?.include };
}

/** Takes in files dropped from the desktop, where they were dropped. */
export async function filesDropped(event: DropEvent, into: Dropping) {
  const under = document.elementFromPoint(event.x, event.y);
  const p = into.project;
  const over = p && elementUnder(p, event.x, event.y);
  const element = over && !over.clone ? over.id : null;
  const all = event.payload.data as string[];
  const shown = all.filter(isPicturePath);
  if (shown.length && p) {
    // Pictures become figures: where they were dropped, in a text that is
    // being written; otherwise at the end of the element they were dropped on.
    const written = under?.closest('.ProseMirror.body');
    const view = written ? viewsByDom.get(written) : undefined;
    if (!view && !(element && p.node(element))) {
      notify(t('project-drop-picture'));
    } else {
      let where = view && letGoAt(view, event);
      // All are taken in first, so that they come into the text in one step of undo.
      const taken = [];
      for (const path of shown) {
        const picture = await pictures.addFile(path);
        if (picture) taken.push(picture);
      }
      p.checkpoint();
      for (const picture of taken) {
        if (view && !view.isDestroyed) {
          insertFigure(picture, where)(view.state, view.dispatch);
          where = undefined;
        } else if (element)
          p.addFigure(element, picture, widthFor(picture), captionFor(p, element, 'figure'));
      }
      p.checkpoint();
    }
  }
  // Files that hold tables become tables, in the same places.
  const body = under?.closest('.ProseMirror.body');
  const text = body ? viewsByDom.get(body) : undefined;
  const rest = await tablesDropped(
    all.filter((path) => !isPicturePath(path)),
    {
      view: text,
      at: text && letGoAt(text, event),
      project: p,
      element,
    },
  );
  // Documents become trees of their own; text without marks is one when nothing else claims it.
  const written = (path: string) => isDocumentPath(path) || isPlainTextPath(path);
  const texts = rest.filter(written);
  if (p && texts.length) {
    if (over?.clone) notify(t('project-drop-document'));
    else await into.documentsIn(texts, element ?? undefined);
  }
  const others = rest.filter((path) => !written(path));
  if (!others.length) return;
  const outcome = await importDropped(others);
  if (!outcome?.concerned?.length || !element || !p || !p.node(element)) return;
  p.checkpoint();
  p.cite(element, outcome.concerned);
  p.checkpoint();
  for (const id of outcome.concerned) into.keep(id);
  const name = p.node(element)?.title;
  const count = outcome.concerned.length;
  notify(name ? t('project-cited-in', { count, name }) : t('project-cited-in-element', { count }));
}

/** Documents of the library, dragged from the list of files: they go where one from the desktop does. */
export async function documentsDropped(event: DropEvent, into: Dropping) {
  const over = into.project && elementUnder(into.project, event.x, event.y);
  await into.documentsIn(documentsDragged(event.payload), over?.id);
}
