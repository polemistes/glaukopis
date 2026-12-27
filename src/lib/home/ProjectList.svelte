<script module lang="ts">
  import { SvelteSet } from 'svelte/reactivity';

  /**
   * How the trees of the projects are folded in the list, kept while the
   * application runs: what was unfolded by hand, and what was folded by hand
   * though it lies on the way to a place the list was opened at. Keyed by
   * project and element; the tree of a project itself by its top element.
   *
   * Nothing unfolds of itself (the owner's word, 2026-11-21): not the tree
   * of a project when the project is opened, nor the way to the element in
   * view. Only a list opened at a place, as the dropdown of a path is,
   * shows the way to that place.
   */
  const unfoldedByHand = new SvelteSet<string>();
  const foldedByHand = new SvelteSet<string>();
</script>

<script lang="ts">
  import ArrowDownUp from '@lucide/svelte/icons/arrow-down-up';
  import BookOpenText from '@lucide/svelte/icons/book-open-text';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import Folder from '@lucide/svelte/icons/folder';
  import Inbox from '@lucide/svelte/icons/inbox';
  import FolderPlus from '@lucide/svelte/icons/folder-plus';
  import Star from '@lucide/svelte/icons/star';
  import type { Folder as FolderInfo, ProjectInfo } from '$lib/api/projects';
  import { t } from '$lib/i18n';
  import { isTypeset } from '$lib/document/documents.svelte';
  import { whatTheyAre } from '$lib/document/window/what-they-are.svelte';
  import PartWord from '$lib/project/PartWord.svelte';
  import type { Project } from '$lib/project/model/project.svelte';
  import type { Tree } from '$lib/project/model/tree';
  import { viewing, type ShownSide } from '$lib/sides/viewing.svelte';
  import { router } from '$lib/state/router.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { PROJECT } from '$lib/project/model/types';
  import { projects } from '$lib/projects/projects.svelte';
  import { settings } from '$lib/state/settings.svelte';
  import { keyOf } from '$lib/shell/keys.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { dropTarget, startDrag, type DragPayload, type DropEvent } from '$lib/ui/drag.svelte';
  import { openContextMenu, openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { everything } from '$lib/search/everything.svelte';
  import FoundList from '$lib/search/FoundList.svelte';
  import { tick, untrack } from 'svelte';
  import { rowKey, rows as makeRows } from './folders';
  import { ancestors, folderOf } from '$lib/ui/folders';
  import { isTab } from '$lib/ui/reached';
  import { FAVOURITES, listPane, listUi } from '$lib/sides/list.svelte';
  import { surfaceKey } from './surfaces-rows';
  import { moveThings, thingsOf, wouldMove } from '$lib/projects/changes/changes';
  import { closedTrees } from '$lib/projects/changes/closed.svelte';
  import { INBOX, receiving } from '$lib/projects/changes/inbox';
  import { filesInto } from './taking-in';
  import { documentInto, elementsInto } from './into-document';
  import { elementsIntoFolder } from './into-folder';
  import ListField from './ListField.svelte';
  import { pressed, type ListRow, type ListSurface } from './list-keys';
  import { projectOfElement, ROW, standing, type TreeUnder } from './list-rows';
  import { RowsInView } from './rows-in-view.svelte';
  import {
    indent,
    outdent,
    setAsItems,
    sendElements,
    shift as shiftElement,
  } from '$lib/project/elements';
  import type { ElementsPayload } from '$lib/projects/elements-of';
  import { boxedPages, pageNumbersItem } from '$lib/pages';
  import { lastStep } from '$lib/projects/elsewhere';
  import { ELEMENTS_OF, elementsOf } from '$lib/projects/elements-of';
  import { notifyError } from '$lib/ui/toast.svelte';
  import type { ProjectActions } from './project-actions.svelte';
  import ProjectBadge from './ProjectBadge.svelte';
  import SurfacesRows from './SurfacesRows.svelte';
  import { draggedSurfaceThings } from '$lib/surfaces/dragged';
  import { copyOnto, saveAsDocuments } from '$lib/surfaces/leaving';
  import { broughtBy, takeOntoRow } from '$lib/surfaces/taking';
  import { homeUndo } from '$lib/projects/changes/undo.svelte';

  interface Props {
    /** What opens a project, its menu, and the dialog that asks for a name: the place's own. */
    actions: ProjectActions;
    /**
     * The sides of the window and the projects they show: each
     * is marked, the one with the focus most, and its tree stands under its
     * row, folded but along the way to the element in view there.
     */
    sides?: readonly ShownSide[];
    /** Enters an element of a project shown in a side. */
    onenter?: (project: string, id: string) => void;
    /**
     * Where the list chooses rather than opens, as the chooser of a project
     * to show beside the open one does: a click or Enter on a project, or on
     * an element of the tree unfolded under a project, calls it with the
     * project and the element, and nothing is opened or entered. The menus,
     * the dragging and the making of things are off; the field and the
     * folding stay.
     */
    choose?: (project: string, at?: string) => void;
    /** What a surface that is chosen is told to, where the list chooses among those too. */
    onsurface?: (surface: string) => void;
    /** What cannot be chosen, where the list chooses: greyed, said to be open. */
    unavailable?: readonly string[];
    /**
     * Where the list opens at a place, as the dropdown of a path does:
     * an element of a project, whose folders and tree are unfolded
     * along the way to it and which is marked and scrolled to; or a folder,
     * unfolded.
     */
    revealAt?: { project: string; element: string } | { folder: string };
    /** Whether the field that finds a project has the cursor when the list is shown. */
    focusField?: boolean;
    /**
     * Whether the surfaces stand first, over everything else: the list at
     * the left. A press on one shows it in the window.
     */
    surfaces?: boolean;
    /**
     * Whether the field searches what is written in the projects as well,
     * showing what it found in the place of the tree: the list at the left.
     */
    search?: boolean;
  }

  let {
    actions,
    sides = [],
    onenter,
    choose,
    onsurface,
    unavailable = [],
    revealAt,
    focusField = false,
    search = false,
    surfaces = false,
  }: Props = $props();

  /** The projects shown in the sides, by id. */
  const shownIds = $derived(sides.map((side) => side.id));
  /** The project of the side that has the focus: the keys of the tree act in it. */
  const current = $derived(sides.find((side) => side.focused)?.id ?? sides[0]?.id ?? null);
  /** Whether a surface has the focus, which stands in this list too: the project beside it is marked quietly. */
  const onSurface = $derived(viewing.surfaces.some((side) => side.focused));
  /** The element in view in the side that has the focus. */
  const at = $derived(sides.find((side) => side.id === current)?.at ?? null);

  /** The words that find a project, in a list whose field does not search what is written. */
  let filter = $state('');
  let listEl = $state<HTMLDivElement>();

  /** The words that find a project by its name: those of the field, where it finds a project. */
  const named = $derived(search ? (listUi.field === 'names' ? everything.words : '') : filter);
  /** Whether what was found in the projects stands in the place of the tree. */
  const finding = $derived(search && listUi.field === 'texts' && !!everything.words.trim());

  const rows = $derived(
    makeRows(projects.folders, projects.list, {
      collapsed: listUi.collapsed,
      favourites: projects.favourites,
      filter: named,
      sort: settings.value.projectsSort,
    }),
  );

  /**
   * The menu of how the projects are sorted, as every list's
   * is: what they are sorted by, and then which way, in words that fit it.
   * The folders stand first in each folder, by name, and the favourites in
   * the order they were made favourites.
   */
  function sortMenu(event: MouseEvent) {
    const { by, descending } = settings.value.projectsSort;
    // What is chosen already stays as it is: which way is chosen under the line.
    const sortBy = (next: 'name' | 'changed') =>
      next !== by && settings.set('projectsSort', { by: next, descending: next === 'changed' });
    const way = (label: string, down: boolean): MenuItem => ({
      label,
      checked: descending === down,
      action: () => settings.set('projectsSort', { by, descending: down }),
    });
    openMenu(
      event.currentTarget as HTMLElement,
      [
        { label: t('home-sort-name'), checked: by === 'name', action: () => sortBy('name') },
        {
          label: t('home-sort-changed'),
          checked: by === 'changed',
          action: () => sortBy('changed'),
        },
        { kind: 'separator' },
        ...(by === 'changed'
          ? [way(t('home-sort-newest'), true), way(t('home-sort-oldest'), false)]
          : [way(t('home-sort-a-z'), false), way(t('home-sort-z-a'), true)]),
      ],
      { align: 'end' },
    );
  }
  /** How far each step deeper is drawn in. */
  const step = 14;
  /** Where the folders and projects at the top begin. */
  const left = 4;

  function open(p: ProjectInfo) {
    if (!choose) actions.open(p);
    else if (!unavailable.includes(p.id)) choose(p.id);
  }

  /** The element the list is opened at, where it is: of a project, which is then marked and its way unfolded. */
  const revealed = $derived(revealAt && 'project' in revealAt ? revealAt : null);

  // Opened at a place, the list unfolds the way to it, and scrolls to it once
  // it is drawn; the field has the cursor where it is to. It depends on the
  // place and on whether the projects are read; the tree of a project that
  // is not shown is read from disk.
  $effect(() => {
    const place = revealAt;
    if (!projects.loaded) return;
    untrack(() => {
      let key: string | null = null;
      if (place && 'folder' in place) {
        listUi.reveal([...ancestors(projects.folders, place.folder), place.folder]);
        key = `f:${place.folder}`;
      } else if (place) {
        const p = projects.list.find((x) => x.id === place.project);
        if (p) {
          reveal(folderOf(projects.folders, p));
          // The way to the place is shown, whatever of it was folded by hand before.
          for (const key of [...foldedByHand])
            if (key.startsWith(`${p.id}:`)) foldedByHand.delete(key);
          if (!shownIds.includes(p.id)) closedTrees.want(p);
        }
        key =
          place.element === PROJECT ? `p:${place.project}` : `e:${place.project}/${place.element}`;
      }
      void tick().then(() => {
        // The place is what is brought into view: WebKit scrolls to a field a moment after it has the cursor, and away from the place.
        if (focusField)
          listEl?.querySelector<HTMLInputElement>('.tools input')?.focus({ preventScroll: true });
        if (key) bringRow(key, true);
      });
    });
  });
  const toggle = (id: string) => listUi.toggle(id);
  const reveal = (id: string | null) => listUi.reveal(ancestors(projects.folders, id));

  // The projects that are shown are seen: the folders they lie in open, and
  // the row of the one with the focus scrolled to. It depends on which
  // projects are shown and which has the focus.
  $effect(() => {
    const ids = shownIds.join('\n');
    const id = current;
    if (!ids || !projects.loaded) return;
    untrack(() => {
      for (const shown of ids.split('\n')) {
        const p = projects.list.find((x) => x.id === shown);
        if (p) reveal(folderOf(projects.folders, p));
      }
      if (id) void tick().then(() => bringRow(`p:${id}`));
    });
  });

  // A row asked for from elsewhere, as by Alt+Shift+Up at the top of a
  // project, is selected and takes the focus once it is drawn. It depends on
  // what is asked for and on whether the projects are read.
  $effect(() => {
    const key = listUi.focusRow;
    if (!key || !projects.loaded) return;
    untrack(() => {
      listUi.focusRow = null;
      const p = projectOf(key);
      if (p) reveal(folderOf(projects.folders, p));
      surface.select(key);
      void tick().then(() => surface.bringIntoView(key));
    });
  });

  // The list asked for by its key: the project of the side that has the focus is selected and takes
  // the focus, or the surface that is shown, else the first row.
  $effect(() => {
    if (!listUi.markedAsked || listPane.which !== 'documents' || !projects.loaded || choose) return;
    untrack(() => {
      listUi.markedAsked = false;
      const shown =
        viewing.surfaces.find((s) => s.focused) ?? (current ? null : viewing.surfaces[0]);
      const key =
        shown && listUi.surfacesUnfolded
          ? surfaceKey(shown.id)
          : current
            ? `p:${current}`
            : surface.rows[0]?.key;
      if (key) listUi.focusRow = key;
    });
  });

  /**
   * The menu of a project in the list: the one menu of a project, with its
   * tree folded or not where the list unfolds it; a favourite's row has no
   * tree under it, and no fold.
   */
  function projectItems(p: ProjectInfo, inTree = true): MenuItem[] {
    return actions.items(p, {
      shown: shownIds,
      close: viewing.close ?? undefined,
      beside: viewing.there ? (id) => viewing.beside?.(id) : undefined,
      // Where no project is shown, the project is opened, and its view opens the sharing window.
      share: (id) => {
        if (viewing.share) viewing.share(id);
        else {
          viewing.shareWanted = id;
          actions.open(p);
        }
      },
      fold: inTree
        ? { folded: !projectUnfolded(p.id), toggle: () => toggleProject(p.id) }
        : undefined,
    });
  }

  /** The folder that receives what comes from outside, marked in its row. */
  const receives = $derived(receiving());

  const folderItems = (f: FolderInfo) =>
    actions.folderItems(f, {
      fold: { folded: listUi.collapsed.has(f.id), toggle: () => toggle(f.id) },
    });

  const favouritesItems = () =>
    actions.favouritesItems({
      folded: listUi.collapsed.has(FAVOURITES),
      toggle: () => toggle(FAVOURITES),
    });

  /** Whether what is dragged may be dropped into a folder, or at the top. */
  function accepts(target: string | null) {
    return (payload: DragPayload) => {
      if (choose) return false;
      // Files from the desktop are made documents: in the folder, or in the one that receives.
      if (payload.kind === 'files') return true;
      const things = thingsOf(payload);
      if (things) return wouldMove(things, target);
      // A folder takes elements too, which become documents in it; and things of a surface, copied.
      return !!target && (!!draggedElements(payload) || !!draggedSurfaceThings(payload));
    };
  }

  function drop(event: DropEvent, target: string | null) {
    if (event.payload.kind === 'files') {
      void filesInto(event.payload.data as string[], target ?? undefined);
      return;
    }
    const things = thingsOf(event.payload);
    if (things) void moveThings(things, target);
    else if (target) {
      // Elements dropped on a folder: each a document of its own in it, moved, or copied with Ctrl.
      const of = draggedElements(event.payload);
      if (of) void elementsIntoFolder(of, target, event.copy);
      // Things of a surface: each a new document in the folder, the copies staying on the surface.
      const off = draggedSurfaceThings(event.payload);
      if (off) {
        void saveAsDocuments(off.project, off.ids, target);
        listUi.reveal(ancestors(projects.folders, target));
      }
    }
  }

  /** Elements of a project of the list, dragged out of its views or by their rows: the project by its id. */
  function draggedElements(payload: DragPayload) {
    const of = elementsOf(payload);
    if (of) return of;
    if (payload.kind !== 'elements') return null;
    const data = payload.data as ElementsPayload;
    const project = openProjectIdOf(data);
    return project ? { project, ids: data.ids } : null;
  }

  /** The rows of the surfaces, first in the list, which answer the keys of their own rows. */
  let surfacesRows = $state<ReturnType<typeof SurfacesRows>>();
  /** The rows of the surfaces, where a key names one of them. */
  const surfacesOf = (key: string) => (surfacesRows?.owns(key) ? surfacesRows : null);

  // ---- between the documents: what is dropped on their rows ----

  /**
   * What the row of a project takes, and the row of one of its elements:
   * another project whole, and elements of another project, dragged out of
   * its views or by their rows in this list.
   */
  function takesInto(projectId: string) {
    return (payload: DragPayload) => {
      if (choose) return false;
      // Things of a surface are copied into any document.
      if (draggedSurfaceThings(payload)) return true;
      if (payload.kind === 'project') return payload.data !== projectId;
      const of = elementsOf(payload);
      if (of) return of.project !== projectId;
      if (payload.kind !== 'elements') return false;
      return openProjectIdOf(payload.data as ElementsPayload) !== projectId;
    };
  }

  /** The id of the project elements are dragged from, where it is a project of the list. */
  function openProjectIdOf(data: ElementsPayload): string | null {
    return sides.find((side) => side.project === data.project)?.id ?? null;
  }

  /**
   * What is dropped on the row of a project, or of one of its elements
   * (`at`), goes to the end of what stands under it, by the one rule of a
   * drag between documents: it is moved, and copied with Ctrl. A whole
   * project is asked about first (`into-document.ts`).
   */
  function dropInto(event: DropEvent, projectId: string, at?: string) {
    const { payload } = event;
    const off = draggedSurfaceThings(payload);
    if (off) {
      void copyOnto(off.project, off.ids, { project: projectId, at }).then(() =>
        closedTrees.again(projectId),
      );
      return;
    }
    if (payload.kind === 'project') {
      void documentInto(payload.data as string, { project: projectId, at }, event.copy);
      return;
    }
    const of = elementsOf(payload);
    if (of) {
      void elementsInto(of, { project: projectId, at }, event.copy);
      return;
    }
    if (payload.kind !== 'elements') return;
    const data = payload.data as ElementsPayload;
    sendElements(data.project, data.ids, { project: projectId, at }, !event.copy).catch((error) => {
      const name = projects.list.find((p) => p.id === projectId)?.name ?? '';
      notifyError(t('project-send-failed', { project: name }), error);
    });
  }

  // ---- the trees of the projects: the open one, and those unfolded in the pane ----

  /** A tree shown under the row of its project. */
  interface Shown {
    /** The project, by id. */
    project: string;
    tree: Tree;
    name: (id: string) => string;
    /** The way down to the place the list was opened at, where it is in this project: unfolded, unless folded by hand. */
    way: Set<string>;
    /** The element in view, marked; none in a project that is not shown. */
    at: string | null;
    enter: (id: string) => void;
    /** The project itself, where it is shown in a side, rather than read from disk: its elements move as in its map. */
    live: Project | null;
  }

  const nowhere = new Set<string>();

  /** The trees of the projects shown in the sides, by project: live, as the sides show them. */
  const liveShown = $derived.by(() => {
    const out = new Map<string, Shown>();
    for (const side of sides) {
      const pr = side.project;
      if (!pr || out.has(side.id)) continue;
      // Where the list is opened at an element of this project, that one is marked and its way unfolded.
      const opened = revealed?.project === side.id ? revealed.element : null;
      const at = opened ?? side.at;
      out.set(side.id, {
        project: side.id,
        tree: pr.tree(),
        name: (id) => pr.node(id)?.title || '',
        way: opened ? new Set(pr.pathTo(opened)) : nowhere,
        at,
        enter: (id) => (choose ? choose(side.id, id) : onenter?.(side.id, id)),
        live: pr,
      });
    }
    return out;
  });

  /** What the elements of each project shown are, while its pages or its properties are looked at. */
  const said = $derived(
    new Map(choose ? [] : sides.map((side) => [side.id, whatTheyAre(side.project ?? null)])),
  );
  const saysOf = (src: Shown, id: string) => said.get(src.project)?.(id) ?? null;
  /** On which page an element has its box, while the pages of its document are shown. */
  const boxed = $derived(
    new Map(choose ? [] : sides.map((side) => [side.id, boxedPages(side.project ?? null)])),
  );
  /** The menu of what an element of a project shown is, where that is said. What is chosen in it is undone in the list too. */
  function partMenu(src: Shown, id: string): MenuItem[] | null {
    const project = src.live;
    const says = saysOf(src, id);
    if (!project || !says) return null;
    const undone = (item: MenuItem): MenuItem => {
      if (item.kind === 'submenu') return { ...item, items: item.items.map(undone) };
      if (!('action' in item)) return item;
      const action = () => {
        const before = lastStep(project);
        item.action();
        const step = lastStep(project);
        if (step !== before) ofElement = { project, step, home: homeUndo.done };
      };
      return { ...item, action };
    };
    const numbers = pageNumbersItem(project, id);
    return [
      ...setAsItems(project, [id], undefined, says.document).map(undone),
      ...(numbers ? [{ kind: 'separator' } as MenuItem, numbers] : []),
    ];
  }
  /**
   * What was last said of an element in its row: the step of it in the undo of its project,
   * none once it is undone, and the changes of folders and projects there were then.
   */
  let ofElement: { project: Project; step: ReturnType<typeof lastStep>; home: unknown } | null =
    null;
  /** Undoes what was last said of an element in its row, or does it again, where nothing was done since. Whether it did. */
  function undoneOfElement(again: boolean): boolean {
    if (!ofElement || ofElement.home !== homeUndo.done) return false;
    const { project, step } = ofElement;
    if (again ? step || !project.undoManager.redoStack.length : !step || lastStep(project) !== step)
      return false;
    if (again) project.redo();
    else project.undo();
    ofElement = { ...ofElement, step: again ? lastStep(project) : undefined };
    return true;
  }

  /** The elements from the top of a tree read from disk down to one, that one too. */
  function wayIn(tree: Tree, id: string): Set<string> {
    const way = new Set<string>();
    for (let at: string | null | undefined = id; at && !way.has(at); at = tree.parent.get(at))
      way.add(at);
    return way;
  }

  /** The tree of a project that is not open, as it was read from disk: folded but for its top-level trees. */
  function closedShown(p: ProjectInfo, read: Tree, names: Map<string, string>): Shown {
    const at = revealed?.project === p.id ? revealed.element : null;
    return {
      project: p.id,
      tree: read,
      name: (id) => names.get(id) || '',
      way: at ? wayIn(read, at) : nowhere,
      at,
      enter: (id) =>
        choose ? choose(p.id, id) : router.go({ view: 'project', project: p.id, at: id }),
      live: null,
    };
  }

  /** Whether something is unfolded: by hand, or as it lies on the way to the place the list was opened at and was not folded by hand. */
  function unfoldedAt(key: string, onTheWay: boolean): boolean {
    if (foldedByHand.has(key)) return false;
    return unfoldedByHand.has(key) || onTheWay;
  }

  function toggleAt(key: string, onTheWay: boolean) {
    if (unfoldedAt(key, onTheWay)) {
      unfoldedByHand.delete(key);
      foldedByHand.add(key);
    } else {
      foldedByHand.delete(key);
      unfoldedByHand.add(key);
    }
  }

  /**
   * Whether the tree of a project stands under its row: where it was
   * unfolded by hand, whether the project is shown in a side or not, and
   * where the list was opened at a place in it.
   */
  const projectUnfolded = (id: string) => unfoldedAt(`${id}:${PROJECT}`, revealed?.project === id);
  const toggleProject = (id: string) => toggleAt(`${id}:${PROJECT}`, revealed?.project === id);

  // The tree of a project that is not shown is read from disk where it is unfolded, and again when the project has changed.
  $effect(() => {
    for (const p of projects.list) {
      if (!shownIds.includes(p.id) && projectUnfolded(p.id)) closedTrees.want(p);
    }
  });

  const foldKey = (src: Shown, id: string) => `${src.project}:${id}`;
  const isUnfolded = (src: Shown, id: string) => unfoldedAt(foldKey(src, id), src.way.has(id));
  const toggleFold = (src: Shown, id: string) => toggleAt(foldKey(src, id), src.way.has(id));

  /** The menu of an element of a project where nothing is said of what it is: enter it, beside, fold it, copy it to a surface. */
  function elementItems(src: Shown, id: string): MenuItem[] {
    const holds = (src.tree.children.get(id)?.length ?? 0) > 0;
    return actions.elementItems({
      project: src.project,
      element: id,
      enter: () => src.enter(id),
      beside: shownIds.length ? () => viewing.beside?.(src.project, id) : undefined,
      fold: holds ? { folded: !isUnfolded(src, id), toggle: () => toggleFold(src, id) } : undefined,
    });
  }

  // ---- the keys of the tree, in the list: see `list-keys` ----

  /** The row selected, by its key: `f:<folder>`, `p:<project>`, `e:<project>/<element>`. */
  let selected = $state<string | null>(null);
  const elementRow = (src: Shown, id: string) => `e:${src.project}/${id}`;
  /** The row the Tab key comes to: the one selected, or the first. */
  const tabOf = (key: string) =>
    selected === key || (!selected && rows[0] && key === rowKey(rows[0])) ? 0 : -1;

  // ---- only the rows in view are drawn: see `list-rows` and `rows-in-view` ----

  /** The tree that stands under a project's row: live, or as it was read from disk; none while it is read. */
  function treeUnder(id: string): TreeUnder | null {
    const live = liveShown.get(id);
    if (live) return { tree: live.tree, live: true, unfolded: (el) => isUnfolded(live, el) };
    const p = projects.list.find((x) => x.id === id);
    const reading = closedTrees.get(id);
    if (!p || reading?.state !== 'read') return null;
    const src = closedShown(p, reading.tree.tree, reading.tree.names);
    return { tree: src.tree, live: false, unfolded: (el) => isUnfolded(src, el) };
  }

  /** The rows as they stand, those not drawn too, and where each begins. */
  const stand = $derived(
    standing(rows, {
      folderOver: (id) => {
        const parent = projects.folder(id)?.parent;
        return parent && projects.folder(parent) ? parent : null;
      },
      folderOf: (p) => folderOf(projects.folders, p),
      // The Inbox is always there: not renamed, moved or deleted.
      folderChangeable: (id) => id !== INBOX,
      unfolded: projectUnfolded,
      treeOf: treeUnder,
      choosing: !!choose,
    }),
  );
  /** The room kept above the rows drawn: where the rows begin. */
  let head = $state<HTMLDivElement>();
  /** The search over the rows, which stays in view. */
  let tools = $state<HTMLDivElement>();
  const inView = new RowsInView(
    () => head,
    () => stand.tops,
    () => tools?.offsetHeight ?? 0,
  );
  $effect(() => {
    if (head) return untrack(() => inView.follow());
  });
  $effect(() => {
    void stand.tops;
    untrack(() => inView.read());
  });
  const drawn = $derived(rows.slice(inView.first, inView.end));

  // A row that has the focus and is drawn no more, as when the list is
  // scrolled away from it, leaves the focus with the list, so that the keys
  // still go on from the row selected.
  $effect.pre(() => {
    const [first, end] = [inView.first, inView.end];
    untrack(() => {
      const key = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>('[data-row]')
        ?.dataset.row;
      const at = key && listEl?.contains(document.activeElement) ? stand.at.get(key) : undefined;
      if (at !== undefined && (at < first || at >= end)) listEl?.focus({ preventScroll: true });
    });
  });

  /** Where the row that has the focus stood among the rows. */
  let focusedAt = 0;
  // A row that goes while it has the focus, as a document that is deleted, or is put elsewhere among the others,
  // as one that is renamed, loses it. The list keeps it: the row itself, or the one that came in its place, so
  // that the keys go on from there, and Ctrl+Z is the list's. It depends on the rows alone.
  $effect.pre(() => {
    void rows;
    untrack(() => {
      if (!listEl?.contains(document.activeElement)) return;
      void tick().then(() => {
        if (document.activeElement && document.activeElement !== document.body) return;
        const now = rowsNow();
        const row = now.find((r) => r.key === selected) ?? now[Math.min(focusedAt, now.length - 1)];
        if (row) selectRow(row.key);
        else listEl?.focus({ preventScroll: true });
      });
    });
  });

  /**
   * The rows as they stand, top to bottom, those not drawn too: the
   * surfaces first, as their rows know them, and the rest as they are
   * worked out from the folders, the projects and the trees unfolded under
   * them.
   */
  function rowsNow(): ListRow[] {
    const first = surfacesRows?.keyRows() ?? [];
    return finding ? first : [...first, ...stand.rows];
  }
  const rowEl = (key: string) =>
    listEl?.querySelector<HTMLElement>(`[data-row="${CSS.escape(key)}"]`) ?? null;
  /** The place of a row among those of the list; of an element's row, its project's. */
  const placeOf = (key: string) =>
    stand.at.get(key) ?? stand.at.get(`p:${projectOfElement(key) ?? ''}`);
  /** Draws a row where it is not drawn. */
  function drawRow(key: string) {
    const at = placeOf(key);
    if (at !== undefined && (at < inView.first || at >= inView.end)) inView.bring(at, ROW);
  }
  /** Scrolls the list to a row, which is drawn where it was not: the least that shows it, or to the middle of the view. */
  function bringRow(key: string, centre = false) {
    const at = placeOf(key);
    if (at !== undefined) inView.bring(at, ROW, centre);
    // The row of an element stands under its project's, which is drawn now.
    if (key.startsWith('e:'))
      void tick().then(() => rowEl(key)?.scrollIntoView({ block: centre ? 'center' : 'nearest' }));
  }
  const projectOf = (key: string) =>
    key.startsWith('p:') ? projects.list.find((p) => p.id === key.slice(2)) : undefined;
  /** A favourite's row, under the heading of the favourites: the project it opens. */
  const favouriteOf = (key: string) =>
    key.startsWith('v:') ? projects.list.find((p) => p.id === key.slice(2)) : undefined;
  const favouritesKey = `h:${FAVOURITES}`;
  const folderOfRow = (key: string) =>
    key.startsWith('f:') ? projects.folder(key.slice(2)) : undefined;
  /** An element's row: the tree it is shown in, and its id. */
  function elementOf(key: string): { src: Shown; id: string } | null {
    if (!key.startsWith('e:')) return null;
    const rest = key.slice(2);
    const cut = rest.indexOf('/');
    const owner = rest.slice(0, cut);
    const id = rest.slice(cut + 1);
    const live = liveShown.get(owner);
    if (live) return { src: live, id };
    const p = projects.list.find((x) => x.id === owner);
    const reading = closedTrees.get(owner);
    if (!p || reading?.state !== 'read') return null;
    return { src: closedShown(p, reading.tree.tree, reading.tree.names), id };
  }
  /** The folder before a row among those beside it, as the keys put a thing into it. */
  function folderBeforeRow(key: string): string | null {
    const all = rowsNow();
    const i = all.findIndex((r) => r.key === key);
    const parent = all[i]?.parent ?? null;
    for (let j = i - 1; j >= 0; j--) {
      if (all[j].parent !== parent) continue;
      if (all[j].kind === 'folder') return all[j].key.slice(2);
    }
    return null;
  }
  const thingOf = (key: string) => ({
    projects: key.startsWith('p:') ? [key.slice(2)] : [],
    folders: key.startsWith('f:') ? [key.slice(2)] : [],
  });
  /** The folder a project or a folder lies in, by id; none at the top. */
  function holderOf(key: string): string | null {
    const p = projectOf(key);
    if (p) return folderOf(projects.folders, p);
    const f = folderOfRow(key);
    return f?.parent && projects.folder(f.parent) ? f.parent : null;
  }

  /** A row is the one selected, and takes the focus once it is drawn. */
  function selectRow(key: string) {
    selected = key;
    drawRow(key);
    void tick().then(() => rowEl(key)?.focus());
  }

  const surface: ListSurface = {
    get rows() {
      return rowsNow();
    },
    get selected() {
      return selected;
    },
    select(key) {
      selectRow(key);
    },
    toggle(key) {
      if (key === favouritesKey) return toggle(FAVOURITES);
      const ofSurfaces = surfacesOf(key);
      if (ofSurfaces) return ofSurfaces.toggle(key);
      const f = folderOfRow(key);
      const p = projectOf(key);
      const e = elementOf(key);
      if (f) toggle(f.id);
      else if (p) toggleProject(p.id);
      else if (e) toggleFold(e.src, e.id);
    },
    foldAll() {
      const anyOpen =
        projects.folders.some((f) => !listUi.collapsed.has(f.id)) ||
        (projects.favourites.length > 0 && !listUi.collapsed.has(FAVOURITES)) ||
        unfoldedByHand.size > 0;
      if (anyOpen) {
        listUi.setAll(false);
        unfoldedByHand.clear();
        foldedByHand.clear();
      } else listUi.setAll(true);
    },
    make(kind) {
      const key = selected;
      // A new thing, where a row of the surfaces is selected, is a surface.
      const ofSurfaces = key ? surfacesOf(key) : null;
      if (ofSurfaces && kind === 'project') return ofSurfaces.newSurface();
      const into = key ? (folderOfRow(key)?.id ?? holderOf(key)) : null;
      if (kind === 'project') actions.newProject(into);
      else actions.newFolder(into);
    },
    shift(key, by) {
      const e = elementOf(key);
      if (e?.src.live) shiftElement(e.src.live, e.src.tree, e.id, by);
    },
    deeper(key) {
      // A surface lies in no folder.
      if (surfacesOf(key)) return;
      const e = elementOf(key);
      if (e) {
        if (e.src.live) indent(e.src.live, e.src.tree, e.id);
        return;
      }
      const into = folderBeforeRow(key);
      if (into) void moveThings(thingOf(key), into);
    },
    shallower(key) {
      if (surfacesOf(key)) return;
      const e = elementOf(key);
      if (e) {
        if (e.src.live) outdent(e.src.live, e.src.tree, e.id);
        return;
      }
      const holder = holderOf(key);
      if (holder) void moveThings(thingOf(key), projects.folder(holder)?.parent ?? null);
    },
    open(key) {
      const f = folderOfRow(key);
      const p = projectOf(key);
      const e = elementOf(key);
      const v = favouriteOf(key);
      // A folder is not entered: it is folded and unfolded; nor the heading of the favourites.
      const ofSurfaces = surfacesOf(key);
      if (key === favouritesKey) toggle(FAVOURITES);
      else if (ofSurfaces) ofSurfaces.open(key);
      else if (v) open(v);
      else if (f) toggle(f.id);
      else if (p) open(p);
      else if (e) e.src.enter(e.id);
    },
    up() {
      // Over the element in view in the side that has the focus; from the
      // top of its project, to the project's row.
      const live = current ? liveShown.get(current) : undefined;
      if (!current || !at || !live) return;
      if (at === PROJECT) surface.select(`p:${current}`);
      else live.enter(live.tree.parent.get(at) ?? PROJECT);
    },
    rename(key, startingWith) {
      const ofSurfaces = surfacesOf(key);
      if (ofSurfaces) return ofSurfaces.rename(key, startingWith);
      const f = folderOfRow(key);
      const p = projectOf(key);
      if (f) actions.renameFolder(f, startingWith);
      else if (p) actions.rename(p, startingWith);
    },
    remove(key) {
      const ofSurfaces = surfacesOf(key);
      if (ofSurfaces) return ofSurfaces.remove(key);
      const f = folderOfRow(key);
      const p = projectOf(key);
      if (f) void actions.removeFolder(f);
      else if (p) void actions.remove(p);
    },
    menu(key) {
      const el = rowEl(key);
      const ofSurfaces = surfacesOf(key);
      if (ofSurfaces) {
        if (el) ofSurfaces.menu(key, el);
        return;
      }
      const f = folderOfRow(key);
      const p = projectOf(key);
      const e = elementOf(key);
      const v = favouriteOf(key);
      const items = f
        ? folderItems(f)
        : key === favouritesKey
          ? favouritesItems()
          : p
            ? projectItems(p)
            : v
              ? projectItems(v, false)
              : e && (e.src.live ? partMenu(e.src, e.id) : elementItems(e.src, e.id));
      if (el && items) openMenu(el, items, { align: 'start' });
    },
    bringIntoView(key) {
      // The rows of the surfaces are always drawn; any other that is not is drawn first.
      if (surfacesOf(key)) rowEl(key)?.scrollIntoView({ block: 'nearest' });
      else bringRow(key);
    },
  };

  /** The keys that go through, fold and choose, where the list chooses: no making, moving, renaming or deleting. */
  const choosing = (event: KeyboardEvent) =>
    !event.ctrlKey &&
    !event.metaKey &&
    (event.altKey
      ? event.shiftKey && event.key === 'ArrowDown'
      : /^(Arrow(Up|Down|Left|Right)|Home|End|Enter)$/.test(event.key) || isTab(event));

  function onlistkey(event: KeyboardEvent) {
    // The field that finds a project keeps its keys, and what it found in the projects has its own.
    if (
      (event.target as HTMLElement).closest(
        'input, textarea, [contenteditable="true"], [data-found-list]',
      )
    )
      return;
    // The changes of folders and projects are undone here, not those of the
    // project beside.
    const letter =
      !choose && (event.ctrlKey || event.metaKey) && !event.altKey ? keyOf(event) : null;
    if (letter === 'z' || (letter === 'y' && !event.shiftKey)) {
      event.preventDefault();
      event.stopPropagation();
      const again = letter === 'y' || event.shiftKey;
      if (undoneOfElement(again)) return;
      void (again ? homeUndo.redo() : homeUndo.undo());
      return;
    }
    // The buttons over the rows are pressed and left as any button.
    if ((event.target as HTMLElement).closest('.tools')) return;
    // Where the list chooses, it is gone through, folded and chosen from, and nothing is changed.
    if (choose && !choosing(event)) return;
    if (!selected) {
      const focused = (event.target as HTMLElement).closest<HTMLElement>('[data-row]');
      if (focused) selected = focused.dataset.row!;
    }
    if (pressed(event, surface)) {
      event.preventDefault();
      event.stopPropagation();
    }
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div
  class="list"
  role="tree"
  tabindex="-1"
  aria-label={t('home-pane')}
  onkeydown={onlistkey}
  onfocusin={(e) => {
    // The row that takes the focus, by a click or Tab, is the one the keys act on.
    const focusedRow = (e.target as HTMLElement).closest<HTMLElement>('[data-row]');
    if (!focusedRow) return;
    selected = focusedRow.dataset.row!;
    focusedAt = rowsNow().findIndex((r) => r.key === selected);
  }}
  bind:this={listEl}
  use:dropTarget={{ accepts: accepts(null), ondrop: (e) => drop(e, null) }}
>
  <div class="tools" bind:this={tools}>
    <ListField
      {search}
      bind:filter
      ondown={() =>
        listEl?.querySelector<HTMLElement>(finding ? '[data-hit]' : '[data-row]')?.focus()}
    />
    {#if !choose}
      <IconButton label={t('home-sort')} size="sm" data-projects-sort onclick={sortMenu}>
        <ArrowDownUp size={15} />
      </IconButton>
      <IconButton label={t('home-new-folder')} size="sm" onclick={() => actions.newFolder(null)}>
        <FolderPlus size={15} />
      </IconButton>
    {/if}
  </div>

  {#if surfaces && (!choose || onsurface) && !finding}
    <!-- The surfaces, first in the list: their row, and under it the surfaces by name. -->
    <SurfacesRows
      bind:this={surfacesRows}
      {selected}
      {tabOf}
      {left}
      {step}
      onselect={selectRow}
      choose={choose ? onsurface : undefined}
      takes={(payload) => !choose && !!broughtBy(payload)}
      ondrop={(event, surface) => void takeOntoRow(surface, event.payload)}
    />
  {/if}

  {#if finding}
    <FoundList onup={() => listEl?.querySelector<HTMLInputElement>('.tools input')?.focus()} />
  {:else}
    <!-- Only the rows in view are drawn: the rest is room kept above and below them. -->
    <div class="room" bind:this={head} style:height="{inView.above}px"></div>
    {#each drawn as row (rowKey(row))}
      {#if row.kind === 'favourites'}
        <!-- The heading of the favourites: folds as a folder does, and nothing is dropped on it or dragged from it. -->
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div
          class="row folder favourites"
          role="treeitem"
          tabindex={tabOf(favouritesKey)}
          aria-selected={selected === favouritesKey}
          aria-expanded={row.open}
          data-row={favouritesKey}
          data-row-kind="folder"
          data-row-holds=""
          data-row-open={row.open ? '' : undefined}
          data-depth={0}
          data-favourites=""
          style:padding-left="{left}px"
          onclick={() => {
            selected = favouritesKey;
            toggle(FAVOURITES);
          }}
          oncontextmenu={choose ? undefined : (e) => openContextMenu(e, favouritesItems())}
        >
          <span class="twisty" class:open={row.open}>
            <ChevronRight size={13} />
          </span>
          <Star size={15} strokeWidth={1.6} />
          <span class="name truncate">{t('home-favourites')}</span>
        </div>
      {:else if row.kind === 'project' && row.favourite}
        {@const p = row.project}
        {@const vk = `v:${p.id}`}
        <!-- A favourite: opens the project and has its menu; its tree stands under its row in the tree. -->
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div
          class="row project"
          class:unavailable={!!choose && unavailable.includes(p.id)}
          aria-disabled={choose && unavailable.includes(p.id) ? true : undefined}
          role="treeitem"
          tabindex={tabOf(vk)}
          aria-selected={selected === vk}
          data-row={vk}
          data-row-kind="project"
          data-row-parent={favouritesKey}
          data-depth={row.depth}
          data-favourite={p.id}
          title={p.name}
          style:padding-left="{left + row.depth * step}px"
          onclick={() => {
            selected = vk;
            open(p);
          }}
          oncontextmenu={choose ? undefined : (e) => openContextMenu(e, projectItems(p, false))}
          use:dropTarget={{ accepts: takesInto(p.id), ondrop: (e) => dropInto(e, p.id) }}
        >
          <span class="fold hidden"></span>
          <ProjectBadge
            name={p.name}
            sharing={p.sharing ? { owner: p.sharing.owner } : null}
            size={14}
          />
          <span class="name serif truncate">{p.name}</span>
          {#if choose && unavailable.includes(p.id)}
            <span class="when">{t('home-open-now')}</span>
          {/if}
          {#if !choose}
            <button
              type="button"
              class="row-menu"
              tabindex="-1"
              aria-label={t('home-more-for', { name: p.name })}
              onclick={(e) => {
                e.stopPropagation();
                openMenu(e.currentTarget, projectItems(p, false), { align: 'end' });
              }}
              onpointerdown={(e) => e.stopPropagation()}
            >
              <Ellipsis size={15} />
            </button>
          {/if}
        </div>
      {:else if row.kind === 'folder'}
        {@const f = row.folder}
        {@const fk = `f:${f.id}`}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div
          class="row folder"
          role="treeitem"
          tabindex={tabOf(fk)}
          aria-selected={selected === fk}
          aria-expanded={row.holds ? row.open : undefined}
          data-row={fk}
          data-row-kind="folder"
          data-row-parent={f.parent && projects.folder(f.parent) ? `f:${f.parent}` : undefined}
          data-row-holds={row.holds ? '' : undefined}
          data-row-open={row.open ? '' : undefined}
          data-row-changeable={f.id === INBOX ? undefined : ''}
          data-receives={f.id === receives ? '' : undefined}
          data-depth={row.depth}
          data-folder={f.id}
          style:padding-left="{left + row.depth * step}px"
          use:dropTarget={{ accepts: accepts(f.id), ondrop: (e) => drop(e, f.id) }}
          onclick={() => {
            selected = fk;
            toggle(f.id);
          }}
          oncontextmenu={choose ? undefined : (e) => openContextMenu(e, folderItems(f))}
          onpointerdown={choose || f.id === INBOX
            ? undefined
            : (e) => startDrag(e, () => ({ kind: 'folder', data: f.id, label: f.name }))}
        >
          <span class="twisty" class:open={row.open} class:hidden={!row.holds}>
            <ChevronRight size={13} />
          </span>
          {#if f.id === receives}
            <!-- The folder that receives: the tray in the colour of what is marked, and a word beside its name. -->
            <span class="receives" title={t('home-receives')}
              ><Inbox size={15} strokeWidth={2} /></span
            >
          {:else if f.id === INBOX}
            <Inbox size={15} strokeWidth={1.6} />
          {:else}
            <Folder size={15} strokeWidth={1.6} />
          {/if}
          <span class="name truncate">{f.name}</span>
          {#if f.id === receives}<span class="receiving">{t('home-receives')}</span>{/if}
          {#if !choose}
            <button
              type="button"
              class="row-menu"
              tabindex="-1"
              aria-label={t('home-more-for', { name: f.name })}
              onclick={(e) => {
                e.stopPropagation();
                openMenu(e.currentTarget, folderItems(f), { align: 'end' });
              }}
              onpointerdown={(e) => e.stopPropagation()}
            >
              <Ellipsis size={15} />
            </button>
          {/if}
        </div>
      {:else}
        {@const p = row.project}
        {@const pk = `p:${p.id}`}
        {@const pf = folderOf(projects.folders, p)}
        {@const isShown = shownIds.includes(p.id)}
        {@const live = liveShown.get(p.id)}
        {@const unfolded = projectUnfolded(p.id)}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div
          class="row project"
          class:current={(p.id === current && !choose && !onSurface) ||
            (revealed?.project === p.id && revealed.element === PROJECT)}
          class:shown={isShown && (p.id !== current || onSurface) && !choose}
          class:unavailable={!!choose && unavailable.includes(p.id)}
          aria-disabled={choose && unavailable.includes(p.id) ? true : undefined}
          role="treeitem"
          tabindex={tabOf(pk)}
          aria-selected={selected === pk}
          aria-expanded={unfolded}
          data-row={pk}
          data-row-kind="project"
          data-row-parent={pf ? `f:${pf}` : undefined}
          data-row-holds
          data-row-open={unfolded ? '' : undefined}
          data-row-changeable={!choose ? '' : undefined}
          aria-current={p.id === current ? 'page' : undefined}
          data-depth={row.depth}
          data-project={p.id}
          data-current={p.id === current ? '' : undefined}
          data-shown={isShown ? '' : undefined}
          title={p.name}
          style:padding-left="{left + row.depth * step}px"
          onclick={() => {
            selected = pk;
            open(p);
          }}
          oncontextmenu={choose ? undefined : (e) => openContextMenu(e, projectItems(p))}
          onpointerdown={choose
            ? undefined
            : (e) => startDrag(e, () => ({ kind: 'project', data: p.id, label: p.name }))}
          use:dropTarget={{ accepts: takesInto(p.id), ondrop: (e) => dropInto(e, p.id) }}
        >
          <button
            type="button"
            class="fold"
            class:open={unfolded}
            tabindex="-1"
            aria-label={unfolded ? t('home-fold') : t('home-unfold')}
            aria-expanded={unfolded}
            onclick={(e) => {
              e.stopPropagation();
              toggleProject(p.id);
            }}
            onpointerdown={(e) => e.stopPropagation()}
          >
            <ChevronRight size={12} />
          </button>
          <ProjectBadge
            name={p.name}
            sharing={p.sharing ? { owner: p.sharing.owner } : null}
            size={14}
          />
          <span class="name serif truncate">{p.name}</span>
          {#if choose && unavailable.includes(p.id)}
            <span class="when">{t('home-open-now')}</span>
          {/if}
          {#if !choose}
            <button
              type="button"
              class="row-menu"
              tabindex="-1"
              aria-label={t('home-more-for', { name: p.name })}
              onclick={(e) => {
                e.stopPropagation();
                openMenu(e.currentTarget, projectItems(p), { align: 'end' });
              }}
              onpointerdown={(e) => e.stopPropagation()}
            >
              <Ellipsis size={15} />
            </button>
          {/if}
        </div>
        {#if unfolded && live}
          {@const top = live.tree.children.get(PROJECT) ?? []}
          {@const indent = left + row.depth * step + 22}
          <div class="tree" data-project-tree={p.id}>
            {#if top.length}
              {@render branch(live, top, 0, indent)}
            {:else}
              <p class="say" style:padding-left="{indent + 18}px">{t('home-tree-empty')}</p>
            {/if}
          </div>
        {:else if unfolded}
          {@const reading = closedTrees.get(p.id)}
          {@const indent = left + row.depth * step + 22}
          <div class="tree closed" data-closed-tree={p.id}>
            {#if reading?.state === 'read'}
              {@const top = reading.tree.tree.children.get(PROJECT) ?? []}
              {#if top.length}
                {@render branch(
                  closedShown(p, reading.tree.tree, reading.tree.names),
                  top,
                  0,
                  indent,
                )}
              {:else}
                <p class="say" style:padding-left="{indent + 18}px">{t('home-tree-empty')}</p>
              {/if}
            {:else if reading?.state === 'failed'}
              <p class="say" style:padding-left="{indent + 18}px">{t('home-tree-unreadable')}</p>
            {:else}
              <p class="say" style:padding-left="{indent + 18}px"><Spinner size={12} /></p>
            {/if}
          </div>
        {/if}
      {/if}
    {/each}
    <div class="room" style:height="{inView.below}px"></div>

    {#if !rows.length}
      <p class="none">{named.trim() ? t('home-search-none') : t('home-list-none')}</p>
    {/if}
  {/if}
</div>

<!-- The sign of an element that is typeset: the open book of the Typesetting button. -->
{#snippet typesetSign()}
  <span class="document" role="img" aria-label={t('project-the-document')} data-document-sign
    ><BookOpenText size={13} /></span
  >
{/snippet}

<!-- The elements of the open project, each a line, those under an unfolded one drawn in a step further. -->
{#snippet branch(src: Shown, ids: string[], depth: number, indent: number)}
  {#each ids as id (id)}
    {@const name = src.name(id)}
    {@const holds = (src.tree.children.get(id)?.length ?? 0) > 0}
    {@const open = holds && isUnfolded(src, id)}
    {@const says = saysOf(src, id)}
    {@const boxedOn = boxed.get(src.project)?.(id)}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <div
      class="row element"
      class:current={id === src.at}
      role="treeitem"
      tabindex={tabOf(elementRow(src, id))}
      aria-selected={selected === elementRow(src, id)}
      aria-expanded={holds ? open : undefined}
      data-row={elementRow(src, id)}
      data-row-kind="element"
      data-row-parent={(src.tree.parent.get(id) ?? PROJECT) === PROJECT
        ? `p:${src.project}`
        : elementRow(src, src.tree.parent.get(id)!)}
      data-row-holds={holds ? '' : undefined}
      data-row-open={open ? '' : undefined}
      data-row-own={src.live ? '' : undefined}
      aria-current={id === src.at ? 'location' : undefined}
      data-element={id}
      data-current={id === src.at ? '' : undefined}
      title={name || undefined}
      style:padding-left="{indent + depth * step}px"
      onclick={() => {
        selected = elementRow(src, id);
        src.enter(id);
      }}
      oncontextmenu={choose || (src.live && !says)
        ? undefined
        : (e) => openContextMenu(e, partMenu(src, id) ?? elementItems(src, id))}
      onpointerdown={choose
        ? undefined
        : (e) =>
            startDrag(e, () => ({
              kind: ELEMENTS_OF,
              data: { project: src.project, ids: [id] },
              label: name || t('project-untitled'),
            }))}
      use:dropTarget={{
        accepts: takesInto(src.project),
        ondrop: (e) => dropInto(e, src.project, id),
      }}
    >
      <button
        type="button"
        class="fold"
        class:open
        class:hidden={!holds}
        tabindex="-1"
        aria-label={open ? t('home-fold') : t('home-unfold')}
        aria-expanded={holds ? open : undefined}
        onclick={(e) => {
          e.stopPropagation();
          toggleFold(src, id);
        }}
        onpointerdown={(e) => e.stopPropagation()}
      >
        <ChevronRight size={12} />
      </button>
      <span class="name serif truncate">{name || t('project-untitled')}</span>
      {#if src.live && isTypeset(src.live, id)}{@render typesetSign()}{/if}
      {#if says && src.live}<PartWord
          project={src.live}
          {id}
          is={says.is}
          at="row"
          menu={() => partMenu(src, id) ?? []}
        />{/if}
      {#if boxedOn}<span class="boxed-on" data-boxed-on={boxedOn}>{boxedOn}</span>{/if}
    </div>
    {#if open}
      {@render branch(src, src.tree.children.get(id) ?? [], depth + 1, indent)}
    {/if}
  {/each}
{/snippet}

<style>
  /* A narrow column: rows as the outline has them. */
  .list {
    display: flex;
    flex-direction: column;
    gap: 0;
    padding-bottom: 12px;
  }
  .list:global([data-drop-over]) {
    box-shadow: inset 0 0 0 1.5px var(--accent);
  }
  /* The list has the focus only while the row that had it is not drawn. */
  .list:focus {
    outline: none;
  }
  .room {
    flex: none;
  }
  .tools {
    display: flex;
    align-items: center;
    gap: 4px;
    /* It stays in view as the list is scrolled, over the room above it too, which what the list stands in says. */
    position: sticky;
    top: calc(-1 * var(--list-over, 4px));
    z-index: 1;
    margin-top: calc(-1 * var(--list-over, 4px));
    padding: var(--list-over, 4px) 0 6px;
    background: var(--list-ground, var(--paper-raised));
  }
  /* What the keys come to is not brought to a halt under the search. */
  .list :global(:is([data-row], [data-hit])) {
    scroll-margin-top: 42px;
  }
  .tools :global(.field) {
    flex: 1;
    width: auto;
    min-width: 0;
  }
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
  .row .document {
    flex: none;
    display: inline-flex;
    color: var(--ink-3);
  }
  .row:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .row:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -2px;
  }
  .row.folder:global([data-drop-over]),
  .row.element:global([data-drop-over]),
  .row.project:global([data-drop-over]) {
    background: var(--accent-soft);
    box-shadow: inset 0 0 0 1.5px var(--accent);
  }
  .row .name {
    font-size: var(--text-sm);
  }
  .row.folder .name {
    font-weight: 500;
  }
  .row.project .name {
    color: var(--ink);
    font-size: var(--text-md);
  }
  /* The project that is open, where the list chooses one to show beside it. */
  .row.project.unavailable {
    cursor: default;
  }
  .row.project.unavailable:hover {
    background: none;
  }
  .row.project.unavailable .name {
    color: var(--ink-4);
  }
  .name {
    flex: 1;
    min-width: 0;
  }
  /* The page on which an element has its box. */
  .boxed-on {
    flex: none;
    color: var(--ink-3);
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
  }
  /* The folder that receives what comes from outside: its tray on the colour of what is marked, and a word beside its name. */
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
  .twisty {
    display: inline-flex;
    width: 16px;
    height: 16px;
    margin-right: -3px;
    align-items: center;
    justify-content: center;
    color: var(--ink-4);
    transition: transform var(--fast) var(--ease);
  }
  .twisty.open {
    transform: rotate(90deg);
  }
  .twisty.hidden {
    visibility: hidden;
  }
  .when {
    flex: none;
    font-size: var(--text-xs);
    color: var(--ink-4);
    font-variant-numeric: tabular-nums;
  }
  .row-menu {
    display: inline-flex;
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
  .none {
    padding: 14px 6px;
    color: var(--ink-4);
    font-size: var(--text-sm);
    text-align: center;
  }
  /* The project of the side that has the focus, as the outline marks the element in view. */
  .row.project.current {
    background: var(--accent-soft);
  }
  .row.project.current .name {
    color: var(--accent-strong);
    font-weight: 550;
  }
  /* The project of the other side: marked, quietly. */
  .row.project.shown {
    box-shadow: inset 2px 0 0 var(--accent);
  }
  .row.project.shown .name {
    font-weight: 550;
  }

  /* The tree of the open project: lighter than the projects, and no bigger. */
  .tree {
    display: flex;
    flex-direction: column;
  }
  /* What is said under a project that is not open, while it is read or when it cannot be. */
  .say {
    display: flex;
    align-items: center;
    min-height: 24px;
    margin: 0;
    color: var(--ink-4);
    font-size: var(--text-sm);
    font-style: italic;
  }
  .row.element {
    gap: 2px;
    min-height: 24px;
    color: var(--ink-3);
  }
  .row.element .name {
    font-size: var(--text-sm);
  }
  .row.element:hover .name {
    color: var(--ink);
  }
  .row.element.current {
    background: var(--accent-soft);
  }
  .row.element.current .name {
    color: var(--accent-strong);
    font-weight: 550;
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
