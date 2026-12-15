<script lang="ts">
  /**
   * What was done since the pages were kept (sketch 12): a card beside the
   * pages while they are kept, with a line for each paragraph that was given
   * a line, by its page, and for the pages that moved all the same, or that
   * none did. A line that is pressed goes to its place; one that is pointed
   * at has its paragraph marked more strongly on its page. Its title folds it
   * away and opens it again.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import CircleCheck from '@lucide/svelte/icons/circle-check';
  import MoveDown from '@lucide/svelte/icons/move-down';
  import { t } from '$lib/i18n';
  import type { KeptLine } from './kept';

  interface Props {
    lines: readonly KeptLine[];
    /** A line is pressed: its place is gone to. */
    onpress: (line: KeptLine) => void;
    /** A line is pointed at, or none is. */
    onpoint: (line: KeptLine | null) => void;
  }

  let { lines, onpress, onpoint }: Props = $props();

  let folded = $state(false);
</script>

<section class="kept" aria-label={t('pages-kept-since')} data-pages-kept>
  <button
    type="button"
    class="title"
    aria-expanded={!folded}
    onclick={() => (folded = !folded)}
  >
    {#if folded}<ChevronRight size={13} />{:else}<ChevronDown size={13} />{/if}
    <span>{t('pages-kept-since')}</span>
  </button>
  {#if !folded}
    <ul>
      {#each lines as line, i (i)}
        <li>
          {#if line.kind === 'still'}
            <p class="line" data-kept-line="still">
              <span class="sign"><CircleCheck size={14} /></span>
              <span>{line.words}</span>
            </p>
          {:else}
            <button
              type="button"
              class="line"
              data-kept-line={line.kind}
              onclick={() => onpress(line)}
              onpointerenter={() => onpoint(line)}
              onpointerleave={() => onpoint(null)}
              onfocus={() => onpoint(line)}
              onblur={() => onpoint(null)}
            >
              {#if line.kind === 'given'}
                <span class="sign"><span class="swatch"></span></span>
              {:else}
                <span class="sign moved"><MoveDown size={14} /></span>
              {/if}
              <span>{line.words}</span>
            </button>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  .kept {
    width: 260px;
    min-height: 0;
    overflow-y: auto;
    padding: 6px;
    border: 1px solid var(--line);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    box-shadow: var(--shadow-2);
    font-size: var(--text-sm);
    line-height: 1.4;
    color: var(--ink);
  }
  .title {
    display: flex;
    align-items: center;
    gap: 4px;
    width: 100%;
    padding: 4px 6px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink);
    font: inherit;
    font-weight: 600;
    text-align: left;
    cursor: pointer;
  }
  .title:hover {
    background: var(--paper-hover);
  }
  ul {
    margin: 2px 0 0;
    padding: 0;
    list-style: none;
  }
  .line {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    width: 100%;
    margin: 0;
    padding: 5px 6px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink);
    font: inherit;
    text-align: left;
  }
  button.line {
    cursor: pointer;
  }
  button.line:hover,
  button.line:focus-visible {
    background: var(--accent-soft);
    outline: none;
  }
  p.line {
    color: var(--ink-2);
  }
  .sign {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 14px;
    height: 1.4em;
    color: var(--ink-2);
  }
  .sign.moved {
    color: var(--warn);
  }
  /* The colour the paragraph has on its page. */
  .swatch {
    width: 12px;
    height: 12px;
    border-radius: 2px;
    background: color-mix(in srgb, var(--accent) 22%, var(--paper-raised));
  }
</style>
