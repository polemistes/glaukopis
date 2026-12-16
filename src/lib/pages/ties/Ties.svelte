<script lang="ts">
  /**
   * The ties that are shown on the pages (step 21 of the typesetting anew,
   * sketches 26 and 26a; which they are is `Tying.shown`): their two words
   * outlined and joined by a line with the tie's mark on it, which, pressed,
   * takes the tie; where one word is on no page in view, the line goes to the
   * edge of the view it is beyond (`drawing.ts`). While a word waits to be
   * tied, a press on a page is a press of a word there, and takes nothing,
   * and a dashed line goes from the word to the pointer; Escape gives it up.
   * A tie that is taken has its bar (`TieBar.svelte`).
   *
   * It stands in what is scrolled, over the pages; nothing but the marks and
   * the bar takes the pointer.
   */
  import Link from '@lucide/svelte/icons/link';
  import Link2Off from '@lucide/svelte/icons/link-2-off';
  import { onMount } from 'svelte';
  import type { Adjusted } from '$lib/project/model/changing/designs';
  import { testHook } from '$lib/shell/testing';
  import { t } from '$lib/i18n';
  import type { Frame } from '../bar-place';
  import type { Laid } from '../laid';
  import type { Pages } from '../pages.svelte';
  import type { Point } from '../taking.svelte';
  import { adjustedArea } from '../told/areas';
  import { lineOf, type Rect } from './drawing';
  import { isAt, unheldOf } from './ties';
  import TieBar from './TieBar.svelte';
  import type { Tying } from './tying.svelte';

  interface Props {
    tying: Tying;
    pages: Pages;
    laid: Laid;
    /** So many pixels a point is shown as. */
    scale: number;
    /** The pages that are drawn, by their numbers. */
    drawnPages: readonly number[];
    /** What the pages are scrolled in. */
    scroller: HTMLElement | undefined;
    /** What is seen of what is scrolled, in pixels. */
    view: Frame;
    /** Gives the pages the keys. */
    onkeys: () => void;
  }

  let { tying, pages, laid, scale, drawnPages, scroller, view, onkeys }: Props = $props();

  /** A word on a page, in points of that page. */
  interface At {
    page: number;
    x: number;
    y: number;
    width: number;
    height: number;
  }

  /** Where the words of each tie that is shown stand, as far as they are found. */
  let placed = $state.raw<{ id: string; at: (At | null)[] }[]>([]);

  /** Where a half of a tie stands: on a page that is drawn by its map, else where the pages find its first letter. */
  async function placeOf(half: Adjusted, drawn: readonly number[]): Promise<At | null> {
    for (const n of drawn) {
      const [map, size] = [pages.mapNow(n), pages.pages[n - 1]];
      const area = map && size ? adjustedArea(map, size, half) : null;
      if (area) return { page: n, ...area };
    }
    if (!half.from) return null;
    const found = await pages.find({ element: half.element, ...half.from }, 1);
    return found && { ...found };
  }

  $effect(() => {
    const [shown, drawn] = [tying.shown, drawnPages];
    void pages.pages;
    let gone = false;
    void (async () => {
      if (shown.length) await pages.maps(drawn);
      const out = [];
      for (const one of shown)
        out.push({
          id: one.id,
          at: await Promise.all(one.halves.map((half) => placeOf(half, drawn))),
        });
      if (!gone) placed = out;
    })();
    return () => (gone = true);
  });

  /** Where a word on a page is in what is scrolled. */
  const rectOf = (at: At): Rect => ({
    x: laid.lefts[at.page - 1] + at.x * scale,
    y: laid.tops[at.page - 1] + at.y * scale,
    width: at.width * scale,
    height: at.height * scale,
  });

  const seen = $derived<Rect>({
    x: view.left,
    y: view.top,
    width: view.width,
    height: view.height,
  });
  const drawnTies = $derived(
    placed.flatMap(({ id, at: [a, b] }) => {
      if (!a || !b || laid.tops[a.page - 1] === undefined || laid.tops[b.page - 1] === undefined)
        return [];
      const [ra, rb] = [rectOf(a), rectOf(b)];
      const line = lineOf(ra, rb, seen);
      const tie = tying.shown.find((one) => one.id === id);
      const unheld = tie ? unheldOf(tie, pages.untied) : null;
      return [{ id, words: [ra, rb], line, taken: tying.taken === id, unheld }];
    }),
  );
  const taken = $derived(drawnTies.find((one) => one.taken) ?? null);

  // ---- a word that waits to be tied ----

  /** Where the pointer is in what is scrolled, while a word waits. */
  let pointer = $state.raw<{ x: number; y: number } | null>(null);
  /** Where the word that waits stands. */
  let waits = $state.raw<At | null>(null);
  $effect(() => {
    const word = tying.waiting;
    void pages.pages;
    if (!word) {
      waits = null;
      pointer = null;
      return;
    }
    let gone = false;
    const half = {
      id: '',
      element: word.element,
      on: 'tie',
      from: word.from,
      to: word.to,
      said: {},
    } as const;
    void placeOf(half, drawnPages).then((at) => {
      if (!gone) waits = at;
    });
    return () => (gone = true);
  });
  const waitLine = $derived.by(() => {
    if (!waits || !pointer) return null;
    const from = rectOf(waits);
    return lineOf(from, { x: pointer.x, y: pointer.y, width: 0, height: 0 }, seen);
  });

  /** Where the pointer is on a page, in points; nothing beside the pages. */
  function pointOf(event: MouseEvent): Point | null {
    const page = (event.target as Element).closest<HTMLElement>('[data-page]');
    const n = Number(page?.dataset.page);
    if (!page || !n) return null;
    const box = page.getBoundingClientRect();
    return { page: n, x: (event.clientX - box.left) / scale, y: (event.clientY - box.top) / scale };
  }

  onMount(() => {
    const el = scroller;
    if (!el) return;
    // While a word waits, a press on a page is a press of a word there, and takes nothing.
    const onclick = (event: MouseEvent) => {
      const target = event.target as Element;
      if (target.closest('[data-tie], [data-taken-bar]')) return;
      if (tying.waiting) {
        event.stopPropagation();
        event.preventDefault();
        const point = pointOf(event);
        if (point) void tying.pressAt(point);
        return;
      }
      // A click anywhere else lets go of the tie that is taken: on a page it takes what is there.
      if (tying.taken) tying.letGo();
    };
    const onpointermove = (event: PointerEvent) => {
      if (!tying.waiting) return;
      const sheet = el.querySelector('.sheet')?.getBoundingClientRect();
      if (sheet) pointer = { x: event.clientX - sheet.left, y: event.clientY - sheet.top };
    };
    const ondblclick = (event: MouseEvent) => {
      if (tying.waiting) event.stopPropagation();
    };
    const onkeydown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || (!tying.waiting && !tying.taken)) return;
      // Only where the keys are those of these pages: the focus is in their side, or nowhere.
      const on = document.activeElement;
      const side = el.closest('[data-side-key]') ?? el;
      if (on && on !== document.body && !side.contains(on)) return;
      event.preventDefault();
      event.stopPropagation();
      if (tying.waiting) tying.giveUp();
      else tying.letGo();
    };
    el.addEventListener('click', onclick, true);
    el.addEventListener('dblclick', ondblclick, true);
    el.addEventListener('pointermove', onpointermove, true);
    window.addEventListener('keydown', onkeydown, true);
    return () => {
      el.removeEventListener('click', onclick, true);
      el.removeEventListener('dblclick', ondblclick, true);
      el.removeEventListener('pointermove', onpointermove, true);
      window.removeEventListener('keydown', onkeydown, true);
    };
  });

  // The scripts read the ties, and where they are drawn.
  onMount(() => {
    testHook('__glaukopisTies', {
      ties: () => tying.ties,
      shown: () => tying.shown.map((one) => one.id),
      taken: () => tying.taken,
      waiting: () => tying.waiting,
      pageEnds: () => tying.pageEnds(),
      drawn: () =>
        drawnTies.map(({ id, line, unheld }) => ({ id, line: !!line, cut: !!line?.cut, unheld })),
    });
    return () => testHook('__glaukopisTies', undefined);
  });

  /** Whether a word of a tie is the word that is taken, outlined as that is already. */
  const isWaiting = (id: string) => {
    const word = tying.waiting;
    const one = tying.shown.find((tie) => tie.id === id);
    return !!word && !!one?.halves.some((half) => isAt(half, word));
  };
</script>

{#if drawnTies.length || waitLine}
  <svg
    class="lines"
    style:left="{view.left}px"
    style:top="{view.top}px"
    width={view.width}
    height={view.height}
    aria-hidden="true"
  >
    <g transform="translate({-view.left} {-view.top})">
      {#each drawnTies as one (one.id)}
        {#if one.line}<path
            class="line"
            class:taken={one.taken}
            class:unheld={!!one.unheld}
            d={one.line.path}
          />{/if}
      {/each}
      {#if waitLine}<path class="line waiting" d={waitLine.path} />{/if}
    </g>
  </svg>
{/if}
{#each drawnTies as one (one.id)}
  {#if !isWaiting(one.id)}
    {#each one.words as word, i (i)}
      <div
        class="word"
        class:unheld={!!one.unheld}
        data-tie-word={one.id}
        style:left="{word.x - 2}px"
        style:top="{word.y - 1}px"
        style:width="{word.width + 4}px"
        style:height="{word.height + 2}px"
      ></div>
    {/each}
  {/if}
  {#if one.line}
    <button
      type="button"
      class="mark"
      class:taken={one.taken}
      class:unheld={!!one.unheld}
      style:left="{one.line.mark[0]}px"
      style:top="{one.line.mark[1]}px"
      aria-label={one.unheld ? `${t('pages-tie')}: ${t('pages-tie-unheld')}` : t('pages-tie')}
      title={one.unheld ? t('pages-tie-unheld') : undefined}
      aria-pressed={one.taken}
      data-tie
      data-tie-mark={one.id}
      data-tie-unheld={one.unheld ?? undefined}
      onclick={() => {
        tying.take(one.id);
        onkeys();
      }}
    >
      {#if one.unheld}
        <Link2Off size={12} strokeWidth={2.5} />
      {:else}
        <Link size={12} strokeWidth={2.5} />
      {/if}
    </button>
  {/if}
{/each}
{#if taken?.line && tying.tie}
  <TieBar
    {tying}
    tie={tying.tie}
    unheld={unheldOf(tying.tie, pages.untied)}
    pages={placed.find((one) => one.id === taken.id)?.at.map((at) => at?.page ?? 0) ?? []}
    labels={pages.pages}
    mark={taken.line.mark}
    {view}
    {onkeys}
  />
{/if}

<style>
  /* The page is white in every colour of the window, and what is marked on it is seen against that. */
  .lines,
  .word,
  .mark {
    --mark: #3f7174;
    position: absolute;
    z-index: 1;
  }
  .lines,
  .word {
    pointer-events: none;
  }
  .lines {
    overflow: hidden;
  }
  .line {
    fill: none;
    stroke: var(--mark);
    stroke-width: 1.5;
  }
  .line.waiting {
    stroke-dasharray: 4 3;
  }
  .word {
    box-sizing: border-box;
    border: 1.5px solid var(--mark);
    border-radius: 3px;
    background: color-mix(in srgb, var(--mark) 10%, transparent);
  }
  .mark {
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    margin: -11px 0 0 -11px;
    padding: 0;
    border: 2px solid #fff;
    border-radius: 50%;
    background: var(--mark);
    color: #fff;
    cursor: pointer;
  }
  .mark:hover,
  .mark.taken {
    box-shadow: 0 0 0 2px var(--mark);
  }
  /* A tie that does not hold is marked in the colour of a warning. */
  .line.unheld {
    stroke: var(--warn);
    stroke-dasharray: 5 3;
  }
  .word.unheld {
    border-color: var(--warn);
    background: color-mix(in srgb, var(--warn) 10%, transparent);
  }
  .mark.unheld {
    background: var(--warn);
  }
  .mark.unheld:hover,
  .mark.unheld.taken {
    box-shadow: 0 0 0 2px var(--warn);
  }
</style>
