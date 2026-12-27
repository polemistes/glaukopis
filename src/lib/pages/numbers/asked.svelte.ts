/**
 * *Page numbers…* in the menu of an element: it is offered while the pages of
 * the element's document are shown, which tell here what they know of the
 * numbers of pages and how one goes to a page of them; and it asks for the
 * popover that the pages show (`PageNumbersPopover.svelte`), at the place where
 * the menu was opened.
 */

import Hash from '@lucide/svelte/icons/hash';
import { SvelteSet } from 'svelte/reactivity';
import type { NumbersTold, PageOf } from '$lib/api/pages';
import { t } from '$lib/i18n';
import type { Project } from '$lib/project/model/project.svelte';
import { pointRect, type RectLike } from '$lib/ui/floating';
import type { MenuItem } from '$lib/ui/menu.svelte';

/** Pages that are shown, as far as page numbers are concerned. */
export interface NumbersShown {
  readonly project: Project;
  /** The document, by its top. */
  readonly at: string;
  readonly pages: readonly PageOf[];
  readonly numbering: readonly NumbersTold[];
  /** The page that an element begins on, counted from 1; nothing of one that is on none. */
  pageOf(element: string): Promise<number | null>;
  /** Goes to a page of them, counted from 1. */
  go(page: number): void;
}

const shown = new SvelteSet<NumbersShown>();

/** Has pages that are shown offer *Page numbers…* for the elements of their document, as long as the component that calls it is there. */
export function tellNumbers(pages: NumbersShown) {
  $effect(() => {
    shown.add(pages);
    return () => shown.delete(pages);
  });
}

/** The pages shown of the document an element is in, the nearest document first; nothing where none are. */
function numbersShownFor(project: Project, element: string): NumbersShown | null {
  const of = [...shown].filter(
    (pages) => pages.project === project && project.tree(pages.at).sequence.includes(element),
  );
  of.sort((a, b) => project.tree(a.at).sequence.length - project.tree(b.at).sequence.length);
  return of[0] ?? null;
}

class NumbersUi {
  /** What is asked: of which element, of the pages shown, at which place on the screen. */
  asked = $state.raw<{ shown: NumbersShown; element: string; anchor: RectLike } | null>(null);
}

export const numbersUi = new NumbersUi();

/** Where the pointer was last pressed, which the popover is shown at. */
let pressed: RectLike = pointRect(0, 0);
if (typeof window !== 'undefined')
  window.addEventListener(
    'pointerdown',
    (event) => (pressed = pointRect(event.clientX, event.clientY)),
    true,
  );

/** Asks for the page numbers of an element, where pages of its document are shown. */
function askPageNumbers(project: Project, element: string) {
  const of = numbersShownFor(project, element);
  if (of) numbersUi.asked = { shown: of, element, anchor: pressed };
}

/** *Page numbers…* for the menu of one element; nothing where no pages of its document are shown. */
export function pageNumbersItem(project: Project, element: string): MenuItem | null {
  if (!numbersShownFor(project, element)) return null;
  return {
    label: t('pages-numbers-of'),
    icon: Hash,
    action: () => askPageNumbers(project, element),
  };
}
