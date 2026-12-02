<script lang="ts">
  /**
   * The inside of a line of a snippet or a stack (`line.ts`): a stack's
   * sign, or a small picture; its name or first words; how many a stack
   * holds; and, where it lies on the surface itself, Lucide's
   * *arrow-up-right*. Whoever draws the line draws its row round it.
   */
  import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
  import Layers from '@lucide/svelte/icons/layers';
  import Thumb from '$lib/files/Thumb.svelte';
  import { languages, t } from '$lib/i18n';
  import type { LineShown } from './line';

  interface Props {
    line: LineShown;
    /** What a stack without a name is called. */
    nameless?: string;
    /** It lies on the surface itself: marked. */
    lies?: boolean;
  }

  let { line, nameless, lies = false }: Props = $props();
</script>

{#if line.stack}
  <Layers size={13} />
{:else if line.picture}
  <span class="small"
    ><Thumb hash={line.picture.hash} extension={line.picture.extension} small /></span
  >
{/if}
<span class="words">{line.words || (line.stack && nameless) || t('project-untitled')}</span>
{#if line.stack}<span class="count">{line.count.toLocaleString(languages.current)}</span>{/if}
{#if lies}
  <span
    class="lies"
    role="img"
    aria-label={t('surface-lies-on')}
    title={t('surface-lies-on')}
    data-lies-on><ArrowUpRight size={13} /></span
  >
{/if}

<style>
  .small {
    flex: none;
    width: 22px;
    height: 22px;
  }
  .words {
    flex: 1;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .count {
    flex: none;
    padding: 0 6px;
    border-radius: 9px;
    background: var(--paper-sunken);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    color: var(--ink-3);
  }
  .lies {
    display: inline-flex;
    flex: none;
  }
</style>
