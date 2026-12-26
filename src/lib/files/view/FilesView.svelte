<script lang="ts">
  /**
   * The files of the library, in the library's place: the files of the folder
   * in view, and the file selected at the right, its details or the file
   * itself viewed. The folders stand in the pane at the left of the window.
   * Files are taken in from the head, or dropped here; any type is taken,
   * and what can be done with one depends on its type (`tool-items.ts`).
   */
  import { open } from '@tauri-apps/plugin-dialog';
  import { onMount, tick, untrack } from 'svelte';
  import ArrowDownUp from '@lucide/svelte/icons/arrow-down-up';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import FileStack from '@lucide/svelte/icons/file-stack';
  import FolderOutput from '@lucide/svelte/icons/folder-output';
  import FilePlus from '@lucide/svelte/icons/file-plus';
  import Folder from '@lucide/svelte/icons/folder';
  import LayoutGrid from '@lucide/svelte/icons/layout-grid';
  import FolderInput from '@lucide/svelte/icons/folder-input';
  import FolderPlus from '@lucide/svelte/icons/folder-plus';
  import FolderUp from '@lucide/svelte/icons/folder-up';
  import ListChecks from '@lucide/svelte/icons/list-checks';
  import ListFilter from '@lucide/svelte/icons/list-filter';
  import Search from '@lucide/svelte/icons/search';
  import Tag from '@lucide/svelte/icons/tag';
  import SearchX from '@lucide/svelte/icons/search-x';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import Undo2 from '@lucide/svelte/icons/undo-2';
  import X from '@lucide/svelte/icons/x';
  import type { FilesShown } from '$lib/api/arrangement';
  import type { FileKind, FileView } from '$lib/api/files';
  import { outwardItems, outwardOf } from '../tools/outward';
  import { openStored } from '../tools/open-with.svelte';
  import { smallerManyItems } from '../tools/smaller-many.svelte';
  import { copyManyItems } from '../tools/copy-many.svelte';
  import PdfMapDialog from '$lib/documents/PdfMapDialog.svelte';
  import SearchableDialog from '$lib/ocr/SearchableDialog.svelte';
  import { fileFacts, type FileFacts } from '$lib/api/viewer';
  import { printFile } from '../printing';
  import PrintRangeDialog from '$lib/viewer/PrintRangeDialog.svelte';
  import { t } from '$lib/i18n';
  import { shortcuts } from '$lib/shell/keys.svelte';
  import { library } from '$lib/references/library.svelte';
  import { projects } from '$lib/projects/projects.svelte';
  import { settings } from '$lib/state/settings.svelte';
  import Button from '$lib/ui/Button.svelte';
  import { dropTarget } from '$lib/ui/drag.svelte';
  import EmptyState from '$lib/ui/EmptyState.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openContextMenu, openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { treeMenu } from '$lib/ui/tree-menu';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { notify, notifyError } from '$lib/ui/toast.svelte';
  import FileList from './FileList.svelte';
  import FilePane from './FilePane.svelte';
  import ReferenceChooser from './ReferenceChooser.svelte';
  import UnassignedBar from './UnassignedBar.svelte';
  import { columns } from '$lib/references/columns.svelte';
  import Divider from '$lib/ui/Divider.svelte';
  import { sortFiles, type FileSortKey } from '../tools/order';
  import { ALL_COLUMNS, canTakeOut, firstDescending, toggled } from '$lib/state/file-columns';
  import PanelRight from '@lucide/svelte/icons/panel-right';
  import FileReader from './FileReader.svelte';
  import { showList } from '$lib/sides/list.svelte';
  import { anyProject, tabsItems } from '$lib/sides/show';
  import { files, storedOf } from '../store.svelte';
  import {
    assign,
    exportFiles,
    fileMatches,
    filesUi,
    goThrough,
    moveFiles,
    nameByReference,
    removeFiles,
    takeIn,
    isUnassigned,
    unassignedIn,
    undoLast,
  } from '../tools/doing.svelte';
  import { fileTools, toolMenu, viewable, type ToolsHost } from './tool-items';

  type SortKey = FileSortKey;

  interface Props {
    /** All that the view shows: where it is, what is selected, and how it was left. */
    showing: FilesShown;
  }

  let { showing = $bindable() }: Props = $props();

  let searchField = $state<HTMLInputElement>();
  let list = $state<ReturnType<typeof FileList>>();
  let middle = $state<HTMLElement>();
  /**
   * The one file a reference is being chosen for (`ReferenceChooser.svelte`).
   * Several are never given to one reference in a step: they are gone through.
   */
  let choosing = $state<FileView | null>(null);

  /** The type of files in view, a row over the folders, where one is chosen. */
  const typeShown = $derived(showing.type);
  const folderId = $derived((!typeShown && files.folder(showing.folder)?.id) || null);
  const folder = $derived(files.folder(folderId));
  /** What is in view, by name: the folder, the type, or all the files. */
  const placeName = $derived(
    folder?.name ?? (typeShown ? t(`files-filter-${typeShown}`) : t('files-all')),
  );
  /** The files of the folder in view and under it, or of all, that belong to no reference. */
  const unassignedHere = $derived(
    typeShown
      ? unassignedIn(null).filter((h) => files.get(h)?.kind === typeShown)
      : unassignedIn(folderId),
  );

  // Whether the search goes over all the files: a word typed changes what is
  // shown, not the files it is chosen from.
  const searchingAll = $derived(!!showing.query.trim() && showing.searchAll);
  // All the files are all of them; a type has all of its type, wherever they
  // lie; a folder has its own, and those under it where they are included.
  const scoped = $derived(
    searchingAll || (folderId === null && !typeShown)
      ? files.files
      : typeShown
        ? files.files.filter((f) => f.kind === typeShown)
        : files.inFolder(folderId, showing.below),
  );
  const filters = $derived((showing.kind !== 'all' ? 1 : 0) + (showing.unassignedOnly ? 1 : 0));
  // Sorted when the files or the order change; what is searched for is
  // filtered out of that, in the same order, with every letter typed.
  const sorted = $derived(
    sortFiles(
      scoped,
      showing.sort,
      showing.descending,
      (f) => files.folder(files.folderOf(f))?.name ?? '',
    ),
  );
  const shown = $derived(
    sorted.filter(
      (f) =>
        (showing.kind === 'all' || f.kind === showing.kind) &&
        (!showing.unassignedOnly || isUnassigned(f)) &&
        fileMatches(f, showing.query),
    ),
  );
  const single = $derived(showing.selection.length === 1 ? showing.selection[0] : null);

  // What is chosen of the way the files are shown is kept. It depends on the six choices.
  $effect(() => {
    const { mode, size, sort, descending, below, columns } = showing;
    const now = { mode, size, sort, descending, below, columns };
    untrack(() => {
      const was = settings.value.filesView;
      if ((Object.keys(now) as (keyof typeof now)[]).some((k) => now[k] !== was[k]))
        settings.set('filesView', now);
    });
  });

  /** A heading pressed: sorted by it, or, sorted by it already, the other way. */
  function sortBy(key: SortKey) {
    if (showing.sort === key) showing.descending = !showing.descending;
    else {
      showing.sort = key;
      showing.descending = firstDescending(key);
    }
  }

  /** The columns, each ticked where it is shown; the last that shows anything cannot be taken out. */
  function columnItems(): MenuItem[] {
    return ALL_COLUMNS.map((id) => {
      const shown = showing.columns.some((c) => c.id === id);
      return {
        label: t(`files-column-${id}`),
        checked: shown,
        disabled: shown && !canTakeOut(showing.columns, id),
        action: () => (showing.columns = toggled(showing.columns, id)),
      };
    });
  }

  /**
   * Where each file is used, by name: the projects in which it is a figure,
   * as each was last saved.
   */
  const figureUse = $derived.by(() => {
    const by = new Map<string, string[]>();
    const add = (hash: string, name: string) => {
      const names = by.get(hash) ?? [];
      names.push(name);
      by.set(hash, names);
    };
    for (const p of projects.list) for (const hash of p.pictures ?? []) add(hash, p.name);
    return by;
  });

  onMount(() => {
    void files.reload();
    void library.load();
    if (!projects.loaded) void projects.load();
  });

  // The file that is asked for is selected and brought into view, once the files are known. What is
  // selected meanwhile takes its place.
  $effect(() => {
    const { wanted } = showing;
    if (!wanted || !files.loaded) return;
    untrack(() => {
      showing.wanted = null;
      if (files.get(wanted)) showing.selection = [wanted];
    });
    void tick().then(() => list?.scrollTo(wanted));
  });
  $effect(() => {
    if (showing.selection.length) untrack(() => (showing.wanted = null));
  });

  // What is selected must exist, and so must the folder.
  $effect(() => {
    if (!files.loaded) return;
    if (showing.folder !== folderId) untrack(() => (showing.folder = folderId));
    const present = showing.selection.filter((h) => files.get(h));
    if (present.length !== showing.selection.length) showing.selection = present;
  });

  // ---- a file viewed on the side of the details ----

  /**
   * Whether the file selected is viewed in the place of its details: the
   * list stays, and another file pressed in it is viewed in its turn.
   * Nothing of the window is touched.
   */
  const viewing = $derived(showing.viewing);
  /** The file viewed, where one is: a PDF or an image selected alone. */
  const viewed = $derived.by(() => {
    const file = viewing && single ? files.get(single) : undefined;
    return file && viewable(file) ? file.hash : null;
  });

  function view(hash: string) {
    showing.selection = [hash];
    showing.viewing = true;
  }

  /** Back to the details of the file viewed, the list where it was. */
  function stopViewing() {
    showing.viewing = false;
    void tick().then(() => middle?.querySelector<HTMLElement>('[data-file-list]')?.focus());
  }

  // No file selected alone, as in another folder, ends the viewing.
  $effect(() => {
    if (!single) untrack(() => (showing.viewing = false));
  });

  // ---- what the tools of a file ask of the view (`tool-items.ts`) ----

  /** The pane of the file selected, which renames it at its head. */
  let pane = $state<{ rename: () => Promise<void> }>();
  /** A dialog of the tools over the view, for one file. */
  let dialog = $state<{ kind: 'searchable' | 'map'; hash: string } | null>(null);

  const host: ToolsHost = {
    view,
    print: (hash) => void printOne(hash),
    rename: (hash) => {
      showing.selection = [hash];
      showing.viewing = false;
      void tick().then(() => pane?.rename());
    },
    folders: (hashes) => folderItems(hashes),
    assign: (file) => (choosing = file),
    dialog: (kind, file) => (dialog = { kind, hash: file.hash }),
    replaced: (hash) => (showing.selection = [hash]),
    removed: () => (showing.selection = []),
  };

  async function addFiles() {
    const chosen = await open({ title: t('files-add-title'), multiple: true });
    if (!chosen) return;
    taken(await takeIn(Array.isArray(chosen) ? chosen : [chosen], folderId, false));
  }

  async function addFolder() {
    const chosen = await open({ title: t('files-add-folder-title'), directory: true });
    if (!chosen) return;
    taken(await takeIn(Array.isArray(chosen) ? chosen : [chosen], folderId, true));
  }

  /** What was taken in is selected, as far as it is in view. */
  function taken(result: Awaited<ReturnType<typeof takeIn>>) {
    if (!result) return;
    const fresh = result.files.map((f) => f.hash).filter((h) => shown.some((f) => f.hash === h));
    if (fresh.length) {
      showing.selection = fresh;
      queueMicrotask(() => list?.scrollTo(fresh[0]));
    }
  }

  /** The folders a file can be put in: the top, and every folder in its tree. */
  function folderItems(hashes: string[]): MenuItem[] {
    const here = (f: string | null) => hashes.every((h) => files.folderOf(files.get(h)!) === f);
    return [
      {
        label: t('files-at-top'),
        icon: FileStack,
        disabled: here(null),
        action: () => void moveFiles(hashes, null),
      },
      ...(files.folders.length ? [{ kind: 'separator' } as MenuItem] : []),
      ...treeMenu(
        files.folders,
        (f) => ({ disabled: here(f.id), action: () => void moveFiles(hashes, f.id) }),
        { icon: Folder },
      ),
    ];
  }

  /**
   * What can be done with the files chosen in the list, in its menu: for
   * one, the tools of its pane (`tool-items.ts`); for several, what is done to
   * them together.
   */
  function fileItems(chosen: FileView[]): MenuItem[] {
    if (chosen.length === 1) return toolMenu(fileTools(chosen[0], host));
    const hashes = chosen.map((f) => f.hash);
    // Several are gone through, each to its own reference.
    const goingThrough: MenuItem = {
      label: t('files-go-through-chosen', { count: chosen.length }),
      icon: ListChecks,
      action: () => goThrough(hashes),
    };
    const moving: MenuItem = {
      kind: 'submenu',
      label: t('files-move-to'),
      icon: FolderInput,
      items: folderItems(hashes),
    };
    const exporting: MenuItem = {
      label: t('files-export-chosen', { count: chosen.length }),
      icon: FolderOutput,
      action: () => void exportFiles({ kind: 'files', hashes }, hashes.length),
    };
    // To the tabs of a project chosen in a submenu: the PDFs and images among them.
    const readable = chosen.filter((f) => f.exists && (f.kind === 'pdf' || f.kind === 'picture'));
    const toTabs: MenuItem = {
      kind: 'submenu',
      label: t('files-show'),
      icon: PanelRight,
      disabled: !readable.length || !anyProject(),
      items: tabsItems(readable.map((f) => f.hash)),
    };
    const naming: MenuItem = {
      label: t('files-name-by-references'),
      icon: Tag,
      disabled: !chosen.some((f) => f.references.length),
      action: () => void nameByReference(hashes),
    };
    const removing: MenuItem[] = [
      { kind: 'separator' },
      {
        label: t('files-remove'),
        icon: Trash2,
        danger: true,
        shortcut: 'Del',
        action: () => void removeFiles(chosen),
      },
    ];
    // Several files are gone through, each to its own reference: none is
    // given to one reference with the others in one step.
    return [
      goingThrough,
      naming,
      ...(readable.length ? [toTabs] : []),
      moving,
      exporting,
      ...outwardItems(outwardOf(chosen.filter((f) => f.exists))),
      // The PDFs among them made smaller, or copied, together.
      ...smallerManyItems(chosen),
      ...copyManyItems(chosen),
      ...removing,
    ];
  }

  // ---- printing ----

  /** A PDF whose pages to print are being asked, with what is known of it. */
  let printAsked = $state<{ hash: string; facts: FileFacts } | null>(null);

  /**
   * Prints a PDF or an image of the library from its menu or its pane, as a
   * file in a view prints: a picture at once, a PDF once its pages are chosen.
   */
  async function printOne(hash: string) {
    let facts: FileFacts;
    try {
      facts = await fileFacts(hash);
    } catch (e) {
      notifyError(t('viewer-print-failed'), e);
      return;
    }
    if (facts.locked || facts.pages < 1) {
      notify(t(facts.locked ? 'viewer-locked' : 'viewer-print-failed'));
      return;
    }
    if (facts.picture) void printFile(hash, facts, 1, 1);
    else printAsked = { hash, facts };
  }

  /**
   * The going-through from the head: of the files selected, else of those of
   * the folder in view and under it that have no reference, else of all
   * that have none.
   */
  function goThroughHere() {
    const hashes = showing.selection.length
      ? showing.selection
      : unassignedIn(folderId).length
        ? unassignedIn(folderId)
        : unassignedIn(null);
    if (hashes.length) goThrough(hashes);
    else notify(t('files-go-through-nothing'));
  }

  /** What is done from the head, in the menu beside Add files. */
  function headItems(): MenuItem[] {
    return [
      { label: t('files-add'), icon: FilePlus, action: () => void addFiles() },
      {
        label: t('files-add-folder'),
        icon: FolderUp,
        action: () => void addFolder(),
      },
      { kind: 'separator' },
      {
        label: folder ? t('files-folder-new-in', { name: folder.name }) : t('files-folder-new'),
        icon: FolderPlus,
        // Named in the tree, in the pane at the left.
        action: () => {
          showList('files');
          filesUi.folderAsked = { parent: folderId };
        },
      },
      { kind: 'separator' },
      ...(filesUi.lastDone
        ? [
            {
              label: t('files-undo-last', { count: filesUi.lastDone.assigned.length }),
              icon: Undo2,
              action: () => void undoLast(),
            } as MenuItem,
          ]
        : []),
      {
        label: t('files-export-all'),
        icon: FolderOutput,
        disabled: !files.files.length,
        action: () => void exportFiles({ kind: 'all' }, files.files.length),
      },
    ];
  }

  function filterMenu(event: MouseEvent) {
    const option = (value: FileKind | 'all', label: string): MenuItem => ({
      label,
      checked: showing.kind === value,
      action: () => (showing.kind = value),
    });
    openMenu(
      event.currentTarget as HTMLElement,
      [
        { kind: 'heading', label: t('files-filter-kind') },
        option('all', t('files-filter-all')),
        option('pdf', t('files-filter-pdf')),
        option('picture', t('files-filter-picture')),
        option('document', t('files-filter-document')),
        option('font', t('files-filter-font')),
        option('other', t('files-filter-other')),
        { kind: 'separator' },
        {
          label: t('files-filter-unassigned'),
          checked: showing.unassignedOnly,
          action: () => (showing.unassignedOnly = !showing.unassignedOnly),
        },
        { kind: 'separator' },
        {
          label: t('files-filter-search-all'),
          checked: showing.searchAll,
          action: () => (showing.searchAll = !showing.searchAll),
        },
      ],
      { align: 'end' },
    );
  }

  /**
   * Which way the files are sorted, in words that fit what they are sorted
   * by, as every list's menu says it: each with whether it is
   * the descending way.
   */
  function whichWay(key: SortKey): [string, boolean][] {
    if (key === 'added')
      return [
        [t('files-sort-newest'), true],
        [t('files-sort-oldest'), false],
      ];
    if (key === 'size')
      return [
        [t('files-sort-largest'), true],
        [t('files-sort-smallest'), false],
      ];
    if (key === 'kind')
      return [
        [t('files-sort-pdfs-first'), false],
        [t('files-sort-others-first'), true],
      ];
    return [
      [t('files-sort-a-z'), false],
      [t('files-sort-z-a'), true],
    ];
  }

  function sortMenu(event: MouseEvent) {
    const option = (key: SortKey, label: string): MenuItem => ({
      label,
      checked: showing.sort === key,
      action: () => {
        // Which way is chosen under the line; what is chosen already stays as it is.
        if (showing.sort !== key) {
          showing.sort = key;
          showing.descending = firstDescending(key);
        }
      },
    });
    openMenu(
      event.currentTarget as HTMLElement,
      [
        option('folder', t('files-sort-folder')),
        option('name', t('files-sort-name')),
        option('size', t('files-sort-size')),
        option('reference', t('files-sort-reference')),
        option('added', t('files-sort-added')),
        option('kind', t('files-sort-kind')),
        { kind: 'separator' },
        ...whichWay(showing.sort).map(([label, down]) => ({
          label,
          checked: showing.descending === down,
          action: () => (showing.descending = down),
        })),
      ],
      { align: 'end' },
    );
  }

  /** How the files are shown: a list, or thumbnails in three sizes; and with the folders under the one in view, or not. */
  function viewMenu(event: MouseEvent) {
    const shape = (to: 'list' | 'grid', large: FilesShown['size'], label: string): MenuItem => ({
      label,
      checked: showing.mode === to && (to === 'list' || showing.size === large),
      action: () => {
        showing.mode = to;
        if (to === 'grid') showing.size = large;
      },
    });
    openMenu(
      event.currentTarget as HTMLElement,
      [
        shape('list', showing.size, t('files-as-list')),
        { kind: 'heading', label: t('files-as-grid') },
        shape('grid', 'small', t('files-size-small')),
        shape('grid', 'medium', t('files-size-medium')),
        shape('grid', 'large', t('files-size-large')),
        { kind: 'separator' },
        { kind: 'submenu', label: t('files-columns'), items: columnItems() },
        { kind: 'separator' },
        {
          label: t('files-include-subfolders'),
          checked: showing.below,
          action: () => (showing.below = !showing.below),
        },
      ],
      { align: 'end' },
    );
  }

  function clearFilters() {
    showing.kind = 'all';
    showing.unassignedOnly = false;
  }

  // The keys of the files, while they are shown: see `shell/keys`.
  onMount(() =>
    shortcuts.bind({
      'files-find': () => {
        searchField?.focus();
        searchField?.select();
      },
    }),
  );
</script>

<div
  class="files-view"
  style:--detail="{viewed ? columns.viewer : columns.detail}px"
  use:dropTarget={{
    accepts: ['files'],
    ondrop: (e) => void takeIn(e.payload.data as string[], folderId, true).then(taken),
  }}
>
  <section class="middle" bind:this={middle} aria-label={t('files-title')}>
    <header>
      <div class="search">
        <Search size={15} />
        <input
          bind:this={searchField}
          bind:value={showing.query}
          type="search"
          placeholder={folder && !showing.searchAll
            ? t('files-search-in', { name: folder.name })
            : typeShown && !showing.searchAll
              ? t('files-search-in', { name: placeName })
              : t('files-search')}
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
            aria-label={t('files-search-clear')}
            onclick={() => (showing.query = '')}
          >
            <X size={13} />
          </button>
        {/if}
      </div>
      <span class="filter">
        <IconButton
          label={filters ? t('files-filters-on', { count: filters }) : t('files-filters')}
          active={filters > 0}
          onclick={filterMenu}
          data-files-filter
        >
          <ListFilter size={15} />
        </IconButton>
        {#if filters}<span class="badge" aria-hidden="true">{filters}</span>{/if}
      </span>
      <IconButton label={t('files-sort')} onclick={sortMenu}><ArrowDownUp size={15} /></IconButton>
      <IconButton label={t('files-view')} onclick={viewMenu} data-files-view
        ><LayoutGrid size={15} /></IconButton
      >
      <!-- An icon only: the search keeps its room in a narrow head. -->
      <IconButton
        label={t('files-go-through-head')}
        onclick={goThroughHere}
        disabled={!files.files.length}
        data-go-through
      >
        <ListChecks size={15} />
      </IconButton>
      <div class="split">
        <Button variant="primary" onclick={() => void addFiles()}>
          {#snippet icon()}<FilePlus size={15} />{/snippet}
          {t('files-add')}
        </Button>
        <button
          type="button"
          class="split-more"
          aria-label={t('files-more')}
          data-files-more
          onclick={(e) => openMenu(e.currentTarget as HTMLElement, headItems(), { align: 'end' })}
        >
          <ChevronDown size={14} />
        </button>
      </div>
    </header>

    {#if files.loaded && unassignedHere.length && !filesUi.barHidden.has(folderId)}
      <UnassignedBar
        count={unassignedHere.length}
        ongo={() => goThrough(unassignedHere)}
        onhide={() => filesUi.barHidden.add(folderId)}
      />
    {/if}

    <div class="body">
      {#if !files.loaded}
        <div class="centre"><Spinner size={22} /></div>
      {:else if !files.files.length}
        <EmptyState icon={FileStack} title={t('files-empty')} text={t('files-empty-text')}>
          <Button variant="primary" onclick={() => void addFiles()}>{t('files-add')}</Button>
          <Button onclick={() => void addFolder()}>{t('files-add-folder')}</Button>
        </EmptyState>
      {:else if !scoped.length && typeShown}
        <EmptyState icon={FileStack} title={t('files-type-empty')} />
      {:else if !scoped.length}
        <EmptyState
          icon={Folder}
          title={t('files-folder-empty')}
          text={t('files-folder-empty-text')}
        >
          <Button onclick={() => void addFiles()}>{t('files-add')}</Button>
        </EmptyState>
      {:else if !shown.length}
        <EmptyState
          icon={filters ? ListFilter : SearchX}
          title={t('files-nothing-found')}
          text={filters ? t('files-nothing-passes') : t('files-nothing-found-text')}
        >
          {#if showing.query}
            <Button onclick={() => (showing.query = '')}>{t('files-search-clear')}</Button>
          {/if}
          {#if filters}
            <Button onclick={clearFilters}>{t('files-filter-clear')}</Button>
          {/if}
        </EmptyState>
      {:else}
        <FileList
          bind:this={list}
          files={shown}
          bind:selection={showing.selection}
          scroll={showing.scroll}
          onopen={(f) => {
            if (!f.exists) return;
            // A PDF or an image is viewed beside the list; another type is opened in its program.
            if (viewable(f)) view(f.hash);
            else void openStored(f.path);
          }}
          oncontext={(event, chosen) => openContextMenu(event, fileItems(chosen))}
          ondelete={(chosen) => void removeFiles(chosen)}
          onrename={(f) => host.rename(f.hash)}
          label={placeName}
          mode={showing.mode}
          size={showing.size}
          folders={showing.below || searchingAll || folderId === null}
          figuresIn={(hash) => figureUse.get(hash) ?? []}
          columns={showing.columns}
          sort={{ key: showing.sort, descending: showing.descending }}
          onsort={sortBy}
          oncolumns={(next) => (showing.columns = next)}
          oncolumnsmenu={(e) => openContextMenu(e, columnItems())}
        />
      {/if}
    </div>

    {#if files.loaded && files.files.length}
      <footer data-files-count>
        {#if showing.selection.length > 1}
          {t('files-selected-of', { selected: showing.selection.length, count: shown.length })}
        {:else if shown.length !== files.files.length}
          {t('files-shown-of', { shown: shown.length, count: files.files.length })}
        {:else}
          {t('files-count', { count: files.files.length })}
        {/if}
      </footer>
    {/if}
  </section>

  {#if viewed}
    <Divider
      label={t('library-resize-detail')}
      onmove={(dx) => columns.moveViewer(dx)}
      onreset={() => columns.resetViewer()}
    />
  {:else}
    <Divider
      label={t('library-resize-detail')}
      onmove={(dx) => columns.moveDetail(dx)}
      onreset={() => columns.resetDetail()}
    />
  {/if}
  <aside class="detail" aria-label={t('files-file')}>
    {#if viewed}
      <FileReader hash={viewed} onback={stopViewing} backLabel={t('files-back-to-details')} />
    {:else if single && files.get(single)}
      {#key single}
        <FilePane bind:this={pane} hash={single} {host} />
      {/key}
    {:else if showing.selection.length > 1}
      {@const chosen = files.files.filter((f) => showing.selection.includes(f.hash))}
      <EmptyState title={t('files-selected', { count: showing.selection.length })} compact>
        <Button
          variant="primary"
          onclick={() => goThrough(chosen.map((f) => f.hash))}
          data-go-through-chosen
        >
          {t('files-go-through-chosen', { count: chosen.length })}
        </Button>
        <Button
          onclick={(e) =>
            openMenu(e.currentTarget as HTMLElement, folderItems(showing.selection), {
              align: 'start',
            })}
        >
          {t('files-move')}
        </Button>
        <Button
          onclick={() =>
            void exportFiles({ kind: 'files', hashes: chosen.map((f) => f.hash) }, chosen.length)}
        >
          {t('files-export-chosen', { count: chosen.length })}
        </Button>
        <Button variant="danger" onclick={() => void removeFiles(chosen)}>
          {t('files-remove')}
        </Button>
      </EmptyState>
    {:else if files.loaded && files.files.length}
      {@const here = scoped}
      <div class="unselected" data-unselected>
        <EmptyState
          icon={FileStack}
          title={t('files-none-selected')}
          text={t('files-none-selected-text')}
          compact
        >
          <p class="tally">
            {t('files-tally', {
              name: placeName,
              count: here.length,
              unassigned: here.filter(isUnassigned).length,
            })}
          </p>
        </EmptyState>
      </div>
    {/if}
  </aside>
</div>

{#if choosing}
  {@const chosen = choosing}
  <ReferenceChooser
    title={t('files-assign-title', { name: chosen.name })}
    onpick={(id) => void assign(chosen, id)}
    onclose={() => (choosing = null)}
  />
{/if}

{#if dialog && files.get(dialog.hash)}
  {@const file = files.get(dialog.hash)!}
  {#if dialog.kind === 'searchable'}
    <SearchableDialog
      file={storedOf(file)}
      ondone={async (made) => {
        await Promise.all([files.reload(), file.references.length ? library.reload() : null]);
        if (made.hash !== file.hash) showing.selection = [made.hash];
      }}
      onclose={() => (dialog = null)}
    />
  {:else}
    <PdfMapDialog file={storedOf(file)} onclose={() => (dialog = null)} />
  {/if}
{/if}

{#if printAsked}
  <PrintRangeDialog
    count={printAsked.facts.pages}
    page={1}
    onprint={(from, to) => {
      const asked = printAsked;
      printAsked = null;
      if (asked) void printFile(asked.hash, asked.facts, from, to);
    }}
    onclose={() => (printAsked = null)}
  />
{/if}

<style>
  /* The column at the right is as wide as it was dragged to be, the same
     as for the references; in a narrow window it gives way first. */
  .files-view {
    display: grid;
    grid-template-columns: minmax(360px, 1fr) auto minmax(0, var(--detail));
    height: 100%;
    min-height: 0;
  }
  .files-view:global([data-drop-over]) .middle {
    box-shadow: inset 0 0 0 2px var(--accent);
  }
  @media (max-width: 760px) {
    .files-view {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    }
    .files-view > :global(.divider) {
      display: none;
    }
    .middle header {
      flex-wrap: wrap;
      height: auto;
      min-height: var(--bar-h);
      padding-block: 6px;
    }
  }
  .middle {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    container-type: inline-size;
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
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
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
    flex: none;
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
  .unselected {
    height: 100%;
  }
  .tally {
    margin: 0;
    text-align: center;
    color: var(--ink-4);
    font-size: var(--text-sm);
  }
  .detail {
    min-width: 0;
    min-height: 0;
    overflow-y: auto;
    background: var(--paper-raised);
  }
  /* Where the columns beside it have been dragged wide, the head takes two
     lines: the search below the buttons, as wide as the column. */
  @container (max-width: 620px) {
    header {
      flex-wrap: wrap;
      height: auto;
      min-height: var(--bar-h);
      padding-block: 6px;
    }
    .search {
      order: 10;
      flex: 1 0 100%;
    }
  }
</style>
