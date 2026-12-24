<script lang="ts">
  /**
   * What is moved, where it would come to stand (`moving.svelte.ts`): drawn over
   * all the pages, since a page shows nothing past its edges. With the lines that
   * it stands at, and of one thing where it stands, said from the margins of its
   * page.
   */
  import type { Laid } from '../laid';
  import { aroundOf } from '../snapping';
  import type { Shown } from './moving.svelte';

  interface Props {
    shown: Shown;
    laid: Laid;
    /** So many pixels a point is shown as. */
    scale: number;
  }

  let { shown, laid, scale }: Props = $props();

  const at = $derived(shown.page - 1);
  /** Of one thing alone, under all that it takes of the page: what stands turned is told of upright. */
  const under = $derived.by(() => {
    const [one, ...more] = shown.all;
    const i = one ? one.page - 1 : -1;
    if (!one || more.length || !shown.told || laid.tops[i] === undefined) return null;
    const { x, y, height } = aroundOf(one.rect, one.turn);
    return { left: laid.lefts[i] + x * scale, top: laid.tops[i] + (y + height) * scale };
  });
</script>

{#each shown.all as { page, rect, turn }, i (i)}
  {#if laid.tops[page - 1] !== undefined}
    <div
      class="ghost"
      data-dragged-to
      data-dragged-onto={page}
      style:left="{laid.lefts[page - 1] + rect.x * scale}px"
      style:top="{laid.tops[page - 1] + rect.y * scale}px"
      style:width="{rect.width * scale}px"
      style:height="{rect.height * scale}px"
      style:transform={turn ? `rotate(${turn}deg)` : null}
    ></div>
  {/if}
{/each}
{#if under}
  <div class="told" style:left="{under.left}px" style:top="{under.top}px" data-dragged-told>
    {shown.told}
  </div>
{/if}
{#if laid.tops[at] !== undefined}
  {#each shown.lines.xs as x (x)}
    <div
      class="line"
      data-held-x
      style:left="{laid.lefts[at] + x * scale}px"
      style:top="{laid.tops[at]}px"
      style:height="{laid.heights[at]}px"
    ></div>
  {/each}
  {#each shown.lines.ys as y (y)}
    <div
      class="line lying"
      data-held-y
      style:left="{laid.lefts[at]}px"
      style:top="{laid.tops[at] + y * scale}px"
      style:width="{laid.widths[at]}px"
    ></div>
  {/each}
{/if}

<style>
  /* The page is white in every colour of the window, as in `Marked.svelte`. */
  div {
    --mark: #3f7174;
    position: absolute;
    box-sizing: border-box;
    pointer-events: none;
  }
  .ghost {
    border: 1px dashed var(--mark);
    background: color-mix(in srgb, var(--mark) 10%, transparent);
  }
  /* Under it, where the pointer does not hide it. */
  .told {
    margin-top: 4px;
    padding: 1px 6px;
    border-radius: 3px;
    background: var(--mark);
    color: #fff;
    font-size: 11px;
    white-space: nowrap;
  }
  /* As what is drawn is shown to take hold (`adding/Coming.svelte`). */
  .line {
    width: 0;
    border-left: 1px dashed #c0504d;
  }
  .line.lying {
    height: 0;
    border-left: none;
    border-top: 1px dashed #c0504d;
  }
</style>
