<script lang="ts">
  /**
   * *Layers*, at the foot of the panel beside the pages, and always in view: all that lies on the
   * page of what is taken, or on the one in view, from front to back, each with its name and its
   * first words (`doing/layers.ts`). The list is the same whatever is taken there, which is marked in
   * it. A line takes its thing, however well hidden that is, and shows where it is while it is
   * pointed at.
   *
   * A line is to be dragged up or down, to bring its thing further to the front or the back: that
   * comes with *Bring to front* and *Send to back*, and what holds the lines is a list for it.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import { t } from '$lib/i18n';
  import { layersOf, type Layer } from '../doing/layers';
  import type { Lent } from '../doing/actions';
  import { nameOf } from '../told';
  import { same } from '../ways';
  import type { PanelState } from './state.svelte';

  interface Props {
    lent: Lent;
    state: PanelState;
    onkeys: () => void;
  }

  let { lent, state: panel, onkeys }: Props = $props();

  const { pages, taking, adjusting } = $derived(lent);
  const page = $derived(taking.taken?.page ?? lent.pageNow());

  /** So long a page is in view before it is asked what lies on it, in milliseconds. */
  const REST = 100;

  /** What lies there; what was shown stays until the map of the page has come, so that nothing blinks. */
  let layers = $state.raw<readonly Layer[]>([]);
  let of = $state(0);
  $effect(() => {
    const [n, all, about] = [page, pages.pages, adjusting.about];
    if (panel.folded || !all[n - 1]) return;
    let gone = false;
    const read = async () => {
      const map = await pages.map(n);
      if (gone || !map) return;
      layers = layersOf(map, about);
      of = n;
    };
    // While a book is scrolled through, nothing is asked of the pages that are only passed.
    const resting = pages.mapNow(n) ? undefined : setTimeout(() => void read(), REST);
    if (resting === undefined) void read();
    return () => {
      gone = true;
      clearTimeout(resting);
    };
  });

  /** The box that is taken, or that what is taken stands in. */
  const at = $derived.by(() => {
    const way = taking.taken;
    return way && !way.over && way.box ? { page: way.page, box: way.box } : null;
  });

  let list = $state<HTMLElement>();
  $effect(() => {
    void [at, layers];
    list?.querySelector('[aria-current="true"]')?.scrollIntoView?.({ block: 'nearest' });
  });

  function point(layer: Layer | null) {
    if (layer && !same(layer.way, taking.taken)) taking.next = layer.way;
    else taking.out();
  }
  function take(layer: Layer) {
    void taking.take(layer.way);
    onkeys();
  }
</script>

<section class="layers" class:folded={panel.folded} data-layers={of}>
  <button
    type="button"
    class="head"
    aria-expanded={!panel.folded}
    data-layers-fold
    onclick={() => (panel.folded = !panel.folded)}
  >
    <span class="title">{t('doing-layers')}</span>
    <ChevronDown size={14} aria-hidden="true" />
    <span class="page">{nameOf({ page }, adjusting.about)}</span>
  </button>
  {#if !panel.folded}
    <div class="list" bind:this={list}>
      {#each layers as layer (`${layer.way.box!.name} ${layer.way.box!.nth}`)}
        <button
          type="button"
          class="layer"
          aria-current={same(layer.way, at)}
          data-layer={layer.way.box!.name}
          onmousedown={(event) => event.preventDefault()}
          onpointerenter={() => point(layer)}
          onpointerleave={() => point(null)}
          onclick={() => take(layer)}
        >
          <span class="name">{layer.name}</span>
          {#if layer.words}<span class="words">{layer.words}</span>{/if}
        </button>
      {/each}
    </div>
  {/if}
</section>

<style>
  .layers {
    display: flex;
    flex: none;
    flex-direction: column;
    max-height: 40%;
    border-top: 1px solid var(--line-strong);
  }
  .head {
    display: flex;
    flex: none;
    align-items: center;
    gap: 4px;
    padding: 8px 16px 6px;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .head :global(svg) {
    color: var(--ink-3);
    transition: transform var(--fast) var(--ease);
  }
  .folded .head :global(svg) {
    transform: rotate(-90deg);
  }
  .title {
    font-weight: 600;
  }
  .page {
    margin-inline-start: auto;
    color: var(--ink-3);
  }
  .list {
    display: grid;
    gap: 1px;
    min-height: 0;
    padding: 0 9px 9px;
    overflow-x: hidden;
    overflow-y: auto;
  }
  .layer {
    display: flex;
    align-items: baseline;
    gap: 8px;
    min-width: 0;
    padding: 5px 7px;
    border: 0;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink-2);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .layer:hover {
    background: var(--paper-hover);
  }
  .layer[aria-current='true'] {
    background: var(--accent-soft);
    color: var(--accent-strong);
    font-weight: 500;
  }
  .name {
    flex: none;
  }
  .words {
    min-width: 0;
    overflow: hidden;
    color: var(--ink-3);
    font-weight: 400;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
