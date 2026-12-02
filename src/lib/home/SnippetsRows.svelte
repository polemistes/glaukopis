<script lang="ts">
  /**
   * Snippets in the list at the left (record 0159, in place of the column
   * of boxes of record 0103): its row, over the projects, and under it,
   * where it is unfolded (by hand, or at the start where its menu says
   * *Unfolded at start*, as a folder's does), its folders in their order, each with
   * how many snippets it holds, and under each its stacks that lie loose in
   * it, by name, unless the folder was folded. A press on Snippets shows
   * all snippets, on a folder that folder, on a stack the stack alone; the
   * row shown is marked. The tree is opened for it as the page opens it.
   *
   * What the column did is done here: a new folder from the menu of
   * Snippets' row and its +, named in place; a folder renamed in place by F2
   * or two presses, reordered by dragging and by Alt and the arrows, deleted
   * from its menu or by Delete (asked first where it holds snippets, which
   * go to the first); the folder that receives what comes from outside
   * marked with the tray and made that one from its menu; snippets and stacks
   * dragged onto a folder or a stack go into it; elements of a project dragged
   * onto a folder are copied into that folder, onto Snippets' own row into
   * the folder that receives (record 0146).
   *
   * The keys are the list's (`list-keys.ts`): the list reads these rows from
   * the page by their `data-row` and asks this of what its keys name.
   */
  import { tick } from 'svelte';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import FolderIcon from '@lucide/svelte/icons/folder';
  import FolderPlus from '@lucide/svelte/icons/folder-plus';
  import Inbox from '@lucide/svelte/icons/inbox';
  import Layers2 from '@lucide/svelte/icons/layers-2';
  import NotebookIcon from '@lucide/svelte/icons/notebook';
  import Pencil from '@lucide/svelte/icons/pencil';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import { languages, t } from '$lib/i18n';
  import { listUi } from './list.svelte';
  import { elementsIntoSnippets } from '$lib/notebook/between';
  import { draggedSnippets } from '$lib/notebook/dragged';
  import { FIRST_BOX } from '$lib/notebook/model/boxes';
  import type { BoxRecord } from '$lib/notebook/model/types';
  import { boxName, dropBefore, stackName } from '$lib/notebook/page.svelte';
  import { pageView } from '$lib/notebook/page-view.svelte';
  import { theSnippets } from '$lib/notebook/tree/open.svelte';
  import type { ElementsPayload } from '$lib/project/elements';
  import { router } from '$lib/state/router.svelte';
  import { settings } from '$lib/state/settings.svelte';
  import { confirm } from '$lib/ui/confirm.svelte';
  import { dropTarget, startDrag, type DropEvent } from '$lib/ui/drag.svelte';
  import { openContextMenu, openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import {
    folderKey,
    SNIPPETS_KEY,
    snippetsRows,
    snippetsThing,
    stackKey,
    topStack,
  } from './snippets-rows';

  /** What a folder of Snippets is dragged as, among the others: its id. */
  const FOLDER_DRAGGED = 'notebook-box';

  interface Props {
    /** The row selected in the list, by its key. */
    selected: string | null;
    /** Which row the Tab key comes to: 0 for that one, -1 for the others. */
    tabOf: (key: string) => number;
    /** Where the rows at the top begin, and how far each step deeper is drawn in. */
    left: number;
    step: number;
    /** A row pressed: the list selects it. */
    onselect: (key: string) => void;
  }

  let { selected, tabOf, left, step, onselect }: Props = $props();

  const tree = $derived(theSnippets.current);
  const kept = $derived(settings.value.snippetsList);
  const unfolded = $derived(listUi.snippetsUnfolded);
  const folded = $derived(new Set(kept.folded));

  // Unfolded, Snippets is read as its page reads it, once.
  $effect(() => {
    if (unfolded && !tree) void theSnippets.open().catch(() => {});
  });

  const collator = $derived(new Intl.Collator(languages.current, { numeric: true }));
  const rows = $derived(
    tree && unfolded ? snippetsRows(tree, folded, stackName, (a, b) => collator.compare(a, b)) : [],
  );
  const order = $derived(tree?.boxes.map((b) => b.id) ?? []);
  const number = (n: number) => n.toLocaleString(languages.current);

  /** Whether the page of Snippets is shown. */
  const shown = $derived(router.route.view === 'notebook');
  /** The folder in view on the page; none for all snippets. */
  const boxShown = $derived(
    tree && pageView.box !== null && tree.boxes.some((b) => b.id === pageView.box)
      ? pageView.box
      : pageView.box === null
        ? null
        : FIRST_BOX,
  );
  /** The stack opened alone, as it stands in the list: the one at its top. */
  const stackShown = $derived(tree ? topStack(tree.stacks, pageView.stack) : null);

  // ---- what is shown ----

  /** Goes to the page of Snippets, where it is not shown: at the snippet left there where all are shown. */
  function toPage(all: boolean) {
    if (shown) return;
    router.go(all ? (router.lastNotebook ?? { view: 'notebook' }) : { view: 'notebook' });
  }

  /** Shows all snippets, or a folder. */
  function showFolder(id: string | null) {
    pageView.setStack(null);
    pageView.setBox(id);
    // On the surface, its frame is brought into view; all of them for Snippets.
    pageView.bring(id);
    toPage(id === null);
  }

  function showStack(id: string) {
    const stack = tree?.stacks.get(id);
    if (!stack) return;
    pageView.setStack(id, stack.box);
    toPage(false);
  }

  // ---- folding, kept on this computer ----

  function toggleSnippets() {
    listUi.foldSnippets(!unfolded);
  }

  function toggleFolder(id: string) {
    settings.set('snippetsList', {
      folded: folded.has(id) ? kept.folded.filter((x) => x !== id) : [...kept.folded, id],
    });
  }

  // ---- naming in place ----

  /** The folder being named: by its id, or 'new' for one to be made. */
  let naming = $state<{ id: string | 'new' } | null>(null);
  let typed = $state('');
  let input = $state<HTMLInputElement>();

  async function nameInPlace(id: string | 'new', value: string, select = true) {
    if (!tree) return;
    listUi.foldSnippets(true);
    naming = { id };
    typed = value;
    await tick();
    input?.focus();
    if (select) input?.select();
    else input?.setSelectionRange(value.length, value.length);
  }

  /** Begins a new folder, named in place at the end of the folders. */
  export function newFolder() {
    void nameInPlace('new', '');
  }

  function commit() {
    const nb = tree;
    if (!naming || !nb) return;
    const { id } = naming;
    const value = typed;
    naming = null;
    if (id === 'new') {
      if (!value.trim()) return;
      nb.checkpoint();
      const made = nb.addBox(value);
      nb.checkpoint();
      // Made while Snippets is shown, it is shown; elsewhere, it is only there.
      if (shown) showFolder(made);
      onselect(folderKey(made));
      return;
    }
    nb.checkpoint();
    nb.renameBox(id, value);
    nb.checkpoint();
    onselect(folderKey(id));
  }

  // ---- what is done to a folder ----

  async function deleteFolder(b: BoxRecord) {
    const nb = tree;
    if (!nb || b.id === FIRST_BOX) return;
    let holds = 0;
    for (const s of nb.snippets.values()) if (s.box === b.id) holds++;
    if (holds) {
      const ok = await confirm({
        title: t('notebook-box-delete-title', { name: boxName(b) }),
        message: t('notebook-box-delete-message', {
          count: holds,
          first: boxName(nb.boxes[0]),
        }),
        confirm: t('common-delete'),
        danger: true,
      });
      if (!ok) return;
    }
    nb.checkpoint();
    nb.deleteBox(b.id);
    nb.checkpoint();
    if (pageView.box === b.id) pageView.setBox(FIRST_BOX);
    if (folded.has(b.id))
      settings.set('snippetsList', { folded: kept.folded.filter((x) => x !== b.id) });
  }

  /** Makes a folder the one that receives what comes from outside; chosen on the one that does, the first receives again. */
  function receiveIn(b: BoxRecord) {
    const nb = tree;
    if (!nb) return;
    nb.checkpoint();
    nb.receiveIn(nb.receiving === b.id ? FIRST_BOX : b.id);
    nb.checkpoint();
  }

  /** A folder one step up or down among the others; the first stays first. */
  function shiftFolder(id: string, by: -1 | 1) {
    const nb = tree;
    const at = order.indexOf(id);
    if (!nb || at <= 0) return;
    const to = at + by;
    if (to <= 0 || to >= order.length) return;
    nb.checkpoint();
    nb.moveBox(id, by < 0 ? order[to] : (order[to + 1] ?? null));
    nb.checkpoint();
  }

  /** Snippets and stacks dropped on a folder go into it. */
  function moveInto(ids: string[], box: string) {
    const nb = tree;
    if (!nb || !ids.length) return;
    nb.checkpoint();
    nb.moveToBox(ids, box);
    nb.checkpoint();
  }

  function folderOf(id: string): BoxRecord | undefined {
    return tree?.boxes.find((b) => b.id === id);
  }

  function snippetsItems(): MenuItem[] {
    return [
      { label: t('notebook-box-new'), icon: FolderPlus, action: newFolder },
      {
        label: unfolded ? t('home-fold') : t('home-unfold'),
        action: toggleSnippets,
      },
      // As a folder says it of itself: folded at the start, where nothing else was said.
      {
        label: t('home-folder-open-at-start'),
        checked: settings.value.snippetsUnfolded,
        action: () => settings.set('snippetsUnfolded', !settings.value.snippetsUnfolded),
      },
    ];
  }

  function folderItems(b: BoxRecord): MenuItem[] {
    return [
      {
        label: t('common-rename'),
        icon: Pencil,
        shortcut: 'F2',
        action: () => void nameInPlace(b.id, b.name),
      },
      {
        label: t('notebook-box-receives'),
        icon: Inbox,
        checked: tree?.receiving === b.id,
        action: () => receiveIn(b),
      },
      ...(b.id === FIRST_BOX
        ? []
        : [
            {
              label: t('common-delete'),
              icon: Trash2,
              danger: true,
              shortcut: 'Del',
              action: () => void deleteFolder(b),
            },
          ]),
    ];
  }

  // The menu of a folder is the page's too, on the head of the folder's frame.
  $effect(() => {
    pageView.giveFolderMenu((id) => {
      const b = folderOf(id);
      return b ? folderItems(b) : [];
    });
    return () => pageView.giveFolderMenu(null);
  });

  // ---- what the keys of the list ask of these rows ----

  /** Whether a key of the list is one of these rows. */
  export function owns(key: string): boolean {
    return snippetsThing(key) !== null;
  }

  /** Folds or unfolds what is under a row. */
  export function toggle(key: string) {
    const thing = snippetsThing(key);
    if (thing?.kind === 'snippets') toggleSnippets();
    else if (thing?.kind === 'folder') toggleFolder(thing.id);
  }

  /** What a press on a row does: shows all snippets, a folder or a stack. */
  export function open(key: string) {
    const thing = snippetsThing(key);
    if (thing?.kind === 'snippets') showFolder(null);
    else if (thing?.kind === 'folder') showFolder(thing.id);
    else if (thing?.kind === 'stack') showStack(thing.id);
  }

  export function rename(key: string, startingWith?: string) {
    const thing = snippetsThing(key);
    const b = thing?.kind === 'folder' ? folderOf(thing.id) : undefined;
    if (b) void nameInPlace(b.id, startingWith ?? b.name, startingWith === undefined);
  }

  export function remove(key: string) {
    const thing = snippetsThing(key);
    const b = thing?.kind === 'folder' ? folderOf(thing.id) : undefined;
    if (b) void deleteFolder(b);
  }

  export function shift(key: string, by: -1 | 1) {
    const thing = snippetsThing(key);
    if (thing?.kind === 'folder') shiftFolder(thing.id, by);
  }

  /** Ctrl+Z on a row of Snippets undoes what was done in Snippets, Ctrl+Shift+Z does it again. */
  export function undo(again: boolean) {
    if (again) tree?.redo();
    else tree?.undo();
  }

  /** The menu of a row, opened at it. */
  export function menu(key: string, at: HTMLElement) {
    const thing = snippetsThing(key);
    const b = thing?.kind === 'folder' ? folderOf(thing.id) : undefined;
    const items = thing?.kind === 'snippets' ? snippetsItems() : b ? folderItems(b) : null;
    if (items) openMenu(at, items, { align: 'start' });
  }

  // ---- dragging and dropping ----

  /** Where a folder dragged over a row would be put: above it or below it. */
  let line = $state<{ id: string; lower: boolean } | null>(null);

  function lowerHalf(event: DropEvent): boolean {
    const r = event.target.getBoundingClientRect();
    return event.y > r.top + r.height / 2;
  }

  function overFolder(event: DropEvent | null, b: BoxRecord) {
    if (!event || event.payload.kind !== FOLDER_DRAGGED) {
      if (line?.id === b.id) line = null;
      return;
    }
    line = { id: b.id, lower: b.id === FIRST_BOX || lowerHalf(event) };
  }

  function dropOnFolder(event: DropEvent, b: BoxRecord) {
    line = null;
    const nb = tree;
    if (!nb) return;
    const ids = draggedSnippets(event.payload);
    if (ids) return moveInto(ids, b.id);
    if (event.payload.kind === 'elements') {
      const data = event.payload.data as ElementsPayload;
      void elementsIntoSnippets(data.project, data.ids, b.id, event.copy);
      return;
    }
    if (event.payload.kind !== FOLDER_DRAGGED) return;
    nb.checkpoint();
    nb.moveBox(
      event.payload.data as string,
      dropBefore(order, b.id, b.id === FIRST_BOX || lowerHalf(event)),
    );
    nb.checkpoint();
  }

  /** Elements dropped on the row of Snippets are copied into the folder that receives, moved with Ctrl. */
  function dropOnSnippets(event: DropEvent) {
    if (event.payload.kind !== 'elements') return;
    const data = event.payload.data as ElementsPayload;
    void elementsIntoSnippets(data.project, data.ids, null, event.copy);
  }
</script>

{#snippet nameField(indent: number)}
  <div class="row naming" style:padding-left="{indent}px">
    <span class="fold hidden"></span>
    <FolderIcon size={15} strokeWidth={1.6} />
    <input
      bind:this={input}
      bind:value={typed}
      placeholder={t('notebook-box-name')}
      aria-label={t('notebook-box-name')}
      spellcheck="false"
      data-naming
      onblur={commit}
      onkeydown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commit();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          const was = naming?.id;
          naming = null;
          if (was && was !== 'new') onselect(folderKey(was));
        }
        e.stopPropagation();
      }}
    />
  </div>
{/snippet}

<!-- svelte-ignore a11y_click_events_have_key_events -->
<div
  class="row snippets"
  class:current={shown && boxShown === null && !stackShown}
  class:shown={shown && (boxShown !== null || !!stackShown)}
  role="treeitem"
  tabindex={tabOf(SNIPPETS_KEY)}
  aria-selected={selected === SNIPPETS_KEY}
  aria-expanded={unfolded}
  aria-current={shown ? 'page' : undefined}
  data-row={SNIPPETS_KEY}
  data-row-kind="project"
  data-row-holds=""
  data-row-open={unfolded ? '' : undefined}
  data-depth={0}
  data-snippets-row
  data-box-row="all"
  data-current={shown ? '' : undefined}
  style:padding-left="{left}px"
  onclick={() => {
    onselect(SNIPPETS_KEY);
    showFolder(null);
  }}
  oncontextmenu={(e) => openContextMenu(e, snippetsItems())}
  use:dropTarget={{ accepts: ['elements'], ondrop: dropOnSnippets }}
>
  <button
    type="button"
    class="fold"
    class:open={unfolded}
    tabindex="-1"
    aria-label={unfolded ? t('home-fold') : t('home-unfold')}
    aria-expanded={unfolded}
    data-snippets-fold
    onclick={(e) => {
      e.stopPropagation();
      toggleSnippets();
    }}
    onpointerdown={(e) => e.stopPropagation()}
  >
    <ChevronRight size={12} />
  </button>
  <NotebookIcon size={15} strokeWidth={1.6} />
  <span class="name truncate">{t('home-snippets')}</span>
  {#if tree}
    <span class="count">{number(tree.snippets.size)}</span>
  {/if}
  <button
    type="button"
    class="row-menu"
    aria-label={t('notebook-box-new')}
    title={t('notebook-box-new')}
    data-new-box
    onclick={(e) => {
      e.stopPropagation();
      newFolder();
    }}
    onpointerdown={(e) => e.stopPropagation()}
  >
    <FolderPlus size={15} />
  </button>
</div>

{#if unfolded}
  <div class="tree" data-snippets-folders>
    {#if !tree}
      <p class="say" style:padding-left="{left + step + 18}px">
        {#if theSnippets.failure}{t('home-tree-unreadable')}{:else}<Spinner size={12} />{/if}
      </p>
    {:else}
      {#each rows as row (row.key)}
        {#if row.kind === 'folder'}
          {@const b = row.folder}
          {@const Icon = b.id === tree.receiving ? Inbox : FolderIcon}
          {#if naming?.id === b.id}
            {@render nameField(left + step)}
          {:else}
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <div
              class="row folder"
              class:current={shown && boxShown === b.id && !stackShown}
              class:above={line?.id === b.id && !line.lower}
              class:below={line?.id === b.id && line.lower}
              role="treeitem"
              tabindex={tabOf(row.key)}
              aria-selected={selected === row.key}
              aria-expanded={row.holds ? row.open : undefined}
              data-current={shown && boxShown === b.id && !stackShown ? '' : undefined}
              aria-current={shown && boxShown === b.id && !stackShown ? 'page' : undefined}
              data-row={row.key}
              data-row-kind="folder"
              data-row-parent={SNIPPETS_KEY}
              data-row-holds={row.holds ? '' : undefined}
              data-row-open={row.open ? '' : undefined}
              data-row-changeable=""
              data-row-own={b.id === FIRST_BOX ? undefined : ''}
              data-depth={1}
              data-box-row={b.id}
              style:padding-left="{left + step}px"
              use:dropTarget={{
                accepts: (p) =>
                  !!draggedSnippets(p) ||
                  p.kind === 'elements' ||
                  (p.kind === FOLDER_DRAGGED && p.data !== b.id),
                onover: (e) => overFolder(e, b),
                ondrop: (e) => dropOnFolder(e, b),
              }}
              onclick={() => {
                onselect(row.key);
                showFolder(b.id);
              }}
              ondblclick={() => void nameInPlace(b.id, b.name)}
              oncontextmenu={(e) => openContextMenu(e, folderItems(b))}
              onpointerdown={(e) =>
                startDrag(e, () =>
                  b.id === FIRST_BOX
                    ? null
                    : { kind: FOLDER_DRAGGED, data: b.id, label: boxName(b) },
                )}
            >
              <button
                type="button"
                class="fold"
                class:open={row.open}
                class:hidden={!row.holds}
                tabindex="-1"
                aria-label={row.open ? t('home-fold') : t('home-unfold')}
                aria-expanded={row.holds ? row.open : undefined}
                onclick={(e) => {
                  e.stopPropagation();
                  toggleFolder(b.id);
                }}
                onpointerdown={(e) => e.stopPropagation()}
              >
                <ChevronRight size={12} />
              </button>
              <Icon size={15} strokeWidth={1.6} />
              <span class="name truncate">{boxName(b)}</span>
              <span class="count">{number(row.count)}</span>
              <button
                type="button"
                class="row-menu"
                aria-label={t('home-more-for', { name: boxName(b) })}
                onclick={(e) => {
                  e.stopPropagation();
                  openMenu(e.currentTarget, folderItems(b), { align: 'end' });
                }}
                onpointerdown={(e) => e.stopPropagation()}
              >
                <Ellipsis size={15} />
              </button>
            </div>
          {/if}
        {:else}
          {@const s = row.stack}
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <div
            class="row stack"
            class:current={shown && stackShown === s.id}
            role="treeitem"
            tabindex={tabOf(row.key)}
            aria-selected={selected === row.key}
            data-current={shown && stackShown === s.id ? '' : undefined}
            data-row={row.key}
            data-row-kind="element"
            data-row-parent={folderKey(row.folder)}
            data-depth={2}
            data-box-stack={s.id}
            style:padding-left="{left + 2 * step}px"
            use:dropTarget={{
              accepts: (p) => {
                const ids = draggedSnippets(p);
                return !!ids && !ids.includes(s.id);
              },
              ondrop: (e) => {
                const nb = tree;
                const ids = draggedSnippets(e.payload);
                if (!nb || !ids) return;
                nb.checkpoint();
                nb.putInStack(ids, s.id);
                nb.checkpoint();
              },
            }}
            onclick={() => {
              onselect(row.key);
              showStack(s.id);
            }}
          >
            <span class="fold hidden"></span>
            <Layers2 size={14} strokeWidth={1.6} />
            <span class="name truncate" class:faint={!s.name}>{stackName(s)}</span>
            <span class="count">{number(s.count)}</span>
          </div>
        {/if}
      {/each}
      {#if naming?.id === 'new'}
        {@render nameField(left + step)}
      {/if}
    {/if}
  </div>
{/if}

<style>
  .row {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 28px;
    padding-right: 2px;
    border-radius: var(--radius-s);
    color: var(--ink-2);
    cursor: pointer;
    user-select: none;
  }
  .row:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .row:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -2px;
  }
  .row:global([data-drop-over]) {
    background: var(--accent-soft);
    box-shadow: inset 0 0 0 1.5px var(--accent);
  }
  /* Where a folder dragged among the others will stand. */
  .row.above:global([data-drop-over]) {
    background: transparent;
    box-shadow: inset 0 2px 0 var(--accent);
  }
  .row.below:global([data-drop-over]) {
    background: transparent;
    box-shadow: inset 0 -2px 0 var(--accent);
  }
  .name {
    flex: 1;
    min-width: 0;
    font-size: var(--text-sm);
  }
  .row.snippets .name {
    color: var(--ink);
    font-size: var(--text-md);
  }
  .name.faint {
    color: var(--ink-3);
  }
  .count {
    flex: none;
    font-size: var(--text-xs);
    color: var(--ink-4);
    font-variant-numeric: tabular-nums;
  }
  /* What is shown on the page of Snippets, as the list marks the project in view. */
  .row.current {
    background: var(--accent-soft);
  }
  .row.current .name {
    color: var(--accent-strong);
    font-weight: 550;
  }
  .row.current .count {
    color: var(--accent);
  }
  /* Snippets shown, at a folder or a stack: marked quietly, as the project of the other side is. */
  .row.snippets.shown {
    box-shadow: inset 2px 0 0 var(--accent);
  }
  .row.stack {
    min-height: 24px;
  }
  .row.stack .name {
    color: var(--ink-3);
  }
  .row.stack:hover .name {
    color: var(--ink);
  }
  .row.stack.current .name {
    color: var(--accent-strong);
  }
  .tree {
    display: flex;
    flex-direction: column;
  }
  .say {
    display: flex;
    align-items: center;
    min-height: 24px;
    margin: 0;
    color: var(--ink-4);
    font-size: var(--text-sm);
    font-style: italic;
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
    color: var(--ink);
    font: inherit;
    font-size: var(--text-sm);
  }
  .row-menu {
    display: inline-flex;
    flex: none;
    padding: 3px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-4);
    cursor: pointer;
    opacity: 0;
    transition: opacity var(--fast) var(--ease);
  }
  .row:hover .row-menu,
  .row:focus-within .row-menu {
    opacity: 1;
  }
  .row-menu:hover {
    background: var(--paper-raised);
    color: var(--ink);
  }
  .fold {
    display: inline-flex;
    flex: none;
    width: 16px;
    height: 16px;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-4);
    cursor: pointer;
    transition: transform var(--fast) var(--ease);
  }
  .fold:hover {
    background: var(--paper-raised);
    color: var(--ink);
  }
  .fold.open {
    transform: rotate(90deg);
  }
  .fold.hidden {
    visibility: hidden;
  }
</style>
