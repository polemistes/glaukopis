<script lang="ts">
  /**
   * The small bar at what is taken of a page (the plan of the new
   * typesetting, step 9): over, the path to it from outside in, whose steps
   * lead out again; under that the few things most asked of it, as they are.
   * It stands where `bar-place.ts` says, in what is scrolled, and goes with it.
   */
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import { t } from '$lib/i18n';
  import { barPlace, type Frame } from './bar-place';
  import type { Laid } from './laid';
  import type { Taking } from './taking.svelte';
  import { factsOf, nameOf, type About } from './told';
  import { pathOf, stepOf, thereOn, type Area, type Way } from './ways';

  interface Props {
    taking: Taking;
    about: About;
    laid: Laid;
    scale: number;
    /** What is seen of what is scrolled, in pixels. */
    view: Frame;
  }

  let { taking, about, laid, scale, view }: Props = $props();

  const taken = $derived(taking.taken!);
  const page = $derived(about.pages[taken.page - 1]);
  const map = $derived(taking.maps.get(taken.page));
  const on = (way: Way) => (map && page ? thereOn(way, map, page)[0] : undefined);
  const there = $derived(on(taken));
  const path = $derived(pathOf(taken, page?.on));
  const facts = $derived(factsOf(taken, about, there, taking.look));

  let size = $state({ width: 0, height: 0 });

  /** What a part of a page takes in what is scrolled; of what is turned, what it is seen to take. */
  function frameOf(area: Area): Frame {
    let points = [
      [area.x, area.y],
      [area.x + area.width, area.y],
      [area.x, area.y + area.height],
      [area.x + area.width, area.y + area.height],
    ];
    for (const { x, y, by } of [...(area.turns ?? [])].reverse()) {
      const a = (by * Math.PI) / 180;
      points = points.map(([px, py]) => [
        x + (px - x) * Math.cos(a) - (py - y) * Math.sin(a),
        y + (px - x) * Math.sin(a) + (py - y) * Math.cos(a),
      ]);
    }
    const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
    const [x, y] = [Math.min(...xs), Math.min(...ys)];
    const i = taken.page - 1;
    return {
      left: laid.lefts[i] + x * scale,
      top: laid.tops[i] + y * scale,
      width: (Math.max(...xs) - x) * scale,
      height: (Math.max(...ys) - y) * scale,
    };
  }
  const place = $derived.by(() => {
    if (!there) return null;
    const { point } = taking;
    const clicked = point && {
      x: laid.lefts[point.page - 1] + point.x * scale,
      y: laid.tops[point.page - 1] + point.y * scale,
    };
    return barPlace(frameOf(there.area), size, view, clicked);
  });
</script>

{#if place}
  <!-- Shown once it has a size, by which it is placed. -->
  <div
    class="bar"
    class:unseen={!size.width}
    role="toolbar"
    aria-label={t('pages-taken')}
    data-taken-bar={stepOf(taken)}
    style:left="{place.left}px"
    style:top="{place.top}px"
    style:max-width="{Math.max(160, view.width - 16)}px"
    bind:offsetWidth={size.width}
    bind:offsetHeight={size.height}
  >
    <div class="path">
      {#each path as way, i (i)}
        {#if i}<ChevronRight size={11} aria-hidden="true" />{/if}
        {#if i === path.length - 1}
          <span class="step here" data-step={stepOf(way)}>{nameOf(way, about, there)}</span>
        {:else}
          <button
            type="button"
            class="step"
            data-step={stepOf(way)}
            onclick={() => taking.take(way)}
          >
            {nameOf(way, about, on(way))}
          </button>
        {/if}
      {/each}
    </div>
    {#if facts.length}
      <dl>
        {#each facts as fact (fact.id)}
          <div data-fact={fact.id}>
            <dt>{fact.name}</dt>
            <dd>{fact.value}</dd>
          </div>
        {/each}
      </dl>
    {/if}
    {#if place.side}
      <span class="point {place.side}" style:left="{place.point}px" aria-hidden="true"></span>
    {/if}
  </div>
{/if}

<style>
  .bar {
    position: absolute;
    z-index: 2;
    width: max-content;
    padding: 7px 12px 8px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    box-shadow: var(--shadow-2);
    color: var(--ink);
    font-size: var(--text-sm);
    cursor: default;
  }
  .unseen {
    visibility: hidden;
  }
  .path {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1px 3px;
    color: var(--ink-4);
    font-size: var(--text-xs);
  }
  .path :global(svg) {
    flex: none;
  }
  .step {
    max-width: 22ch;
    margin: 0;
    padding: 1px 3px;
    overflow: hidden;
    border: 0;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink-3);
    font: inherit;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .step:first-child {
    margin-left: -3px;
  }
  button.step:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .here {
    color: var(--accent-strong);
    font-weight: 600;
  }
  dl {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 16px;
    margin: 3px 0 0;
  }
  dl > div {
    display: flex;
    gap: 6px;
    min-width: 0;
  }
  dt {
    color: var(--ink-3);
  }
  dd {
    margin: 0;
    overflow: hidden;
    font-weight: 500;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .point {
    position: absolute;
    width: 10px;
    height: 10px;
    margin-left: -5px;
    border: solid var(--line-strong);
    border-width: 0 1px 1px 0;
    background: var(--paper-raised);
    transform: rotate(45deg);
  }
  .point.foot {
    bottom: -6px;
  }
  .point.top {
    top: -6px;
    transform: rotate(225deg);
  }
</style>
