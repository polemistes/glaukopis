<script lang="ts" module>
  import type { Camera } from '$lib/ui/camera';
  import type { Project } from '$lib/project/model/project.svelte';

  /** Where each surface was left looking, while the window is open. */
  const cameras = new WeakMap<Project, Camera>();
</script>

<script lang="ts">
  /**
   * A surface (`docs/plans/the-inbox-and-surfaces.md`, stage 2): a thing of
   * its own, on which copies of documents and of their elements lie as cards,
   * to be laid out, gathered, ordered and put into one another for an
   * overview. It is given open as a document of a project's shape: the top
   * is the surface, and **what is seen is that tree** (`model/cards.ts`,
   * `arranging.ts`). Nothing done here changes any document.
   *
   * - **Onto it** comes what is dragged from the list at the left or out of
   *   a document's views, always as a copy (`taking.ts`).
   * - **On it** a card is collapsed or expanded by the arrow in its head; an
   *   expanded one scrolls, and one with elements under it shows them as
   *   cards inside it (`GroundCard.svelte`, `model/inside.ts`). A drag shows what
   *   it will do before it is let go (`dropping.ts`). What is dragged
   *   follows the pointer as a small copy and stays, faint, where it was.
   *   *Gather* (Ctrl+G) puts what is chosen under a new element, whose name
   *   is written at once. Every change is one step of undo.
   * - **Off it** a thing is saved as a document or copied into one from its
   *   menu (`leaving.ts`), or dragged onto the list at the left
   *   (`dragged.ts`); the copy stays.
   *
   * The ground is panned and zoomed as the diagram is
   * (`ui/pan-zoom.svelte.ts`); only the cards the view shows, and a little
   * round it, are drawn. Shift on the ground draws a band that chooses what
   * it touches; the keys are `keys.ts`'s. Nothing is shown beside the
   * surface: the card is where a thing is read.
   */
  import { onDestroy, onMount, untrack } from 'svelte';
  import { t } from '$lib/i18n';
  import { markUnlisted } from '$lib/projects/elsewhere';
  import { PROJECT } from '$lib/project/model/types';
  import { draggedOf, pressed } from './choosing';
  import {
    bandOf,
    boundsOf,
    cardBox,
    cardsInView,
    letGoAt,
    nearest,
    nearestTo,
    touching,
    type CardBox,
    type CardEdge,
  } from './geometry';
  import { CARD_HEIGHT, CARD_WIDTH, inLines, PER_LINE, type Point } from './model/layout';
  import { shapeOf } from './model/shapes.svelte';
  import { sizedBy } from './sizing';
  import type { Bounds } from '$lib/ui/camera';
  import {
    dropTarget,
    outsideDrop,
    outsideLeave,
    outsideOver,
    type DragPayload,
    type DropEvent,
  } from '$lib/ui/drag.svelte';
  import { takeIfNowhere } from '$lib/ui/focus-kept';
  import { openContextMenu, openMenu } from '$lib/ui/menu.svelte';
  import { followPointer, PanZoom } from '$lib/ui/pan-zoom.svelte';
  import { comesTo } from '$lib/ui/rows';
  import { notifyError } from '$lib/ui/toast.svelte';
  import ZoomControls from '$lib/ui/ZoomControls.svelte';
  import { layCards, readingOrder, sizedCard, type LaidCard } from './model/cards';
  import {
    gather,
    inStep,
    layOnGround,
    putInto,
    removeFromSurface,
    rename,
    setExpanded,
    setSize,
    shiftInside,
  } from './arranging';
  import { surfaceThings } from './dragged';
  import { dropAt, landing, type Dragged, type Drop, type Shown } from './dropping';
  import GroundCard from './GroundCard.svelte';
  import { HEAD } from './model/inside';
  import { cardKey } from './keys';
  import { Heights } from './measured.svelte';
  import { KEYS, thingMenu } from './menu';
  import { cardsSource, type Sizing } from './model/source';
  import { holdTree } from './open.svelte';
  import type { Brought } from '$lib/sides/onto-surface';
  import { copyThings } from './leaving';
  import { broughtBy, carriedOf, makeOn } from './taking';

  interface Props {
    /** The surface, open as a document: its top is the surface. */
    project: Project;
  }

  let { project }: Props = $props();

  // A surface is no document of the list: what leaves it says it came from no document.
  $effect(() => markUnlisted(project));

  let viewport = $state<HTMLDivElement>();
  onMount(() => takeIfNowhere(viewport));
  const pan = new PanZoom({
    viewport: () => viewport,
    camera: () => cameras.get(project),
    oncamera: (kept) => cameras.set(project, kept),
    // An expanded card that is chosen keeps the wheel, to be scrolled by; with Ctrl the wheel zooms the surface everywhere.
    wheel: (event) =>
      event.ctrlKey ||
      event.metaKey ||
      !(event.target as HTMLElement).closest('.ground.wheel [data-card-body]'),
  });
  pan.follow();

  // ---- what lies where ----

  const heights = new Heights();
  onDestroy(() => heights.stop());

  /** A card being sized by its edges: the size it has now. */
  let sizing = $state<Sizing | null>(null);
  const tree = $derived(project.tree());
  const under = (id: string) => tree.children.get(id) ?? [];
  const source = $derived.by(() => {
    // What was measured since is read anew.
    void heights.version;
    return cardsSource(project, heights.of, sizing);
  });
  const laid: LaidCard[] = $derived(layCards(source));
  /** What lies on the ground, by id. */
  const lying = $derived(new Map(laid.map((c) => [c.id, c] as const)));
  /** Everything on the surface in the order it is read. */
  const order = $derived(readingOrder(laid, under));
  let selection = $state<string[]>([]);
  const selected = $derived(new Set(selection));

  /** The card on the ground a thing lies on, or in: itself, or the one over it under the top. */
  function groundOf(id: string): string | null {
    let at: string | null | undefined = id;
    for (let i = 0; at && i < 10_000; i++) {
      const up: string | null | undefined = tree.parent.get(at);
      if (up === PROJECT) return at;
      at = up;
    }
    return null;
  }
  /** The cards on the ground that take the wheel: those chosen, or with something chosen inside. */
  const wheeled = $derived(new Set(selection.map(groundOf)));

  /** The box of each card on the ground, by its middle and its size. */
  const boxes = $derived(laid.map((c) => cardBox(c.id, c.at, c.width, c.height)));
  const boxOf = $derived(new Map(boxes.map((b) => [b.id, b] as const)));
  /** What is drawn: what the view shows and a little round it. */
  const drawn = $derived.by(() => {
    if (!pan.width) return new Set<string>();
    return new Set(cardsInView(boxes, pan.view, pan.width, pan.height));
  });
  /** How far each expanded card is scrolled. */
  const scrolls = new Map<string, number>();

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
  /** Whether something is being dragged, or stands under what is. */
  function isLeft(id: string): boolean {
    if (!draggedIds.size) return false;
    for (let x: string | null | undefined = id; x && x !== PROJECT; x = tree.parent.get(x))
      if (draggedIds.has(x)) return true;
    return false;
  }
  /** How many of what is dragged are drawn following the pointer. */
  const GHOSTS = 12;
  /** Each of what is dragged where its copy is drawn: following the pointer. */
  const ghosts = $derived.by(() => {
    if (!drag) return [];
    const at = landing(drag.dragged, drag.by, drag.point);
    return drag.dragged.slice(0, GHOSTS).map((d, i) => ({ ...d, at: at[i] }));
  });

  // ---- the view ----

  function fit() {
    pan.fit(boundsOf(boxes) ?? { left: 0, top: 0, right: 0, bottom: 0 });
  }
  const anythingInView = () => cardsInView(boxes, pan.view, pan.width, pan.height, 0).length > 0;
  // Shown whole the first time, and where it was left looking at empty
  // ground while something lies on it. Only as it is shown: never while the
  // writer moves about.
  let fitted = false;
  $effect(() => {
    if (fitted || !pan.width || !pan.height) return;
    fitted = true;
    untrack(() => {
      if (!cameras.get(project) || (boxes.length && !anythingInView())) fit();
    });
  });

  // And again where the side was made narrower or lower and nothing is left in view of what was.
  let before = { width: 0, height: 0, any: false };
  $effect(() => {
    const now = { width: pan.width, height: pan.height, any: anythingInView() };
    const isLess = now.width < before.width || now.height < before.height;
    if (isLess && before.any && !now.any && now.width && now.height && boxes.length) untrack(fit);
    before = now;
  });

  function focus() {
    viewport?.focus({ preventScroll: true });
  }

  // ---- what is chosen ----

  $effect(() => {
    // What is no longer on the surface is no longer chosen.
    void tree;
    untrack(() => {
      const kept = selection.filter((id) => id !== PROJECT && project.node(id));
      if (kept.length !== selection.length) selection = kept;
    });
  });

  let anchor: string | null = null;
  let band = $state<Bounds | null>(null);
  function select(ids: string[]) {
    selection = ids;
  }
  /** What is chosen, in the order the surface is read. */
  const chosenInOrder = () => order.filter((id) => selected.has(id));

  // ---- names ----

  /** The thing whose name is being written. */
  let renaming = $state<string | null>(null);
  function renamed(id: string, name: string | null) {
    if (renaming === id) renaming = null;
    if (name !== null) rename(project, id, name);
    project.checkpoint();
    focus();
  }

  // ---- dragging ----

  /** Something to be dragged, as it will lie on the ground: where it lies now, or from the pointer where it lies inside another. */
  function toDragged(id: string): Dragged {
    const card = lying.get(id);
    if (card) return { id, at: card.at, width: card.width, height: card.height };
    const { width, height } = sizedCard(source, id);
    return { id, at: null, width, height };
  }

  /** What dragging these would do with the pointer at a point; with `inLines`, what has no place lies in lines. */
  function resultAt(dragged: readonly Dragged[], by: Point, point: Point, inLines = false) {
    const carried = new Set(dragged.map((d) => d.id));
    return dropAt({
      cards: laid,
      point,
      dragged,
      by,
      inLines,
      scrollOf: (id) => scrolls.get(id) ?? 0,
      leftOut: (id) => {
        for (let x: string | null | undefined = id; x && x !== PROJECT; x = tree.parent.get(x))
          if (carried.has(x)) return true;
        return false;
      },
    });
  }

  /** A new element that holds others is named at once. */
  function made(id: string | null) {
    if (!id) return;
    project.naming.begin(id);
    select([id]);
    renaming = id;
  }

  function letGo(drop: Drop) {
    if (drop.kind === 'ground') layOnGround(project, drop.ids, drop.points);
    else if (drop.kind === 'into') putInto(project, drop.ids, drop.parent, drop.index);
    else made(gather(project, [drop.onto, ...drop.ids]));
  }

  /** How near the upper or lower edge of what scrolls in a card a drag scrolls it, and how far at each frame. */
  const EDGE = 28;
  const STEP = 14;
  /** The expanded card a drag is scrolling, and which way. */
  let scrolling: { id: string; by: number } | null = null;
  let scrollFrame = 0;

  /** Whether the pointer of a drag is near the upper or lower edge of what scrolls in an expanded card. */
  function edgeOf(point: Point): typeof scrolling {
    for (let i = laid.length - 1; i >= 0; i--) {
      const c = laid[i];
      const inside =
        point.x >= c.at.x &&
        point.x <= c.at.x + c.width &&
        point.y >= c.at.y &&
        point.y <= c.at.y + c.height;
      if (!inside || isLeft(c.id)) continue;
      if (!c.inside) return null;
      const top = c.at.y + HEAD;
      if (point.y >= top && point.y < top + EDGE) return { id: c.id, by: -STEP };
      if (point.y > c.at.y + c.height - EDGE) return { id: c.id, by: STEP };
      return null;
    }
    return null;
  }

  /** Scrolls the card a drag is at the edge of, at each frame while it is. */
  function scrollOn() {
    cancelAnimationFrame(scrollFrame);
    if (!scrolling || !drag) return;
    scrollFrame = requestAnimationFrame(() => {
      const now = scrolling;
      if (!now || !drag) return;
      const body = viewport?.querySelector<HTMLElement>(
        `[data-card="${CSS.escape(now.id)}"] [data-card-body]`,
      );
      if (body) {
        body.scrollTop += now.by;
        scrolls.set(now.id, body.scrollTop);
        drag = { ...drag, result: resultAt(drag.dragged, drag.by, drag.point) };
      }
      scrollOn();
    });
  }

  /**
   * A press on a card, on the ground or inside another: it is chosen, and
   * where the press is one it is dragged by, dragged with what else is
   * chosen, each with all it holds. A press that does not move chooses it
   * alone.
   */
  function press(event: PointerEvent, id: string, drags: boolean) {
    if (event.button !== 0) return;
    event.stopPropagation();
    focus();
    const after = pressed(event, id, selection, order, anchor);
    anchor = after.anchor;
    select(after.selection);
    const plain = !event.shiftKey && !event.ctrlKey && !event.metaKey;
    if (!drags) {
      if (plain) select([id]);
      return;
    }
    if (!after.chosen) return;
    const ids = draggedOf(
      new Set([...selection, id]),
      order,
      (x) => tree.parent.get(x) ?? undefined,
    );
    const list = ids.map(toDragged);
    const k = pan.view.k;
    // Off the surface, it is the page's drag: onto a row of the list at the left.
    const first = project.node(ids[0])?.title || t('project-untitled');
    const payload = surfaceThings(project, ids, first);
    let off: { x: number; y: number } | null = null;
    followPointer(
      event,
      (e, dx, dy) => {
        const by = { x: dx / k, y: dy / k };
        const point = pan.toWorld(e.clientX, e.clientY);
        const out = !pan.pointerInside(e.clientX, e.clientY);
        if (out) outsideOver(payload, e.clientX, e.clientY);
        else if (off) outsideLeave();
        off = out ? { x: e.clientX, y: e.clientY } : null;
        drag = { dragged: list, by, point, result: out ? null : resultAt(list, by, point) };
        scrolling = out ? null : edgeOf(point);
        scrollOn();
      },
      (didMove) => {
        const was = drag;
        drag = null;
        scrolling = null;
        cancelAnimationFrame(scrollFrame);
        if (off) {
          outsideDrop(payload, off.x, off.y);
          off = null;
          return;
        }
        if (!didMove) {
          if (plain) select([id]);
          return;
        }
        if (was?.result) letGo(was.result.drop);
      },
    );
  }

  // ---- sizes ----

  /**
   * An edge of a card dragged, or its corner: the right edge makes it wider,
   * the lower edge higher, the corner both; a picture keeps its proportions.
   * Collapsed and expanded each has its own size. Kept when let go, as one
   * step of undo.
   */
  function resize(event: PointerEvent, id: string, edge: CardEdge) {
    if (event.button !== 0) return;
    event.preventDefault();
    focus();
    const from = lying.get(id);
    const node = project.node(id);
    if (!from || !node) return;
    const expanded = from.expanded;
    const given = expanded ? node.expanded : node.card;
    const ratio = from.picture ? shapeOf(project, id)?.ratio : undefined;
    followPointer(
      event,
      (e) => {
        const k = pan.view.k;
        const to = sizedBy(
          from,
          edge,
          (e.clientX - event.clientX) / k,
          (e.clientY - event.clientY) / k,
          { ratio, named: !!node.title },
        );
        // An edge gives only its own measure, but of a picture, which has one size.
        sizing = {
          id,
          expanded,
          width: edge === 'bottom' && !ratio ? given.width : to.width,
          height: edge === 'right' && !ratio ? given.height : to.height,
        };
      },
      () => {
        const to = sizing;
        sizing = null;
        if (to)
          setSize(project, id, expanded, { width: to.width ?? null, height: to.height ?? null });
      },
    );
  }

  /** Two presses on an edge of a card, or its corner: the usual again. A picture has one size, so the whole is the usual again. */
  function usual(id: string, edge: CardEdge) {
    const from = lying.get(id);
    const node = project.node(id);
    if (!from || !node) return;
    const given = from.expanded ? node.expanded : node.card;
    setSize(project, id, from.expanded, {
      width: edge !== 'bottom' || from.picture ? null : given.width,
      height: edge !== 'right' || from.picture ? null : given.height,
    });
  }

  // ---- expanded and collapsed ----

  function toggle(id: string) {
    const node = project.node(id);
    if (node) setExpanded(project, [id], !node.expanded.on);
    // The arrow took the press: the keys are the surface's still.
    focus();
  }
  /** Whether a card has more to show than it shows collapsed. */
  const canExpand = (id: string) => sizedCard(source, id).expandable;

  // ---- the menus ----

  function doGather(ids: string[]) {
    const inOrder = order.filter((id) => ids.includes(id));
    if (inOrder.length) made(gather(project, inOrder));
  }

  const menuOf = (ids: string[]) =>
    thingMenu(project, ids, {
      expandable: canExpand,
      expand: (those, on) => setExpanded(project, those, on),
      rename: (one) => (renaming = one),
      gather: doGather,
      remove: (those) => removeFromSurface(project, those),
    });

  /** The menu of what is chosen, where the one under the pointer is among it. */
  function menu(event: MouseEvent, id: string) {
    focus();
    const ids = selected.has(id) ? chosenInOrder() : [id];
    select(ids);
    openContextMenu(event, menuOf(ids));
  }

  /** The same by the keys, at the card chosen last. */
  function menuByKey() {
    const ids = chosenInOrder();
    const last = selection[selection.length - 1];
    const head = viewport?.querySelector<HTMLElement>(
      `[data-card="${CSS.escape(last ?? '')}"] [data-card-head]`,
    );
    if (ids.length && head) openMenu(head, menuOf(ids));
  }

  function oncontextmenu(event: MouseEvent) {
    event.preventDefault();
    if ((event.target as Element).closest('.controls')) return;
    openContextMenu(event, [{ label: t('surface-show-all'), shortcut: KEYS.fit, action: fit }]);
  }

  // ---- the ground ----

  function ground(event: PointerEvent) {
    if (event.button !== 0 && event.button !== 1) return;
    if ((event.target as Element).closest('.card, .controls')) return;
    focus();
    // With Shift, a band chooses what it touches; else the ground is dragged.
    // A press that does not move chooses nothing.
    if (event.shiftKey && event.button === 0) drawBand(event);
    else pan.pan(event, (moved) => !moved && select([]));
  }

  function drawBand(event: PointerEvent) {
    const start = pan.toWorld(event.clientX, event.clientY);
    const base = selection.slice();
    followPointer(
      event,
      (e) => {
        band = bandOf(start, pan.toWorld(e.clientX, e.clientY));
        select([...new Set([...base, ...touching(band, boxes)])]);
      },
      (moved) => {
        band = null;
        if (!moved) select([]);
      },
    );
  }

  // ---- what is brought from elsewhere ----

  /** What is brought stands for one card, until it is known what it is. */
  const BROUGHT: Dragged[] = [{ id: ':brought', at: null, width: CARD_WIDTH, height: CARD_HEIGHT }];

  /** What the drag over the surface brings, read once for each drag: the pointer moves often, and a folder may hold thousands. */
  let asked: { payload: DragPayload; brought: Brought | null } | null = null;
  function bringing(payload: DragPayload): Brought | null {
    if (asked?.payload !== payload) asked = { payload, brought: broughtBy(payload) };
    return asked.brought;
  }

  /** What dropping what is dragged from elsewhere would do at a point of the window. */
  const elsewhereAt = (event: DropEvent) =>
    resultAt(BROUGHT, { x: 0, y: 0 }, pan.toWorld(event.x, event.y), true);

  /**
   * Makes on the surface a copy of what was brought, where it was let go:
   * on the ground in lines from there, into the card it was dropped in, or
   * gathered with the card it was dropped on. One step of undo; nothing is
   * written where it came from. The surface is held open while what is
   * brought is read: the writer may go to something else meanwhile.
   */
  async function take(brought: Brought, drop: Drop, point: Point) {
    const held = holdTree(project);
    try {
      const carried = await carriedOf(brought);
      if (!carried.some((c) => c.elements.length)) return;
      const done = inStep(project, (): { copies: string[]; over?: string | null } => {
        const into = drop.kind === 'into' && project.node(drop.parent) ? drop : null;
        const copies = makeOn(project, carried, into ? into.parent : PROJECT);
        if (!copies.length) return { copies };
        if (into) {
          if (into.index !== null)
            project.move(copies, into.parent, into.index, { keepFolded: true, pos: null });
          return { copies };
        }
        if (drop.kind === 'gather' && project.node(drop.onto))
          return { copies, over: gather(project, [drop.onto, ...copies]) };
        const at = inLines(
          letGoAt(point),
          copies.map((id) => sizedCard(source, id)),
          PER_LINE,
        );
        project.placeOnSurface(PROJECT, Object.fromEntries(copies.map((id, i) => [id, at[i]])));
        return { copies };
      });
      if (done.over) made(done.over);
      else select(done.copies);
      focus();
    } catch (error) {
      notifyError(t('surface-not-taken'), error);
    } finally {
      held?.release();
    }
  }

  function ondrop(event: DropEvent) {
    const result = elsewhereAt(event);
    fromElsewhere = null;
    const brought = bringing(event.payload);
    asked = null;
    if (!result || !brought) return;
    void take(brought, result.drop, pan.toWorld(event.x, event.y));
  }

  function onover(event: DropEvent | null) {
    fromElsewhere = event ? elsewhereAt(event) : null;
    if (!event) asked = null;
  }

  // ---- keys ----

  function onkeydown(event: KeyboardEvent) {
    if (event.target !== viewport) return;
    const took = cardKey(event, {
      arrow: (direction) => {
        const last = [...selection]
          .reverse()
          .map(groundOf)
          .find((id) => id && boxOf.has(id));
        const from = last ? boxOf.get(last) : undefined;
        const r = viewport?.getBoundingClientRect();
        const next = from
          ? nearest(boxes, from, direction)
          : nearestTo(
              pan.toWorld((r?.left ?? 0) + pan.width / 2, (r?.top ?? 0) + pan.height / 2),
              boxes,
            );
        if (!next) return;
        select([next]);
        const b: CardBox | undefined = boxOf.get(next);
        if (b) pan.bring(b);
      },
      all: () => select(laid.map((c) => c.id)),
      toggle: () => {
        const can = selection.filter(canExpand);
        if (!can.length) return false;
        setExpanded(project, can, !can.every((id) => project.node(id)?.expanded.on));
        return true;
      },
      escape: () => {
        if (!selection.length) return false;
        select([]);
        return true;
      },
      copy: () => {
        // Text that is marked in a card is what is copied then.
        if (!selection.length || getSelection()?.isCollapsed === false) return false;
        copyThings(project, chosenInOrder());
        return true;
      },
      gather: () => doGather(selection),
      rename: () => {
        if (selection.length === 1) renaming = selection[0];
      },
      shift: (by) => {
        if (selection.length === 1) shiftInside(project, selection[0], by);
      },
      menu: menuByKey,
      undo: () => project.undo(),
      redo: () => project.redo(),
      fit,
      zoom: (by) => pan.zoomBy(by),
    });
    if (!took) return;
    event.preventDefault();
    // The surface's keys are its own: the window does not do them again.
    event.stopPropagation();
  }

  const nameOf = (id: string) => project.node(id)?.title || '';
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
  bind:this={viewport}
  class="surface"
  class:panning={pan.panning}
  class:dragging={!!drag}
  role="application"
  aria-label={project.name || t('project-untitled')}
  tabindex="0"
  data-surface-cards
  {@attach comesTo(
    () => viewport,
    () => selection,
  )}
  use:dropTarget={{ accepts: (p) => !!bringing(p), ondrop, onover }}
  onpointerdown={ground}
  {onkeydown}
  {oncontextmenu}
>
  <div class="world" style:transform={pan.transform}>
    {#each laid as card (card.id)}
      {#if drawn.has(card.id)}
        <GroundCard
          {project}
          {card}
          {heights}
          chosen={selected}
          wheel={wheeled.has(card.id)}
          {shown}
          left={isLeft}
          {renaming}
          onpress={press}
          onmenu={menu}
          ontoggle={toggle}
          onname={(id) => (renaming = id)}
          onrenamed={renamed}
          onresize={resize}
          onusual={usual}
          scrolled={scrolls.get(card.id) ?? 0}
          onscroll={(id, top) => scrolls.set(id, top)}
        />
      {/if}
    {/each}

    {#if band}
      <div
        class="band"
        style:transform="translate({band.left}px, {band.top}px)"
        style:width="{band.right - band.left}px"
        style:height="{band.bottom - band.top}px"
      ></div>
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
      <div
        class="ghost"
        data-ghost={g.id}
        style:transform="translate({g.at.x}px, {g.at.y}px)"
        style:width="{g.width}px"
      >
        {nameOf(g.id) || t('project-untitled')}
      </div>
    {/each}
  </div>
  {#if !laid.length}
    <p class="empty" data-surface-empty>{t('surface-drag-here')}</p>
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
  /* While something is dragged no text is marked, whatever the pointer passes over. */
  .surface.dragging :global(.prose) {
    user-select: none;
    -webkit-user-select: none;
  }
  /* A point of a list has its mark before it, for which a card has no margin: the point stands in by so much. */
  .surface
    :global(
      [data-card-text] .prose p:is([data-kind='item'], [data-kind='numbered'], [data-kind='todo'])
    ) {
    margin-left: 1.2em;
  }
  .world {
    position: absolute;
    left: 0;
    top: 0;
    width: 0;
    height: 0;
    transform-origin: 0 0;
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
    position: absolute;
    left: 0;
    top: 0;
    box-sizing: border-box;
    border: 1px solid var(--accent);
    background: var(--selection);
    pointer-events: none;
    z-index: 7;
  }
  /* What is dragged, following the pointer: its name on a card's head. */
  .ghost {
    position: absolute;
    left: 0;
    top: 0;
    height: 30px;
    box-sizing: border-box;
    padding: 0 12px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    box-shadow: var(--shadow-2);
    color: var(--ink);
    font-weight: 600;
    line-height: 28px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    opacity: 0.9;
    pointer-events: none;
    z-index: 8;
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
