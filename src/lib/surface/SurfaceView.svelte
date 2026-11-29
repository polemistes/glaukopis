<script lang="ts">
  /**
   * The surface of an element (record 0143), the fourth view of a side
   * beside the diagram, the text and the timeline: what stands directly
   * under the element in view, each a card or a column (`layout.ts`), on a
   * ground panned and zoomed as the diagram is (`ui/pan-zoom.svelte.ts`).
   * Only what the view shows, and a little round it, is drawn; the cards
   * are measured together once drawn. Moving on it changes the tree itself
   * (`changing/surface.ts`): within a column the order, to another column
   * under that element, onto the ground directly under the element in view,
   * into the row of what has not been placed its order there. A double
   * click, or Enter, enters an element; Ctrl+G gathers what is chosen under
   * a new element, Ctrl+Shift+G takes one apart, Alt with the arrows moves
   * it among those beside it.
   */
  import { untrack } from 'svelte';
  import { SvelteMap, SvelteSet } from 'svelte/reactivity';
  import { t } from '$lib/i18n';
  import { Measuring } from '$lib/project/diagram/measuring';
  import type { Project } from '$lib/project/model/project.svelte';
  import { isAncestor } from '$lib/project/model/tree';
  import type { SurfaceTarget } from '$lib/project/model/changing/surface';
  import { keyOf } from '$lib/shell/keys.svelte';
  import type { Bounds, Camera } from '$lib/ui/camera';
  import { openContextMenu } from '$lib/ui/menu.svelte';
  import { followPointer, PanZoom } from '$lib/ui/pan-zoom.svelte';
  import { elementMenu } from '$lib/project/elements';
  import { notify } from '$lib/ui/toast.svelte';
  import ZoomControls from '$lib/ui/ZoomControls.svelte';
  import AssociationCurves from '$lib/project/diagram/AssociationCurves.svelte';
  import { linksDrawn } from '$lib/notebook/surface/links';
  import ElementCard from './ElementCard.svelte';
  import {
    APART,
    columnAt,
    gapAt,
    HEAD,
    laySurface,
    rowIndexAt,
    type LaidColumn,
    type Point,
  } from './layout';

  interface Props {
    project: Project;
    /** The element whose surface it is. */
    at: string;
    camera?: Camera | null;
    oncamera?: (camera: Camera) => void;
    /** Enters an element: its surface is shown. */
    onenter: (id: string) => void;
  }

  let { project, at, camera = null, oncamera, onenter }: Props = $props();

  let viewport = $state<HTMLDivElement>();
  const pan = new PanZoom({
    viewport: () => viewport,
    camera: () => camera,
    oncamera: (kept) => oncamera?.(kept),
  });
  pan.follow();

  // ---- what lies where ----

  /** The heights of the cards as last measured, kept while a card is not drawn. */
  const heights = new SvelteMap<string, number>();
  const measuring = new Measuring((measured) => {
    for (const [id, size] of measured) if (size && size.h > 0) heights.set(id, size.h);
  });
  $effect(() => () => measuring.stop());

  const tree = $derived(project.tree());
  const under = (id: string) => tree.children.get(id) ?? [];
  const placed = $derived(project.node(at)?.surface ?? {});
  const laid = $derived(
    laySurface({
      top: under(at),
      under,
      placed: (id) => placed[id] ?? null,
      heightOf: (id) => heights.get(id),
    }),
  );

  /** What of the surface is in view, and a little round it. */
  const area = $derived.by<Bounds>(() => {
    const { x, y, k } = pan.view;
    const w = pan.width || 1200;
    const h = pan.height || 800;
    const around = 240;
    return {
      left: (-x - around) / k,
      top: (-y - around) / k,
      right: (w - x + around) / k,
      bottom: (h - y + around) / k,
    };
  });
  const inView = (x: number, y: number, w: number, h: number) =>
    x + w >= area.left && x <= area.right && y + h >= area.top && y <= area.bottom;
  const columnsShown = $derived(
    laid.columns.filter((c) => inView(c.at.x, c.at.y, c.width, c.height)),
  );
  const cardsShown = $derived(
    laid.cards.filter((c) => inView(c.at.x, c.at.y, c.width, heights.get(c.id) ?? 96)),
  );

  // ---- associations, from card to card ----

  /** The box of each card and column, by its middle and its size. */
  const boxes = $derived.by(() => {
    const out = new Map<string, { id: string; x: number; y: number; w: number; h: number }>();
    for (const c of laid.columns)
      out.set(c.id, {
        id: c.id,
        x: c.at.x + c.width / 2,
        y: c.at.y + c.height / 2,
        w: c.width,
        h: c.height,
      });
    for (const c of laid.cards) {
      const h = heights.get(c.id) ?? 96;
      out.set(c.id, { id: c.id, x: c.at.x + c.width / 2, y: c.at.y + h / 2, w: c.width, h });
    }
    return out;
  });
  /** What an end that is not drawn itself is drawn at: what it lies in that is, under the element in view. */
  function drawnAs(id: string): string | null {
    let up = tree.parent.get(id) ?? null;
    while (up && up !== at && !boxes.has(up)) up = tree.parent.get(up) ?? null;
    return up && up !== at ? up : null;
  }
  const curves = $derived(linksDrawn(project.links, boxes, drawnAs));
  let selectedLink = $state<string | null>(null);

  /** All there is, for showing it whole. */
  const bounds = $derived.by<Bounds | null>(() => {
    if (!laid.tops.length) return null;
    let b: Bounds = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
    for (const t of laid.tops)
      b = {
        left: Math.min(b.left, t.at.x),
        top: Math.min(b.top, t.at.y),
        right: Math.max(b.right, t.at.x + t.width),
        bottom: Math.max(b.bottom, t.at.y + t.height),
      };
    return b;
  });
  function fit() {
    if (bounds) pan.fit(bounds);
  }
  // Shown whole the first time, where no camera was kept.
  let fitted = false;
  $effect(() => {
    if (fitted || camera || !pan.width || !bounds) return;
    fitted = true;
    untrack(fit);
  });

  // ---- what is chosen ----

  const selection = new SvelteSet<string>();
  $effect(() => {
    // What is no longer on the surface is no longer chosen.
    void tree;
    untrack(() => {
      for (const id of selection)
        if (!project.node(id) || !isAncestor(tree, at, id)) selection.delete(id);
    });
  });

  function choose(id: string, adding: boolean) {
    if (adding) {
      if (selection.has(id)) selection.delete(id);
      else selection.add(id);
      return;
    }
    if (selection.size === 1 && selection.has(id)) return;
    selection.clear();
    selection.add(id);
  }

  // ---- moving ----

  /** What is being dragged, and where it would go. */
  let dragging = $state<{
    ids: string[];
    moved: Set<string>;
    by: Point;
    target: SurfaceTarget | null;
    line: { x: number; y: number; w: number } | null;
  } | null>(null);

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

  /** The row of what has not been placed: its top, and how high it is; none where it is empty. */
  const row = $derived.by(() => {
    const r = laid.tops.filter((t) => !t.placed);
    if (!r.length) return null;
    return { top: r[0].at.y, bottom: Math.max(...r.map((t) => t.at.y + Math.min(t.height, 160))) };
  });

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
    if (row && point.y >= row.top - APART && point.y <= row.bottom + APART) {
      // Counted among the row without what is being moved.
      const index = rowIndexAt(
        laid.tops.filter((t) => !ids.includes(t.id)),
        point.x,
      );
      const before = laid.tops.filter((t) => !t.placed && !ids.includes(t.id))[index];
      const x = before
        ? before.at.x - APART / 2
        : (laid.tops.filter((t) => !t.placed).at(-1)?.at.x ?? 0) + 240;
      return {
        target: { kind: 'row', index },
        line: { x, y: row.top, w: -(row.bottom - row.top) },
      };
    }
    const first = placeOf(ids[0]) ?? point;
    return {
      target: { kind: 'ground', point: { x: first.x + by.x, y: first.y + by.y } },
      line: null,
    };
  }

  function press(event: PointerEvent, id: string) {
    if (event.button !== 0) return;
    event.stopPropagation();
    viewport?.focus();
    const adding = event.shiftKey || event.ctrlKey || event.metaKey;
    choose(id, adding);
    if (adding) return;
    const ids = [...selection].filter((s) => s === id || !carried([id]).has(s));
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
        if (!didMove || !was?.target) return;
        project.moveOnSurface(at, was.ids, was.target);
      },
    );
  }

  /** The menu of an element, as in the diagram and the text: of what is chosen, where it is among it. */
  function menu(event: MouseEvent, id: string) {
    if (!selection.has(id)) choose(id, false);
    const ids = [...selection];
    openContextMenu(
      event,
      elementMenu(project, ids, {
        at,
        enter: onenter,
        select: (chosen) => {
          selection.clear();
          for (const c of chosen) selection.add(c);
        },
      }),
    );
  }

  function shiftOf(id: string): Point | null {
    return dragging?.moved.has(id) ? dragging.by : null;
  }

  function ground(event: PointerEvent) {
    if (event.button !== 0) return;
    viewport?.focus();
    pan.pan(event, (moved) => {
      if (!moved) selection.clear();
    });
  }

  // ---- keys ----

  /** Moves what is chosen one place earlier or later among what stands beside it. */
  function shiftChosen(by: -1 | 1) {
    const ids = [...selection];
    if (ids.length !== 1) return;
    const id = ids[0];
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

  function onkeydown(event: KeyboardEvent) {
    const key = keyOf(event);
    const ctrl = event.ctrlKey || event.metaKey;
    if (ctrl && key === 'g' && !event.shiftKey) {
      event.preventDefault();
      const made = project.gatherOnSurface(at, [...selection]);
      if (made) {
        selection.clear();
        selection.add(made);
      }
    } else if (ctrl && key === 'g' && event.shiftKey) {
      event.preventDefault();
      const [id] = [...selection];
      if (!id) return;
      const freed = project.takeApartOnSurface(at, id);
      if (freed.length) {
        selection.clear();
        for (const f of freed) selection.add(f);
      } else if (under(id).length) notify(t('surface-has-text'));
    } else if (event.altKey && (event.key === 'ArrowUp' || event.key === 'ArrowLeft')) {
      event.preventDefault();
      shiftChosen(-1);
    } else if (event.altKey && (event.key === 'ArrowDown' || event.key === 'ArrowRight')) {
      event.preventDefault();
      shiftChosen(1);
    } else if (event.key === 'Enter' && selection.size === 1) {
      event.preventDefault();
      onenter([...selection][0]);
    } else if (event.key === 'Escape') {
      selection.clear();
    } else if (ctrl && key === '0') {
      event.preventDefault();
      fit();
    }
  }

  const nameOf = (id: string) => project.node(id)?.title || t('project-untitled');
  const columnWords = (c: LaidColumn) => t('surface-column-count', { count: c.count });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
  bind:this={viewport}
  class="surface"
  class:panning={pan.panning}
  role="application"
  aria-label={t('surface-of', { name: nameOf(at) })}
  tabindex="0"
  data-element-surface={at}
  onpointerdown={ground}
  {onkeydown}
>
  <div class="world" style:transform={pan.transform}>
    <svg class="lines" aria-hidden="true">
      <AssociationCurves
        associations={curves}
        selected={selectedLink}
        onselect={(id) => (selectedLink = id)}
        onwrite={() => {}}
      />
    </svg>
    {#each columnsShown as column (column.id)}
      {@const by = shiftOf(column.id)}
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div
        class="column"
        class:selected={selection.has(column.id)}
        class:moving={!!by}
        class:folded={column.folded}
        data-column={column.id}
        data-depth={column.depth}
        style:width="{column.width}px"
        style:height="{column.height}px"
        style:transform="translate({column.at.x + (by?.x ?? 0)}px, {column.at.y + (by?.y ?? 0)}px)"
      >
        <div
          class="head"
          style:height="{HEAD}px"
          onpointerdown={(e) => press(e, column.id)}
          ondblclick={() => onenter(column.id)}
          oncontextmenu={(e) => menu(e, column.id)}
        >
          <span class="name" class:untitled={!project.node(column.id)?.title}
            >{nameOf(column.id)}</span
          >
          <span class="count">{columnWords(column)}</span>
        </div>
      </div>
    {/each}
    {#each cardsShown as card (card.id)}
      <ElementCard
        {project}
        id={card.id}
        at={card.at}
        width={card.width}
        selected={selection.has(card.id)}
        shift={shiftOf(card.id)}
        inColumn={!!card.in}
        {measuring}
        onpointerdown={press}
        ondblclick={onenter}
        oncontextmenu={menu}
      />
    {/each}
    {#if dragging?.line}
      {@const l = dragging.line}
      {#if l.w > 0}
        <div
          class="drop-line"
          style:width="{l.w}px"
          style:transform="translate({l.x}px, {l.y}px)"
        ></div>
      {:else}
        <div
          class="drop-line down"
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
  .column {
    position: absolute;
    left: 0;
    top: 0;
    border: 1px solid var(--line);
    border-radius: var(--radius-l, 10px);
    background: color-mix(in srgb, var(--paper) 70%, var(--canvas));
    box-shadow: var(--shadow-1);
  }
  .column[data-depth]:not([data-depth='0']) {
    box-shadow: none;
    background: color-mix(in srgb, var(--paper) 55%, var(--canvas));
  }
  .column.selected {
    border-color: var(--accent);
    box-shadow: 0 0 0 2px var(--accent-soft);
  }
  .column.moving {
    opacity: 0.85;
    z-index: 1;
  }
  .head {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 10px;
    cursor: default;
    user-select: none;
  }
  .head .name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .head .name.untitled {
    color: var(--ink-4);
    font-weight: 400;
  }
  .head .count {
    color: var(--ink-3);
    font-size: var(--text-xs);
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
