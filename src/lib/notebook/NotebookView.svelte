<script lang="ts">
  /**
   * The page of Snippets (records 0101 and stage 2), shaped as the library
   * is. The folders (the boxes of the code), their stacks and their snippets
   * stand in the list at the left (record 0159, `home/SnippetsRows`), the
   * tags in the filter. In the middle Snippets as its one surface or as a
   * list, with Add files and Import snippets… over it, found by words in the
   * list; at the right what is chosen, a snippet or a stack
   * (`docs/plans/the-surface-filled-from-the-list.md`, part 2; `right.svelte.ts`):
   * on the surface what is pressed and let go without a drag, in the list
   * what is chosen alone, until the × closes it. New snippet is in the menu
   * of the + at the head of the list at the left, which asks it of the page.
   * Files dropped anywhere on the page are a snippet each, and a paste while
   * no text and no field has the focus is a new snippet, in the folder in
   * view. The snippet shown is named by the route, so that the window comes
   * back to it; how the page is looked at is kept on this computer
   * (`page-view.svelte.ts`).
   *
   * The surface of Snippets is filled from the list at the left: what has
   * no place does not wait on it. What is dragged from the list lies where
   * it is let go; elements of a project and a whole project are copied in
   * there; *Remove from surface* in the menu takes a place away, and *Spread
   * out on the surface* in the list's menus lays out what a folder or a
   * stack holds.
   *
   * From stage 4: the filters of the list beside the field that finds
   * (`filters.ts`), which hold in the list and not on the surface, as the
   * words searched for do; a snippet taken in is looked at once the writer
   * chooses it or opens it, not when the page chooses it for having taken
   * it in; Read the text of the images of snippets (`reading.svelte.ts`); New
   * snippet begun from a starting text, and the window of starting texts.
   *
   * From stage 5: Import snippets…, beside Add files, and its window
   * (`ImportNotesDialog`), which makes the snippets of another program in a box
   * of their own.
   *
   * Stacks (`docs/plans/snippets-and-stacks.md`, stage 2): on the surface,
   * in the list and under the folders in the list at the left; a stack
   * chosen is shown at the right (`StackView`), as a stack, as text or as a
   * diagram. The menu of what is selected makes a stack of it, takes one
   * apart, opens, renames, moves and deletes it.
   */
  import { open as openDialog } from '@tauri-apps/plugin-dialog';
  import { onMount, tick, untrack } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import ArrowDownUp from '@lucide/svelte/icons/arrow-down-up';
  import ArrowLeft from '@lucide/svelte/icons/arrow-left';
  import FilePlus from '@lucide/svelte/icons/file-plus';
  import ImportIcon from '@lucide/svelte/icons/import';
  import Inbox from '@lucide/svelte/icons/inbox';
  import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
  import List from '@lucide/svelte/icons/list';
  import ListFilter from '@lucide/svelte/icons/list-filter';
  import NotebookPen from '@lucide/svelte/icons/notebook-pen';
  import Plus from '@lucide/svelte/icons/plus';
  import Search from '@lucide/svelte/icons/search';
  import SearchX from '@lucide/svelte/icons/search-x';
  import X from '@lucide/svelte/icons/x';
  import EditorHost from '$lib/editor/EditorHost.svelte';
  import { t } from '$lib/i18n';
  import { shortcuts } from '$lib/shell/keys.svelte';
  import { testHook } from '$lib/shell/testing';
  import { library } from '$lib/state/library.svelte';
  import { projects } from '$lib/state/projects.svelte';
  import { router } from '$lib/state/router.svelte';
  import Button from '$lib/ui/Button.svelte';
  import Divider from '$lib/ui/Divider.svelte';
  import { dropTarget } from '$lib/ui/drag.svelte';
  import EmptyState from '$lib/ui/EmptyState.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openContextMenu, openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { PROJECT } from '$lib/project/model/types';
  import Segmented from '$lib/ui/Segmented.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { notifyError, toasts } from '$lib/ui/toast.svelte';
  import FilterPopover from './FilterPopover.svelte';
  import {
    activeFilters,
    applyFilters,
    linkedSnippets,
    noFilters,
    passes,
    type FilterContext,
    type SnippetFilters,
  } from './filters';
  import { holderOfNotebook } from './holder';
  import { makeReferences } from './out';
  import { listRows } from './list-rows';
  import ImportNotesDialog from './ImportNotesDialog.svelte';
  import { FIRST_BOX } from './model/boxes';
  import type { SnippetTree } from './tree/snippets.svelte';
  import SnippetEditor from './SnippetEditor.svelte';
  import SnippetList from './SnippetList.svelte';
  import { theSnippets } from './tree/open.svelte';
  import {
    boxInView,
    boxName,
    folderOf,
    keptAs,
    inListOrder,
    neighbourOf,
    SnippetSelection,
    stackName,
    tagsInView,
  } from './page.svelte';
  import { pageView, type BoxMode } from './page-view.svelte';
  import { right } from './right.svelte';
  import {
    canJoin,
    canStack,
    deletedMessage,
    oneStack,
    selectedMenu,
    surfaceReadOrder,
  } from './selected-menu';
  import ReadingLine from './ReadingLine.svelte';
  import StackView from './StackView.svelte';
  import StartsDialog from './StartsDialog.svelte';
  import SurfaceView from '$lib/surface/SurfaceView.svelte';
  import { draggedFolder, draggedSnippets, snippetsDragged } from './dragged';
  import { rowsOrder } from '$lib/home/rows-order';
  import { looseIn } from '$lib/home/snippets-rows';
  import { elementsOf, elementsOfIntoSnippets, projectIntoSnippets } from './between';
  import type { DragPayload } from '$lib/ui/drag.svelte';
  import { pageHooks } from './page-hooks';
  import PictureBeside from './PictureBeside.svelte';
  import { snippetImageEdit, type Beside } from '$lib/pictures/edit-image.svelte';
  import { takeFiles, takePasted } from './taking';
  import { aboutOf } from './whence.svelte';

  const notebook = $derived(theSnippets.current);
  const holder = $derived(notebook ? holderOfNotebook(notebook) : null);

  let query = $state('');
  const selection = new SnippetSelection();
  let searchField = $state<HTMLInputElement>();
  /** The list in the middle, of the folder or all snippets, where Snippets is shown as a list. */
  let list = $state<{ scrollTo: (id: string) => void; focus: () => void }>();
  /** The stack shown at the right, where one is. */
  let stackView = $state<ReturnType<typeof StackView>>();
  /** The surface in the middle, where Snippets is shown as its surface. */
  let surfaceView = $state<ReturnType<typeof SurfaceView>>();
  function middleList(): { scrollTo: (id: string) => void; focus: () => void } | undefined {
    return list;
  }
  let editor = $state<ReturnType<typeof SnippetEditor>>();
  /** The snippet just made, whose text takes the cursor when it is shown. */
  let fresh = $state<string | null>(null);
  /** The snippet just begun from a starting text, whose text takes the cursor at the end of its first line. */
  let begun = $state<string | null>(null);

  /** The filters of the list, beside the words searched for; not kept across runs. */
  let filters = $state<SnippetFilters>({ ...noFilters });
  let filtering = $state(false);
  let filterButton = $state<HTMLElement>();
  /** Snippets looked at since the filters last changed: they still pass Not looked at. */
  const lookedNow = new SvelteSet<string>();
  let startsOpen = $state(false);
  /** The window of Import snippets…, with what was chosen before it opened; none while it is closed. */
  let importing = $state<{ path: string | null } | null>(null);
  /**
   * The snippet the page chose itself, for having just taken it in: shown, but
   * not looked at until the writer chooses or opens it, or writes in it.
   */
  let quiet: string | null = null;

  /** The folder in view; none for all snippets. On the surface, what is kept in it is drawn as it is, the rest faint, and the pile shows what waits in it. */
  const inView = $derived(notebook ? boxInView(pageView.box, notebook.boxes) : null);
  const tagsOn = $derived(notebook ? tagsInView(pageView.tags, notebook.tags) : []);
  /** The stack shown at the right, where it is still there; none where none is. */
  const openedStack = $derived(
    notebook && pageView.stack ? (notebook.stacks.get(pageView.stack) ?? null) : null,
  );
  /** How the middle is shown: as the surface of Snippets, or as a list. */
  const mode = $derived<BoxMode>(pageView.mode);
  /** The picture of a snippet edited beside the surface or the list, where one is (`edit-image.svelte.ts`). */
  const picturing = $derived(
    notebook && snippetImageEdit.beside?.project === notebook.project
      ? snippetImageEdit.beside
      : null,
  );
  /** The editing of a picture is over: the snippet is chosen again, opened beside the surface. */
  function pictureDone(id: string) {
    snippetImageEdit.closeBeside();
    if (!notebook?.snippet(id)) return;
    selection.only(id);
    right.snippet = id;
  }

  const all = $derived(notebook?.list ?? []);
  const filterContext = $derived<FilterContext>({
    sortOf: (id) => notebook?.sources.get(id)?.sort,
    linked: linkedSnippets(notebook?.links ?? []),
    lookedNow,
  });
  const active = $derived(activeFilters(filters));
  /** How many filters are on, the tags counted as one. */
  const filtersOn = $derived(active + (tagsOn.length ? 1 : 0));
  const found = $derived(notebook ? notebook.find(query, { box: inView, tags: tagsOn }) : []);
  const shown = $derived(applyFilters(found, filters, filterContext));
  /** The stacks opened in the list, where they stand. */
  const openInList = new SvelteSet<string>();
  /** Whether the list is flat: searched, filtered or narrowed by tags, each snippet found a row. */
  const flat = $derived(!!query || tagsOn.length > 0 || active > 0);
  const rows = $derived(
    notebook
      ? listRows(notebook, shown, {
          flat,
          box: inView,
          open: openInList,
          sort: { by: pageView.sortBy, descending: pageView.descending },
        })
      : [],
  );
  /** The ids in the order the list has them. */
  const listed = $derived(rows.map((r) => r.id));
  /** The snippet shown at the right, where it is still there. */
  const inEditor = $derived(
    right.snippet && notebook?.snippet(right.snippet) ? right.snippet : null,
  );
  /** The snippet at the right was opened out of the stack shown: the stack's name over it is the way back. */
  const outOfStack = $derived(!!inEditor && !!openedStack);
  /** Whether the right shows anything. */
  const rightShows = $derived(!!inEditor || !!openedStack || !!picturing);
  /** The box new snippets go into: the one in view, else the first. */
  const intoBox = $derived(inView ?? FIRST_BOX);

  const route = $derived(router.route.view === 'notebook' ? router.route : null);

  onMount(() => {
    void theSnippets.open().catch(() => {});
    if (!library.loaded) void library.load();
    if (!projects.loaded) void projects.load();
  });

  // The snippet the route names is chosen, once the notebook is read, and when
  // the route names another; its box comes into view, and beside a surface
  // it is opened. What is chosen here is named by the route in its turn,
  // without a step in the history, as the library does.
  let applied: string | undefined;
  let named: string | undefined;
  $effect(() => {
    const wanted = route?.note;
    if (!notebook || wanted === applied) return;
    applied = wanted;
    if (!wanted) return;
    untrack(() => {
      if (!notebook.snippet(wanted)) return;
      named = wanted;
      choose(wanted);
    });
  });
  $effect(() => {
    // The place names the snippet shown at the right, so that a card only
    // selected does not come back shown.
    const snippet = inEditor ?? undefined;
    if (!notebook || snippet === named || (mode === 'list' && !snippet && selection.ids.length))
      return;
    named = snippet;
    applied = snippet;
    untrack(() => {
      if (snippet !== route?.note) router.replace({ view: 'notebook', note: snippet });
    });
  });

  // What the list at the left asked of the page, done once the page is shown and Snippets read.
  $effect(() => {
    const asked = right.asked;
    if (!asked || !notebook) return;
    untrack(() => {
      right.take();
      if (asked.kind === 'stack') showStack(asked.id);
      else if (asked.kind === 'snippet') showSnippet(asked.id);
      else if (asked.kind === 'spread') spreadOut(asked.id);
      else if (asked.kind === 'new') {
        if (asked.start) newSnippetFrom(asked.start);
        else newSnippet();
      } else if (asked.kind === 'starts') startsOpen = true;
    });
  });

  // In the list in the middle, what is chosen alone there is shown at the right, as the keys go through it.
  $effect(() => {
    const one = selection.single;
    if (mode !== 'list' || !one || !notebook) return;
    untrack(() => showAtRight(one));
  });

  // A snippet just made takes the cursor once: chosen again later, the focus stays where it is.
  $effect(() => {
    if (fresh && inEditor !== fresh) fresh = null;
    if (begun && inEditor !== begun) begun = null;
  });

  // The filters changed: what was looked at under them no longer passes Not looked at.
  $effect(() => {
    void filters;
    untrack(() => lookedNow.clear());
  });

  // The snippet at the right is looked at, unless the page chose it itself for having taken it in.
  $effect(() => {
    const id = inEditor;
    if (!notebook || !id) return;
    untrack(() => {
      if (id === quiet) return;
      quiet = null;
      look(id);
    });
  });

  /** A snippet has been looked at: under Not looked at, it stays in the list until the filters change. */
  function look(id: string) {
    const nb = notebook;
    if (!nb || nb.snippet(id)?.seen !== false) return;
    if (filters.unseen) lookedNow.add(id);
    nb.lookedAt(id);
  }

  /** The writer chose or opened a snippet, or wrote in it: it is looked at. */
  function looked(id: string | null) {
    if (!id) return;
    if (id === quiet) quiet = null;
    look(id);
  }

  // What is selected must be there: deleted here, or in another window.
  $effect(() => {
    if (!notebook) return;
    const { snippets, stacks } = notebook;
    selection.keep((id) => snippets.has(id) || stacks.has(id));
  });

  // What is selected in the list lies in the folder shown: a folder chosen in
  // the list at the left lets go of what lies elsewhere. On the one surface
  // every folder is in view.
  $effect(() => {
    const nb = notebook;
    const box = inView;
    const shownAs = mode;
    if (!nb) return;
    untrack(() =>
      selection.keep(
        (id) =>
          shownAs === 'surface' ||
          box === null ||
          (nb.snippet(id)?.box ?? nb.stacks.get(id)?.box) === box,
      ),
    );
  });

  /** Shows a box, or all snippets: what is selected outside it is let go. */
  function showBox(box: string | null) {
    pageView.setBox(box);
    const nb = notebook;
    if (box !== null && nb && mode === 'list')
      selection.keep((id) => (nb.snippet(id)?.box ?? nb.stacks.get(id)?.box) === box);
  }

  /** Shows Snippets as its surface or as a list. */
  function showAs(next: BoxMode) {
    pageView.setMode(next);
    if (next === 'list') void tick().then(() => inEditor && middleList()?.scrollTo(inEditor));
  }

  /**
   * Chooses a snippet and brings it into view: its box, where a box is in
   * view; the tags and the words searched for are let go where they would
   * hide it. Beside a surface, the snippet is opened.
   */
  function choose(id: string, options: { fresh?: boolean } = {}) {
    const nb = notebook;
    const snippet = nb?.snippet(id);
    if (!nb || !snippet) return;
    if (mode === 'list' && inView !== null && snippet.box !== inView) showBox(snippet.box);
    if (tagsOn.some((tag) => !snippet.tags.includes(tag))) pageView.setTags([]);
    if (query && !nb.find(query).some((n) => n.id === id)) query = '';
    if (active && !passes(snippet, filters, filterContext)) filters = { ...noFilters };
    fresh = options.fresh ? id : null;
    // In the list, the stacks it lies in are opened where they stand, so that it is seen.
    for (let up = snippet.in; up !== null; up = nb.stacks.get(up)?.in ?? null) openInList.add(up);
    selection.only(id);
    showAtRight(id);
    void tick().then(() => middleList()?.scrollTo(id));
  }

  /**
   * Shows a snippet or a stack at the right, and nothing else: a snippet
   * shown out of the stack shown keeps the stack, whose name over it is the
   * way back.
   */
  function showAtRight(id: string, outOf = false) {
    const nb = notebook;
    if (!nb) return;
    if (nb.stacks.has(id)) {
      right.snippet = null;
      pageView.setStack(id);
    } else if (nb.snippet(id)) {
      right.snippet = id;
      if (!outOf) pageView.setStack(null);
    }
  }

  /** Shows a snippet pressed in the list at the left, chosen: the folder in view is not changed. */
  function showSnippet(id: string) {
    const nb = notebook;
    if (!nb?.snippet(id)) return;
    selection.only(id);
    showAtRight(id);
    looked(id);
    void tick().then(() => middleList()?.scrollTo(id));
  }

  /** Shows a stack at the right, chosen where it is not chosen already: the folder in view is not changed. */
  function showStack(id: string) {
    const nb = notebook;
    if (!nb?.stacks.has(id)) return;
    if (!selection.has(id)) selection.only(id);
    showAtRight(id);
  }

  /** Closes what is shown at the right. */
  function closeRight() {
    right.snippet = null;
    pageView.setStack(null);
  }

  function newSnippet() {
    const nb = notebook;
    if (!nb) return;
    nb.checkpoint();
    // Made while tags are on, it has them: it is made where they are looked at.
    const id = nb.addTextSnippet({ box: intoBox, tags: tagsOn, about: aboutOf('written') });
    nb.checkpoint();
    query = '';
    choose(id, { fresh: true });
  }

  /** Makes a snippet that begins with a starting text, in the box in view, with the tags that are on. */
  function newSnippetFrom(start: string) {
    const nb = notebook;
    if (!nb) return;
    nb.checkpoint();
    const id = nb.addSnippetFrom(start, {
      box: intoBox,
      tags: tagsOn,
      about: aboutOf('written'),
    });
    nb.checkpoint();
    query = '';
    begun = id;
    choose(id, { fresh: true });
  }

  /**
   * The menu of how the list is sorted (record 0160), as every list's is:
   * what it is sorted by, and then which way, in words that fit it.
   */
  function sortMenu(event: MouseEvent) {
    const by = pageView.sortBy;
    const down = pageView.descending;
    const way = (label: string, descending: boolean): MenuItem => ({
      label,
      checked: down === descending,
      action: () => pageView.setSort(by, descending),
    });
    openMenu(
      event.currentTarget as HTMLElement,
      [
        {
          label: t('notebook-sort-made'),
          checked: by === 'made',
          action: () => by !== 'made' && pageView.setSort('made'),
        },
        {
          label: t('notebook-sort-name'),
          checked: by === 'name',
          action: () => by !== 'name' && pageView.setSort('name'),
        },
        { kind: 'separator' },
        ...(by === 'made'
          ? [way(t('notebook-sort-newest'), true), way(t('notebook-sort-oldest'), false)]
          : [way(t('notebook-sort-a-z'), false), way(t('notebook-sort-z-a'), true)]),
      ],
      { align: 'end' },
    );
  }

  async function takeIn(paths: string[]): Promise<string[]> {
    const nb = notebook ?? (await theSnippets.open().catch(() => null));
    if (!nb || !paths.length) return [];
    nb.checkpoint();
    const ids = await takeFiles(nb, paths, intoBox);
    nb.checkpoint();
    if (ids.length) {
      quiet = ids[0];
      choose(ids[0]);
    }
    return ids;
  }

  async function addFiles() {
    const chosenPaths = await openDialog({ title: t('notebook-add-files-title'), multiple: true });
    if (!chosenPaths) return;
    await takeIn(Array.isArray(chosenPaths) ? chosenPaths : [chosenPaths]);
  }

  function remove(ids: string[]) {
    const nb = notebook;
    if (!nb || !ids.length) return;
    const next = mode === 'list' ? neighbourOf(listed, ids) : null;
    const message = deletedMessage(nb, ids);
    // The stack shown at the right goes with it, where it is deleted or lies in one deleted.
    const open = openedStack?.id;
    if (open && ids.some((id) => id === open || liesIn(open, id))) pageView.setStack(null);
    if (ids.some((id) => nb.stacks.has(id))) nb.deleteStacks(ids);
    else {
      nb.checkpoint();
      nb.deleteSnippets(ids);
      nb.checkpoint();
    }
    selection.only(next);
    if (mode === 'list') middleList()?.focus();
    toasts.show(
      {
        kind: 'info',
        message,
        action: {
          label: t('common-undo'),
          run: () => {
            nb.undo();
            const back = ids.filter((id) => nb.snippet(id) || nb.stacks.has(id));
            if (back.length) {
              selection.set(back);
              void tick().then(() => middleList()?.scrollTo(back[0]));
            }
          },
        },
      },
      7000,
    );
  }

  /** Moves snippets to a box: those that leave the box in view are let go. */
  function moveTo(ids: string[], box: string) {
    const nb = notebook;
    if (!nb || !ids.length) return;
    nb.checkpoint();
    nb.moveToBox(ids, box);
    nb.checkpoint();
    if (inView !== null && box !== inView) {
      const gone = new Set(ids);
      selection.keep((id) => !gone.has(id));
    }
  }

  /** The snippets in the order they are joined in: on a surface as they are read, in a list as it has them. */
  function joinOrder(ids: string[], on: BoxMode): string[] {
    if (on === 'list' || !notebook) return inListOrder(listed, ids);
    // The surface shows everything, whatever is searched for: read among it all.
    return inListOrder(surfaceReadOrder(notebook), ids);
  }

  /**
   * Makes one stack of snippets and stacks, in the order they are read where
   * they stand, or in the order given (a card dropped on a card, first); it is
   * selected.
   */
  function makeStack(ids: string[], on: BoxMode, ordered = false) {
    const nb = notebook;
    if (!nb || !canStack(nb, ids)) return;
    const made = nb.stack(ordered ? ids : joinOrder(ids, on));
    if (!made) return;
    selection.only(made);
    void tick().then(() => middleList()?.scrollTo(made));
  }

  /** Takes a stack apart: what lay in it lies where it was, and is selected. */
  function takeApart(id: string) {
    const nb = notebook;
    const stack = nb?.stacks.get(id);
    if (!nb || !stack) return;
    const lying = [...stack.snippets, ...stack.stacks];
    // Shown at the right, the stack it lay in is shown, or nothing.
    if (openedStack?.id === id) pageView.setStack(stack.in);
    nb.takeApart(id);
    selection.set(lying.filter((x) => nb.snippets.has(x) || nb.stacks.has(x)));
  }

  /** A stack's name written in place: shown at the right, with the field of its name. */
  function renameStack(id: string) {
    if (openedStack?.id !== id || inEditor) showAtRight(id);
    void tick().then(() => stackView?.rename());
  }

  /** Joins snippets into one, which is chosen; said with Undo. */
  function joinSnippets(ids: string[], on: BoxMode) {
    const nb = notebook;
    if (!nb || ids.length < 2) return;
    const order = joinOrder(ids, on);
    const kept = nb.join(order);
    if (!kept) return;
    selection.only(kept);
    showAtRight(kept);
    void tick().then(() => middleList()?.scrollTo(kept));
    toasts.show(
      {
        kind: 'info',
        message: t('notebook-joined', { count: order.length }),
        action: {
          label: t('common-undo'),
          run: () => {
            nb.undo();
            const back = order.filter((id) => nb.snippet(id));
            if (back.length > 1) {
              selection.set(back);
              if (right.snippet === kept) right.snippet = null;
            }
          },
        },
      },
      7000,
    );
  }

  /** A snippet divided: the new snippet is chosen, and shown at the right. */
  function divided(id: string) {
    selection.only(id);
    showAtRight(id);
    void tick().then(() => middleList()?.scrollTo(id));
  }

  /** What a drag off the surface says beside the pointer: the name of the one, or how many. */
  function carriedLabel(ids: string[]): string {
    const nb = notebook;
    if (ids.length !== 1 || !nb) return t('notebook-selected', { count: ids.length });
    return nb.snippet(ids[0])?.name || nb.stacks.get(ids[0])?.name || t('notebook-stack');
  }

  /** Files dropped on the surface: snippets of the folder chosen, else of the one that receives, one step of undo, which the surface puts where they were let go. */
  async function filesOnSurface(paths: string[]): Promise<string[]> {
    const nb = notebook;
    if (!nb) return [];
    nb.checkpoint();
    const ids = await takeFiles(nb, paths, nb.boxFor(inView));
    nb.checkpoint();
    return ids;
  }

  /**
   * Elements of a project dragged from the list at the left onto the
   * surface: moved into the folder chosen, else the one that receives,
   * copied with Ctrl; a whole project, copied as one stack with its name,
   * whatever key is held. The surface puts what was made where it was let go.
   */
  async function broughtToSurface(payload: DragPayload, copy: boolean): Promise<string[]> {
    const nb = notebook;
    if (!nb) return [];
    const of = elementsOf(payload);
    if (of) return elementsOfIntoSnippets(of, nb.boxFor(inView), !copy);
    if (payload.kind !== 'project' || typeof payload.data !== 'string') return [];
    const name = projects.list.find((p) => p.id === payload.data)?.name ?? '';
    const made = await projectIntoSnippets(payload.data, name, nb.boxFor(inView));
    return made ? [made] : [];
  }

  /**
   * A folder dragged by its row in the list at the left onto the surface:
   * what it holds directly and has no place, its stacks as stacks, in the
   * order its rows stand in the list, which the surface lays out in lines
   * where it is let go. What lies there already stays where it lies.
   */
  function heldLoose(payload: DragPayload): string[] | null {
    const nb = notebook;
    const id = draggedFolder(payload);
    if (!nb || !id) return null;
    return looseIn(nb, id, rowsOrder()).filter((x) => !(nb.snippet(x) ?? nb.stacks.get(x))?.at);
  }

  /**
   * *Spread out on the surface*, asked from the list at the left: what a
   * folder or a stack holds directly and has no place is placed in lines
   * under all that is placed, a folder's stacks as stacks, what a stack holds
   * out of it; one step of undo. Snippets is shown as its surface, the view
   * holds what was spread, and it is chosen.
   */
  function spreadOut(id: string) {
    const nb = notebook;
    if (!nb) return;
    // A folder's in the order its rows stand in the list; a stack's in its own.
    const holds = nb.boxes.some((b) => b.id === id)
      ? looseIn(nb, id, rowsOrder())
      : (nb.project.tree().children.get(id) ?? []);
    const placed = nb.project.spreadOutOnSurface(PROJECT, [...holds], true);
    pageView.setMode('surface');
    if (!placed.length) return;
    selection.set(placed);
    void tick().then(() => surfaceView?.show(placed));
  }

  /** *Remove from surface*: what is chosen lies there no more, and is kept where it was; one step of undo. */
  function removeFromSurface(ids: string[]) {
    const nb = notebook;
    if (!nb) return;
    nb.checkpoint();
    nb.unplace(ids);
    nb.checkpoint();
  }

  /** A new snippet of the folder chosen, else of the one that receives, put at a point of the surface, opened to be written. */
  function newSnippetAt(at: { x: number; y: number }) {
    const nb = notebook;
    if (!nb) return;
    nb.checkpoint();
    const id = nb.addTextSnippet({ box: nb.boxFor(inView), at, about: aboutOf('written') });
    nb.checkpoint();
    selection.only(id);
    openSnippet(id);
  }

  /** Two presses or Enter on a snippet, and Open: shown at the right, chosen, and its text takes the cursor. */
  function openSnippet(id: string) {
    looked(id);
    if (mode === 'surface') {
      selection.only(id);
      showAtRight(id);
    } else choose(id);
    void tick().then(() => editor?.focusText());
  }

  /** A snippet opened out of the stack shown at the right: shown there, the stack's name over it the way back. */
  function openOutOfStack(id: string) {
    looked(id);
    showAtRight(id, true);
  }

  /** Whether a snippet or a stack lies in a stack, at any depth. */
  function liesIn(id: string, stack: string): boolean {
    const nb = notebook;
    if (!nb) return false;
    const seen = new Set<string>();
    let up = nb.snippet(id)?.in ?? nb.stacks.get(id)?.in ?? null;
    while (up !== null && !seen.has(up)) {
      if (up === stack) return true;
      seen.add(up);
      up = nb.stacks.get(up)?.in ?? null;
    }
    return false;
  }

  /** Two presses or Enter on a stack, and Open: shown at the right, which takes the focus. */
  function openStack(id: string) {
    if (!notebook?.stacks.has(id)) return;
    showAtRight(id);
    void tick().then(() => stackView?.focus());
  }

  /** The menu of the right button on snippets and stacks, in the list, on the surface or in the stack shown at the right. */
  function context(event: MouseEvent, ids: string[], on: BoxMode | 'stack') {
    const nb = notebook;
    if (!nb || !ids.length) return;
    const as: BoxMode = on === 'stack' ? 'list' : on;
    openContextMenu(
      event,
      selectedMenu(nb, ids, {
        open: on === 'stack' ? openOutOfStack : openSnippet,
        openStack,
        stack: (chosenIds) => makeStack(chosenIds, as),
        takeApart,
        join: (chosenIds) => joinSnippets(chosenIds, as),
        takeOut: (chosenIds) => nb.project.takeOutOfStack(PROJECT, chosenIds, true),
        rename: renameStack,
        unplace: on === 'surface' ? removeFromSurface : undefined,
        moveTo,
        remove,
        makeReference: (id) => void makeReferences(nb, id),
      }),
    );
  }

  /** Whether something takes a paste itself: a field or a text, or what is in a dialog. */
  function takesPaste(node: unknown): boolean {
    if (!(node instanceof Element)) return false;
    if (node.closest('input, textarea, select, [contenteditable="true"], dialog')) return true;
    return node instanceof HTMLElement && node.isContentEditable;
  }

  /** Whether a paste is the page's: no text, no field and no dialog has the focus, nor is it aimed at one. */
  function pasteIsOurs(event: Event): boolean {
    if (event.defaultPrevented || document.querySelector('dialog[open]')) return false;
    return !takesPaste(document.activeElement) && !takesPaste(event.target);
  }

  // A paste while no text and no field has the focus is a new snippet. On
  // Linux it comes as an event the page makes, with what the Rust side read
  // (`util/paste.ts`), aimed where the focus was. WebKit pastes where
  // nothing can be written only where `beforepaste` was cancelled, which
  // says the page takes the paste itself.
  onMount(() => {
    const onbeforepaste = (event: Event) => {
      if (pasteIsOurs(event)) event.preventDefault();
    };
    const onpaste = (event: ClipboardEvent) => {
      if (!pasteIsOurs(event)) return;
      const data = event.clipboardData;
      const nb = notebook;
      if (!data || !nb) return;
      event.preventDefault();
      nb.checkpoint();
      void takePasted(nb, data, intoBox).then((id) => {
        nb.checkpoint();
        if (!id) return;
        quiet = id;
        choose(id);
      });
    };
    window.addEventListener('beforepaste', onbeforepaste);
    window.addEventListener('paste', onpaste);
    return () => {
      window.removeEventListener('beforepaste', onbeforepaste);
      window.removeEventListener('paste', onpaste);
    };
  });

  // The keys of the notebook, while it is shown: see `shell/keys`.
  onMount(() =>
    shortcuts.bind({
      'notebook-find': () => {
        searchField?.focus();
        searchField?.select();
      },
      'notebook-new': () => newSnippet(),
      'notebook-undo': () => notebook?.undo(),
      'notebook-redo': () => notebook?.redo(),
      'notebook-redo-y': () => notebook?.redo(),
      'notebook-join': {
        run: () => joinSnippets([...selection.ids], mode),
        when: () => !!notebook && canJoin(notebook, selection.ids),
      },
      'notebook-stack': {
        run: () => makeStack([...selection.ids], mode),
        when: () => !!notebook && canStack(notebook, selection.ids),
      },
      'notebook-take-apart': {
        run: () => {
          const id = notebook ? oneStack(notebook, selection.ids) : null;
          if (id) takeApart(id);
        },
        when: () => !!notebook && !!oneStack(notebook, selection.ids),
      },
    }),
  );

  // The scripts cannot answer the system's dialog of files: they hand its answer here.
  onMount(() => {
    testHook(
      '__glaukopisNotebook',
      pageHooks({
        notebook: () => notebook,
        takeIn,
        importNotes: (path) => (importing = { path }),
      }),
    );
    return () => testHook('__glaukopisNotebook', undefined);
  });
</script>

{#snippet adding(nb: SnippetTree | null)}
  <IconButton
    label={t('notebook-add-files')}
    disabled={!nb}
    data-add-files
    onclick={() => void addFiles()}
  >
    <FilePlus size={16} />
  </IconButton>
  <IconButton
    label={t('notebook-import')}
    disabled={!nb}
    data-import-notes-open
    onclick={() => (importing = { path: null })}
  >
    <ImportIcon size={16} />
  </IconButton>
{/snippet}

{#snippet pictureAt(p: Beside)}
  {#key p.snippet}
    <PictureBeside project={p.project} snippet={p.snippet} file={p.file} ondone={pictureDone} />
  {/key}
{/snippet}

{#snippet snippetAt(nb: SnippetTree, id: string, onclose?: () => void)}
  {#key id}
    <SnippetEditor
      bind:this={editor}
      notebook={nb}
      holder={holder!}
      {id}
      fresh={fresh === id}
      begun={begun === id}
      {onclose}
      ondivided={divided}
    />
  {/key}
{/snippet}

<div
  class="notebook"
  class:surface={mode === 'surface'}
  class:beside={mode === 'surface' && rightShows}
  class:empty={!!notebook && !all.length}
  style:--list="{pageView.list}px"
  style:--note="{pageView.snippet}px"
  data-notebook
  data-shown-as={mode}
  use:dropTarget={{
    accepts: (p) => p.kind === 'files',
    ondrop: (e) => void takeIn(e.payload.data as string[]),
  }}
>
  {#if !notebook}
    <div class="centre">
      {#if theSnippets.failure}
        <EmptyState icon={NotebookPen} title={t('notebook-unreadable')} text={theSnippets.failure}>
          <Button onclick={() => void theSnippets.open().catch(() => {})}
            >{t('common-try-again')}</Button
          >
        </EmptyState>
      {:else if theSnippets.waiting}
        <EmptyState icon={NotebookPen} title={t('notebook-waiting')}>
          <Button onclick={() => theSnippets.openWithoutWaiting()}
            >{t('notebook-waiting-open')}</Button
          >
        </EmptyState>
      {:else}
        <Spinner size={22} />
      {/if}
    </div>
  {:else}
    <section class="middle" aria-label={t('notebook-notes')} data-middle>
      {#if !all.length}
        <div class="centre" data-notebook-empty>
          <EmptyState
            icon={NotebookPen}
            title={t('notebook-empty')}
            text={t('notebook-empty.text')}
          >
            <Button variant="primary" onclick={newSnippet}>
              {#snippet icon()}<Plus size={15} />{/snippet}
              {t('notebook-new-note')}
            </Button>
            <Button onclick={() => void addFiles()}>
              {#snippet icon()}<FilePlus size={15} />{/snippet}
              {t('notebook-add-files')}
            </Button>
            <Button onclick={() => (importing = { path: null })}>
              {#snippet icon()}<ImportIcon size={15} />{/snippet}
              {t('notebook-import')}
            </Button>
          </EmptyState>
        </div>
      {:else}
        <header>
          {@render adding(notebook)}
          <span class="shown-as" data-shown-as-choice>
            <Segmented
              value={mode}
              label={t('notebook-shown-as')}
              size="sm"
              options={[
                {
                  value: 'surface',
                  label: t('notebook-surface'),
                  icon: LayoutDashboard,
                  iconOnly: true,
                },
                { value: 'list', label: t('notebook-list'), icon: List, iconOnly: true },
              ]}
              onchange={showAs}
            />
          </span>
          {#if mode === 'list'}
            <IconButton label={t('notebook-sort')} data-notebook-sort onclick={sortMenu}>
              <ArrowDownUp size={15} />
            </IconButton>
          {/if}
          <span class="filter" bind:this={filterButton}>
            <IconButton
              label={filtersOn
                ? t('notebook-filters-on', { count: filtersOn })
                : t('notebook-filters')}
              active={filtersOn > 0 || filtering}
              aria-expanded={filtering}
              data-notebook-filter
              onclick={() => (filtering = !filtering)}
            >
              <ListFilter size={15} />
            </IconButton>
            {#if filtersOn}<span class="badge" aria-hidden="true" data-filter-count
                >{filtersOn}</span
              >{/if}
          </span>
          <div class="search">
            <Search size={14} />
            <input
              bind:this={searchField}
              bind:value={query}
              type="search"
              placeholder={t('notebook-search')}
              aria-label={t('notebook-search')}
              spellcheck="false"
              data-notebook-search
              onkeydown={(e) => {
                if (e.key === 'Escape' && query) {
                  query = '';
                  e.stopPropagation();
                } else if (e.key === 'ArrowDown' && rows.length && mode === 'list') {
                  e.preventDefault();
                  if (!selection.ids.length) selection.only(rows[0].id);
                  middleList()?.focus();
                }
              }}
            />
            {#if query}
              <button
                type="button"
                class="clear"
                aria-label={t('notebook-search-clear')}
                onclick={() => (query = '')}
              >
                <X size={13} />
              </button>
            {/if}
          </div>
        </header>
        <div class="body">
          {#if mode === 'surface'}
            <SurfaceView
              project={notebook.project}
              at={PROJECT}
              bind:this={surfaceView}
              folders
              waits={false}
              emptyLine={t('notebook-surface-empty')}
              keptAs={(id) => keptAs(notebook, id)}
              faint={(id) => inView !== null && folderOf(notebook, id) !== inView}
              bind:selection={selection.ids}
              camera={pageView.camera}
              oncamera={(camera) => pageView.setCamera(camera)}
              onenter={openStack}
              onopen={openSnippet}
              onshow={(id) => showAtRight(id)}
              keeps="left"
              ondelete={remove}
              onmenu={(event, ids) => context(event, ids, 'surface')}
              onfiles={(paths) => filesOnSurface(paths)}
              takes={(payload) => !!elementsOf(payload) || payload.kind === 'project'}
              ontake={(payload, _at, copy) => broughtToSurface(payload, copy)}
              onnew={(at) => newSnippetAt(at)}
              newLabel={t('notebook-surface-new-note-here')}
              nameless={t('notebook-stack')}
              ongather={(ids) => makeStack(ids, 'surface', true)}
              onjoin={(ids) => joinSnippets(ids, 'surface')}
              dragged={(payload) => draggedSnippets(payload)}
              laidOut={heldLoose}
              carried={(ids) => snippetsDragged(ids, carriedLabel(ids))}
            />
          {:else if rows.length}
            <SnippetList
              bind:this={list}
              {rows}
              {selection}
              onopenstack={openStack}
              ontoggle={(id, open) => (open ? openInList.add(id) : openInList.delete(id))}
              onpress={(id) => selection.single === id && looked(id)}
              onopen={() => editor?.focusText()}
              ondelete={remove}
              oncontext={(event, ids) => context(event, ids, 'list')}
            />
          {:else if query || tagsOn.length || active}
            <EmptyState
              compact
              icon={active ? ListFilter : SearchX}
              title={t('notebook-nothing-found')}
              text={active ? t('notebook-nothing-passes') : undefined}
            >
              {#if query}
                <Button onclick={() => (query = '')}>{t('notebook-search-clear')}</Button>
              {/if}
              {#if tagsOn.length}
                <Button onclick={() => pageView.setTags([])}>{t('notebook-tags-off')}</Button>
              {/if}
              {#if active}
                <Button data-filters-clear onclick={() => (filters = { ...noFilters })}
                  >{t('notebook-filter-clear')}</Button
                >
              {/if}
            </EmptyState>
          {:else}
            <EmptyState compact icon={Inbox} title={t('notebook-box-empty')}>
              <Button onclick={newSnippet}>
                {#snippet icon()}<Plus size={15} />{/snippet}
                {t('notebook-new-note')}
              </Button>
            </EmptyState>
          {/if}
        </div>
      {/if}
    </section>

    {#if all.length && (mode === 'list' || rightShows)}
      {#if mode === 'list'}
        <Divider
          label={t('notebook-resize-list')}
          onmove={(dx) => pageView.moveList(dx)}
          onreset={() => pageView.resetList()}
        />
      {:else}
        <Divider
          label={t('notebook-resize-note')}
          onmove={(dx) => pageView.moveSnippet(dx)}
          onreset={() => pageView.resetSnippet()}
        />
      {/if}
      <section
        class="chosen"
        aria-label={t('notebook-note')}
        data-right
        data-note-beside={mode === 'surface' ? '' : undefined}
        onfocusin={() => looked(inEditor)}
      >
        {#if picturing}
          {@render pictureAt(picturing)}
        {:else if inEditor && holder}
          <div class="shown">
            {#if outOfStack && openedStack}
              <button
                type="button"
                class="way-back"
                data-way-back
                onclick={() => (right.snippet = null)}
              >
                <ArrowLeft size={14} />
                <span class="truncate">{stackName(openedStack)}</span>
              </button>
            {/if}
            {@render snippetAt(notebook, inEditor, closeRight)}
          </div>
        {:else if openedStack}
          {#key openedStack.id}
            <StackView
              bind:this={stackView}
              {notebook}
              stack={openedStack}
              onpress={looked}
              onopen={openOutOfStack}
              onopenstack={(id) => showAtRight(id)}
              onclose={closeRight}
              ondelete={remove}
              oncontext={(event, ids) => context(event, ids, 'stack')}
            />
          {/key}
        {:else}
          <p class="none" data-notebook-none>
            {selection.ids.length > 1
              ? t('notebook-selected', { count: selection.ids.length })
              : t('notebook-choose')}
          </p>
        {/if}
      </section>
    {/if}
  {/if}
</div>

<!-- The pickers the editor asks for: a reference to cite, a citation's place. -->
<EditorHost project={null} />

{#if notebook}
  <FilterPopover
    open={filtering}
    anchor={filterButton}
    snippets={found}
    bind:filters
    {notebook}
    tags={tagsOn}
    ontags={(tags) => pageView.setTags(tags)}
    onclose={() => (filtering = false)}
  />
  {#if startsOpen}
    <StartsDialog {notebook} onclose={() => (startsOpen = false)} />
  {/if}
  {#if importing}
    {#key importing}
      <ImportNotesDialog
        {notebook}
        path={importing.path}
        onclose={() => (importing = null)}
        onshow={showBox}
      />
    {/key}
  {/if}
{/if}
<ReadingLine />

<style>
  /* The snippets and the snippet, as the library has its list and its pane:
     the list as wide as it was dragged to be, the snippet taking the rest;
     beside a surface, the surface takes the rest. */
  .notebook {
    display: grid;
    grid-template-columns: minmax(0, var(--list)) auto minmax(0, 1fr);
    flex: 1;
    height: 100%;
    min-height: 0;
  }
  .notebook.surface,
  .notebook.empty {
    grid-template-columns: minmax(0, 1fr);
  }
  .notebook.surface.beside {
    grid-template-columns: minmax(0, 1fr) auto minmax(0, var(--note));
  }
  .notebook:global([data-drop-over]) {
    box-shadow: inset 0 0 0 2px var(--accent);
  }
  .centre {
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
  }
  .middle {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    background: var(--paper-raised);
  }
  .surface .middle {
    background: var(--paper);
  }
  /* The buttons stand first, so that they keep their places when the middle
     grows wide for a surface; the field that finds takes the room after them. */
  header {
    display: flex;
    align-items: center;
    gap: 4px;
    height: var(--bar-h);
    flex: none;
    padding: 0 12px 0 8px;
    border-bottom: 1px solid var(--line);
    background: var(--paper-raised);
  }
  .search {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 7px;
    height: 28px;
    /* No wider than a field to find in needs to be, however wide the surface. */
    max-width: 360px;
    margin-left: 4px;
    padding: 0 8px 0 9px;
    border-radius: var(--radius-s);
    background: var(--paper-sunken);
    border: 1px solid transparent;
    color: var(--ink-3);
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
    flex: none;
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
  .shown-as {
    display: inline-flex;
    flex: none;
    margin: 0 4px;
  }
  .body {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
  }
  .body > :global(*) {
    flex: 1;
    min-height: 0;
  }
  .chosen {
    min-width: 0;
    min-height: 0;
    background: var(--paper);
  }
  .shown {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
  }
  .shown > :global(:last-child) {
    flex: 1;
    min-height: 0;
  }
  /* Over a snippet opened out of the stack shown: back to the stack. */
  .way-back {
    display: flex;
    align-items: center;
    gap: 6px;
    flex: none;
    min-height: 30px;
    padding: 2px 10px;
    border: none;
    border-bottom: 1px solid var(--line);
    background: var(--paper-raised);
    color: var(--ink-3);
    font: inherit;
    font-size: var(--text-sm);
    text-align: left;
    cursor: pointer;
  }
  .way-back:hover {
    color: var(--ink);
    background: var(--paper-hover);
  }
  .none {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    margin: 0;
    color: var(--ink-4);
  }
  /* In a narrow window the snippets stand over the snippet. */
  @media (max-width: 640px) {
    .notebook,
    .notebook.surface,
    .notebook.empty,
    .notebook.surface.beside {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: minmax(0, 40%) minmax(0, 1fr);
    }
    .notebook.empty,
    .notebook.surface:not(.beside) {
      grid-template-rows: minmax(0, 1fr);
    }
    .notebook > :global(.divider) {
      display: none;
    }
    .middle {
      border-bottom: 1px solid var(--line);
    }
  }
</style>
