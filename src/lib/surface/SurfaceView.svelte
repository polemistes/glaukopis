<script lang="ts">
  /**
   * The surface of an element (`docs/plans/the-surface-without-frames.md`,
   * part 2; records 0143, 0147 and 0173 before it), the fourth view of a side
   * beside the diagram, the text and the timeline, and the one surface of
   * Snippets, whose folders are never drawn (`folders`): what is kept in the
   * folder chosen is drawn as it is, the rest faint (`faint`). Cards, stacks
   * and the pile of what is not placed (`layout.ts`), each card saying where
   * it is kept (`keptAs`), on a ground panned and
   * zoomed as the diagram is (`ui/pan-zoom.svelte.ts`). Nothing moves by
   * itself; nothing is measured; only what the view shows, and a little round
   * it, is drawn.
   *
   * A drag shows what it will do before it is let go (`dropping.ts`): an
   * outline on ground, a line in a stack, a card lit as the stack it will
   * make, the pile lit; a drop on ground changes nothing of where a thing is
   * kept. What is dragged follows the pointer as a copy of
   * itself and stays, faint, where it was, so that nothing else moves. Every
   * drop is one step of undo (`changing/surface.ts`). A card or a stack is
   * sized at its edges when chosen; the one chosen alone has the handle that
   * draws an association. Shift on the ground draws a band that chooses what
   * it touches; the keys are `keys.ts`'s.
   */
  import Layers from '@lucide/svelte/icons/layers';
  import Plus from '@lucide/svelte/icons/plus';
  import Ungroup from '@lucide/svelte/icons/ungroup';
  import { untrack } from 'svelte';
  import { t } from '$lib/i18n';
  import AssociationCurves from '$lib/project/diagram/AssociationCurves.svelte';
  import AssociationLabels from '$lib/project/diagram/AssociationLabels.svelte';
  import { canJoinElements, elementMenu, joinChosen, removeElements } from '$lib/project/elements';
  import type { Project } from '$lib/project/model/project.svelte';
  import { isAncestor } from '$lib/project/model/tree';
  import { keysFor } from '$lib/shell/keys.svelte';
  import { centred, type Bounds, type Camera } from '$lib/ui/camera';
  import {
    dropTarget,
    outsideDrop,
    outsideLeave,
    outsideOver,
    type DragPayload,
    type DropEvent,
  } from '$lib/ui/drag.svelte';
  import { openContextMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { followPointer, PanZoom } from '$lib/ui/pan-zoom.svelte';
  import { notify } from '$lib/ui/toast.svelte';
  import ZoomControls from '$lib/ui/ZoomControls.svelte';
  import { draggedOf, pressed } from './choosing';
  import { dropAt, laidOutAt, landing, type Drop, type Dragged, type Shown } from './dropping';
  import {
    bandOf,
    boundsOf,
    cardBox,
    cardsInView,
    nearest,
    nearestTo,
    stacked,
    touching,
    type CardBox,
  } from './geometry';
  import { surfaceKey } from './keys';
  import { laySurface, PILE, readOrder, type Laid, type Point } from './layout';
  import { linksDrawn } from './links';
  import { SurfaceLinking } from './linking.svelte';
  import { SurfaceMoving } from './moving.svelte';
  import { sizeIn, sourceOf } from './order';
  import { shapeOf } from './shapes.svelte';
  import SurfaceCard from './SurfaceCard.svelte';
  import SurfaceStack from './SurfaceStack.svelte';

  interface Props {
    project: Project;
    /** The element whose surface it is. */
    at: string;
    /** What stands under it are folders, never drawn (Snippets' top). */
    folders?: boolean;
    /** Whether what has no place waits on it in a pile: it does, unless told otherwise (Snippets' does not). */
    waits?: boolean;
    /** The line in the middle where nothing lies on it. */
    emptyLine?: string;
    /** The line at the foot of a card that says where it is kept; where it is not given, the name of the stack it is a line of. */
    keptAs?: (id: string) => string | null;
    /** Whether a card or a stack is drawn faint. */
    faint?: (id: string) => boolean;
    camera?: Camera | null;
    oncamera?: (camera: Camera) => void;
    /** Enters an element with elements under it: a side shows its surface; Snippets opens a stack alone. */
    onenter: (id: string) => void;
    /** Opens a card to be written; where it is not given, the element is entered. */
    onopen?: (id: string) => void;
    /** A card, a stack or a line of one pressed alone and let go without a drag: whoever shows the surface shows it beside. */
    onshow?: (id: string) => void;
    /** What stays where it was when the surface is made wider or narrower: its middle, or its left edge. */
    keeps?: 'middle' | 'left';
    /** What is chosen, by id: shared with whoever shows the surface. */
    selection?: string[];
    /** The menu of the right button on what is chosen; where it is not given, the element's menu. */
    onmenu?: (event: MouseEvent, ids: string[]) => void;
    /** Delete with something chosen; where it is not given, the elements are deleted as in the diagram. */
    ondelete?: (ids: string[]) => void;
    /** Files dropped at a point: made elements, their ids given back, which lie where they were let go. */
    onfiles?: (paths: string[], at: Point) => Promise<string[]>;
    /** Whether something dragged from elsewhere is made here anew where it is dropped (`ontake`). */
    takes?: (payload: DragPayload) => boolean;
    /** What `takes` takes, dropped at a point: made here, their ids given back, which lie where it was let go, whatever was under the pointer. */
    ontake?: (payload: DragPayload, at: Point, copy: boolean) => Promise<string[]>;
    /** A new element at a point, from the menu of the ground. */
    onnew?: (at: Point) => void;
    /** What the ground's menu calls a new element. */
    newLabel?: string;
    /** What a stack without a name is called. */
    nameless?: string;
    /** What the pile of what is not placed is called. */
    pileName?: string;
    /** Gathers what is chosen, in the order given, and chooses what it made; where it is not given, under a new element without a name. */
    ongather?: (ids: string[]) => void;
    /** Joins what is chosen, in the order given; where it is not given, as elements are joined (`joinChosen`). */
    onjoin?: (ids: string[]) => void;
    /** Elements dragged here from elsewhere in the page, as this tree's own: their ids, or none. */
    dragged?: (payload: DragPayload) => string[] | null;
    /**
     * What of something dragged here from elsewhere in the page is only laid out: these of this
     * tree's own, which lie in lines where it is let go, whatever is under the pointer (all that a
     * folder of Snippets holds and has no place, dragged by the folder's row); none where it is no such drag.
     */
    laidOut?: (payload: DragPayload) => string[] | null;
    /** What is dragged off the surface is to the rest of the page, as a drag of its own: none where it goes nowhere. */
    carried?: (ids: string[]) => DragPayload | null;
  }

  let {
    project,
    at,
    folders = false,
    waits = true,
    emptyLine,
    keptAs,
    faint,
    camera = null,
    oncamera,
    onenter,
    onopen,
    onshow,
    keeps = 'middle',
    selection = $bindable([]),
    onmenu,
    ondelete,
    onfiles,
    takes,
    ontake,
    onnew,
    newLabel,
    nameless,
    pileName,
    ongather,
    onjoin,
    dragged,
    laidOut,
    carried,
  }: Props = $props();

  let viewport = $state<HTMLDivElement>();
  const pan = new PanZoom({
    viewport: () => viewport,
    camera: () => camera,
    oncamera: (kept) => oncamera?.(kept),
    // The words of an association being written keep the wheel, and so does a stack chosen.
    wheel: (event) =>
      !(event.target as HTMLElement).closest('.link-field, .stack.wheel [data-stack-rows]'),
    keeps: untrack(() => keeps),
  });
  pan.follow();

  // ---- what lies where ----

  /** The pile, cards and stacks moved and sized by their heads and edges. */
  const moves: SurfaceMoving = new SurfaceMoving({
    project: () => project,
    at: () => at,
    laid: () => laid,
    scale: () => pan.view.k,
    footed: (id) => !!keptLine(id),
    ratio: (id) => shapeOf(project, id)?.ratio,
    focus,
  });
  /** How far each stack's lines are scrolled, and the pile's under `PILE`. */
  const scrolls = new Map<string, number>();

  const tree = $derived(project.tree());
  const under = (id: string) => tree.children.get(id) ?? [];
  const laid: Laid = $derived.by((): Laid => {
    // Whether a card says at its foot where it is kept, as `keptLine` has it, from what the layout itself knows.
    const footed = (id: string, within: string | null) =>
      !!(keptAs ? keptAs(id) : within && stackName(within));
    const source = sourceOf(project, at, folders, waits, footed);
    const p = moves.pile;
    const s = moves.sizing;
    return laySurface({
      ...source,
      places: p ? { ...source.places, [PILE]: p } : source.places,
      sizeOf: (id) => (s?.id === id ? s : source.sizeOf?.(id)),
    });
  });
  /** What is on the surface in the order it is read. */
  const order = $derived(readOrder(laid, under));
  const selected = $derived(new Set(selection));
  /** What lies on the ground, by id, with the stack it is a line of. */
  const lying = $derived(new Map(laid.things.map((x) => [x.id, x.within] as const)));
  const waiting = $derived(new Set(laid.pile?.holds));
  /** The line at the foot of a card or a stack that says where it is kept. */
  function keptLine(id: string): string | null {
    if (keptAs) return keptAs(id);
    const within = lying.get(id) ?? tree.parent.get(id);
    return within && within !== at ? stackName(within) : null;
  }

  /** The box of each card, stack and the pile, by its middle and its size. */
  const boxes = $derived.by(() => {
    const out = new Map<string, CardBox>();
    for (const x of laid.things) out.set(x.id, cardBox(x.id, x.at, x.width, x.height));
    const p = laid.pile;
    if (p) out.set(PILE, cardBox(PILE, p.at, p.width, p.height));
    return out;
  });
  const thingBoxes = $derived(laid.things.map((x) => boxes.get(x.id)!));

  /** What is drawn: what the view shows and a little round it. */
  const drawn = $derived.by(() => {
    if (!pan.width) return new Set<string>();
    return new Set(cardsInView([...boxes.values()], pan.view, pan.width, pan.height));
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

  /** What an end that is not drawn itself is drawn at: the nearest stack over it that lies on the ground, or the pile it waits in. */
  function drawnAs(id: string): string | null {
    for (let x: string | undefined = id; x && x !== at; x = tree.parent.get(x) ?? undefined) {
      if (boxes.has(x)) return x;
      if (waiting.has(x)) return PILE;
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

  function fit() {
    pan.fit(boundsOf([...boxes.values()]) ?? { left: 0, top: 0, right: 0, bottom: 0 });
  }
  /** Whether something of what lies on the surface is in the view. */
  const anythingInView = () =>
    cardsInView([...boxes.values()], pan.view, pan.width, pan.height).length > 0;
  // Shown whole the first time, where no camera was kept; and where it was
  // left looking at empty ground while something lies on it, so that a
  // surface is never shown onto nothing. Only as it is shown: never while
  // the writer moves about.
  /** What is to be brought into view once the view has a size. */
  let wanted: string[] | null = null;
  let fitted = false;
  $effect(() => {
    if (fitted || !pan.width || !pan.height) return;
    fitted = true;
    untrack(() => {
      if (wanted) showNow(wanted);
      else if (!camera || (boxes.size && !anythingInView())) fit();
    });
  });
  function showNow(ids: string[]) {
    wanted = null;
    const bounds = boundsOf(ids.flatMap((id) => boxes.get(id) ?? []));
    if (bounds) pan.fit(bounds);
  }
  /** Brings what is given into view, all of it: as it was spread out on the surface. */
  export function show(ids: string[]) {
    if (fitted && pan.width) showNow(ids);
    else wanted = ids;
  }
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

  /** Something to be dragged, as it lies now: where it was placed, or from the pointer where it has no place or is dragged by its line. */
  function toDragged(id: string, byLine = false): Dragged {
    const thing = byLine ? undefined : laid.things.find((x) => x.id === id);
    if (thing)
      return { id, at: thing.at, width: thing.width, height: thing.height, stack: thing.stack };
    const holds = under(id);
    return { id, at: null, ...sizeIn(project, id), stack: holds.length > 0 };
  }

  /** What dragging these would do with the pointer at a point; with `inLines`, what has no place lies in lines. */
  function resultAt(dragged: Dragged[], by: Point, point: Point, inLines = false) {
    const carried = new Set(dragged.map((d) => d.id));
    return dropAt({
      laid,
      point,
      dragged,
      by,
      inLines,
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
        const made = project.gatherOnSurface(at, drop.ids, folders);
        if (made) select([made]);
      }
      return;
    }
    project.moveOnSurface(at, drop.ids, drop.target, folders);
  }

  /**
   * A press on a card, a stack or a line of one: it is chosen, and dragged
   * with what else is chosen, a stack with all it holds; by its line, from
   * the pointer. A press that does not move chooses it alone.
   */
  function press(event: PointerEvent, id: string, byLine = false) {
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
    const list = ids.map((x) => toDragged(x, byLine && x === id));
    const k = pan.view.k;
    // Off the surface, it is the page's drag: onto a folder's row, say.
    const payload = carried?.(ids) ?? null;
    let off: { x: number; y: number } | null = null;
    followPointer(
      event,
      (e, dx, dy) => {
        const by = { x: dx / k, y: dy / k };
        const point = pan.toWorld(e.clientX, e.clientY);
        const r = viewport?.getBoundingClientRect();
        const out =
          !!payload &&
          !!r &&
          (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
        if (out) outsideOver(payload, e.clientX, e.clientY);
        else if (off) outsideLeave();
        off = out ? { x: e.clientX, y: e.clientY } : null;
        drag = { dragged: list, by, point, result: out ? null : resultAt(list, by, point) };
      },
      (didMove) => {
        const was = drag;
        drag = null;
        if (off && payload) {
          outsideDrop(payload, off.x, off.y);
          off = null;
          return;
        }
        if (!didMove) {
          if (plain) {
            select([id]);
            onshow?.(id);
          }
          return;
        }
        if (was?.result) letGo(was.result.drop);
      },
    );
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
    // What is a line of a stack is taken out of it here.
    const inStack = ids.filter((x) => tree.parent.get(x) !== at);
    const out: MenuItem[] = inStack.length
      ? [
          {
            label: t('surface-take-out'),
            icon: Ungroup,
            action: () => project.takeOutOfStack(at, inStack),
          },
          { kind: 'separator' },
        ]
      : [];
    openContextMenu(event, [
      ...out,
      ...elementMenu(project, ids, {
        at,
        enter: onenter,
        select,
        joinOrder: (chosen) => order.filter((o) => chosen.includes(o)),
      }),
    ]);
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
    const w = pan.toWorld(event.clientX, event.clientY);
    const p = { x: Math.round(w.x), y: Math.round(w.y) };
    openContextMenu(event, [
      {
        label: newLabel ?? t('surface-new-here'),
        icon: Plus,
        action: () => (onnew ? onnew(p) : newElementAt(p)),
      },
      { kind: 'separator' },
      { label: t('surface-show-all'), shortcut: keysFor('diagram-whole'), action: fit },
    ]);
  }

  /** A new element under the one in view, put at a point. */
  function newElementAt(point: Point) {
    project.checkpoint();
    const made = project.addChild(at);
    if (made) project.placeOnSurface(at, { [made]: point });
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

  /** What was made of what was dropped lies where it was let go, one under another by how high each is, and is chosen. */
  async function madeAt(made: Promise<string[]>, point: Point) {
    const ids = await made;
    if (!ids.length) return;
    const places = stacked(
      point,
      ids.map((id) => sizeIn(project, id).height),
    );
    project.placeOnSurface(at, Object.fromEntries(ids.map((id, i) => [id, places[i]])));
    select(ids);
  }

  /** What is dragged from elsewhere, read once for each drag: the pointer moves often, and it may be thousands. */
  let brought: { payload: DragPayload; out: boolean; list: Dragged[] } | null = null;

  function broughtBy(payload: DragPayload) {
    if (brought?.payload === payload) return brought;
    const out = laidOut?.(payload) ?? null;
    const ids = out ?? dragged?.(payload) ?? [];
    brought = { payload, out: out !== null, list: ids.map((id) => toDragged(id)) };
    return brought;
  }

  /** What dropping what is dragged from elsewhere would do at a point of the window. */
  function elsewhereAt(event: DropEvent) {
    const { out, list } = broughtBy(event.payload);
    if (!list.length) return null;
    const point = pan.toWorld(event.x, event.y);
    // What is only laid out lies in lines whatever is under the pointer; the rest goes as the surface's own does.
    return out ? laidOutAt(list, point) : resultAt(list, { x: 0, y: 0 }, point, true);
  }

  function ondrop(event: DropEvent) {
    fromElsewhere = null;
    const point = pan.toWorld(event.x, event.y);
    if (event.payload.kind === 'files') {
      if (onfiles) void madeAt(onfiles(event.payload.data as string[], point), point);
      return;
    }
    if (ontake && takes?.(event.payload)) {
      void madeAt(ontake(event.payload, point, event.copy), point);
      focus();
      return;
    }
    const result = elsewhereAt(event);
    brought = null;
    if (!result) return;
    letGo(result.drop);
    if (result.drop.kind === 'move') select(result.drop.ids);
    focus();
  }

  function onover(event: DropEvent | null) {
    fromElsewhere = event ? elsewhereAt(event) : null;
    if (!event) brought = null;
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
      all: () => select([...laid.things.map((x) => x.id), ...(laid.pile?.holds ?? [])]),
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
  const empty = $derived(!laid.things.length && !laid.pile);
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
    accepts: (p) =>
      (p.kind === 'files' && !!onfiles) || !!takes?.(p) || broughtBy(p).list.length > 0,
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
            kept={keptLine(thing.id)}
            faint={faint?.(thing.id) ?? false}
            lyingOut={lying}
            selected={selected.has(thing.id)}
            wheel={takesWheel(thing.holds, thing.id)}
            chosen={selected}
            left={draggedIds.has(thing.id)}
            dragging={draggedIds}
            dropLine={shown?.kind === 'line' && shown.stack === thing.id ? shown.index : null}
            handle={handled === thing.id}
            onpress={(e) => press(e, thing.id)}
            onlinepress={(e, id) => press(e, id, true)}
            onlineopen={openLine}
            onopen={() => onenter(thing.id)}
            onmenu={(e) => menu(e, thing.id)}
            onlinemenu={menu}
            onresize={(e, edge) => moves.resize(e, thing.id, edge)}
            onusual={(edge) => moves.usual(thing.id, edge)}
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
            kept={keptLine(thing.id)}
            faint={faint?.(thing.id) ?? false}
            selected={selected.has(thing.id)}
            lit={shown?.kind === 'card' && shown.id === thing.id}
            left={draggedIds.has(thing.id)}
            handle={handled === thing.id}
            onpress={press}
            onopen={openCard}
            onmenu={menu}
            onresize={(e, id, edge) => moves.resize(e, id, edge)}
            onusual={(id, edge) => moves.usual(id, edge)}
            onlinkstart={(e, id) => links.start(e, id)}
          />
        {/if}
      {/if}
    {/each}

    {#if laid.pile && drawn.has(PILE)}
      {@const pile = laid.pile}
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
        lit={shown?.kind === 'pile'}
        onpress={(e) => moves.movePile(e)}
        onlinepress={press}
        onlineopen={openLine}
        onlinemenu={menu}
        onspread={() => project.spreadOutOnSurface(at, null, folders)}
        onscroll={(top) => scrolls.set(PILE, top)}
      />
    {/if}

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
          kept={keptLine(g.id)}
          count={under(g.id).length}
          holds={under(g.id)}
          at={g.at}
          width={g.width}
          height={g.height}
        />
      {:else}
        <SurfaceCard
          {project}
          id={g.id}
          ghost
          kept={keptLine(g.id)}
          at={g.at}
          width={g.width}
          height={g.height}
        />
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
    <p class="empty" data-surface-empty>{emptyLine ?? t('surface-empty')}</p>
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
