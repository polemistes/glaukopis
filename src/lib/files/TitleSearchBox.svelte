<script lang="ts">
  /**
   * The box at the head of the going-through that searches by title where
   * no number is found (record 0156), never ticked from the start; while it
   * searches, how far it has come and Stop.
   */
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import type { TitleSearch } from './searching.svelte';

  let {
    search,
    ontick,
    onuntick,
  }: { search: TitleSearch; ontick: () => void; onuntick: () => void } = $props();
</script>

<div class="box" data-title-search>
  <label class="check">
    <input
      type="checkbox"
      checked={search.on}
      onchange={(e) => (e.currentTarget.checked ? ontick() : onuntick())}
      data-title-search-box
    />
    <span>{t('files-going-search-titles')}</span>
  </label>
  {#if search.running}
    <div class="doing" aria-live="polite" data-title-searching>
      <Spinner size={14} />
      <span class="what">
        {#if search.progress && search.progress.name}
          {t('files-going-progress', {
            done: Math.min(search.progress.done + 1, search.progress.total),
            count: search.progress.total,
            name: search.progress.name,
          })}
        {:else}
          {t('files-going-searching')}
        {/if}
      </span>
      <Button size="sm" variant="ghost" disabled={search.stopping} onclick={() => search.stop()}
        >{t('files-going-stop')}</Button
      >
    </div>
  {/if}
</div>

<style>
  .box {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-top: var(--space-3);
  }
  .check {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
  }
  .check input {
    margin: 0;
    accent-color: var(--accent);
  }
  .doing {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .what {
    min-width: 0;
    overflow-wrap: anywhere;
  }
</style>
