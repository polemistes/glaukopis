<script lang="ts">
  import { save } from '@tauri-apps/plugin-dialog';
  import { onMount, tick, untrack } from 'svelte';
  import { keysFor, shortcuts } from '$lib/shell/keys.svelte';
  import ArrowDownUp from '@lucide/svelte/icons/arrow-down-up';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import CopyCheck from '@lucide/svelte/icons/copy-check';
  import DuplicatesDialog from './DuplicatesDialog.svelte';
  import Copy from '@lucide/svelte/icons/copy';
  import FileDown from '@lucide/svelte/icons/file-down';
  import FolderMinus from '@lucide/svelte/icons/folder-minus';
  import FolderPlus from '@lucide/svelte/icons/folder-plus';
  import LibraryBig from '@lucide/svelte/icons/library-big';
  import ListFilter from '@lucide/svelte/icons/list-filter';
  import Network from '@lucide/svelte/icons/network';
  import Paperclip from '@lucide/svelte/icons/paperclip';
  import Plus from '@lucide/svelte/icons/plus';
  import Search from '@lucide/svelte/icons/search';
  import SearchX from '@lucide/svelte/icons/search-x';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import X from '@lucide/svelte/icons/x';
  import {
    attachmentOpen,
    collectionAdd,
    collectionList,
    collectionRemove,
    libraryExport,
    libraryGet,
    libraryRemove,
    librarySource,
    type Collection,
    type Summary,
  } from '$lib/api/library';
  import { t } from '$lib/i18n';
  import { dropTarget } from '$lib/ui/drag.svelte';
  import FileReader from '$lib/files/view/FileReader.svelte';
  import { files as filesState } from '$lib/files/store.svelte';
  import { giveFiles, useSaid } from '$lib/files/tools/doing.svelte';
  import type { ReferencesShown, SortKey } from '$lib/api/arrangement';
  import { library, search, sortEntries } from '$lib/references/library.svelte';
  import { noFilters } from '$lib/sides/lists';
  import Button from '$lib/ui/Button.svelte';
  import { ask } from '$lib/ui/confirm.svelte';
  import EmptyState from '$lib/ui/EmptyState.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openContextMenu, openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { treeMenu } from '$lib/ui/tree-menu';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { notifyError, notifyOk } from '$lib/ui/toast.svelte';
  import { copyOut, copyReferences } from '$lib/references/copying';
  import { safeFileName } from '$lib/util/file-name';
  import { citing } from './citing.svelte';
  import ListRoom from '$lib/files/view/ListRoom.svelte';
  import FilterPopover from './FilterPopover.svelte';
  import { activeFilters, applyFilters } from './filters';
  import MapDialog from './MapDialog.svelte';
  import ReferenceList from '$lib/references/shown/ReferenceList.svelte';
  import ReferencePane from './ReferencePane.svelte';
  import { addingItems } from '$lib/references/adding';
  import { importDropped, importFile, newReference } from '$lib/references/references.svelte';

  interface Props {
    /** All that the view shows: where it is, what is selected, and how it was left. */
    showing: ReferencesShown;
    /** Whether the side it stands in has the focus: its keys hold only then. */
    focused?: boolean;
  }

  let { showing = $bindable(), focused = true }: Props = $props();

  let findingDuplicates = $state(false);
  /** A map is being made of the library, or of a collection. */
  let mapping = $state<{ collection: Collection | null } | null>(null);
  let filtering = $state(false);
  let filterButton = $state<HTMLElement>();
  let searchField = $state<HTMLInputElement>();
  let list = $state<ReturnType<typeof ReferenceList>>();
  let room = $state<ReturnType<typeof ListRoom>>();

  const collectionId = $derived(library.collection(showing.collection)?.id ?? null);
  const collection = $derived(library.collection(collectionId));

  const scoped = $derived.by(() => {
    if (!collectionId) return library.entries;
    const ids = library.idsIn(collectionId);
    return library.entries.filter((e) => ids.has(e.id));
  });
  const active = $derived(activeFilters(showing.filters));
  const shown = $derived(
    sortEntries(
      applyFilters(search(scoped, showing.query), showing.filters),
      showing.sortKey,
      showing.descending,
    ),
  );
  const single = $derived(showing.selection.length === 1 ? showing.selection[0] : null);

  // Another reference, or another collection, ends the reading. It depends on those alone, and what
  // was read as the view was left is read as it comes back.
  const readFrom = $derived(`${showing.collection} ${single}`);
  let was = untrack(() => readFrom);
  $effect(() => {
    if (readFrom === was) return;
    was = readFrom;
    untrack(() => (showing.reading = null));
  });

  onMount(() => {
    if (library.loaded) void library.checkForChanges();
    else void library.load();
  });

  /** Back to the list, where it was, with the focus on it. */
  function stopReading() {
    showing.reading = null;
    void tick().then(() => {
      if (single) list?.scrollTo(single);
      room?.focus();
    });
  }

  // The reference that is asked for is selected and brought into view, once the library has it: one
  // that was added a moment before is waited for. What is selected meanwhile takes its place.
  $effect(() => {
    const { wanted } = showing;
    if (!wanted || !library.loaded || !library.get(wanted)) return;
    untrack(() => {
      showing.selection = [wanted];
      showing.wanted = null;
    });
    void tick().then(() => list?.scrollTo(wanted));
  });
  $effect(() => {
    if (showing.selection.length) untrack(() => (showing.wanted = null));
  });

  // What is selected must exist, and so must the collection.
  $effect(() => {
    if (!library.loaded) return;
    if (showing.collection !== collectionId) untrack(() => (showing.collection = collectionId));
    const present = showing.selection.filter((id) => library.get(id));
    if (present.length !== showing.selection.length) showing.selection = present;
  });

  async function add() {
    const added = await newReference({ collection: collectionId });
    if (added) {
      showing.query = '';
      showing.selection = [added.id];
      queueMicrotask(() => list?.scrollTo(added.id));
    }
  }

  async function remove(entries: Summary[]) {
    if (!entries.length) return;
    const one = entries.length === 1 ? entries[0] : null;
    const files = entries.reduce((n, e) => n + e.attachments, 0);
    const projects = citing.count(entries.map((e) => e.id));
    const message = one
      ? t('library-delete-one-message', { projects })
      : t('library-delete-many-message', { projects });
    // What goes with them, where it is asked to: the files that no other reference has.
    if (files) await filesState.load();
    const ids = new Set(entries.map((e) => e.id));
    const theirs = filesState.files.filter(
      ({ references }) => references.length && references.every((r) => ids.has(r.id)),
    );
    // The files stay among the files of the library, unless they are asked to go too.
    const answer = await ask({
      title: one
        ? t('library-delete-one-title', { name: one.title || one.key })
        : t('library-delete-many-title', { count: entries.length }),
      message: files
        ? `${message}\n\n${[t('library-delete-files', { files }), ...useSaid(theirs)].join(' ')}`
        : message,
      confirm: files ? t('library-delete-keep-files') : t('common-delete'),
      alternative: files ? t('files-remove-with-files') : undefined,
      // Where there are files, what Enter chooses keeps them, and is not marked as what loses most.
      danger: !files,
    });
    if (answer === 'cancel') return;
    try {
      await citing.keep([...ids]);
      await libraryRemove([...ids], answer === 'alternative');
      library.forget([...ids]);
      // A chapter whose book was deleted has been given what it had from the book.
      void library.reload();
      showing.selection = [];
      // The files that were theirs are unassigned now, or gone.
      if (files) void filesState.reload();
    } catch (error) {
      notifyError(t('library-delete-failed'), error);
    }
  }

  async function addTo(collection: string, ids: string[]) {
    try {
      const n = await collectionAdd(collection, ids);
      library.setCollections(await collectionList());
      const name = library.collection(collection)?.name ?? '';
      notifyOk(
        n
          ? t('library-collection-added', { count: n, name })
          : t('library-collection-already', { name }),
      );
    } catch (error) {
      notifyError(t('library-not-done'), error);
    }
  }

  async function removeFrom(collection: string, ids: string[]) {
    try {
      await collectionRemove(collection, ids);
      library.setCollections(await collectionList());
      showing.selection = [];
    } catch (error) {
      notifyError(t('library-not-done'), error);
    }
  }

  async function exportEntries(ids: string[] | null, name: string) {
    const path = await save({
      title: t('library-export-title'),
      defaultPath: `${safeFileName(name, t('library-export-file-library'))}.bib`,
      filters: [{ name: 'BibLaTeX', extensions: ['bib'] }],
    });
    if (!path) return;
    try {
      const n = await libraryExport(path, ids);
      notifyOk(t('library-exported', { count: n }));
    } catch (error) {
      notifyError(t('library-export-failed'), error);
    }
  }

  function collectionItems(ids: string[]): MenuItem[] {
    return treeMenu(library.collections, (c) => ({ action: () => addTo(c.id, ids) }));
  }

  function context(event: MouseEvent, entries: Summary[]) {
    const ids = entries.map((e) => e.id);
    const one = entries.length === 1 ? entries[0] : null;
    const collections = collectionItems(ids);
    openContextMenu(event, [
      ...(one && one.attachments
        ? [
            {
              label: t('library-open-file'),
              icon: Paperclip,
              action: async () => {
                try {
                  const full = await libraryGet(one.id);
                  const file = full.files.find((f) => f.exists);
                  if (file) await attachmentOpen(file.path);
                } catch (error) {
                  notifyError(t('library-file-open-failed'), error);
                }
              },
            } as MenuItem,
            { kind: 'separator' } as MenuItem,
          ]
        : []),
      {
        kind: 'submenu',
        label: t('library-add-to-collection'),
        icon: FolderPlus,
        disabled: !collections.length,
        items: collections,
      },
      ...(collection
        ? [
            {
              label: t('library-remove-from', { name: collection.name }),
              icon: FolderMinus,
              // What is shown of the collections within it is taken out of them, not of this one.
              disabled: !ids.some((id) => collection.entries.includes(id)),
              action: () => removeFrom(collection.id, ids),
            } as MenuItem,
          ]
        : []),
      { kind: 'separator' },
      {
        label: t('library-copy'),
        icon: Copy,
        shortcut: keysFor('library-copy'),
        action: () => copyReferences(ids),
      },
      ...(one
        ? [
            {
              label: t('library-copy-key'),
              action: () => copyOut(() => one.key, t('library-copied-key', { key: one.key })),
            } as MenuItem,
          ]
        : []),
      {
        label: t('library-copy-biblatex'),
        action: () =>
          copyOut(
            async () => (await Promise.all(ids.map((id) => librarySource(id)))).join('\n'),
            t('library-copied'),
          ),
      },
      {
        label: one ? t('library-export-one') : t('library-export-many', { count: entries.length }),
        icon: FileDown,
        action: () => exportEntries(ids, one ? one.key : t('library-export-file-references')),
      },
      { kind: 'separator' },
      {
        label: t('common-delete'),
        icon: Trash2,
        danger: true,
        shortcut: keysFor('tree-delete'),
        action: () => remove(entries),
      },
    ]);
  }

  function addMenu(event: MouseEvent) {
    openMenu(
      event.currentTarget as HTMLElement,
      [
        ...addingItems(collectionId),
        { kind: 'separator' },
        {
          label: t('library-find-duplicates'),
          icon: CopyCheck,
          disabled: library.entries.length < 2,
          action: () => (findingDuplicates = true),
        },
        {
          label: collection
            ? t('library-map-collection', { name: collection.name })
            : t('library-map-library'),
          icon: Network,
          disabled: !scoped.length,
          action: () => (mapping = { collection: collection ?? null }),
        },
        {
          label: collection
            ? t('library-export-collection', { name: collection.name })
            : t('library-export-library'),
          icon: FileDown,
          disabled: !scoped.length,
          action: () =>
            exportEntries(
              collection ? scoped.map((e) => e.id) : null,
              collection?.name ?? t('library-export-file-library'),
            ),
        },
      ],
      { align: 'end' },
    );
  }

  function sortMenu(event: MouseEvent) {
    const way = (label: string, down: boolean): MenuItem => ({
      label,
      checked: showing.descending === down,
      action: () => (showing.descending = down),
    });
    const option = (key: SortKey, label: string): MenuItem => ({
      label,
      checked: showing.sortKey === key,
      action: () => {
        // Which way is chosen under the line; what is chosen already stays as it is.
        if (showing.sortKey !== key) {
          showing.sortKey = key;
          showing.descending = key === 'added' || key === 'modified';
        }
      },
    });
    openMenu(
      event.currentTarget as HTMLElement,
      [
        option('authors', t('library-sort-author')),
        option('year', t('library-sort-year')),
        option('title', t('library-sort-title')),
        option('added', t('library-sort-added')),
        option('modified', t('library-sort-modified')),
        { kind: 'separator' },
        // Which way, in words that fit what it is sorted by.
        ...(showing.sortKey === 'authors' || showing.sortKey === 'title'
          ? [way(t('library-sort-a-z'), false), way(t('library-sort-z-a'), true)]
          : [way(t('library-sort-newest'), true), way(t('library-sort-oldest'), false)]),
      ],
      { align: 'end' },
    );
  }

  // The keys of the references, while their side has the focus: see `shell/keys`.
  onMount(() =>
    shortcuts.bind({
      'library-find': {
        run: () => {
          searchField?.focus();
          searchField?.select();
        },
        when: () => focused,
      },
      'library-new': { run: () => void add(), when: () => focused },
    }),
  );
</script>

<div
  class="library"
  use:dropTarget={{
    accepts: ['files'],
    ondrop: (e) => void importDropped(e.payload.data as string[], collectionId),
  }}
>
  <ListRoom
    bind:this={room}
    label={t('library-references')}
    chosen={showing.selection.length > 0}
    reading={!!showing.reading}
    onback={stopReading}
  >
    {#snippet bar(short)}
      <header>
        <div class="search">
          <Search size={15} />
          <input
            bind:this={searchField}
            bind:value={showing.query}
            type="search"
            placeholder={collection
              ? t('library-search-in', { name: collection.name })
              : t('library-search')}
            aria-label={t('common-search')}
            spellcheck="false"
            onkeydown={(e) => {
              if (e.key === 'Escape' && showing.query) {
                showing.query = '';
                e.stopPropagation();
              }
            }}
          />
          {#if showing.query}
            <button
              type="button"
              class="clear"
              aria-label={t('library-search-clear')}
              onclick={() => (showing.query = '')}
            >
              <X size={13} />
            </button>
          {/if}
        </div>
        <span class="filter" bind:this={filterButton}>
          <IconButton
            label={active ? t('library-filters-on', { count: active }) : t('library-filters')}
            active={active > 0 || filtering}
            aria-expanded={filtering}
            onclick={() => (filtering = !filtering)}
          >
            <ListFilter size={15} />
          </IconButton>
          {#if active}<span class="badge" aria-hidden="true">{active}</span>{/if}
        </span>
        <IconButton label={t('library-sort')} onclick={sortMenu}
          ><ArrowDownUp size={15} /></IconButton
        >
        <div class="split">
          <Button
            variant="primary"
            onclick={add}
            aria-label={t('library-new-reference')}
            title={short ? t('library-new-reference') : undefined}
          >
            {#snippet icon()}<Plus size={15} />{/snippet}
            {t('library-new-reference')}
          </Button>
          <button
            type="button"
            class="split-more"
            aria-label={t('library-import-export')}
            onclick={addMenu}
          >
            <ChevronDown size={14} />
          </button>
        </div>
      </header>
    {/snippet}

    {#snippet rows()}
      <div class="body">
        {#if !library.loaded}
          <div class="centre"><Spinner size={22} /></div>
        {:else if !library.entries.length}
          <EmptyState icon={LibraryBig} title={t('library-empty')} text={t('library-empty.text')}>
            <Button variant="primary" onclick={add}>{t('library-new-reference')}</Button>
            <Button onclick={() => importFile(collectionId)}>{t('library-import-bibtex')}</Button>
          </EmptyState>
        {:else if !scoped.length}
          <EmptyState
            icon={FolderPlus}
            title={t('library-collection-empty')}
            text={t('library-collection-empty.text')}
          >
            <Button variant="primary" onclick={add}>{t('library-new-reference')}</Button>
          </EmptyState>
        {:else if !shown.length}
          <EmptyState
            icon={active ? ListFilter : SearchX}
            title={t('library-nothing-found')}
            text={active ? t('library-nothing-passes') : t('library-nothing-found.text')}
          >
            {#if showing.query}
              <Button onclick={() => (showing.query = '')}>{t('library-search-clear')}</Button>
            {/if}
            {#if active}
              <Button onclick={() => (showing.filters = { ...noFilters })}
                >{t('library-filter-clear')}</Button
              >
            {/if}
          </EmptyState>
        {:else}
          <ReferenceList
            bind:this={list}
            entries={shown}
            scroll={showing.scroll}
            bind:selection={showing.selection}
            oncontext={context}
            ondelete={remove}
            ongive={(entry, files) =>
              void giveFiles(files, { id: entry.id, title: entry.title || entry.key }, true)}
            label={collection?.name ?? t('library-all-references')}
          />
        {/if}
      </div>

      {#if library.loaded && library.entries.length}
        <footer>
          {#if showing.selection.length > 1}
            {t('library-selected-of', { selected: showing.selection.length, count: shown.length })}
          {:else if showing.query || collection || active}
            {t('library-count', { count: shown.length })}
          {:else}
            {t('library-count', { count: library.entries.length })}
          {/if}
        </footer>
      {/if}
    {/snippet}

    {#snippet about()}
      {#if showing.reading}
        <FileReader hash={showing.reading} onback={stopReading} />
      {:else if single}
        <ReferencePane
          id={single}
          onshow={(hash) => (showing.reading = hash)}
          ondelete={(id) => {
            const entry = library.get(id);
            if (entry) remove([entry]);
          }}
          onduplicate={async (draft) => {
            const added = await newReference({ draft, collection: collectionId });
            if (added) showing.selection = [added.id];
          }}
        />
      {:else if showing.selection.length > 1}
        <div class="several">
          <EmptyState title={t('library-selected', { count: showing.selection.length })} compact>
            <Button
              disabled={!library.collections.length}
              onclick={(e) =>
                openMenu(e.currentTarget as HTMLElement, collectionItems(showing.selection), {
                  align: 'start',
                })}
            >
              {t('library-add-to-collection')}
            </Button>
            <Button
              variant="danger"
              onclick={() =>
                remove(library.entries.filter((e) => showing.selection.includes(e.id)))}
            >
              {t('common-delete')}
            </Button>
          </EmptyState>
        </div>
      {/if}
    {/snippet}
  </ListRoom>
</div>

{#if findingDuplicates}
  <DuplicatesDialog onclose={() => (findingDuplicates = false)} />
{/if}

{#if mapping}
  <MapDialog
    collection={mapping.collection}
    sort={{ key: showing.sortKey, descending: showing.descending }}
    onclose={() => (mapping = null)}
  />
{/if}

<FilterPopover
  open={filtering}
  anchor={filterButton}
  entries={scoped}
  bind:filters={showing.filters}
  onclose={() => (filtering = false)}
/>

<style>
  .library {
    container: view / inline-size;
    height: 100%;
    min-height: 0;
  }
  header {
    display: flex;
    align-items: center;
    gap: 8px;
    height: var(--bar-h);
    flex: none;
    padding: 0 12px 0 14px;
    border-bottom: 1px solid var(--line);
  }
  .search {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    height: var(--control-h);
    padding: 0 8px 0 10px;
    border-radius: var(--radius-s);
    background: var(--paper-sunken);
    border: 1px solid transparent;
    color: var(--ink-3);
    transition:
      border-color var(--fast) var(--ease),
      background var(--fast) var(--ease);
  }
  .search:focus-within {
    background: var(--paper-raised);
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--focus-ring);
  }
  .search input {
    flex: 1;
    min-width: 0;
    border: none;
    background: transparent;
    outline: none;
    color: var(--ink);
  }
  .search input::-webkit-search-cancel-button {
    display: none;
  }
  .search input::placeholder {
    color: var(--ink-4);
  }
  .clear {
    display: inline-flex;
    padding: 3px;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: var(--ink-3);
    cursor: pointer;
  }
  .clear:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .filter {
    position: relative;
    display: inline-flex;
  }
  .badge {
    position: absolute;
    top: -3px;
    right: -3px;
    min-width: 15px;
    height: 15px;
    padding: 0 4px;
    border-radius: 8px;
    background: var(--accent);
    color: var(--accent-ink);
    font-size: 10px;
    font-weight: 600;
    line-height: 15px;
    text-align: center;
    pointer-events: none;
  }
  .split {
    display: flex;
  }
  .split :global(.button) {
    border-top-right-radius: 0;
    border-bottom-right-radius: 0;
  }
  .split-more {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: var(--control-h);
    padding: 0;
    border: none;
    border-left: 1px solid color-mix(in srgb, var(--accent-ink) 25%, transparent);
    border-radius: 0 var(--radius-s) var(--radius-s) 0;
    background: var(--accent);
    color: var(--accent-ink);
    cursor: pointer;
  }
  .split-more:hover {
    background: var(--accent-strong);
  }
  .body {
    flex: 1;
    min-height: 0;
  }
  .centre {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
  }
  footer {
    flex: none;
    padding: 5px 14px;
    border-top: 1px solid var(--line);
    font-size: var(--text-xs);
    color: var(--ink-3);
  }
  .several {
    height: 100%;
  }
</style>
