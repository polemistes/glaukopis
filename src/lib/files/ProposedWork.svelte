<script lang="ts">
  /**
   * One work proposed for a file, as the going-through and the finding of
   * one file show it (record 0156): where it is from and why, and the
   * work; the words sent where a search in words found it. What stands in
   * place of the work, a list to choose among several, is given as children.
   */
  import type { Snippet } from 'svelte';
  import { t } from '$lib/i18n';
  import { reasonWords } from '$lib/library/format';
  import { bySearch, type Proposed } from './proposed';
  import WorkLine from './WorkLine.svelte';

  let {
    proposed,
    searched = null,
    children,
  }: {
    proposed: Proposed;
    /** The words sent, shown where a search in words found it. */
    searched?: string | null;
    children?: Snippet;
  } = $props();

  const summary = $derived(proposed.kind === 'library' ? proposed.match.summary : proposed.summary);

  const head = $derived.by(() => {
    if (proposed.kind === 'library') {
      const m = proposed.match;
      const certainty =
        m.certainty === 'certain' ? t('files-going-certain') : t('files-going-probable');
      return `${t('library-in-library')} · ${certainty} · ${reasonWords(m.reasons)}`;
    }
    if (!proposed.source) return t('files-going-lookup', { origin: proposed.candidate.origin });
    return proposed.reasons.includes('words')
      ? t('files-proposed-words', { source: proposed.source })
      : t('files-proposed-searched', { source: proposed.source });
  });
</script>

<div class="overline" data-reasons>{head}</div>
{#if children}
  {@render children()}
{:else}
  <WorkLine {summary} />
{/if}
{#if searched && bySearch(proposed)}
  <div class="sent selectable" data-sent>{t('files-proposed-sent', { words: searched })}</div>
{/if}

<style>
  .overline {
    margin-bottom: 2px;
  }
  .sent {
    margin-top: 2px;
    color: var(--ink-3);
    font-size: var(--text-sm);
    overflow-wrap: anywhere;
  }
</style>
