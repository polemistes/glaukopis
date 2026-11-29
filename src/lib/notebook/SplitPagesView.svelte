<script lang="ts">
  /**
   * The images of a stack split together (the plan
   * `docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md`, stage 5;
   * record 0137), in the place of the page of Snippets while it goes on. At
   * its top: what it is of, how many images are to be split, how many of
   * those the fold was not sure of (pressed, it goes to the next), *Same
   * place for all*, the order of the pages and what is cut away, for all, and
   * *Cancel* and *Split*. Under it every image small, in a grid drawn row by
   * row as it scrolls (`ui/FixedRows.svelte`: a stack may hold hundreds), each
   * with its line where the fold was found, dragged where it is wrong. The
   * mark in the corner of an image says whether it is to be split, and
   * changes by a press; a sign says the finding was not sure. Two presses on
   * an image, or its button, show it large in the same view, to put the line
   * exactly, with the one before and the one after; back, or Escape, leave it.
   * Where *Straighten each page* is on, each image is drawn turned by the
   * angle found for it (record 0138), and large its angle can be set by hand
   * with the slider of the image editor. What is chosen is
   * `split-pages.svelte.ts`'s.
   */
  import ArrowLeft from '@lucide/svelte/icons/arrow-left';
  import ChevronLeft from '@lucide/svelte/icons/chevron-left';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import CircleHelp from '@lucide/svelte/icons/circle-help';
  import Columns2 from '@lucide/svelte/icons/columns-2';
  import Maximize2 from '@lucide/svelte/icons/maximize-2';
  import RectangleVertical from '@lucide/svelte/icons/rectangle-vertical';
  import Thumb from '$lib/files/Thumb.svelte';
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import FixedRows from '$lib/ui/FixedRows.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Segmented from '$lib/ui/Segmented.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { CUTS, type CutName } from '$lib/viewer/editing';
  import SplitLine from '$lib/viewer/SplitLine.svelte';
  import StraightenControl from '$lib/viewer/StraightenControl.svelte';
  import StraightGuides from '$lib/viewer/StraightGuides.svelte';
  import { angleOf, type SplitCard } from './split-pages';
  import { splitPages } from './split-pages.svelte';

  /** The room an image has in the grid, and the most of it the picture takes. */
  const CELL_WIDTH = 204;
  const CELL_HEIGHT = 196;
  const PICTURE_WIDTH = 188;
  const PICTURE_HEIGHT = 148;

  const now = $derived(splitPages.now);
  const choosing = $derived(now?.phase === 'choosing');
  const cards = $derived(now?.cards ?? []);
  const large = $derived(now?.large ? (cards.find((c) => c.id === now.large) ?? null) : null);
  const splitting = $derived(splitPages.splitCount);
  const unsure = $derived(splitPages.unsureCount);
  /** The turn an image is drawn with, as the core will make it, in degrees. */
  const turnOf = (card: SplitCard) => angleOf(card, now?.straighten ?? false) / 10;
  /** Whether the slider of the large image is held or moved: lines are drawn over it. */
  let adjusting = $state(false);

  let room = $state(0);
  const columns = $derived(Math.max(1, Math.floor((room - 12) / CELL_WIDTH)));
  /** The grid as rows of as many images as stand across. */
  const rows = $derived.by(() => {
    const out: { first: number; cards: SplitCard[] }[] = [];
    for (let i = 0; i < cards.length; i += columns)
      out.push({ first: i, cards: cards.slice(i, i + columns) });
    return out;
  });
  let grid = $state<ReturnType<typeof FixedRows<{ first: number; cards: SplitCard[] }>>>();
  let gridElement = $state<HTMLDivElement>();

  /** The size of the picture of an image in the grid: all of it, no larger than its room. */
  function sized(card: SplitCard): { width: number; height: number } {
    const [w, h] = [card.width ?? 3, card.height ?? 4];
    const scale = Math.min(PICTURE_WIDTH / w, PICTURE_HEIGHT / h);
    return {
      width: Math.max(8, Math.round(w * scale)),
      height: Math.max(8, Math.round(h * scale)),
    };
  }

  const cut = $derived(CUTS[now?.cut ?? 'none']);
  const ORDER = $derived([
    { value: 'left' as const, label: t('notebook-split-pages-left-first') },
    { value: 'right' as const, label: t('notebook-split-pages-right-first') },
  ]);
  const CUT_OPTIONS = $derived<{ value: CutName; label: string }[]>([
    { value: 'none', label: t('notebook-split-pages-cut-none') },
    { value: 'little', label: t('notebook-split-pages-cut-little') },
    { value: 'more', label: t('notebook-split-pages-cut-more') },
  ]);

  /** The first image marked as not sure after the one in view, from the top where there is none after it: brought into view. */
  function goToUnsure() {
    const element = gridElement;
    const from = element ? Math.floor(element.scrollTop / CELL_HEIGHT) * columns : 0;
    const ahead = cards.findIndex((c, i) => i > from && c.split && c.unsure);
    const at = ahead >= 0 ? ahead : cards.findIndex((c) => c.split && c.unsure);
    if (at < 0) return;
    // A row is brought to the top, so that it is the first the eye finds.
    if (element) element.scrollTop = Math.floor(at / columns) * CELL_HEIGHT;
    grid?.reveal(Math.floor(at / columns));
  }

  function onkeydown(event: KeyboardEvent) {
    if (!now || event.defaultPrevented) return;
    if (event.key === 'Escape') {
      if (document.querySelector('dialog[open]')) return;
      event.preventDefault();
      if (large) splitPages.showLarge(null);
      else splitPages.cancel();
    } else if (large && choosing && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      splitPages.stepLarge(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }
</script>

<svelte:window {onkeydown} />

{#if now}
  <section
    class="split"
    data-split-pages
    data-phase={now.phase}
    aria-label={now.name
      ? t('notebook-split-pages-title', { name: now.name })
      : t('notebook-split-pages-title-selected')}
  >
    <header class="bar">
      <h2>
        {now.name
          ? t('notebook-split-pages-title', { name: now.name })
          : t('notebook-split-pages-title-selected')}
      </h2>
      {#if now.phase !== 'looking'}
        <span class="count" data-split-pages-count>
          {t('notebook-split-pages-to-split', { split: splitting, count: cards.length })}
        </span>
        {#if unsure}
          <button type="button" class="unsure" data-split-pages-unsure onclick={goToUnsure}>
            <CircleHelp size={14} />
            {t('notebook-split-pages-unsure', { count: unsure })}
          </button>
        {/if}
      {/if}
      <span class="spring"></span>
      <Button
        size="sm"
        variant="ghost"
        disabled={!choosing || !splitting}
        data-split-pages-alike
        onclick={() => splitPages.placeAlike()}
      >
        {t('notebook-split-pages-alike')}
      </Button>
      <Segmented
        size="sm"
        label={t('notebook-split-pages-order')}
        value={now.leftFirst ? 'left' : 'right'}
        options={ORDER.map((o) => ({ ...o, disabled: !choosing }))}
        onchange={(v) => splitPages.setLeftFirst(v === 'left')}
      />
      <span class="label">{t('notebook-split-pages-cut-away')}</span>
      <Segmented
        size="sm"
        label={t('notebook-split-pages-cut-away')}
        value={now.cut}
        options={CUT_OPTIONS.map((o) => ({ ...o, disabled: !choosing }))}
        onchange={(v) => splitPages.setCut(v)}
      />
      <label class="check">
        <input
          type="checkbox"
          data-split-pages-straighten
          checked={now.straighten}
          disabled={!choosing}
          onchange={(e) => splitPages.setStraighten(e.currentTarget.checked)}
        />
        <span>{t('notebook-split-pages-straighten')}</span>
      </label>
      <Button
        size="sm"
        variant="ghost"
        disabled={now.phase === 'splitting'}
        data-split-pages-cancel
        onclick={() => splitPages.cancel()}
      >
        {t('common-cancel')}
      </Button>
      <Button
        size="sm"
        variant="primary"
        disabled={!choosing || !splitting}
        data-split-pages-go
        onclick={() => void splitPages.split()}
      >
        {t('notebook-split-pages-go')}
      </Button>
    </header>

    {#if now.phase === 'looking'}
      <div class="waiting" role="status">
        <Spinner size={18} />
        <span>
          {t('notebook-split-looking', {
            name: now.name ?? t('notebook-split-selected'),
            done: Math.min(now.done + 1, now.count),
            count: now.count,
          })}
        </span>
      </div>
    {:else if large}
      {@const aspect = (large.width ?? 3) / (large.height ?? 4)}
      <div class="large" data-split-large={large.id}>
        <div class="large-bar">
          <IconButton
            size="sm"
            label={t('notebook-split-pages-back')}
            data-split-back
            onclick={() => splitPages.showLarge(null)}
          >
            <ArrowLeft size={15} />
          </IconButton>
          <IconButton
            size="sm"
            label={t('notebook-split-pages-previous')}
            disabled={!choosing || cards[0] === large}
            data-split-previous
            onclick={() => splitPages.stepLarge(-1)}
          >
            <ChevronLeft size={15} />
          </IconButton>
          <IconButton
            size="sm"
            label={t('notebook-split-pages-next')}
            disabled={!choosing || cards[cards.length - 1] === large}
            data-split-next
            onclick={() => splitPages.stepLarge(1)}
          >
            <ChevronRight size={15} />
          </IconButton>
          <span class="large-name">{large.name}</span>
          <StraightenControl
            angle={angleOf(large, now.straighten)}
            disabled={!choosing}
            onchange={(angle) => splitPages.setAngle(large, angle)}
            ongrid={(on) => (adjusting = on)}
          />
          <IconButton
            size="sm"
            label={t('notebook-split-pages-mark')}
            active={large.split}
            disabled={!choosing}
            data-split-mark
            onclick={() => splitPages.toggle(large)}
          >
            {#if large.split}<Columns2 size={15} />{:else}<RectangleVertical size={15} />{/if}
          </IconButton>
        </div>
        <div class="large-scroll">
          <div
            class="large-page"
            style:width="min(100%, calc({aspect} * (100vh - 210px)))"
            data-split-large-page
          >
            <div class="clip flow">
              <div
                class="turn"
                style:transform={turnOf(large) ? `rotate(${turnOf(large)}deg)` : null}
              >
                <Thumb hash={large.hash} extension={large.extension} whole alt={large.name} />
              </div>
            </div>
            {#if adjusting}<StraightGuides />{/if}
            {#if large.split}
              <SplitLine
                at={large.at}
                {cut}
                leftFirst={now.leftFirst}
                active={choosing}
                onchange={(at) => splitPages.place(large, at)}
              />
            {/if}
          </div>
        </div>
      </div>
    {:else}
      <div class="grid" bind:clientWidth={room}>
        <FixedRows
          bind:this={grid}
          bind:element={gridElement}
          items={rows}
          rowHeight={CELL_HEIGHT}
          key={(row) => String(row.first)}
          overscan={2}
          aria-label={t('notebook-split-pages-images')}
          data-split-grid
          style="position: absolute; inset: 6px; height: auto"
        >
          {#snippet row(row)}
            <div class="cells" style:height="{CELL_HEIGHT}px">
              {#each row.cards as card (card.id)}
                {@const size = sized(card)}
                <div
                  class="cell"
                  role="group"
                  aria-label={card.name}
                  style:width="{CELL_WIDTH}px"
                  data-split-card={card.id}
                  data-split={card.split}
                  data-unsure={card.split && card.unsure}
                >
                  <!-- svelte-ignore a11y_no_static_element_interactions -->
                  <div
                    class="page"
                    class:whole={!card.split}
                    style:width="{size.width}px"
                    style:height="{size.height}px"
                    ondblclick={() => splitPages.showLarge(card.id)}
                  >
                    <div class="clip">
                      <div
                        class="turn"
                        data-split-turn={turnOf(card) || undefined}
                        style:transform={turnOf(card) ? `rotate(${turnOf(card)}deg)` : null}
                      >
                        <Thumb hash={card.hash} extension={card.extension} small alt={card.name} />
                      </div>
                    </div>
                    {#if card.split}
                      <SplitLine
                        small
                        at={card.at}
                        {cut}
                        leftFirst={now.leftFirst}
                        active={choosing}
                        onchange={(at) => splitPages.place(card, at)}
                      />
                    {/if}
                    <button
                      type="button"
                      class="mark"
                      aria-label={t('notebook-split-pages-mark')}
                      aria-pressed={card.split}
                      disabled={!choosing}
                      data-split-mark
                      onclick={() => splitPages.toggle(card)}
                    >
                      {#if card.split}<Columns2 size={13} />{:else}<RectangleVertical
                          size={13}
                        />{/if}
                    </button>
                    <button
                      type="button"
                      class="enlarge"
                      aria-label={t('notebook-split-pages-large')}
                      disabled={!choosing}
                      data-split-enlarge
                      onclick={() => splitPages.showLarge(card.id)}
                    >
                      <Maximize2 size={12} />
                    </button>
                    {#if card.split && card.unsure}
                      <span
                        class="sign"
                        data-split-unsure
                        title={t('notebook-split-pages-not-sure')}
                      >
                        <CircleHelp size={14} />
                      </span>
                    {/if}
                  </div>
                  <span class="name">{card.name}</span>
                </div>
              {/each}
            </div>
          {/snippet}
        </FixedRows>
      </div>
    {/if}
  </section>
{/if}

<style>
  .split {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    background: var(--canvas);
  }
  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    flex: none;
    padding: 6px 12px;
    border-bottom: 1px solid var(--line);
    background: var(--paper);
    font-size: var(--text-sm);
    color: var(--ink-2);
  }
  h2 {
    margin: 0;
    font-size: var(--text-md);
    font-weight: 600;
    color: var(--ink);
  }
  .count {
    font-variant-numeric: tabular-nums;
    color: var(--ink-3);
  }
  .unsure {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 8px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    background: var(--paper-sunken);
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .unsure:hover {
    background: var(--paper-hover);
  }
  .spring {
    flex: 1;
  }
  .waiting {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: var(--ink-3);
    font-size: var(--text-sm);
  }
  /* The list that scrolls fills what is left under the bar, whatever the page makes of percentages of a flex item. */
  .grid {
    position: relative;
    flex: 1;
    min-height: 0;
  }
  .cells {
    display: flex;
    align-items: flex-start;
  }
  .cell {
    box-sizing: border-box;
    flex: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 8px 8px 0;
    min-width: 0;
  }
  .page {
    position: relative;
    flex: none;
    box-shadow: 0 0 0 1px var(--line-strong);
  }
  /* An image drawn turned by the angle found for it, cut off at its own frame as the core keeps its size. */
  .clip {
    position: absolute;
    inset: 0;
    overflow: hidden;
    background: #fff;
  }
  /* Large, the picture gives the frame its height. */
  .clip.flow {
    position: relative;
    inset: auto;
  }
  .turn {
    width: 100%;
    height: 100%;
  }
  .flow .turn {
    height: auto;
  }
  .check {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    cursor: pointer;
  }
  .check input {
    accent-color: var(--accent);
  }
  .cell[data-unsure='true'] .page {
    box-shadow: 0 0 0 2px var(--warn);
  }
  /* A page that is not to be split is quiet. */
  .page.whole {
    opacity: 0.6;
  }
  .name {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: var(--text-xs);
    color: var(--ink-3);
  }
  .mark,
  .enlarge {
    position: absolute;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    padding: 0;
    border: 1px solid rgb(0 0 0 / 0.5);
    border-radius: var(--radius-s);
    background: rgb(255 255 255 / 0.92);
    color: #222;
    cursor: pointer;
    pointer-events: auto;
  }
  .mark {
    left: 3px;
    bottom: 3px;
  }
  .enlarge {
    right: 3px;
    bottom: 3px;
    opacity: 0;
  }
  .page:hover .enlarge,
  .enlarge:focus-visible {
    opacity: 1;
  }
  .sign {
    position: absolute;
    right: 3px;
    top: 3px;
    display: inline-flex;
    padding: 1px;
    border-radius: 50%;
    background: rgb(255 255 255 / 0.92);
    color: var(--warn);
    pointer-events: auto;
  }
  .large {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  .large-bar {
    display: flex;
    align-items: center;
    gap: 6px;
    flex: none;
    padding: 4px 12px;
    font-size: var(--text-sm);
    color: var(--ink-2);
  }
  .large-name {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .large-scroll {
    flex: 1;
    min-height: 0;
    overflow: auto;
    display: flex;
    justify-content: center;
    padding: 8px 12px 16px;
  }
  .large-page {
    position: relative;
    flex: none;
    height: fit-content;
    box-shadow: 0 0 0 1px var(--line-strong);
  }
</style>
