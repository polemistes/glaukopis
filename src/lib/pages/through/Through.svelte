<script lang="ts">
  /**
   * What is shown on the pages of an element or an image dragged onto them, and of the
   * boxes a text runs through (`all-through.svelte.ts`): where what is dragged
   * would go, marked and named; the other boxes of the text of the box that
   * is taken, outlined and numbered in the order it runs, with a line between
   * them where that is chosen; and while that
   * order is said anew, the boxes as they are pressed and a bar to end it.
   * It stands in what is scrolled, over the pages, and takes no pointer:
   * what is dragged is taken by the scroller, and while the order is said a
   * click on a page presses the box there and takes nothing.
   */
  import { onMount } from 'svelte';
  import { t } from '$lib/i18n';
  import type { Project } from '$lib/project/model/project.svelte';
  import { settings } from '$lib/state/settings.svelte';
  import Button from '$lib/ui/Button.svelte';
  import { dropTarget } from '$lib/ui/drag.svelte';
  import type { Adjusting } from '../adjusting.svelte';
  import type { Rect } from '../drawn-boxes';
  import type { Laid } from '../laid';
  import type { Pages } from '../pages.svelte';
  import type { Point, Taking } from '../taking.svelte';
  import { stepOf } from '../ways';
  import { Through } from './all-through.svelte';

  interface Props {
    project: Project;
    projectId: string;
    /** The document. */
    at: string;
    /** What the pages are known by where they are made. */
    key: string;
    pages: Pages;
    taking: Taking;
    adjusting: Adjusting;
    laid: Laid;
    /** So many pixels a point is shown as. */
    scale: number;
    /** The pages that are drawn, by their numbers. */
    drawnPages: readonly number[];
    /** What the pages are scrolled in, which takes what is dragged onto them. */
    scroller: HTMLElement | undefined;
    /** Brings a part of a page into view. */
    onshow: (page: number, area: Rect) => void;
  }

  let {
    project,
    projectId,
    at,
    key,
    pages,
    taking,
    adjusting,
    laid,
    scale,
    drawnPages,
    scroller,
    onshow,
  }: Props = $props();

  // What it is of holds as long as the view lasts, as the view's own does.
  // svelte-ignore state_referenced_locally
  const through = new Through(project, projectId, at, key, pages, taking, adjusting, (page, area) =>
    onshow(page, area),
  );
  through.follow();

  const uid = $props.id();
  const shown = $derived(new Set(drawnPages));

  /** Where a part of a page is in what is scrolled. */
  function placed(page: number, area: Rect) {
    const i = page - 1;
    return (
      `left: ${laid.lefts[i] + area.x * scale}px; top: ${laid.tops[i] + area.y * scale}px;` +
      ` width: ${area.width * scale}px; height: ${area.height * scale}px;`
    );
  }

  /** The lines from the foot of each box to the top of the next, where they are shown, of which an end is on a page that is. */
  const lines = $derived.by(() => {
    if (!settings.value.pagesBetween || !taking.taken) return [];
    const all = through.numbered;
    const at = (page: number, x: number, y: number) =>
      `${laid.lefts[page - 1] + x * scale} ${laid.tops[page - 1] + y * scale}`;
    return all.slice(1).flatMap((next, i) => {
      const last = all[i];
      // The running text goes from page to page by itself.
      if (next.number !== last.number + 1) return [];
      if (!shown.has(last.page) && !shown.has(next.page)) return [];
      const from = at(last.page, last.x + last.width, last.y + last.height);
      return [{ key: last.number + ' ' + last.page, from, to: at(next.page, next.x, next.y) }];
    });
  });

  /** Where the pointer is on a page, in points; nothing beside the pages. */
  function pointOf(event: MouseEvent): Point | null {
    const page = (event.target as Element).closest<HTMLElement>('[data-page]');
    const n = Number(page?.dataset.page);
    if (!page || !n) return null;
    const box = page.getBoundingClientRect();
    return { page: n, x: (event.clientX - box.left) / scale, y: (event.clientY - box.top) / scale };
  }

  // What is dragged onto the pages is taken by what they are scrolled in.
  $effect(() => {
    const el = scroller;
    if (!el) return;
    const zoom = scale;
    const target = dropTarget(el, {
      accepts: (payload) => through.takes(payload),
      onover: (event) => through.dragOver(event, zoom),
      // What was given its box is taken, and the pages have the keys, as after a click on them.
      ondrop: (event) =>
        void through.drop(event, zoom).then(() => el.focus({ preventScroll: true })),
    });
    return () => {
      target.destroy();
      through.over = null;
    };
  });

  onMount(() => {
    const el = scroller;
    if (!el) return;
    // While the order is said, a click on a page presses the box there, and takes nothing.
    const onclick = (event: MouseEvent) => {
      if (!through.ordering || (event.target as Element).closest('[data-order-bar]')) return;
      event.stopPropagation();
      event.preventDefault();
      const point = pointOf(event);
      if (point) through.pressAt(point);
    };
    // Nor is what a click would take outlined meanwhile.
    const onpointermove = (event: PointerEvent) => {
      if (!through.ordering) return;
      event.stopPropagation();
      taking.out();
    };
    const onkeydown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !through.ordering) return;
      event.preventDefault();
      event.stopPropagation();
      through.giveUp();
    };
    el.addEventListener('click', onclick, true);
    el.addEventListener('pointermove', onpointermove, true);
    window.addEventListener('keydown', onkeydown, true);
    return () => {
      el.removeEventListener('click', onclick, true);
      el.removeEventListener('pointermove', onpointermove, true);
      window.removeEventListener('keydown', onkeydown, true);
    };
  });

  /** Whether a box of the text is the one that is taken. */
  const isTaken = (box: { page: number; name: string }) => {
    const way = taking.taken;
    return !!way && stepOf(way) === 'box' && way.page === box.page && way.box?.name === box.name;
  };

  /** Where the bar stands while the order is said: under the box that was taken, or the first. */
  const barAt = $derived.by(() => {
    const ordering = through.ordering;
    if (!ordering) return null;
    const { way, boxes } = ordering;
    const box =
      boxes.find((one) => one.page === way.page && one.name === way.box?.name) ?? boxes[0];
    if (!box) return null;
    const i = box.page - 1;
    return {
      left: laid.lefts[i] + (box.x + box.width / 2) * scale,
      top: laid.tops[i] + (box.y + box.height) * scale + 10,
    };
  });
</script>

{#if through.over && shown.has(through.over.page)}
  {@const over = through.over}
  <div
    class="drop"
    class:new={!over.box}
    class:line={over.line}
    data-drop-box={over.box ?? ''}
    data-drop-line={over.line || undefined}
    style={placed(over.page, over.area)}
  >
    {#if over.name}<span class="name">{over.name}</span>{/if}
  </div>
{/if}

{#if through.ordering}
  {@const numbers = through.shown}
  {#each through.ordering.boxes as box, i (`${box.page} ${box.name}`)}
    {#if shown.has(box.page)}
      <div
        class="of-text"
        class:pressed={numbers[i] !== null}
        data-ordered={numbers[i] ?? '?'}
        style={placed(box.page, box)}
      >
        <span class="number" class:unknown={numbers[i] === null}>{numbers[i] ?? '?'}</span>
      </div>
    {/if}
  {/each}
  {#if barAt}
    <!-- What is pressed in it is no click beside the pages, which would let go of what is taken again. -->
    <div
      class="order-bar"
      role="toolbar"
      tabindex="-1"
      aria-label={t('pages-order-press')}
      data-order-bar
      style:left="{barAt.left}px"
      style:top="{barAt.top}px"
      onclick={(event) => event.stopPropagation()}
      onkeydown={(event) => event.stopPropagation()}
    >
      <span class="press">{t('pages-order-press')}</span>
      <button type="button" class="tool" data-order-pages onclick={() => through.byPages()}>
        {t('pages-order-pages')}
      </button>
      <Button size="sm" variant="primary" data-order-done onclick={() => through.done()}>
        {t('common-done')}
      </Button>
    </div>
  {/if}
{:else if taking.taken}
  {#if lines.length}
    <svg class="between" width={laid.width} height={laid.height} aria-hidden="true">
      <defs>
        <marker
          id="{uid}-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="8"
          markerHeight="8"
          orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" /></marker
        >
      </defs>
      {#each lines as { key, from, to } (key)}
        <path class="line" d="M{from} L{to}" marker-end="url(#{uid}-arrow)" data-between={key} />
      {/each}
    </svg>
  {/if}
  {#each through.numbered as box (`${box.page} ${box.name}`)}
    {#if shown.has(box.page)}
      <div
        class="of-text"
        class:taken={isTaken(box)}
        data-numbered={box.number}
        data-box-name={box.name}
        style={placed(box.page, box)}
      >
        <span class="number">{box.number}</span>
      </div>
    {/if}
  {/each}
{/if}

<style>
  /* The page is white in every colour of the window, and what is marked on it is seen against that. */
  .drop,
  .of-text {
    --mark: #3f7174;
    box-sizing: border-box;
    position: absolute;
    z-index: 1;
    pointer-events: none;
  }
  .drop {
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid var(--mark);
    border-radius: 2px;
    background: color-mix(in srgb, var(--mark) 16%, transparent);
  }
  .drop.new {
    border-style: dashed;
    background: color-mix(in srgb, var(--mark) 8%, transparent);
  }
  /* Between two paragraphs of a text. */
  .drop.line {
    border-width: 2px 0 0;
    margin-top: -1px;
  }
  .drop .name {
    max-width: 90%;
    overflow: hidden;
    color: var(--mark);
    font-size: var(--text-md);
    font-weight: 500;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .of-text {
    border: 1px dashed var(--mark);
  }
  .between {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 1;
    overflow: visible;
    pointer-events: none;
    fill: #3f7174;
  }
  .line {
    fill: none;
    stroke: #3f7174;
    stroke-width: 1.5;
  }
  .of-text.taken,
  .of-text.pressed {
    border-style: solid;
  }
  .number {
    position: absolute;
    top: -11px;
    left: -11px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: var(--mark);
    color: #fff;
    font-size: 12px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .number.unknown {
    border: 1px dashed var(--mark);
    background: #fff;
    color: var(--mark);
  }
  .order-bar {
    position: absolute;
    z-index: 2;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 8px 6px 12px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    box-shadow: var(--shadow-2);
    color: var(--ink);
    font-size: var(--text-sm);
    white-space: nowrap;
    transform: translateX(-50%);
  }
  .press {
    font-weight: 600;
  }
  .tool {
    height: 24px;
    padding: 0 6px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    font: inherit;
    cursor: pointer;
  }
  .tool:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
</style>
