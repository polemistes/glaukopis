/**
 * The door of the pages: all that the rest of the window may use of them, with
 * a sentence for each. Nobody outside this folder takes anything from another
 * file in it, but from the small door, `before.ts`, which loads none of the
 * pages; `door.test.ts` holds it so.
 */

// ---- the pages shown ----

/**
 * The pages of a document in a side, with all that is done on them. What
 * holds it asks it for the page in view, the zoom and the like, by the
 * functions it exports.
 */
export { default as PagesView } from './PagesView.svelte';
/** What the bar of a side has while the pages are shown in it: it reads the view, and acts on it. */
export { default as PagesTools } from './PagesTools.svelte';
/** The window of its own that the pages are shown in, where there is one: what it shows, and that a side's pages are taken out into it. */
export { pagesApart } from './window/apart.svelte';
/** Hears what that window asks of this one, while the component that calls it is there. */
export { hearPagesWindow } from './window/asked.svelte';

// ---- to the pages, and from them to the text ----

/** Shows on its page a letter of the text of a side, in the pages wherever they are shown. */
export { showOnPage } from './going.svelte';
/** Shows a part of a page in a side, marked for a moment, as a box that is too full. */
export { showPagePart } from './going.svelte';
/** Shows in the text what stands on a page. */
export { showInText } from './going.svelte';
/** Turns a side from its text to its pages, and back, each at the place where the other was read. */
export { readInText, readOnPage } from './going.svelte';
/** What the text of an element is asked to show from the pages; it is taken by the text that shows it. */
export { takeForText, wantInText, type WantedInText } from './going.svelte';
/** Shows the levels and the other parts of a document beside its pages. */
export { levelsOnPages } from './levels/asked.svelte';
/** Opens the choosing of a document type on the pages, where each type is seen as a page of the document. */
export { chooseOnPages } from './choosing/asked.svelte';

// ---- for the list of a project ----

/** On which page each element has its box, as the pages that are shown tell it. */
export { boxedPages } from './boxes/in-the-list.svelte';
/** *Page numbers…* for the menu of an element, while the pages of its document are shown. */
export { pageNumbersItem } from './numbers/asked.svelte';

// ---- without the pages being shown ----

/** What the pages of a document are asked for with: the same for those that are shown, printed and written as a file. */
export { pagesRequest } from './request';
/** What there is to know of the pages of a document, in words. */
export { remarksOf } from './remarks';
/** What an element is called, and a page, as the pages call them. */
export { elementName, pageName } from './told';
/** Where on its page something stands that is not as it should be. */
export { troubleArea } from './told/areas';
/** A part of a page, in points from its top left corner. */
export type { Area } from './ways';
/** What is said of a kind of paragraph besides how it looks, in rows: what one begins with, its key, and whether it stands in the menu. */
export { default as KindRows } from './kinds/KindRows.svelte';
/** The types to choose among, each as a page of a document, and what is chosen among them, for a window that has them by themselves. */
export { default as ChoosingTypes } from './choosing/Choosing.svelte';
export { Choosing } from './choosing/choosing-types.svelte';
/** Chooses a document type, after telling the writer what was said on the pages and goes with the type there was. */
export { chooseTypeTold } from './choosing/chosen';
