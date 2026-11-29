<script lang="ts">
  /**
   * What is known of a snippet, as plain lists under it
   * (`docs/plans/snippets-and-stacks.md`, *What is known of a snippet*):
   * *From*, its sources, each as the window of a source shows it and opened
   * in that window by a press, with a source added there, and where a text
   * reads otherwise than when it was collected, how it read then with *Bring
   * back*; and *About*, when
   * it was collected, the way it came and the rest of what is known, each a
   * name and a value, nothing explained. Under an image they stand open;
   * under a text they are folded until they are opened.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Plus from '@lucide/svelte/icons/plus';
  import { untrack } from 'svelte';
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import type { SnippetTree } from './tree/snippets.svelte';
  import type { SnippetRecord, Source } from './model/types';
  import { aboutLines, chipsOf } from './page.svelte';
  import SourceDialog from './SourceDialog.svelte';
  import { sourceLabel, sourceLines } from './sources';

  interface Props {
    notebook: SnippetTree;
    snippet: SnippetRecord;
    /** Whether the lists stand folded until they are opened. */
    folded?: boolean;
  }

  let { notebook, snippet, folded = false }: Props = $props();

  let fromOpen = $state(untrack(() => !folded));
  let aboutOpen = $state(untrack(() => !folded));
  /** The source whose window is open: one pressed, or none for a source to be added. */
  let opened = $state<{ source: Source | null } | null>(null);

  const sources = $derived(chipsOf(notebook, snippet));
  /** Where a text reads otherwise than when it was collected: how it read then. */
  const changed = $derived(notebook.changedFromFirst(snippet.id) ? snippet.first : null);
  const about = $derived(aboutLines(snippet));
</script>

<section class="facts" aria-label={t('notebook-from')} data-snippet-from>
  <div class="head">
    <button
      type="button"
      class="fold"
      aria-expanded={fromOpen}
      data-from-fold
      onclick={() => (fromOpen = !fromOpen)}
    >
      {#if fromOpen}<ChevronDown size={14} />{:else}<ChevronRight size={14} />{/if}
      <span class="overline">{t('notebook-from')}</span>
      {#if !fromOpen && sources.length}<span class="count">{sources.length}</span>{/if}
    </button>
    {#if fromOpen}
      <IconButton
        label={t('notebook-source-add')}
        size="sm"
        data-source-add
        onclick={() => (opened = { source: null })}
      >
        <Plus size={14} />
      </IconButton>
    {/if}
  </div>
  {#if fromOpen}
    {#each sources as chip (chip.id ?? '')}
      <button
        type="button"
        class="source"
        class:wanting={!chip.source}
        data-source={chip.id ?? 'none'}
        onclick={() => (opened = { source: chip.source })}
      >
        {#if chip.source}
          <dl>
            {#each sourceLines(chip.source) as line, i (i)}
              <dt>{line.name}</dt>
              <dd>{line.value}</dd>
            {/each}
          </dl>
        {:else}
          {sourceLabel(null)}
        {/if}
      </button>
    {/each}
    {#if changed !== null}
      <div class="first" data-first-changed>
        <p class="said">{t('notebook-source-changed')}</p>
        <p class="then">{changed}</p>
        <Button
          size="sm"
          variant="ghost"
          data-bring-back
          onclick={() => notebook.bringBackFirst(snippet.id)}
        >
          {t('notebook-source-bring-back')}
        </Button>
      </div>
    {/if}
  {/if}
</section>

<section class="facts" aria-label={t('notebook-about')} data-snippet-about>
  <div class="head">
    <button
      type="button"
      class="fold"
      aria-expanded={aboutOpen}
      data-about-fold
      onclick={() => (aboutOpen = !aboutOpen)}
    >
      {#if aboutOpen}<ChevronDown size={14} />{:else}<ChevronRight size={14} />{/if}
      <span class="overline">{t('notebook-about')}</span>
    </button>
  </div>
  {#if aboutOpen}
    <dl class="about">
      {#each about as line, i (i)}
        <dt>{line.name}</dt>
        <dd data-about-line>{line.value}</dd>
      {/each}
    </dl>
  {/if}
</section>

{#if opened}
  <SourceDialog
    {notebook}
    snippet={snippet.id}
    source={opened.source}
    onclose={() => (opened = null)}
  />
{/if}

<style>
  .facts {
    margin-top: 16px;
    padding-top: 10px;
    border-top: 1px solid var(--line);
  }
  .head {
    display: flex;
    align-items: center;
    gap: 4px;
    min-height: 26px;
  }
  .fold {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 4px 2px 0;
    border: none;
    background: none;
    color: var(--ink-3);
    font: inherit;
    cursor: pointer;
  }
  .fold:hover {
    color: var(--ink);
  }
  .count {
    font-size: var(--text-xs);
    color: var(--ink-4);
  }
  .source {
    display: block;
    width: 100%;
    margin-top: 6px;
    padding: 6px 10px;
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    color: var(--ink-2);
    font: inherit;
    font-size: var(--text-sm);
    text-align: left;
    cursor: pointer;
  }
  .source:hover {
    border-color: var(--accent);
  }
  .source.wanting {
    color: var(--warn);
  }
  .first {
    margin-top: 8px;
    padding: 8px 10px;
    border-radius: var(--radius-s);
    background: var(--paper-sunken);
    font-size: var(--text-sm);
  }
  .said {
    margin: 0;
    color: var(--ink-3);
  }
  .then {
    margin: 4px 0;
    font-family: var(--font-text);
    white-space: pre-line;
    overflow-wrap: anywhere;
    color: var(--ink-2);
  }
  dl {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: 2px 12px;
    margin: 0;
    font-size: var(--text-sm);
  }
  dl.about {
    margin-top: 6px;
  }
  dt {
    color: var(--ink-3);
  }
  dd {
    margin: 0;
    min-width: 0;
    color: var(--ink-2);
    overflow-wrap: anywhere;
  }
</style>
