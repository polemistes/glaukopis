<script lang="ts">
  /**
   * The paragraphs on one page that were given a line while the pages are
   * kept (sketch 12), laid under in a quiet colour; the one whose line in the
   * panel is pointed at, more strongly. Nothing of it is printed. Drawn in the
   * page, and only for a page that is in view.
   */
  import type { Given, PageMap, Spot } from '$lib/api/pages';
  import type { Pages } from '../pages.svelte';
  import { samePlace } from '../under';
  import { givenArea } from './kept';

  interface Props {
    pages: Pages;
    /** The page, counted from 1. */
    n: number;
    given: readonly Given[];
    /** The first letter of the paragraph pointed at in the panel, of this page; nothing where none is. */
    pointed: Spot | null;
    scale: number;
  }

  let { pages, n, given, pointed, scale }: Props = $props();

  /** The map of the page, had where something is to be shown on it. */
  let map = $state.raw<PageMap | null>(null);
  $effect(() => {
    void pages.pages;
    if (!given.length) return;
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
      ? given.flatMap((one) => {
          const area = givenArea(map!, one);
          return area ? [{ one, area }] : [];
        })
      : [],
  );
</script>

{#each marks as { one, area }, i (i)}
  <div
    class="given"
    class:pointed={!!pointed && samePlace(one.at, pointed)}
    data-kept-given={one.lines}
    style:left="{area.x * scale - 3}px"
    style:top="{area.y * scale - 1}px"
    style:width="{area.width * scale + 6}px"
    style:height="{area.height * scale + 2}px"
    aria-hidden="true"
  ></div>
{/each}

<style>
  /* Under the letters, which the page's picture draws: it is laid over it, and so lets them through. */
  .given {
    position: absolute;
    border-radius: 2px;
    background: color-mix(in srgb, var(--accent) 13%, transparent);
    mix-blend-mode: multiply;
    pointer-events: none;
  }
  .given.pointed {
    background: color-mix(in srgb, var(--accent) 24%, transparent);
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--accent) 45%, transparent);
  }
</style>
