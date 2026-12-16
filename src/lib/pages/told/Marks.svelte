<script lang="ts">
  /**
   * The marks on one page (step 20 of the typesetting anew): a small sign in
   * the colour of a warning beside a box that is full (sketch 22) and beside
   * what no longer fits (sketch 9), pressed for its words; what is told whose
   * words are shown, outlined; and what was adjusted by hand that is pointed
   * at in the list (sketch 11), outlined as what is taken is. Nothing of it
   * is printed. Drawn in the page, and only for a page that is in view.
   */
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
  import type { PageMap, PageOf } from '$lib/api/pages';
  import type { Pages } from '../pages.svelte';
  import type { Area } from '../ways';
  import { adjustedArea, troubleArea } from './areas';
  import type { Telling } from './telling.svelte';
  import { keyOf, wordsOf } from './troubles';
  import type { About } from '../told';

  interface Props {
    telling: Telling;
    pages: Pages;
    about: About;
    /** The page, counted from 1. */
    n: number;
    size: PageOf;
    scale: number;
  }

  let { telling, pages, about, n, size, scale }: Props = $props();

  const here = $derived(telling.byPage.get(n) ?? []);
  const pointed = $derived(telling.pointed?.page === n ? telling.pointed.one : null);

  /** The map of the page, had where something is to be shown on it. */
  let map = $state.raw<PageMap | null>(null);
  $effect(() => {
    void pages.pages;
    if (!here.length && !pointed) return;
    const now = pages.mapNow(n);
    if (now) {
      map = now;
      return;
    }
    let gone = false;
    void pages.map(n).then((had) => {
      if (!gone) map = had;
    });
    return () => (gone = true);
  });

  const marks = $derived(
    map && map.number === n
      ? here.flatMap((one) => {
          const area = troubleArea(map!, one);
          return area ? [{ one, area, key: keyOf(one) }] : [];
        })
      : [],
  );
  const shownKey = $derived(telling.shown ? keyOf(telling.shown) : null);
  const outlined = $derived(pointed && map ? adjustedArea(map, size, pointed) : null);

  /** Where the mark stands: in the corner at the foot of a box that is full, and at the right of what no longer fits. */
  function markAt(kind: 'over' | 'broken' | 'past', area: Area) {
    const right = (area.x + area.width) * scale;
    if (kind === 'over') return { left: right - 22, top: (area.y + area.height) * scale - 22 };
    return { left: Math.min(right + 4, size.width * scale - 20), top: area.y * scale };
  }
</script>

{#each marks as { one, area, key } (key)}
  {@const at = markAt(one.kind, area)}
  {#if key === shownKey}
    <div
      class="outline"
      style:left="{area.x * scale - 2}px"
      style:top="{area.y * scale - 2}px"
      style:width="{area.width * scale + 4}px"
      style:height="{area.height * scale + 4}px"
      aria-hidden="true"
    ></div>
  {/if}
  <button
    type="button"
    class="mark"
    class:on={key === shownKey}
    style:left="{at.left}px"
    style:top="{at.top}px"
    aria-label={wordsOf(about, one)}
    aria-expanded={key === shownKey}
    data-told-mark={one.kind === 'broken' ? one.rule : one.kind}
    onclick={(event) => {
      event.stopPropagation();
      telling.press(one);
    }}
  >
    <TriangleAlert size={12} />
  </button>
{/each}
{#if outlined}
  <div
    class="pointed"
    data-told-pointed
    style:left="{outlined.x * scale - 2}px"
    style:top="{outlined.y * scale - 1}px"
    style:width="{outlined.width * scale + 4}px"
    style:height="{outlined.height * scale + 2}px"
    aria-hidden="true"
  ></div>
{/if}

<style>
  .mark {
    position: absolute;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    padding: 0;
    border: 1px solid color-mix(in srgb, var(--warn) 55%, transparent);
    border-radius: var(--radius-s);
    background: color-mix(in srgb, var(--warn) 14%, #fff);
    color: var(--warn);
    cursor: pointer;
  }
  .mark:hover,
  .mark.on {
    background: color-mix(in srgb, var(--warn) 26%, #fff);
  }
  .outline {
    position: absolute;
    border: 1px solid var(--warn);
    border-radius: 3px;
    background: color-mix(in srgb, var(--warn) 10%, transparent);
    pointer-events: none;
  }
  /* As what is taken is outlined (`Marked.svelte`). */
  .pointed {
    position: absolute;
    border: 1.5px solid var(--accent);
    border-radius: 3px;
    background: color-mix(in srgb, var(--accent) 8%, transparent);
    pointer-events: none;
  }
</style>
