<script lang="ts">
  /**
   * The page of the notebook (records 0101 and stage 2), shaped as the
   * library is. The folders (the boxes of the code) and their stacks are
   * chosen in the list at the left (record 0159, `home/SnippetsRows`), the
   * tags in the filter. At the left the snippets of what is chosen, found by
   * words, with New snippet and Add files over them, a folder shown as its
   * surface or as a list; at the right the snippet: in the list whenever one is chosen, beside the
   * surface when one is opened, until it is closed. Files dropped anywhere
   * on the page are a snippet each, and a paste while no text and no field
   * has the focus is a new snippet, in the box in view. The snippet chosen is
   * named by the route, so that the window comes back to it; how the page
   * is looked at is kept on this computer (`page-view.svelte.ts`).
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
   * in the list and under the folders in the list at the left; a stack opened alone stands in the
   * middle where the surface or the list is (`StackView`), with the snippet
   * chosen in it at the right as the list has it, and is kept with the rest
   * of how the page is looked at. The menu of what is selected makes a stack
   * of it, takes one apart, opens, renames, moves and deletes it.
   */
  import { open as openDialog } from '@tauri-apps/plugin-dialog';
  import { onMount, tick, untrack } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import ArrowDownUp from '@lucide/svelte/icons/arrow-down-up';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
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
  import { keysFor, shortcuts } from '$lib/shell/keys.svelte';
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
    inListOrder,
    neighbourOf,
    SnippetSelection,
    tagsInView,
  } from './page.svelte';
  import { pageView, type BoxMode } from './page-view.svelte';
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
  import { draggedSnippets } from './dragged';
  import { takeFiles, takePasted } from './taking';
  import { aboutOf } from './whence.svelte';

  const notebook = $derived(theSnippets.current);
  const holder = $derived(notebook ? holderOfNotebook(notebook) : null);

  let query = $state('');
  const selection = new SnippetSelection();
  let searchField = $state<HTMLInputElement>();
  /** The list in the middle: of the box or all snippets, or of the stack opened alone. */
  let list = $state<{ scrollTo: (id: string) => void; focus: () => void }>();
  let stackView = $state<ReturnType<typeof StackView>>();
  /** The list in the middle as it is now: the stack's opened alone, else the box's. */
  function middleList(): { scrollTo: (id: string) => void; focus: () => void } | undefined {
    return openedStack ? stackView : list;
  }
  let editor = $state<ReturnType<typeof SnippetEditor>>();
  /** The snippet just made, whose text takes the cursor when it is shown. */
  let fresh = $state<string | null>(null);
  /** The snippet opened beside the surface; none where none is. */
  let opened = $state<string | null>(null);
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
  let newMenuButton = $state<HTMLButtonElement>();
  /**
   * The snippet the page chose itself, for having just taken it in: shown, but
   * not looked at until the writer chooses or opens it, or writes in it.
   */
  let quiet: string | null = null;

  /** The folder in view; none for all snippets. On the surface, it is the one last brought into view. */
  const inView = $derived(notebook ? boxInView(pageView.box, notebook.boxes) : null);
  const tagsOn = $derived(notebook ? tagsInView(pageView.tags, notebook.tags) : []);
  /** The stack opened alone, where it is still there; none where none is. */
  const openedStack = $derived(
    notebook && pageView.stack ? (notebook.stacks.get(pageView.stack) ?? null) : null,
  );
  /** How the middle is shown: a stack opened alone is a list, with the snippet chosen in it beside. */
  const mode = $derived<BoxMode>(openedStack ? 'list' : pageView.mode);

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
  /** The ids in the order the list has them: of the stack opened alone, what it holds. */
  const listed = $derived(
    openedStack ? [...openedStack.snippets, ...openedStack.stacks] : rows.map((r) => r.id),
  );
  const chosen = $derived(
    selection.single && notebook?.snippet(selection.single) ? selection.single : null,
  );
  /** The snippet at the right: the one chosen in the list; beside the surface, the one opened. */
  const inEditor = $derived(mode === 'list' ? chosen : opened);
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
    // In the list the place names the snippet chosen; beside a surface the snippet
    // that is open, so that a card only selected does not come back opened.
    const snippet = inEditor ?? undefined;
    if (!notebook || snippet === named || (mode === 'list' && !snippet && selection.ids.length))
      return;
    named = snippet;
    applied = snippet;
    untrack(() => {
      if (snippet !== route?.note) router.replace({ view: 'notebook', note: snippet });
    });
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

  // What is selected lies in what is shown: a folder, or a stack opened
  // alone, chosen in the list at the left lets go of what lies elsewhere.
  $effect(() => {
    const nb = notebook;
    const box = inView;
    const stack = openedStack?.id ?? null;
    const shownAs = mode;
    if (!nb) return;
    untrack(() =>
      selection.keep((id) => {
        if (stack !== null) return id === stack || liesIn(id, stack);
        // On the one surface every folder is in view.
        if (shownAs === 'surface') return true;
        return box === null || (nb.snippet(id)?.box ?? nb.stacks.get(id)?.box) === box;
      }),
    );
  });

  // The snippet opened beside the surface must be there.
  $effect(() => {
    if (!opened || !notebook) return;
    if (!notebook.snippet(opened)) opened = null;
  });

  /** The one surface of Snippets, which brings a folder's frame into view. */
  let surface = $state<ReturnType<typeof SurfaceView>>();
  // A folder pressed in the list at the left: its frame brought into view; Snippets, all of them.
  let broughtTurn = pageView.asked.turn;
  $effect(() => {
    const { box, turn } = pageView.asked;
    if (turn === broughtTurn || !surface) return;
    broughtTurn = turn;
    if (box === null) surface.showAll();
    else surface.showFrame(box);
  });

  /** Shows a box, or all snippets: what is selected outside it is let go. */
  function showBox(box: string | null) {
    pageView.setStack(null);
    pageView.setBox(box);
    const nb = notebook;
    if (box !== null && nb && mode === 'list')
      selection.keep((id) => (nb.snippet(id)?.box ?? nb.stacks.get(id)?.box) === box);
  }

  /** Shows Snippets as its surface or as a list. */
  function showAs(next: BoxMode) {
    pageView.setMode(next);
    if (next === 'surface') opened = null;
    else void tick().then(() => chosen && middleList()?.scrollTo(chosen));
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
    // Out of the stack opened alone, it is chosen where it lies.
    if (openedStack && !liesIn(snippet.id, openedStack.id)) showBox(inView);
    if (mode === 'list' && inView !== null && snippet.box !== inView) showBox(snippet.box);
    if (tagsOn.some((tag) => !snippet.tags.includes(tag))) pageView.setTags([]);
    if (query && !nb.find(query).some((n) => n.id === id)) query = '';
    if (active && !passes(snippet, filters, filterContext)) filters = { ...noFilters };
    fresh = options.fresh ? id : null;
    // In the list, the stacks it lies in are opened where they stand, so that it is seen.
    for (let up = snippet.in; up !== null; up = nb.stacks.get(up)?.in ?? null) openInList.add(up);
    selection.only(id);
    if (mode === 'surface') opened = id;
    void tick().then(() => middleList()?.scrollTo(id));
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

  /** The menu of the arrow beside New snippet: each starting text, then the window of them. */
  function newMenu() {
    const nb = notebook;
    if (!nb || !newMenuButton) return;
    const items: MenuItem[] = [];
    for (const s of nb.starts)
      items.push({
        label: s.name || t('notebook-start-unnamed'),
        action: () => newSnippetFrom(s.id),
      });
    if (nb.starts.length) items.push({ kind: 'separator' });
    items.push({ label: t('notebook-starts'), action: () => (startsOpen = true) });
    openMenu(newMenuButton, items, { align: 'end' });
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
    // The stack opened alone goes with it, where it is deleted or lies in one deleted: to its box.
    const open = openedStack?.id;
    if (open && ids.some((id) => id === open || liesIn(open, id))) showBox(inView);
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
    if (on === 'surface') opened = null;
    void tick().then(() => middleList()?.scrollTo(made));
  }

  /** Takes a stack apart: what lay in it lies where it was, and is selected. */
  function takeApart(id: string) {
    const nb = notebook;
    const stack = nb?.stacks.get(id);
    if (!nb || !stack) return;
    const lying = [...stack.snippets, ...stack.stacks];
    if (openedStack?.id === id) {
      if (stack.in) openStack(stack.in);
      else showBox(inView);
    }
    nb.takeApart(id);
    selection.set(lying.filter((x) => nb.snippets.has(x) || nb.stacks.has(x)));
  }

  /** A stack's name written in place: opened alone, with the field of its name. */
  function renameStack(id: string) {
    if (openedStack?.id !== id) openStack(id);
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
    if (on === 'surface') opened = kept;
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
              if (opened === kept) opened = null;
            }
          },
        },
      },
      7000,
    );
  }

  /** A snippet divided: the new snippet is chosen in the list, or opened beside the surface. */
  function divided(id: string) {
    selection.only(id);
    if (mode === 'surface') opened = id;
    void tick().then(() => middleList()?.scrollTo(id));
  }

  /** Opens a snippet: in the list, its text; beside the surface, the snippet itself. */
  /** Files dropped on the surface of a box: snippets of it, one step of undo, which the surface puts where they were let go. */
  async function filesOnSurface(paths: string[], box: string): Promise<string[]> {
    const nb = notebook;
    if (!nb) return [];
    nb.checkpoint();
    const ids = await takeFiles(nb, paths, box);
    nb.checkpoint();
    return ids;
  }

  /** A new snippet of a box, put at a point of its surface, opened to be written. */
  function newSnippetAt(box: string, at: { x: number; y: number }) {
    const nb = notebook;
    if (!nb) return;
    nb.checkpoint();
    const id = nb.addTextSnippet({ box, at, about: aboutOf('written') });
    nb.checkpoint();
    selection.only(id);
    openSnippet(id);
  }

  function openSnippet(id: string) {
    looked(id);
    if (mode === 'surface') {
      selection.only(id);
      opened = id;
      return;
    }
    choose(id);
    void tick().then(() => editor?.focusText());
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

  /** Opens a stack alone, in the middle of the page, in its box; what was selected is let go. */
  function openStack(id: string) {
    const stack = notebook?.stacks.get(id);
    if (!stack) return;
    opened = null;
    selection.set([]);
    pageView.setStack(id, inView === null ? null : stack.box);
    void tick().then(() => middleList()?.focus());
  }

  function closeSnippet() {
    opened = null;
  }

  /** The menu of the right button on snippets and stacks, in the list, on the surface or in a stack opened alone. */
  function context(event: MouseEvent, ids: string[], on: BoxMode) {
    const nb = notebook;
    if (!nb || !ids.length) return;
    openContextMenu(
      event,
      selectedMenu(nb, ids, {
        open: openSnippet,
        openStack,
        stack: (chosenIds) => makeStack(chosenIds, on),
        takeApart,
        join: (chosenIds) => joinSnippets(chosenIds, on),
        rename: renameStack,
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
        // The field is over the box, not over a stack opened alone: to the box first.
        if (openedStack) showBox(inView);
        void tick().then(() => {
          searchField?.focus();
          searchField?.select();
        });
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
    testHook('__glaukopisNotebook', {
      addFiles: (paths: string[]) => takeIn(paths),
      importNotes: (path: string) => {
        importing = { path };
      },
      // Snippets by the hundred at once, and a stack of them, for the scripts that hold a long stack to be opened and scrolled;
      // with words of their own, numbered as their names are, where words are given.
      makeSnippets: (count: number, name = 'Snippet', words = '') => {
        const nb = notebook;
        if (!nb) return [];
        const first = Date.now();
        return nb.transact(() =>
          Array.from({ length: count }, (_, i) => {
            const id = nb.addTextSnippet({
              name: `${name} ${i + 1}`,
              made: new Date(first + i).toISOString(),
              about: aboutOf('written'),
            });
            if (words) nb.addText(id, `${words} ${i + 1}`);
            return id;
          }),
        );
      },
      stack: (ids: string[], name = '') => {
        const id = notebook?.stack(ids) ?? null;
        if (id && name) notebook?.renameStack(id, name);
        return id;
      },
      // What the document holds, read as the page reads it, for the scripts that look at what old notes became.
      read: () => {
        const nb = notebook;
        if (!nb) return null;
        return {
          snippets: nb.list.map((s) => ({
            id: s.id,
            kind: s.kind,
            name: s.name,
            in: s.in,
            box: s.box,
            sources: s.sources,
            image: s.image,
            first: s.first,
            about: s.about,
            words: s.words,
            tags: s.tags,
            went: s.went,
          })),
          stacks: [...nb.stacks.values()].map((s) => ({
            id: s.id,
            name: s.name,
            box: s.box,
            in: s.in,
            snippets: s.snippets,
            stacks: s.stacks,
            went: s.went,
          })),
          toFiles: nb.toFiles,
          boxes: nb.boxes.map((b) => ({ id: b.id, name: b.name })),
          receiving: nb.receiving,
          links: nb.links.length,
          // The files the snippets hold, with the words read in them and what they were made from, and the sources.
          files: Object.fromEntries(
            [...nb.files].map(([hash, f]) => [hash, { text: f.text, madeFrom: f.madeFrom }]),
          ),
          sources: [...nb.sources.values()],
        };
      },
    });
    return () => testHook('__glaukopisNotebook', undefined);
  });
</script>

{#snippet adding(nb: SnippetTree | null)}
  <span class="new-note">
    <IconButton
      label={t('notebook-new-note')}
      shortcut={keysFor('notebook-new')}
      disabled={!nb}
      data-new-note
      onclick={newSnippet}
    >
      <Plus size={16} />
    </IconButton>
    <IconButton
      bind:el={newMenuButton}
      label={t('notebook-new-note-from')}
      disabled={!nb}
      data-new-note-from
      onclick={newMenu}
    >
      <ChevronDown size={13} />
    </IconButton>
  </span>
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
  class:beside={mode === 'surface' && !!inEditor}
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
    <section class="middle" aria-label={t('notebook-notes')}>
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
          {#if !openedStack}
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
          {/if}
          {#if !openedStack && mode === 'list'}
            <IconButton label={t('notebook-sort')} data-notebook-sort onclick={sortMenu}>
              <ArrowDownUp size={15} />
            </IconButton>
          {/if}
          {#if !openedStack}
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
          {/if}
        </header>
        <div class="body">
          {#if openedStack}
            {#key openedStack.id}
              <StackView
                bind:this={stackView}
                {notebook}
                stack={openedStack}
                {selection}
                onpress={(id) => selection.single === id && looked(id)}
                onopen={() => editor?.focusText()}
                onopenstack={openStack}
                onbox={() => showBox(inView)}
                ondelete={remove}
                oncontext={(event, ids) => context(event, ids, 'list')}
              />
            {/key}
          {:else if mode === 'surface'}
            <SurfaceView
              bind:this={surface}
              project={notebook.project}
              at={PROJECT}
              frames
              bind:selection={selection.ids}
              camera={pageView.camera}
              oncamera={(camera) => pageView.setCamera(camera)}
              onenter={openStack}
              onopen={openSnippet}
              ondelete={remove}
              onmenu={(event, ids) => context(event, ids, 'surface')}
              onframemenu={(event, id) => openContextMenu(event, pageView.folderMenu(id))}
              onfiles={(paths, _at, on) => filesOnSurface(paths, on)}
              onnew={(at, on) => newSnippetAt(on, at)}
              newLabel={t('notebook-surface-new-note-here')}
              nameless={t('notebook-stack')}
              pileName={t('notebook-pile')}
              frameName={(id) => {
                const b = notebook.boxes.find((x) => x.id === id);
                return b ? boxName(b) : '';
              }}
              ongather={(ids) => makeStack(ids, 'surface', true)}
              onjoin={(ids) => joinSnippets(ids, 'surface')}
              dragged={(payload) => draggedSnippets(payload)}
              marked={notebook.receiving}
              shownFrame={inView}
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

    {#if all.length && mode === 'list'}
      <Divider
        label={t('notebook-resize-list')}
        onmove={(dx) => pageView.moveList(dx)}
        onreset={() => pageView.resetList()}
      />
      <section class="chosen" aria-label={t('notebook-note')} onfocusin={() => looked(inEditor)}>
        {#if inEditor && holder}
          {@render snippetAt(notebook, inEditor)}
        {:else}
          <p class="none" data-notebook-none>
            {selection.ids.length > 1
              ? t('notebook-selected', { count: selection.ids.length })
              : t('notebook-choose')}
          </p>
        {/if}
      </section>
    {:else if all.length && inEditor && holder}
      <Divider
        label={t('notebook-resize-note')}
        onmove={(dx) => pageView.moveSnippet(dx)}
        onreset={() => pageView.resetSnippet()}
      />
      <section
        class="chosen"
        aria-label={t('notebook-note')}
        data-note-beside
        onfocusin={() => looked(inEditor)}
      >
        {@render snippetAt(notebook, inEditor, closeSnippet)}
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
  .new-note {
    display: inline-flex;
    flex: none;
  }
  .new-note :global(.icon-button:last-child) {
    width: 16px;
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
