<script lang="ts">
  /** A work in a line, as the windows that give files to references show it: who, when, what. */
  import type { SummaryLite } from '$lib/api/library';
  import { t } from '$lib/i18n';

  let { summary }: { summary: SummaryLite } = $props();
</script>

<div class="work selectable" data-work>
  <span class="authors">{summary.authors || '—'}</span>
  {#if summary.year}<span class="year">{summary.year}</span>{/if}
  <span class="serif title">{summary.title || t('library-untitled')}</span>
</div>

<style>
  .work {
    display: flex;
    flex-wrap: wrap;
    gap: 0 8px;
    line-height: 1.45;
  }
  .authors {
    font-weight: 550;
  }
  .year,
  .title {
    color: var(--ink-2);
  }
</style>
