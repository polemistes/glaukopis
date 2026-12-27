<script lang="ts">
  import { onDestroy } from 'svelte';
  import FolderOpen from '@lucide/svelte/icons/folder-open';
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
  import { open as chooseFolder } from '@tauri-apps/plugin-dialog';
  import {
    importZotero,
    zoteroCollections,
    zoteroDone,
    zoteroFind,
    zoteroInspect,
    type ZoteroCollection,
    type ZoteroInfo,
  } from '$lib/api/sources';
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import Select from '$lib/ui/Select.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { indented } from '$lib/ui/tree-menu';
  import { describeError } from '$lib/ui/toast.svelte';
  import { wordsAround } from '$lib/references/format';
  import { importPlan, type ZoteroRequest } from '$lib/references/references.svelte';

  let { request, onclose }: { request: ZoteroRequest; onclose: () => void } = $props();

  /** Whether Zotero is being looked for, or was: not before the writer asks for it. */
  let looking = $state(false);
  let found = $state.raw<ZoteroInfo[] | null>(null);
  let info = $state.raw<ZoteroInfo | null>(null);
  let collections = $state.raw<ZoteroCollection[]>([]);
  /** Why the collections of the library chosen could not be read; nothing where they were. */
  let collectionsProblem = $state<string | null>(null);
  /** Whether looking for Zotero failed, which is not the same as finding none. */
  let findFailed = $state(false);
  let library = $state('');
  let collection = $state('');
  let attachments = $state(true);
  let notes = $state(true);
  let error = $state<string | null>(null);
  let reading = $state(false);

  const chosen = $derived(info?.libraries.find((l) => String(l.id) === library) ?? null);
  const count = $derived(
    collection
      ? (collections.find((c) => c.key === collection)?.items ?? 0)
      : (chosen?.items ?? info?.items ?? 0),
  );

  async function look() {
    looking = true;
    try {
      found = await zoteroFind();
      // Where it was shown meanwhile, that is what is imported from.
      if (found.length && !info) await take(found[0]);
    } catch (e) {
      console.error('Zotero could not be looked for', e);
      found = [];
      findFailed = true;
      error = describeError(e) ?? t('library-zotero-unread');
    }
  }

  // Each step of the dialog reads one copy of the database, made at the
  // first; it is removed when the dialog closes, however it closes.
  onDestroy(() => {
    zoteroDone().catch((e) => console.error('the copies of Zotero could not be removed', e));
  });

  async function take(next: ZoteroInfo) {
    info = next;
    error = null;
    const own = next.libraries.find((l) => l.kind === 'user') ?? next.libraries[0];
    library = own ? String(own.id) : '';
    collection = '';
    await readCollections();
  }

  async function readCollections() {
    if (!info) return;
    try {
      collections = await zoteroCollections(info.path, library ? Number(library) : null);
      collectionsProblem = null;
    } catch (e) {
      // Everything can still be imported; the dialog says why there is no choosing.
      console.error('the collections of Zotero could not be read', e);
      collections = [];
      collectionsProblem = describeError(e) ?? String(e);
    }
  }

  async function elsewhere() {
    const dir = await chooseFolder({ title: t('library-zotero-choose'), directory: true });
    if (typeof dir !== 'string') return;
    try {
      await take(await zoteroInspect(dir));
      findFailed = false;
    } catch (e) {
      error = describeError(e) ?? t('library-zotero-none-there');
    }
  }

  async function read() {
    if (!info || reading) return;
    reading = true;
    error = null;
    try {
      const plan = await importZotero(info.path, {
        library: library ? Number(library) : null,
        attachments,
        notes,
        collection: collection || null,
      });
      const { resolve, collection: into } = request;
      onclose();
      resolve(await importPlan(plan, into));
    } catch (e) {
      error = describeError(e) ?? t('library-zotero-unread');
    } finally {
      reading = false;
    }
  }

  function close() {
    request.resolve(null);
    onclose();
  }
</script>

<Dialog
  open
  title={t('library-zotero-title')}
  width={520}
  dismissable={!reading}
  onclose={close}
  written={false}
>
  <div class="content">
    {#if !looking && !info}
      <p class="lead">{t('library-zotero-lead')}</p>
    {:else if found === null && !info}
      <div class="waiting"><Spinner size={18} /></div>
    {:else if !info && findFailed}
      <p class="lead">{t('library-zotero-find-failed')}</p>
    {:else if !info}
      {@const [before, after] = wordsAround((file) => t('library-zotero-not-found', { file }))}
      <p class="lead">{before}<code>zotero.sqlite</code>{after}</p>
    {:else}
      <p class="lead">{t('library-zotero-lead')}</p>
      <div class="where">
        <div class="path selectable">{info.path}</div>
        <div class="facts">
          {t('library-count', { count: info.items })} · {t('library-files', {
            count: info.attachments,
          })} ·
          {t('library-collection-count', { count: info.collections })}
        </div>
      </div>
      {#each info.warnings as warning}
        <p class="warning"><TriangleAlert size={13} /> {warning}</p>
      {/each}

      {#if info.libraries.length > 1}
        <Select
          bind:value={library}
          label={t('library-zotero-library')}
          options={info.libraries.map((l) => ({
            value: String(l.id),
            label: t('library-zotero-library-option', {
              name: l.kind === 'user' ? t('library-zotero-my-library') : l.name,
              count: l.items,
            }),
          }))}
          onchange={() => {
            collection = '';
            readCollections();
          }}
        />
      {/if}
      {#if collectionsProblem}
        <p class="warning">
          <TriangleAlert size={13} />
          {t('library-zotero-collections-unread', { reason: collectionsProblem })}
        </p>
      {/if}
      {#if collections.length}
        <Select
          bind:value={collection}
          label={t('library-zotero-what')}
          options={[
            { value: '', label: t('library-zotero-everything') },
            ...collections.map((c) => ({
              value: c.key,
              label: indented(c.name, c.path.length - 1),
            })),
          ]}
        />
      {/if}
      <div class="options">
        <label
          ><input type="checkbox" bind:checked={attachments} />
          {t('library-zotero-with-files')}</label
        >
        <label
          ><input type="checkbox" bind:checked={notes} /> {t('library-zotero-with-notes')}</label
        >
      </div>
    {/if}
    {#if error}<p class="error selectable" role="alert">{error}</p>{/if}
  </div>

  {#snippet footer()}
    <div class="left">
      <Button variant="ghost" size="sm" disabled={reading} onclick={elsewhere}>
        {#snippet icon()}<FolderOpen size={14} />{/snippet}
        {info ? t('library-zotero-elsewhere') : t('library-zotero-show-where')}
      </Button>
    </div>
    <Button variant="ghost" disabled={reading} onclick={close}>{t('common-cancel')}</Button>
    {#if !looking && !info}
      <Button variant="primary" onclick={look} data-zotero-look>{t('library-zotero-look')}</Button>
    {:else}
      <Button variant="primary" disabled={!info || reading || !count} onclick={read}>
        {#if reading}
          {t('library-zotero-reading')}
        {:else}
          {t('library-zotero-read', { count })}
        {/if}
      </Button>
    {/if}
  {/snippet}
</Dialog>

<style>
  .content {
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-height: 120px;
  }
  .waiting {
    display: flex;
    justify-content: center;
    padding: 30px 0;
  }
  .lead {
    color: var(--ink-2);
    line-height: 1.55;
  }
  code {
    font-family: var(--font-mono);
    font-size: 0.93em;
  }
  .where {
    padding: 10px 12px;
    border: 1px solid var(--line);
    border-radius: var(--radius-m);
    background: var(--paper);
  }
  .path {
    font-family: var(--font-mono);
    font-size: var(--text-sm);
    overflow-wrap: anywhere;
  }
  .facts {
    margin-top: 2px;
    color: var(--ink-3);
    font-size: var(--text-sm);
  }
  .warning {
    display: flex;
    gap: 7px;
    align-items: flex-start;
    color: var(--ink-2);
    font-size: var(--text-sm);
    line-height: 1.45;
  }
  .warning :global(svg) {
    flex: none;
    margin-top: 2px;
    color: var(--warn);
  }
  .options {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }
  .options label {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .options input {
    accent-color: var(--accent);
  }
  .error {
    padding: 8px 12px;
    border-radius: var(--radius-m);
    background: var(--danger-soft);
    color: var(--danger);
  }
  .left {
    margin-right: auto;
  }
</style>
