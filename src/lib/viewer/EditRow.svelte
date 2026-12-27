<script lang="ts">
  /**
   * The row of an image being edited, under the viewer's bar:
   * the turns and the flips, the crop, the slight turn that straightens a
   * crooked scan (`pictures/StraightenControl.svelte`), the three colours
   * in percent with 100 as the image is, and at the end the keeping and the
   * leaving. And, beside
   * the crop, the split of a double page in two (the plan of the pages of a
   * scan, stage 4), which has the order of the pages and what is cut away
   * beside it while it is on. The two tools are not on together.
   */
  import ArrowLeftRight from '@lucide/svelte/icons/arrow-left-right';
  import ArrowUpDown from '@lucide/svelte/icons/arrow-up-down';
  import Columns2 from '@lucide/svelte/icons/columns-2';
  import CropIcon from '@lucide/svelte/icons/crop';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import RotateCw from '@lucide/svelte/icons/rotate-cw';
  import Undo2 from '@lucide/svelte/icons/undo-2';
  import type { Edit, EditFacts, Split } from '$lib/api/files';
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Segmented from '$lib/ui/Segmented.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import {
    CUTS,
    type CutName,
    cutName,
    cutSize,
    flipped,
    isNothing,
    nothing,
    shownSize,
    turned,
  } from '$lib/pictures/editing';
  import StraightenControl from '$lib/pictures/StraightenControl.svelte';

  interface Props {
    edit: Edit;
    facts: EditFacts;
    cropping: boolean;
    /** Whether the edit is being kept: everything waits. */
    keeping: boolean;
    /** Whether the edit is of the image of a snippet, which it takes the place of: it is not kept as a new file of the library. */
    forSnippet?: boolean;
    /**
     * Whether the edit can be kept for every image of the stack the snippet lies in:
     * a button beside Keep, not where the image is split, which is two pages of one image.
     */
    keepsForAll?: boolean;
    /** What the button that keeps for all says; where it is not given, the stack's words. */
    keepAllLabel?: string;
    /** The split of the image in two, where it is on; none where it is not. */
    splitting?: Split | null;
    /** Whether the fold is being looked for. */
    finding?: boolean;
    /** Looks for the angle that straightens the image: the turn in tenths of a degree, or none where no lines of text were found. */
    onfind?: () => Promise<number | null>;
    /** Whether the slider of the slight turn is held or moved, for the lines drawn over the image. */
    ongrid?: (on: boolean) => void;
    onchange: (edit: Edit) => void;
    oncropping: (on: boolean) => void;
    onsplitting?: (on: boolean) => void;
    onsplit?: (split: Split) => void;
    onkeep: () => void;
    onkeepall?: () => void;
    oncancel: () => void;
  }

  let {
    edit,
    facts,
    cropping,
    keeping,
    forSnippet = false,
    keepsForAll = false,
    keepAllLabel,
    splitting = null,
    finding = false,
    onfind,
    ongrid,
    onchange,
    oncropping,
    onsplitting = () => {},
    onsplit = () => {},
    onkeep,
    onkeepall = () => {},
    oncancel,
  }: Props = $props();

  type Colour = 'brightness' | 'contrast' | 'saturation';
  const COLOURS: { key: Colour; label: string }[] = $derived([
    { key: 'brightness', label: t('viewer-edit-brightness') },
    { key: 'contrast', label: t('viewer-edit-contrast') },
    { key: 'saturation', label: t('viewer-edit-saturation') },
  ]);

  const changed = $derived(!isNothing(edit) || !!splitting);
  const cut = $derived(cutSize(edit, facts.width, facts.height));
  const full = $derived(shownSize(edit, facts.width, facts.height));

  const ORDER = $derived([
    { value: 'left' as const, label: t('viewer-edit-split-left-first') },
    { value: 'right' as const, label: t('viewer-edit-split-right-first') },
  ]);
  const CUT_OPTIONS = $derived<{ value: CutName; label: string }[]>([
    { value: 'none', label: t('viewer-edit-cut-none') },
    { value: 'little', label: t('viewer-edit-cut-little') },
    { value: 'more', label: t('viewer-edit-cut-more') },
  ]);

  function colour(key: Colour, value: number) {
    onchange({ ...edit, [key]: Math.round(Math.min(200, Math.max(0, value))) });
  }
</script>

<div class="row" data-edit-row>
  <div class="group">
    <IconButton
      size="sm"
      label={t('viewer-edit-turn-left')}
      disabled={keeping}
      data-edit-turn="left"
      onclick={() => onchange(turned(edit, -1))}
    >
      <RotateCcw size={15} />
    </IconButton>
    <IconButton
      size="sm"
      label={t('viewer-edit-turn-right')}
      disabled={keeping}
      data-edit-turn="right"
      onclick={() => onchange(turned(edit, 1))}
    >
      <RotateCw size={15} />
    </IconButton>
    <IconButton
      size="sm"
      label={t('viewer-edit-flip-sideways')}
      disabled={keeping}
      data-edit-flip="x"
      onclick={() => onchange(flipped(edit, 'x'))}
    >
      <ArrowLeftRight size={15} />
    </IconButton>
    <IconButton
      size="sm"
      label={t('viewer-edit-flip-over')}
      disabled={keeping}
      data-edit-flip="y"
      onclick={() => onchange(flipped(edit, 'y'))}
    >
      <ArrowUpDown size={15} />
    </IconButton>
    <IconButton
      size="sm"
      label={t('viewer-edit-crop')}
      active={cropping}
      disabled={keeping}
      data-edit-crop
      onclick={() => oncropping(!cropping)}
    >
      <CropIcon size={15} />
    </IconButton>
    <IconButton
      size="sm"
      label={t('viewer-edit-split')}
      active={!!splitting}
      disabled={keeping}
      data-edit-split
      onclick={() => onsplitting(!splitting)}
    >
      <Columns2 size={15} />
    </IconButton>
  </div>
  {#if splitting}
    {@const split = splitting}
    <span class="rule" role="separator"></span>
    <span class="split" data-edit-split-choices>
      <Segmented
        size="sm"
        label={t('viewer-edit-split-order')}
        value={split.leftFirst ? 'left' : 'right'}
        options={ORDER.map((o) => ({ ...o, disabled: keeping }))}
        onchange={(v) => onsplit({ ...split, leftFirst: v === 'left' })}
      />
      <span class="label">{t('viewer-edit-cut-away')}</span>
      <Segmented
        size="sm"
        label={t('viewer-edit-cut-away')}
        value={cutName(split.cut)}
        options={CUT_OPTIONS.map((o) => ({ ...o, disabled: keeping }))}
        onchange={(v) => onsplit({ ...split, cut: CUTS[v] })}
      />
      {#if finding}<Spinner size={12} />{/if}
    </span>
  {/if}
  <span class="rule" role="separator"></span>
  <StraightenControl
    angle={edit.angle}
    disabled={keeping}
    {onfind}
    {ongrid}
    onchange={(angle) => onchange({ ...edit, angle })}
  />
  <span class="rule" role="separator"></span>
  {#each COLOURS as c (c.key)}
    <label class="slider" data-edit-slider={c.key}>
      <span class="label">{c.label}</span>
      <input
        type="range"
        min="0"
        max="200"
        step="1"
        value={edit[c.key]}
        disabled={keeping}
        oninput={(e) => colour(c.key, Number(e.currentTarget.value))}
      />
      <span class="amount" data-amount>{t('viewer-edit-percent', { percent: edit[c.key] })}</span>
      <button
        type="button"
        class="again"
        class:hidden={edit[c.key] === 100}
        aria-label={t('viewer-edit-as-it-was')}
        use:tooltip={{ text: t('viewer-edit-as-it-was') }}
        disabled={keeping || edit[c.key] === 100}
        data-edit-as-it-was
        onclick={() => colour(c.key, 100)}
      >
        <Undo2 size={13} />
      </button>
    </label>
  {/each}
  <span class="rule" role="separator"></span>
  <Button
    variant="ghost"
    size="sm"
    disabled={keeping || !changed}
    data-edit-start-again
    onclick={() => {
      onchange(nothing());
      if (splitting) onsplitting(false);
    }}
  >
    {t('viewer-edit-start-again')}
  </Button>
  <span class="spring"></span>
  {#if cropping || edit.crop}
    <span class="cut" data-edit-cut
      >{t('viewer-edit-cut-to', {
        width: cut[0],
        height: cut[1],
        fullWidth: full[0],
        fullHeight: full[1],
      })}</span
    >
  {/if}
  <Button
    variant="primary"
    size="sm"
    disabled={keeping || !changed}
    data-edit-keep
    onclick={onkeep}
  >
    {#if splitting}
      {t(forSnippet ? 'viewer-edit-keep-split-in-place' : 'viewer-edit-keep-split')}
    {:else}
      {t(forSnippet ? 'viewer-edit-keep-in-place' : 'viewer-edit-keep')}
    {/if}
  </Button>
  {#if keepsForAll && !splitting}
    <Button
      variant="secondary"
      size="sm"
      disabled={keeping || !changed}
      data-edit-keep-all
      onclick={onkeepall}
    >
      {keepAllLabel ?? t('viewer-edit-keep-all')}
    </Button>
  {/if}
  <Button variant="ghost" size="sm" disabled={keeping} data-edit-cancel onclick={oncancel}>
    {t('common-cancel')}
  </Button>
</div>

<style>
  /* The row wraps on a narrow side, and never scrolls. */
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 10px;
    flex: none;
    padding: 4px 8px 4px 10px;
    border-bottom: 1px solid var(--line);
    background: var(--paper);
    font-size: var(--text-sm);
    color: var(--ink-2);
  }
  .group {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }
  .rule {
    flex: none;
    width: 1px;
    height: 16px;
    background: var(--line);
  }
  .split {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
  }
  .slider {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    max-width: 100%;
    white-space: nowrap;
  }
  .slider input {
    flex: 0 1 96px;
    width: 96px;
    min-width: 40px;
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
  .spring {
    flex: 1;
  }
  .cut {
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
    color: var(--ink-3);
  }
</style>
