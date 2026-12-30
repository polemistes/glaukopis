<script lang="ts">
  import { select as selectPlace, spotAt } from '$lib/editor/base/places';
  import { notify } from '$lib/ui/toast.svelte';
  import { canPaste, pasteElements, pastesUnderItself } from '$lib/project/clipboard.svelte';
  import { holdElements } from '$lib/project/copied-out';
  import { TextSelection } from 'prosemirror-state';
  import type { EditorView } from 'prosemirror-view';
  import { flushSync, onDestroy, onMount, tick, untrack } from 'svelte';
  import { holdPlace, keepPlace, placeIn } from './place';
  import { prosemirrorToYXmlFragment } from 'y-prosemirror';
  import BookOpen from '@lucide/svelte/icons/book-open';
  import ChevronsDownUp from '@lucide/svelte/icons/chevrons-down-up';
  import ChevronsUpDown from '@lucide/svelte/icons/chevrons-up-down';
  import FoldVertical from '@lucide/svelte/icons/fold-vertical';
  import MapIcon from '@lucide/svelte/icons/map';
  import UnfoldVertical from '@lucide/svelte/icons/unfold-vertical';
  import Merge from '@lucide/svelte/icons/merge';
  import SplitSquareVertical from '@lucide/svelte/icons/split-square-vertical';
  import PanelRight from '@lucide/svelte/icons/panel-right';
  import ListRestart from '@lucide/svelte/icons/list-restart';
  import CornerDownRight from '@lucide/svelte/icons/corner-down-right';
  import { continueLine, continuesAt } from '$lib/editor/continues';
  import { beginListAgain, beginsAgainAt, beginsAgainIn } from '$lib/editor/point-numbers';
  import { numbersSelected, paragraphsSelected } from '$lib/editor/numbered';
  import { numbersOfTexts } from '$lib/numberings/counted.svelte';
  import { takePressed, type PressedLine } from '$lib/numberings/drawn.svelte';
  import type { Numbering } from '$lib/api/numberings';
  import { testHook } from '$lib/shell/testing';
  import { numberingItem, numberItem } from '$lib/numberings/menu';
  import { numbersMeant } from '$lib/numberings/numbers';
  import { ofTypeAt } from '$lib/numberings/of-type';
  import { widthFor } from '$lib/project/model/picture-width';
  import type { KeyAction } from '$lib/editor/base/ui.svelte';
  import { likeThisItems } from '$lib/editor/numbers-put';
  import type RichText from '$lib/editor/RichText.svelte';
  import type { FocusAt } from '$lib/editor/RichText.svelte';
  import { bodySchema } from '$lib/project/model/schema';
  import { editorUi, hooksOf, viewsByDom } from '$lib/editor/base/ui.svelte';
  import { citationLabel } from '$lib/editor/base/references.svelte';
  import { numbering } from '$lib/figures/numbering.svelte';
  import { pointerText } from '$lib/figures/pointing';
  import { besidesImages, imagesDragged } from '$lib/files/dragged';
  import { pictures } from '$lib/files/pictures.svelte';
  import { jumpAsked, takeJump, type Jump } from '$lib/search/everything.svelte';
  import SearchBar from '$lib/search/SearchBar.svelte';
  import { remembered, TextSearch, type Surface } from '$lib/search/text.svelte';
  import { truncate } from '$lib/references/format';
  import { t } from '$lib/i18n';
  import { keyLabel, keyOf, keysFor } from '$lib/shell/keys.svelte';
  import { captionFor } from '$lib/document/captions';
  import { whatTheyAre } from '$lib/document/window/what-they-are.svelte';
  import { passageGone, selectedPassage } from '$lib/comments/marks';
  import { commentsUi } from '$lib/comments/ui.svelte';
  import { drag, dropTarget, startDrag, type DropEvent } from '$lib/ui/drag.svelte';
  import { pointRect } from '$lib/ui/floating';
  import { openContextMenu, openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import LinesField from '$lib/ui/LinesField.svelte';
  import { associationMenu, linkHolderOf } from '$lib/project/associations';
  import { kindsAt } from '$lib/project/model/document-kinds';
  import { kindColour } from '$lib/project/model/kinds';
  import { numberingsReaching } from '$lib/project/model/numberings-reach';
  import { endsWritten } from '$lib/project/model/changing/links';
  import { goOnInRest, shareNumberings } from '$lib/project/model/changing/numberings-moved';
  import { holdsNothing, moveThreadsOfRest } from '$lib/project/model/changing/texts';
  import { moveSaidOfRest } from '$lib/project/model/things-said';
  import {
    elementMenu,
    indent as indentElement,
    outdent as outdentElement,
    putDragged,
    shift as shiftElement,
    upItem,
    type ElementActions,
  } from '$lib/project/elements';
  import type { ElementsPayload } from '$lib/projects/elements-of';
  import { openDrawnWordMenu } from '$lib/spelling/drawn';
  import { replaceWhenShown } from '$lib/spelling/menu';
  import type { Project } from '$lib/project/model/project.svelte';
  import { isAncestor } from '$lib/project/model/tree';
  import { pieces } from '$lib/ui/pieces';
  import type { Folding } from '$lib/opened/folding.svelte';
  import { cutAt, headingOfSelection, madeOf, nameDoc, selectsWords } from './heading';
  import { heldMessage } from './holds';
  import {
    bracketsOf,
    marginHead,
    DEPTH_GAP,
    depthAt,
    dropChoices,
    dropIndent,
    GUTTER,
    joinable as joinableIn,
    leftBefore,
    lineBetween,
    marginWidth as marginFor,
    nearestChoice,
    outlineNumbers,
    placeAt,
    textRows,
    totalsOf,
    type Bracket,
    type Row,
  } from './layout';
  import { besidePart } from './beside';
  import TextSection, { type Part } from './TextSection.svelte';
  import { progressOf, progressWords } from '$lib/project/status';
  import { settings } from '$lib/state/settings.svelte';
  import { reviewing } from '$lib/review/context';
  import type { Spot } from '$lib/api/pages';
  import { takeForText, wantInText, type WantedInText } from '$lib/pages';
  import { goBackTo } from '$lib/editor/undo';
  import type { Undone } from '$lib/project/model/undone';
  import type { Change } from '$lib/review/grouping';

  interface Props {
    project: Project;
    /** What the list of documents knows it by. */
    projectId: string;
    /**
     * The element in view, whose branch is the text: its name is the title
     * and is not drawn, its text begins the view.
     */
    at: string;
    /**
     * The element whose document the numbers and the words that point are
     * of: the nearest typeset one at or over the element in view.
     */
    documentAt: string;
    onkeep: (id: string) => void;
    /** Enters an element: it becomes the one in view. */
    onenter: (id: string) => void;
    /** Goes up, to the element over the one in view, where there is one to go up to. */
    onleave?: () => void;
    /** Makes the name of the element in view editable where it stands, in the path over the side. */
    onrename?: () => void;
    /** Shows a place of the text on its page. */
    onpage?: (spot: Spot) => void;
    /** Shows an element that is not in view, as the one that something refers to. */
    onelsewhere?: (id: string) => void;
    /** Whether the pane of the text has the focus: only there is the cursor put in an empty text when it is shown. */
    focused?: boolean;
    /** An element to bring into view when the map appears. */
    reveal?: string | null;
    /** What is folded away in the text of the project. */
    folding: Folding;
    /** Whether the outline of the map stands beside the text, which then wants to know what is at the top. */
    outline?: boolean;
    /**
     * Called with the element at the top of what is in view, for the outline
     * and for the view as it is kept: when it changes, not at every scroll.
     */
    ontop?: (id: string | null) => void;
    /**
     * The element the text was read at when the view was left: brought to the
     * top as the text is first shown, neither selected nor marked; once.
     */
    top?: string | null;
    /**
     * Another project, shown in the other pane: elements dragged from it
     * are carried here, copied, or moved and taken away there.
     */
    besideProject?: Project | null;
    /** The element that files from the desktop are held over: it lights up, and takes them. */
    filesOver?: string | null;
  }

  let {
    project,
    projectId,
    at,
    documentAt,
    onkeep,
    onenter,
    onleave,
    onrename,
    onpage,
    onelsewhere,
    focused = true,
    reveal = null,
    folding,
    outline = false,
    ontop,
    top = null,
    besideProject = null,
    filesOver = null,
  }: Props = $props();

  /** Whether what is dragged is elements this text takes: its own, or those of the project beside. */
  function takes(data: ElementsPayload): boolean {
    return data.project === project || (!!besideProject && data.project === besideProject);
  }

  /** How wide the outline is, as it was last dragged. */

  const KEPT_ACTIVE = 10;

  interface DropSlot {
    /** Where the elements go: under which, at which place among those under it. */
    parent: string;
    index: number;
    /** How deep they would stand, from one, for the elements under the one in view. */
    depth: number;
    label: string;
    /** Where the line is drawn in the column, and how far in. */
    top: number;
    indent: number;
  }

  let scroller = $state<HTMLDivElement>();
  let column = $state<HTMLDivElement>();
  /** Elements whose editors are there, the most recently used last. */
  let active = $state<string[]>([]);
  let focus = $state<{ id: string; part: Part; at: FocusAt } | null>(null);
  let current = $state<string | null>(null);

  // The others are told which element this user is at.
  $effect(() => {
    project.at(current);
  });
  let linkFrom = $state<string | null>(null);
  let drop = $state<{ id: string; where: 'before' | 'after' | 'inside' } | null>(null);
  /** Where elements dragged in the text would go, if dropped now: see `slotAt`. */
  let slot = $state<DropSlot | null>(null);
  let labelling = $state<{ id: string; value: string; top: number } | null>(null);

  const editors = new Map<
    string,
    { title?: ReturnType<typeof RichText>; body?: ReturnType<typeof RichText> }
  >();

  const tree = $derived(project.tree(at));
  /** The numbers of the headings as the document prints them, unless the settings hide them. */
  const printed = $derived(
    settings.value.headingNumbersText === false ? null : numbering.of(project, documentAt),
  );
  const numberOf = (id: string) => {
    const p = printed?.byId.get(id);
    return p?.kind === 'part' ? p.number : null;
  };
  /** What each element is in the document, while its pages or its properties are looked at. */
  const says = $derived(whatTheyAre(project));
  /** How far the writing of the branch has come, where its elements say. */
  const progress = $derived(progressOf(project, at));

  /** Every element of the branch, the one in view first, those that are folded away as well. */
  const all = $derived(
    textRows(
      tree,
      (id) => project.nodes.get(id),
      (id) => folding.has(id),
      project.inBoxes(documentAt),
    ),
  );

  /** The elements that are shown. */
  const rows = $derived(all.filter((r) => !r.away));

  /** How deep each element stands is shown, on the screen only: see `Settings.textDepth`. */
  const depthShown = $derived(settings.value.textDepth ?? 'numbers');

  /**
   * The numbers of the elements, as in an outline: 1, 1.2, 1.2.3, counted
   * every element counted, what is folded away as well, so that they do
   * not change as it is folded.
   */
  const numbers = $derived(
    depthShown === 'numbers' ? outlineNumbers(all) : new Map<string, string>(),
  );

  // ---- the element at the top of what is in view, for the outline ----

  let atTop = $state<string | null>(null);
  let topFrame = 0;
  /** Until when the element gone to from the outline stays marked, whatever is at the top. */
  let heldUntil = 0;
  /** Looked for where the text begins, a little under the top: one point, however long the text. */
  function findTop() {
    cancelAnimationFrame(topFrame);
    topFrame = requestAnimationFrame(() => {
      // The end of a text cannot be scrolled to the top: the element gone to stays marked.
      if (!scroller || !column || performance.now() < heldUntil) return;
      const box = scroller.getBoundingClientRect();
      const x = column.getBoundingClientRect().left + 8;
      for (const dy of [24, 64, 128, 256]) {
        const at = document
          .elementFromPoint(x, box.top + dy)
          ?.closest<HTMLElement>('[data-section]')?.dataset.section;
        if (at) {
          atTop = at;
          return;
        }
      }
    });
  }
  $effect(() => {
    if (outline) untrack(findTop);
  });
  $effect(() => {
    const top = atTop;
    untrack(() => ontop?.(top));
  });

  /**
   * As the text is first shown: the element it was read at when the view was
   * left, at the top, as the outline brings it there but neither selected nor
   * unfolded; not where another element is to be shown. It is held there while
   * what is around it is laid out.
   */
  async function readFromTop() {
    const id = untrack(() => top);
    if (!id || untrack(() => reveal)) return;
    await tick();
    const section = scroller?.querySelector(`[data-section="${id}"]`);
    if (!section) return;
    hold(() => {
      heldUntil = performance.now() + 400;
      toTop(section);
      atTop = id;
    });
  }

  /** Lets go of the place that is held, where one is. */
  let letPlaceGo = () => {};
  /** Goes to a place, and holds it there: the images over it may come only after it, and would push it out of view. */
  function hold(bring: () => void) {
    letPlaceGo();
    if (scroller && column) letPlaceGo = holdPlace(scroller, column, bring);
  }

  /**
   * Brings a section to the top of the view, below the room the text keeps
   * there, by scrolling the text alone: the browser's own way would scroll
   * what holds the text too, the whole window, where the text is too short
   * to be scrolled so far.
   */
  function toTop(section: Element | null | undefined) {
    if (!section || !scroller) return;
    const room = parseFloat(getComputedStyle(scroller).scrollPaddingTop) || 0;
    scroller.scrollTop +=
      section.getBoundingClientRect().top - scroller.getBoundingClientRect().top - room;
  }

  /** From the outline: the element, at the top of the view, unfolded where it was folded away. */
  export async function goTo(id: string) {
    if (folding.reveal(tree, id)) await tick();
    letPlaceGo();
    heldUntil = performance.now() + 400;
    toTop(scroller?.querySelector(`[data-section="${id}"]`));
    atTop = id;
  }

  /** From a cross-reference: what it refers to, unfolded where it was folded away. */
  async function toReferred(element: string, id: string) {
    if (!tree.depth.has(element)) return onelsewhere?.(element);
    let opened = folding.reveal(tree, element);
    // A name is seen also where what is under it is not.
    if (id !== element && folding.has(element)) {
      folding.open(element);
      opened = true;
    }
    if (opened) await tick();
    const by = (what: string, of: string) =>
      scroller?.querySelector(`[data-${what}="${CSS.escape(of)}"]`);
    const at = by('id', id) ?? by('target', id) ?? by('section', element);
    at?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  // What is folded away is counted as well: it is in the document.
  const totals = $derived(totalsOf(all, (id) => project.nodes.get(id)));

  /**
   * What is counted, as it is shown under the text: a moment behind the
   * writing, so that the window does not paint at every key all that
   * stands between the line that is written and the count.
   */
  let counted = $state.raw(untrack(() => totals));
  $effect(() => {
    const now = totals;
    if (now.words === counted.words && now.notes === counted.notes) return;
    const timer = setTimeout(() => (counted = now), 500);
    return () => clearTimeout(timer);
  });

  // What Alt+Enter makes an element of, where the cursor is.
  const makes = $derived.by(() => {
    const at = editorUi.selection;
    if (at?.kind !== 'body' || !column?.contains(at.view.dom)) return 'nothing';
    return madeOf(at.view.state.doc, at.view.state.selection);
  });
  // What is said under the text besides the count, with the keys shown as keys.
  const keysHint = $derived(
    pieces((m) => t(makes === 'nothing' ? 'text-keys' : `text-keys-${makes}`, m), {
      alt: keyLabel('Alt'),
      shift: keyLabel('Shift'),
      enter: keyLabel('Enter'),
      at: '@',
    }),
  );
  const linkingHint = $derived(pieces((m) => t('text-hint-linking', m), { esc: keyLabel('Esc') }));

  // ---- activation and focus ----

  /**
   * Keeps the text as high as it is while an element gets its editor or loses it. The browser lays the column out once
   * without what is new in it, since that is set by the width of the column (`container-type`); near the end of a
   * document the text would then be scrolled back, away from what was pressed, and stay there.
   */
  function keepHigh() {
    const held = column;
    if (!held) return;
    held.style.minHeight = `${held.offsetHeight + 1}px`;
    void tick().then(() => {
      // Laid out, with all that is in it, before it is let go of.
      void held.offsetHeight;
      held.style.minHeight = '';
    });
  }

  /**
   * Makes a change of the text after which what is written in stands where it stood in the view, also where something
   * over it became lower, as an empty text that is closed: what was pressed does not move away from the pointer.
   */
  function still(change: () => void) {
    // Or what is about to be, whose editor has not taken the cursor yet.
    const written = document.activeElement?.closest('.ProseMirror');
    const at = scroller?.contains(written ?? null)
      ? written
      : scroller?.querySelector(`[data-section="${current}"]`);
    const was = at?.getBoundingClientRect().top ?? 0;
    change();
    if (!at || !scroller) return;
    flushSync();
    scroller.scrollTop += at.getBoundingClientRect().top - was;
  }

  function activate(id: string, part: Part, at: FocusAt) {
    const mounted = editors.get(id)?.[part];
    current = id;
    const was = active.includes(id);
    if (was && mounted) {
      mounted.focus(at);
      return;
    }
    keepHigh();
    focus = { id, part, at };
    const kept = active.filter((a) => a !== id);
    // The one with the focus is never let go.
    while (kept.length >= KEPT_ACTIVE) kept.shift();
    active = [...kept, id];
    // Its editors are there, or being made, but not yet known here: one that
    // is made already does not look at where the cursor is to go again, so
    // it is put there when it is known.
    if (was) {
      void tick().then(() => {
        if (focus?.id !== id || focus.part !== part) return;
        editors.get(id)?.[part]?.focus(at);
      });
    }
  }

  async function go(id: string | undefined | null, part: Part, at: FocusAt) {
    if (!id) return;
    // The element in view has no name drawn: the cursor goes to its text.
    if (id === tree.root) part = 'body';
    // What is folded away is shown before the cursor goes there.
    let opened = folding.reveal(tree, id);
    if (part === 'body' && folding.has(id)) {
      folding.open(id);
      opened = true;
    }
    if (opened) await tick();
    activate(id, part, at);
    await tick();
    scroller
      ?.querySelector(`[data-section="${id}"] [data-part="${part}"]`)
      ?.scrollIntoView({ block: 'nearest', behavior: 'instant' as ScrollBehavior });
  }

  /** The elements in their order, as they were before the tree became another. */
  let sequence: readonly string[] = [];
  $effect(() => {
    // What is active must be in view.
    const [were, inside] = [sequence, new Set(tree.sequence)];
    sequence = tree.sequence;
    const present = active.filter((id) => inside.has(id));
    if (present.length === active.length) return;
    active = present;
    // The element that was written in is gone, as when the making of it was undone: the cursor goes to the end of what
    // stood before it, since nothing else has the keys.
    const lost = untrack(() => current);
    if (!lost || inside.has(lost) || document.activeElement !== document.body) return;
    void go(leftBefore(were, inside, lost), 'body', 'end');
  });

  $effect(() => {
    const id = reveal;
    if (!id) return;
    untrack(async () => {
      folding.reveal(tree, id);
      await tick();
      toTop(scroller?.querySelector(`[data-section="${id}"]`));
      current = id;
    });
  });

  // ---- folding away what is under an element ----

  /** Folds what is under an element away, or opens it; with `all`, opens all that is folded under it. */
  function fold(id: string, everything = false) {
    if (everything) folding.openAll(tree, id);
    else folding.toggle(tree, id);
    if (!folding.hides(tree, id)) return;
    // The cursor does not stay in what is no longer shown: in the name of
    // the element folded, as after Tab there, it stays.
    const at = document.activeElement as HTMLElement | null;
    const inName =
      current === id &&
      at?.closest<HTMLElement>('[data-part]')?.dataset.part === 'title' &&
      at.closest<HTMLElement>('[data-section]')?.dataset.section === id;
    if (current && !inName && (current === id || folding.under(tree, id).includes(current))) {
      if (at && scroller?.contains(at)) scroller.focus({ preventScroll: true });
      current = id;
    }
    tick().then(() =>
      scroller?.querySelector(`[data-section="${id}"]`)?.scrollIntoView({ block: 'nearest' }),
    );
  }

  /**
   * Shift+Tab: where anything under the element in view is folded, unfolds
   * all of it; else folds everything at the first level, as the diagram
   * does. The cursor, where it would be folded away, goes to the name it is
   * folded under.
   */
  function foldEverything() {
    const root = tree.root;
    if (folding.anyFoldedUnder(tree, root)) folding.openAll(tree, root);
    else
      for (const child of tree.children.get(root) ?? [])
        if (folding.can(tree, child)) folding.fold(child);
    const under = current ? folding.hiddenUnder(tree, current) : null;
    if (under) void go(under, 'title', 'end');
  }

  /** Whether its text is not shown: folded away, or empty, when it is closed until it is pressed or Enter is pressed in the name. */
  function textClosed(id: string): boolean {
    return folding.hides(tree, id) || !!project.node(id)?.empty;
  }

  /** Where the cursor lands in an element it comes to from below: at the end of its text, or of its name when that is all that is shown. */
  function endOf(id: string): Part {
    return textClosed(id) ? 'title' : 'body';
  }

  /** Those of the others who are at an element, or at what is folded away under it. */
  function othersAt(row: Row) {
    const own = project.othersAt(row.id);
    if (!row.hidden || !project.others.length) return own;
    return [...own, ...row.hidden.ids.flatMap((id) => project.othersAt(id))];
  }

  function indexOf(id: string): number {
    return rows.findIndex((r) => r.id === id);
  }

  // ---- changes of structure from the text ----

  const indent = (id: string) => indentElement(project, tree, id);
  const outdent = (id: string) => outdentElement(project, tree, id);
  const shift = (id: string, by: -1 | 1) => shiftElement(project, tree, id, by);

  /** Where a new element made from the text of another goes: the first under it, where it has elements under it or is the one in view, so that it stands where the cursor was; else after it. */
  function madeFrom(id: string, under: boolean): string | null {
    const hasChildren = (tree.children.get(id)?.length ?? 0) > 0;
    return under || id === tree.root || hasChildren
      ? project.addChild(id, { index: 0 })
      : project.addSibling(id);
  }

  /**
   * A paragraph made an element (see `heading.ts`): the paragraph the cursor
   * is in (its line, where it has line breaks), or what is selected, becomes
   * the name of a new element, and what follows it the new element's text;
   * after this element, or with `under` the first under it. Where it holds
   * what a name cannot, a citation or a note, nothing is made, and that is
   * said.
   */
  function split(id: string, view: EditorView, under = false) {
    const { state } = view;
    const heading = headingOfSelection(state.doc, state.selection);
    if (heading.holds.length) {
      notify(heldMessage(heading.holds, selectsWords(state.selection)));
      return;
    }
    const body = heading.body.size
      ? bodySchema.topNodeType.createAndFill(null, heading.body)
      : null;
    // What could not be made a text of its own is not cut from this one.
    if (heading.body.size && !body) return;
    const name = heading.name.size ? heading.name : null;

    /** The comments on words of this element that are still in its text. */
    const onWords = () =>
      project
        .threadsOf(id)
        .filter(({ passage }) => passage && !passageGone(project.doc, passage))
        .map((thread) => thread.id);
    const were = onWords();
    const [whole, reached] = [
      project.blocksOf(id),
      numbersOfTexts(project, documentAt).texts.get(id)?.reached ??
        numberingsReaching(project, id, ofTypeAt(project, documentAt)),
    ];
    project.checkpoint();
    const made = project.transact(() => {
      const newId = madeFrom(id, under);
      if (!newId) return null;
      // Divided, both halves keep the sources.
      project.shareSources(id, newId);
      shareNumberings(project, id, newId);
      const title = name ? project.fragment(newId, 'title') : null;
      if (name && title) prosemirrorToYXmlFragment(nameDoc(name), title);
      const target = body ? project.fragment(newId, 'body') : null;
      if (body && target) prosemirrorToYXmlFragment(body, target);
      // What was adjusted in it on the pages goes with it, and the comments on its words.
      if (body && target) {
        moveSaidOfRest(project, id, newId);
        moveThreadsOfRest(project, id, newId);
      }
      return newId;
    });
    if (made && heading.cutFrom < state.doc.content.size) {
      view.dispatch(cutAt(state, heading));
      // Those on words that are the name now, which can have no comment on a part of it, are on the element.
      const still = new Set(onWords());
      const named = were.filter(
        (thread) => project.comments.get(thread)?.element === id && !still.has(thread),
      );
      if (named.length) project.threadsTo(named, made);
      // Where nothing of the text stays, it was not divided.
      if (heading.cutFrom > 0) goOnInRest(project, id, made, whole, reached);
    }
    if (made && !name) project.naming.begin(made);
    else project.checkpoint();
    if (!made) return;
    go(made, 'title', name ? 'end' : 'start');
  }

  /**
   * In a name, with the cursor before its end: the rest of the name becomes
   * the name of a new element after this one, or the first under it, and
   * the text stays where it is. Whether there was a rest to take.
   */
  function splitName(id: string, view: EditorView, under: boolean): boolean {
    const { state } = view;
    const { from } = state.selection;
    const cursor = state.selection.$from;
    if (!cursor.parent.isTextblock) return false;
    const rest = cursor.parent.content.cut(cursor.parentOffset);
    if (!rest.size) return false;
    project.checkpoint();
    const made = project.transact(() => {
      const newId =
        under || id === tree.root ? project.addChild(id, { index: 0 }) : project.addSibling(id);
      const title = newId ? project.fragment(newId, 'title') : null;
      if (title) prosemirrorToYXmlFragment(nameDoc(rest), title);
      return newId;
    });
    if (made) view.dispatch(state.tr.delete(from, cursor.end()));
    project.checkpoint();
    if (made) go(made, 'title', 'start');
    return true;
  }

  /** A new element after this one, the cursor in its name. The centre has nothing beside it: the first under it. */
  function addAfter(id: string) {
    project.checkpoint();
    toName(id === tree.root ? project.addChild(id, { index: 0 }) : project.addSibling(id));
  }

  /** A new element under this one, the first, right after its text: the cursor in its name. */
  function addUnder(id: string) {
    project.checkpoint();
    toName(project.addChild(id, { index: 0 }));
  }

  /** The cursor into the name of an element that was just made. */
  function toName(made: string | null) {
    if (!made) return;
    project.naming.begin(made);
    go(made, 'title', 'start');
  }

  /**
   * A new element where the cursor is, after the element or under it: in a
   * text, the paragraph or the selection made an element; in a name, with
   * the rest of the name, or at its end with nothing in it.
   */
  function addHere(id: string, part: Part | undefined, under = false) {
    const view = part ? editors.get(id)?.[part]?.getView() : undefined;
    if (part === 'body' && view) return split(id, view, under);
    if (part === 'title' && view && splitName(id, view, under)) return;
    if (under) addUnder(id);
    else addAfter(id);
  }

  /** Goes to an element just put in, at the end of its name. */
  export function toNew(id: string) {
    void go(id, 'title', 'end');
  }

  /** Whether an element can be joined to the one shown before it: see `joinable` in `layout`. */
  const joinable = (id: string) => joinableIn(rows, tree, id);

  /** Joins an element to the one before it in the text. Its name, if it has one, becomes a paragraph. */
  function merge(id: string) {
    const i = indexOf(id);
    const node = project.node(id);
    if (!node || !joinable(id)) return;
    const before = rows[i - 1];
    project.checkpoint();
    project.transact(() => {
      project.moveText(id, before.id, { named: true, ofType: ofTypeAt(project, documentAt) });
      project.remove([id]);
    });
    project.checkpoint();
    go(before.id, 'body', 'end');
  }

  function onaction(id: string, part: Part, action: KeyAction, view: EditorView): boolean {
    const i = indexOf(id);
    switch (action) {
      case 'enter':
        // In a name: on to the text.
        if (part === 'title') {
          go(id, 'body', 'start');
          return true;
        }
        return false;
      case 'down-out':
        // Past a text that is folded away or empty, which the arrows do not open.
        if (part === 'title' && !textClosed(id)) go(id, 'body', 'start');
        else if (rows[i + 1]) go(rows[i + 1].id, 'title', 'start');
        else return false;
        return true;
      case 'up-out':
        if (part === 'body' && id === tree.root) return false;
        if (part === 'body') go(id, 'title', 'end');
        else if (rows[i - 1]) go(rows[i - 1].id, endOf(rows[i - 1].id), 'end');
        else return false;
        return true;
      case 'backspace-at-start': {
        if (part === 'body' && id === tree.root) return false;
        if (part === 'body') {
          go(id, 'title', 'end');
          return true;
        }
        // In an empty name of an empty element: the element goes.
        const node = project.node(id);
        const alone = id !== tree.root && !(tree.children.get(id)?.length ?? 0);
        if (node && !node.title && node.empty && alone) {
          const previous = rows[i - 1];
          if (!project.naming.leave(id)) {
            project.checkpoint();
            project.remove([id]);
            project.checkpoint();
          }
          if (previous) go(previous.id, endOf(previous.id), 'end');
          return true;
        }
        // In the empty name of one that has a text: the element goes, and the
        // text stands on at the end of what is before it.
        if (node && !node.title && alone) {
          const into = project.textGoesTo(id);
          // Not while another writes in it: what they write would be lost.
          if (into && !project.othersAt(id).length) {
            const body = project.fragment(into, 'body');
            const block = !body || holdsNothing(body) ? 0 : body.length;
            project.checkpoint();
            project.removeKeeping(id, ofTypeAt(project, documentAt));
            project.checkpoint();
            go(into, 'body', { block });
            return true;
          }
        }
        if (rows[i - 1]) {
          go(rows[i - 1].id, endOf(rows[i - 1].id), 'end');
          return true;
        }
        return false;
      }
      case 'delete-at-end':
        return false;
      // In a name, Tab folds what is under the element, or unfolds it; in a
      // text, Tab that nothing else takes does nothing: the cursor stays in
      // the text. Shift+Tab that nothing else takes folds or unfolds all
      // under the element in view, from a name or a text: the element in
      // view has no name to do it from.
      case 'tab':
        if (part === 'title') fold(id);
        return true;
      case 'shift-tab':
        foldEverything();
        return true;
      case 'escape':
        if (editorUi.picking || editorUi.citation) return false;
        // The search over the text is closed first; the cursor stays where it is.
        if (searching) {
          closeSearch(false);
          return true;
        }
        // The text as a whole then has it: it is scrolled by the keys, which would move the cursor still if there were
        // one, and Enter goes in again.
        leftAt = view;
        scroller?.focus({ preventScroll: true });
        document.getSelection()?.removeAllRanges();
        return true;
    }
    return false;
  }

  function onkeydown(event: KeyboardEvent) {
    const mod = event.ctrlKey || event.metaKey;
    if (event.key === 'Enter' && event.target === scroller && !mod && !event.altKey) {
      event.preventDefault();
      return enter();
    }
    // Ctrl+F searches the text and Ctrl+H replaces; F3 goes on to the next that is found.
    const letter = keyOf(event);
    const plain = mod && !event.altKey && !event.shiftKey;
    if (event.key === 'F3' || (plain && (letter === 'f' || letter === 'h'))) {
      event.preventDefault();
      event.stopPropagation();
      if (event.key !== 'F3') find(letter === 'h');
      else if (!searching) find(false);
      else if (event.shiftKey) searching.previous();
      else searching.next();
      return;
    }
    const section = (event.target as HTMLElement).closest<HTMLElement>('[data-section]');
    const id = section?.dataset.section;
    if (!id) return;

    // Alt+Enter a new element after this one, and Alt+Shift+Enter one under
    // it, as in the diagram: in a text, the paragraph or the selection made
    // an element.
    if (event.key === 'Enter' && event.altKey && !mod) {
      const part = (event.target as HTMLElement).closest<HTMLElement>('[data-part]')?.dataset
        .part as Part | undefined;
      event.preventDefault();
      event.stopPropagation();
      addHere(id, part, event.shiftKey);
      return;
    }

    // F2 goes to the name of the element the cursor is in, the name selected;
    // in the text of the element in view, to its name in the path.
    if (event.key === 'F2' && !mod && !event.altKey && !event.shiftKey) {
      event.preventDefault();
      event.stopPropagation();
      if (id === tree.root) onrename?.();
      else void go(id, 'title', 'all');
      return;
    }

    // Alt+Shift and the arrows down and up go in and out: down makes the
    // element the one in view; up, to the element over the one in view, is
    // the view's, and is let through to it. Sideways they do nothing here.
    const alt = event.altKey && !mod;
    if (alt && event.shiftKey && event.key.startsWith('Arrow')) {
      if (event.key === 'ArrowUp') return;
      event.preventDefault();
      event.stopPropagation();
      if (event.key === 'ArrowDown' && id !== tree.root) onenter(id);
      return;
    }

    // Alt and the arrows move the element, as in the diagram: up and down
    // among those beside it, right deeper and left less deep. The cursor
    // stays where it is in the text.
    if (alt && event.key.startsWith('Arrow')) {
      let done = false;
      if (event.key === 'ArrowUp') done = shift(id, -1);
      else if (event.key === 'ArrowDown') done = shift(id, 1);
      else if (event.key === 'ArrowRight') done = indent(id);
      else if (event.key === 'ArrowLeft') done = outdent(id);
      else return;
      event.preventDefault();
      event.stopPropagation();
      if (done) {
        // The section is moved in the page, which takes the focus from its
        // editor: it is given back, the cursor where it was.
        const part = (event.target as HTMLElement).closest<HTMLElement>('[data-part]')?.dataset
          .part as Part | undefined;
        const view = part ? editors.get(id)?.[part]?.getView() : undefined;
        tick().then(() => {
          if (view && !view.isDestroyed && !view.hasFocus()) view.focus();
          scroller?.querySelector(`[data-section="${id}"]`)?.scrollIntoView({ block: 'nearest' });
        });
      }
    }
  }

  // ---- searching the text ----

  let searching = $state<TextSearch | null>(null);
  let bar = $state<ReturnType<typeof SearchBar>>();

  /** The elements that are in view, and those a screen above and below it: only they are marked. */
  function inView(): Set<string> {
    const out = new Set<string>();
    if (!column || !scroller) return out;
    const box = scroller.getBoundingClientRect();
    const top = box.top - box.height;
    const bottom = box.bottom + box.height;
    const list = column.children;
    let low = 0;
    let high = list.length - 1;
    let first = list.length;
    while (low <= high) {
      const mid = (low + high) >> 1;
      if (list[mid].getBoundingClientRect().bottom >= top) {
        first = mid;
        high = mid - 1;
      } else low = mid + 1;
    }
    for (let i = first; i < list.length; i++) {
      const el = list[i] as HTMLElement;
      if (el.getBoundingClientRect().top > bottom) break;
      if (el.dataset.section) out.add(el.dataset.section);
    }
    return out;
  }

  /**
   * Shows an element in which something was found: what it is folded away
   * under is opened, and it is given its editors, without the cursor.
   */
  async function editorFor(id: string, part: Part): Promise<EditorView | null> {
    let opened = folding.reveal(tree, id);
    if (part === 'body' && folding.has(id)) {
      folding.open(id);
      opened = true;
    }
    if (opened) await tick();
    current = id;
    if (!active.includes(id)) {
      const kept = [...active];
      while (kept.length >= KEPT_ACTIVE) kept.shift();
      active = [...kept, id];
    }
    for (let i = 0; i < 40; i++) {
      await tick();
      const view = editors.get(id)?.[part]?.getView();
      if (view) return view;
      await new Promise((r) => requestAnimationFrame(r));
    }
    return null;
  }

  const surface: Surface = {
    get project() {
      return project;
    },
    elements: () => project.tree(at).sequence,
    // The name of the element in view is in the path, not over its text.
    nameless: () => at,
    labels: () => ({
      citation: citationLabel,
      crossref: (target, by) => pointerText({ project, at: documentAt }, target, by),
    }),
    holder: (element, part) =>
      scroller?.querySelector<HTMLElement>(`[data-section="${element}"] [data-part="${part}"]`) ??
      null,
    inView,
    reveal: editorFor,
    where: (view) => {
      if (!scroller?.contains(view.dom)) return null;
      const element = view.dom.closest<HTMLElement>('[data-section]')?.dataset.section;
      const part = view.dom.closest<HTMLElement>('[data-part]')?.dataset.part;
      return element && (part === 'title' || part === 'body') ? { element, part } : null;
    },
    looked: () => current ?? [...inView()][0] ?? null,
    scroller: () => scroller ?? null,
    hold,
  };

  /** The surface on which what is searched for is shown, for what else is to be shown in the text: a citation that was found. */
  export function searchSurface(): Surface {
    return surface;
  }

  /** Opens the search over the text, or turns to it; with `replacing`, to the field of what replaces. */
  export function find(replacing = false) {
    const at = document.activeElement?.closest('.ProseMirror');
    const view = at && scroller?.contains(at) ? (viewsByDom.get(at) ?? null) : null;
    if (!searching) searching = new TextSearch(surface);
    searching.open(replacing, view);
    tick().then(() => (replacing ? bar?.focusReplace() : bar?.focusQuery()));
  }

  function closeSearch(focus: boolean) {
    const s = searching;
    searching = null;
    void s?.close(focus);
  }

  /** Whether the search over the text is open: the Find button of the side's bar is lit. */
  export function searchOpen(): boolean {
    return searching !== null;
  }

  /** Closes the search over the text, the cursor going back to the text. */
  export function endSearch() {
    closeSearch(true);
  }

  /**
   * Which elements are shown. The rows are made anew whenever a text is
   * changed; this is the same while the same elements are shown.
   */
  const shownIds = $derived(rows.map((r) => r.id).join(' '));

  // What is marked follows what is shown: an element folded or opened, one given its editors.
  $effect(() => {
    void shownIds;
    void active.length;
    untrack(() => searching?.scrolled());
  });

  onDestroy(() => void searching?.close(false));

  // The keys are the text's as it is shown, as they are the diagram's and the pages', where nothing in the window has them.
  onMount(() => {
    if (focused && (!document.activeElement || document.activeElement === document.body))
      scroller?.focus({ preventScroll: true });
  });

  // The place in the text is kept as its width changes, as when the outline is closed.
  onMount(() => (scroller && column ? keepPlace(scroller, column) : undefined));

  // What was found by the search through everything is gone to when the map is shown.
  onMount(() => {
    // The element in view is never folded here: it has no name to unfold it from.
    if (folding.has(tree.root)) folding.open(tree.root);
    const jump = takeJump(projectId, at);
    const place = takeForText(project, at);
    if (jump) void tick().then(() => jumpTo(jump));
    else if (place) void tick().then(() => toPlace(place));
    else {
      beginEmpty();
      void readFromTop();
    }
  });

  // And while it is shown already: what is found is chosen in the list of
  // projects beside it. It depends on what is asked and on the
  // element in view.
  $effect(() => {
    void jumpAsked();
    const shown = at;
    untrack(() => {
      const jump = takeJump(projectId, shown);
      if (jump) void tick().then(() => jumpTo(jump));
    });
  });

  // So with a place on the pages that was gone to from there: at once, where the text stands beside them.
  $effect(() => {
    const place = takeForText(project, at);
    if (place) untrack(() => void tick().then(() => toPlace(place)));
  });

  /**
   * Goes to a place that the pages showed: the letters are selected, with
   * the cursor there, in the middle of the view where they are not in view; or, where nothing is to be
   * selected, the place stands at the top, as it was read.
   */
  async function toPlace({ spot, to }: WantedInText) {
    const id = spot.element;
    if (!id || !project.node(id)) return;
    const part: Part = spot.steps[0] === 'name' ? 'title' : 'body';
    // The name of the element in view is in the path over the side, and not here.
    if (part === 'title' && id === tree.root) {
      scroller?.scrollTo({ top: 0 });
      return;
    }
    const view = await editorFor(id, part);
    if (!view || view.isDestroyed || !scroller) return;
    if (to === null) {
      hold(() => toTop(view.dom.children[blockNumber(spot)] ?? view.dom));
      return;
    }
    if (selectPlace(view, spot.steps, spot.at, to)) bringSelected(view, 80);
  }

  /**
   * An undo or a redo goes to where something was undone: with the cursor, unless a panel has the keys, as that of an
   * image whose size was undone there; to the element, where it was not in a text.
   */
  async function toUndone({ elements: [element], text, spot }: Undone) {
    if (!project.tree(at).depth.has(element)) {
      if (text && spot) wantInText(project, spot, spot.to);
      return onelsewhere?.(element);
    }
    // The name of the element in view is in the path over the side.
    if (text?.part === 'title' && element === tree.root) return;
    if (text) {
      const now = document.activeElement;
      const writes = !now || now === document.body || !!now.closest('.ProseMirror');
      const view = await editorFor(element, text.part);
      if (!view || view.isDestroyed || !goBackTo(view, text.selected)) return;
      if (writes) view.focus();
      return bringSelected(view, 16);
    }
    if (folding.reveal(tree, element)) await tick();
    const section = scroller?.querySelector(`[data-section="${element}"]`);
    if (!section || !scroller || inWindow(section, scroller)) return;
    hold(() => section.scrollIntoView({ block: 'center' }));
    current = element;
  }
  onMount(() => project.onUndone((undone) => focused && void toUndone(undone)));

  /** Whether the beginning of an element is seen in what scrolls. */
  function inWindow(section: Element, within: HTMLElement): boolean {
    const { top } = section.getBoundingClientRect();
    const box = within.getBoundingClientRect();
    return top >= box.top && top <= box.bottom - 24;
  }

  /** Brings what is selected in an editor to the middle of the view, unless it is seen so far from the edges, and holds it there. */
  function bringSelected(view: EditorView, room: number) {
    if (!scroller) return;
    const { top, bottom } = view.coordsAtPos(view.state.selection.from);
    const box = scroller.getBoundingClientRect();
    const margin = Math.min(room, box.height / 4);
    const isSeen = top >= box.top + margin && bottom <= box.bottom - margin;
    const under = isSeen ? top - box.top : box.height / 2;
    hold(() => {
      if (view.isDestroyed || !scroller) return;
      const now = view.coordsAtPos(view.state.selection.from).top;
      scroller.scrollTop += now - scroller.getBoundingClientRect().top - under;
    });
  }

  /** The number of the block a place is in, among those of its element. */
  function blockNumber(spot: Spot): number {
    const first = spot.steps[0];
    return typeof first === 'object' && 'block' in first ? first.block : 0;
  }

  /**
   * Where one is in the text, as the pages know it: the cursor, where it is
   * in view; else the paragraph at the top of the view.
   */
  export function spotInView(): Spot | null {
    if (!scroller || !column) return null;
    const box = scroller.getBoundingClientRect();
    const view = editorUi.selection?.view;
    const where = view && !view.isDestroyed ? surface.where(view) : null;
    if (view && where) {
      const { from } = view.state.selection;
      const { top } = view.coordsAtPos(from);
      if (top >= box.top && top <= box.bottom)
        return { element: where.element, ...spotAt(view.state.doc, from, where.part) };
    }
    const block = placeIn(scroller, column)?.block;
    const element = block?.closest<HTMLElement>('[data-section]')?.dataset.section;
    if (!block || !element) return null;
    const part = block.closest<HTMLElement>('[data-part]')?.dataset.part;
    if (part === 'title') return { element, steps: ['name'], at: 0 };
    const n = block.parentElement?.classList.contains('prose')
      ? [...block.parentElement.children].indexOf(block)
      : 0;
    return { element, steps: [{ block: n }], at: 0 };
  }

  /**
   * An element in view that has no text yet is written in at once: the
   * cursor is put in its text when it is shown, unless another element is
   * to be shown, or another pane has the focus.
   */
  function beginEmpty() {
    const root = tree.root;
    const node = project.node(root);
    if (!focused || !node?.empty) return;
    if (reveal && reveal !== root) return;
    void go(root, 'body', 'start');
  }

  /** What was written in as Escape left it: Enter goes back there, where that is in view still. */
  let leftAt: EditorView | null = null;

  /** The cursor into the text, come to by the keys: to where it was, in view still, or to the paragraph at the top of the view. */
  function enter() {
    const was = leftAt;
    leftAt = null;
    if (was && !was.isDestroyed && scroller?.contains(was.dom)) {
      const box = scroller.getBoundingClientRect();
      const { top } = was.coordsAtPos(was.state.selection.from);
      if (top >= box.top && top <= box.bottom) return was.focus();
    }
    const spot = spotInView();
    const name = spot?.steps[0] === 'name';
    void go(
      spot?.element ?? tree.root,
      name ? 'title' : 'body',
      !spot || name ? 'start' : { block: blockNumber(spot) },
    );
  }

  /** The text is come into from another part of the window: see `ui/window-parts`. */
  function takesCursor(el: HTMLElement) {
    const comeInto = (event: Event) => {
      event.preventDefault();
      enter();
    };
    el.addEventListener('comeinto', comeInto);
    return () => el.removeEventListener('comeinto', comeInto);
  }

  /**
   * A press between the elements, or under the last: the cursor goes to the
   * end of the element before it, rather than the focus being lost. One in the
   * margin beside an element goes to the line it is beside.
   */
  function pressBetween(event: MouseEvent) {
    if (event.button !== 0 || linkFrom || !column) return;
    const target = event.target as Element;
    // The margin at the left too, but not what stands in it.
    const inMargin = target.matches('.margin, .margin > svg');
    if (target !== event.currentTarget && target !== column && !inMargin) return;
    const sections = column.querySelectorAll<HTMLElement>(':scope > [data-section]');
    if (!sections.length) return;
    let before = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top > event.clientY) break;
      before = section;
    }
    const id = before.dataset.section;
    if (!id) return;
    event.preventDefault();
    const { top, bottom } = before.getBoundingClientRect();
    const beside = top <= event.clientY && event.clientY < bottom && besidePart(before, event);
    if (beside) return activate(id, beside.part, beside.at);
    // An empty text is opened by the press, under the name it belongs to;
    // over the text of the element in view, which has no name, at its start.
    if (top > event.clientY) void go(id, id === tree.root ? 'body' : 'title', 'start');
    else void go(id, folding.hides(tree, id) ? 'title' : 'body', 'end');
  }

  async function jumpTo(jump: Jump) {
    if (!jump.element) return;
    if (!jump.part) {
      // Not in a text, as an association: the element is shown.
      if (folding.reveal(tree, jump.element)) await tick();
      const section = scroller?.querySelector(`[data-section="${jump.element}"]`);
      hold(() => section?.scrollIntoView({ block: 'center' }));
      current = jump.element;
      return;
    }
    remembered.query = jump.words;
    Object.assign(remembered.options, jump.options);
    void searching?.close(false);
    searching = new TextSearch(surface);
    searching.open(false, null);
    searching.beginAt(jump.element, jump.part, jump.passage, jump.start);
  }

  // ---- the change that is reviewed ----

  const review = reviewing();

  // The change looked at is brought into view, and opened where it is folded away.
  $effect(() => {
    const r = review?.review;
    if (!r) return;
    void r.shown;
    untrack(() => {
      const change = r.current;
      if (change && r.at === at) void showChange(change);
    });
  });

  async function showChange(change: Change) {
    const element =
      change.stretches[change.stretches.length - 1]?.passage.place.element ?? change.element;
    if (!project.node(element)) return;
    let opened = folding.reveal(tree, element);
    if (folding.has(element) && change.kind !== 'element') {
      folding.open(element);
      opened = true;
    }
    if (opened) await tick();
    current = element;
    const frames = async (n: number) => {
      for (let i = 0; i < n; i++) await new Promise((r) => requestAnimationFrame(r));
    };
    const find = () =>
      scroller?.querySelector(`[data-change="${CSS.escape(change.key)}"]`) ??
      scroller?.querySelector(`[data-section="${element}"]`);
    // The section first: its text is marked once it is in view.
    find()?.scrollIntoView({ block: 'center' });
    await frames(3);
    find()?.scrollIntoView({ block: 'center' });
  }

  // The scripts of e2e give the element in view numberings by this, where they are not about the window that makes them.
  $effect(() =>
    testHook('__glaukopisNumberings', (numberings: Numbering[]) =>
      project.addNumberings(tree.root, numberings),
    ),
  );

  // ---- the menu of an element ----

  const actions: ElementActions = {
    rename: (id) => (id === tree.root ? onrename?.() : go(id, 'title', 'all')),
    edit: (id) => go(id, 'body', 'end'),
    select: (ids) => ids[0] && go(ids[0], 'title', 'start'),
    add: (id, where) => (where === 'under' ? addUnder(id) : addAfter(id)),
    link: (id) => (linkFrom = id),
    enter: (id) => onenter(id),
    copy: (ids) => holdElements(project, documentAt, ids),
    cut: (ids) => holdElements(project, documentAt, ids, true),
    paste: (id) => pasteUnder(id),
  };

  /** Pastes what is held under an element, at the end of what is under it. */
  function pasteUnder(id: string) {
    if (!canPaste(project)) return;
    if (pastesUnderItself(project, id)) {
      notify(t('project-pick-itself'));
      return;
    }
    project.checkpoint();
    const made = pasteElements(project, { under: id });
    project.checkpoint();
    if (made[0]) void go(made[0], 'title', 'start');
  }

  /**
   * The menu of an element in the text. Where it is opened in a paragraph of
   * the element's text, it begins with the numberings of the paragraphs
   * there, the cursor's or those selected, and with the numbers of the lines.
   * Opened on its name (`onName`), it is about the element, wherever the
   * cursor is in its text; and in the outline, where neither its name nor its
   * text is pressed to be written in, it has what does that too (`beside`).
   */
  function menuFor(
    id: string,
    anchor: HTMLElement | null,
    {
      inParagraph = false,
      onName = false,
      beside = false,
      drawn = null,
    }: {
      inParagraph?: boolean;
      onName?: boolean;
      beside?: boolean;
      /** What was pressed in the text while it was drawn without an editor. */
      drawn?: PressedLine | null;
    } = {},
  ): MenuItem[] {
    const view = onName || beside ? undefined : editors.get(id)?.body?.getView();
    // Text selected where the menu is opened is what a comment is on: taken now, before the menu takes the focus.
    const passage = view && view.hasFocus() ? selectedPassage(view) : null;
    const comment = (element: string) => commentsUi.begin(element, element === id ? passage : null);
    const where = inParagraph ? 'paragraph' : 'text';
    const base = elementMenu(project, [id], { ...actions, comment }, anchor, where).filter(
      (item) =>
        beside ||
        !('label' in item) ||
        (item.label !== t('project-write-text') && item.label !== t('common-rename')),
    );
    const extra: MenuItem[] = [];
    if (inParagraph && onpage) {
      const show = onpage;
      extra.push({
        label: t('text-show-on-page'),
        icon: BookOpen,
        // The place of the cursor, which the press put there, also where the editor was first made by it.
        action: () => {
          const v = editors.get(id)?.body?.getView();
          if (v) show({ element: id, ...spotAt(v.state.doc, v.state.selection.from, 'body') });
          else show({ element: id, steps: [], at: 0 });
        },
      });
    }
    if (inParagraph) {
      // Of a text that got its editor by the press, what was pressed is told: there is nothing in the editor yet.
      const selected = view && !drawn ? paragraphsSelected(view.state) : null;
      const paragraphs = drawn ? [drawn] : (selected?.paragraphs ?? []);
      const numbering = numberingItem({
        project,
        at: documentAt,
        element: id,
        paragraphs: paragraphs.map(({ steps }) => steps),
        alone: !!drawn || !!selected?.alone,
      });
      const numbers =
        drawn?.numbers ??
        (view
          ? numbersMeant(project, documentAt, id, (all) => numbersSelected(view.state, all))
          : []
        ).map((number) => ({ element: id, number }));
      const number = numberItem({ project, at: documentAt, numbers });
      extra.push(...(numbering ? [numbering] : []), ...(number ? [number] : []), {
        label: t('editor-annotation-item'),
        icon: PanelRight,
        // The editor is made where the text was pressed, if it was not there: it is looked for when chosen.
        action: () => {
          const v = editors.get(id)?.body?.getView();
          if (v) hooksOf.get(v)?.askAnnotation?.(v);
        },
      });
      // Whether the line the cursor is in begins where the line before ended: the second part of a shared line.
      const continues = view ? continuesAt(view.state) : null;
      extra.push({
        label: t('editor-line-continues'),
        icon: CornerDownRight,
        checked: continues?.on ?? false,
        disabled: !!continues && !continues.on && !continues.can,
        action: () => {
          const v = editors.get(id)?.body?.getView();
          const now = v && continuesAt(v.state);
          if (!v || !now) return;
          continueLine(!now.on)(v.state, v.dispatch);
          v.focus();
        },
      });
      // Whether a numbered list begins again at the point the cursor is in.
      const own = kindsAt(project, id);
      const again = drawn
        ? beginsAgainIn(project.blocksOf(id), drawn.steps, own)
        : view && beginsAgainAt(view.state, own);
      if (again)
        extra.push({
          label: t('editor-list-begin-again'),
          icon: ListRestart,
          checked: again.on,
          disabled: !again.on && !again.can,
          action: () => {
            const v = editors.get(id)?.body?.getView();
            if (!v) return;
            beginListAgain(!again.on, own)(v.state, v.dispatch);
            v.focus();
          },
        });
    }
    // Where a number that was typed is selected: all that are like it can be made numbers.
    if (view) extra.push(...likeThisItems(view));
    if (view && view.hasFocus()) {
      extra.push({
        label: t(
          selectsWords(view.state.selection)
            ? 'text-make-selection-element'
            : 'text-make-paragraph-element',
        ),
        icon: SplitSquareVertical,
        shortcut: keysFor('tree-new'),
        action: () => split(id, view),
      });
    }
    if (joinable(id)) {
      extra.push({
        label: t('text-join'),
        icon: Merge,
        action: () => merge(id),
      });
    }
    if (id !== tree.root) {
      extra.push({
        label: t('text-open-as-map'),
        icon: MapIcon,
        shortcut: keysFor('tree-enter'),
        action: () => onenter(id),
      });
    } else extra.push(...upItem(project, id, onleave));
    if (extra.length) extra.push({ kind: 'separator' });
    const folds: MenuItem[] = [];
    if (folding.can(tree, id)) {
      // The element in view is never folded: there is no name to show of it.
      if (id !== tree.root) {
        const folded = folding.hides(tree, id);
        folds.push({
          label: folded ? t('text-unfold') : t('text-fold-this'),
          icon: folded ? UnfoldVertical : FoldVertical,
          // In a paragraph the key sets that in.
          shortcut: inParagraph ? undefined : keysFor('tree-fold'),
          action: () => fold(id),
        });
      }
      if (folding.anyFolded(tree, id))
        folds.push({
          label: t('text-unfold-all-under'),
          icon: ChevronsUpDown,
          action: () => fold(id, true),
        });
      if (folding.anyOpen(tree, id))
        folds.push({
          label: t('text-fold-all-sub'),
          icon: ChevronsDownUp,
          action: () => folding.foldAll(tree, id),
        });
      folds.push({ kind: 'separator' });
    }
    return [...extra, ...folds, ...base];
  }

  /** The menu of an element by its row in the outline. */
  export function menuBeside(id: string, anchor: HTMLElement): MenuItem[] {
    return menuFor(id, anchor, { beside: true });
  }

  /** The menu of the element in view, which has no name in the text to open it from: for the path over the side. */
  export function menuInView(anchor: HTMLElement | null): MenuItem[] {
    return menuFor(tree.root, anchor);
  }

  function onmenu(id: string, event: MouseEvent, anchor: HTMLElement) {
    current = id;
    openMenu(anchor, menuFor(id, anchor), { side: 'bottom', align: 'start' });
    event.stopPropagation();
  }

  /**
   * An image, an equation and a table have menus of their own, which are the editor's. In a text that was only drawn the
   * press makes the editor, and the menu is asked for there as soon as it is.
   */
  function menuWhenShown(id: string, thing: string, { clientX, clientY }: MouseEvent) {
    const until = performance.now() + 1500;
    const attempt = () => {
      const view = editors.get(id)?.body?.getView();
      let shown: globalThis.Node | null = null;
      view?.state.doc.descendants((node, pos) => {
        if (node.attrs.id === thing) shown ??= view.nodeDOM(pos);
        return !shown && !node.isTextblock;
      });
      const dom = shown as HTMLElement | null;
      if (dom) {
        const under = document.elementFromPoint(clientX, clientY);
        const on = under && dom.contains(under) ? under : dom.querySelector('.picture, td, th');
        const said = { clientX, clientY, button: 2, bubbles: true, cancelable: true };
        (on ?? dom).dispatchEvent(new MouseEvent('contextmenu', said));
      } else if (performance.now() < until) setTimeout(attempt, 40);
    };
    setTimeout(attempt, 0);
  }

  function oncontextmenu(event: MouseEvent) {
    // What was pressed in a text that was only drawn, which has its editor by the press.
    const pressed = (event.target as HTMLElement).closest<HTMLElement>('[data-section]');
    const drawn = pressed && takePressed(pressed.dataset.section!);
    // A misspelt word in text that is not being written has its own menu. What
    // is chosen in its place is put in by the editor, which is opened there.
    const spelt = openDrawnWordMenu(event, (drawn, at, word, by) => {
      activate(drawn.element, drawn.part, at);
      replaceWhenShown(() => editors.get(drawn.element)?.[drawn.part]?.getView(), at, word, by);
    });
    if (spelt) return;
    const section = (event.target as HTMLElement).closest<HTMLElement>('[data-section]');
    if (!section) return;
    // Within text that is selected, the menu is about the text: left to the system.
    const id = section.dataset.section!;
    current = id;
    // A paragraph of the text itself: not a cell of a table or a note.
    const target = event.target as HTMLElement;
    const thing = target.closest<HTMLElement>('.body.static :is(.figure, .equation, .tabular)');
    if (thing?.dataset.id && active.includes(id)) {
      event.preventDefault();
      event.stopPropagation();
      menuWhenShown(id, thing.dataset.id, event);
      return;
    }
    const inParagraph =
      !!drawn || (!!target.closest('.body p') && !target.closest('table, .footnote'));
    // The cursor goes where the text was pressed, unless it was pressed within
    // what is selected, so that the menu speaks of that line and that
    // paragraph: a right-click moves no cursor by itself, the editor leaving
    // every button but the left one alone.
    const part = target.closest('.body') ? 'body' : target.closest('.heading') ? 'title' : null;
    const view = part ? editors.get(id)?.[part]?.getView() : undefined;
    if (view && view.dom.contains(target)) {
      const at = view.posAtCoords({ left: event.clientX, top: event.clientY });
      const { selection, doc, tr } = view.state;
      if (at && (selection.empty || at.pos < selection.from || at.pos > selection.to))
        view.dispatch(tr.setSelection(TextSelection.near(doc.resolve(at.pos))));
    }
    openContextMenu(event, menuFor(id, section, { inParagraph, onName: part === 'title', drawn }));
  }

  // ---- dragging ----

  function ongrip(id: string, event: PointerEvent) {
    if (event.button !== 0) return;
    startDrag(event, () => {
      // The element in view stays where it is.
      if (id === tree.root) return null;
      const data: ElementsPayload = { project, at, ids: [id], grab: { x: 0, y: 0 } };
      return { kind: 'elements', data, label: project.node(id)?.title || t('project-untitled') };
    });
  }

  /** For a picture or a reference: the element it is dropped on, whose text takes it. */
  function targetAt(event: DropEvent): { id: string; where: 'before' | 'after' | 'inside' } | null {
    const el = document.elementFromPoint(event.x, event.y)?.closest<HTMLElement>('[data-section]');
    const id = el?.dataset.section;
    return el && id ? { id, where: 'after' } : null;
  }

  /**
   * Where elements dragged in the text would go. The pointer's height says
   * between which two elements, as they are shown; how far it is to the
   * right says how deep among the depths that place allows: under the
   * element above, beside it, or beside one over it, as far out as beside
   * the element below. Moving sideways never changes the place between the
   * two. The choice is made in `layout`; here the column is measured.
   */
  function slotAt(event: DropEvent): DropSlot | null {
    if (!column) return null;
    // Elements of this project are not put into themselves.
    const payload =
      event.payload.kind === 'elements' ? (event.payload.data as ElementsPayload) : null;
    const sections = [...column.querySelectorAll<HTMLElement>(':scope > [data-section]')];
    if (!sections.length) return null;
    // The element above the place, and the one below it.
    const above = placeAt(event.y, sections.length, (i) => sections[i].getBoundingClientRect());
    const a = sections[above].dataset.section!;
    const b = sections[above + 1]?.dataset.section ?? null;
    const refuses = (id: string) =>
      !!payload &&
      payload.project === project &&
      payload.ids.some((d) => d === id || isAncestor(tree, d, id));
    const choices = dropChoices(tree, a, b, refuses);
    if (!choices.length) return null;
    const box = column.getBoundingClientRect();
    const chosen = nearestChoice(choices, depthAt(event.x, box.left + GUTTER));
    const name = project.node(chosen.name)?.title || t('project-untitled');
    const ra = sections[above].getBoundingClientRect();
    const rb = sections[above + 1]?.getBoundingClientRect();
    return {
      parent: chosen.parent,
      index: chosen.index,
      depth: chosen.depth,
      label:
        chosen.say === 'under'
          ? t('text-drop-under', { name })
          : chosen.say === 'before'
            ? t('text-drop-before', { name })
            : t('text-drop-after', { name }),
      top: lineBetween(ra, rb, box.top),
      indent: dropIndent(chosen.depth, column.offsetWidth),
    };
  }

  /** Whether what is dragged goes among the elements, where an element dragged there would stand. */
  const amongElements = (payload: DropEvent['payload']) => payload.kind === 'elements';

  function ondrop(event: DropEvent) {
    if (amongElements(event.payload)) {
      const at = slotAt(event);
      slot = null;
      if (at) dropElements(event, at);
      return;
    }
    const target = drop ?? targetAt(event);
    drop = null;
    if (!target) return;
    const hashes = imagesDragged(event.payload);
    if (hashes.length) {
      // Where a text is being written, the text itself takes the picture,
      // of the file a figure shows: itself, or a copy made of it.
      const into = target.id;
      void (async () => {
        const chosen = [];
        for (const hash of hashes) {
          const picture = await pictures.forFigure(hash);
          if (picture) chosen.push(picture);
        }
        if (!chosen.length) return;
        project.checkpoint();
        for (const picture of chosen)
          project.addFigure(into, picture, widthFor(picture), captionFor(project, into, 'figure'));
        project.checkpoint();
      })();
      // What was put into a text that is folded away is shown.
      folding.open(target.id);
      current = target.id;
      return;
    }
    if (event.payload.kind === 'references') {
      const ids = event.payload.data as string[];
      project.checkpoint();
      project.cite(target.id, ids);
      project.checkpoint();
      for (const id of ids) onkeep(id);
      folding.open(target.id);
      current = target.id;
      return;
    }
  }

  /** Puts the elements dragged where the place chosen says. */
  function dropElements(event: DropEvent, place: DropSlot) {
    const payload = event.payload.data as ElementsPayload;
    if (!takes(payload)) return;
    showMade(putDragged(project, payload, place, event.copy));
  }

  /** The first of the elements put somewhere is the current one, shown where it stands. */
  function showMade(made: string[]) {
    if (!made[0]) return;
    current = made[0];
    folding.reveal(project.tree(at), made[0]);
    tick().then(() =>
      scroller?.querySelector(`[data-section="${made[0]}"]`)?.scrollIntoView({ block: 'nearest' }),
    );
  }

  // ---- associations, in the margin ----

  let anchors = $state.raw(new Map<string, number>());
  let columnHeight = $state(0);
  /** How far out the numbers or the dots of how deep the elements stand reach, or the numbers along their texts: the associations stand outside them. */
  let depthWidth = $state(0);

  function measure() {
    if (!column) return;
    const base = column.getBoundingClientRect().top;
    const next = new Map<string, number>();
    let widest = 0;
    for (const el of column.querySelectorAll<HTMLElement>('[data-section]')) {
      const heading = el.querySelector<HTMLElement>('[data-part="title"]');
      if (!heading) continue;
      const r = heading.getBoundingClientRect();
      next.set(el.dataset.section!, Math.round(r.top - base + Math.min(r.height / 2, 16)));
      if (!project.links.length) continue;
      widest = Math.max(widest, el.querySelector<HTMLElement>('.depth')?.offsetWidth ?? 0);
      const n = el.querySelector<HTMLElement>('[data-outmost]')?.dataset.outmost;
      const number = n && el.querySelector(`.line-number[data-side="left"][data-number="${n}"]`);
      if (number)
        widest = Math.max(
          widest,
          el.getBoundingClientRect().left - number.getBoundingClientRect().left,
        );
    }
    anchors = next;
    depthWidth = widest;
    columnHeight = column.offsetHeight;
  }

  $effect(() => {
    if (!column) return;
    void rows;
    void project.links;
    if (project.links.length) void numbersOfTexts(project, documentAt);
    // Measured in the next frame: a change made while sizes are being
    // reported would be reported as a loop.
    let frame = requestAnimationFrame(measure);
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    observer.observe(column);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  });

  // The end of an association is the element itself, or what it is folded away under.
  const brackets = $derived(
    bracketsOf(project.linksOf(at), anchors, (id) => folding.hiddenUnder(tree, id) ?? id),
  );

  const past = $derived(depthWidth && brackets.length ? depthWidth + DEPTH_GAP : 0);
  const marginWidth = $derived(marginFor(brackets, past));

  let hoveredLink = $state<string | null>(null);

  function linkWords(b: Bracket): string {
    const link = project.links.find((l) => l.id === b.id);
    if (!link) return '';
    const name = (id: string) => truncate(project.node(id)?.title || t('project-untitled'), 40);
    const words = link.label.replace(/\n+/g, ' ');
    return `${endsWritten(name(link.from), name(link.to), link.arrow)}${words ? ` · ${words}` : ''}`;
  }

  function linkMenu(event: MouseEvent, b: Bracket) {
    event.preventDefault();
    const link = project.links.find((l) => l.id === b.id);
    if (!link) return;
    openMenu(
      pointRect(event.clientX, event.clientY),
      associationMenu(linkHolderOf(project), link, {
        write: () => (labelling = { id: b.id, value: b.label, top: (b.top + b.bottom) / 2 }),
        goTo: async (id) => {
          if (folding.reveal(tree, id)) await tick();
          scroller
            ?.querySelector(`[data-section="${id}"]`)
            ?.scrollIntoView({ block: 'center', behavior: 'smooth' });
          current = id;
        },
      }),
    );
  }

  function pick(id: string) {
    if (linkFrom && linkFrom !== id) {
      project.checkpoint();
      project.addLink(linkFrom, id);
      project.checkpoint();
    }
    linkFrom = null;
  }

  function commitLabel(value: string) {
    if (!labelling) return;
    project.checkpoint();
    project.setLinkLabel(labelling.id, value);
    project.checkpoint();
    labelling = null;
  }
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key === 'Escape' && linkFrom) linkFrom = null;
  }}
/>

<div class="text-view" style:--margin="{marginWidth}px" data-at-top={atTop ?? undefined}>
  {#if searching}
    <SearchBar bind:this={bar} search={searching} onclose={() => closeSearch(true)} />
  {/if}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    bind:this={scroller}
    class="scroller"
    tabindex="-1"
    data-come-into
    {@attach takesCursor}
    onscroll={() => {
      searching?.scrolled();
      // What is at the top is kept with the view, whether the outline is there or not.
      findTop();
    }}
    use:dropTarget={{
      accepts: (p) =>
        (p.kind === 'elements' && takes(p.data as ElementsPayload)) ||
        imagesDragged(p).length > 0 ||
        p.kind === 'references',
      leaves: besidesImages,
      ondrop,
      onover: (e) => {
        drop = e && !amongElements(e.payload) ? targetAt(e) : null;
        slot = e && amongElements(e.payload) ? slotAt(e) : null;
      },
    }}
    onkeydowncapture={onkeydown}
    {oncontextmenu}
  >
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div class="page" onmousedown={pressBetween}>
      <!-- The associations stand in the left margin, beside the names they join. -->
      <div class="margin" aria-label={t('text-associations')}>
        <svg width={marginWidth} height={columnHeight} aria-hidden="true">
          <!-- Drawn from the edge of the text outwards: mirrored, so that the edge is at nought. -->
          <g transform="translate({marginWidth - past} 0) scale(-1 1)">
            {#each brackets as b (b.id)}
              <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
              <g
                class="bracket"
                class:hot={hoveredLink === b.id || current === b.from || current === b.to}
                data-link={b.id}
                style:--link={b.colour ? kindColour(b.colour).ink : null}
                onpointerenter={() => (hoveredLink = b.id)}
                onpointerleave={() => (hoveredLink = null)}
                onclick={(e) => linkMenu(e, b)}
                oncontextmenu={(e) => linkMenu(e, b)}
                use:tooltip={{ text: linkWords(b), side: 'right' }}
              >
                <path d={b.path} class="hit" />
                <path d={b.path} class="line" />
                {#each [{ y: b.top, head: b.heads.top }, { y: b.bottom, head: b.heads.bottom }] as end, i (i)}
                  {#if end.head}
                    <path d={marginHead(end.y)} class="head" />
                  {:else}
                    <circle cx="1.5" cy={end.y} r="2.2" />
                  {/if}
                {/each}
              </g>
            {/each}
          </g>
        </svg>
        {#if labelling}
          <div class="label-input" style:top="{labelling.top - 13}px">
            <LinesField
              value={labelling.value}
              placeholder={t('project-link-placeholder')}
              label={t('project-link-label')}
              ondone={commitLabel}
              oncancel={() => (labelling = null)}
            />
          </div>
        {/if}
      </div>

      <div class="column" bind:this={column} data-notes>
        {#if slot && drag.payload}
          <!-- Where what is dragged would go: the line indented as deep as it would stand. -->
          <div class="drop-line" style:top="{slot.top}px" style:left="{slot.indent}px">
            <span>{slot.label}</span>
          </div>
        {/if}
        {#each rows as row (row.id)}
          {@const node = project.nodes.get(row.id)}
          {#if node}
            <TextSection
              {project}
              {at}
              {documentAt}
              {node}
              level={row.level}
              {depthShown}
              number={numbers.get(row.id) ?? null}
              headingNumber={numberOf(row.id)}
              says={says?.(row.id)}
              active={active.includes(row.id)}
              focus={focus?.id === row.id ? focus : null}
              selected={current === row.id}
              pale={row.pale}
              drop={filesOver === row.id
                ? 'inside'
                : drop?.id === row.id && drag.payload
                  ? drop.where
                  : null}
              linkable={!!linkFrom && linkFrom !== row.id}
              others={othersAt(row)}
              foldable={row.foldable}
              folded={!!row.hidden}
              openable={row.foldable && folding.anyFoldedUnder(tree, row.id)}
              onfold={fold}
              onactivate={activate}
              {onaction}
              onfocused={(id) => (current = id)}
              {ongrip}
              {onmenu}
              onpick={pick}
              {onkeep}
              {onpage}
              onreferred={toReferred}
              ongo={(id) => void go(id, 'title', 'start')}
              {still}
              onready={(id, e) => {
                if (e) editors.set(id, e);
                else editors.delete(id);
              }}
            />
          {/if}
        {/each}
      </div>
    </div>
  </div>

  <footer>
    {#if linkFrom}
      <span class="linking">
        {#each linkingHint as piece, i (i)}
          {#if piece.name}<kbd>{piece.text}</kbd>{:else}{piece.text}{/if}
        {/each}
      </span>
    {:else}
      <span>{t('project-words', { count: counted.words })}</span>
      {#if counted.notes}<span>{t('text-notes', { count: counted.notes })}</span>{/if}
      {#if progress}<span class="progress">{progressWords(progress).join(' · ')}</span>{/if}
      <span class="keys">
        {#each keysHint as piece, i (i)}
          {#if piece.name}<kbd>{piece.text}</kbd>{:else}{piece.text}{/if}
        {/each}
      </span>
    {/if}
  </footer>
</div>

<style>
  /* The sheet of the text lies on a desk of another shade, where no text goes. */
  .text-view {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    background: var(--desk);
  }
  /* The text is a region of its own: how large it is does not follow from
     what is written in it, and what is written changes nothing outside
     it. Without this being said, every key has the whole window laid out
     and painted anew, what stands beside the text with it. */
  .scroller {
    contain: strict;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
    scroll-padding: 80px 0;
    outline: none;
  }
  .page {
    display: grid;
    grid-template-columns: var(--margin) minmax(0, 1fr);
    max-width: calc(780px + var(--margin));
    min-height: 100%;
    margin: 0 auto;
    padding: 56px 40px 40vh 12px;
    font-size: var(--text-size, 17px);
    background: var(--paper);
    border-left: 1px solid var(--line);
    border-right: 1px solid var(--line);
  }
  .column {
    position: relative;
    min-width: 0;
    /* The text is set in by the width it has: see `TextSection`. */
    container-type: inline-size;
  }
  .drop-line {
    position: absolute;
    right: 0;
    height: 2px;
    margin-top: -1px;
    border-radius: 2px;
    background: var(--accent);
    pointer-events: none;
    z-index: 3;
  }
  .drop-line::before {
    content: '';
    position: absolute;
    left: -4px;
    top: -3px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--accent);
  }
  .drop-line span {
    position: absolute;
    left: 10px;
    bottom: 4px;
    padding: 1px 6px;
    border-radius: var(--radius-s);
    background: var(--accent);
    color: var(--accent-ink);
    font-family: var(--font-ui);
    font-size: var(--text-xs);
    white-space: nowrap;
  }
  .margin {
    position: relative;
  }
  /* As high as the column, and no part of how high the page is: in the
     grid's row it would keep the row, and the column stretched to it, as
     high as it was measured, and the text could not grow shorter when
     something is folded away. */
  .margin svg {
    position: absolute;
    top: 0;
    left: 0;
    display: block;
    overflow: visible;
  }
  .bracket {
    cursor: pointer;
    pointer-events: stroke;
  }
  .bracket .line {
    fill: none;
    stroke: var(--link, var(--gold));
    stroke-width: 1.15;
    opacity: 0.6;
    transition:
      opacity var(--fast) var(--ease),
      stroke-width var(--fast) var(--ease);
  }
  .bracket .hit {
    fill: none;
    stroke: transparent;
    stroke-width: 10;
  }
  .bracket circle,
  .bracket .head {
    fill: var(--link, var(--gold));
    opacity: 0.6;
    pointer-events: none;
  }
  .bracket.hot .line {
    opacity: 1;
    stroke-width: 2;
  }
  .bracket.hot circle,
  .bracket.hot .head {
    opacity: 1;
  }
  .label-input {
    position: absolute;
    z-index: 2;
    left: 0;
  }
  .label-input :global(.lines-field) {
    width: 200px;
    min-height: 26px;
    padding: 3px 8px;
    border: 1px solid var(--gold);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    font-size: var(--text-sm);
    outline: none;
    box-shadow: var(--shadow-2);
  }
  footer {
    display: flex;
    align-items: center;
    gap: 16px;
    flex: none;
    height: 28px;
    overflow: hidden;
    padding: 0 16px;
    border-top: 1px solid var(--line);
    font-size: var(--text-xs);
    color: var(--ink-3);
    white-space: nowrap;
  }
  /* The keys give way first where the line is narrow. */
  .keys {
    margin-left: auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--ink-4);
  }
  .keys kbd {
    font-size: 10.5px;
    padding: 0 4px;
    min-width: 0;
  }
  .linking {
    color: var(--gold);
    font-weight: 500;
  }
</style>
