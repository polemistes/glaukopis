<script lang="ts">
  /**
   * The words selected on a page, drawn over its picture as a selection of
   * text is, in the colour the window has for one. Only on the screen: the
   * pages themselves have nothing of it.
   */
  import type { Lit } from './selecting';

  interface Props {
    lit: readonly Lit[];
    size: { width: number; height: number };
  }

  let { lit, size }: Props = $props();

  /** The turns of what the words stand in, about their middles, as SVG says them. */
  const turned = (one: Lit) =>
    one.turns.map(({ turn, x, y }) => `rotate(${turn} ${x} ${y})`).join(' ') || undefined;
</script>

{#if lit.length}
  <svg
    class="selected"
    viewBox="0 0 {size.width} {size.height}"
    preserveAspectRatio="none"
    aria-hidden="true"
    data-selected={lit.length}
  >
    {#each lit as one, i (i)}
      <rect x={one.x} y={one.y} width={one.width} height={one.height} transform={turned(one)} />
    {/each}
  </svg>
{/if}

<style>
  .selected {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  rect {
    fill: var(--selection);
  }
</style>
