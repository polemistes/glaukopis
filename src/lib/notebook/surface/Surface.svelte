<script lang="ts">
  /**
   * The surface of a box (`docs/plans/the-notebook.md`, stage 2): its snippets
   * as cards where they were put, on a ground that is panned and zoomed as
   * the map of a project is (`ui/pan-zoom.svelte.ts`); cards moved, made
   * wider, selected, linked; the strip of the snippets not yet put. Only the
   * cards the view shows, and a little round it, are drawn; their heights
   * are measured together once they are drawn (`Measuring`) and kept for
   * the links, the band and the columns. What the page gives it and asks
   * of it is in `Props`.
   *
   * Stacks (`docs/plans/snippets-and-stacks.md`, stage 2) lie on it as
   * columns (`StackColumn`, laid out by `columns.ts`), moved whole by their
   * heads; cards dropped on a column go into it at the place pointed at,
   * shown by a line while they are dragged, and a card dragged out of a
   * column onto the ground is taken out of its stack there. Stacks not yet
   * put stand in the strip among the snippets.
   */
  import Plus from '@lucide/svelte/icons/plus';
  import { untrack } from 'svelte';
  import { SvelteMap } from 'svelte/reactivity';
  import { t } from '$lib/i18n';
  import { associationMenu } from '$lib/project/associations';
  import AssociationCurves from '$lib/project/diagram/AssociationCurves.svelte';
  import AssociationLabels from '$lib/project/diagram/AssociationLabels.svelte';
  import { Measuring } from '$lib/project/diagram/measuring';
  import { keyOf, keysFor } from '$lib/shell/keys.svelte';
  import { centred, type Bounds, type Camera } from '$lib/ui/camera';
  import { dropTarget, type DropEvent } from '$lib/ui/drag.svelte';
  import { openContextMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { followPointer, PanZoom } from '$lib/ui/pan-zoom.svelte';
  import ZoomControls from '$lib/ui/ZoomControls.svelte';
  import type { SnippetTree } from '../tree/snippets.svelte';
  import { selectionAfter, selectionHow } from '../page.svelte';
  import { CARD_WIDTH, cardHeight, cardWidth } from '../model/places';
  import type { Point } from '../model/types';
  import { takeFiles } from '../taking';
  import {
    columnAt,
    columnBox,
    COLUMN_PAD,
    droppedBefore,
    gapAt,
    layColumns,
    surfaceOrder,
    type LaidColumn,
  } from './columns';
  import {
    bandOf,
    boundsOf,
    cardAt,
    cardBox,
    cardsInView,
    letGoAt,
    nearest,
    nearestTo,
    stacked,
    touching,
    USUAL_HEIGHT,
    type CardBox,
    type CardEdge,
    type Direction,
  } from './geometry';
  import { linkBeingDrawn, linksDrawn, notebookLinkHolder } from './links';
  import StackColumn from './StackColumn.svelte';
  import Strip from './Strip.svelte';
  import { draggedSnippets } from '../dragged';
  import { edgeOf, partSnippets, partStacks } from './strip';
  import SurfaceCard from './SurfaceCard.svelte';
  import { aboutOf } from '../whence.svelte';

  interface Props {
    notebook: SnippetTree;
    /** The box whose surface this is. */
    box: string;
    /** The snippets and stacks selected, by id: the page's and the surface's alike. */
    selection: string[];
    /** Where the surface was looked at when it was left; none: it shows all. */
    camera?: Camera | null;
    oncamera?: (camera: Camera) => void;
    /** A snippet is to be opened beside the surface, to be written. */
    onopen: (id: string) => void;
    /** A stack is to be opened alone. */
    onopenstack: (id: string) => void;
    /** The snippets and stacks are to be deleted: the page deletes, and says so with Undo. */
    ondelete: (ids: string[]) => void;
    /** The menu of the right button on snippets and stacks: the page builds it. */
    oncontext: (event: MouseEvent, ids: string[]) => void;
  }

  let {
    notebook,
    box,
    selection = $bindable(),
    camera = null,
    oncamera,
    onopen,
    onopenstack,
    ondelete,
    oncontext,
  }: Props = $props();

  let viewport = $state<HTMLDivElement>();
  let strip = $state<HTMLElement>();
  /** Tells apart the elements of this surface in the page from those of another. */
  const domPrefix = `surface-${Math.random().toString(36).slice(2, 8)}-`;

  const panZoom = new PanZoom({
    viewport: () => viewport,
    camera: () => camera,
    oncamera: (kept) => oncamera?.(kept),
    // The strip scrolls itself, and the words of a link being written keep the wheel.
    wheel: (event) => !(event.target as HTMLElement).closest('.strip, .link-field'),
  });
  panZoom.follow();

  /** The heights of the cards as last measured, kept while a card is not drawn. */
  const heights = new SvelteMap<string, number>();
  /** Measures the cards drawn together, once they are drawn, and tells their heights at once. */
  const measuring = new Measuring((measured) => {
    for (const [id, size] of measured)
      if (size && heights.get(id) !== size.h) heights.set(id, size.h);
  });
  $effect(() => () => measuring.stop());

  /**
   * Cards and stacks being moved, by how much, in pixels of the surface, and
   * where the pointer is on the surface; not kept until they are let go.
   */
  let moving = $state<{
    ids: string[];
    dx: number;
    dy: number;
    overStrip: boolean;
    pointer: Point;
  } | null>(null);
  /** Where on the surface what is dragged from the strip is, while it is over the ground. */
  let fromStrip = $state<Point | null>(null);
  /** A card or a stack being made larger or smaller, and its width and its height now. */
  let sizing = $state<{ id: string; width: number; height: number | null } | null>(null);
  /** A link being drawn: from a card to where the pointer is, and the card it is over. */
  let linking = $state<{ from: string; x: number; y: number; over: string | null } | null>(null);
  let band = $state<Bounds | null>(null);
  let selectedLink = $state<string | null>(null);
  /** The link whose words are being written. */
  let labelling = $state<string | null>(null);

  const parted = $derived(partSnippets(notebook.list, box));
  const placed = $derived(parted.placed);
  const stackParts = $derived(partStacks(notebook.stacks.values(), box));
  const placedStacks = $derived(stackParts.placed);
  /** What stands at the edge: snippets and stacks not yet put. */
  const edge = $derived(edgeOf(parted.unplaced, stackParts.unplaced));
  const selected = $derived(new Set(selection));
  /** The order what is drawn stands in, for a range taken with Shift: as it is read, then the strip. */
  const order = $derived(
    surfaceOrder(
      [...placed, ...placedStacks],
      edge.map((e) => e.id),
      notebook.stacks,
      true,
    ),
  );
  /** Where a range taken with Shift begins: the card pressed last without Shift. */
  let anchor: string | null = null;

  function widthOf(id: string, width: number | null): number {
    return sizing?.id === id ? sizing.width : (width ?? CARD_WIDTH);
  }

  /** The columns of the stacks on the ground, and the cards in them, where they lie (not where they are being moved to). */
  const laid = $derived(
    layColumns(
      placedStacks,
      notebook.stacks,
      (s) => s.at ?? { x: 0, y: 0 },
      (s) => widthOf(s.id, s.width),
      (id) => heights.get(id),
    ),
  );
  /** Where each thing drawn lies, its top left corner: the cards and stacks on the ground, and what is in their columns. */
  const laidAt = $derived.by(() => {
    const out = new Map<string, Point>();
    for (const n of placed) if (n.at) out.set(n.id, n.at);
    for (const c of laid.columns) out.set(c.id, c.at);
    for (const c of laid.cards) out.set(c.id, c.at);
    return out;
  });
  /** The column each thing in a column stands in. */
  const laidIn = $derived.by(() => {
    const out = new Map<string, string>();
    for (const c of laid.columns) for (const kid of c.children) out.set(kid.id, c.id);
    return out;
  });
  /** Whether one of a set lies, at any depth, in a column of another of it. */
  function liesInAny(id: string, set: Set<string>): boolean {
    for (let up = laidIn.get(id); up; up = laidIn.get(up)) if (set.has(up)) return true;
    return false;
  }
  /** What is being moved, with all that is drawn in it. */
  const movingAll = $derived.by(() => {
    const out = new Set<string>(moving?.ids ?? []);
    if (!out.size) return out;
    for (const c of laid.columns) if (out.has(c.id)) for (const kid of c.children) out.add(kid.id);
    return out;
  });

  /** Where a thing is shown: where it lies, or where it is being moved to. */
  function shown(id: string, at: Point): Point {
    return moving && movingAll.has(id) ? { x: at.x + moving.dx, y: at.y + moving.dy } : at;
  }

  /** The most a card is shown high; none where it is as high as what it holds. */
  function shownHeight(id: string, height: number | null): number | null {
    return sizing?.id === id ? sizing.height : height;
  }

  function shownColumnBox(c: LaidColumn): CardBox {
    return columnBox({ ...c, at: shown(c.id, c.at) });
  }

  function looseBox(n: (typeof placed)[number]): CardBox {
    return cardBox(
      n.id,
      shown(n.id, n.at ?? { x: 0, y: 0 }),
      widthOf(n.id, n.width),
      heights.get(n.id),
    );
  }

  /** The boxes of what lies loose on the ground: the columns of its stacks and its cards. */
  const topBoxes = $derived<CardBox[]>([
    ...laid.columns.filter((c) => c.depth === 0).map(shownColumnBox),
    ...placed.map(looseBox),
  ]);
  /** The boxes of everything drawn, in the order drawn over one another: columns, the cards in them, the loose cards. */
  const boxes = $derived<CardBox[]>([
    ...laid.columns.map(shownColumnBox),
    ...laid.cards.map((c) => cardBox(c.id, shown(c.id, c.at), c.width, heights.get(c.id))),
    ...placed.map(looseBox),
  ]);
  const boxOf = $derived(new Map(boxes.map((b) => [b.id, b])));
  /** The cards and columns drawn: those the view shows and a little round it, and those being moved. */
  const drawn = $derived.by(() => {
    if (!panZoom.width) return new Set<string>();
    const shownNow = new Set(cardsInView(boxes, panZoom.view, panZoom.width, panZoom.height));
    for (const id of movingAll) shownNow.add(id);
    return shownNow;
  });
  /** What a snippet or a stack that is not drawn itself is drawn as: the nearest stack it lies in that is. */
  function drawnAs(id: string): string | null {
    let up = notebook.snippets.get(id)?.in ?? notebook.stacks.get(id)?.in ?? null;
    while (up !== null && !boxOf.has(up)) up = notebook.stacks.get(up)?.in ?? null;
    return up;
  }
  const curves = $derived(linksDrawn(notebook.links, boxOf, drawnAs));
  const pending = $derived.by(() => {
    if (!linking) return null;
    const from = boxOf.get(linking.from);
    if (!from) return null;
    return linkBeingDrawn(
      from,
      { x: linking.x, y: linking.y },
      linking.over ? (boxOf.get(linking.over) ?? null) : null,
    );
  });
  const stripShown = $derived(edge.length > 0 || !!moving);

  /** The column a point is over, and the place in it nearest the point, for what is dropped there; none over none. */
  function dropPlace(point: Point): { column: LaidColumn; index: number; y: number } | null {
    const column = columnAt(laid.columns, point, (id) => movingAll.has(id));
    if (!column) return null;
    const gap = gapAt(column, point.y);
    return { column, index: gap.index, y: gap.y };
  }
  /** Where a line is shown in a column while something dragged would be dropped there. */
  const dropLine = $derived.by(() => {
    const point = moving && !moving.overStrip ? moving.pointer : fromStrip;
    if (!point) return null;
    const place = dropPlace(point);
    if (!place) return null;
    return {
      x: place.column.at.x + COLUMN_PAD,
      y: place.y,
      width: place.column.width - 2 * COLUMN_PAD,
    };
  });

  /** Puts what was dropped at a place of a column into its stack there: one step of undo. */
  function putIn(ids: string[], place: { column: LaidColumn; index: number }) {
    const stacksOnly = ids.every((id) => notebook.stacks.has(id));
    notebook.putInStack(ids, place.column.id, droppedBefore(place.column, place.index, stacksOnly));
  }

  // ---- the view ----

  /** Shows all the cards; where there are none, the middle of the surface. */
  function fit() {
    panZoom.fit(boundsOf(topBoxes) ?? { left: 0, top: 0, right: 0, bottom: 0 });
  }

  // Where no camera was kept, all is shown the first time the view's size is known.
  let fitted = false;
  $effect(() => {
    if (fitted || !panZoom.width || !panZoom.height) return;
    fitted = true;
    untrack(() => {
      if (!camera) fit();
    });
  });

  // Another box shown on the same surface: where it was left, or all of it.
  let shownBox: string | null = null;
  $effect(() => {
    const now = box;
    untrack(() => {
      if (shownBox === null || shownBox === now) {
        shownBox = now;
        return;
      }
      shownBox = now;
      selectedLink = null;
      labelling = null;
      if (camera && panZoom.width) panZoom.view = centred(camera, panZoom.width, panZoom.height);
      else fit();
    });
  });

  function focus() {
    viewport?.focus({ preventScroll: true });
  }

  function select(ids: string[]) {
    selection = ids;
    if (ids.length) selectedLink = null;
  }

  function clear() {
    selection = [];
    selectedLink = null;
  }

  /**
   * A press on a card or in the strip selects as a press does wherever
   * snippets stand: alone, with Ctrl one more or one less, with Shift all
   * from the one pressed last. A press without a key on one already
   * selected keeps what is selected, to be dragged together. Gives whether
   * the one pressed is selected after it.
   */
  function pressSelect(event: PointerEvent, id: string): boolean {
    const how = selectionHow(event);
    if (how === 'one') {
      if (!selected.has(id)) select([id]);
      anchor = id;
      return true;
    }
    const next = selectionAfter(selection, order, id, anchor, how);
    // A range goes on from where it began; anything else begins afresh at the press.
    if (how !== 'range' || anchor === null || !order.includes(anchor)) anchor = id;
    select(next);
    return next.includes(id);
  }

  function overStrip(clientX: number, clientY: number): boolean {
    const r = strip?.getBoundingClientRect();
    return (
      !!r && clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom
    );
  }

  // ---- cards ----

  /**
   * A press on a card or on a stack's column: it is selected, and moved with
   * what else is selected that is drawn, a stack with all it holds. Let go
   * over a column, what is moved goes into its stack at the place pointed
   * at; over the strip, it is put nowhere; elsewhere it lies where it is let
   * go, out of the stack it lay in.
   */
  function cardPress(event: PointerEvent, id: string) {
    if (event.button !== 0) return;
    event.stopPropagation();
    focus();
    selectedLink = null;
    const plain = selectionHow(event) === 'one';
    if (!pressSelect(event, id)) return;
    const chosen = new Set([...selection, id].filter((x) => laidAt.has(x)));
    // In the order they are read, without what lies in another of them: it goes with that one.
    const ids = order.filter((x) => chosen.has(x) && !liesInAny(x, chosen));
    const start = { x: event.clientX, y: event.clientY };
    const el = event.currentTarget as HTMLElement;
    el.setPointerCapture?.(event.pointerId);
    let moved = false;
    const onmove = (e: PointerEvent) => {
      const dx = (e.clientX - start.x) / panZoom.view.k;
      const dy = (e.clientY - start.y) / panZoom.view.k;
      if (!moved && Math.hypot(dx, dy) < 3) return;
      moved = true;
      moving = {
        ids,
        dx,
        dy,
        overStrip: overStrip(e.clientX, e.clientY),
        pointer: panZoom.toWorld(e.clientX, e.clientY),
      };
    };
    const onup = () => {
      el.removeEventListener('pointermove', onmove);
      el.removeEventListener('pointerup', onup);
      el.removeEventListener('pointercancel', onup);
      const m = moving;
      const place = m && !m.overStrip ? dropPlace(m.pointer) : null;
      moving = null;
      if (!moved || !m) {
        if (plain) select([id]);
        return;
      }
      if (place) {
        putIn(m.ids, place);
        return;
      }
      // Where each lies once moved: one in a column is out of its stack from then.
      const moves = m.ids.flatMap((n) => {
        const at = laidAt.get(n);
        return at ? [{ id: n, at: { x: at.x + m.dx, y: at.y + m.dy } }] : [];
      });
      notebook.checkpoint();
      notebook.place(moves);
      if (m.overStrip) notebook.unplace(m.ids);
      notebook.checkpoint();
    };
    el.addEventListener('pointermove', onmove);
    el.addEventListener('pointerup', onup);
    el.addEventListener('pointercancel', onup);
  }

  /**
   * An edge of a card dragged, or its corner: the right edge makes it wider
   * or narrower, the lower edge shows more or less of the snippet, the corner
   * does both. Kept when let go, as one step of undo, and only what was
   * changed: a card whose lower edge was never dragged stays as high as
   * what it holds.
   */
  function resize(event: PointerEvent, id: string, edge: CardEdge) {
    if (event.button !== 0) return;
    event.preventDefault();
    focus();
    const snippet = notebook.snippet(id);
    if (!snippet) return;
    const fromWidth = widthOf(id, snippet.width);
    // From as high as it is drawn: of a card given no height, what it measures.
    const measured = heights.get(id);
    const fromHeight = cardHeight(
      snippet.height ?? (measured && measured > 0 ? measured : USUAL_HEIGHT),
    );
    const start = { x: event.clientX, y: event.clientY };
    const el = event.currentTarget as HTMLElement;
    el.setPointerCapture?.(event.pointerId);
    const onmove = (e: PointerEvent) => {
      const k = panZoom.view.k;
      const width =
        edge === 'bottom' ? fromWidth : cardWidth(fromWidth + (e.clientX - start.x) / k);
      const height = cardHeight(fromHeight + (e.clientY - start.y) / k);
      // The height is the card's own until the lower edge or the corner has been moved.
      const moved = edge !== 'right' && height !== fromHeight;
      sizing = { id, width, height: moved ? height : snippet.height };
    };
    const onup = () => {
      el.removeEventListener('pointermove', onmove);
      el.removeEventListener('pointerup', onup);
      el.removeEventListener('pointercancel', onup);
      const to = sizing;
      sizing = null;
      if (!to) return;
      const wider = to.width !== fromWidth;
      const higher = to.height !== snippet.height;
      if (!wider && !higher) return;
      notebook.checkpoint();
      if (wider) notebook.setWidth(id, to.width);
      if (higher) notebook.setHeight(id, to.height);
      notebook.checkpoint();
    };
    el.addEventListener('pointermove', onmove);
    el.addEventListener('pointerup', onup);
    el.addEventListener('pointercancel', onup);
  }

  /** Two presses on an edge of a card, or its corner: the usual width, its own height, or both. */
  function usual(id: string, edge: CardEdge) {
    notebook.checkpoint();
    if (edge !== 'bottom') notebook.setWidth(id, null);
    if (edge !== 'right') notebook.setHeight(id, null);
    notebook.checkpoint();
  }

  /** The right edge of a stack's column dragged: it is made wider or narrower, and what it holds with it. */
  function resizeStack(event: PointerEvent, id: string) {
    if (event.button !== 0) return;
    event.preventDefault();
    focus();
    const stack = notebook.stacks.get(id);
    if (!stack) return;
    const from = widthOf(id, stack.width);
    followPointer(
      event,
      (e) => {
        sizing = {
          id,
          width: cardWidth(from + (e.clientX - event.clientX) / panZoom.view.k),
          height: null,
        };
      },
      () => {
        const to = sizing;
        sizing = null;
        if (!to || to.width === from) return;
        notebook.checkpoint();
        notebook.setWidth(id, to.width);
        notebook.checkpoint();
      },
    );
  }

  /** A stack's head folded or opened: one step of undo. */
  function fold(id: string, folded: boolean) {
    notebook.foldStack(id, folded);
  }

  /** The menu of a stack's head: the page's menu, of what is selected where the stack is among it. */
  function stackMenu(event: MouseEvent, id: string) {
    focus();
    const ids = selected.has(id) ? selection : [id];
    select(ids);
    oncontext(event, ids);
  }

  // ---- links ----

  /** The handle of a card dragged: a link is drawn to the card it is let go over. */
  function linkStart(event: PointerEvent, from: string) {
    if (event.button !== 0) return;
    event.preventDefault();
    focus();
    const w = panZoom.toWorld(event.clientX, event.clientY);
    linking = { from, x: w.x, y: w.y, over: null };
    const move = (e: PointerEvent) => {
      const p = panZoom.toWorld(e.clientX, e.clientY);
      linking = { from, x: p.x, y: p.y, over: cardAt(p, boxes, from) };
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      const l = linking;
      linking = null;
      if (!l?.over) return;
      notebook.checkpoint();
      const id = notebook.addLink(from, l.over);
      notebook.checkpoint();
      if (id) {
        selection = [];
        selectedLink = id;
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  function selectLink(id: string) {
    focus();
    selection = [];
    selectedLink = id;
  }

  function writeLink(id: string) {
    selectedLink = id;
    labelling = id;
  }

  function linkWritten(value: string) {
    if (!labelling) return;
    notebook.checkpoint();
    notebook.setLinkLabel(labelling, value);
    notebook.checkpoint();
    labelling = null;
    focus();
  }

  function linkMenu(id: string): MenuItem[] {
    const link = notebook.links.find((l) => l.id === id);
    if (!link) return [];
    selectLink(id);
    return associationMenu(notebookLinkHolder(notebook), link, { write: () => writeLink(id) });
  }

  // ---- the ground ----

  function groundPress(event: PointerEvent) {
    if (event.button !== 0 && event.button !== 1) return;
    if (
      (event.target as Element).closest(
        '.card, .stack, .strip, .controls, .link-label, .link-field, g.association',
      )
    )
      return;
    focus();
    // With Shift, a band selects what it touches; else the ground is
    // dragged. A press that does not move selects nothing.
    if (event.shiftKey && event.button === 0) drawBand(event);
    else panZoom.pan(event, (moved) => !moved && clear());
  }

  function drawBand(event: PointerEvent) {
    const start = panZoom.toWorld(event.clientX, event.clientY);
    const base = selection.slice();
    followPointer(
      event,
      (e) => {
        band = bandOf(start, panZoom.toWorld(e.clientX, e.clientY));
        select([...new Set([...base, ...touching(band, topBoxes)])]);
      },
      (moved) => {
        band = null;
        if (!moved) clear();
      },
    );
  }

  /** A new snippet of this box, put at a point of the surface, opened to be written. */
  function newSnippetAt(at: Point) {
    notebook.checkpoint();
    const id = notebook.addTextSnippet({ box, at, about: aboutOf('written') });
    notebook.checkpoint();
    select([id]);
    onopen(id);
  }

  function oncontextmenu(event: MouseEvent) {
    event.preventDefault();
    const target = event.target as Element;
    const link = target.closest<HTMLElement | SVGElement>('[data-link]');
    if (link?.dataset.link) {
      openContextMenu(event, linkMenu(link.dataset.link));
      return;
    }
    const card = target.closest<HTMLElement>('[data-card], [data-unplaced], [data-stack-column]');
    const id = card?.dataset.card ?? card?.dataset.unplaced ?? card?.dataset.stackColumn;
    if (id) {
      const ids = selected.has(id) ? selection : [id];
      select(ids);
      oncontext(event, ids);
      return;
    }
    if (target.closest('.strip, .controls, .link-field')) return;
    const at = panZoom.toWorld(event.clientX, event.clientY);
    openContextMenu(event, [
      { label: t('notebook-surface-new-note-here'), icon: Plus, action: () => newSnippetAt(at) },
      { kind: 'separator' },
      { label: t('notebook-surface-show-all'), shortcut: keysFor('diagram-whole'), action: fit },
    ]);
  }

  // ---- what is dropped ----

  async function filesDropped(paths: string[], at: Point) {
    notebook.checkpoint();
    const ids = await takeFiles(notebook, paths, box);
    if (!ids.length) return;
    const places = stacked(at, ids.length);
    notebook.place(ids.map((id, i) => ({ id, at: places[i] })));
    notebook.checkpoint();
    select(ids);
  }

  function ondrop(event: DropEvent) {
    const at = panZoom.toWorld(event.x, event.y);
    if (event.payload.kind === 'files') {
      void filesDropped(event.payload.data as string[], at);
      return;
    }
    fromStrip = null;
    const ids = draggedSnippets(event.payload);
    if (!ids || overStrip(event.x, event.y)) return;
    const place = dropPlace(at);
    // Into the stack whose column they are let go over, at the place pointed
    // at; else laid one under another in the order they stood, from where
    // they were let go. One step of undo.
    if (place) putIn(ids, place);
    else notebook.takeOut(ids, letGoAt(at));
    select(ids);
    focus();
  }

  /** What is dragged from the strip, over the ground: where, for the line in a column it would go into. */
  function onover(event: DropEvent | null) {
    fromStrip =
      event && draggedSnippets(event.payload) && !overStrip(event.x, event.y)
        ? panZoom.toWorld(event.x, event.y)
        : null;
  }

  // ---- keys ----

  const ARROWS: Record<string, Direction> = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
  };

  /** The card the selection goes to with an arrow: the nearest that way, or the nearest the middle of the view. */
  function arrowed(direction: Direction): string | null {
    const last = [...selection].reverse().find((id) => boxOf.has(id));
    const from = last ? boxOf.get(last) : undefined;
    if (from) return nearest(topBoxes, from, direction);
    const middle = panZoom.toWorld(
      (viewport?.getBoundingClientRect().left ?? 0) + panZoom.width / 2,
      (viewport?.getBoundingClientRect().top ?? 0) + panZoom.height / 2,
    );
    return nearestTo(middle, topBoxes);
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.target !== viewport) return;
    const mod = event.ctrlKey || event.metaKey;
    if (mod && !event.altKey) {
      const key = keyOf(event);
      if (key === 'a') select(topBoxes.map((b) => b.id));
      else if (key === '0') fit();
      else if (key === '=' || key === '+') panZoom.zoomBy(1.2);
      else if (key === '-') panZoom.zoomBy(1 / 1.2);
      else return;
      event.preventDefault();
      return;
    }
    if (mod || event.altKey) return;
    if (event.key in ARROWS && !event.shiftKey) {
      const next = arrowed(ARROWS[event.key]);
      if (next) {
        select([next]);
        const b = boxOf.get(next);
        if (b) panZoom.bring(b);
      }
    } else if (event.key === 'Enter') {
      if (selectedLink && !selection.length) writeLink(selectedLink);
      else {
        const last = selection[selection.length - 1];
        if (!last) return;
        if (notebook.stacks.has(last)) onopenstack(last);
        else onopen(last);
      }
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      if (selectedLink) {
        const id = selectedLink;
        selectedLink = null;
        notebookLinkHolder(notebook).change(() => notebook.removeLink(id));
      } else if (selection.length) ondelete(selection.slice());
      else return;
    } else if (event.key === 'Escape') {
      if (!selection.length && !selectedLink) return;
      clear();
    } else return;
    event.preventDefault();
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
  bind:this={viewport}
  class="surface"
  class:panning={panZoom.panning}
  class:linking={!!linking}
  role="listbox"
  aria-multiselectable="true"
  aria-label={t('notebook-surface-of-box')}
  aria-activedescendant={selection.length ? domPrefix + selection[selection.length - 1] : undefined}
  tabindex="0"
  data-surface
  data-box={box}
  use:dropTarget={{
    accepts: (p) => p.kind === 'files' || draggedSnippets(p) !== null,
    ondrop,
    onover,
  }}
  onpointerdown={groundPress}
  {onkeydown}
  {oncontextmenu}
>
  <div class="world" style:transform={panZoom.transform}>
    <svg class="lines" aria-hidden="true">
      <AssociationCurves
        associations={curves}
        selected={selectedLink}
        {pending}
        onselect={selectLink}
        onwrite={writeLink}
      />
      {#if band}
        <rect
          class="band"
          x={band.left}
          y={band.top}
          width={band.right - band.left}
          height={band.bottom - band.top}
        />
      {/if}
    </svg>

    <AssociationLabels
      associations={curves}
      selected={selectedLink}
      writing={labelling}
      onselect={selectLink}
      onwrite={writeLink}
      ondone={linkWritten}
      oncancel={() => {
        labelling = null;
        focus();
      }}
    />

    {#each laid.columns as column (column.id)}
      {@const stack = notebook.stacks.get(column.id)}
      {#if stack && drawn.has(column.id)}
        <StackColumn
          {stack}
          {column}
          at={shown(column.id, column.at)}
          width={column.width}
          selected={selected.has(column.id)}
          target={linking?.over === column.id}
          moving={movingAll.has(column.id)}
          domId={domPrefix + column.id}
          onpress={cardPress}
          onopen={onopenstack}
          onfold={fold}
          onmenu={stackMenu}
          onlinkstart={linkStart}
          onresize={column.depth === 0 ? resizeStack : undefined}
          onusual={(id) => usual(id, 'right')}
        />
      {/if}
    {/each}

    {#each laid.cards as card (card.id)}
      {@const snippet = notebook.snippets.get(card.id)}
      {#if snippet && drawn.has(card.id)}
        <SurfaceCard
          {notebook}
          {snippet}
          at={shown(card.id, card.at)}
          width={card.width}
          height={shownHeight(card.id, snippet.height)}
          selected={selected.has(card.id)}
          target={linking?.over === card.id}
          moving={movingAll.has(card.id)}
          inColumn
          domId={domPrefix + card.id}
          {measuring}
          onpress={cardPress}
          {onopen}
          onresize={resize}
          onusual={usual}
          onlinkstart={linkStart}
        />
      {/if}
    {/each}

    {#each placed as snippet (snippet.id)}
      {#if drawn.has(snippet.id)}
        <SurfaceCard
          {notebook}
          {snippet}
          at={shown(snippet.id, snippet.at ?? { x: 0, y: 0 })}
          width={widthOf(snippet.id, snippet.width)}
          height={shownHeight(snippet.id, snippet.height)}
          selected={selected.has(snippet.id)}
          target={linking?.over === snippet.id}
          moving={movingAll.has(snippet.id)}
          domId={domPrefix + snippet.id}
          {measuring}
          onpress={cardPress}
          {onopen}
          onresize={resize}
          onusual={usual}
          onlinkstart={linkStart}
        />
      {/if}
    {/each}

    {#if dropLine}
      <div
        class="drop-line"
        data-drop-line
        style:transform="translate({dropLine.x}px, {dropLine.y}px)"
        style:width="{dropLine.width}px"
      ></div>
    {/if}
  </div>

  {#if stripShown}
    <Strip
      bind:element={strip}
      items={edge}
      {selection}
      taking={!!moving?.overStrip}
      offered={!!moving}
      {domPrefix}
      onpress={(event, id) => {
        focus();
        selectedLink = null;
        return pressSelect(event, id);
      }}
      onalone={(id) => select([id])}
      {onopen}
      {onopenstack}
    />
  {/if}

  <ZoomControls view={panZoom} onfit={fit} fitLabel={t('notebook-surface-show-all')} />
</div>

<style>
  .surface {
    position: relative;
    flex: 1;
    min-width: 0;
    min-height: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background-color: var(--canvas);
    background-image: radial-gradient(
      circle,
      color-mix(in srgb, var(--ink-4) 28%, transparent) 1px,
      transparent 1px
    );
    background-size: 26px 26px;
    outline: none;
    cursor: grab;
    touch-action: none;
  }
  .surface.panning {
    cursor: grabbing;
  }
  .surface.linking,
  .surface.linking :global(.card) {
    cursor: crosshair;
  }
  .world {
    position: absolute;
    left: 0;
    top: 0;
    width: 0;
    height: 0;
    transform-origin: 0 0;
  }
  .lines {
    position: absolute;
    left: 0;
    top: 0;
    width: 1px;
    height: 1px;
    overflow: visible;
    pointer-events: none;
  }
  /* Where what is dragged would go into a stack's column. */
  .drop-line {
    position: absolute;
    left: 0;
    top: -1.5px;
    height: 3px;
    border-radius: 2px;
    background: var(--accent);
    pointer-events: none;
    z-index: 6;
  }
  .band {
    fill: var(--selection);
    stroke: var(--accent);
    stroke-width: 1;
  }
</style>
