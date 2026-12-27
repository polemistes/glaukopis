<script lang="ts">
  /**
   * Many PDFs made smaller together: the three choices, one for all, and under
   * them each PDF with what it would come to, the most to gain first, those
   * with little to gain and those that could not be read folded away, and the
   * sum of those ticked at the foot (`smaller-many.svelte.ts`). Only the rows
   * in view are drawn.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import { t } from '$lib/i18n';
  import { fileSize } from '$lib/references/format';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import FixedRows from '$lib/ui/FixedRows.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { rowKey, smallerSum, type SmallerRow } from './many-pdfs';
  import SmallerChoices from './SmallerChoices.svelte';
  import { smallerMany } from './smaller-many.svelte';
  import type { Choices } from './smaller.svelte';

  /** The height of a row of the list, in pixels. */
  const ROW = 30;
  /** The most the list stands high before it scrolls. */
  const MOST = 300;

  const count = $derived(smallerMany.asking?.count ?? 0);
  const rows = $derived(smallerMany.rows);
  const ticked = $derived(smallerMany.ticked);
  const going = $derived(smallerMany.going);
  const sum = $derived(smallerSum(smallerMany.files, ticked));
  const told = $derived(smallerMany.files.filter((f) => f.answer.state !== 'waiting').length);

  const choose = (change: Partial<Choices>) => smallerMany.choose(change);
</script>

{#snippet row(item: SmallerRow)}
  {#if item.kind === 'fold'}
    <button
      class="fold"
      type="button"
      style:height="{ROW}px"
      data-many-fold={item.fold}
      aria-expanded={item.open}
      onclick={() => smallerMany.unfold(item.fold)}
    >
      {#if item.open}<ChevronDown size={14} />{:else}<ChevronRight size={14} />{/if}
      {item.fold === 'little'
        ? t('files-smaller-many-little', { count: item.count })
        : t('files-many-failed', { count: item.count })}
    </button>
  {:else}
    {@const file = item.file}
    {@const answer = file.answer}
    <label
      class="file"
      class:in-fold={item.inFold}
      style:height="{ROW}px"
      data-many-row={file.hash}
      title={file.name}
    >
      <input
        type="checkbox"
        disabled={answer.state !== 'told'}
        checked={answer.state === 'told' && ticked.has(file.hash)}
        onchange={() => smallerMany.toggle(file.hash)}
      />
      <span class="name">{file.name}</span>
      <span class="comes" class:quiet={answer.state !== 'told'}>
        {#if answer.state === 'told'}
          {answer.value.images === 0
            ? t('files-smaller-many-no-images')
            : t('files-smaller-many-row', {
                before: fileSize(answer.value.before),
                after: fileSize(Math.min(answer.value.about, answer.value.before)),
              })}
        {:else if answer.state === 'failed'}
          <span class="failed" title={answer.message}>{answer.message}</span>
        {:else if going}
          <Spinner size={12} />
        {:else}
          {t('files-smaller-many-not-tried')}
        {/if}
      </span>
    </label>
  {/if}
{/snippet}

<Dialog
  open
  title={t('files-smaller-many-title', { count })}
  subtitle={t('files-many-beside')}
  width={600}
  onclose={() => smallerMany.close()}
  written={false}
>
  <div class="body" data-smaller-many>
    <SmallerChoices choices={smallerMany.choices} {choose} />
    <div class="list" style:height="{Math.min(rows.length * ROW, MOST) + 2}px">
      <FixedRows
        items={rows}
        rowHeight={ROW}
        key={rowKey}
        {row}
        aria-label={t('files-smaller-many-title', { count })}
      />
    </div>
    <div class="status" role="status" data-many-status>
      {#if going}
        <Spinner size={14} />
        <span class="quiet line">
          {t('files-smaller-many-trying', {
            done: Math.min(going.done + 1, count),
            count,
            name: going.name,
          })}
        </span>
        <Button variant="ghost" size="sm" data-many-stop onclick={() => smallerMany.stop()}>
          {t('files-many-stop')}
        </Button>
      {:else if smallerMany.stopped}
        <span class="quiet line">{t('files-many-stopped', { done: told, count })}</span>
      {/if}
    </div>
    <p class="sum" data-many-sum>
      {t('files-smaller-many-sum', {
        count: sum.count,
        before: fileSize(sum.before),
        after: fileSize(sum.about),
      })}
    </p>
  </div>

  {#snippet footer()}
    <Button variant="ghost" onclick={() => smallerMany.close()}>{t('common-cancel')}</Button>
    <Button
      variant="primary"
      disabled={sum.count === 0}
      onclick={() => void smallerMany.make()}
      data-many-go
    >
      {t('files-smaller-many-go', { count: sum.count })}
    </Button>
  {/snippet}
</Dialog>

<style>
  .body {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
  .list {
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    min-height: 0;
  }
  .file,
  .fold {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 10px;
    box-sizing: border-box;
    width: 100%;
  }
  .file {
    cursor: pointer;
  }
  .file.in-fold {
    padding-left: 30px;
  }
  .fold {
    border: none;
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--text-sm);
    cursor: pointer;
    text-align: left;
  }
  .fold:hover {
    color: var(--ink);
  }
  .name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .comes {
    display: flex;
    align-items: center;
    flex: none;
    max-width: 50%;
    font-size: var(--text-sm);
    font-variant-numeric: tabular-nums;
  }
  .failed {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .status {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 1.8em;
  }
  .line {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .sum {
    margin: 0;
    font-weight: 500;
  }
  .quiet {
    color: var(--ink-3);
  }
</style>
