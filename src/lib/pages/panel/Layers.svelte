<script lang="ts">
  /**
   * *Layers*, at the foot of the panel beside the pages, and always in view: all that lies on the
   * page of what is taken, or on the one in view, from front to back, each with its name and its
   * first words (`doing/layers.ts`). The list is the same whatever is taken there, which is marked in
   * it. A line takes its thing, however well hidden that is, and brings it into view, and shows where it is while it is
   * pointed at.
   *
   * What a design has on the page and was taken out of it alone is there last, grey, to be put back
   * (`boxes/on-pages.ts`).
   *
   * A line is dragged up or down to bring its thing in front of another or behind it, on that page
   * alone (`doing/pile.ts`).
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import { t } from '$lib/i18n';
  import { drag, dropTarget, startDrag, type DropEvent } from '$lib/ui/drag.svelte';
  import { takenOut } from '../boxes/on-pages';
  import { layersOf, outOf, type Layer, type OutLayer } from '../doing/layers';
  import type { Lent } from '../doing/lent';
  import { putInPile } from '../doing/pile';
  import { aroundOf } from '../snapping';
  import { nameOf } from '../told';
  import { same, type Way } from '../ways';
  import SmallImage from './SmallImage.svelte';
  import type { PanelState } from './state.svelte';

  interface Props {
    lent: Lent;
    state: PanelState;
    onkeys: () => void;
  }

  let { lent, state: panel, onkeys }: Props = $props();

  const { pages, taking, adjusting } = $derived(lent);
  const page = $derived(taking.all[0]?.page ?? lent.pageNow());

  /** So long a page is in view before it is asked what lies on it, in milliseconds. */
  const REST = 100;

  /** What lies there; what was shown stays until the map of the page has come, so that nothing blinks. */
  let layers = $state.raw<readonly Layer[]>([]);
  let out = $state.raw<readonly OutLayer[]>([]);
  let of = $state(0);
  $effect(() => {
    const [n, all, about] = [page, pages.pages, adjusting.about];
    // Nothing lies on a page where there are none.
    if (pages.hasNone) [layers, out, of] = [[], [], 0];
    if (panel.folded || !all[n - 1]) return;
    let gone = false;
    const read = async () => {
      const map = await pages.map(n);
      if (gone || !map) return;
      layers = layersOf(map, about);
      out = outOf(takenOut(lent.project, lent.at, all[n - 1], map), about);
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

  /** The boxes that are taken, or that which what is taken stands in. */
  const at = $derived(
    taking.all.flatMap(({ over, page, box }): Way[] => (!over && box ? [{ page, box }] : [])),
  );
  const isAt = (layer: Layer) => at.some((way) => same(way, layer.way));

  let list = $state<HTMLElement>();
  $effect(() => {
    void [at, layers];
    list?.querySelector('[aria-current="true"]')?.scrollIntoView?.({ block: 'nearest' });
  });

  function point(layer: Layer | null) {
    if (drag.payload) return;
    if (layer && !taking.all.some((way) => same(way, layer.way))) taking.next = layer.way;
    else taking.out();
  }
  function take(layer: Layer) {
    void taking.take(layer.way);
    if (layer.box) lent.show(layer.way.page, aroundOf(layer.box, layer.box.turn));
    onkeys();
  }

  // ---- a line dragged ----

  /** What a line is dragged as: only the list that it is of takes it. */
  const LINE = 'layer';
  /** Beside which line what is dragged would come, and whether under it, which is behind. */
  let beside = $state<{ name: string; behind: boolean } | null>(null);

  const dragged = (event: PointerEvent, layer: Layer) =>
    startDrag(event, () => ({ kind: LINE, data: { layer, list }, label: layer.name }));

  /** The line whose middle is nearest to the pointer. */
  function nearest({ y }: DropEvent) {
    let [found, least]: [typeof beside, number] = [null, Infinity];
    for (const line of list?.querySelectorAll<HTMLElement>('[data-layer]') ?? []) {
      const { top, height } = line.getBoundingClientRect();
      const under = y - (top + height / 2);
      if (Math.abs(under) >= least) continue;
      [found, least] = [{ name: line.dataset.layer!, behind: under > 0 }, Math.abs(under)];
    }
    return found;
  }
  function drop(event: DropEvent) {
    const to = nearest(event);
    const { layer } = event.payload.data as { layer: Layer };
    const { page, box } = layer.way;
    beside = null;
    if (!to || !box) return;
    take(layer);
    void putInPile(lent, page, box.name, to.name, to.behind);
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
    {#if !pages.hasNone}<span class="page">{nameOf({ page }, adjusting.about)}</span>{/if}
  </button>
  {#if !panel.folded}
    <div
      class="list"
      bind:this={list}
      use:dropTarget={{
        accepts: ({ kind, data }) => kind === LINE && (data as { list: unknown }).list === list,
        onover: (event) => (beside = event && nearest(event)),
        ondrop: drop,
      }}
    >
      {#each layers as layer (`${layer.way.box!.name} ${layer.way.box!.nth}`)}
        <button
          type="button"
          class="layer"
          class:over={beside?.name === layer.way.box!.name && !beside.behind}
          class:under={beside?.name === layer.way.box!.name && beside.behind}
          aria-current={isAt(layer)}
          data-layer={layer.way.box!.name}
          onmousedown={(event) => event.preventDefault()}
          onpointerdown={(event) => dragged(event, layer)}
          onpointerenter={() => point(layer)}
          onpointerleave={() => point(null)}
          onclick={() => take(layer)}
        >
          <SmallImage project={lent.project} box={layer.box!} />
          <span class="name">{layer.name}</span>
          {#if layer.words}<span class="words">{layer.words}</span>{/if}
        </button>
      {/each}
      {#each out as { of: box, name, words } (box.name)}
        <button
          type="button"
          class="layer out"
          data-taken-out={box.name}
          onmousedown={(event) => event.preventDefault()}
          onclick={() => {
            adjusting.change(box.back);
            onkeys();
          }}
        >
          <i></i>
          <span class="name">{name}</span>
          {#if words}<span class="words">{words}</span>{/if}
          <span class="back">{t('pages-put-back')}</span>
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
  /* The rows reach to the edges, where a ring outside them would be cut. */
  .head:focus-visible,
  .layer:focus-visible {
    outline-offset: -2px;
  }
  .layer {
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 0;
    padding: 3px 7px;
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
  /* Where what is dragged would come. */
  .layer.over {
    box-shadow: 0 -2px 0 var(--accent);
  }
  .layer.under {
    box-shadow: 0 2px 0 var(--accent);
  }
  .layer[aria-current='true'] {
    background: var(--accent-soft);
    color: var(--accent-strong);
    font-weight: 500;
  }
  .layer.out {
    color: var(--ink-4);
  }
  /* In the place of the small image of what is there. */
  .out i {
    flex: none;
    box-sizing: border-box;
    width: 26px;
    height: 26px;
    border: 1px dashed var(--line-strong);
    border-radius: 4px;
  }
  .back {
    flex: none;
    margin-inline-start: auto;
    color: var(--accent-strong);
    font-size: var(--text-xs);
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
