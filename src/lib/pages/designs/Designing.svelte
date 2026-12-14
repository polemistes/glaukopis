<script lang="ts">
  /**
   * What is drawn over the pages of the designs of pages (the plan of the
   * new typesetting, step 20, sketches 15 and 25a). The page as a design that
   * is pointed at would make it, in the place of the page until the pointer
   * leaves the design. And on a page laid by hand, each box that waits to be
   * told what it contains, as those of a design chosen for it do, as a dashed
   * frame with *Choose an element* in it: pressed, the box is taken and what
   * it contains is chosen in its bar (`boxes/Contains.svelte`); an element
   * dragged onto it from the list is given to it as to any box
   * (`through/dropping.ts`), since the frame takes nothing that is dragged.
   *
   * It stands in what is scrolled, over the pages; only the words in a frame
   * take the pointer, and not while something is dragged, which the page
   * under them is to take. Only the pages that are drawn are looked at.
   */
  import { tick } from 'svelte';
  import type { MapBox, PageMap } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import { drag } from '$lib/ui/drag.svelte';
  import { drawn } from '../drawn';
  import type { Laid } from '../laid';
  import { designsHere } from './designs.svelte';
  import { waitingIn } from './designs';

  interface Props {
    laid: Laid;
    /** So many pixels a point is shown as. */
    scale: number;
    /** The pages that are drawn, by their numbers. */
    drawnPages: readonly number[];
  }

  let { laid, scale, drawnPages }: Props = $props();

  const designs = designsHere();

  // ---- the page made by a design that is pointed at ----

  const instead = $derived.by(() => {
    const made = designs?.instead;
    const i = made ? made.page - 1 : -1;
    const of = designs?.pages.pages[i];
    if (!made || !of || laid.lefts[i] === undefined) return null;
    const [across, down] = [laid.widths[i] / of.width, laid.heights[i] / of.height];
    return {
      svg: made.svg,
      name: made.name,
      left: laid.lefts[i],
      top: laid.tops[i],
      width: made.width * across,
      height: made.height * down,
    };
  });

  // ---- boxes that wait to be told what they contain ----

  /** The maps of the pages laid by hand that are drawn, as far as they have come. */
  let maps = $state.raw<ReadonlyMap<number, PageMap>>(new Map());
  $effect(() => {
    const pages = designs?.pages;
    if (!pages) return;
    const own = drawnPages.filter((n) => pages.pages[n - 1]?.laid?.own);
    const made = pages.pages;
    void Promise.all(own.map((n) => pages.map(n))).then((came) => {
      if (pages.pages !== made) return;
      maps = new Map(came.flatMap((map, i) => (map ? [[own[i], map] as const] : [])));
    });
  });

  const waiting = $derived(
    [...maps].flatMap(([page, map]) =>
      waitingIn(map).map(({ box, nth }) => ({
        page,
        box,
        nth,
        design: map.design,
        left: laid.lefts[page - 1] + box.x * scale,
        top: laid.tops[page - 1] + box.y * scale,
      })),
    ),
  );

  /**
   * The box is taken, and what it contains is chosen in its bar, for this
   * page alone: a design is chosen for pages that each contain their own.
   */
  async function choose(page: number, box: MapBox, nth: number, design: string | undefined) {
    if (!designs) return;
    const { taking, adjusting } = designs;
    taking.take({ page, box: { name: box.name, nth } });
    // The bar comes once what is taken is read, and with it where it can hold and what the box contains.
    let alone = false;
    for (let i = 0; i < 90; i++) {
      await tick();
      if (!alone) {
        const place = adjusting.places.find((p) => p.at === 'everywhere' && p.of === design);
        if (place) {
          adjusting.choose(place);
          alone = true;
        }
      }
      const face = document.querySelector<HTMLButtonElement>(
        '[data-taken-bar] [data-contains] button[aria-haspopup]',
      );
      if (face && alone) {
        if (face.getAttribute('aria-expanded') !== 'true') face.click();
        return;
      }
      await new Promise((go) => requestAnimationFrame(go));
    }
  }
</script>

{#if instead}
  <div
    class="instead"
    data-design-instead={instead.name}
    style:left="{instead.left}px"
    style:top="{instead.top}px"
    style:width="{instead.width}px"
    style:height="{instead.height}px"
  >
    <canvas
      aria-hidden="true"
      use:drawn={{ svg: instead.svg, width: instead.width, height: instead.height }}
    ></canvas>
  </div>
{/if}
{#each waiting as one (`${one.page} ${one.box.name} ${one.nth}`)}
  <div
    class="waits"
    data-waits={one.box.name}
    data-waits-page={one.page}
    style:left="{one.left}px"
    style:top="{one.top}px"
    style:width="{one.box.width * scale}px"
    style:height="{one.box.height * scale}px"
  >
    <button
      type="button"
      data-choose-element
      class:dragged={!!drag.payload}
      onclick={(event) => {
        event.stopPropagation();
        void choose(one.page, one.box, one.nth, one.design);
      }}>{t('pages-design-choose-element')}</button
    >
  </div>
{/each}

<style>
  .instead {
    position: absolute;
    z-index: 1;
    background: #fff;
    box-shadow: var(--shadow-2);
    outline: 2px solid var(--accent);
    pointer-events: none;
  }
  .instead canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
  .waits {
    position: absolute;
    display: grid;
    place-items: center;
    box-sizing: border-box;
    border: 1px dashed var(--ink-4);
    pointer-events: none;
  }
  .waits button {
    max-width: 90%;
    padding: 4px 8px;
    border: none;
    border-radius: var(--radius-s);
    background: none;
    color: var(--accent-strong);
    font: inherit;
    font-size: var(--text-md);
    text-align: center;
    cursor: pointer;
    pointer-events: auto;
  }
  .waits button.dragged {
    pointer-events: none;
  }
  .waits button:hover {
    background: var(--accent-soft);
  }
</style>
