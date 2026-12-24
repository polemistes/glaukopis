<script lang="ts">
  /**
   * What was adjusted by hand on a page, in the panel of the page, before its
   * settings: each that acts on the page, in plain
   * words, by what it was made at and what was said; pointed at, it is shown on
   * the page, and its arrow lets it go, one step of undo. Under them what does
   * nothing now, of the elements on the page, with why where that is known; and
   * under that the whole document, how many on how many pages, which lists them
   * all, page by page. Where there is nothing, nothing is said of it.
   */
  import ArrowLeft from '@lucide/svelte/icons/arrow-left';
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import Link from '@lucide/svelte/icons/link';
  import Link2Off from '@lucide/svelte/icons/link-2-off';
  import Pin from '@lucide/svelte/icons/pin';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import Type from '@lucide/svelte/icons/type';
  import type { PageMap } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import type { Adjusted } from '$lib/project/model/changing/designs';
  import { tooltip } from '$lib/ui/tooltip';
  import InStepHere from '../in-step/InStepHere.svelte';
  import { inStepOn } from '../in-step/in-step';
  import { pageName, type About } from '../told';
  import { told } from './said';
  import { tellingOf, type Why } from './telling.svelte';

  interface Props {
    /** The page that is taken, counted from 1. */
    page: number;
    about: About;
  }

  let { page, about }: Props = $props();

  const telling = tellingOf()!;
  const here = $derived(telling.on(page));
  const everywhere = $derived(telling.everywhere);
  /** The list is of the whole document, which has something. */
  const whole = $derived(telling.whole && everywhere.count > 0);

  /** The map of the page, for what does nothing now of the elements that stand on it. */
  let map = $state.raw<PageMap | null>(null);
  $effect(() => {
    void about.pages;
    const n = page;
    let gone = false;
    void telling.mapOf(n).then((had) => {
      if (!gone) map = had;
    });
    return () => (gone = true);
  });
  const asleep = $derived(telling.asleepOn(map ?? undefined));
  /** The texts in step all through that have a box on the page. */
  const inStep = $derived(inStepOn(about.project, about.at, map));

  /** Why each that does nothing does nothing, as it comes. */
  let whys = $state.raw<Record<string, Why | null>>({});
  $effect(() => {
    const [all, there] = [asleep, map];
    let gone = false;
    for (const one of all)
      void telling.why(one, there ?? undefined).then((why) => {
        if (!gone && why) whys = { ...whys, [one.id]: why };
      });
    return () => (gone = true);
  });

  /** Fixed at a value, and not asked to be more or less. */
  const isFixed = (one: Adjusted) =>
    Object.values(one.said).some((value) => typeof value === 'number');

  function point(n: number, one: Adjusted | null) {
    telling.pointed = one ? { page: n, one } : null;
  }
</script>

{#snippet item(n: number, one: Adjusted, sleeping = false)}
  {@const words = told(about, one)}
  {@const unheld = one.on === 'tie' ? telling.unheld(one.id) : null}
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <li
    class:sleeping
    class:pointed={telling.pointed?.one.id === one.id}
    data-adjusted={one.id}
    onpointerenter={() => !sleeping && point(n, one)}
    onpointerleave={() => point(n, null)}
  >
    <span class="icon" aria-hidden="true">
      {#if unheld}<Link2Off size={14} />{:else if one.on === 'tie'}<Link
          size={14}
        />{:else if isFixed(one)}<Pin size={14} />{:else}<Type size={14} />{/if}
    </span>
    <span class="what">
      <span class="of">
        {words.words ? t('pages-told-of', { what: words.what, words: words.words }) : words.what}
      </span>
      <span class="said">
        {words.said}{#if sleeping && whys[one.id]}{'. '}{t(
            `pages-told-asleep-${whys[one.id]}`,
          )}{/if}
      </span>
      {#if unheld}
        <span class="unheld" data-told-unheld={unheld}>
          {t('pages-tie-unheld')}: {t(
            unheld === 'box' ? 'pages-tie-unheld-box' : 'pages-tie-unheld-ties',
          )}
        </span>
      {/if}
    </span>
    <button
      type="button"
      class="go"
      aria-label={t('pages-let-go')}
      data-told-let-go={one.id}
      use:tooltip={{ text: t('pages-let-go'), side: 'left' }}
      onclick={() => telling.letGo(one)}
    >
      <RotateCcw size={14} />
    </button>
  </li>
{/snippet}

{#if here.length || inStep.length || asleep.length || everywhere.count}
  <section class="adjusted" data-told-list={whole ? 'whole' : 'page'}>
    {#if whole}
      <button
        type="button"
        class="link"
        data-told-this-page
        onclick={() => (telling.whole = false)}
      >
        <ArrowLeft size={14} />
        {t('pages-told-this-page')}
      </button>
      <h3>{t('pages-told-adjusted')}</h3>
      {#each everywhere.pages as { page: n, all } (n)}
        <button type="button" class="page" data-told-page={n} onclick={() => telling.goTo(n)}>
          {t('pages-page', { number: pageName(about.pages, n) })}
        </button>
        <ul>
          {#each all as one (one.id)}{@render item(n, one)}{/each}
        </ul>
      {/each}
    {:else}
      {#if here.length || inStep.length || everywhere.count}
        <h3>{t('pages-told-adjusted')}</h3>
      {/if}
      {#if here.length || inStep.length}
        <ul>
          {#each here as one (one.id)}{@render item(page, one)}{/each}
          <InStepHere {page} {about} all={inStep} />
        </ul>
      {/if}
      {#if asleep.length}
        <h3>{t('pages-told-asleep')}</h3>
        <ul>
          {#each asleep as one (one.id)}{@render item(page, one, true)}{/each}
        </ul>
      {/if}
      {#if everywhere.count}
        <button type="button" class="link" data-told-whole onclick={() => (telling.whole = true)}>
          {t('pages-told-whole', { count: everywhere.count, pages: everywhere.pages.length })}
          <ArrowRight size={14} />
        </button>
      {/if}
    {/if}
  </section>
{/if}

<style>
  .adjusted {
    margin: 0 0 12px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--line);
  }
  h3 {
    margin: 8px 0 4px;
    color: var(--ink-3);
    font-size: var(--text-xs);
    font-weight: 600;
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin: 0 -8px;
    padding: 6px 8px;
    border-radius: var(--radius-s);
  }
  li.pointed {
    background: var(--paper-hover);
  }
  .icon {
    flex: none;
    margin-top: 2px;
    color: var(--ink-3);
  }
  .what {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-width: 0;
  }
  .of {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .said {
    color: var(--ink-3);
    font-size: var(--text-xs);
  }
  .unheld {
    color: var(--warn);
    font-size: var(--text-xs);
  }
  .sleeping .of,
  .sleeping .icon {
    color: var(--ink-3);
  }
  .go {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    padding: 0;
    border: none;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  .go:hover {
    background: var(--paper-sunken);
    color: var(--ink);
  }
  .link,
  .page {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin: 8px 0 0;
    padding: 2px 0;
    border: none;
    background: none;
    color: var(--accent-strong);
    font: inherit;
    cursor: pointer;
  }
  .page {
    margin: 10px 0 0;
    color: var(--ink);
    font-weight: 600;
  }
  .link:hover,
  .page:hover {
    text-decoration: underline;
  }
</style>
