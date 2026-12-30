<script lang="ts">
  /**
   * The pages of a document in a side, or in a window of their own
   * (`window/PagesWindow.svelte`), read and scrolled as a book: one under
   * another, or two that face each other beside each other. What is clicked on
   * them is marked out (`Marked.svelte`; what can be taken, and what a click takes,
   * is in `ways.ts`; several boxes are taken with Shift, or by drawing round them,
   * `drawn-round.svelte.ts`; and in a text it puts the cursor, `writing/`), and beside them stands the panel (`panel/Panel.svelte`), with
   * what can be done with it (`doing/`) and all that can be said of it
   * (`adjusting.ts`), or of all that is typeset where nothing is taken: so nothing
   * on the pages moves when something is taken. How the pages are shown is chosen
   * in the bar of the side (`PagesTools.svelte`), which reads this view by the
   * functions it exports.
   *
   * Each page has its place from its size, and only those in view and near it
   * stand in the document, so that a book of a thousand pages is scrolled as
   * one of ten. What is in the middle of the view is kept there while anything
   * else changes: the zoom, the width of the side, the pages themselves while
   * one writes in the text beside.
   */
  import { flushSync, onDestroy, onMount, tick, untrack } from 'svelte';
  import FilePlus from '@lucide/svelte/icons/file-plus';
  import LayoutTemplate from '@lucide/svelte/icons/layout-template';
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
  import { openPath } from '$lib/api/documents';
  import {
    pagesBoxes,
    pagesDrawn,
    type BoxSaid,
    type DesignChanges,
    type Found,
    type Laying,
    type Leads,
    type MapThing,
    type Spot,
    type TextPlace,
    type Place,
    type Zoom,
    type KindOf,
  } from '$lib/api/pages';
  import { sayDesignIn } from '$lib/document/designs';
  import { documents } from '$lib/document/documents.svelte';
  import AnnotationDialog from '$lib/editor/AnnotationDialog.svelte';
  import { annotateLine, annotationAsked, type AnnotationAsked } from '$lib/editor/annotations';
  import { linesShown } from '$lib/editor/lines-shown';
  import { t } from '$lib/i18n';
  import type { PagesLeft } from '$lib/api/pages';
  import { numbersOfTexts } from '$lib/numberings/counted.svelte';
  import { putting } from '$lib/numberings/putting.svelte';
  import { besideText } from '$lib/numberings/standing';
  import { kindsAt } from '$lib/project/model/document-kinds';
  import { RECORD } from '$lib/project/model/origins';
  import { isMade } from '$lib/project/model/spots';
  import { sideWidth } from '$lib/sides/layout';
  import { panes } from '$lib/sides/panes.svelte';
  import type { Project } from '$lib/project/model/project.svelte';
  import type { Undone } from '$lib/project/model/undone';
  import { shortcuts } from '$lib/shell/keys.svelte';
  import { testHook } from '$lib/shell/testing';
  import Button from '$lib/ui/Button.svelte';
  import Divider from '$lib/ui/Divider.svelte';
  import EmptyState from '$lib/ui/EmptyState.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { openContextMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { notify, notifyError } from '$lib/ui/toast.svelte';
  import { levelsAt } from '$lib/document/levels';
  import { clampZoom, PX_PER_PT, stepped } from '$lib/ui/zoom';
  import { newId } from '$lib/util/id';
  import { Adjusting } from './adjusting.svelte';
  import Asked from '$lib/ui/Asked.svelte';
  import { Doing } from './doing/doing.svelte';
  import { outsideOf, takeOutside, watchPastes } from './doing/outside';
  import { rightClick } from './doing/right-click';
  import type { On } from './doing/things';
  import Panel from './panel/Panel.svelte';
  import { PanelState } from './panel/state.svelte';
  import { pageToDrawOn } from './boxes/following';
  import { tellTheList } from './boxes/in-the-list.svelte';
  import { drawn } from './drawn';
  import { DrawnRound, isBare, isGround } from './drawn-round.svelte';
  import { isOn } from './doing/layers';
  import Edges from './Edges.svelte';
  import { taken, wantedOnPages } from './going.svelte';
  import {
    AROUND,
    followed,
    lay,
    pageAt,
    pageInView,
    placeAt,
    pointOf,
    roomForTwo,
    scaleOf,
    seen,
  } from './laid';
  import Folds from './Folds.svelte';
  import Borders from './borders/Borders.svelte';
  import Waiting from './boxes/Waiting.svelte';
  import { Bordered } from './borders/bordered.svelte';
  import Marked from './Marked.svelte';
  import Dragged from './moving/Dragged.svelte';
  import Moved from './moving/Moved.svelte';
  import { Moving } from './moving/moving.svelte';
  import { chooseFontFor } from './fields/font-for-script';
  import { Pages } from './pages.svelte';
  import { remarksOf, type Remark } from './remarks';
  import { elementName } from './told';
  import { chooseFont, fontsTold } from '$lib/document/carrying-fonts';
  import { numbersUi, tellNumbers } from './numbers/asked.svelte';
  import PageNumbersPopover from './numbers/PageNumbersPopover.svelte';
  import Numbers from './numberings/Numbers.svelte';
  import { NumbersOnPages } from './numberings/on-pages.svelte';
  import { Taking, type Point } from './taking.svelte';
  import { newForBox, newTextsIn, placeForNew } from '$lib/document/boxes';
  import { elementWith, type PictureOf } from './adding/picture';
  import { drawBox, drawnIn, type Rect } from './drawn-boxes';
  import { layPage } from './laying';
  import GoingOnShown from './through/GoingOn.svelte';
  import { GoingOn } from './through/going-on.svelte';
  import Through from './through/Through.svelte';
  import { lettersAt, wordsOn, written } from './testing';
  import {
    holderOf,
    inwards,
    isText,
    outOfSign,
    same,
    stepOf,
    wayOf,
    type LevelOf,
    type Way,
  } from './ways';
  import { followable } from './leading';
  import { isMadeFor, nameByWords, writtenInBox } from './writing/made';
  import { textSaid } from './through/going-on';
  import Pen from './writing/Pen.svelte';
  import { printedBy } from './writing/printed';
  import { Writing } from './writing/writing.svelte';
  import Written from './writing/Written.svelte';
  import Levels from './levels/Levels.svelte';
  import { levelsAsked, levelsTaken } from './levels/asked.svelte';
  import Tabs from './row/Tabs.svelte';
  import { atLeft, facedBy } from './sides';
  import { firstUnder, under } from './under';
  import Coming from './adding/Coming.svelte';
  import Designing from './designs/Designing.svelte';
  import { holdDesigns } from './designs/designs.svelte';
  import { Drawing } from './adding/drawing.svelte';
  import type { Adds } from './adding/adding';
  import { EditingPoints } from './shapes/editing-points.svelte';
  import Points from './shapes/Points.svelte';
  import { pickedAt } from './images/picking';
  import { isOpen } from './shapes/runs';
  import AllPages from './all/AllPages.svelte';
  import { AllShown } from './all/shown.svelte';
  import NewTextsAsked from './boxes/NewTextsAsked.svelte';
  import Marks from './told/Marks.svelte';
  import { Telling } from './told/telling.svelte';
  import Words from './told/Words.svelte';
  import Ties from './ties/Ties.svelte';
  import { Tying } from './ties/tying.svelte';
  import ChoosingTypes from './choosing/Choosing.svelte';
  import { Choosing } from './choosing/choosing-types.svelte';
  import { choosingAsked, choosingTaken } from './choosing/asked.svelte';
  import { Changing } from './choosing/changing.svelte';
  import OptionChanged from './choosing/OptionChanged.svelte';
  import Kept from './keeping/Kept.svelte';
  import KeptMarks from './keeping/KeptMarks.svelte';
  import {
    arePagesKept,
    keepPages,
    keptIn,
    keptTold,
    letPagesGo,
    type KeptLine,
  } from './keeping/kept';

  interface Props {
    project: Project;
    projectId: string;
    /** What the pages are in, a side or a window of their own, by its key. */
    side: string;
    /** The document: the element whose branch it is. The view is made for it, and made anew for another. */
    at: string;
    /** Where its pages were left, if they were read before. */
    left?: PagesLeft | null;
    /** Where they stand now, told of the document the view was made for, a moment after the scrolling rests and when it goes. */
    onleft?: (at: string, left: PagesLeft) => void;
    /** An element to go to, when the side is asked to show one. */
    reveal?: string | null;
    /** The element is being gone to: it is not to be gone to again when the side comes back to its pages. */
    onreveal?: () => void;
    /** Shows in the text what stands on a page: the letters of a word, from the spot up to `to`. */
    ontext: (spot: Spot, to: number) => void;
    /** Whether the side has the focus: its keys are then those of the pages. */
    focused?: boolean;
  }

  let {
    project: given,
    projectId: givenId,
    side,
    at: givenAt,
    left = null,
    onleft,
    reveal = null,
    onreveal,
    ontext,
    focused = false,
  }: Props = $props();

  // The view is made for one document of one project, and made anew for another. What holds it may
  // let go of the project before the view is gone, as the window of the pages does when it follows
  // another document: what reads the view meanwhile, as the bar over the pages does, reads the
  // project it was made for, never nothing.
  // svelte-ignore state_referenced_locally
  const [project, projectId, at] = [given, givenId, givenAt];
  // What the view is of holds as long as it lasts: what is told as it goes is of that, and not of what comes.
  // svelte-ignore state_referenced_locally
  const [document_, beside, tell, before] = [at, side, onleft, left];
  // svelte-ignore state_referenced_locally
  const key = `${side}-${newId()}`;
  // svelte-ignore state_referenced_locally
  const pages = new Pages(key, project, at);
  pages.follow();
  // svelte-ignore state_referenced_locally
  const taking = new Taking(pages, project);
  taking.follow();
  // svelte-ignore state_referenced_locally
  const adjusting = new Adjusting(taking, pages, project, at);
  // The list of documents is told on which pages elements have their boxes.
  // svelte-ignore state_referenced_locally
  tellTheList({
    project,
    get pages() {
      return pages.pages;
    },
    get boxed() {
      return pages.boxed;
    },
  });

  // Page numbers… in the menu of an element of the document, which leads to the pages it speaks of (`numbers/`).
  const numbersShown = {
    project,
    at,
    get pages() {
      return pages.pages;
    },
    get numbering() {
      return pages.numbering;
    },
    pageOf: async (element: string) =>
      (await pages.find({ element, steps: ['name'], at: 0 }, 1))?.page ?? null,
    go: (page: number) => toPage(page),
  };
  // svelte-ignore state_referenced_locally
  tellNumbers(numbersShown);

  // The designs of the pages, another chosen for a page and one made of it (`designs/`).
  // svelte-ignore state_referenced_locally
  holdDesigns({
    key,
    project,
    at,
    pages,
    taking,
    adjusting,
    panel: () => {
      if (!panelOpen) showPanel(true);
      return panelEl ?? null;
    },
  });

  // ---- the panel beside the pages ----

  /** As wide as what stands beside a side is where nothing was dragged. */
  const PANEL = 340;
  /** So wide must the view be for the panel to stand beside the pages: else it lies over them. */
  const BOTH = 700;
  let wide = $state(0);
  /** Whether what each level does is shown (`levels/`), in the same place: what is taken stands over it. */
  let levelsShown = $state(false);
  const panelState = new PanelState();
  let panelEl = $state<HTMLElement>();
  /** There is room for it beside the pages: it is then shown or not in every view alike, as the window keeps it. */
  const roomy = $derived(wide >= BOTH);
  /** Where it lies over the pages it is shown only once it was asked for there. */
  let over = $state(false);
  const panelOpen = $derived(roomy ? panes.pagesPanel : over);
  /** Something stands in its place. */
  const beside_ = $derived(roomy && (panelOpen || levelsShown));
  const panelWidth = $derived(sideWidth(panes.pagesPanelWidth || PANEL, 0, wide || 2 * PANEL));

  /** The panel is shown, or closed; opened again it is as it was. */
  function showPanel(shown: boolean) {
    if (roomy) panes.pagesPanel = shown;
    else over = shown;
    // A kind and a level are taken only to show everything about them.
    if (!shown && (taking.taken?.over === 'kind' || taking.taken?.over === 'level')) taking.letGo();
    // What it is about stays in view, though the pages are now narrower.
    void tick().then(() => {
      const at = taking.taken && adjusting.there?.area;
      if (shown && at) bringIntoView(taking.taken!.page, at);
    });
  }
  $effect.pre(() => {
    const shown = panelOpen;
    untrack(() => {
      adjusting.whole = shown;
      void taking.whole(shown);
    });
  });
  function movePanel(dx: number) {
    panes.pagesPanelWidth = sideWidth(panelWidth, dx, wide);
  }

  /** Shows everything about a kind, which is taken where the pages are; nothing is marked of it on them. */
  async function lookOf(kind: KindOf) {
    allPages.show(false);
    if (choosing.shown) showChoosing(false);
    taking.take({ over: 'kind', kind, page: Math.max(1, asked) });
    showPanel(true);
  }

  /** Shows everything about the number, the name or the first paragraph of a level, over the panel of levels. */
  function lookOfLevel(level: LevelOf) {
    taking.take({ over: 'level', level, page: Math.max(1, asked) });
    showPanel(true);
  }

  /** Shows everything about what every name has, the style `heading`, over the panel of levels. */
  function lookOfAllNames() {
    taking.take({
      over: 'kind',
      kind: { id: 'heading', family: 'paragraph' },
      page: Math.max(1, asked),
    });
    showPanel(true);
  }

  /**
   * *Set together* of a level in the panel of levels: each by itself, its
   * number is given a box on the pages as dragging it off a name does; where
   * none of its elements is on them yet, it is told where the box comes.
   */
  async function togetherOfLevel(id: string, value: string) {
    const on = await adjusting.sayTogetherOf(id, value);
    if (!on) notify(t('levels-apart-later', { level: levelsAt(project, at).called(id) }));
  }

  /** Shows what each level does beside the pages, or not. */
  function showLevels(shown: boolean) {
    if (shown) {
      taking.letGo();
      tying.letGo();
      allPages.show(false);
      showChoosing(false);
    }
    levelsShown = shown;
  }
  // Asked for from Document properties.
  $effect(() => {
    if (levelsAsked(beside))
      untrack(() => {
        levelsTaken(beside);
        showLevels(true);
      });
  });

  /** Whether what is taken is in view: where it moves as it is adjusted there, it is followed. */
  let follows = false;
  /** The pages it was last read on. */
  let read: typeof taking.seen = [];
  const within = () => {
    const [at, area] = [taking.taken, adjusting.there?.area];
    return !!at && !at.over && !!at.box && !!area && inView(at.page, area);
  };
  /** Whether any of a part of a page is in view. */
  function inView(page: number, area: { y: number; height: number }): boolean {
    if (!laid.tops[page - 1]) return false;
    const top = laid.tops[page - 1] + area.y * scale;
    return top + area.height * scale > scrolled && top < scrolled + room.height;
  }
  /** Whether as much of a part of a page is seen as half of it, or of the view where it is higher than that. */
  function isSeen(page: number, { x, y, width, height }: Rect): boolean {
    if (!laid.tops[page - 1]) return false;
    const over = (from: number, long: number, scrolled: number, room: number) =>
      Math.min(from + long, scrolled + room) - Math.max(from, scrolled) >= Math.min(long, room) / 2;
    const [left, top] = [laid.lefts[page - 1] + x * scale, laid.tops[page - 1] + y * scale];
    return (
      over(left, width * scale, scrolledLeft, room.width) &&
      over(top, height * scale, scrolled, room.height)
    );
  }
  /** The middle of what is seen of a page, in points of it; of one that is out of view its own. */
  function middleOf(n: number) {
    const { width, height } = pages.pages[n - 1];
    const along = (from: number, long: number, scrolled: number, room: number) => {
      const [first, last] = [Math.max(from, scrolled), Math.min(from + long, scrolled + room)];
      return first < last ? ((first + last) / 2 - from) / scale : long / 2 / scale;
    };
    if (!laid.tops[n - 1]) return { x: width / 2, y: height / 2 };
    return {
      x: along(laid.lefts[n - 1], laid.widths[n - 1], scrolledLeft, room.width),
      y: along(laid.tops[n - 1], laid.heights[n - 1], scrolled, room.height),
    };
  }
  $effect(() => {
    // Read again as another thing is taken, as it is scrolled, and once all has come of pages made
    // anew: until then the old place of it on them says nothing.
    void [taking.taken, scrolled];
    if (taking.seen !== pages.pages) return;
    untrack(() => {
      const there = within();
      const at = taking.taken;
      // A page is not followed: it was gone out to from what was adjusted.
      if (!there && follows && adjusting.whole && at?.box && taking.seen !== read) {
        const area = adjusting.there?.area;
        if (area) void tick().then(() => bringIntoView(at.page, area));
      }
      read = taking.seen;
      follows = there;
    });
  });

  // ---- how they lie ----

  let zoom = $state<Zoom>(before?.zoom ?? null);
  /** Two beside each other, or one, as chosen; where neither was, two where there is room for them. */
  let two = $state<boolean | null>(before?.two ?? null);
  let room = $state.raw({ width: 0, height: 0 });
  let scrolled = $state(0);
  let scrolledLeft = $state(0);
  /** The page gone to last, which is said while it is seen. */
  let asked = $state(0);

  const count = $derived(pages.pages.length);
  /** Whether there are two to choose: a document of which no page faces another has none. */
  const faces = $derived(!pages.sides.single && count > 1);
  const paired = $derived(faces && (two ?? roomForTwo(pages.pages, room)));
  const scale = $derived(scaleOf(zoom, pages.pages, paired, room));
  const laid = $derived(lay(pages.pages, scale, paired, room.width, pages.sides));
  const near = $derived(seen(laid, scrolled, scrolled + room.height));
  /** The page of a box that is held to be dragged to another, kept drawn though it is scrolled far from it. */
  let holding = $state<number | null>(null);
  /** The pages that stand in the document: those near the view, and the one something on is held. */
  const drawnPages = $derived(
    holding && !near.near.includes(holding)
      ? [...near.near, holding].sort((a, b) => a - b)
      : near.near,
  );
  const page = $derived(pageInView(laid, scrolled, room.height, asked));

  $effect(() => {
    const { view, near: all } = near;
    if (room.height && !allPages.shown && !choosing.shown)
      untrack(() => {
        pages.look(view, all);
        taking.see(view);
      });
  });

  // ---- the place, kept ----

  let scroller = $state<HTMLDivElement>();
  /** Whether the pages are to stand where they were left: from the top, where they never were. */
  let placed = !!before;
  /** What is in the middle of the view, and is to stay there. */
  let place: Place = before?.place ?? { page: 1, x: 0.5, y: 0 };
  /** Whether the view stands at its place: it has its size, and the pages are there. Before that it is nowhere. */
  let standing = false;
  /** Where the view was put by `stand`: a scroll to there is not the reader's. */
  let put = { x: -1, y: -1 };
  /** Those who wait until the view stands at its place. */
  let waiting: (() => void)[] = [];
  let gone = false;

  /** Puts what is to be in the middle of the view there, after what is laid out has changed and been drawn. */
  function stand() {
    const el = scroller;
    if (!el || !room.width || !count) return;
    if (!standing && !placed) {
      // Never read before: from the top.
      place = { page: 1, x: 0.5, y: 0 };
      el.scrollTop = 0;
    } else {
      const to = pointOf(laid, place);
      scrollTo(to.x - room.width / 2, to.y - room.height / 2);
    }
    put = { x: el.scrollLeft, y: el.scrollTop };
    scrolled = el.scrollTop;
    scrolledLeft = el.scrollLeft;
    if (!standing) {
      standing = true;
      if (!placed) place = middle();
      for (const told of waiting.splice(0)) told();
    }
  }

  function scrollTo(x: number, y: number) {
    const el = scroller!;
    // Less than a pixel away is there: nothing is to tremble while one writes beside.
    if (Math.abs(el.scrollLeft - x) >= 1) el.scrollLeft = x;
    if (Math.abs(el.scrollTop - y) >= 1) el.scrollTop = y;
  }

  function middle(): Place {
    const found = placeAt(
      laid,
      (scroller?.scrollLeft ?? 0) + room.width / 2,
      (scroller?.scrollTop ?? 0) + room.height / 2,
    );
    // Of two with the spine in the middle, the right one where that was gone to.
    const right =
      laid.two && found.x === 1 && asked > 0 && asked === facedBy(found.page, pages.sides, count);
    return right ? { ...found, page: asked, x: 0 } : found;
  }

  function onscroll() {
    const el = scroller;
    if (!el || !standing) return;
    scrolled = el.scrollTop;
    scrolledLeft = el.scrollLeft;
    if (Math.abs(el.scrollLeft - put.x) < 1 && Math.abs(el.scrollTop - put.y) < 1) return;
    put = { x: -1, y: -1 };
    asked = page === asked ? asked : 0;
    place = middle();
    toKeep();
  }

  // The side has another size: it is read once the window has one, since it is first drawn with none.
  function measure() {
    const [width, height] = [scroller?.clientWidth, scroller?.clientHeight];
    if (!width || !height || (width === room.width && height === room.height)) return;
    room = { width, height };
    if (!count) return;
    flushSync();
    stand();
  }
  onMount(() => {
    const el = scroller;
    if (!el) return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    return () => observer.disconnect();
  });

  // The pages were made anew: what is read stays in view, though pages came or went before it.
  let were: typeof pages.pages = [];
  $effect(() => {
    const now = pages.pages;
    untrack(() => {
      if (standing) place = { ...place, page: followed(were, now, place.page, pages.readOn) };
      were = now;
      stand();
      pages.read = null;
      void hold();
    });
  });

  /** Says what is read: a letter in the middle of the page, so that a line more before it does not put it on the next. */
  async function hold() {
    const n = place.page;
    if (!standing || pages.read?.page === n) return;
    pages.read = null;
    const map = await pages.map(n);
    if (gone || !map || place.page !== n) return;
    // Of a page that ends before its middle, the first.
    const spot = firstUnder(map, (pages.pages[n - 1]?.height ?? 0) / 2) ?? firstUnder(map, 0);
    const text = spot?.element && project.stampOf(spot.element);
    if (text) pages.read = { page: n, spot, text };
  }

  /** Where the view stands is told a moment after it rests. */
  let keeping: ReturnType<typeof setTimeout> | undefined;
  function toKeep() {
    clearTimeout(keeping);
    keeping = setTimeout(keep, 200);
  }
  function keep() {
    clearTimeout(keeping);
    keeping = undefined;
    if (!gone) void hold();
    tell?.(document_, leftNow());
  }
  /** Where the pages stand, and how they are shown. */
  export function leftNow(): PagesLeft {
    const round = (n: number) => Math.round(n * 10000) / 10000;
    return { place: { page: place.page, x: round(place.x), y: round(place.y) }, zoom, two };
  }
  /** Stands the pages where they stood elsewhere, shown as they were there. */
  export function standAt(left: PagesLeft) {
    ({ place, zoom, two } = left);
    placed = true;
    asked = 0;
    flushSync();
    stand();
    toKeep();
  }
  onDestroy(() => {
    gone = true;
    clearTimeout(lighting);
    if (keeping !== undefined) keep();
  });

  // Where the panel takes of the room or gives it back, the pages are laid out anew at once, before
  // the browser finds that they have another.
  $effect(() => {
    void [beside_, panelWidth];
    untrack(measure);
  });

  // ---- going to a page, and larger and smaller ----

  /** Goes to a page, its top at the top of the view. */
  function toPage(n: number) {
    if (allPages.shown) return allPages.view?.toPage(n);
    if (!standing || !scroller || !count) return;
    const to = Math.min(count, Math.max(1, n));
    scroller.scrollTop = laid.tops[to - 1] - AROUND.top;
    scrolled = scroller.scrollTop;
    asked = to;
    put = { x: -1, y: -1 };
    place = middle();
    toKeep();
  }

  function zoomTo(next: Zoom) {
    allPages.show(false);
    showChoosing(false);
    zoom = typeof next === 'number' ? clampZoom(next) : next;
    flushSync();
    stand();
    toKeep();
  }
  /** Zooms by so many tenths, from the factor the pages are shown at. */
  function zoomBy(steps: number) {
    if (allPages.shown) return allPages.view?.zoomBy(steps);
    const factor = scale / PX_PER_PT;
    const next = stepped(factor, steps);
    // Pages that are fitted may be smaller than the least that is chosen, and less is never more.
    if (steps > 0 ? next > factor : next < factor) zoomTo(next);
  }
  function setTwo(next: boolean) {
    two = next;
    // The spine was in the middle, or now is: of one page alone, its own middle.
    if (!next) place = { ...place, x: 0.5 };
    flushSync();
    stand();
    toKeep();
  }

  /** Whether the keys are those of the pages: the side has the focus, with it on the pages, in its bar or nowhere. */
  const here = () => {
    const on = document.activeElement;
    if (!on || on === document.body) return focused;
    return on.closest<HTMLElement>('[data-side-key]')?.dataset.sideKey === side;
  };
  onMount(() =>
    shortcuts.bind({
      'pages-zoom-in': { run: () => zoomBy(1), when: here },
      'pages-zoom-in-equal': { run: () => zoomBy(1), when: here },
      'pages-zoom-out': { run: () => zoomBy(-1), when: here },
      'pages-zoom-fit': { run: () => zoomTo(null), when: here },
      'pages-first': { run: () => toPage(1), when: here },
      'pages-last': { run: () => toPage(count), when: here },
      'pages-all': { run: () => showAll(!allPages.shown), when: here },
    }),
  );

  // Ctrl with the wheel: a tenth at a time, and the many small turns of a touchpad a tenth for each pause between them.
  onMount(() => {
    const el = scroller;
    let last = -Infinity;
    const onwheel = (event: WheelEvent) => {
      if (!(event.ctrlKey || event.metaKey) || !event.deltaY) return;
      event.preventDefault();
      if (event.timeStamp - last < 60) return;
      last = event.timeStamp;
      zoomBy(event.deltaY < 0 ? 1 : -1);
    };
    el?.addEventListener('wheel', onwheel, { passive: false });
    return () => el?.removeEventListener('wheel', onwheel);
  });

  // The pages have the keys where the side has the focus and nothing in the window has it, as
  // when the text that had it has given way to them.
  onMount(() => {
    if (focused && (!document.activeElement || document.activeElement === document.body))
      scroller?.focus({ preventScroll: true });
  });

  // ---- to the text, and from it ----

  /** The place after the last letter of any text. */
  const LAST = 2 ** 32 - 1;
  /** So near the edge of a box, in pixels, it is that edge which is pointed at. */
  const EDGE = 5;

  /**
   * Where the pointer is, in points: on the page it is over, whichever it is that heard it, since what is taken is
   * seen past its page and may lie over another; beside all pages past the edges of the one that heard it.
   */
  function pointAt(event: MouseEvent, heard: number): Point {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const [x, y] = [event.clientX - box.left, event.clientY - box.top];
    const [left, top] = [laid.lefts[heard - 1], laid.tops[heard - 1]];
    const page = pageAt(laid, left + x, top + y) ?? heard;
    return {
      page,
      x: (left + x - laid.lefts[page - 1]) / scale,
      y: (top + y - laid.tops[page - 1]) / scale,
      near: EDGE / scale,
    };
  }

  /** Whether a page is dragged by the tab under it. */
  let movesPage = $state(false);

  function onpointermove(event: PointerEvent, n: number) {
    // The maps of the pages in view are had ready once the pointer is over one.
    void pages.maps(near.view);
    const point = pointAt(event, n);
    // While words are marked, boxes drawn round or something is moved, nothing that a click would take is outlined.
    const moves = writing.dragging || round.frame || movesPage || moving.dragging;
    if (moves || points.dragging || numbers.dragging) {
      taking.out();
      numbers.out();
    } else if (numbers.over(event, point) || isPlacedAt(point)) taking.out();
    else void taking.over(point);
  }

  // ---- writing on the pages (`writing/`) ----

  let sheet = $state<HTMLDivElement>();
  /** Where a point of the window is on the page that is there, or nearest to it, in points. */
  const onPages = (clientX: number, clientY: number) => {
    const box = sheet?.getBoundingClientRect();
    if (!box || !count) return null;
    const place = placeAt(laid, clientX - box.left, clientY - box.top);
    const size = pages.pages[place.page - 1];
    return size && { page: place.page, x: place.x * size.width, y: place.y * size.height };
  };
  // svelte-ignore state_referenced_locally
  const writing = new Writing(pages, taking, project, at, {
    inWindow: (n, x, y) => {
      const box = sheet?.getBoundingClientRect();
      return {
        x: (box?.left ?? 0) + laid.lefts[n - 1] + x * scale,
        y: (box?.top ?? 0) + laid.tops[n - 1] + y * scale,
      };
    },
    pointAt: onPages,
    scale: () => scale,
    scroller: () => scroller,
    show: keepSeen,
    focus: () => scroller?.focus({ preventScroll: true }),
  });
  writing.follow();
  writing.makes = ({ page, box: name }, text) => {
    const map = pages.mapNow(page);
    const box = map?.boxes.find((one) => one.name === name);
    let made: string | null = null;
    const under = () => adjusting.newTexts.under();
    if (map && box)
      adjusting.change(() => (made = writtenInBox(project, at, map, box, text, under)));
    if (made && map && box && textSaid(project, at, map, box).heading === true) headed.add(made);
    return made;
  };
  writing.asks = ({ page, box: name }, then) => {
    const box = pages.mapNow(page)?.boxes.find((one) => one.name === name);
    return !!box && isMadeFor(project, at, box) && adjusting.newTexts.asksFirst(then);
  };
  writing.printed = printedBy(adjusting);
  /** Elements made in a box that prints the name of what it contains, which would have their first words twice. */
  const headed = new Set<string>();
  writing.leaves = (element) => {
    // It is no step of undo: that takes back what was written, and with the first letter of it the element and its name.
    if (!headed.has(element)) project.transact(() => nameByWords(project, element), RECORD);
  };

  /** Whether a way leads to a text, or to the words that are marked in one. */
  const isWord = (way: Way) => isText(way) || !!way.word;
  /** So near the top or the foot of the view, in pixels, the cursor is not left; and so far from it the line is then brought. */
  const CLOSE = 20;
  const CLEAR = 60;
  /** Scrolls no more than it must for the cursor to be seen. */
  function keepSeen(
    n: number,
    { x, y, width, height }: { x: number; y: number; width: number; height: number },
  ) {
    const el = scroller;
    if (!el || !standing || laid.tops[n - 1] === undefined) return;
    const top = laid.tops[n - 1] + y * scale;
    const left = laid.lefts[n - 1] + x * scale;
    if (top < el.scrollTop + CLOSE) el.scrollTop = top - CLEAR;
    else if (top + height * scale > el.scrollTop + room.height - CLOSE)
      el.scrollTop = top + height * scale - room.height + CLEAR;
    if (left < el.scrollLeft) el.scrollLeft = left - CLEAR;
    else if (left + width * scale > el.scrollLeft + room.width)
      el.scrollLeft = left + width * scale - room.width + CLEAR;
  }

  /** The box that is written in; and of what is taken there nothing but what the cursor does not show: a line, the space between two words, and a note. */
  const writtenIn = $derived(
    writing.stand && { page: writing.stand.page, box: { name: writing.stand.box, nth: 0 } },
  );
  const shownTaken = $derived(
    taking.follows && !writing.inNote
      ? taking.all.filter((way) => way.line || (!isWord(way) && !writing.inLine))
      : taking.all,
  );
  /** What stands where on a page, by which what is written and marked there is drawn: anew as it has come anew. */
  const mapOf = (n: number) => {
    void pages.mapped;
    return pages.mapNow(n) ?? taking.maps.get(n);
  };
  /** The page of what is taken, where that can be dragged there: a box is not while a line that it prints itself is written in. */
  const heldOn = $derived(writing.inLine ? null : taking.taken?.page);

  /** Where the cursor is in what holds the pages, for the editor that is not seen to stand there. */
  const pen = $derived.by(() => {
    const { stand } = writing;
    if (!stand || laid.tops[stand.page - 1] === undefined) return null;
    return {
      x: laid.lefts[stand.page - 1] + stand.x * scale,
      y: laid.tops[stand.page - 1] + stand.y * scale,
      height: stand.height * scale,
    };
  });

  // ---- the numbers along the texts (`numberings/`) ----

  // svelte-ignore state_referenced_locally
  const numbers = new NumbersOnPages(pages, writing, project, at, {
    inWindow: (n, x, y) => {
      // It is another place as they are scrolled: what follows it is told.
      void [scrolled, scrolledLeft];
      const box = sheet?.getBoundingClientRect();
      return {
        x: (box?.left ?? 0) + laid.lefts[n - 1] + x * scale,
        y: (box?.top ?? 0) + laid.tops[n - 1] + y * scale,
      };
    },
    pointAt: onPages,
    scale: () => scale,
    scroller: () => scroller,
    near: () => near.near,
    isBusy: () =>
      !!adjusting.picking || !!tying.waiting || !!goingOn.from || !!drawing.added || points.on,
  });
  numbers.follow();

  /** The words beside the line that the cursor is on, while they are asked for. */
  let annotating = $state.raw<(AnnotationAsked & { side: 'left' | 'right' }) | null>(null);
  function annotate() {
    const of = writing.paragraphs;
    const asked = of && annotationAsked(of.view.state);
    if (!asked) return;
    const text = numbersOfTexts(project, at).texts.get(of.element);
    const { annotations } = linesShown(documents.shownAt(project, at));
    annotating = { ...asked, side: besideText(text, annotations).annotations };
  }

  /** Whether a press puts the next number there, while *Place numbers* is on: in a text. */
  function isPlacedAt({ page, x, y }: Point): boolean {
    const map = putting.isOn(project) ? pages.mapNow(page) : undefined;
    return !!map && !!under(map, x, y)?.thing?.lines;
  }

  /** While *Place numbers* is on, the next is put at the letter that is pressed; else it is a press as any other. */
  async function placeOrPress(point: Point, count: number) {
    if (await numbers.place(point)) toPages();
    else void press(point, count);
  }

  // ---- several boxes taken by drawing round them ----

  const round = new DrawnRound(pages, taking, {
    pointAt: (clientX, clientY) => {
      const box = sheet?.getBoundingClientRect();
      return box && count ? { x: clientX - box.left, y: clientY - box.top } : null;
    },
    onPage: (n, { x, y, width, height }) => ({
      x: (x - laid.lefts[n - 1]) / scale,
      y: (y - laid.tops[n - 1]) / scale,
      width: width / scale,
      height: height / scale,
    }),
    view: () => near.view,
  });
  onDestroy(() => round.destroy());

  /** A press beside the pages draws round boxes where it is dragged; one on the bars they are scrolled by does not. */
  function onpressbeside(event: PointerEvent) {
    endPoints();
    const el = scroller;
    if (event.button !== 0 || !el || (event.target !== el && event.target !== sheet)) return;
    const box = el.getBoundingClientRect();
    if (event.clientX - box.left < el.clientWidth && event.clientY - box.top < el.clientHeight)
      round.press(event);
  }

  // ---- what is moved (`moving/`) ----

  // svelte-ignore state_referenced_locally
  const moving = new Moving(project, at, pages, taking, adjusting, {
    at: onPages,
    sheet: (clientX, clientY) => {
      const box = sheet?.getBoundingClientRect();
      return { x: (clientX - (box?.left ?? 0)) / scale, y: (clientY - (box?.top ?? 0)) / scale };
    },
    scale: () => scale,
    map: (n) => {
      const map = pages.mapNow(n);
      if (!map) void pages.maps([n]);
      return map;
    },
    size: (n) => pages.paper(n, laid.two),
    scroller: () => scroller,
    hold: (n) => (holding = n),
  });
  onDestroy(() => moving.destroy());

  // ---- the points of a shape, changed on the page (`shapes/`) ----

  // svelte-ignore state_referenced_locally
  const points = new EditingPoints(project, pages, taking, adjusting, moving);
  onDestroy(() => points.destroy());
  /** What had its points edited until a press elsewhere on the pages ended it: the click of that does nothing more to it. */
  let ended: Way | null = null;
  function endPoints() {
    ended = points.on ? taking.taken : null;
    if (points.on) points.edit(false);
  }
  // Its keys are heard before those of the pages, which would take the box itself away.
  onMount(() => {
    const onkeydown = (event: KeyboardEvent) => {
      const isWritten = (event.target as Element | null)?.closest?.('input, textarea, select');
      if (isWritten || !here() || !points.key(event)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    window.addEventListener('keydown', onkeydown, true);
    return () => window.removeEventListener('keydown', onkeydown, true);
  });

  /**
   * A press on a page moves what is there where it is dragged: what is taken, an image in the text, and a box of its
   * own. Over words it marks them, in the text of the document and where one writes; and where nothing is that it could
   * be for it draws round boxes. With Shift what is moved goes straight, with all that is taken besides; with Alt it takes hold of nothing.
   */
  function onpointerdown(event: PointerEvent, n: number) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey) return;
    if ((event.target as Element).closest('[data-edge], button, input')) return;
    if (adjusting.picking) return;
    const point = pointAt(event, n);
    const map = pages.mapNow(point.page);
    if (!map || numbers.press(event, point)) return;
    if (isPlacedAt(point)) return;
    const taken = taking.follows ? [] : taking.all.filter((way) => stepOf(way) !== 'page');
    const would = taking.wouldTake(point);
    const box = would && stepOf(would) === 'box' ? boxOf(would) : undefined;
    const isOwn = !!box && !isGround(box);
    // What is taken goes before what lies over it, but for what the other boxes of the page stand on.
    const held = taken.some((way) => {
      const own = holds(way, point) && boxOf(way);
      return own && !(isOwn && isGround(own));
    });
    if (held && moving.press(event, taken)) return;
    if (event.shiftKey) {
      if (isOwn)
        moving.press(event, [...taken.filter((way) => stepOf(way) === 'box'), would!], true);
      return;
    }
    const image = taking.imageAt(point);
    if (image && moving.press(event, [image], true)) return;
    if (isOwn && moving.press(event, [would!], true)) return;
    if (isBare(map, point.x, point.y)) round.press(event);
    else if (under(map, point.x, point.y)?.thing?.lines) writing.drag(event, point);
  }

  const boxOf = ({ page, box }: Way) =>
    pages.mapNow(page)?.boxes.filter((one) => one.name === box?.name)[box?.nth ?? 0];

  /** Whether what a way leads to is at a point of a page, turned as it stands. */
  const holds = (way: Way, { page, x, y, near = 0 }: Point): boolean => {
    const [map, size] = [pages.mapNow(page), pages.pages[page - 1]];
    return !!map && !!size && isOn(way, map, size, x, y, near);
  };

  // The click that ends a drag that marked is none, wherever the pointer was let go of.
  onMount(() => {
    const onclick = (event: MouseEvent) => {
      const all = [writing, round, moving, points].map((one) => one.swallowed());
      if (!all.some(Boolean)) return;
      event.stopPropagation();
      event.preventDefault();
    };
    window.addEventListener('click', onclick, true);
    return () => window.removeEventListener('click', onclick, true);
  });

  /** A colour is picked in the image that is taken; a press beside it leaves it asked for. */
  async function pick(point: Point) {
    const way = taking.taken;
    const colour = await pickedAt(adjusting, pages, point);
    const dial = colour && same(way, taking.taken) && adjusting.dialOf('transparent');
    if (!dial) return;
    adjusting.pick(false);
    adjusting.fix(colour, dial);
  }

  function onclick(event: MouseEvent, n: number) {
    const point = pointAt(event, n);
    if (adjusting.picking) return void pick(point);
    if (ended && holds(ended, point)) return;
    if (numbers.click(event, point)) return;
    if (event.shiftKey) void pressMore(point);
    else if (event.ctrlKey || event.metaKey) void followAt(point);
    else if (putting.isOn(project)) void placeOrPress(point, event.detail);
    else void press(point, event.detail);
  }

  /** Whether a box that is taken has nothing in it that a further click could be for but letters that are to be written. What is as thin as a line is one. */
  function isEmptyBox(way: Way): boolean {
    const box = boxOf(way);
    if (!box || box.things.length || Math.min(box.width, box.height) < 4) return false;
    if (isOpen(box.shape)) return false;
    return ['nothing', 'element', 'text'].includes(box.carries);
  }

  /**
   * A point of a page is pressed: what is there is taken, and in a text the cursor put; `count` is the
   * how many-eth click it is of those that follow each other at once. In a box that is taken a press where
   * none of its text is puts the cursor at the nearest, or, where it has none, before the first letter. Only
   * the first click takes a small sign of a text (`signs`): the second marks the word.
   */
  async function press(point: Point, count = 1, signs = count === 1) {
    const was = taking.taken;
    const into = await taking.press(point, signs);
    if (into) {
      if (!(await writing.press(into.point, { count }))) await taking.take(into.way);
      return;
    }
    const now = taking.taken;
    if (!now || stepOf(now) !== 'box' || !same(now, was)) return;
    if (isEmptyBox(now)) await writing.into(now.page, now.box!.name);
    else if (
      pages
        .mapNow(now.page)
        ?.boxes.some((box) => box.name === now.box?.name && box.things.some((one) => one.lines))
    )
      await writing.press({ ...point, page: now.page }, { count });
  }

  /** Puts the cursor in the text of an element that the box which is taken was just given, once the pages have it. */
  async function writeIn(element: string) {
    const way = taking.taken;
    await pages.refresh();
    if (gone || !way?.box || !same(way, taking.taken)) return;
    const box = (await pages.map(way.page))?.boxes.find((one) => one.said === element);
    if (box) await writing.into(way.page, box.name);
  }

  /** With Shift: in the text that is written in, what is from the cursor to there is marked; else the box is taken together with those that are. */
  async function pressMore(point: Point) {
    const [there] = writing.part ? await taking.at(point) : [];
    const to = there && outOfSign(there);
    if (to && (taking.goesOn(to) || isText(inwards(taking.taken, to))))
      await writing.press(point, { more: true });
    else await taking.pressMore(point);
  }

  /** Shows in the text what stands at a place there; of what the program made that which it leads to, since it is no text to write in. */
  async function toText(place: TextPlace, from: number, to: number) {
    let leads: Leads | null = null;
    if (isMade(place.steps)) {
      const told = await pages.setting({
        ...place,
        kind: 'text',
        style: '',
        at: 0,
        to: LAST,
        letter: true,
      });
      leads = followable(told?.leads);
    }
    if (gone) return;
    taking.letGo();
    if (leads && 'spot' in leads) ontext(leads.spot, leads.spot.at);
    else ontext({ ...place, at: from }, to);
  }

  /** Goes where words lead: to the place on the pages, where what was taken is let go of; or an address is opened by the system. */
  function follow(leads: Leads) {
    if ('address' in leads) {
      openPath(leads.address).catch((e) => notifyError(t('common-link-open-failed'), e));
      return;
    }
    taking.letGo();
    scroller?.focus({ preventScroll: true });
    void showAt(leads.at, ++asking);
  }
  /** Follows what is under a point; where that leads nowhere it is a click as any. */
  async function followAt(point: Point) {
    const leads = await taking.leads(point);
    if (gone) return;
    if (leads) follow(leads);
    else void press(point);
  }

  /** A click beside the pages lets go of what is taken. */
  function outside(event: MouseEvent) {
    if ((event.target as Element).closest('[data-page]')) return;
    taking.letGo();
  }

  // Escape lets go of what is taken, and of a text first to the box or the cell it stands in: heard by
  // the window, since a step of the path that was pressed is gone, and the keys with it.
  onMount(() => {
    const onkeydown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || !here()) return;
      if (adjusting.picking) {
        event.preventDefault();
        adjusting.pick(false);
        return;
      }
      if (choosing.shown) {
        event.preventDefault();
        showChoosing(false);
        return;
      }
      // First what is taken, and then the levels, and then the panel where it lies over the pages.
      if (!taking.all.length && !levelsShown && !(over && !roomy)) return;
      event.preventDefault();
      const holder = taking.taken && holderOf(taking.taken);
      if (holder) void taking.take(holder);
      else if (taking.all.length) taking.letGo();
      else if (levelsShown) showLevels(false);
      else showPanel(false);
      scroller?.focus({ preventScroll: true });
    };
    window.addEventListener('keydown', onkeydown);
    return () => window.removeEventListener('keydown', onkeydown);
  });

  /** Where a letter that was asked for stands, lit for a moment. */
  let lit = $state.raw<Found | null>(null);
  let lighting: ReturnType<typeof setTimeout> | undefined;
  /** So long, in milliseconds: a little less than the style sheet has it fade. */
  const LIT = 1550;
  /** Rises with each place asked for: the last is the one that is shown. */
  let asking = 0;

  /** Goes to where a letter of the text stands. */
  async function show(spot: Spot, lights = true) {
    const mine = ++asking;
    const found = await pages.find(spot, page);
    if (found) await showAt(found, mine, lights);
  }

  /** An undo or a redo goes to where something was undone in the text: with the cursor, where one writes. */
  async function toUndone({ spot, text }: Undone) {
    if (!spot?.element || !project.tree(at).depth.has(spot.element)) return;
    // A box or a page: the cursor stays, and the page is gone to where nothing of it is seen.
    if (!text) {
      if (document.activeElement?.closest('[data-pen]')) return;
      const mine = ++asking;
      const found = await pages.find(spot, page);
      const whole = found && pages.pages[found.page - 1];
      if (whole && !inView(found.page, { y: 0, height: whole.height }))
        await showAt(found, mine, false);
      return;
    }
    // A box in which the first letter is waited for keeps the cursor.
    if (writing.empty || !document.activeElement?.closest('[data-pen]')) return show(spot, false);
    // In the text that is written in the editor has put the cursor there.
    const part = spot.steps[0] === 'name' ? 'title' : 'body';
    if (writing.isIn(spot.element, part)) return;
    const { revision } = project;
    await pages.refresh();
    if (!gone && project.revision === revision) writing.goTo(spot);
  }
  onMount(() => project.onUndone((undone) => focused && void toUndone(undone)));

  /** Brings a place on the pages into view, and lights it; `mine` tells it from those that were asked for after it. */
  async function showAt(found: Found, mine: number, lights = true) {
    if (gone || mine !== asking) return;
    if (!standing) await new Promise<void>((told) => waiting.push(told));
    if (gone || mine !== asking || !scroller) return;
    flushSync();
    bringIntoView(found.page, found, lights);
    if (!lights) return;
    clearTimeout(lighting);
    lit = null;
    flushSync();
    lit = found;
    lighting = setTimeout(() => (lit = null), LIT);
  }

  /** Scrolls so that a part of a page is seen; what is seen already stays where it is. `asks` where one has asked for that page, which is then the one in view for as long as any of it is seen. */
  function bringIntoView(
    page: number,
    area: Pick<Found, 'x' | 'y' | 'width' | 'height'>,
    asks = true,
  ) {
    if (!scroller || !standing) return;
    const i = Math.min(count, Math.max(1, page)) - 1;
    const top = laid.tops[i] + area.y * scale;
    const start = laid.lefts[i] + area.x * scale;
    const [high, wide] = [area.height * scale, area.width * scale];
    const clear = Math.min(48, room.height / 4);
    if (top < scroller.scrollTop + clear || top + high > scroller.scrollTop + room.height - clear)
      scroller.scrollTop = top - Math.max(clear, (room.height - high) / 3);
    if (
      start < scroller.scrollLeft ||
      start + Math.min(wide, room.width) > scroller.scrollLeft + room.width
    )
      scroller.scrollLeft = start - Math.max(0, (room.width - wide) / 2);
    scrolled = scroller.scrollTop;
    asked = asks ? i + 1 : 0;
    put = { x: -1, y: -1 };
    place = middle();
    toKeep();
  }

  // Asked from the text of this document, it waits until it is shown.
  $effect(() => {
    const what = wantedOnPages(beside);
    if (!what || what.project !== projectId) return;
    untrack(() => {
      const shown =
        'kind' in what
          ? lookOf(what.kind)
          : 'found' in what
            ? showAt(what.found, ++asking)
            : show(what.spot);
      void shown.finally(() => {
        if (!gone) taken(what);
      });
    });
  });
  // An element asked for in the outline or the list: its name, or else the first of it that is printed.
  $effect(() => {
    if (reveal) {
      const element = reveal;
      untrack(() => {
        void show({ element, steps: ['name'], at: 0 });
        onreveal?.();
      });
    }
  });

  /** The first letter of the text at the top of what is in view: where the text opens when the side turns to it. */
  export async function spotInView(): Promise<Spot | null> {
    if (!standing || !scroller) return null;
    // Down from the page at the top: the first may be seen by its foot alone, or have no text.
    for (const n of near.view) {
      const map = await pages.map(n);
      const top = (scroller.scrollTop - laid.tops[n - 1]) / scale;
      const spot = map && firstUnder(map, top);
      if (spot) return spot;
    }
    return null;
  }

  // The e2e scripts find words on the pages in view: a picture does not tell them.
  onMount(() => {
    testHook('__glaukopisPages', {
      word: async (n: number, start: string) => {
        const map = await pages.map(n);
        if (!map) return [];
        return wordsOn(project, pages.pages[n - 1], map, start, (asked) => pages.setting(asked));
      },
      stamps: () => pages.pages.map((p) => p.stamp),
      labels: () => pages.pages.map((p) => p.label),
      // What a text on a page says, also one that the program made, and where it leads.
      told: ({ place, kind, style }: MapThing) =>
        pages.setting({ ...place, kind, style, at: 0, to: 2 ** 32 - 1, letter: true }),
      // The design changed by its paths, as what is adjusted for the whole document is.
      design: (changes: DesignChanges) => sayDesignIn(project, at, changes),
      map: (n: number) => pages.map(n),
      // The files of fonts the document carries, by their names, and whether there is something to undo.
      carried: () => ({ fonts: project.fonts.map((font) => font.name), undo: project.canUndo }),
      // The letters of a text of the writer's, a sign for each thing that is no letter; and the words selected, as they are copied.
      letters: (place: TextPlace) => lettersAt(project, place),
      selected: () => writing.copied(),
      // Where the cursor is, in the text and on the pages; what is written in; and how long the last making took.
      cursor: () =>
        writing.on && {
          at: writing.head,
          stand: writing.stand,
          mark: writing.mark,
          part: writing.part,
        },
      took: () => pages.took,
      // A box drawn on a page, as the pointer draws one; those that there are; and where what one names stands.
      draw: async (n: number, said: BoxSaid) => {
        const map = await pages.map(n);
        if (!map) return null;
        // One step of undo, as what is drawn by hand is.
        const on = await pageToDrawOn(project, at, pages.key, map, said.carries);
        project.checkpoint();
        on.lay();
        const name = drawBox(project, at, on.map, said);
        project.checkpoint();
        return name;
      },
      drawn: () => drawnIn(project),
      // An element made for a box, where new texts go and nothing is asked, with words in it or an image of the library; and those that are there for boxes: of the type, and what is new.
      forBox: (name: string, has: string | PictureOf) =>
        newForBox(
          project,
          at,
          typeof has === 'string' ? { name, blocks: written(has) } : elementWith(has),
        ),
      // Has elements not be printed, or be only in boxes, as the two in their menu do.
      notPrinted: (ids: string[]) => {
        project.checkpoint();
        project.transact(() => ids.forEach((id) => project.setExcluded(id, true)));
        project.checkpoint();
      },
      onlyInBoxes: (ids: string[]) => {
        project.checkpoint();
        project.transact(() => ids.forEach((id) => project.setOnlyInBoxes(id, true)));
        project.checkpoint();
      },
      // Has it said where new texts go, as the question about it does where what is chosen from the start is taken.
      place: () => {
        project.checkpoint();
        placeForNew(project, at);
        project.checkpoint();
      },
      inBoxes: () =>
        [project.ofTypeIn(at), newTextsIn(project, at)]
          .flatMap((of) => project.tree().children.get(of ?? '') ?? [])
          .map((id) => ({
            id,
            name: project.node(id)?.title,
            given: project.node(id)?.given,
          })),
      // Something done to a page by hand, as its menu does it (`laying.ts`); and what each page is among its pages.
      lay: (n: number, what: Laying) => layPage(project, at, key, n, what, pages.pages),
      laid: () => pages.pages.map((page) => page.laid ?? null),
      sizes: () => pages.pages.map((page) => [page.width, page.height]),
      boxes: (id: string) => pagesBoxes(key, id),
      boxed: () => pages.boxed,
      // The pictures of the document, by the ids that a box can name them by.
      figures: () =>
        [...project.nodes.keys()].flatMap((id) =>
          project.blocksOf(id).flatMap((block) => (block.kind === 'figure' ? [block.id] : [])),
        ),
      // A page as it is drawn, to be laid over the same page of a file.
      svg: async (n: number) => (await pagesDrawn(key, [n]))[0]?.svg,
      // What the core told of each page for keeping them, and where pages began when they were kept.
      kept: () =>
        pages.pages.map(({ begins, given, moved }) => ({ begins, given, moved: !!moved })),
      keptNow: () =>
        keptIn(project, document_).map((one) => ({
          element: one.element,
          from: one.from,
          page: one.said.page,
        })),
      // Sets the elements of a name as a level or an other part of the document, by its id (*Set as*).
      called: (names: string[], as: string) => {
        const ids = [...project.nodes].flatMap(([id, n]) => (names.includes(n.title) ? [id] : []));
        project.setAs(ids, as);
      },
    });
    return () => testHook('__glaukopisPages', undefined);
  });

  // ---- the borders of all boxes, where they are shown (`borders/`) ----

  // svelte-ignore state_referenced_locally
  const bordered = new Bordered(pages, () => near.near);
  bordered.follow();

  // ---- what is added, drawn by the pointer (`adding/`) ----

  // svelte-ignore state_referenced_locally
  const drawing = new Drawing(pages, taking, adjusting, project, at);
  drawing.writes = (n, name) => void writing.begin(n, name);
  drawing.shows = (n, area) => {
    const middle = { y: area.y + area.height / 2, height: 0 };
    if (!inView(n, middle)) void tick().then(() => bringIntoView(n, area));
  };
  drawing.follow();

  // ---- a box asked for that a text goes on in (`through/`), pressed or drawn ----

  // svelte-ignore state_referenced_locally
  const goingOn = new GoingOn(key, pages, taking, adjusting, project, at, () => near.near);
  goingOn.follow();

  // ---- what is told beside the pages, and what was adjusted on one (`told/`) ----

  // svelte-ignore state_referenced_locally
  const telling = new Telling(pages, taking, adjusting, goingOn, project, (n) => toPage(n));
  telling.follow();

  // ---- texts tied by hand (`ties/`) ----

  // svelte-ignore state_referenced_locally
  const tying = new Tying(pages, taking, adjusting, telling, project);
  tying.follow();
  /** What is being drawn; nothing where nothing is. */
  export const adding = () => drawing.added;
  /** Something is to be drawn, or nothing. */
  export const add = (added: Adds | null) => {
    goingOn.giveUp();
    if (added) void drawing.choose(added);
    else drawing.giveUp();
  };

  // ---- all pages, small (`all/`), over the pages as they are read, which stay as they were under them ----

  // svelte-ignore state_referenced_locally
  const allPages = new AllShown({
    project,
    at,
    key,
    pages: () => pages.pages,
    letGo: () => {
      taking.letGo();
      drawing.giveUp();
      goingOn.giveUp();
    },
    toPage,
    showAt: (found) => void showAt(found, ++asking),
    take: (n) => void taking.take({ page: n }),
    panel: () => showPanel(true),
    focus: () => scroller?.focus({ preventScroll: true }),
  });
  allPages.follow();

  // ---- what can be done with what is taken (`doing/`): the panel, a right click and the keys read it ----

  // svelte-ignore state_referenced_locally
  const doing = new Doing({
    project,
    at,
    pages,
    taking,
    adjusting,
    writing,
    tying,
    moving,
    pageNow: () => page,
    middleOf,
    show: (n, area) => {
      if (!isSeen(n, area)) bringIntoView(n, area);
    },
    lay: (n, what) => allPages.lay(n, what),
    goingOn,
    points,
    toPage: (n) => toPage(n),
    turn: (way) => toPage(page + way * (paired ? 2 : 1)),
    takeAllOn: () => {
      const n = taking.all[0]?.page ?? page;
      const map = pages.mapNow(n);
      if (map)
        taking.takeAll(map.boxes.filter((box) => !isGround(box)).map((box) => wayOf(map, box)));
      else void pages.map(n).then((map) => map && doing.lent.takeAllOn());
    },
    add,
    numbers,
    annotate,
    write: (element) => void writeIn(element),
    // The menu is that of the text also where a small sign of it is.
    press: (point) => press(point, 1, false),
    toText: (place, from, to) => void toText(place, from, to),
  });
  // An image that is pasted where the first letter of a box is waited for is what that contains.
  writing.pastes = ({ page, box }, data) => {
    if (!outsideOf(data, kindsAt(project, at))) return false;
    const way: Way = { page, box: { name: box, nth: 0 } };
    writing.leave();
    void takeOutside(doing.lent, data, page)
      .then(() => taking.take(way))
      .then(() => doing.run('paste', { thing: 'box', way }));
    return true;
  };

  /** The keys are those of the pages as they are read. */
  const isRead = () => here() && !allPages.shown && !choosing.shown;
  onMount(() => shortcuts.bind(doing.keys(isRead)));
  onMount(() =>
    watchPastes(
      doing.lent,
      isRead,
      () => doing.on.way?.page ?? page,
      () => void doing.run('paste'),
    ),
  );

  /** How a page is added, last in the menu *Add* of the bar: after the page that is taken, or that in view. */
  export function pagesToAdd(): MenuItem[] {
    const on: On = doing.on.thing === 'page' ? doing.on : { thing: 'document', way: null };
    const asked = doing.asked('add', on);
    if (asked.length) return [{ kind: 'heading', label: t('pages-add-page') }, ...asked];
    const [label, disabled] = [t('pages-add-page'), !doing.can('add', on)];
    return [{ label, icon: FilePlus, disabled, action: () => void doing.run('add', on) }];
  }

  /** The menu of a page where all of them are shown: what can be done with it, and its design, which is gone to. */
  const itemsOfPage = (n: number): MenuItem[] => [
    ...doing.items({ thing: 'page', way: { page: n } }),
    { kind: 'separator' },
    {
      label: t('pages-all-design'),
      icon: LayoutTemplate,
      disabled: !pages.pages[n - 1]?.laid,
      action: () => allPages.designOf(n),
    },
  ];

  // ---- a document type chosen, each as a page of this document (`choosing/`), over the pages too ----

  // svelte-ignore state_referenced_locally
  const choosing = new Choosing({ project, at, key });
  onDestroy(() => choosing.stop());
  /** Shows the choosing, for an element of the document where one is given, or the pages again. */
  function showChoosing(shown: boolean, element?: string) {
    if (shown === choosing.shown) return;
    if (!shown) {
      choosing.close();
      void tick().then(focus);
      return;
    }
    taking.letGo();
    levelsShown = false;
    drawing.giveUp();
    goingOn.giveUp();
    allPages.show(false);
    void choosing.open(element);
  }
  // Asked for from Document properties.
  $effect(() => {
    const element = choosingAsked(beside);
    if (element)
      untrack(() => {
        choosingTaken(beside);
        showChoosing(true, element);
      });
  });

  // ---- the choices of the document, and the option of one that is being changed (`choosing/`) ----

  // svelte-ignore state_referenced_locally
  const changing = new Changing(project, at);
  onDestroy(() => changing.stop());

  // ---- the pages kept (`keeping/`) ----

  /** Whether the pages are kept: where each began is remembered. */
  const kept = $derived(arePagesKept(project, document_));
  /** What is told since they were kept. */
  const keptLines = $derived(kept ? keptTold(pages.pages) : []);
  /** The line of it that is pointed at. */
  let keptPointed = $state.raw<KeptLine | null>(null);
  /** Keeps the pages as they are now, or lets them flow again: one step of undo. */
  function setKept(on: boolean) {
    keptPointed = null;
    adjusting.change(() =>
      on ? keepPages(project, document_, pages.pages) : letPagesGo(project, document_),
    );
  }
  /** Goes to what a line tells of: the paragraph, which is lit, or the first page that moved. */
  function toKept(line: KeptLine) {
    if (line.kind === 'given') void show(line.at);
    else if (line.kind === 'moved') toPage(line.page);
  }

  // ---- for the bar over the pages ----

  /** The page in view, counted from one; nought before there are any. */
  export const pageNow = () => page;
  /** How many there are. */
  export const pageCount = () => count;
  /** There are none, and one can be added. */
  export const hasNone = () => pages.hasNone;
  /** The numbers of the pages as they are printed; empty for one that has none. */
  export const labels = () => pages.pages.map((p) => p.label);
  /** The zoom as it was chosen. */
  export const zoomChosen = () => zoom;
  /** The factor of their size on paper that the pages are shown at. */
  export const factor = () => scale / PX_PER_PT;
  /** Whether two pages are shown beside each other; nothing where no page faces another. */
  export const twoShown = () => (faces ? paired : null);
  /** Whether the pages are kept; and they are kept as they are now, or let flow. */
  export const keptShown = () => kept;
  export { setKept };
  /** What the writer is to know of the pages. */
  export const remarks = (): Remark[] =>
    remarksOf(
      pages.pages,
      pages.trouble,
      fontsTold(project, pages.fonts),
      (family, carried) => chooseFont(project, family, carried),
      (id) =>
        project.node(id)
          ? elementName({ project, called: pages.called }, id)
          : t('pages-thing-picture'),
      (lacks, script, button) => void chooseFontFor(lacks, script, button, adjusting),
    );
  /** Gives the pages the keys. */
  export const focus = () => {
    if (allPages.shown) allPages.view?.focus();
    else toPages();
  };
  /** The keys go back to the pages: to the text there, where one writes. */
  const toPages = () => writing.focus() || scroller?.focus({ preventScroll: true });
  /** Whether all pages are shown, small; and they are shown, or not. */
  export const allShown = () => allPages.shown;
  export function showAll(shown: boolean) {
    if (shown) showChoosing(false);
    if (shown) levelsShown = false;
    allPages.show(shown);
  }
  /** Whether a document type is being chosen in the place of the pages. */
  export const choosingShown = () => choosing.shown;
  /** Whether what each level does is shown beside the pages; and it is, or not. */
  export const levelsOpen = () => levelsShown;
  export { showLevels };
  /** Whether the panel beside the pages is shown; and it is, or not. */
  export const panelShown = () => panelOpen;
  export { showPanel };
  export { toPage, zoomTo, zoomBy, setTwo };
</script>

<div class="pages-view" data-pages={count} bind:clientWidth={wide}>
  <div class="stage">
    {#if !count && pages.failure !== null}
      <EmptyState icon={TriangleAlert} title={t('pages-not-made')} text={pages.failure}>
        <Button onclick={() => void pages.refresh(true)}>{t('common-try-again')}</Button>
      </EmptyState>
    {/if}
    <!-- What is taken is reached by the pointer; Escape lets go of it, and the panel beside the pages has the keys of buttons. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions, a11y_click_events_have_key_events -->
    <div
      class="scroller"
      class:empty={!count}
      style:visibility={allPages.shown || choosing.shown ? 'hidden' : null}
      bind:this={scroller}
      {onscroll}
      onpointerdown={onpressbeside}
      onclick={outside}
      tabindex="0"
      role="document"
      aria-label={t('pages-title')}
      data-pages-scroller
    >
      {#if count}
        <div
          class="sheet"
          style:width="{laid.width}px"
          style:height="{laid.height}px"
          bind:this={sheet}
        >
          <div class="leaves">
            {#each drawnPages as n (n)}
              {@const i = n - 1}
              {@const facing = laid.two && facedBy(n, pages.sides, count) !== null}
              <!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_click_events_have_key_events -->
              <div
                class="page"
                class:held={taking.all.some((way) => way.page === n)}
                class:left={facing && atLeft(n, pages.sides)}
                class:right={facing && !atLeft(n, pages.sides)}
                class:text={taking.inText}
                class:number={numbers.pointed?.page === n}
                class:picking={adjusting.picking}
                role="img"
                aria-label={t('pages-page', { number: pages.pages[i].label || String(n) })}
                data-page={n}
                style:left="{laid.lefts[i]}px"
                style:top="{laid.tops[i]}px"
                style:width="{laid.widths[i]}px"
                style:height="{laid.heights[i]}px"
                onpointerdown={(event) => onpointerdown(event, n)}
                onpointermove={(event) => onpointermove(event, n)}
                onpointerleave={() => {
                  taking.out();
                  numbers.out();
                }}
                onclick={(event) => onclick(event, n)}
                oncontextmenu={(event) => void rightClick(doing, event, pointAt(event, n))}
              >
                <canvas
                  aria-hidden="true"
                  use:drawn={{
                    svg: pages.picture(n),
                    width: laid.widths[i],
                    height: laid.heights[i],
                  }}
                ></canvas>
                <Folds folds={pages.pages[i].folds} {scale} />
                {#if pages.pages[i].waits?.length}
                  <Waiting
                    waits={pages.pages[i].waits!}
                    {scale}
                    bare={!!pages.pages[i].laid?.own}
                  />
                {/if}
                {#if bordered.shown && bordered.maps.get(n)}
                  <Borders map={bordered.maps.get(n)!} {scale} />
                {/if}
                {#if writing.on}
                  {@const map = mapOf(n)}
                  {#if map}<Written {writing} {map} size={pages.pages[i]} {scale} />{/if}
                {/if}
                {#if numbers.pointed?.page === n || numbers.showsChanged}
                  {@const map = numbers.maps.get(n) ?? mapOf(n)}
                  {#if map}<Numbers {numbers} {map} size={pages.pages[i]} />{/if}
                {/if}
                {#if taking.all.length || taking.next || round.boxes.length}
                  {@const next = taking.next ? [taking.next] : round.boxes}
                  {@const map = taking.maps.get(n) ?? pages.mapNow(n)}
                  {#if map}
                    <Marked
                      {map}
                      size={pages.pages[i]}
                      {scale}
                      taken={shownTaken}
                      written={writtenIn}
                      next={next.filter((way) => way.page === n)}
                    />
                    {#if heldOn === n && !points.on && !adjusting.picking}
                      <Dragged {adjusting} {taking} {scale} {moving} />
                      <!-- Over what is moved: an image is moved by all of the room of its caption, which may be wider than it. -->
                      <Edges {adjusting} {scale} />
                    {/if}
                    {#if heldOn === n && !moving.dragging}<Points
                        editing={points}
                        {scale}
                        onkeys={toPages}
                      />{/if}
                  {/if}
                {/if}
                {#if lit?.page === n}
                  <div
                    class="lit"
                    data-lit
                    style:left="{lit.x * scale - 3}px"
                    style:top="{lit.y * scale - 2}px"
                    style:width="{lit.width * scale + 6}px"
                    style:height="{lit.height * scale + 4}px"
                  ></div>
                {/if}
                <Marks
                  {telling}
                  {pages}
                  about={adjusting.about}
                  {n}
                  size={pages.pages[i]}
                  {scale}
                />
                {#if kept && pages.pages[i].given?.length}
                  <KeptMarks
                    {pages}
                    {n}
                    given={pages.pages[i].given!}
                    pointed={keptPointed?.kind === 'given' && keptPointed.page === n
                      ? keptPointed.at
                      : null}
                    {scale}
                  />
                {/if}
              </div>
            {/each}
          </div>
          <Tabs
            {pages}
            {laid}
            {drawnPages}
            {scroller}
            taken={taking.taken && stepOf(taking.taken) === 'page' ? taking.taken.page : null}
            ontake={(n) => {
              void taking.take({ page: n });
              focus();
            }}
            onmenu={(event, n) => {
              void taking.take({ page: n });
              openContextMenu(event, doing.items({ thing: 'page', way: { page: n } }));
            }}
            lay={(n, what) => allPages.lay(n, what)}
            bind:dragging={movesPage}
          />
          {#if round.frame}
            {@const { x, y, width, height } = round.frame}
            <div
              class="round"
              data-round
              style="left: {x}px; top: {y}px; width: {width}px; height: {height}px;"
            ></div>
          {/if}
          {#if moving.shown}<Moved shown={moving.shown} {laid} {scale} />{/if}
          <Designing {laid} {scale} drawnPages={near.near} />
          {#if numbersUi.asked?.shown === numbersShown}
            <PageNumbersPopover
              shown={numbersShown}
              element={numbersUi.asked.element}
              anchor={numbersUi.asked.anchor}
              onclose={() => (numbersUi.asked = null)}
            />
          {/if}
          <GoingOnShown {goingOn} {laid} {scale} drawnPages={near.near} pointAt={onPages} />
          <Pen {writing} {project} {at} stands={pen} />
          <!-- What is drawn is added, or is what a text goes on in. -->
          <Coming
            drawing={goingOn.from ? goingOn : drawing}
            {laid}
            sizes={pages.pages}
            middle={() => ({ page, ...middleOf(page) })}
          />
          {#if adjusting.newTexts.asked}
            <NewTextsAsked newTexts={adjusting.newTexts} about={adjusting.about} />
          {/if}
          <Through
            {project}
            {projectId}
            {at}
            {key}
            {pages}
            {taking}
            {adjusting}
            {laid}
            {scale}
            drawnPages={near.near}
            {scroller}
            onshow={bringIntoView}
          />
          <Words {telling} {pages} about={adjusting.about} {laid} {scale} />
          <Ties
            {tying}
            {pages}
            {laid}
            {scale}
            drawnPages={near.near}
            {scroller}
            view={{ left: scrolledLeft, top: scrolled, width: room.width, height: room.height }}
            onkeys={toPages}
          />
        </div>
      {:else if pages.failure === null && !pages.hasNone}
        <div class="coming" data-pages-coming><Spinner size={22} /></div>
      {/if}
    </div>
    {#if tying.waiting}
      <Asked
        id="tie"
        words={t('pages-tie-press')}
        out={t('pages-tie-give-up')}
        onout={() => {
          tying.giveUp();
          focus();
        }}
      />
    {:else if adjusting.picking}
      <Asked
        id="colour"
        words={t('pages-pick-press')}
        out={t('common-cancel')}
        onout={() => {
          adjusting.pick(false);
          focus();
        }}
      />
    {:else if goingOn.from}
      <Asked
        id="go-on"
        words={t('pages-go-on-press')}
        out={t('common-cancel')}
        onout={() => {
          goingOn.giveUp();
          focus();
        }}
      />
    {/if}
    <OptionChanged {changing} onkeys={focus} />
    {#if count && kept && (beside_ || !(panelOpen || levelsShown))}
      <div class="kept">
        <Kept lines={keptLines} onpress={toKept} onpoint={(line) => (keptPointed = line)} />
      </div>
    {/if}
    {#if count && pages.failure !== null}
      <!-- The pages that were there stay, and what hinders the new is said under them. -->
      <div class="failed" role="alert">
        <TriangleAlert size={14} />
        <span class="why">{t('pages-not-made')}{pages.failure ? `: ${pages.failure}` : ''}</span>
        <Button size="sm" onclick={() => void pages.refresh(true)}>{t('common-try-again')}</Button>
      </div>
    {/if}
  </div>
  {#if panelOpen || levelsShown}
    {#if beside_}
      <Divider
        label={t('doing-between')}
        onmove={movePanel}
        onreset={() => (panes.pagesPanelWidth = 0)}
      />
    {/if}
    <div
      class="beside"
      data-window-part
      class:over={!beside_}
      style:width="{panelWidth}px"
      style:visibility={allPages.shown || choosing.shown ? 'hidden' : null}
      bind:this={panelEl}
    >
      <!-- What is taken is shown over the levels, and they are there again when it is let go of. -->
      {#if panelOpen && (taking.all.length || tying.tie || !levelsShown)}
        {#if (count || pages.hasNone) && adjusting.now}
          <Panel
            {doing}
            state={panelState}
            {changing}
            onclose={() => showPanel(false)}
            onfollow={follow}
            onkeys={toPages}
            ontypes={() => showChoosing(true)}
          />
        {/if}
      {:else if count}
        <Levels
          {project}
          {at}
          onclose={() => showLevels(false)}
          onlook={lookOfLevel}
          ontogether={togetherOfLevel}
          onlookall={lookOfAllNames}
        />
      {/if}
    </div>
  {/if}
  {#if allPages.shown && count}
    <AllPages
      bind:this={allPages.view}
      {project}
      {at}
      {key}
      {pages}
      current={page}
      items={itemsOfPage}
      onopen={(n, found) => allPages.openAt(n, found)}
      onclose={() => allPages.show(false)}
    />
  {/if}
  {#if choosing.shown}
    <ChoosingTypes {choosing} />
  {/if}
  {#if annotating}
    <AnnotationDialog
      asked={annotating}
      side={annotating.side}
      onclose={() => (annotating = null)}
      onset={(words) =>
        writing.with((view) => {
          annotateLine(words)(view.state, view.dispatch);
          view.focus();
        })}
    />
  {/if}
</div>

<style>
  .pages-view {
    position: relative;
    display: flex;
    height: 100%;
    min-width: 0;
    background: var(--paper-sunken);
  }
  /* The pages, and what stands over them, beside the panel. */
  .stage {
    position: relative;
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
  }
  /* A region of its own: what is written in the text beside it changes nothing in it, and it is
     not laid out and painted again for that. */
  .scroller {
    contain: strict;
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: auto;
    overflow-anchor: none;
    outline: none;
  }
  .beside {
    flex: none;
    min-width: 0;
    background: var(--paper);
  }
  /* Where there is no room for both it lies over the pages. */
  .beside.over {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    z-index: 3;
    max-width: 100%;
    box-shadow: var(--shadow-3);
  }
  /* What was done since the pages were kept stands over them at the right, clear of the scroll bar. */
  .kept {
    position: absolute;
    top: 12px;
    right: 22px;
    z-index: 2;
    display: flex;
    max-height: calc(100% - 24px);
  }
  .scroller.empty {
    position: absolute;
    inset: 0;
    z-index: -1;
  }
  /* As high as the view at least: what is drawn may begin beside the pages. */
  .sheet {
    position: relative;
    min-height: 100%;
  }
  /* Which page is over another is among them alone. */
  .leaves {
    isolation: isolate;
  }
  /* White in every colour of the window: it is paper. A line and a light shadow, since a wide soft
     one is painted anew at every step of the scrolling. */
  .page.text {
    cursor: text;
  }
  .page.picking {
    cursor: crosshair;
  }
  /* While numbers are placed, a press in a text puts one there. */
  :global(:root[data-putting]) .page {
    cursor: crosshair;
  }
  .page.number {
    cursor: pointer;
  }
  .page {
    contain: layout paint style;
    position: absolute;
    background: #fff;
    box-shadow:
      0 0 0 1px rgba(0, 0, 0, 0.06),
      0 1px 3px rgba(0, 0, 0, 0.14);
    user-select: none;
    -webkit-user-select: none;
  }
  /* What is taken is seen past the edge of its page, with what it is dragged by, also over the page that faces it. */
  .page.held {
    z-index: 1;
    contain: layout style;
  }
  /* Two that face each other are joined: the paper bends a little to the spine. */
  .page.left::after,
  .page.right::after {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    width: 18px;
    pointer-events: none;
  }
  .page.left::after {
    right: 0;
    background: linear-gradient(to left, rgba(0, 0, 0, 0.07), transparent);
  }
  .page.right::after {
    left: 0;
    background: linear-gradient(to right, rgba(0, 0, 0, 0.04), transparent);
  }
  /* The frame that is drawn round boxes, over the pages and what is marked on them. */
  .round {
    position: absolute;
    z-index: 2;
    box-sizing: border-box;
    border: 1px solid var(--accent);
    background: color-mix(in srgb, var(--accent) 8%, transparent);
    pointer-events: none;
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .lit {
    position: absolute;
    border-radius: 3px;
    background: var(--accent);
    opacity: 0.3;
    animation: lit 1600ms ease-out;
    pointer-events: none;
  }
  @keyframes lit {
    0%,
    50% {
      opacity: 0.3;
    }
    100% {
      opacity: 0;
    }
  }
  /* Said a moment after: pages that come at once never blink. */
  .coming {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    opacity: 0;
    animation: coming 200ms ease-out 400ms forwards;
  }
  @keyframes coming {
    to {
      opacity: 1;
    }
  }
  .failed {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: none;
    max-height: 40%;
    padding: 6px 8px 6px 12px;
    border-top: 1px solid var(--line);
    background: var(--paper);
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .failed :global(svg) {
    flex: none;
  }
  .why {
    flex: 1;
    min-width: 0;
    max-height: 100%;
    overflow-y: auto;
    overflow-wrap: anywhere;
    white-space: pre-wrap;
    user-select: text;
  }
</style>
