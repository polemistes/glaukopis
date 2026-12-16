<script lang="ts">
  /**
   * The bar of a tie that is taken (sketch 26a), at its mark: over, the path
   * to it, the pages its words stand on and the tie; under that where its two
   * words are to stand, on the same page or on pages that face each other;
   * and Let go, which lets both halves go. Where its words do not stand so,
   * it says so under that, and why (step 28b). Placed as the bar of what is taken
   * is (`bar-place.ts`).
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Unlink from '@lucide/svelte/icons/unlink';
  import type { PageOf, Untied } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import { openMenu } from '$lib/ui/menu.svelte';
  import { barPlace, GAP, type Frame } from '../bar-place';
  import { pageName } from '../told';
  import type { Holds, Tie } from './ties';
  import type { Tying } from './tying.svelte';

  interface Props {
    tying: Tying;
    tie: Tie;
    /** Why it does not hold, where it does not. */
    unheld?: Untied['why'] | null;
    /** The pages its two words stand on, counted from 1; nought where one is not found. */
    pages: readonly number[];
    /** All pages, for their names. */
    labels: readonly PageOf[];
    /** Where its mark stands in what is scrolled. */
    mark: [number, number];
    view: Frame;
    onkeys: () => void;
  }

  let { tying, tie, unheld = null, pages, labels, mark, view, onkeys }: Props = $props();

  const HOLDS: readonly Holds[] = ['same', 'facing'];
  const holdsName = (holds: Holds) => t(holds === 'same' ? 'pages-tie-same' : 'pages-tie-facing');

  /** The pages of its words, each once, in their order. */
  const where = $derived.by(() => {
    const all = [...new Set(pages.filter((n) => n > 0))].sort((a, b) => a - b);
    const names = all.map((n) => pageName(labels, n));
    if (names.length === 2) return t('pages-pages-two', { first: names[0], second: names[1] });
    return names.length ? t('pages-page', { number: names[0] }) : '';
  });

  let size = $state({ width: 0, height: 0 });
  /** Under the mark, as the sketch has it, where there is room: the words it joins stand over it. */
  const place = $derived.by(() => {
    const of = { left: mark[0] - 11, top: mark[1] - 11, width: 22, height: 22 };
    const usual = barPlace(of, size, view);
    const under = of.top + of.height + GAP.of;
    const room = under + size.height <= view.top + view.height - GAP.view;
    return room && under >= view.top ? { ...usual, top: under, side: 'top' as const } : usual;
  });

  function holdsMenu(event: MouseEvent) {
    openMenu(
      event.currentTarget as HTMLElement,
      HOLDS.map((holds) => ({
        label: holdsName(holds),
        checked: tie.holds === holds,
        action: () => {
          tying.hold(holds);
          onkeys();
        },
      })),
    );
  }

  /** A press on a button leaves the keys with the pages. */
  function onmousedown(event: MouseEvent) {
    event.preventDefault();
  }
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<div
  class="bar"
  class:unseen={!size.width}
  role="toolbar"
  aria-label={t('pages-tie')}
  data-tie
  data-tie-bar={tie.id}
  style:left="{place.left}px"
  style:top="{place.top}px"
  bind:offsetWidth={size.width}
  bind:offsetHeight={size.height}
  {onmousedown}
>
  <div class="path">
    {#if where}
      <span class="step" data-step="pages">{where}</span>
      <ChevronRight size={11} aria-hidden="true" />
    {/if}
    <span class="step here" data-step="tie">{t('pages-tie')}</span>
  </div>
  <div class="row">
    <span class="name">{t('pages-tie-holds')}</span>
    <button
      type="button"
      class="tool where"
      aria-haspopup="menu"
      data-tie-holds={tie.holds}
      onclick={holdsMenu}
    >
      <span>{holdsName(tie.holds)}</span>
      <ChevronDown size={12} />
    </button>
    <span class="rule" role="separator"></span>
    <button
      type="button"
      class="tool"
      data-tie-let-go
      onclick={() => {
        tying.untie(tie);
        onkeys();
      }}
    >
      <Unlink size={13} />{t('pages-let-go')}
    </button>
  </div>
  {#if unheld}
    <p class="unheld" data-tie-unheld={unheld}>
      <span class="name">{t('pages-tie-unheld')}</span>
      {t(unheld === 'box' ? 'pages-tie-unheld-box' : 'pages-tie-unheld-ties')}
    </p>
  {/if}
  {#if place.side}
    <span class="point {place.side}" style:left="{place.point}px" aria-hidden="true"></span>
  {/if}
</div>

<style>
  .bar {
    position: absolute;
    z-index: 2;
    width: max-content;
    padding: 7px 12px 8px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    box-shadow: var(--shadow-2);
    color: var(--ink);
    font-size: var(--text-sm);
    cursor: default;
  }
  .unseen {
    visibility: hidden;
  }
  .path {
    display: flex;
    align-items: center;
    gap: 3px;
    color: var(--ink-4);
    font-size: var(--text-xs);
  }
  .step {
    padding: 1px 0;
    color: var(--ink-3);
    white-space: nowrap;
  }
  .here {
    color: var(--accent-strong);
    font-weight: 600;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 4px 10px;
    min-height: 26px;
    margin-top: 4px;
  }
  .name {
    font-weight: 600;
    white-space: nowrap;
  }
  .tool {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 24px;
    margin: 0 -6px;
    padding: 0 6px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    font: inherit;
    white-space: nowrap;
    cursor: pointer;
  }
  .tool:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .where {
    color: var(--ink);
    font-weight: 500;
  }
  .unheld {
    max-width: 320px;
    margin: 4px 0 0;
    color: var(--warn);
    line-height: 1.4;
  }
  .unheld .name {
    margin-right: 4px;
  }
  .rule {
    flex: none;
    width: 1px;
    height: 16px;
    background: var(--line);
  }
  .point {
    position: absolute;
    width: 10px;
    height: 10px;
    margin-left: -5px;
    border: solid var(--line-strong);
    border-width: 0 1px 1px 0;
    background: var(--paper-raised);
    transform: rotate(45deg);
  }
  .point.foot {
    bottom: -6px;
  }
  .point.top {
    top: -6px;
    transform: rotate(225deg);
  }
</style>
