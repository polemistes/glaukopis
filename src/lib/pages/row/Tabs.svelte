<script lang="ts">
  /**
   * The tabs under the pages as they are read (`Tab.svelte`), over the sheet that the pages stand in.
   * Pressed, one takes its page; dragged, it moves the page, with those that go with it
   * (`all/moving.ts`), to where a line shows it will stand. Near the top or the foot of the view the
   * pages are scrolled while the pointer stays there, and Escape leaves the page where it was.
   */
  import { onDestroy } from 'svelte';
  import type { Laying } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import { movedOf, placesFor, type Moved } from '../all/moving';
  import type { Laid } from '../laid';
  import { edgeBy } from '../moving/across';
  import type { Pages } from '../pages.svelte';
  import { pageName } from '../told';
  import { seenAs } from './row';
  import { nearestTo, slotsIn, type Slot } from './slots';
  import Tab from './Tab.svelte';

  interface Props {
    pages: Pages;
    laid: Laid;
    /** The pages that stand in the document now, counted from 1. */
    drawnPages: readonly number[];
    scroller: HTMLElement | undefined;
    /** The page that is taken; nothing where none is. */
    taken: number | null;
    ontake: (page: number) => void;
    onmenu: (event: MouseEvent, page: number) => void;
    lay: (page: number, what: Laying) => void;
    /** Whether a page is being dragged: what the pointer passes over meanwhile is not outlined. */
    dragging: boolean;
  }

  let {
    pages,
    laid,
    drawnPages,
    scroller,
    taken,
    ontake,
    onmenu,
    lay,
    dragging = $bindable(),
  }: Props = $props();

  /** So far must the pointer go, in pixels, for a press to be a drag. */
  const STILL = 5;

  interface Held {
    moved: Moved;
    pointer: number;
    /** Where the pointer was pressed, and where it is, in the window. */
    from: { x: number; y: number };
    at: { x: number; y: number };
    moves: boolean;
    slots: Slot[];
    to: Slot | null;
  }
  let held = $state.raw<Held | null>(null);
  /** A press that dragged is no click. */
  let dragged = false;
  let scrolling = 0;

  function onpointerdown(event: PointerEvent, n: number) {
    // Nothing is drawn round boxes from here.
    event.stopPropagation();
    dragged = false;
    if (event.button !== 0) return;
    const moved = movedOf(pages.pages, n, pages.sides);
    if (!moved) return;
    const at = { x: event.clientX, y: event.clientY };
    held = { moved, pointer: event.pointerId, from: at, at, moves: false, slots: [], to: null };
    // The page that is dragged may be scrolled out of the document, and its tab with it.
    window.addEventListener('pointermove', onpointermove);
    window.addEventListener('pointerup', onpointerup);
    window.addEventListener('pointercancel', giveUp);
    window.addEventListener('keydown', onkeydown, true);
  }

  /** The place nearest to where the pointer is now. */
  function follow() {
    if (!held || !scroller) return;
    const view = scroller.getBoundingClientRect();
    const [x, y] = [held.at.x - view.left, held.at.y - view.top];
    const to = nearestTo(held.slots, x + scroller.scrollLeft, y + scroller.scrollTop);
    held = { ...held, to };
  }

  function onpointermove(event: PointerEvent) {
    if (!held || event.pointerId !== held.pointer) return;
    const at = { x: event.clientX, y: event.clientY };
    if (!held.moves) {
      if (Math.hypot(at.x - held.from.x, at.y - held.from.y) < STILL) return;
      const slots = slotsIn(laid, placesFor(pages.pages, held.moved), pages.sides);
      held = { ...held, moves: true, slots };
      dragging = true;
    }
    held = { ...held, at };
    follow();
    scroll();
  }

  function scroll() {
    if (scrolling) return;
    const step = () => {
      scrolling = 0;
      if (!scroller || !held?.moves) return;
      const by = edgeBy(held.at.y, scroller.getBoundingClientRect());
      const was = scroller.scrollTop;
      if (by) scroller.scrollTop += by;
      if (scroller.scrollTop === was) return;
      follow();
      scrolling = requestAnimationFrame(step);
    };
    scrolling = requestAnimationFrame(step);
  }

  function end(given: boolean) {
    const was = held;
    held = null;
    cancelAnimationFrame(scrolling);
    scrolling = 0;
    window.removeEventListener('pointermove', onpointermove);
    window.removeEventListener('pointerup', onpointerup);
    window.removeEventListener('pointercancel', giveUp);
    window.removeEventListener('keydown', onkeydown, true);
    if (!was?.moves) return;
    dragging = false;
    dragged = true;
    const { page, count } = was.moved;
    if (given && was.to) lay(page, { do: 'move', count, to: was.to.to });
  }
  function onpointerup(event: PointerEvent) {
    if (event.pointerId === held?.pointer) end(true);
  }
  const giveUp = () => end(false);
  function onkeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    end(false);
  }
  onDestroy(giveUp);

  function onclick(event: MouseEvent, n: number) {
    // A press beside the pages lets go of what is taken.
    event.stopPropagation();
    if (!dragged) ontake(n);
    dragged = false;
  }
</script>

{#each drawnPages as n (n)}
  {@const i = n - 1}
  {@const moving = !!held?.moves && n >= held.moved.page && n < held.moved.page + held.moved.count}
  {#if i < laid.tops.length}
    <button
      type="button"
      class="under"
      class:moving
      class:moves={seenAs(pages.pages, n, pages.sides).moves}
      style:left="{laid.lefts[i]}px"
      style:top="{laid.tops[i] + laid.heights[i]}px"
      style:width="{laid.widths[i]}px"
      aria-label={t('pages-page', { number: pageName(pages.pages, n) })}
      aria-pressed={taken === n}
      data-page-tab={n}
      onpointerdown={(event) => onpointerdown(event, n)}
      onclick={(event) => onclick(event, n)}
      oncontextmenu={(event) => {
        event.stopPropagation();
        onmenu(event, n);
      }}
    >
      <Tab
        label={pageName(pages.pages, n)}
        seen={seenAs(pages.pages, n, pages.sides)}
        on={taken === n}
      />
    </button>
  {/if}
{/each}
{#if held?.moves && held.to}
  {@const { to, x, y, width, height } = held.to}
  <div
    class="line"
    style:left="{x - 1.5}px"
    style:top="{y - 1.5}px"
    style:width="{width + 3}px"
    style:height="{height + 3}px"
    data-page-line={to}
  ></div>
{/if}

<style>
  .under {
    position: absolute;
    display: grid;
    place-items: center;
    height: 24px;
    padding: 0;
    border: none;
    background: none;
    font: inherit;
    cursor: pointer;
    touch-action: none;
  }
  .under.moves {
    cursor: grab;
  }
  .under.moving {
    opacity: 0.5;
    cursor: grabbing;
  }
  .line {
    position: absolute;
    z-index: 3;
    border-radius: 2px;
    background: var(--accent);
    pointer-events: none;
  }
</style>
