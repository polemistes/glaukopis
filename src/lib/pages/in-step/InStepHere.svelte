<script lang="ts">
  /**
   * Among what was adjusted by hand on a page: the texts kept in step all
   * through that have a box there, each pair once, *In step with The speech*,
   * with the ways it is in step by; and that it does not hold there, with why,
   * where that is so. Pointed at, the boxes of both are shown on
   * the page; the arrow lets both halves go, one step of undo.
   */
  import Link from '@lucide/svelte/icons/link';
  import Link2Off from '@lucide/svelte/icons/link-2-off';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import { t } from '$lib/i18n';
  import { tooltip } from '$lib/ui/tooltip';
  import { elementName, type About } from '../told';
  import { tellingOf } from '../told/telling.svelte';
  import Unheld from '../told/Unheld.svelte';
  import { waysTold, type InStepHere } from './in-step';

  interface Props {
    /** The page that they are told of, counted from 1. */
    page: number;
    about: About;
    /** The pairs that are told of there. */
    all: readonly InStepHere[];
  }

  let { page, about, all }: Props = $props();

  const telling = tellingOf()!;

  /** The half in the element told of, as the document has it. */
  const halfOf = (one: InStepHere) =>
    about.project.adjustedIn(one.element).find((half) => half.id === one.halves[0]) ?? null;

  function point(one: InStepHere | null) {
    const half = one && halfOf(one);
    telling.pointed = half ? { page, one: half } : null;
  }
</script>

{#each all as one (one.tie)}
  {@const unheld = telling.outOfStep(one.halves[0], page)}
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <li
    class:pointed={telling.pointed?.one.id === one.halves[0]}
    data-adjusted={one.halves[0]}
    data-in-step-told={one.with}
    onpointerenter={() => point(one)}
    onpointerleave={() => point(null)}
  >
    <span class="icon" aria-hidden="true">
      {#if unheld}<Link2Off size={14} />{:else}<Link size={14} />{/if}
    </span>
    <span class="what">
      <span class="of">{t('pages-in-step-with', { name: elementName(about, one.with) })}</span>
      <span class="said">
        {t('pages-in-step-told', {
          name: elementName(about, one.element),
          ways: waysTold(one.ways),
        })}
      </span>
      {#if unheld}<Unheld why={unheld} />{/if}
    </span>
    <button
      type="button"
      class="go"
      aria-label={t('pages-let-go')}
      data-told-let-go={one.halves[0]}
      use:tooltip={{ text: t('pages-let-go'), side: 'left' }}
      onclick={() => {
        const half = halfOf(one);
        if (half) telling.letGo(half);
      }}
    >
      <RotateCcw size={14} />
    </button>
  </li>
{/each}

<style>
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
</style>
