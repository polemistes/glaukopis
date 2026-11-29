<script lang="ts">
  /**
   * The surface of an element (record 0143), the fourth view of a side
   * beside the diagram, the text and the timeline, and the surface of a box
   * of Snippets (stage 8 of `docs/plans/a-general-writing-program.md`): what
   * stands directly under the element, each a card or a column
   * (`layout.ts`), on a ground panned and zoomed as the diagram is
   * (`ui/pan-zoom.svelte.ts`). Only what the view shows, and a little round
   * it, is drawn; the cards are measured together once drawn.
   *
   * Moving on it changes the tree itself (`changing/surface.ts`): within a
   * column the order, to another column under that element, onto the ground
   * directly under the element, where it lies as it was let go, into the row
   * of what has not been placed its order there. A card is made wider and
   * higher by its edges, a column wider by its right edge (`card` of the
   * element); an association is drawn from the handle at the foot of a card;
   * Shift on the ground draws a band that chooses what it touches; the arrows
   * go to the nearest card that way, Ctrl+A chooses all, Delete deletes;
   * files dropped become elements where they are let go. A double click, or
   * Enter, opens a card and enters a column (as whoever shows the surface
   * says); Ctrl+G gathers what is chosen, in the order the surface is read,
   * under a new element, Ctrl+Shift+G takes one apart, Ctrl+J joins, Alt with
   * the arrows moves one among those beside it.
   */
  import Plus from '@lucide/svelte/icons/plus';
  import { untrack } from 'svelte';
  import { SvelteMap } from 'svelte/reactivity';
  import { t } from '$lib/i18n';
  import { associationMenu } from '$lib/project/associations';
  import AssociationCurves from '$lib/project/diagram/AssociationCurves.svelte';
  import AssociationLabels from '$lib/project/diagram/AssociationLabels.svelte';
  import { Measuring } from '$lib/project/diagram/measuring';
  import { canJoinElements, elementMenu, joinChosen, removeElements } from '$lib/project/elements';
  import type { SurfaceTarget } from '$lib/project/model/changing/surface';
  import type { Project } from '$lib/project/model/project.svelte';
  import { isAncestor } from '$lib/project/model/tree';
  import { cardHeight, cardWidth } from '$lib/notebook/model/places';
  import { selectionAfter, selectionHow } from '$lib/notebook/page.svelte';
  import { keyOf, keysFor } from '$lib/shell/keys.svelte';
  import { centred, type Bounds, type Camera } from '$lib/ui/camera';
  import { dropTarget, type DragPayload, type DropEvent } from '$lib/ui/drag.svelte';
  import { openContextMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { followPointer, PanZoom } from '$lib/ui/pan-zoom.svelte';
  import { notify } from '$lib/ui/toast.svelte';
  import ZoomControls from '$lib/ui/ZoomControls.svelte';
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
    type CardBox,
    type CardEdge,
    type Direction,
  } from './geometry';
  import {
    APART,
    columnAt,
    gapAt,
    HEAD,
    laySurface,
    readOrder,
    rowArea,
    rowPlaceAt,
    USUAL_HEIGHT,
    type LaidColumn,
    type Point,
  } from './layout';
  import { linkBeingDrawn, linksDrawn } from './links';
  import SurfaceCard from './SurfaceCard.svelte';
  import SurfaceColumn from './SurfaceColumn.svelte';

  interface Props {
    project: Project;
    /** The element whose surface it is. */
    at: string;
    camera?: Camera | null;
    oncamera?: (camera: Camera) => void;
    /** Enters an element with elements under it: a side shows its surface; Snippets opens a stack alone. */
    onenter: (id: string) => void;
    /** Opens a card to be written; where it is not given, the element is entered. */
    onopen?: (id: string) => void;
    /** What is chosen, by id: shared with whoever shows the surface. */
    selection?: string[];
    /** The menu of the right button on what is chosen; where it is not given, the element's menu. */
    onmenu?: (event: MouseEvent, ids: string[]) => void;
    /** Delete with something chosen; where it is not given, the elements are deleted as in the diagram. */
    ondelete?: (ids: string[]) => void;
    /** Files dropped at a point of the surface: made elements under the one in view, their ids given back. */
    onfiles?: (paths: string[], at: Point) => Promise<string[]>;
    /** A new element at a point of the surface, from the menu of the ground. */
    onnew?: (at: Point) => void;
    /** What the ground's menu calls a new element. */
    newLabel?: string;
    /** What a column without a name is called. */
    nameless?: string;
    /** Gathers what is chosen, in the order given, and chooses what it made; where it is not given, under a new element without a name. */
    ongather?: (ids: string[]) => void;
    /** Joins what is chosen, in the order given; where it is not given, as elements are joined (`joinChosen`). */
    onjoin?: (ids: string[]) => void;
    /** Elements dragged here from elsewhere in the page, as this tree's own: their ids, or none. */
    dragged?: (payload: DragPayload) => string[] | null;
  }

  let {
    project,
    at,
    camera = null,
    oncamera,
    onenter,
    onopen,
    selection = $bindable([]),
    onmenu,
    ondelete,
    onfiles,
    onnew,
    newLabel,
    nameless,
    ongather,
    onjoin,
    dragged,
  }: Props = $props();

  let viewport = $state<HTMLDivElement>();
  const pan = new PanZoom({
    viewport: () => viewport,
    camera: () => camera,
    oncamera: (kept) => oncamera?.(kept),
    // The words of an association being written keep the wheel.
    wheel: (event) => !(event.target as HTMLElement).closest('.link-field'),
  });
  pan.follow();

  // ---- what lies where ----

  /** The heights of the cards as last measured, kept while a card is not drawn. */
  const heights = new SvelteMap<string, number>();
  const measuring = new Measuring((measured) => {
    for (const [id, size] of measured)
      if (size && size.h > 0 && heights.get(id) !== size.h) heights.set(id, size.h);
  });
  $effect(() => () => measuring.stop());

  /** A card or a column being made larger or smaller, and its width and its height now. */
  let sizing = $state<{ id: string; width: number; height: number | null } | null>(null);

  const tree = $derived(project.tree());
  const under = (id: string) => tree.children.get(id) ?? [];
  const placed = $derived(project.node(at)?.surface ?? {});
  const laid = $derived(
    laySurface({
      top: under(at),
      under,
      placed: (id) => placed[id] ?? null,
      heightOf: (id) => heights.get(id),
      widthOf: (id) => (sizing?.id === id ? sizing.width : project.node(id)?.card.width),
      folded: (id) => !!project.node(id)?.collapsed,
    }),
  );
  /** What is on the surface in the order it is read, and of that what is drawn. */
  const order = $derived(readOrder(laid, under));
  const drawnOrder = $derived(readOrder(laid, under, true));
  const selected = $derived(new Set(selection));
  /** What stands in the row of what has not been placed. */
  const inRow = $derived(new Set(laid.tops.filter((t) => !t.placed).map((t) => t.id)));

  /** What is being dragged, by how much, and where it would go. */
  let dragging = $state<{
    ids: string[];
    moved: Set<string>;
    by: Point;
    target: SurfaceTarget | null;
    line: { x: number; y: number; w: number } | null;
  } | null>(null);
  /** Where what is dragged from elsewhere in the page is over the surface, for the line it would go in at. */
  let fromElsewhere = $state<Point | null>(null);
  /** An association being drawn: from a card to where the pointer is, and the card it is over. */
  let linking = $state<{ from: string; x: number; y: number; over: string | null } | null>(null);
  let band = $state<Bounds | null>(null);
  let selectedLink = $state<string | null>(null);
  /** The association whose words are being written. */
  let labelling = $state<string | null>(null);
  /** Where a range taken with Shift begins: the one pressed last without it. */
  let anchor: string | null = null;

  function shiftOf(id: string): Point | null {
    return dragging?.moved.has(id) ? dragging.by : null;
  }
  function shownAt(id: string, p: Point): Point {
    const by = shiftOf(id);
    return by ? { x: p.x + by.x, y: p.y + by.y } : p;
  }

  /** The box of each card and column, where it is shown, by its middle and its size. */
  const boxes = $derived.by(() => {
    const out = new Map<string, CardBox>();
    for (const c of laid.columns)
      out.set(c.id, cardBox(c.id, shownAt(c.id, c.at), c.width, c.height));
    for (const c of laid.cards)
      out.set(c.id, cardBox(c.id, shownAt(c.id, c.at), c.width, heights.get(c.id) ?? USUAL_HEIGHT));
    return out;
  });
  /** The boxes of what stands on the surface itself. */
  const topBoxes = $derived(laid.tops.flatMap((t) => boxes.get(t.id) ?? []));

  /** What is drawn: what the view shows and a little round it, and what is being moved. */
  const drawn = $derived.by(() => {
    if (!pan.width) return new Set<string>();
    const shown = new Set(cardsInView([...boxes.values()], pan.view, pan.width, pan.height));
    for (const id of dragging?.moved ?? []) shown.add(id);
    return shown;
  });

  // ---- associations, from card to card ----

  /** What an end that is not drawn itself is drawn at: what it lies in that is, under the element in view. */
  function drawnAs(id: string): string | null {
    let up = tree.parent.get(id) ?? null;
    while (up && up !== at && !boxes.has(up)) up = tree.parent.get(up) ?? null;
    return up && up !== at ? up : null;
  }
  const curves = $derived(linksDrawn(project.links, boxes, drawnAs));
  const pending = $derived.by(() => {
    if (!linking) return null;
    const from = boxes.get(linking.from);
    if (!from) return null;
    return linkBeingDrawn(
      from,
      { x: linking.x, y: linking.y },
      linking.over ? (boxes.get(linking.over) ?? null) : null,
    );
  });

  // ---- the view ----

  /** All there is, for showing it whole. */
  function fit() {
    pan.fit(boundsOf(topBoxes) ?? { left: 0, top: 0, right: 0, bottom: 0 });
  }
  // Shown whole the first time, where no camera was kept.
  let fitted = false;
  $effect(() => {
    if (fitted || !pan.width || !pan.height) return;
    fitted = true;
    untrack(() => {
      if (!camera) fit();
    });
  });
  // Another element shown on the same surface: where it was left, or all of it.
  let shownAtNow: string | null = null;
  $effect(() => {
    const now = at;
    untrack(() => {
      if (shownAtNow === null || shownAtNow === now) {
        shownAtNow = now;
        return;
      }
      shownAtNow = now;
      selectedLink = null;
      labelling = null;
      if (camera && pan.width) pan.view = centred(camera, pan.width, pan.height);
      else fit();
    });
  });

  function focus() {
    viewport?.focus({ preventScroll: true });
  }

  // ---- what is chosen ----

  $effect(() => {
    // What is no longer on the surface is no longer chosen.
    void tree;
    untrack(() => {
      const kept = selection.filter((id) => project.node(id) && isAncestor(tree, at, id));
      if (kept.length !== selection.length) selection = kept;
    });
  });

  function select(ids: string[]) {
    selection = ids;
    if (ids.length) selectedLink = null;
  }

  function clear() {
    selection = [];
    selectedLink = null;
  }

  /**
   * A press chooses as a press does wherever snippets and elements stand:
   * alone, with Ctrl one more or one less, with Shift all from the one
   * pressed last in the order the surface is read. A press without a key on
   * one already chosen keeps what is chosen, to be dragged together. Gives
   * whether the one pressed is chosen after it.
   */
  function pressSelect(event: PointerEvent, id: string): boolean {
    const how = selectionHow(event);
    if (how === 'one') {
      if (!selected.has(id)) select([id]);
      anchor = id;
      return true;
    }
    const next = selectionAfter(selection, drawnOrder, id, anchor, how);
    if (how !== 'range' || anchor === null || !drawnOrder.includes(anchor)) anchor = id;
    select(next);
    return next.includes(id);
  }

  // ---- moving ----

  /** What is dragged with what is chosen: all under it too. */
  function carried(ids: string[]): Set<string> {
    const out = new Set<string>();
    const add = (id: string) => {
      out.add(id);
      for (const c of under(id)) add(c);
    };
    for (const id of ids) add(id);
    return out;
  }

  /** Where something of the surface lies: a column or a card, at any depth. */
  function placeOf(id: string): Point | null {
    return (
      laid.columns.find((c) => c.id === id)?.at ?? laid.cards.find((c) => c.id === id)?.at ?? null
    );
  }

  /**
   * Where the row of what has not been placed stands; where it is empty,
   * where it would stand, under what is placed, so that something dragged
   * there is placed no more.
   */
  const row = $derived.by(() => {
    const area = rowArea(laid.tops);
    if (area || !laid.tops.length) return area;
    // Further down than a row would begin, so that a card moved down a little is not taken off.
    const bottom = Math.max(...laid.tops.map((t) => t.at.y + t.height));
    return { top: bottom + APART * 4, bottom: bottom + APART * 4 + USUAL_HEIGHT };
  });
  /** Where the row begins at the left. */
  const rowLeft = $derived(laid.tops.length ? Math.min(...laid.tops.map((t) => t.at.x)) : 0);

  /** Where what is dragged would go, with the pointer at a point of the surface. */
  function targetAt(
    point: Point,
    moved: Set<string>,
    ids: string[],
    by: Point,
  ): { target: SurfaceTarget; line: { x: number; y: number; w: number } | null } {
    const column = columnAt(laid.columns, point, (id) => moved.has(id));
    if (column) {
      const gap: { y: number; index: number } = column.folded
        ? { y: column.at.y + HEAD, index: column.holds.length }
        : gapAt(column, point.y);
      return {
        target: { kind: 'column', parent: column.id, index: gap.index },
        line: { x: column.at.x + 8, y: gap.y, w: column.width - 16 },
      };
    }
    const rowAt = laid.tops.some((t) => !t.placed) ? APART : 0;
    if (row && point.y >= row.top - rowAt && point.y <= row.bottom + APART) {
      // Counted among the row without what is being moved.
      const rest = laid.tops.filter((t) => !ids.includes(t.id));
      const place = rest.some((t) => !t.placed)
        ? rowPlaceAt(rest, point)
        : { index: 0, x: rowLeft - APART / 2, y: row.top, height: row.bottom - row.top };
      return {
        target: { kind: 'row', index: place.index },
        line: { x: place.x, y: place.y, w: -place.height },
      };
    }
    // Onto the ground: each where it is let go, as they lay together.
    const points: Record<string, Point> = {};
    for (const id of ids) {
      const p = placeOf(id);
      if (p) points[id] = { x: p.x + by.x, y: p.y + by.y };
    }
    const first = points[ids[0]] ?? letGoAt(point);
    return { target: { kind: 'ground', point: first, points }, line: null };
  }

  /**
   * A press on a card or a column: it is chosen, and moved with what else is
   * chosen, a column with all it holds. What it does when let go is
   * `targetAt`'s; a press that does not move chooses it alone.
   */
  function press(event: PointerEvent, id: string) {
    if (event.button !== 0) return;
    event.stopPropagation();
    focus();
    selectedLink = null;
    const plain = selectionHow(event) === 'one';
    if (!pressSelect(event, id)) return;
    const chosen = new Set([...selection, id]);
    // In the order they are read, without what lies under another of them: it goes with that one.
    const ids = order.filter(
      (x) => chosen.has(x) && ![...chosen].some((y) => y !== x && carried([y]).has(x)),
    );
    const moved = carried(ids);
    const k = pan.view.k;
    followPointer(
      event,
      (e, dx, dy) => {
        const by = { x: dx / k, y: dy / k };
        const point = pan.toWorld(e.clientX, e.clientY);
        const { target, line } = targetAt(point, moved, ids, by);
        dragging = { ids, moved, by, target, line };
      },
      (didMove) => {
        const was = dragging;
        dragging = null;
        if (!didMove || !was?.target) {
          if (plain) select([id]);
          return;
        }
        project.moveOnSurface(at, was.ids, was.target);
      },
    );
  }

  // ---- the size of a card ----

  /**
   * An edge of a card dragged, or its corner: the right edge makes it wider
   * or narrower, the lower edge shows more or less of it, the corner does
   * both. Kept when let go, as one step of undo, and only what was changed:
   * a card whose lower edge was never dragged stays as high as what it holds.
   */
  function resize(event: PointerEvent, id: string, edge: CardEdge) {
    if (event.button !== 0) return;
    event.preventDefault();
    focus();
    const card = project.node(id)?.card;
    const laidCard = laid.cards.find((c) => c.id === id);
    if (!card || !laidCard) return;
    const fromWidth = laidCard.width;
    const measured = heights.get(id);
    const fromHeight = cardHeight(
      card.height ?? (measured && measured > 0 ? measured : USUAL_HEIGHT),
    );
    followPointer(
      event,
      (e) => {
        const k = pan.view.k;
        const width =
          edge === 'bottom' ? fromWidth : cardWidth(fromWidth + (e.clientX - event.clientX) / k);
        const height = cardHeight(fromHeight + (e.clientY - event.clientY) / k);
        // The height is the card's own until the lower edge or the corner has been moved.
        const moved = edge !== 'right' && height !== fromHeight;
        sizing = { id, width, height: moved ? height : card.height };
      },
      () => {
        const to = sizing;
        sizing = null;
        if (!to) return;
        const wider = to.width !== fromWidth;
        const higher = to.height !== card.height;
        if (!wider && !higher) return;
        project.checkpoint();
        if (wider) project.setCardSize(id, 'width', to.width);
        if (higher) project.setCardSize(id, 'height', to.height);
        project.checkpoint();
      },
    );
  }

  /** Two presses on an edge of a card, or its corner: the usual width, its own height, or both. */
  function usual(id: string, edge: CardEdge) {
    project.checkpoint();
    if (edge !== 'bottom') project.setCardSize(id, 'width', null);
    if (edge !== 'right') project.setCardSize(id, 'height', null);
    project.checkpoint();
  }

  /** The right edge of a column dragged: it is made wider or narrower, and what it holds with it. */
  function resizeColumn(event: PointerEvent, id: string) {
    if (event.button !== 0) return;
    event.preventDefault();
    focus();
    const column = laid.columns.find((c) => c.id === id);
    if (!column) return;
    const from = column.width;
    followPointer(
      event,
      (e) => {
        sizing = {
          id,
          width: cardWidth(from + (e.clientX - event.clientX) / pan.view.k),
          height: null,
        };
      },
      () => {
        const to = sizing;
        sizing = null;
        if (!to || to.width === from) return;
        project.checkpoint();
        project.setCardSize(id, 'width', to.width);
        project.checkpoint();
      },
    );
  }

  /** A column folded or opened, as it is in the diagram: one step of undo. */
  function fold(id: string, folded: boolean) {
    project.checkpoint();
    project.setCollapsed(id, folded);
    project.checkpoint();
  }

  // ---- the menus ----

  /** The menu of what is chosen, where the one under the pointer is among it. */
  function menu(event: MouseEvent, id: string) {
    focus();
    const ids = selected.has(id) ? selection : [id];
    select(ids);
    if (onmenu) {
      onmenu(event, ids);
      return;
    }
    openContextMenu(
      event,
      elementMenu(project, ids, {
        at,
        enter: onenter,
        select,
        joinOrder: (chosen) => order.filter((o) => chosen.includes(o)),
      }),
    );
  }

  function oncontextmenu(event: MouseEvent) {
    event.preventDefault();
    const target = event.target as Element;
    const link = target.closest<HTMLElement | SVGElement>('[data-link]');
    if (link?.dataset.link) {
      openContextMenu(event, linkMenu(link.dataset.link));
      return;
    }
    if (target.closest('.controls, .link-field')) return;
    const point = pan.toWorld(event.clientX, event.clientY);
    const items: MenuItem[] = [];
    items.push({
      label: newLabel ?? t('surface-new-here'),
      icon: Plus,
      action: () => (onnew ? onnew(point) : newElementAt(point)),
    });
    items.push(
      { kind: 'separator' },
      { label: t('surface-show-all'), shortcut: keysFor('diagram-whole'), action: fit },
    );
    openContextMenu(event, items);
  }

  /** A new element under the one in view, put at a point of the surface. */
  function newElementAt(point: Point) {
    project.checkpoint();
    const made = project.addChild(at);
    if (made) project.placeOnSurface(at, { [made]: point });
    project.checkpoint();
    if (made) select([made]);
  }

  // ---- associations ----

  /** The handle of a card dragged: an association is drawn to the card it is let go over. */
  function linkStart(event: PointerEvent, from: string) {
    if (event.button !== 0) return;
    event.preventDefault();
    focus();
    const w = pan.toWorld(event.clientX, event.clientY);
    linking = { from, x: w.x, y: w.y, over: null };
    followPointer(
      event,
      (e) => {
        const p = pan.toWorld(e.clientX, e.clientY);
        linking = { from, x: p.x, y: p.y, over: cardAt(p, [...boxes.values()], from) };
      },
      () => {
        const l = linking;
        linking = null;
        if (!l?.over) return;
        project.checkpoint();
        const id = project.addLink(from, l.over);
        project.checkpoint();
        if (id) {
          selection = [];
          selectedLink = id;
        }
      },
    );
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
    project.checkpoint();
    project.setLinkLabel(labelling, value);
    project.checkpoint();
    labelling = null;
    focus();
  }

  function linkMenu(id: string): MenuItem[] {
    const link = project.links.find((l) => l.id === id);
    if (!link) return [];
    selectLink(id);
    return associationMenu(project, link, { write: () => writeLink(id) });
  }

  // ---- the ground ----

  function ground(event: PointerEvent) {
    if (event.button !== 0 && event.button !== 1) return;
    if (
      (event.target as Element).closest(
        '.card, .stack, .controls, .link-label, .link-field, g.association',
      )
    )
      return;
    focus();
    // With Shift, a band chooses what it touches; else the ground is dragged.
    // A press that does not move chooses nothing.
    if (event.shiftKey && event.button === 0) drawBand(event);
    else pan.pan(event, (moved) => !moved && clear());
  }

  function drawBand(event: PointerEvent) {
    const start = pan.toWorld(event.clientX, event.clientY);
    const base = selection.slice();
    followPointer(
      event,
      (e) => {
        band = bandOf(start, pan.toWorld(e.clientX, e.clientY));
        select([...new Set([...base, ...touching(band, topBoxes)])]);
      },
      (moved) => {
        band = null;
        if (!moved) clear();
      },
    );
  }

  // ---- what is dropped ----

  async function filesDropped(paths: string[], point: Point) {
    if (!onfiles) return;
    const ids = await onfiles(paths, point);
    if (!ids.length) return;
    const places = stacked(point, ids.length);
    project.placeOnSurface(at, Object.fromEntries(ids.map((id, i) => [id, places[i]])));
    select(ids);
  }

  function ondrop(event: DropEvent) {
    const point = pan.toWorld(event.x, event.y);
    fromElsewhere = null;
    if (event.payload.kind === 'files') {
      void filesDropped(event.payload.data as string[], point);
      return;
    }
    const ids = dragged?.(event.payload);
    if (!ids?.length) return;
    const column = columnAt(laid.columns, point);
    const target: SurfaceTarget = column
      ? {
          kind: 'column',
          parent: column.id,
          index: column.folded ? column.holds.length : gapAt(column, point.y).index,
        }
      : { kind: 'ground', point: letGoAt(point) };
    project.moveOnSurface(at, ids, target);
    select(ids);
    focus();
  }

  function onover(event: DropEvent | null) {
    fromElsewhere = event && dragged?.(event.payload) ? pan.toWorld(event.x, event.y) : null;
  }

  /** The line in a column where what is dragged from elsewhere would go in. */
  const elsewhereLine = $derived.by(() => {
    if (!fromElsewhere) return null;
    const column = columnAt(laid.columns, fromElsewhere);
    if (!column) return null;
    const y = column.folded ? column.at.y + HEAD : gapAt(column, fromElsewhere.y).y;
    return { x: column.at.x + 8, y, w: column.width - 16 };
  });
  const dropLine = $derived(dragging?.line ?? elsewhereLine);

  // ---- keys ----

  const ARROWS: Record<string, Direction> = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
  };

  /** The card the choice goes to with an arrow: the nearest that way, or the nearest the middle of the view. */
  function arrowed(direction: Direction): string | null {
    const last = [...selection].reverse().find((id) => boxes.has(id));
    const from = last ? boxes.get(last) : undefined;
    const all = [...boxes.values()];
    if (from) return nearest(all, from, direction);
    const r = viewport?.getBoundingClientRect();
    return nearestTo(
      pan.toWorld((r?.left ?? 0) + pan.width / 2, (r?.top ?? 0) + pan.height / 2),
      topBoxes,
    );
  }

  /** Moves what is chosen one place earlier or later among what stands beside it. */
  function shiftChosen(by: -1 | 1) {
    if (selection.length !== 1) return;
    const id = selection[0];
    const parent = tree.parent.get(id);
    if (!parent) return;
    const list = under(parent);
    const i = list.indexOf(id);
    const to = i + by;
    if (to < 0 || to >= list.length) return;
    project.checkpoint();
    project.move([id], parent, by > 0 ? to + 1 : to, { keepFolded: true });
    project.checkpoint();
  }

  /** What is chosen, in the order the surface is read. */
  const chosenInOrder = () => order.filter((id) => selected.has(id));

  function gather() {
    const ids = chosenInOrder();
    if (!ids.length) return;
    if (ongather) {
      ongather(ids);
      return;
    }
    const made = project.gatherOnSurface(at, ids);
    if (made) select([made]);
  }

  function takeApart() {
    const [id] = selection;
    if (!id) return;
    const freed = project.takeApartOnSurface(at, id);
    if (freed.length) select(freed);
    else if (under(id).length) notify(t('surface-has-text'));
  }

  function remove(ids: string[]) {
    if (ondelete) ondelete(ids);
    else removeElements(project, ids);
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.target !== viewport) return;
    const key = keyOf(event);
    const ctrl = event.ctrlKey || event.metaKey;
    let took = true;
    if (ctrl && !event.altKey) {
      if (key === 'g' && !event.shiftKey) gather();
      else if (key === 'g' && event.shiftKey) takeApart();
      else if (key === 'j' && !event.shiftKey) {
        const ids = chosenInOrder();
        if (!canJoinElements(project, ids)) return;
        if (onjoin) onjoin(ids);
        else joinChosen(project, ids, { select, joinOrder: () => ids });
      } else if (key === 'a') select(laid.tops.map((t) => t.id));
      else if (key === '0') fit();
      else if (key === '=' || key === '+') pan.zoomBy(1.2);
      else if (key === '-') pan.zoomBy(1 / 1.2);
      else took = false;
    } else if (event.altKey && !ctrl && (event.key === 'ArrowUp' || event.key === 'ArrowLeft'))
      shiftChosen(-1);
    else if (event.altKey && !ctrl && (event.key === 'ArrowDown' || event.key === 'ArrowRight'))
      shiftChosen(1);
    else if (ctrl || event.altKey) took = false;
    else if (event.key in ARROWS && !event.shiftKey) {
      const next = arrowed(ARROWS[event.key]);
      if (next) {
        select([next]);
        const b = boxes.get(next);
        if (b) pan.bring(b);
      }
    } else if (event.key === 'Enter') {
      if (selectedLink && !selection.length) writeLink(selectedLink);
      else {
        const last = selection[selection.length - 1];
        if (!last) return;
        if (under(last).length || !onopen) onenter(last);
        else onopen(last);
      }
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      if (selectedLink) {
        const id = selectedLink;
        selectedLink = null;
        project.checkpoint();
        project.removeLink(id);
        project.checkpoint();
      } else if (selection.length) remove(selection.slice());
      else took = false;
    } else if (event.key === 'Escape') {
      if (!selection.length && !selectedLink) return;
      clear();
    } else took = false;
    if (!took) return;
    event.preventDefault();
    // The surface's keys are its own: the window does not do them again.
    event.stopPropagation();
  }

  const nameOf = (id: string) => project.node(id)?.title || '';
  const columnName = (id: string) => nameOf(id) || nameless || t('project-untitled');
  /** Two presses on a card: opened where whoever shows the surface opens cards, else entered. */
  const openCard = (id: string) => (onopen ? onopen(id) : onenter(id));
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
  bind:this={viewport}
  class="surface"
  class:panning={pan.panning}
  class:linking={!!linking}
  role="application"
  aria-label={t('surface-of', { name: nameOf(at) || t('project-untitled') })}
  tabindex="0"
  data-element-surface={at}
  data-surface
  use:dropTarget={{
    accepts: (p) => (p.kind === 'files' && !!onfiles) || !!dragged?.(p),
    ondrop,
    onover,
  }}
  onpointerdown={ground}
  {onkeydown}
  {oncontextmenu}
>
  <div class="world" style:transform={pan.transform}>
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
      {#if drawn.has(column.id)}
        <SurfaceColumn
          id={column.id}
          name={columnName(column.id)}
          named={!!nameOf(column.id)}
          {column}
          at={shownAt(column.id, column.at)}
          width={column.width}
          selected={selected.has(column.id)}
          target={linking?.over === column.id}
          moving={!!shiftOf(column.id)}
          inRow={inRow.has(column.id)}
          onpress={press}
          onopen={onenter}
          onfold={fold}
          onmenu={menu}
          onlinkstart={linkStart}
          onresize={column.depth === 0 ? resizeColumn : undefined}
          onusual={(id) => usual(id, 'right')}
        />
      {/if}
    {/each}

    {#each laid.cards as card (card.id)}
      {#if drawn.has(card.id)}
        <SurfaceCard
          {project}
          id={card.id}
          at={shownAt(card.id, card.at)}
          width={card.width}
          height={sizing?.id === card.id
            ? sizing.height
            : (project.node(card.id)?.card.height ?? null)}
          selected={selected.has(card.id)}
          target={linking?.over === card.id}
          moving={!!shiftOf(card.id)}
          inColumn={!!card.in}
          inRow={inRow.has(card.id)}
          {measuring}
          onpress={press}
          onopen={openCard}
          onmenu={menu}
          onresize={resize}
          onusual={usual}
          onlinkstart={linkStart}
        />
      {/if}
    {/each}

    {#if dropLine}
      {@const l = dropLine}
      {#if l.w > 0}
        <div
          class="drop-line"
          data-drop-line
          style:width="{l.w}px"
          style:transform="translate({l.x}px, {l.y}px)"
        ></div>
      {:else}
        <div
          class="drop-line down"
          data-drop-line
          style:height="{-l.w}px"
          style:transform="translate({l.x}px, {l.y}px)"
        ></div>
      {/if}
    {/if}
  </div>
  {#if !laid.tops.length}
    <p class="empty">{t('surface-empty')}</p>
  {/if}
  <ZoomControls view={pan} onfit={fit} fitLabel={t('surface-show-all')} />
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
  .drop-line.down {
    top: 0;
    left: -1.5px;
    width: 3px;
  }
  .band {
    fill: var(--selection);
    stroke: var(--accent);
    stroke-width: 1;
  }
  .empty {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0;
    color: var(--ink-4);
    pointer-events: none;
  }
</style>
