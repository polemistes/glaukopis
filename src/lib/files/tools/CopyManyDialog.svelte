<script lang="ts">
  /**
   * Copies of many PDFs without what is chosen: the kinds the files hold, each
   * summed over them with one box for all, the pictures repeated file by
   * file, each with its box, what is lost besides where it holds, and at the
   * foot what the copies come to (`copy-many.svelte.ts`). The pictures and the
   * files that could not be read are drawn by the rows in view.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import { t } from '$lib/i18n';
  import { fileSize } from '$lib/references/format';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import FixedRows from '$lib/ui/FixedRows.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { copyMany } from './copy-many.svelte';
  import { kindName } from './copy-without.svelte';
  import {
    copiesComeTo,
    pictureRowKey,
    pictureRows,
    summedKinds,
    warningCounts,
    type ManyFile,
    type PictureRow,
  } from './many-pdfs';
  import type { PdfHolds } from '$lib/api/files';

  /** The height of a row of pictures, and of a file that could not be read, in pixels. */
  const PICTURE_ROW = 52;
  const FAILED_ROW = 26;
  const MOST = 260;

  const count = $derived(copyMany.asking?.count ?? 0);
  const all = $derived(copyMany.files);
  const choice = $derived(copyMany.choice);
  const going = $derived(copyMany.going);
  const summed = $derived(summedKinds(all));
  const pictures = $derived(pictureRows(all, copyMany.unfolded.pictures));
  const failed = $derived(all.filter((f) => f.answer.state === 'failed'));
  const comes = $derived(copiesComeTo(all, choice));
  const warned = $derived(warningCounts(all, choice));
  const read = $derived(all.filter((f) => f.answer.state !== 'waiting').length);

  /** How many there are of a kind summed, in words, and in how many files. */
  function sayCount(kind: string, total: number, inFiles: number): string {
    const counted =
      kind === 'about' || kind === 'repeated'
        ? ''
        : t(`files-without-count-${kind}`, { count: total });
    const where = t('files-without-in-files', { count: inFiles });
    return counted ? `${counted} ${where}` : where;
  }
</script>

{#snippet pictureRow(item: PictureRow)}
  {#if item.kind === 'file'}
    <div class="picture-file" style:height="{PICTURE_ROW}px" title={item.name}>{item.name}</div>
  {:else if item.kind === 'picture'}
    {@const picture = item.picture}
    <label
      class="picture-row"
      style:height="{PICTURE_ROW}px"
      data-many-picture={`${item.hash}:${picture.key}`}
    >
      <input
        type="checkbox"
        checked={(choice.pictures[item.hash] ?? []).includes(picture.key)}
        onchange={() => copyMany.togglePicture(item.hash, picture.key)}
      />
      <span class="picture">
        {#if picture.picture}
          <img
            src={`data:image/png;base64,${picture.picture}`}
            alt={t('files-without-picture-alt', { width: picture.width, height: picture.height })}
          />
        {:else}
          <span class="quiet">
            {t('files-without-picture-alt', { width: picture.width, height: picture.height })}
          </span>
        {/if}
      </span>
      <span class="count">{t('files-without-on-pages', { count: picture.pages })}</span>
      <span class="size">{fileSize(picture.bytes)}</span>
    </label>
  {:else}
    <button
      class="more"
      type="button"
      style:height="{PICTURE_ROW}px"
      data-many-pictures-more
      onclick={() => copyMany.unfold('pictures')}
    >
      <ChevronRight size={14} />
      {t('files-without-many-more', { count: item.count })}
    </button>
  {/if}
{/snippet}

{#snippet failedRow(file: ManyFile<PdfHolds>)}
  <div class="failed-row" style:height="{FAILED_ROW}px" title={file.name}>
    <span class="name">{file.name}</span>
    <span class="quiet reason">{file.answer.state === 'failed' ? file.answer.message : ''}</span>
  </div>
{/snippet}

<Dialog
  open
  title={t('files-without-many-title', { count })}
  subtitle={t('files-many-beside')}
  width={600}
  onclose={() => copyMany.close()}
  written={false}
>
  <div class="body" data-copy-many>
    {#if going}
      <p class="status" role="status" data-many-status>
        <Spinner size={14} />
        <span class="quiet line">
          {t('files-without-many-reading', {
            done: Math.min(going.done + 1, count),
            count,
            name: going.name,
          })}
        </span>
        <Button variant="ghost" size="sm" data-many-stop onclick={() => copyMany.stop()}>
          {t('files-many-stop')}
        </Button>
      </p>
    {:else if copyMany.stopped}
      <p class="status quiet" role="status" data-many-status>
        {t('files-many-stopped', { done: read, count })}
      </p>
    {/if}
    {#if !going && summed.length === 0 && failed.length < read}
      <p class="quiet">{t('files-without-nothing')}</p>
    {/if}
    <ul class="kinds">
      {#each summed as held (held.kind)}
        <li data-kind={held.kind}>
          {#if held.kind === 'repeated'}
            <span class="heading">
              {kindName(held.kind)}
              <span class="count">{sayCount(held.kind, held.count, held.files)}</span>
            </span>
            <div class="pictures" style:height="{Math.min(pictures.length * PICTURE_ROW, MOST)}px">
              <FixedRows
                items={pictures}
                rowHeight={PICTURE_ROW}
                key={pictureRowKey}
                row={pictureRow}
              />
            </div>
          {:else}
            <label class="row">
              <input
                type="checkbox"
                checked={choice.kinds.includes(held.kind)}
                onchange={() => copyMany.toggle(held.kind)}
              />
              <span class="name">{kindName(held.kind)}</span>
              <span class="count" data-many-count
                >{sayCount(held.kind, held.count, held.files)}</span
              >
              <span class="size">{fileSize(held.bytes)}</span>
            </label>
          {/if}
        </li>
      {/each}
    </ul>
    {#if failed.length}
      <button
        class="fold"
        type="button"
        data-many-fold="failed"
        aria-expanded={copyMany.unfolded.failed}
        onclick={() => copyMany.unfold('failed')}
      >
        {#if copyMany.unfolded.failed}<ChevronDown size={14} />{:else}<ChevronRight
            size={14}
          />{/if}
        {t('files-many-failed', { count: failed.length })}
      </button>
      {#if copyMany.unfolded.failed}
        <div class="failed" style:height="{Math.min(failed.length * FAILED_ROW, MOST / 2)}px">
          <FixedRows items={failed} rowHeight={FAILED_ROW} key={(f) => f.hash} row={failedRow} />
        </div>
      {/if}
    {/if}
    {#if warned.signed}
      <p class="warning" data-copy-without-warning>
        {t('files-without-many-signed', { count: warned.signed })}
      </p>
    {/if}
    {#if warned.filled}
      <p class="warning" data-copy-without-warning>
        {t('files-without-many-filled', { count: warned.filled })}
      </p>
    {/if}
    <p class="comes-to" data-many-sum>
      {t('files-without-many-comes-to', {
        count: comes.count,
        before: fileSize(comes.before),
        after: fileSize(comes.after),
      })}
    </p>
  </div>

  {#snippet footer()}
    <Button variant="ghost" onclick={() => copyMany.close()}>{t('common-cancel')}</Button>
    <Button
      variant="primary"
      disabled={!!going || comes.count === 0}
      onclick={() => void copyMany.make()}
      data-many-go
    >
      {t('files-without-many-go', { count: comes.count })}
    </Button>
  {/snippet}
</Dialog>

<style>
  .body {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }
  .status {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
  }
  .line {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .kinds {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .row,
  .picture-row {
    display: grid;
    grid-template-columns: auto 1fr auto 5.5em;
    align-items: center;
    gap: 10px;
    padding: 4px 0;
    cursor: pointer;
  }
  .picture-row {
    padding: 0 6px 0 26px;
    box-sizing: border-box;
  }
  .heading {
    display: flex;
    gap: 10px;
    align-items: baseline;
    padding: 4px 0 2px 26px;
  }
  .pictures,
  .failed {
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    margin-left: 26px;
  }
  .picture-file {
    display: flex;
    align-items: flex-end;
    padding: 0 6px 4px;
    box-sizing: border-box;
    font-size: var(--text-sm);
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .picture img {
    display: block;
    max-width: 240px;
    max-height: 44px;
    border: 1px solid var(--line);
    background: white;
  }
  .more,
  .fold {
    display: flex;
    align-items: center;
    gap: 6px;
    border: none;
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--text-sm);
    cursor: pointer;
    padding: 0 6px;
    text-align: left;
  }
  .fold {
    padding: 4px 0;
  }
  .more:hover,
  .fold:hover {
    color: var(--ink);
  }
  .failed-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 8px;
    font-size: var(--text-sm);
  }
  .failed-row .name {
    flex: none;
    max-width: 50%;
  }
  .name,
  .reason {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .count {
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .size {
    color: var(--ink-3);
    font-size: var(--text-sm);
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .warning {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .comes-to {
    margin: var(--space-1) 0 0;
    font-weight: 500;
  }
  .quiet {
    color: var(--ink-3);
  }
</style>
