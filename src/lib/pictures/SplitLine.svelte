<script lang="ts">
  /**
   * The line an image is to be split along (the plan of the pages of a scan,
   * stage 4), drawn over the frame that shows, as the crop is
   * (`viewer/CropFrame.svelte`): a line from the top to the bottom of the frame,
   * dragged sideways, or moved by the arrow keys; what is cut away on both
   * sides of it shaded; and over each page the number it will have, 1 and 2,
   * so that the order can be seen. Given and changed as a fraction of the
   * frame's width, so that it means the same on the lighter copy and on the
   * full image.
   */
  import GripVertical from '@lucide/svelte/icons/grip-vertical';
  import { t } from '$lib/i18n';
  import { clampedLine } from './editing';

  interface Props {
    /** Where the line stands, as a fraction of the frame's width. */
    at: number;
    /** What is cut away on each side of it, as a fraction of the frame's width. */
    cut: number;
    /** Whether the page at the left is the first of the two. */
    leftFirst: boolean;
    /** Whether it can be moved. */
    active: boolean;
    /** Drawn small, over a small image: the numbers are smaller and the grip is none. */
    small?: boolean;
    onchange: (at: number) => void;
  }

  let { at, cut, leftFirst, active, small = false, onchange }: Props = $props();

  let frame = $state<HTMLDivElement>();

  /** A drag of the line, from where it began. */
  function begin(event: PointerEvent) {
    if (!active || event.button !== 0 || !frame) return;
    event.preventDefault();
    event.stopPropagation();
    const box = frame.getBoundingClientRect();
    const from = at;
    const x0 = event.clientX;
    const target = event.currentTarget as HTMLElement;
    target.setPointerCapture(event.pointerId);
    const move = (e: PointerEvent) =>
      onchange(clampedLine(from + (e.clientX - x0) / Math.max(1, box.width)));
    const end = () => {
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerup', end);
      target.removeEventListener('pointercancel', end);
    };
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', end);
    target.addEventListener('pointercancel', end);
  }

  /** A step of a tenth of a per cent of the width by the arrow keys, ten times that with Shift. */
  function onkeydown(event: KeyboardEvent) {
    if (!active || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    event.preventDefault();
    const step = (event.shiftKey ? 0.01 : 0.001) * (event.key === 'ArrowLeft' ? -1 : 1);
    onchange(clampedLine(at + step));
  }

  const pct = (v: number) => `${v * 100}%`;
  const strip = $derived(Math.max(0, Math.min(cut, at, 1 - at)));
</script>

<div class="frame" class:small bind:this={frame} data-split-frame data-at={at.toFixed(4)}>
  <span class="number" style:left="0" style:width={pct(at)} data-split-number="left">
    {leftFirst ? 1 : 2}
  </span>
  <span class="number" style:left={pct(at)} style:right="0" data-split-number="right">
    {leftFirst ? 2 : 1}
  </span>
  {#if strip > 0}
    <div class="shade" style:left={pct(at - strip)} style:width={pct(strip * 2)}></div>
  {/if}
  <div
    class="line"
    class:active
    role="slider"
    tabindex={active ? 0 : -1}
    aria-label={t('viewer-edit-split-line')}
    aria-orientation="horizontal"
    aria-valuemin={0}
    aria-valuemax={100}
    aria-valuenow={Math.round(at * 1000) / 10}
    data-split-line
    style:left={pct(at)}
    onpointerdown={begin}
    {onkeydown}
  >
    {#if !small}<span class="grip"><GripVertical size={14} /></span>{/if}
  </div>
</div>

<style>
  .frame {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .shade {
    position: absolute;
    top: 0;
    bottom: 0;
    background: rgb(0 0 0 / 0.45);
  }
  /* The line is drawn one dot wide, white over black, and hit sixteen wide. */
  .line {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 16px;
    margin-left: -8px;
    cursor: ew-resize;
    pointer-events: auto;
    touch-action: none;
  }
  .line::before {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    width: 1px;
    margin-left: -0.5px;
    background: #fff;
    box-shadow: 0 0 0 1px rgb(0 0 0 / 0.6);
  }
  .line:not(.active) {
    cursor: default;
    pointer-events: none;
  }
  .line:focus-visible {
    outline: 2px solid var(--accent);
  }
  .grip {
    position: absolute;
    top: 50%;
    left: 50%;
    display: inline-flex;
    padding: 4px 1px;
    transform: translate(-50%, -50%);
    border: 1px solid rgb(0 0 0 / 0.6);
    border-radius: var(--radius-s);
    background: #fff;
    color: #333;
  }
  .small .number {
    top: 3px;
    font-size: var(--text-sm);
  }
  .number {
    position: absolute;
    top: 8px;
    display: flex;
    justify-content: center;
    pointer-events: none;
    font-size: var(--text-lg);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: #fff;
    text-shadow:
      0 0 3px rgb(0 0 0 / 0.9),
      0 0 1px rgb(0 0 0 / 0.9);
  }
</style>
