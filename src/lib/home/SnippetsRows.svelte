<script lang="ts">
  /**
   * Snippets in the list at the left (record 0159, in place of the column
   * of boxes of record 0103): its row, over the projects, and under it,
   * where it is unfolded (by hand, or at the start where its menu says
   * *Unfolded at start*, as a folder's does), its folders in their order, each with
   * how many snippets it holds; under a folder unfolded by hand its loose
   * stacks by name and then its loose snippets, and under a stack unfolded by
   * hand what it holds (`docs/plans/the-surface-filled-from-the-list.md`,
   * part 1; the rows of snippets and stacks are `SnippetsThingRow`). A press
   * on Snippets shows all snippets, on a folder that folder; on a snippet or
   * a stack the page shows it at the right, and nothing else changes. The
   * row shown is marked. The tree is opened for it as the page opens it.
   *
   * Several snippets and stacks are chosen among the rows as anywhere: Ctrl
   * and a press one more or one less, Shift and a press all from the one
   * pressed last, Shift and the arrows up and down the same by the keys. What
   * is chosen is marked, and dragged together by any one of them, onto the
   * surface or wherever a snippet goes; pressed with a key held, what the
   * page shows at the right stays. A press on any other row of the list
   * chooses nothing.
   *
   * What the column did is done here: a new folder from the menu of
   * Snippets' row and its +, named in place; a folder renamed in place by F2
   * or two presses, reordered by dragging and by Alt and the arrows, deleted
   * from its menu or by Delete (asked first where it holds snippets, which
   * go to the first); the folder that receives what comes from outside
   * marked with the tray and made that one from its menu; a folder dragged
   * onto the surface has what it holds laid out there (`notebook/dragged.ts`);
   * snippets and stacks
   * dragged onto a folder or a stack go into it and lie on the surface no
   * more; elements of a project dragged
   * onto a folder are copied into that folder, onto Snippets' own row into
   * the folder that receives (record 0146).
   *
   * The keys are the list's (`list-keys.ts`): the list reads these rows from
   * the page by their `data-row` and asks this of what its keys name.
   */
  import { tick, untrack } from 'svelte';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import FolderIcon from '@lucide/svelte/icons/folder';
  import FolderPlus from '@lucide/svelte/icons/folder-plus';
  import Inbox from '@lucide/svelte/icons/inbox';
  import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
  import NotebookIcon from '@lucide/svelte/icons/notebook';
  import Pencil from '@lucide/svelte/icons/pencil';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import { languages, t } from '$lib/i18n';
  import { listUi } from './list.svelte';
  import { elementsIntoSnippets, elementsOf, elementsOfIntoSnippets } from '$lib/notebook/between';
  import {
    draggedFolder,
    draggedSnippets,
    folderDragged,
    snippetsDragged,
  } from '$lib/notebook/dragged';
  import { FIRST_BOX } from '$lib/notebook/model/boxes';
  import type { BoxRecord } from '$lib/notebook/model/types';
  import { boxName, dropBefore, selectionHow, SnippetSelection } from '$lib/notebook/page.svelte';
  import { pageView } from '$lib/notebook/page-view.svelte';
  import { right } from '$lib/notebook/right.svelte';
  import { theSnippets } from '$lib/notebook/tree/open.svelte';
  import type { ElementsPayload } from '$lib/project/elements';
  import { router } from '$lib/state/router.svelte';
  import { settings } from '$lib/state/settings.svelte';
  import { confirm } from '$lib/ui/confirm.svelte';
  import { draggedOf } from '$lib/surface/choosing';
  import { dropTarget, startDrag, type DragPayload, type DropEvent } from '$lib/ui/drag.svelte';
  import { openContextMenu, openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import type { ListRow } from './list-keys';
  import { rowsOrder } from './rows-order';
  import { RowsWindow } from './rows-window.svelte';
  import {
    folderKey,
    SNIPPETS_KEY,
    snippetsRows,
    snippetsThing,
    type SnippetsRow,
  } from './snippets-rows';
  import SnippetsThingRow from './SnippetsThingRow.svelte';

  /** How high each row under Snippets is: one height, so that only those in view are drawn. */
  const ROW = 28;

  type ThingRow = Extract<SnippetsRow, { kind: 'stack' | 'snippet' }>;
  const idOf = (row: ThingRow) => (row.kind === 'stack' ? row.stack.id : row.snippet.id);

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
  const unfoldedByHand = $derived(new Set(kept.unfolded));

  // Unfolded, Snippets is read as its page reads it, once.
  $effect(() => {
    if (unfolded && !tree) void theSnippets.open().catch(() => {});
  });

  const standing = $derived(rowsOrder());
  const rows = $derived(tree && unfolded ? snippetsRows(tree, unfoldedByHand, standing) : []);
  const order = $derived(tree?.boxes.map((b) => b.id) ?? []);

  // Only the rows in view are drawn: a folder of thousands unfolds and scrolls at once.
  let run = $state<HTMLDivElement>();
  const inView = new RowsWindow(
    () => run,
    () => rows.length,
    ROW,
  );
  $effect(() => {
    if (run) return untrack(() => inView.follow());
  });
  $effect(() => {
    void rows.length;
    untrack(() => inView.read());
  });
  const drawn = $derived(rows.slice(inView.first, inView.end));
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
  /** The stack shown at the right of the page. */
  const stackShown = $derived(
    tree && pageView.stack && tree.stacks.has(pageView.stack) ? pageView.stack : null,
  );
  /** The snippet shown at the right of the page. */
  const snippetShown = $derived(right.snippet);

  // ---- several chosen ----

  /** The snippets and stacks chosen among the rows, by id. */
  const chosen = new SnippetSelection();
  const chosenIds = $derived(new Set(chosen.ids));
  /** The snippets and stacks as their rows stand, those not drawn too, and the stack each stands under. */
  const things = $derived.by(() => {
    const order: string[] = [];
    const over = new Map<string, string>();
    for (const row of rows) {
      if (row.kind === 'folder') continue;
      order.push(idOf(row));
      const parent = snippetsThing(row.parent);
      if (parent?.kind === 'stack') over.set(idOf(row), parent.id);
    }
    return { order, over };
  });

  // Only what has a row stays chosen: what was deleted, or folded away, is chosen no more.
  $effect(() => {
    const present = new Set(things.order);
    untrack(() => chosen.keep((id) => present.has(id)));
  });
  // Another row of the list selected, of a folder or of a project: nothing is chosen.
  $effect(() => {
    const thing = selected ? snippetsThing(selected) : null;
    if (thing?.kind !== 'stack' && thing?.kind !== 'snippet') untrack(() => chosen.only(null));
  });

  /** A snippet's or a stack's row pressed: chosen as the keys held say; pressed alone, the page shows it at the right. */
  function pressThing(event: MouseEvent, row: ThingRow) {
    const id = idOf(row);
    chosen.press(id, event, things.order);
    onselect(row.key);
    if (selectionHow(event) === 'one') showThing(row.kind, id);
  }

  /** What a row is dragged as: with what else is chosen where it is chosen, a stack without what is chosen in it; else alone, chosen. */
  function draggedBy(row: ThingRow, label: string): DragPayload {
    const id = idOf(row);
    if (!chosenIds.has(id)) chosen.only(id);
    const ids = draggedOf(new Set(chosen.ids), things.order, (x) => things.over.get(x));
    return ids.length > 1
      ? snippetsDragged(ids, t('notebook-selected', { count: ids.length }))
      : snippetsDragged(ids.length ? ids : [id], label);
  }

  /**
   * The keys of the list came to a row: a snippet or a stack is chosen
   * alone, or with Shift all from the one chosen last to it.
   */
  export function went(key: string, extend: boolean) {
    const thing = snippetsThing(key);
    if (thing?.kind !== 'stack' && thing?.kind !== 'snippet') return;
    if (!extend) return chosen.only(thing.id);
    // Where nothing is chosen yet, the range begins at the row the keys leave.
    const from = selected ? snippetsThing(selected) : null;
    if (!chosen.ids.length && (from?.kind === 'stack' || from?.kind === 'snippet'))
      chosen.only(from.id);
    chosen.press(thing.id, { shiftKey: true, ctrlKey: false, metaKey: false }, things.order);
  }

  // ---- what is shown ----

  /** Goes to the page of Snippets, where it is not shown: at the snippet left there where all are shown. */
  function toPage(all: boolean) {
    if (shown) return;
    router.go(all ? (router.lastNotebook ?? { view: 'notebook' }) : { view: 'notebook' });
  }

  /** Shows all snippets, or a folder; what is shown at the right of the page stays. */
  function showFolder(id: string | null) {
    pageView.setBox(id);
    toPage(id === null);
  }

  /** Shows a stack or a snippet at the right of the page, which changes nothing else. */
  function showThing(kind: 'stack' | 'snippet', id: string) {
    right.ask({ kind, id });
    toPage(false);
  }

  // ---- folding, kept on this computer ----

  function toggleSnippets() {
    listUi.foldSnippets(!unfolded);
  }

  /** Unfolds a folder or a stack by hand, or folds it. */
  function toggleUnfolded(id: string) {
    settings.set('snippetsList', {
      unfolded: unfoldedByHand.has(id)
        ? kept.unfolded.filter((x) => x !== id)
        : [...kept.unfolded, id],
    });
  }

  /**
   * A folder pressed by its row, or entered by the keys: it is shown on the
   * page, and folded or unfolded where it holds something, as a folder of
   * projects is by a press.
   */
  function pressFolder(id: string) {
    showFolder(id);
    if (rows.some((r) => r.kind === 'folder' && r.folder.id === id && r.holds)) toggleUnfolded(id);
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
    if (unfoldedByHand.has(b.id))
      settings.set('snippetsList', { unfolded: kept.unfolded.filter((x) => x !== b.id) });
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

  /** Snippets and stacks dropped on a folder go into it, and lie on the surface no more. */
  function moveInto(ids: string[], box: string) {
    const nb = tree;
    if (!nb || !ids.length) return;
    nb.checkpoint();
    nb.moveToBox(ids, box, { unplace: true });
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

  /** *Spread out on the surface*: what a folder or a stack holds and has no place is laid out on the surface, which is shown. */
  function spreadItem(id: string): MenuItem {
    return {
      label: t('home-spread-out'),
      icon: LayoutDashboard,
      action: () => {
        right.ask({ kind: 'spread', id });
        toPage(false);
      },
    };
  }

  function folderItems(b: BoxRecord): MenuItem[] {
    return [
      spreadItem(b.id),
      { kind: 'separator' },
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

  // ---- what the keys of the list ask of these rows ----

  /** Whether a key of the list is one of these rows. */
  export function owns(key: string): boolean {
    return snippetsThing(key) !== null;
  }

  /** These rows as the keys of the list go about them, those not drawn too, top to bottom. */
  export function keyRows(): ListRow[] {
    const head: ListRow = {
      key: SNIPPETS_KEY,
      kind: 'project',
      parent: null,
      holds: true,
      unfolded,
      changeable: false,
      own: false,
    };
    return [
      head,
      ...rows.map((row): ListRow => {
        if (row.kind === 'folder')
          return {
            key: row.key,
            kind: 'folder',
            parent: SNIPPETS_KEY,
            holds: row.holds,
            unfolded: row.open,
            changeable: true,
            own: row.folder.id !== FIRST_BOX,
          };
        return {
          key: row.key,
          kind: 'element',
          parent: row.parent,
          holds: row.kind === 'stack' && row.holds,
          unfolded: row.kind === 'stack' && row.open,
          changeable: false,
          own: false,
        };
      }),
    ];
  }

  /** Scrolls the list to a row, and draws it. */
  export function bringIntoView(key: string) {
    const at = rows.findIndex((r) => r.key === key);
    if (at >= 0) inView.bring(at);
  }

  /** Folds or unfolds what is under a row. */
  export function toggle(key: string) {
    const thing = snippetsThing(key);
    if (thing?.kind === 'snippets') toggleSnippets();
    else if (thing?.kind === 'folder' || thing?.kind === 'stack') toggleUnfolded(thing.id);
  }

  /** What a press on a row does: shows all snippets, or a folder, which it folds or unfolds; a stack or a snippet at the right. */
  export function open(key: string) {
    const thing = snippetsThing(key);
    if (thing?.kind === 'snippets') showFolder(null);
    else if (thing?.kind === 'folder') pressFolder(thing.id);
    else if (thing) showThing(thing.kind, thing.id);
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

  /** The menu of a row, opened at it: a snippet's row has none. */
  export function menu(key: string, at: HTMLElement) {
    const thing = snippetsThing(key);
    const b = thing?.kind === 'folder' ? folderOf(thing.id) : undefined;
    const items =
      thing?.kind === 'snippets'
        ? snippetsItems()
        : b
          ? folderItems(b)
          : thing?.kind === 'stack'
            ? [spreadItem(thing.id)]
            : null;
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
    if (!event || !draggedFolder(event.payload)) {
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
      void elementsIntoSnippets(data.project, data.ids, b.id, !event.copy);
      return;
    }
    const of = elementsOf(event.payload);
    if (of) {
      void elementsOfIntoSnippets(of, b.id, !event.copy);
      return;
    }
    const folder = draggedFolder(event.payload);
    if (!folder) return;
    nb.checkpoint();
    nb.moveBox(folder, dropBefore(order, b.id, b.id === FIRST_BOX || lowerHalf(event)));
    nb.checkpoint();
  }

  /** Elements dropped on the row of Snippets are moved into the folder that receives, copied with Ctrl. */
  function dropOnSnippets(event: DropEvent) {
    const of = elementsOf(event.payload);
    if (of) {
      void elementsOfIntoSnippets(of, null, !event.copy);
      return;
    }
    if (event.payload.kind !== 'elements') return;
    const data = event.payload.data as ElementsPayload;
    void elementsIntoSnippets(data.project, data.ids, null, !event.copy);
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
  class:current={shown && boxShown === null}
  class:shown={shown && boxShown !== null}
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
  use:dropTarget={{
    accepts: (p) => p.kind === 'elements' || !!elementsOf(p),
    ondrop: dropOnSnippets,
  }}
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
      <div class="run" bind:this={run} style:--row="{ROW}px">
        <div style:height="{inView.first * ROW}px"></div>
        {#each drawn as row (row.key)}
          {#if row.kind === 'folder'}
            {@const b = row.folder}
            {@const receives = b.id === tree.receiving}
            {#if naming?.id === b.id}
              {@render nameField(left + step)}
            {:else}
              <!-- svelte-ignore a11y_click_events_have_key_events -->
              <div
                class="row folder"
                class:current={shown && boxShown === b.id}
                class:above={line?.id === b.id && !line.lower}
                class:below={line?.id === b.id && line.lower}
                role="treeitem"
                tabindex={tabOf(row.key)}
                aria-selected={selected === row.key}
                aria-expanded={row.holds ? row.open : undefined}
                data-current={shown && boxShown === b.id ? '' : undefined}
                aria-current={shown && boxShown === b.id ? 'page' : undefined}
                data-row={row.key}
                data-row-kind="folder"
                data-row-parent={SNIPPETS_KEY}
                data-row-holds={row.holds ? '' : undefined}
                data-row-open={row.open ? '' : undefined}
                data-row-changeable=""
                data-row-own={b.id === FIRST_BOX ? undefined : ''}
                data-depth={1}
                data-box-row={b.id}
                data-receives={receives ? '' : undefined}
                style:padding-left="{left + step}px"
                use:dropTarget={{
                  accepts: (p) => {
                    // The first folder stays first: it is dragged onto the surface only.
                    const folder = draggedFolder(p);
                    return (
                      !!draggedSnippets(p) ||
                      p.kind === 'elements' ||
                      !!elementsOf(p) ||
                      (!!folder && folder !== b.id && folder !== FIRST_BOX)
                    );
                  },
                  onover: (e) => overFolder(e, b),
                  ondrop: (e) => dropOnFolder(e, b),
                }}
                onclick={() => {
                  onselect(row.key);
                  pressFolder(b.id);
                }}
                ondblclick={() => void nameInPlace(b.id, b.name)}
                oncontextmenu={(e) => openContextMenu(e, folderItems(b))}
                onpointerdown={(e) => startDrag(e, () => folderDragged(b.id, boxName(b)))}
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
                    toggleUnfolded(b.id);
                  }}
                  onpointerdown={(e) => e.stopPropagation()}
                >
                  <ChevronRight size={12} />
                </button>
                {#if receives}
                  <!-- The folder that receives: the tray in the colour of what is marked, and a word beside its name. -->
                  <span class="receives" title={t('notebook-box-receiving')}>
                    <Inbox size={15} strokeWidth={2} />
                  </span>
                {:else}
                  <FolderIcon size={15} strokeWidth={1.6} />
                {/if}
                <span class="name truncate">{boxName(b)}</span>
                {#if receives}
                  <span class="says"
                    ><span class="receiving">{t('notebook-box-receiving')}</span></span
                  >
                {/if}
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
            {@const id = idOf(row)}
            <SnippetsThingRow
              {tree}
              {row}
              selected={selected === row.key}
              chosen={chosenIds.has(id)}
              dragged={(label) => draggedBy(row, label)}
              current={shown &&
                (row.kind === 'stack' ? stackShown === id && !snippetShown : snippetShown === id)}
              tabindex={tabOf(row.key)}
              indent={left + row.depth * step}
              onpress={(e) => pressThing(e, row)}
              ontoggle={() => toggleUnfolded(id)}
              onmenu={row.kind === 'stack'
                ? (e) => openContextMenu(e, [spreadItem(id)])
                : undefined}
            />
          {/if}
        {/each}
        <div style:height="{Math.max(0, rows.length - inView.end) * ROW}px"></div>
      </div>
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
  .count {
    flex: none;
    font-size: var(--text-xs);
    color: var(--ink-4);
    font-variant-numeric: tabular-nums;
  }
  /*
   * The folder that receives what comes from outside: its tray on the colour
   * of what is marked, and a word after its name. The name comes first: where
   * the list is too narrow for both, the word gives way whole (it goes to a
   * second line of its holder, which shows one), and the tray alone says it.
   */
  .receives {
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    margin: 0 -2px;
    border-radius: var(--radius-s);
    background: var(--accent);
    color: var(--accent-ink);
  }
  .row[data-receives] .name {
    flex: 1 1 auto;
  }
  .says {
    display: flex;
    flex: 0 1000 auto;
    flex-wrap: wrap;
    min-width: 0;
    height: 16px;
    overflow: hidden;
  }
  /* Something of no width before the word: only what is not first on its line goes to the next. */
  .says::before {
    content: '';
    width: 0;
    height: 16px;
  }
  .receiving {
    flex: none;
    padding: 0 4px;
    border-radius: 999px;
    background: var(--accent-soft);
    color: var(--accent-strong);
    font-size: var(--text-xs);
    line-height: 16px;
    white-space: nowrap;
  }
  .row.current .receiving {
    background: var(--paper);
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
  .tree {
    display: flex;
    flex-direction: column;
  }
  /* Every row under Snippets is as high as the others, so that only those in view need be drawn. */
  .run {
    display: flex;
    flex-direction: column;
  }
  .run > .row {
    height: var(--row);
    min-height: 0;
    flex: none;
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
