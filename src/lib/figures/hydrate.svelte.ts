/**
 * Text that is shown and not written is made as HTML, in which a picture is
 * the name of its file, a formula what was written, words that point
 * nothing, a field what it is called and a note no number. Here they are given what they are shown
 * as, when the text has been put into the page and whenever it is put
 * there anew.
 */

import { untrack } from 'svelte';
import type { Project } from '$lib/project/model/project.svelte';
import { refForm } from '$lib/project/model/text';
import type { Says } from '$lib/api/text';
import { showWords } from './counted';
import { fieldShown, showField } from './fields';
import { showFormula } from './math.svelte';
import { numbering, pointerShown, topOf } from './numbering.svelte';
import { layRow } from './row';
import { pictures, showPicture } from '$lib/files/pictures.svelte';
import { dress } from './table-look';
import { NO_NOTES_BEFORE, numberNotes } from '$lib/project/model/note-numbers';
import { usualOf } from './placing';
import { showPlacing } from './views.svelte';

export interface Shown {
  /** What was put into the element: given anew, its content is seen to anew. */
  html: string;
  project: Project;
  /** The element whose text it is, by which what stands in it is numbered. */
  element: string;
  /** The element in view, in whose document it is numbered; the tree under the project the element stands in, where none is given. */
  at?: string;
}

function fill(root: HTMLElement, shown: Shown) {
  for (const el of root.querySelectorAll<HTMLElement>('[data-math]')) {
    showFormula(el, el.dataset.math ?? '', el.hasAttribute('data-display'));
  }
  for (const img of root.querySelectorAll<HTMLImageElement>('img[data-picture]')) {
    const [hash, extension] = (img.dataset.picture ?? '').split('.');
    showPicture(img.parentElement, img, pictures.of(hash, extension ?? ''));
  }

  // The numbers, what the document calls things, and where they stand.
  // That the element is there, not what it is: what it has is filled in
  // anew when it is shown anew, and its numbers are followed on their own.
  // The notes of what is no element are numbered from one.
  if (!untrack(() => shown.project.node(shown.element))) {
    numberNotes(root, NO_NOTES_BEFORE);
    return;
  }
  const at = shown.at ?? topOf(shown.project, shown.element);
  const design = numbering.shown(shown.project, at);
  for (const [selector, kind] of [
    ['figure.figure', 'figure'],
    ['figure.tabular', 'table'],
    ['.equation', 'equation'],
  ] as const) {
    for (const el of root.querySelectorAll<HTMLElement>(selector)) {
      showPlacing(
        el,
        {
          align: el.dataset.align,
          flow: el.dataset.flow,
          width: el.dataset.width ?? el.querySelector<HTMLElement>('.picture')?.dataset.width,
        },
        usualOf(design, kind),
        kind,
      );
    }
  }
  const numbers = numbering.of(shown.project, at);
  const within = numbers.within.get(shown.element);
  // The notes of an element that is not in the document are numbered from one.
  numberNotes(
    root,
    { ...numbers.counted, ...(within?.notes ?? NO_NOTES_BEFORE) },
    shown.project.passageKinds,
  );
  // Their lines, as the design has them; and what stands beside each other, with captions among it.
  for (const table of root.querySelectorAll<HTMLElement>('figure.tabular')) dress(table, design);
  root.querySelectorAll('.row-of').forEach(layRow);
  let counts = 0;
  for (const el of root.querySelectorAll<HTMLElement>('[data-field]')) {
    const { field: says, of, before, after } = el.dataset;
    const field = { says: says as Says, of, before, after };
    const nth = field.says === 'count' ? counts++ : 0;
    showField(el, fieldShown(field, within, nth, { project: shown.project, at }));
  }
  for (const el of root.querySelectorAll<HTMLElement>('[data-crossref]')) {
    const pointed = numbers.byId.get(el.dataset.crossref ?? '');
    const shown = pointerShown(pointed, refForm(el.dataset.form));
    showWords(el, shown.text ? shown : { text: '?' });
    el.classList.toggle('missing', !shown.text);
  }
}

/** For an element whose content is made of `blocksHtml`. */
export function hydrate(node: HTMLElement, shown: Shown) {
  let stop = () => {};
  const begin = (now: Shown) => {
    stop();
    // What is read while filling is followed: a picture or a formula that
    // comes later is put in when it comes, and a number that changes is changed.
    stop = $effect.root(() => {
      $effect(() => fill(node, now));
    });
  };
  begin(shown);
  return {
    update: begin,
    destroy: () => stop(),
  };
}
