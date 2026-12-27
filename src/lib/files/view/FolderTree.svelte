<script lang="ts">
  /**
   * The folders of the files of the library, in the pane at the left of the
   * window, as the collections of the references are: all the files
   * at the top, the types of files under it, each showing
   * every file of its type wherever it lies, then the folders, each with how
   * many files are in it and under it. A type is no folder: it is not
   * renamed, moved or deleted, and nothing is dropped on it. Files and
   * folders are dragged onto the folders, and files and folders from the
   * desktop are taken into them.
   */
  import { onMount, tick, untrack } from 'svelte';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Files from '@lucide/svelte/icons/files';
  import Folder from '@lucide/svelte/icons/folder';
  import FolderInput from '@lucide/svelte/icons/folder-input';
  import FolderPlus from '@lucide/svelte/icons/folder-plus';
  import Pencil from '@lucide/svelte/icons/pencil';
  import Plus from '@lucide/svelte/icons/plus';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import ListChecks from '@lucide/svelte/icons/list-checks';
  import FolderOutput from '@lucide/svelte/icons/folder-output';
  import {
    filesFolderCreate,
    filesFolderDelete,
    filesFolderMove,
    filesFolderRename,
    filesList,
    type FileFolder,
    type FileKind,
  } from '$lib/api/files';
  import { FILE_TYPES } from '$lib/state/router.svelte';
  import { byName, treeMenu } from '$lib/ui/tree-menu';
  import { ancestors, parentOf, pathOf } from '$lib/ui/folders';
  import { languages, t } from '$lib/i18n';
  import { library } from '$lib/references/library.svelte';
  import { ask, confirm } from '$lib/ui/confirm.svelte';
  import { dropTarget, startDrag, type DropEvent } from '$lib/ui/drag.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openContextMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { rowsByKeys } from '$lib/ui/rows';
  import { notifyError, notifyOk } from '$lib/ui/toast.svelte';
  import { openItems } from '$lib/sides/opening';
  import type { FolderShown } from '$lib/sides/viewing.svelte';
  import { FILES_DRAGGED, KIND_ICONS, files } from '../store.svelte';
  import {
    exportFiles,
    filesUi,
    goThrough,
    moveFiles,
    takeIn,
    unassignedIn,
    useSaid,
  } from '../tools/doing.svelte';
  import { smallerManyItems } from '../tools/smaller-many.svelte';
  import { copyManyItems } from '../tools/copy-many.svelte';

  interface Props {
    /** The folders and the types that the sides show, which are marked. */
    shown: readonly FolderShown[];
    /** A folder is opened, or all the files. */
    onselect: (id: string | null) => void;
    /** Every file of a type is shown. */
    ontype: (type: FileKind) => void;
    /** A folder, a type or all the files are opened beside what is shown, where there is something to stand beside. */
    onbeside?: (place: { folder?: string; type?: FileKind }) => void;
    /** Whether the tree only chooses, as over a side: without menus, dragging and the making of things. */
    choosing?: boolean;
  }

  let { shown, onselect, ontype, onbeside, choosing = false }: Props = $props();

  /** The folder in view, of the side that has the focus first; none where no side shows one. */
  const selected = $derived((shown.find((s) => s.focused) ?? shown[0])?.folder ?? null);
  const isAt = (s: FolderShown, folder: string | null, type: FileKind | null) =>
    s.type === type && (!!type || s.folder === folder);
  const inFocus = (folder: string | null, type: FileKind | null = null) =>
    shown.some((s) => s.focused && isAt(s, folder, type));
  const inOther = (folder: string | null, type: FileKind | null = null) =>
    !inFocus(folder, type) && shown.some((s) => isAt(s, folder, type));

  onMount(() => void files.load());

  /** How many files there are of each type. */
  const ofType = $derived.by(() => {
    const counts = new Map<FileKind, number>();
    for (const f of files.files) counts.set(f.kind, (counts.get(f.kind) ?? 0) + 1);
    return counts;
  });

  /** The words of a type's row: the plural, as the filter says it. */
  function typeWords(kind: FileKind): string {
    return t(`files-filter-${kind}`);
  }

  /** What a folder dragged in the tree is. */
  const FOLDER_DRAGGED = 'file-folder';

  /** The folders folded, kept while the application runs. */
  const collapsed = filesUi.collapsed;
  /** The folder being named: its id, or 'new' with the parent it will lie in. */
  let naming = $state<{ id: string | 'new'; parent: string | null; value: string } | null>(null);
  let input = $state<HTMLInputElement>();

  interface Node {
    folder: FileFolder;
    depth: number;
    count: number;
    children: number;
  }

  const nodes = $derived.by(() => {
    const folders = files.folders;
    const out: Node[] = [];
    // How many files each folder holds, with those of the folders under it.
    const direct = new Map<string, number>();
    for (const f of files.files) {
      const at = files.folderOf(f);
      if (at) direct.set(at, (direct.get(at) ?? 0) + 1);
    }
    const counts = new Map<string, number>();
    const count = (id: string): number => {
      const known = counts.get(id);
      if (known !== undefined) return known;
      let n = direct.get(id) ?? 0;
      for (const f of folders) if (parentOf(folders, f) === id) n += count(f.id);
      counts.set(id, n);
      return n;
    };
    const walk = (parent: string | null, depth: number) => {
      const children = folders.filter((f) => parentOf(folders, f) === parent).sort(byName);
      for (const f of children) {
        const kids = folders.filter((x) => parentOf(folders, x) === f.id).length;
        out.push({ folder: f, depth, count: count(f.id), children: kids });
        if (!collapsed.has(f.id)) walk(f.id, depth + 1);
      }
    };
    walk(null, 0);
    return out;
  });

  // The folder in view is open to be seen, and so is every folder it lies in.
  $effect(() => {
    const up = ancestors(files.folders, selected).slice(1);
    if (up.some((id) => collapsed.has(id))) {
      for (const id of up) collapsed.delete(id);
    }
  });

  async function refresh() {
    files.setFolders((await filesList()).folders);
  }

  // A new folder asked for from the view of the files is named here, once the tree is drawn.
  $effect(() => {
    const asked = filesUi.folderAsked;
    if (!asked || choosing) return;
    untrack(() => {
      filesUi.folderAsked = null;
      void begin(asked.parent);
    });
  });

  /** Begins naming a new folder, in `parent` or at the top. */
  async function begin(parent: string | null) {
    if (parent) {
      collapsed.delete(parent);
    }
    naming = { id: 'new', parent, value: '' };
    await tick();
    input?.focus();
  }

  async function rename(f: FileFolder) {
    naming = { id: f.id, parent: f.parent ?? null, value: f.name };
    await tick();
    input?.select();
  }

  let root = $state<HTMLElement>();

  /** The row of what was named by the keys has the focus again; where nothing was made, that of all the files. */
  function back(id: string | undefined) {
    void tick().then(() =>
      (
        root?.querySelector<HTMLElement>(`[data-folder="${id}"]`) ??
        root?.querySelector<HTMLElement>('[data-place-row]')
      )?.focus(),
    );
  }

  /** Keeps the name that is written; `keyed`, where Enter did, the focus then goes to its row. */
  async function commit(keyed = false) {
    const n = naming;
    if (!n) return;
    naming = null;
    const name = n.value.trim();
    if (!name) {
      if (keyed) back(n.id);
      return;
    }
    try {
      if (n.id === 'new') {
        const created = await filesFolderCreate(name, n.parent);
        await refresh();
        // Where the files are in view, it is shown at once.
        if (shown.length) onselect(created.id);
        if (keyed) back(created.id);
      } else {
        if (files.folder(n.id)?.name !== name) {
          await filesFolderRename(n.id, name);
          await refresh();
        }
        if (keyed) back(n.id);
      }
    } catch (error) {
      notifyError(t('files-folder-name-failed'), error);
    }
  }

  /**
   * Deletes a folder, after asking what becomes of what is in it: the
   * folders under it move up a level or are deleted with it, and the files
   * in the folders that are deleted are put in the folder it stood in or
   * are deleted from the library.
   */
  async function remove(f: FileFolder) {
    const title = t('files-folder-delete-title', { name: f.name });
    const subfolders = files.descendants(f.id).size - 1;
    let withFolders = false;
    if (subfolders) {
      const answer = await ask({
        title,
        message: t('files-folder-delete-subfolders', { count: subfolders }),
        confirm: t('files-folder-delete-all-under'),
        alternative: t('files-folder-move-up'),
        danger: true,
      });
      if (answer === 'cancel') return;
      withFolders = answer === 'confirm';
    }
    const inside = files.inFolder(f.id, withFolders);
    const assigned = inside.filter((file) => file.references.length).length;
    let withFiles = false;
    if (inside.length) {
      const said = t(
        withFolders ? 'files-folder-delete-files-under' : 'files-folder-delete-files',
        {
          count: inside.length,
        },
      );
      const answer = await ask({
        title,
        message: [
          said,
          ...(assigned ? [t('files-folder-delete-files-assigned', { count: assigned })] : []),
          ...useSaid(inside),
        ].join(' '),
        confirm: t('files-folder-files-delete'),
        alternative: t('files-folder-files-to-parent'),
        danger: true,
      });
      if (answer === 'cancel') return;
      withFiles = answer === 'confirm';
    }
    if (!subfolders && !inside.length) {
      const ok = await confirm({
        title,
        message: t('files-folder-delete-empty'),
        confirm: t('files-folder-delete'),
        danger: true,
      });
      if (!ok) return;
    }
    try {
      const removed = await filesFolderDelete(f.id, withFolders, withFiles);
      if (selected && files.descendants(f.id).has(selected)) onselect(f.parent ?? null);
      await files.reload();
      if (withFiles && assigned) await library.reload();
      if (document.activeElement === document.body) back(f.parent ?? undefined);
      if (removed) notifyOk(t('files-removed', { count: removed }));
    } catch (error) {
      notifyError(t('files-folder-delete-failed'), error);
      await files.reload();
    }
  }

  async function move(id: string, parent: string | null) {
    try {
      await filesFolderMove(id, parent);
      await refresh();
    } catch (error) {
      notifyError(t('files-folder-move-failed'), error);
    }
  }

  /** The places a folder can be moved to: the top, and every folder but itself and those under it. */
  function moveItems(f: FileFolder): MenuItem[] {
    const under = files.descendants(f.id);
    return [
      {
        label: t('files-folder-to-top'),
        icon: Files,
        disabled: !f.parent,
        action: () => move(f.id, null),
      },
      { kind: 'separator' },
      ...treeMenu(
        files.folders,
        (x) => ({ disabled: x.id === f.parent, action: () => move(f.id, x.id) }),
        { leave: (x) => under.has(x.id), icon: Folder },
      ),
    ];
  }

  /** *Open* and what goes with it, of a folder, of a type or of all the files. */
  const opening = (folder: string | null, type: FileKind | null = null) =>
    openItems(
      { view: 'files', folder: folder ?? undefined, type: type ?? undefined },
      inFocus(folder, type),
      () => (type ? ontype(type) : onselect(folder)),
      onbeside && (() => onbeside({ folder: folder ?? undefined, type: type ?? undefined })),
    );
  /** The menu of a row, where the tree does more than choose. */
  const menu = (event: MouseEvent, items: () => MenuItem[]) =>
    choosing ? event.preventDefault() : openContextMenu(event, items());

  /** What can be done with a folder, in its menu. */
  function folderItems(f: FileFolder): MenuItem[] {
    return [
      ...opening(f.id),
      { kind: 'separator' },
      { label: t('files-folder-new-inside'), icon: FolderPlus, action: () => begin(f.id) },
      { label: t('common-rename'), icon: Pencil, shortcut: 'F2', action: () => rename(f) },
      {
        kind: 'submenu',
        label: t('files-folder-move-to'),
        icon: FolderInput,
        disabled: !f.parent && files.folders.length < 2,
        items: moveItems(f),
      },
      { kind: 'separator' },
      {
        label: t('files-folder-go-through'),
        icon: ListChecks,
        disabled: !unassignedIn(f.id).length,
        action: () => goThrough(unassignedIn(f.id)),
      },
      {
        label: t('files-export'),
        icon: FolderOutput,
        disabled: !files.inFolder(f.id).length,
        action: () => void exportFiles({ kind: 'folder', id: f.id }, files.inFolder(f.id).length),
      },
      // The PDFs in it and in the folders within it, made smaller or copied together.
      ...smallerManyItems(files.inFolder(f.id)),
      ...copyManyItems(files.inFolder(f.id)),
      { kind: 'separator' },
      { label: t('files-folder-delete'), icon: Trash2, danger: true, action: () => remove(f) },
    ];
  }

  async function drop(event: DropEvent, target: FileFolder | null) {
    const { payload } = event;
    if (payload.kind === FILES_DRAGGED) {
      await moveFiles(payload.data as string[], target?.id ?? null);
    } else if (payload.kind === FOLDER_DRAGGED) {
      const id = payload.data as string;
      if (id !== target?.id) await move(id, target?.id ?? null);
    } else if (payload.kind === 'files') {
      // From the desktop: taken in, a folder with its folders.
      await takeIn(payload.data as string[], target?.id ?? null, true);
    }
  }

  function accepts(target: FileFolder | null) {
    return (p: { kind: string; data: unknown }) =>
      p.kind === FILES_DRAGGED ||
      p.kind === 'files' ||
      (p.kind === FOLDER_DRAGGED &&
        (!target || (p.data !== target.id && !files.descendants(p.data as string).has(target.id))));
  }

  function toggle(id: string) {
    if (collapsed.has(id)) collapsed.delete(id);
    else collapsed.add(id);
  }

  /** The keys of every row: from row to row. */
  function through(event: KeyboardEvent) {
    rowsByKeys(event, root?.querySelectorAll<HTMLElement>('[data-place-row]') ?? []);
  }

  function onkeydown(event: KeyboardEvent, f: FileFolder, children: number) {
    if (children && event.key === (collapsed.has(f.id) ? 'ArrowRight' : 'ArrowLeft')) {
      event.preventDefault();
      toggle(f.id);
    } else if (event.key === 'F2' && !choosing) {
      event.preventDefault();
      rename(f);
    } else if (event.key === 'Delete' && !choosing) {
      event.preventDefault();
      remove(f);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onselect(f.id);
    } else through(event);
  }
</script>

{#snippet nameInput(depth: number)}
  <div class="item naming" style:padding-left="{10 + depth * 14 + 16}px">
    <Folder size={15} strokeWidth={1.6} />
    <input
      bind:this={input}
      bind:value={naming!.value}
      placeholder={t('files-folder-name')}
      aria-label={t('files-folder-name')}
      onblur={() => void commit()}
      onkeydown={(e) => {
        if (e.key === 'Enter') void commit(true);
        else if (e.key === 'Escape') {
          const id = naming?.id;
          naming = null;
          back(id);
        }
        e.stopPropagation();
      }}
    />
  </div>
{/snippet}

<div
  bind:this={root}
  class="tree"
  data-file-folders
  use:dropTarget={{
    accepts: ['files'],
    ondrop: (e) => void takeIn(e.payload.data as string[], selected, true),
  }}
>
  <button
    type="button"
    class="item all"
    class:selected={inFocus(null)}
    class:shown={inOther(null)}
    data-folder=""
    data-place-row
    data-marked={shown.some((s) => isAt(s, null, null)) || undefined}
    aria-current={inFocus(null) || undefined}
    oncontextmenu={(e) => menu(e, () => opening(null))}
    use:dropTarget={{ accepts: accepts(null), ondrop: (e) => void drop(e, null) }}
    onclick={() => onselect(null)}
    onkeydown={through}
  >
    <Files size={15} strokeWidth={1.6} />
    <span class="name truncate">{t('files-all')}</span>
    <span class="count">{files.files.length.toLocaleString(languages.current)}</span>
  </button>

  {#each FILE_TYPES as kind (kind)}
    {@const Icon = KIND_ICONS[kind]}
    <button
      type="button"
      class="item type"
      class:selected={inFocus(null, kind)}
      class:shown={inOther(null, kind)}
      data-file-type={kind}
      data-place-row
      data-marked={shown.some((s) => isAt(s, null, kind)) || undefined}
      aria-current={inFocus(null, kind) || undefined}
      onclick={() => ontype(kind)}
      onkeydown={through}
      oncontextmenu={(e) => menu(e, () => opening(null, kind))}
    >
      <Icon size={15} strokeWidth={1.6} />
      <span class="name truncate">{typeWords(kind)}</span>
      <span class="count">{(ofType.get(kind) ?? 0).toLocaleString(languages.current)}</span>
    </button>
  {/each}

  <div class="heading">
    <span class="overline">{t('files-folders')}</span>
    {#if !choosing}
      <IconButton label={t('files-folder-new')} size="sm" onclick={() => begin(null)}
        ><Plus size={14} /></IconButton
      >
    {/if}
  </div>

  {#if naming?.id === 'new' && naming.parent === null}
    {@render nameInput(0)}
  {/if}

  {#each nodes as node (node.folder.id)}
    {@const f = node.folder}
    {#if naming?.id === f.id}
      {@render nameInput(node.depth)}
    {:else}
      <div
        class="item"
        class:selected={inFocus(f.id)}
        class:shown={inOther(f.id)}
        role="button"
        tabindex="0"
        data-folder={f.id}
        data-place-row
        data-marked={shown.some((s) => isAt(s, f.id, null)) || undefined}
        title={pathOf(files.folders, f.id)}
        style:padding-left="{10 + node.depth * 14}px"
        use:dropTarget={{
          disabled: choosing,
          accepts: accepts(f),
          ondrop: (e) => void drop(e, f),
        }}
        onclick={() => onselect(f.id)}
        ondblclick={() => !choosing && rename(f)}
        oncontextmenu={(e) => menu(e, () => folderItems(f))}
        aria-expanded={node.children ? !collapsed.has(f.id) : undefined}
        aria-current={inFocus(f.id) || undefined}
        onkeydown={(e) => onkeydown(e, f, node.children)}
        onpointerdown={(e) =>
          !choosing && startDrag(e, () => ({ kind: FOLDER_DRAGGED, data: f.id, label: f.name }))}
      >
        <button
          type="button"
          class="twisty"
          class:open={!collapsed.has(f.id)}
          class:hidden={node.children === 0}
          aria-label={collapsed.has(f.id) ? t('files-folder-expand') : t('files-folder-collapse')}
          tabindex="-1"
          onclick={(e) => {
            e.stopPropagation();
            toggle(f.id);
          }}
        >
          <ChevronRight size={13} />
        </button>
        <Folder size={15} strokeWidth={1.6} />
        <span class="name truncate">{f.name}</span>
        <span class="count">{node.count.toLocaleString(languages.current)}</span>
      </div>
    {/if}
    {#if naming?.id === 'new' && naming.parent === f.id}
      {@render nameInput(node.depth + 1)}
    {/if}
  {/each}

  {#if !nodes.length && !naming}
    <p class="none">{t('files-folders-hint')}</p>
  {/if}
</div>

<style>
  .tree {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-height: 100%;
    padding: 0 2px 10px;
  }
  .item {
    display: flex;
    align-items: center;
    gap: 7px;
    width: 100%;
    height: 30px;
    padding: 0 8px 0 10px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    text-align: left;
    cursor: pointer;
  }
  .item.all {
    padding-left: 12px;
  }
  /* The types, under All files, of which each shows a part. */
  .item.type {
    padding-left: 26px;
  }
  .item:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .item.selected {
    background: var(--accent-soft);
    color: var(--accent-strong);
    font-weight: 500;
  }
  /* What the other side shows: marked, quietly, as a document is. */
  .item.shown {
    box-shadow: inset 2px 0 0 var(--accent);
    font-weight: 500;
  }
  .item:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -2px;
  }
  .item:global([data-drop-over]) {
    background: var(--accent-soft);
    box-shadow: inset 0 0 0 1.5px var(--accent);
  }
  .name {
    flex: 1;
    min-width: 0;
  }
  .count {
    font-size: var(--text-xs);
    color: var(--ink-4);
    font-variant-numeric: tabular-nums;
  }
  .selected .count {
    color: var(--accent);
  }
  .twisty {
    display: inline-flex;
    width: 16px;
    height: 16px;
    margin-right: -3px;
    padding: 0;
    align-items: center;
    justify-content: center;
    border: none;
    border-radius: 3px;
    background: transparent;
    color: var(--ink-4);
    cursor: pointer;
    transition: transform var(--fast) var(--ease);
  }
  .twisty.open {
    transform: rotate(90deg);
  }
  .twisty.hidden {
    visibility: hidden;
  }
  .twisty:hover {
    color: var(--ink);
  }
  .heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 4px 2px 12px;
  }
  .naming {
    cursor: text;
    background: var(--paper-raised);
    box-shadow: inset 0 0 0 1.5px var(--accent);
  }
  .naming input {
    flex: 1;
    min-width: 0;
    border: none;
    background: transparent;
    outline: none;
  }
  .none {
    padding: 6px 12px;
    font-size: var(--text-sm);
    color: var(--ink-4);
    line-height: 1.5;
  }
</style>
