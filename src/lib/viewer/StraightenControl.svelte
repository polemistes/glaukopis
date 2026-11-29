<script lang="ts">
  /**
   * The slight turn that straightens a crooked scan (the plan of the pages of
   * a scan, stage 7; record 0138): a slider from −10° to 10° in tenths with the
   * angle shown, moved a tenth by the arrow keys (a degree with Shift) and put
   * back to nothing by the small button, and, where something can look for the
   * angle, *Find*, which sets it by the lines of text. Where none are found
   * the slider stays and a short word says so. While the slider is held or
   * moved, `ongrid` says so, so that a grid of lines can be drawn over the
   * image for the eye to judge by. The same control is in the row of the
   * image editor and over a page of Split the pages.
   */
  import Undo2 from '@lucide/svelte/icons/undo-2';
  import { languages, t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import { ANGLE_MOST, clampedAngle, degreesOf } from './editing';

  interface Props {
    /** The angle, in tenths of a degree clockwise. */
    angle: number;
    /** Whether nothing can be changed: the edit is being kept. */
    disabled?: boolean;
    /** Looks for the angle: the turn found, in tenths of a degree, or none where no lines of text were found. Where it is not given there is no Find. */
    onfind?: () => Promise<number | null>;
    onchange: (angle: number) => void;
    /** Whether the slider is being held or moved. */
    ongrid?: (on: boolean) => void;
  }

  let { angle, disabled = false, onfind, onchange, ongrid = () => {} }: Props = $props();

  let finding = $state(false);
  let missed = $state(false);
  let released: ReturnType<typeof setTimeout> | undefined;

  function set(next: number) {
    missed = false;
    onchange(clampedAngle(next));
  }

  /** The grid stays up while the slider is moved by keys, and goes a moment after the last key. */
  function showGrid(until: 'press' | 'soon') {
    clearTimeout(released);
    ongrid(true);
    if (until === 'soon') released = setTimeout(() => ongrid(false), 700);
  }

  function hideGrid() {
    clearTimeout(released);
    ongrid(false);
  }

  function onkeydown(event: KeyboardEvent) {
    const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key];
    if (!by || disabled) return;
    event.preventDefault();
    showGrid('soon');
    set(angle + by * (event.shiftKey ? 10 : 1));
  }

  async function find() {
    if (!onfind || finding || disabled) return;
    finding = true;
    missed = false;
    try {
      const found = await onfind();
      if (found === null) missed = true;
      else set(found);
    } finally {
      finding = false;
    }
  }
</script>

<span class="straighten" data-edit-slider="angle">
  <span class="label">{t('viewer-edit-straighten')}</span>
  <input
    type="range"
    min={-ANGLE_MOST}
    max={ANGLE_MOST}
    step="1"
    value={angle}
    {disabled}
    aria-label={t('viewer-edit-straighten')}
    aria-valuetext={t('viewer-edit-angle', { degrees: degreesOf(angle, languages.current) })}
    onpointerdown={() => showGrid('press')}
    onpointerup={hideGrid}
    onpointercancel={hideGrid}
    onblur={hideGrid}
    oninput={(e) => set(Number(e.currentTarget.value))}
    {onkeydown}
  />
  <span class="amount" data-amount>
    {t('viewer-edit-angle', { degrees: degreesOf(angle, languages.current) })}
  </span>
  <button
    type="button"
    class="again"
    class:hidden={angle === 0}
    aria-label={t('viewer-edit-as-it-was')}
    use:tooltip={{ text: t('viewer-edit-as-it-was') }}
    disabled={disabled || angle === 0}
    data-edit-as-it-was
    onclick={() => set(0)}
  >
    <Undo2 size={13} />
  </button>
  {#if onfind}
    <Button variant="ghost" size="sm" disabled={disabled || finding} data-edit-find onclick={find}>
      {t('viewer-edit-straighten-find')}
    </Button>
    {#if finding}<Spinner size={12} />{/if}
    {#if missed}
      <span class="missed" data-edit-no-lines role="status">{t('viewer-edit-no-lines')}</span>
    {/if}
  {/if}
</span>

<style>
  .straighten {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }
  input {
    width: 96px;
    accent-color: var(--accent);
  }
  .amount {
    min-width: 3.4em;
    font-variant-numeric: tabular-nums;
    color: var(--ink-3);
  }
  .again {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    padding: 0;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-3);
    cursor: pointer;
  }
  .again:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .again.hidden {
    visibility: hidden;
  }
  .missed {
    color: var(--ink-3);
  }
</style>
