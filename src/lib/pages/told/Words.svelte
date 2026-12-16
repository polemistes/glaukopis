<script lang="ts">
  /**
   * The words of what is told beside a place on the pages, with the ways that
   * mend it (step 20 of the typesetting anew, sketches 9 and 22): beside it,
   * at the right where there is room and else at the left. One at a time, that
   * which `Telling.shown` says. Over the pages and not in one, so that a page
   * does not cut it off; it goes with them as they are scrolled.
   */
  import Expand from '@lucide/svelte/icons/expand';
  import MoveDown from '@lucide/svelte/icons/move-down';
  import Plus from '@lucide/svelte/icons/plus';
  import Shrink from '@lucide/svelte/icons/shrink';
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
  import Type from '@lucide/svelte/icons/type';
  import { onMount } from 'svelte';
  import type { PageMap } from '$lib/api/pages';
  import type { Adjustment } from '$lib/project/model/changing/designs';
  import { t } from '$lib/i18n';
  import { testHook } from '$lib/shell/testing';
  import type { Laid } from '../laid';
  import type { Pages } from '../pages.svelte';
  import type { About } from '../told';
  import { troubleArea } from './areas';
  import type { Telling } from './telling.svelte';
  import { keyOf, MEND_WORDS, mendsOf, wordsOf, type Mend } from './troubles';

  interface Props {
    telling: Telling;
    pages: Pages;
    about: About;
    laid: Laid;
    scale: number;
  }

  let { telling, pages, about, laid, scale }: Props = $props();

  const shown = $derived(telling.shown);
  let map = $state.raw<PageMap | null>(null);
  $effect(() => {
    void pages.pages;
    const page = shown?.page;
    if (!page) return;
    let gone = false;
    void pages.map(page).then((had) => {
      if (!gone) map = had;
    });
    return () => (gone = true);
  });

  /** So wide the words are, in pixels; and so far from what they are beside. */
  const WIDE = 280;
  const APART = 26;

  const place = $derived.by(() => {
    if (!shown || !map || map.number !== shown.page) return null;
    const area = troubleArea(map, shown);
    const i = shown.page - 1;
    if (!area || laid.lefts[i] === undefined) return null;
    const right = laid.lefts[i] + (area.x + area.width) * scale + APART;
    const left = laid.lefts[i] + area.x * scale - APART - WIDE;
    const atRight = right + WIDE <= laid.width || left < 0;
    return { left: atRight ? right : left, top: laid.tops[i] + area.y * scale };
  });
  const mends = $derived(
    shown && map ? mendsOf(shown, map, pages.pages[shown.page - 1] ?? { height: 0 }) : [],
  );

  const ICONS: Partial<Record<Mend, typeof Plus>> = {
    'another-box': Plus,
    larger: Expand,
    'smaller-text': Type,
    'heading-too': MoveDown,
    'line-too': MoveDown,
    'all-next': MoveDown,
    'picture-lower': MoveDown,
    'picture-smaller': Shrink,
  };

  function mend(way: Mend) {
    if (shown) void telling.mend(shown, way);
  }

  // The scripts read what is told, and mend it as a press would.
  onMount(() => {
    testHook('__glaukopisTold', {
      told: () => telling.told,
      shown: () => (telling.shown ? keyOf(telling.shown) : null),
      mends: () => mends,
      press: (key: string) => {
        const one = telling.told.find((x) => keyOf(x) === key);
        if (one) telling.press(one);
        return !!one;
      },
      mend: (way: Mend) => mend(way),
      adjusted: (page: number) => telling.on(page).map((one) => one.id),
      adjust: (element: string, adjustment: Adjustment) => telling.adjust(element, adjustment),
    });
    return () => testHook('__glaukopisTold', undefined);
  });
</script>

{#if shown && place}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
  <div
    class="words"
    role="dialog"
    tabindex="-1"
    aria-label={wordsOf(about, shown)}
    data-told-words={shown.kind === 'broken' ? shown.rule : shown.kind}
    style:left="{place.left}px"
    style:top="{place.top}px"
    style:width="{WIDE}px"
    onclick={(event) => event.stopPropagation()}
  >
    <p>
      <span class="sign"><TriangleAlert size={15} /></span>
      <span>{wordsOf(about, shown)}</span>
    </p>
    <div class="ways">
      {#each mends as way (way)}
        {@const Icon = ICONS[way]}
        <button
          type="button"
          class="way"
          class:leave={way === 'leave'}
          data-mend={way}
          onclick={() => mend(way)}
        >
          {#if Icon}<Icon size={14} />{/if}
          {t(MEND_WORDS[way])}
        </button>
      {/each}
    </div>
  </div>
{/if}

<style>
  .words {
    position: absolute;
    z-index: 2;
    padding: 10px 12px 10px;
    border: 1px solid color-mix(in srgb, var(--warn) 45%, var(--line-strong));
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    box-shadow: var(--shadow-2);
    color: var(--ink);
    font-size: var(--text-sm);
    cursor: default;
  }
  p {
    display: flex;
    gap: 8px;
    margin: 0 0 8px;
    line-height: 1.4;
  }
  .sign {
    flex: none;
    margin-top: 1px;
    color: var(--warn);
  }
  .ways {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
  .way {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 8px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .way:hover {
    background: var(--paper-hover);
  }
  .way.leave {
    border-color: transparent;
    background: none;
    color: var(--ink-2);
  }
  .way.leave:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
</style>
