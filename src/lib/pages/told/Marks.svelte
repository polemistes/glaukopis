<script lang="ts">
  /**
   * The marks on one page: a red sign at the corner of a box whose text has no more
   * room, pressed for another box that it goes on in (`through/going-on.ts`); a small
   * sign in the colour of a warning beside what else is full and beside what no longer
   * fits, pressed for its words; what is
   * told whose words are shown, outlined; and what was adjusted by hand that is
   * pointed at in the list, outlined as what is taken is. Nothing of it is
   * printed. Drawn in the page, and only for a page that is in view.
   */
  import Plus from '@lucide/svelte/icons/plus';
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
  import type { PageMap, PageOf } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import type { Pages } from '../pages.svelte';
  import { goesOn } from '../through/going-on';
  import type { Area } from '../ways';
  import { adjustedArea, troubleArea } from './areas';
  import type { Telling } from './telling.svelte';
  import { goesOnFrom, keyOf, wordsOf, type Told } from './troubles';
  import type { About } from '../told';

  interface Props {
    telling: Telling;
    pages: Pages;
    about: About;
    /** The page, counted from 1. */
    n: number;
    size: PageOf;
    scale: number;
  }

  let { telling, pages, about, n, size, scale }: Props = $props();

  const here = $derived(telling.byPage.get(n) ?? []);
  const pointed = $derived(telling.pointed?.page === n ? telling.pointed.one : null);

  /** The map of the page, had where something is to be shown on it. */
  let map = $state.raw<PageMap | null>(null);
  $effect(() => {
    void pages.pages;
    if (!here.length && !pointed) return;
    const now = pages.mapNow(n);
    if (now) {
      map = now;
      return;
    }
    let gone = false;
    void pages.map(n).then((had) => {
      if (!gone) map = had;
    });
    return () => (gone = true);
  });

  /** It is a text that is left over, and can go on in another box. */
  const isOnward = (map: PageMap, one: Told) =>
    one.kind === 'over' &&
    goesOnFrom(one) &&
    !!goesOn(map.boxes.find((box) => box.name === one.box));

  /** What had no room may stand under the foot of its page, where nothing is told of it. */
  const isOnPage = ({ x, y, width, height }: Area) =>
    x < size.width && y < size.height && x + width > 0 && y + height > 0;

  const marks = $derived(
    map && map.number === n
      ? here.flatMap((one) => {
          const area = troubleArea(map!, one);
          return area && isOnPage(area)
            ? [{ one, area, key: keyOf(one), onward: isOnward(map!, one) }]
            : [];
        })
      : [],
  );
  const shownKey = $derived(telling.shown ? keyOf(telling.shown) : null);
  const outlined = $derived(pointed && map ? adjustedArea(map, size, pointed) : null);

  /** Where the mark stands: in the corner at the foot of a box that is full, and at the right of what no longer fits. */
  function markAt(kind: Told['kind'], area: Area) {
    const right = (area.x + area.width) * scale;
    if (kind === 'over') return { left: right - 22, top: (area.y + area.height) * scale - 22 };
    return { left: Math.min(right + 4, size.width * scale - 20), top: area.y * scale };
  }
</script>

{#each marks as { one, area, key, onward } (key)}
  {@const at = markAt(one.kind, area)}
  {#if onward && one.kind === 'over'}
    <button
      type="button"
      class="onward"
      style:left="{(area.x + area.width) * scale - 10}px"
      style:top="{(area.y + area.height) * scale - 10}px"
      aria-label="{t('doing-go-on')}. {wordsOf(about, one)}"
      data-go-on={one.box}
      onclick={(event) => {
        event.stopPropagation();
        void telling.goOn(one);
      }}
    >
      <Plus size={13} strokeWidth={2.5} />
    </button>
  {:else}
    {#if key === shownKey}
      <div
        class="outline"
        style:left="{area.x * scale - 2}px"
        style:top="{area.y * scale - 2}px"
        style:width="{area.width * scale + 4}px"
        style:height="{area.height * scale + 4}px"
        aria-hidden="true"
      ></div>
    {/if}
    <button
      type="button"
      class="mark"
      class:on={key === shownKey}
      style:left="{at.left}px"
      style:top="{at.top}px"
      aria-label={wordsOf(about, one)}
      aria-expanded={key === shownKey}
      data-told-mark={one.kind === 'broken' ? one.rule : one.kind}
      onclick={(event) => {
        event.stopPropagation();
        telling.press(one);
      }}
    >
      <TriangleAlert size={12} />
    </button>
  {/if}
{/each}
{#if outlined}
  <div
    class="pointed"
    data-told-pointed
    style:left="{outlined.x * scale - 2}px"
    style:top="{outlined.y * scale - 1}px"
    style:width="{outlined.width * scale + 4}px"
    style:height="{outlined.height * scale + 2}px"
    aria-hidden="true"
  ></div>
{/if}

<style>
  .mark {
    position: absolute;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    padding: 0;
    border: 1px solid color-mix(in srgb, var(--warn) 55%, transparent);
    border-radius: var(--radius-s);
    background: color-mix(in srgb, var(--warn) 14%, #fff);
    color: var(--warn);
    cursor: pointer;
  }
  .mark:hover,
  .mark.on {
    background: color-mix(in srgb, var(--warn) 26%, #fff);
  }
  /* Half within the box and half without, as the corner that it stands on. */
  .onward {
    position: absolute;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    padding: 0;
    border: 1px solid #fff;
    border-radius: 3px;
    background: #b0412f;
    color: #fff;
    cursor: pointer;
  }
  .onward:hover {
    background: #96301f;
  }
  .outline {
    position: absolute;
    border: 1px solid var(--warn);
    border-radius: 3px;
    background: color-mix(in srgb, var(--warn) 10%, transparent);
    pointer-events: none;
  }
  /* As what is taken is outlined (`Marked.svelte`). */
  .pointed {
    position: absolute;
    border: 1.5px solid var(--accent);
    border-radius: 3px;
    background: color-mix(in srgb, var(--accent) 8%, transparent);
    pointer-events: none;
  }
</style>
