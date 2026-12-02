<script lang="ts">
  /**
   * The surface of an element (`docs/plans/the-surface-anew-with-stacks-and-folders.md`,
   * parts 2 and 3; records 0143 and 0147 before it), the fourth view of a
   * side beside the diagram, the text and the timeline, and the one surface
   * of Snippets, whose folders are frames on it (`frames`). Cards, stacks and
   * the pile of what is not placed (`layout.ts`), on a ground panned and
   * zoomed as the diagram is (`ui/pan-zoom.svelte.ts`). Nothing moves by
   * itself; nothing is measured; only what the view shows, and a little round
   * it, is drawn.
   *
   * A drag shows what it will do before it is let go (`dropping.ts`): an
   * outline on ground, a line in a stack, a card lit as the stack it will
   * make, the pile lit. What is dragged follows the pointer as a copy of
   * itself and stays, faint, where it was, so that nothing else moves. Every
   * drop is one step of undo (`changing/surface.ts`). A card or a stack is
   * sized at its edges when chosen; the one chosen alone has the handle that
   * draws an association. Shift on the ground draws a band that chooses what
   * it touches; the keys are `keys.ts`'s.
   */
  import Layers from '@lucide/svelte/icons/layers';
  import Plus from '@lucide/svelte/icons/plus';
  import { untrack } from 'svelte';
  import { SvelteMap } from 'svelte/reactivity';
  import { t } from '$lib/i18n';
  import AssociationCurves from '$lib/project/diagram/AssociationCurves.svelte';
  import AssociationLabels from '$lib/project/diagram/AssociationLabels.svelte';
  import { canJoinElements, elementMenu, joinChosen, removeElements } from '$lib/project/elements';
  import type { Project } from '$lib/project/model/project.svelte';
  import { isAncestor } from '$lib/project/model/tree';
  import { keysFor } from '$lib/shell/keys.svelte';
  import { centred, type Bounds, type Camera } from '$lib/ui/camera';
  import { dropTarget, type DragPayload, type DropEvent } from '$lib/ui/drag.svelte';
  import { openContextMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { followPointer, PanZoom } from '$lib/ui/pan-zoom.svelte';
  import { notify } from '$lib/ui/toast.svelte';
  import ZoomControls from '$lib/ui/ZoomControls.svelte';
  import { draggedOf, pressed } from './choosing';
  import { dropAt, landing, pileMoved, type Drop, type Dragged, type Shown } from './dropping';
  import {
    bandOf,
    boundsOf,
    cardBox,
    cardsInView,
    frameAt,
    nearest,
    nearestTo,
    shownArea,
    stacked,
    touching,
    type CardBox,
    type CardEdge,
  } from './geometry';
  import { surfaceKey } from './keys';
  import {
    framesAsLaid,
    inMeasureOf,
    keptInFrame,
    laySurface,
    PILE,
    readOrder,
    sizeOfThing,
    type Point,
  } from './layout';
  import { linksDrawn } from './links';
  import { SurfaceLinking } from './linking.svelte';
  import { sizedBy } from './sizing';
  import { sourceOf } from './order';
  import SurfaceCard from './SurfaceCard.svelte';
  import SurfaceFrame from './SurfaceFrame.svelte';
  import SurfaceStack from './SurfaceStack.svelte';

  interface Props {
    project: Project;
    /** The element whose surface it is. */
    at: string;
    /** What stands under it are folders, each a frame (Snippets' top). */
    frames?: boolean;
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
    /** The menu of a frame's head: the folder's. */
    onframemenu?: (event: MouseEvent, id: string) => void;
    /** Delete with something chosen; where it is not given, the elements are deleted as in the diagram. */
    ondelete?: (ids: string[]) => void;
    /** Files dropped at a point of an element's ground (the one in view, or a folder): made elements under it, their ids given back. */
    onfiles?: (paths: string[], at: Point, on: string) => Promise<string[]>;
    /** A new element at a point of an element's ground, in its measure, from the menu of the ground. */
    onnew?: (at: Point, on: string) => void;
    /** What the ground's menu calls a new element. */
    newLabel?: string;
    /** What a stack without a name is called. */
    nameless?: string;
    /** What the pile of what is not placed is called. */
    pileName?: string;
    /** What a frame is called: the folder's name as whoever shows the surface says it. */
    frameName?: (id: string) => string;
    /** Gathers what is chosen, in the order given, and chooses what it made; where it is not given, under a new element without a name. */
    ongather?: (ids: string[]) => void;
    /** Joins what is chosen, in the order given; where it is not given, as elements are joined (`joinChosen`). */
    onjoin?: (ids: string[]) => void;
    /** Elements dragged here from elsewhere in the page, as this tree's own: their ids, or none. */
    dragged?: (payload: DragPayload) => string[] | null;
    /** The folder that receives, whose frame is marked. */
    marked?: string | null;
    /** The folder last brought into view from the list, whose frame is lit. */
    shownFrame?: string | null;
  }

  let {
    project,
    at,
    frames = false,
    camera = null,
    oncamera,
    onenter,
    onopen,
    selection = $bindable([]),
    onmenu,
    onframemenu,
    ondelete,
    onfiles,
    onnew,
    newLabel,
    nameless,
    pileName,
    frameName,
    ongather,
    onjoin,
    dragged,
    marked = null,
    shownFrame = null,
  }: Props = $props();

  let viewport = $state<HTMLDivElement>();
  const pan = new PanZoom({
    viewport: () => viewport,
    camera: () => camera,
    oncamera: (kept) => oncamera?.(kept),
    // The words of an association being written keep the wheel, and so does a stack chosen.
    wheel: (event) =>
      !(event.target as HTMLElement).closest('.link-field, .stack.wheel [data-stack-rows]'),
  });
  pan.follow();

  // ---- what lies where ----

  /** A card, a stack or a frame being sized, at its size now. */
  let sizing = $state<{ id: string; width: number; height: number } | null>(null);
  /** Frames or a pile being moved or pinned: on what, and where each is (in that one's measure), by their names. */
  let moving = $state<{ on: string; places: Record<string, Point> } | null>(null);
  /** The proportions of the pictures of cards, as they were shown: not kept anywhere. */
  const ratios = new SvelteMap<string, number>();
  /** How far each stack's lines are scrolled, and the piles' by their keys. */
  const scrolls = new Map<string, number>();

  const tree = $derived(project.tree());
  const under = (id: string) => tree.children.get(id) ?? [];
  const laid = $derived.by(() => {
    const source = sourceOf(project, at, frames);
    const m = moving;
    const s = sizing;
    return laySurface({
      ...source,
      placed: (on, id) => (m?.on === on && m.places[id]) || source.placed(on, id),
      sizeOf: (id) => (s?.id === id ? s : source.sizeOf?.(id)),
    });
  });
  /** What is on the surface in the order it is read. */
  const order = $derived(readOrder(laid, under));
  const selected = $derived(new Set(selection));
  const pileKey = (frame: string | null) => `${PILE}${frame ?? ''}`;
  /** The pile each waiting element is in, by its key. */
  const waitsIn = $derived(
    new Map(laid.piles.flatMap((p) => p.holds.map((id) => [id, pileKey(p.frame)] as const))),
  );

  /** The box of each card, stack and pile, by its middle and its size. */
  const boxes = $derived.by(() => {
    const out = new Map<string, CardBox>();
    for (const x of laid.things) out.set(x.id, cardBox(x.id, x.at, x.width, x.height));
    for (const p of laid.piles) {
      const key = pileKey(p.frame);
      out.set(key, cardBox(key, p.at, p.width, p.height));
    }
    return out;
  });
  const thingBoxes = $derived(laid.things.map((x) => boxes.get(x.id)!));

  /** What is drawn: what the view shows and a little round it. */
  const drawn = $derived.by(() => {
    if (!pan.width) return new Set<string>();
    return new Set(cardsInView([...boxes.values()], pan.view, pan.width, pan.height));
  });
  const framesDrawn = $derived.by(() => {
    if (!pan.width) return [];
    const area = shownArea(pan.view, pan.width, pan.height);
    return laid.frames.filter(
      (f) =>
        f.at.x <= area.right &&
        f.at.x + f.width >= area.left &&
        f.at.y <= area.bottom &&
        f.at.y + f.height >= area.top,
    );
  });

  // ---- what is being dragged ----

  /** What is dragged, by how much, where the pointer is, and what letting go would do. */
  let drag = $state<{
    dragged: Dragged[];
    by: Point;
    point: Point;
    result: { drop: Drop; shown: Shown } | null;
  } | null>(null);
  /** What is dragged from elsewhere in the page, where it is over the surface, and what letting go would do. */
  let fromElsewhere = $state<{ drop: Drop; shown: Shown } | null>(null);
  const shown = $derived(drag?.result?.shown ?? fromElsewhere?.shown ?? null);
  const draggedIds = $derived(new Set(drag?.dragged.map((d) => d.id) ?? []));
  /** Each of what is dragged where its copy is drawn: following the pointer. */
  const ghosts = $derived.by(() => {
    if (!drag) return [];
    const at = landing(drag.dragged, drag.by, drag.point);
    return drag.dragged.map((d, i) => ({ ...d, at: at[i] }));
  });

  // ---- associations, from card to card ----

  /** What an end that is not drawn itself is drawn at: the stack it lies in, or the pile it waits in. */
  function drawnAs(id: string): string | null {
    for (let x: string | undefined = id; x && x !== at; x = tree.parent.get(x) ?? undefined) {
      if (boxes.has(x)) return x;
      const pile = waitsIn.get(x);
      if (pile) return pile;
    }
    return null;
  }
  const curves = $derived(linksDrawn(project.links, boxes, drawnAs));
  let band = $state<Bounds | null>(null);
  const links = new SurfaceLinking({
    project: () => project,
    toWorld: (x, y) => pan.toWorld(x, y),
    targets: () => thingBoxes,
    boxOf: (id) => boxes.get(id),
    focus,
    unchoose: () => (selection = []),
  });
  /** The one chosen alone that lies on the surface: it has the handle that draws an association. */
  const handled = $derived(
    !drag && selection.length === 1 && laid.things.some((x) => x.id === selection[0])
      ? selection[0]
      : null,
  );

  // ---- the view ----

  function allBounds(): Bounds {
    const framed = laid.frames.map((f) => cardBox(f.id, f.at, f.width, f.height));
    return boundsOf([...boxes.values(), ...framed]) ?? { left: 0, top: 0, right: 0, bottom: 0 };
  }
  function fit() {
    pan.fit(allBounds());
  }
  /** Brings a frame into view, fitted. */
  export function showFrame(id: string) {
    const f = laid.frames.find((x) => x.id === id);
    if (f)
      pan.fit({ left: f.at.x, top: f.at.y, right: f.at.x + f.width, bottom: f.at.y + f.height });
  }
  /** Shows all there is. */
  export function showAll() {
    fit();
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
      links.reset();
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

  let anchor: string | null = null;
  function select(ids: string[]) {
    selection = ids;
    if (ids.length) links.selected = null;
  }
  function clear() {
    selection = [];
    links.selected = null;
  }

  // ---- dragging ----

  /** Something to be dragged, as it lies now: where it was placed, or nowhere where it is a line. */
  function toDragged(id: string): Dragged {
    const thing = laid.things.find((x) => x.id === id);
    if (thing)
      return { id, at: thing.at, width: thing.width, height: thing.height, stack: thing.stack };
    const holds = under(id);
    const size = sizeOfThing(holds.length > 0, holds.length, project.node(id)?.card);
    return { id, at: null, ...size, stack: holds.length > 0 };
  }

  /** What dragging these would do with the pointer at a point. */
  function resultAt(dragged: Dragged[], by: Point, point: Point) {
    const carried = new Set(dragged.map((d) => d.id));
    return dropAt({
      laid,
      at,
      point,
      dragged,
      by,
      scrollOf: (id) => scrolls.get(id) ?? 0,
      leftOut: (id) => {
        for (let x: string | undefined = id; x && x !== at; x = tree.parent.get(x) ?? undefined)
          if (carried.has(x)) return true;
        return false;
      },
    });
  }

  function letGo(drop: Drop) {
    if (drop.kind === 'gather') {
      if (ongather) ongather(drop.ids);
      else {
        const made = project.gatherOnSurface(at, drop.ids);
        if (made) select([made]);
      }
      return;
    }
    project.moveOnSurface(at, drop.ids, drop.target);
  }

  /**
   * A press on a card, a stack or a line of one: it is chosen, and dragged
   * with what else is chosen, a stack with all it holds. A press that does
   * not move chooses it alone.
   */
  function press(event: PointerEvent, id: string) {
    if (event.button !== 0) return;
    event.stopPropagation();
    focus();
    links.selected = null;
    const after = pressed(event, id, selection, order, anchor);
    anchor = after.anchor;
    select(after.selection);
    if (!after.chosen) return;
    const plain = !event.shiftKey && !event.ctrlKey && !event.metaKey;
    const ids = draggedOf(
      new Set([...selection, id]),
      order,
      (x) => tree.parent.get(x) ?? undefined,
    );
    const list = ids.map(toDragged);
    const k = pan.view.k;
    followPointer(
      event,
      (e, dx, dy) => {
        const by = { x: dx / k, y: dy / k };
        const point = pan.toWorld(e.clientX, e.clientY);
        drag = { dragged: list, by, point, result: resultAt(list, by, point) };
      },
      (didMove) => {
        const was = drag;
        drag = null;
        if (!didMove) {
          if (plain) select([id]);
          return;
        }
        if (was?.result) letGo(was.result.drop);
      },
    );
  }

  /** The pile's head dragged: it is moved, within its frame. */
  function pressPile(event: PointerEvent, frame: string | null) {
    if (event.button !== 0) return;
    event.stopPropagation();
    focus();
    const on = frame ?? at;
    const from = laid.piles.find((p) => p.frame === frame)?.at;
    if (!from) return;
    const k = pan.view.k;
    followPointer(
      event,
      (_e, dx, dy) => {
        moving = { on, places: { [PILE]: pileMoved(laid, frame, from, { x: dx / k, y: dy / k }) } };
      },
      (didMove) => {
        const was = moving;
        moving = null;
        if (!didMove || !was) return;
        project.checkpoint();
        project.placeOnSurface(on, was.places);
        project.checkpoint();
      },
    );
  }

  /** The places and sizes of all frames, with the one moved or sized as it is now: written all at once the first time. */
  function keepFrames(id: string, all: boolean) {
    const { places, sizes } = framesAsLaid(laid);
    if (all) project.setFrames(at, places, sizes);
    else project.setFrames(at, { [id]: places[id] }, sizing?.id === id ? { [id]: sizes[id] } : {});
  }

  /** Whether a frame has never been placed: the first one moved or sized writes them all. */
  const someUnplaced = () => laid.frames.some((f) => !f.placed);

  /**
   * Every frame where it is laid out now, so that none moves by itself while
   * one is moved or sized: those never placed would else follow the one.
   */
  function pinFrames(): Record<string, Point> {
    return framesAsLaid(laid).places;
  }

  /** A frame's head dragged: it is moved, with all that is in it. */
  function pressFrame(event: PointerEvent, id: string) {
    if (event.button !== 0) return;
    event.stopPropagation();
    focus();
    const f = laid.frames.find((x) => x.id === id);
    if (!f) return;
    const from = f.at;
    const all = someUnplaced();
    const pinned = pinFrames();
    const k = pan.view.k;
    followPointer(
      event,
      (_e, dx, dy) => {
        const to = { x: Math.round(from.x + dx / k), y: Math.round(from.y + dy / k) };
        moving = { on: at, places: { ...pinned, [id]: to } };
      },
      (didMove) => {
        if (didMove) keepFrames(id, all);
        moving = null;
      },
    );
  }

  // ---- sizes ----

  /**
   * An edge of a card, a stack or a frame dragged, or its corner: the right
   * edge makes it wider, the lower edge higher, the corner both; a picture
   * keeps its proportions. Kept when let go, as one step of undo.
   */
  function resize(event: PointerEvent, id: string, edge: CardEdge) {
    if (event.button !== 0) return;
    event.preventDefault();
    focus();
    const frame = laid.frames.find((f) => f.id === id);
    const thing = laid.things.find((x) => x.id === id);
    const from = frame ?? thing;
    if (!from) return;
    const all = !!frame && someUnplaced();
    if (frame) moving = { on: at, places: pinFrames() };
    const kind = {
      frame: !!frame,
      ratio: thing && !thing.stack ? ratios.get(id) : undefined,
      named: !!project.node(id)?.title,
    };
    followPointer(
      event,
      (e) => {
        const k = pan.view.k;
        const dx = (e.clientX - event.clientX) / k;
        const dy = (e.clientY - event.clientY) / k;
        sizing = { id, ...sizedBy(from, edge, dx, dy, kind) };
      },
      () => {
        const to = sizing;
        if (to && frame) keepFrames(id, all);
        else if (to && (to.width !== from.width || to.height !== from.height)) {
          project.checkpoint();
          project.setCardSize(id, 'width', to.width);
          project.setCardSize(id, 'height', to.height);
          project.checkpoint();
        }
        sizing = null;
        moving = null;
      },
    );
  }

  /** Two presses on an edge of a card or a stack, or its corner: the usual again. */
  function usual(id: string, edge: CardEdge) {
    project.checkpoint();
    if (edge !== 'bottom') project.setCardSize(id, 'width', null);
    if (edge !== 'right') project.setCardSize(id, 'height', null);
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

  /** The element whose ground a point is on: a folder's frame, or the one in view; none between frames. */
  function groundAt(point: Point): { on: string; frame: string | null } | null {
    if (!frames) return { on: at, frame: null };
    const f = frameAt(laid.frames, point);
    return f ? { on: f.id, frame: f.id } : null;
  }

  function oncontextmenu(event: MouseEvent) {
    event.preventDefault();
    const target = event.target as Element;
    const link = target.closest<HTMLElement | SVGElement>('[data-link]');
    if (link?.dataset.link) {
      openContextMenu(event, links.menu(link.dataset.link));
      return;
    }
    if (target.closest('.controls, .link-field')) return;
    const point = pan.toWorld(event.clientX, event.clientY);
    const ground = groundAt(point);
    const items: MenuItem[] = [];
    if (ground) {
      const p = ground.frame
        ? keptInFrame(inMeasureOf(laid, ground.frame, point))
        : { x: Math.round(point.x), y: Math.round(point.y) };
      items.push(
        {
          label: newLabel ?? t('surface-new-here'),
          icon: Plus,
          action: () => (onnew ? onnew(p, ground.on) : newElementAt(p, ground.on)),
        },
        { kind: 'separator' },
      );
    }
    items.push({ label: t('surface-show-all'), shortcut: keysFor('diagram-whole'), action: fit });
    openContextMenu(event, items);
  }

  /** A new element under one, put at a point of its ground. */
  function newElementAt(point: Point, on: string) {
    project.checkpoint();
    const made = project.addChild(on);
    if (made) project.placeOnSurface(on, { [made]: point });
    project.checkpoint();
    if (made) select([made]);
  }

  // ---- the ground ----

  function ground(event: PointerEvent) {
    if (event.button !== 0 && event.button !== 1) return;
    const target = event.target as Element;
    if (target.closest('.card, .stack, .controls, .link-label, .link-field, g.association, .make'))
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
        select([...new Set([...base, ...touching(band, thingBoxes)])]);
      },
      (moved) => {
        band = null;
        if (!moved) clear();
      },
    );
  }

  // ---- what is dropped from elsewhere ----

  async function filesDropped(paths: string[], point: Point) {
    const ground = groundAt(point);
    if (!onfiles || !ground) return;
    const p = ground.frame ? keptInFrame(inMeasureOf(laid, ground.frame, point)) : point;
    const ids = await onfiles(paths, p, ground.on);
    if (!ids.length) return;
    const places = stacked(p, ids.length);
    project.placeOnSurface(ground.on, Object.fromEntries(ids.map((id, i) => [id, places[i]])));
    select(ids);
  }

  /** What dropping what is dragged from elsewhere would do at a point of the window. */
  function elsewhereAt(event: DropEvent) {
    const ids = dragged?.(event.payload);
    if (!ids?.length) return null;
    const point = pan.toWorld(event.x, event.y);
    return resultAt(ids.map(toDragged), { x: 0, y: 0 }, point);
  }

  function ondrop(event: DropEvent) {
    fromElsewhere = null;
    if (event.payload.kind === 'files') {
      void filesDropped(event.payload.data as string[], pan.toWorld(event.x, event.y));
      return;
    }
    const result = elsewhereAt(event);
    if (!result) return;
    letGo(result.drop);
    if (result.drop.kind === 'move') select(result.drop.ids);
    focus();
  }

  function onover(event: DropEvent | null) {
    fromElsewhere = event ? elsewhereAt(event) : null;
  }

  // ---- keys ----

  /** What is chosen, in the order the surface is read. */
  const chosenInOrder = () => order.filter((id) => selected.has(id));

  function gather() {
    const ids = chosenInOrder();
    if (ids.length < 1) return;
    if (ongather) {
      ongather(ids);
      return;
    }
    const made = project.gatherOnSurface(at, ids);
    if (made) select([made]);
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.target !== viewport) return;
    const took = surfaceKey(event, {
      arrow: (direction) => {
        const last = [...selection].reverse().find((id) => boxes.has(id));
        const from = last ? boxes.get(last) : undefined;
        const r = viewport?.getBoundingClientRect();
        const next = from
          ? nearest(thingBoxes, from, direction)
          : nearestTo(
              pan.toWorld((r?.left ?? 0) + pan.width / 2, (r?.top ?? 0) + pan.height / 2),
              thingBoxes,
            );
        if (!next) return;
        select([next]);
        const b = boxes.get(next);
        if (b) pan.bring(b);
      },
      all: () => select([...laid.things.map((x) => x.id), ...laid.piles.flatMap((p) => p.holds)]),
      remove: () => {
        if (links.remove()) return true;
        if (selection.length) {
          if (ondelete) ondelete(selection.slice());
          else removeElements(project, selection.slice());
        } else return false;
        return true;
      },
      enter: () => {
        if (links.selected && !selection.length) links.write(links.selected);
        else {
          const last = selection[selection.length - 1];
          if (!last) return;
          if (under(last).length || !onopen) onenter(last);
          else onopen(last);
        }
      },
      escape: () => {
        if (!selection.length && !links.selected) return false;
        clear();
        return true;
      },
      gather,
      takeApart: () => {
        const [id] = selection;
        if (!id) return;
        const freed = project.takeApartOnSurface(at, id);
        if (freed.length) select(freed);
        else if (under(id).length) notify(t('surface-has-text'));
      },
      join: () => {
        const ids = chosenInOrder();
        if (!canJoinElements(project, ids)) return;
        if (onjoin) onjoin(ids);
        else joinChosen(project, ids, { select, joinOrder: () => ids });
      },
      shift: (by) => {
        if (selection.length !== 1) return;
        const id = selection[0];
        const parent = tree.parent.get(id);
        if (!parent) return;
        const list = under(parent);
        const to = list.indexOf(id) + by;
        if (to < 0 || to >= list.length) return;
        project.checkpoint();
        project.move([id], parent, by > 0 ? to + 1 : to, { keepFolded: true });
        project.checkpoint();
      },
      fit,
      zoom: (by) => pan.zoomBy(by),
    });
    if (!took) return;
    event.preventDefault();
    // The surface's keys are its own: the window does not do them again.
    event.stopPropagation();
  }

  const nameOf = (id: string) => project.node(id)?.title || '';
  const stackName = (id: string) => nameOf(id) || nameless || t('project-untitled');
  /** Two presses on a card: opened where whoever shows the surface opens cards, else entered. */
  const openCard = (id: string) => (onopen ? onopen(id) : onenter(id));
  /** Two presses on a line: a stack entered, a card opened. */
  const openLine = (id: string) => (under(id).length ? onenter(id) : openCard(id));
  /** Whether a stack takes the wheel: it, or one of its lines, is chosen. */
  const takesWheel = (holds: readonly string[], id: string | null) =>
    (id !== null && selected.has(id)) || holds.some((x) => selected.has(x));
  const empty = $derived(!laid.things.length && !laid.piles.length && !laid.frames.length);
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
  bind:this={viewport}
  class="surface"
  class:panning={pan.panning}
  class:linking={!!links.drawing}
  class:dragging={!!drag}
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
    {#each framesDrawn as frame (frame.id)}
      <SurfaceFrame
        id={frame.id}
        name={frameName?.(frame.id) ?? (nameOf(frame.id) || t('project-untitled'))}
        at={frame.at}
        width={frame.width}
        height={frame.height}
        marked={marked === frame.id}
        shown={shownFrame === frame.id}
        onheadpress={pressFrame}
        onmenu={onframemenu}
        onresize={resize}
      />
    {/each}

    <svg class="lines" aria-hidden="true">
      <AssociationCurves
        associations={curves}
        selected={links.selected}
        pending={links.pending}
        onselect={links.select}
        onwrite={links.write}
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
      selected={links.selected}
      writing={links.writing}
      onselect={links.select}
      onwrite={links.write}
      ondone={links.written}
      oncancel={links.cancel}
    />

    {#each laid.things as thing (thing.id)}
      {#if drawn.has(thing.id)}
        {#if thing.stack}
          <SurfaceStack
            {nameless}
            {project}
            id={thing.id}
            name={stackName(thing.id)}
            count={thing.count}
            holds={thing.holds}
            at={thing.at}
            width={thing.width}
            height={thing.height}
            selected={selected.has(thing.id)}
            wheel={takesWheel(thing.holds, thing.id)}
            chosen={selected}
            left={draggedIds.has(thing.id)}
            dragging={draggedIds}
            dropLine={shown?.kind === 'line' && shown.stack === thing.id ? shown.index : null}
            handle={handled === thing.id}
            onpress={(e) => press(e, thing.id)}
            onlinepress={press}
            onlineopen={openLine}
            onopen={() => onenter(thing.id)}
            onmenu={(e) => menu(e, thing.id)}
            onlinemenu={menu}
            onresize={(e, edge) => resize(e, thing.id, edge)}
            onusual={(edge) => usual(thing.id, edge)}
            onlinkstart={(e) => links.start(e, thing.id)}
            onscroll={(top) => scrolls.set(thing.id, top)}
          />
        {:else}
          <SurfaceCard
            {project}
            id={thing.id}
            at={thing.at}
            width={thing.width}
            height={thing.height}
            selected={selected.has(thing.id)}
            lit={shown?.kind === 'card' && shown.id === thing.id}
            left={draggedIds.has(thing.id)}
            handle={handled === thing.id}
            onpress={press}
            onopen={openCard}
            onmenu={menu}
            onresize={resize}
            onusual={usual}
            onlinkstart={(e, id) => links.start(e, id)}
            onratio={(id, r) => ratios.get(id) !== r && ratios.set(id, r)}
          />
        {/if}
      {/if}
    {/each}

    {#each laid.piles as pile (pileKey(pile.frame))}
      {#if drawn.has(pileKey(pile.frame))}
        <SurfaceStack
          {nameless}
          {project}
          id={null}
          pile
          name={pileName ?? t('surface-not-placed')}
          count={pile.holds.length}
          holds={pile.holds}
          at={pile.at}
          width={pile.width}
          height={pile.height}
          chosen={selected}
          wheel={takesWheel(pile.holds, null)}
          dragging={draggedIds}
          lit={shown?.kind === 'pile' && shown.frame === pile.frame}
          onpress={(e) => pressPile(e, pile.frame)}
          onlinepress={press}
          onlineopen={openLine}
          onlinemenu={menu}
          onspread={() => project.spreadOutOnSurface(at, frames, pile.frame ?? at)}
          onscroll={(top) => scrolls.set(pileKey(pile.frame), top)}
        />
      {/if}
    {/each}

    {#if shown?.kind === 'outline'}
      {#each shown.boxes as box, i (i)}
        <div
          class="outline"
          data-drop-outline
          style:transform="translate({box.at.x}px, {box.at.y}px)"
          style:width="{box.width}px"
          style:height="{box.height}px"
        ></div>
      {/each}
    {/if}

    {#each ghosts as g (g.id)}
      {#if g.stack}
        <SurfaceStack
          {nameless}
          {project}
          id={g.id}
          ghost
          name={stackName(g.id)}
          count={under(g.id).length}
          holds={under(g.id)}
          at={g.at}
          width={g.width}
          height={g.height}
        />
      {:else}
        <SurfaceCard {project} id={g.id} ghost at={g.at} width={g.width} height={g.height} />
      {/if}
    {/each}
  </div>
  {#if selection.length >= 2 && !drag}
    <button type="button" class="make" data-make-stack onclick={gather}>
      <Layers size={14} />
      {t('surface-make-stack')}
    </button>
  {/if}
  {#if empty}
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
  .surface.panning,
  .surface.dragging {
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
  .outline {
    position: absolute;
    left: 0;
    top: 0;
    box-sizing: border-box;
    border: 2px dashed var(--accent);
    border-radius: var(--radius-m);
    pointer-events: none;
    z-index: 7;
  }
  .band {
    fill: var(--selection);
    stroke: var(--accent);
    stroke-width: 1;
  }
  .make {
    position: absolute;
    top: 10px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 5px 12px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    box-shadow: var(--shadow-1);
    color: var(--ink);
    font: inherit;
    cursor: pointer;
    z-index: 10;
  }
  .make:hover {
    background: var(--paper-hover);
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
