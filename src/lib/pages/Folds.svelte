<script lang="ts">
  /**
   * Where a page is folded, as a thin dashed line the height of the page at each fold, over what is on
   * it. Always, and quietly: a fold is where the sheet will be folded, as no margin is. In the window
   * alone; nothing of it is printed.
   */
  interface Props {
    /** In points from the page's left edge. */
    folds: readonly number[] | undefined;
    scale: number;
  }

  let { folds, scale }: Props = $props();
</script>

{#each folds ?? [] as at, i (i)}
  <div class="fold" data-fold={at} style:left="{at * scale}px" aria-hidden="true"></div>
{/each}

<style>
  .fold {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 1px;
    margin-left: -0.5px;
    /* Dark and light by turns, so that it is seen on any ground. */
    background: repeating-linear-gradient(
      to bottom,
      rgba(0, 0, 0, 0.32) 0 4px,
      rgba(255, 255, 255, 0.4) 4px 8px
    );
    pointer-events: none;
  }
</style>
