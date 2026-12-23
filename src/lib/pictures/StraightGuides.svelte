<script lang="ts">
  /**
   * Thin lines across the frame, level, for the eye to judge by while the
   * slight turn that straightens an image is set (the plan of the pages of a
   * scan, stage 7): lines of text are straight where they lie along them.
   * Drawn over the frame that shows, as the crop's frame is, and touched by
   * nothing.
   */
</script>

<div class="guides" data-straight-guides aria-hidden="true"></div>

<style>
  .guides {
    position: absolute;
    inset: 0;
    pointer-events: none;
    /* A line every twentieth of the height, a pixel thick, in a colour that shows on paper and on ink. */
    background-image: repeating-linear-gradient(
      to bottom,
      transparent 0,
      transparent calc(5% - 1px),
      rgb(0 150 220 / 0.6) calc(5% - 1px),
      rgb(0 150 220 / 0.6) 5%
    );
  }
</style>
