/**
 * Text that is shown and not written is made as HTML, in which a picture is
 * the name of its file, a formula what was written, words that point
 * nothing and a note no number. Here they are given what they are shown
 * as, when the text has been put into the page and whenever it is put
 * there anew.
 */

import { untrack } from 'svelte';
import type { Project } from '$lib/project/model/project.svelte';
import { refForm } from '$lib/project/model/text';
import { showFormula } from './math.svelte';
import { numbering, pointerText, topOf } from './numbering.svelte';
import { pictures, showPicture } from './pictures.svelte';
import { dress } from '$lib/tables/look';
import { NO_NOTES_BEFORE, numberNotes } from '$lib/editor/notes';
import { figureNumbered } from '$lib/editor/schema';
import { usualOf } from './placing';
import { figureLabel, showPlacing } from './views.svelte';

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
  const format = numbering.formatOf(shown.project, at);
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
        usualOf(format, kind),
        kind,
      );
    }
  }
  const numbers = numbering.of(shown.project, at);
  const counting = numbering.countingOf(shown.project, at);
  const within = numbers.within.get(shown.element);
  // The notes of an element that is not in the document are numbered from one.
  numberNotes(root, within?.notes ?? NO_NOTES_BEFORE);
  root.querySelectorAll<HTMLElement>('figure.figure').forEach((figure, i) => {
    const said = figure.querySelector<HTMLElement>('figcaption');
    if (!said) return;
    const label = figureLabel(
      figureNumbered(figure),
      within?.figure[i] ?? null,
      !figure.classList.contains('uncaptioned'),
      counting,
    );
    if (label) said.dataset.label = label;
    else delete said.dataset.label;
  });
  root.querySelectorAll<HTMLElement>('figure.tabular').forEach((table, i) => {
    // Its lines, and where what is said of it stands, as the format has them.
    dress(table, format);
    const said = table.querySelector<HTMLElement>('figcaption');
    if (!said) return;
    const label = figureLabel(
      !table.hasAttribute('data-unnumbered'),
      within?.table[i] ?? null,
      !table.classList.contains('uncaptioned'),
      counting,
      'table',
    );
    if (label) said.dataset.label = label;
    else delete said.dataset.label;
  });
  root.querySelectorAll<HTMLElement>('.equation').forEach((equation, i) => {
    const number = within?.equation[i] ?? null;
    if (number && equation.hasAttribute('data-numbered'))
      equation.dataset.number = `${counting.before}${number}${counting.after}`;
    else delete equation.dataset.number;
  });
  for (const el of root.querySelectorAll<HTMLElement>('[data-crossref]')) {
    const text = pointerText(
      numbers.byId.get(el.dataset.crossref ?? ''),
      refForm(el.dataset.form),
      counting,
    );
    el.textContent = text || '?';
    el.classList.toggle('missing', !text);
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
