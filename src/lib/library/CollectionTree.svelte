<script module lang="ts">
  import { SvelteSet } from 'svelte/reactivity';

  /** The collections folded, kept while the application runs. */
  const collapsed = new SvelteSet<string>();
</script>

<script lang="ts">
  /**
   * The collections of the references, in the pane at the left of the window: all the references at
   * the top, then the collections, each with how many it has with those within it. References and
   * collections are dragged onto the collections, and what is dropped from the desktop is taken in.
   */
  import { onMount, tick } from 'svelte';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Folder from '@lucide/svelte/icons/folder';
  import FolderInput from '@lucide/svelte/icons/folder-input';
  import FolderPlus from '@lucide/svelte/icons/folder-plus';
  import LibraryBig from '@lucide/svelte/icons/library-big';
  import Pencil from '@lucide/svelte/icons/pencil';
  import Plus from '@lucide/svelte/icons/plus';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import {
    collectionAdd,
    collectionCreate,
    collectionDelete,
    collectionList,
    collectionMove,
    collectionRename,
    type Collection,
  } from '$lib/api/library';
  import { languages, t } from '$lib/i18n';
  import { library } from '$lib/references/library.svelte';
  import { importDropped } from '$lib/references/references.svelte';
  import { openItems } from '$lib/sides/opening';
  import type { CollectionShown } from '$lib/sides/viewing.svelte';
  import { confirm } from '$lib/ui/confirm.svelte';
  import { dropTarget, startDrag, type DropEvent } from '$lib/ui/drag.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openContextMenu, openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { rowsByKeys } from '$lib/ui/rows';
  import { treeMenu } from '$lib/ui/tree-menu';
  import { notifyError, notifyOk } from '$lib/ui/toast.svelte';

  interface Props {
    /** The collections that the sides show, which are marked. */
    shown: readonly CollectionShown[];
    /** A collection is opened, or all the references. */
    onselect: (id: string | null) => void;
    /** It is opened beside what is shown, where there is something to stand beside. */
    onbeside?: (id: string | null) => void;
    /** Whether the tree only chooses, as over a side: without menus, dragging and the making of things. */
    choosing?: boolean;
  }

  let { shown, onselect, onbeside, choosing = false }: Props = $props();

  /** The collection in view, of the side that has the focus first; none where no side shows one. */
  const selected = $derived((shown.find((s) => s.focused) ?? shown[0])?.collection ?? null);
  const inFocus = (id: string | null) => shown.some((s) => s.focused && s.collection === id);
  const inOther = (id: string | null) =>
    !inFocus(id) && shown.some((s) => !s.focused && s.collection === id);

  onMount(() => void library.load());

  /** The collection being named: its id, or 'new' with the parent it will lie in. */
  let naming = $state<{ id: string | 'new'; parent: string | null; value: string } | null>(null);
  let input = $state<HTMLInputElement>();

  interface Node {
    collection: Collection;
    depth: number;
    count: number;
    children: number;
  }

  const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });

  const nodes = $derived.by(() => {
    const out: Node[] = [];
    const walk = (parent: string | null, depth: number) => {
      const children = library.collections
        .filter((c) => (c.parent ?? null) === parent)
        .sort((a, b) => collator.compare(a.name, b.name));
      for (const c of children) {
        const kids = library.collections.filter((x) => x.parent === c.id).length;
        out.push({ collection: c, depth, count: library.idsIn(c.id).size, children: kids });
        if (!collapsed.has(c.id)) walk(c.id, depth + 1);
      }
    };
    walk(null, 0);
    return out;
  });

  async function refresh() {
    library.setCollections(await collectionList());
  }

  /** The names from the top down to a collection, for when its own is cut short. */
  function pathOf(id: string): string {
    const names: string[] = [];
    let at = library.collection(id);
    for (let steps = 0; at && steps <= library.collections.length; steps++) {
      names.unshift(at.name);
      at = at.parent ? library.collection(at.parent) : undefined;
    }
    return names.join(' / ');
  }

  async function begin(parent: string | null) {
    if (parent) collapsed.delete(parent);
    naming = { id: 'new', parent, value: '' };
    await tick();
    input?.focus();
  }

  async function rename(c: Collection) {
    naming = { id: c.id, parent: c.parent, value: c.name };
    await tick();
    input?.select();
  }

  let root = $state<HTMLElement>();

  /** The row of what was named by the keys has the focus again; where nothing was made, that of all the references. */
  function back(id: string | undefined) {
    void tick().then(() =>
      (
        root?.querySelector<HTMLElement>(`[data-collection="${id}"]`) ??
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
        const created = await collectionCreate(name, n.parent);
        await refresh();
        // Where the references are in view, it is shown at once.
        if (shown.length) onselect(created.id);
        if (keyed) back(created.id);
      } else {
        if (library.collection(n.id)?.name !== name) {
          await collectionRename(n.id, name);
          await refresh();
        }
        if (keyed) back(n.id);
      }
    } catch (error) {
      notifyError(t('library-collection-name-failed'), error);
    }
  }

  async function remove(c: Collection) {
    const inside = library.collections.filter((x) => x.parent === c.id).length;
    const ok = await confirm({
      title: t('library-collection-delete-title', { name: c.name }),
      message: t('library-collection-delete-message', { inside }),
      confirm: t('library-collection-delete'),
      danger: true,
    });
    if (!ok) return;
    try {
      // What showed it shows all the references.
      await collectionDelete(c.id);
      await refresh();
      if (document.activeElement === document.body) back(c.parent ?? undefined);
    } catch (error) {
      notifyError(t('library-collection-delete-failed'), error);
    }
  }

  /** Whether `id` lies within `ancestor`, at any depth. */
  function within(id: string, ancestor: string): boolean {
    let at = library.collection(id);
    while (at) {
      if (at.id === ancestor) return true;
      at = library.collection(at.parent);
    }
    return false;
  }

  /** The places a collection can be moved to: the top, and every collection but itself and those within it. */
  function moveItems(c: Collection): MenuItem[] {
    return [
      {
        label: t('library-collection-to-top'),
        icon: LibraryBig,
        disabled: !c.parent,
        action: () => move(c.id, null),
      },
      { kind: 'separator' },
      ...treeMenu(
        library.collections,
        (x) => ({ disabled: x.id === c.parent, action: () => move(c.id, x.id) }),
        { leave: (x) => x.id === c.id, icon: Folder },
      ),
    ];
  }

  /** The button at the head of the collections: a new collection, within the one in view when one is. */
  function add(event: MouseEvent) {
    const c = library.collection(selected);
    if (!c) {
      begin(null);
      return;
    }
    openMenu(
      event.currentTarget as HTMLElement,
      [
        { label: t('library-collection-new'), icon: FolderPlus, action: () => begin(null) },
        {
          label: t('library-collection-new-under', { name: c.name }),
          icon: FolderPlus,
          action: () => begin(c.id),
        },
      ],
      { align: 'end' },
    );
  }

  /** *Open* and what goes with it, of a collection or of all the references. */
  const opening = (id: string | null) =>
    openItems(
      { view: 'library', collection: id ?? undefined },
      inFocus(id),
      () => onselect(id),
      onbeside && (() => onbeside(id)),
    );

  function context(event: MouseEvent, c: Collection) {
    if (choosing) return event.preventDefault();
    openContextMenu(event, [
      ...opening(c.id),
      { kind: 'separator' },
      {
        label: t('library-collection-new-inside'),
        icon: FolderPlus,
        action: () => begin(c.id),
      },
      { label: t('common-rename'), icon: Pencil, shortcut: 'F2', action: () => rename(c) },
      {
        kind: 'submenu',
        label: t('library-collection-move-to'),
        icon: FolderInput,
        disabled: !c.parent && library.collections.length < 2,
        items: moveItems(c),
      },
      { kind: 'separator' },
      {
        label: t('library-collection-delete'),
        icon: Trash2,
        danger: true,
        action: () => remove(c),
      },
    ]);
  }

  async function move(id: string, parent: string | null) {
    try {
      await collectionMove(id, parent);
      await refresh();
    } catch (error) {
      notifyError(t('library-collection-move-failed'), error);
    }
  }

  async function drop(event: DropEvent, target: Collection | null) {
    const { payload } = event;
    try {
      if (payload.kind === 'references' && target) {
        const ids = payload.data as string[];
        const added = await collectionAdd(target.id, ids);
        await refresh();
        if (added === 0) notifyOk(t('library-collection-already', { name: target.name }));
        else notifyOk(t('library-collection-added', { count: added, name: target.name }));
      } else if (payload.kind === 'collection') {
        const id = payload.data as string;
        if (id !== target?.id) await move(id, target?.id ?? null);
      }
    } catch (error) {
      notifyError(t('library-not-done'), error);
    }
  }

  function toggle(id: string) {
    if (collapsed.has(id)) collapsed.delete(id);
    else collapsed.add(id);
  }

  /** The keys of every row: from row to row. */
  function through(event: KeyboardEvent) {
    rowsByKeys(event, root?.querySelectorAll<HTMLElement>('[data-place-row]') ?? []);
  }

  function onkeydown(event: KeyboardEvent, c: Collection, children: number) {
    if (children && event.key === (collapsed.has(c.id) ? 'ArrowRight' : 'ArrowLeft')) {
      event.preventDefault();
      toggle(c.id);
    } else if (event.key === 'F2' && !choosing) {
      event.preventDefault();
      rename(c);
    } else if (event.key === 'Delete' && !choosing) {
      event.preventDefault();
      remove(c);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onselect(c.id);
    } else through(event);
  }
</script>

{#snippet nameInput(depth: number)}
  <div class="item naming" style:padding-left="{10 + depth * 14 + 16}px">
    <Folder size={15} strokeWidth={1.6} />
    <input
      bind:this={input}
      bind:value={naming!.value}
      placeholder={t('library-collection-name')}
      aria-label={t('library-collection-name')}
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
  data-collections
  use:dropTarget={{
    accepts: ['files'],
    ondrop: (e) => void importDropped(e.payload.data as string[], selected),
  }}
>
  <button
    type="button"
    class="item all"
    class:selected={inFocus(null)}
    class:shown={inOther(null)}
    data-place-row
    data-marked={shown.some((s) => !s.collection) || undefined}
    aria-current={inFocus(null) || undefined}
    oncontextmenu={(e) => (choosing ? e.preventDefault() : openContextMenu(e, opening(null)))}
    use:dropTarget={{ accepts: ['collection'], ondrop: (e) => drop(e, null) }}
    onclick={() => onselect(null)}
    onkeydown={through}
  >
    <LibraryBig size={15} strokeWidth={1.6} />
    <span class="name truncate">{t('library-all-references')}</span>
    <span class="count">{library.entries.length.toLocaleString(languages.current)}</span>
  </button>

  <div class="heading">
    <span class="overline">{t('library-collections')}</span>
    {#if !choosing}
      <IconButton label={t('library-collection-new')} size="sm" onclick={add}
        ><Plus size={14} /></IconButton
      >
    {/if}
  </div>

  {#if naming?.id === 'new' && naming.parent === null}
    {@render nameInput(0)}
  {/if}

  {#each nodes as node (node.collection.id)}
    {@const c = node.collection}
    {#if naming?.id === c.id}
      {@render nameInput(node.depth)}
    {:else}
      <div
        class="item"
        class:selected={inFocus(c.id)}
        class:shown={inOther(c.id)}
        data-collection={c.id}
        data-place-row
        data-marked={shown.some((s) => s.collection === c.id) || undefined}
        role="button"
        tabindex="0"
        title={pathOf(c.id)}
        style:padding-left="{10 + node.depth * 14}px"
        use:dropTarget={{
          disabled: choosing,
          accepts: (p) =>
            p.kind === 'references' ||
            (p.kind === 'collection' && p.data !== c.id && !within(c.id, p.data as string)),
          ondrop: (e) => drop(e, c),
        }}
        onclick={() => onselect(c.id)}
        ondblclick={() => !choosing && rename(c)}
        oncontextmenu={(e) => context(e, c)}
        aria-expanded={node.children ? !collapsed.has(c.id) : undefined}
        aria-current={inFocus(c.id) || undefined}
        onkeydown={(e) => onkeydown(e, c, node.children)}
        onpointerdown={(e) =>
          !choosing && startDrag(e, () => ({ kind: 'collection', data: c.id, label: c.name }))}
      >
        <button
          type="button"
          class="twisty"
          class:open={!collapsed.has(c.id)}
          class:hidden={node.children === 0}
          aria-label={collapsed.has(c.id)
            ? t('library-collection-expand')
            : t('library-collection-collapse')}
          tabindex="-1"
          onclick={(e) => {
            e.stopPropagation();
            toggle(c.id);
          }}
        >
          <ChevronRight size={13} />
        </button>
        <Folder size={15} strokeWidth={1.6} />
        <span class="name truncate">{c.name}</span>
        <span class="count">{node.count.toLocaleString(languages.current)}</span>
      </div>
    {/if}
    {#if naming?.id === 'new' && naming.parent === c.id}
      {@render nameInput(node.depth + 1)}
    {/if}
  {/each}

  {#if !nodes.length && !naming}
    <p class="none">{t('library-collections-hint')}</p>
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
