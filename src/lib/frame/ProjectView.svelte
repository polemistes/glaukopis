<script lang="ts">
  /**
   * The window while projects are shown: the top row with the
   * places of the window, the path of each side and Split view;
   * the sides, each a project of its own (`SideView`), its tabs, a surface, or a
   * list, the references or the files (`ListSide`); the
   * document pane, of the active side's
   * document. What is of the window (the
   * keys, the dialogs, the title, the pictures, the editor's dialogs) reads
   * the active side, the one that has the focus. The window's arrangement is
   * laid out as it was kept, and kept as it changes.
   */
  import { viewing, type ShownSide } from '$lib/sides/viewing.svelte';
  import type { Project } from '$lib/project/model/project.svelte';
  import { testHook } from '$lib/shell/testing';
  import WordsBar from '$lib/words/WordsBar.svelte';
  import { onDestroy, onMount, untrack } from 'svelte';
  import Columns2 from '@lucide/svelte/icons/columns-2';
  import X from '@lucide/svelte/icons/x';
  import Presence from '$lib/sharing/Presence.svelte';
  import SharePanel from '$lib/sharing/SharePanel.svelte';
  import type { ProjectSharing } from '$lib/sharing/sharing.svelte';
  import { goThrough, takeWaiting } from '$lib/sides/found.svelte';
  import FoundPanel from '$lib/found/FoundPanel.svelte';
  import { countFound } from '$lib/found/gather';
  import { PictureSync, pictureSet } from '$lib/project/shared-pictures';
  import { plainPictures } from '$lib/pictures/plain';
  import type { Entry } from '$lib/found/going.svelte';
  import { revealFound } from '$lib/found/reveal';
  import { pictures } from '$lib/files/pictures.svelte';
  import { confirm } from '$lib/ui/confirm.svelte';
  import { notify, notifyError } from '$lib/ui/toast.svelte';
  import CommentsPanel from '$lib/comments/CommentsPanel.svelte';
  import ChatHost from '$lib/chat/ChatHost.svelte';
  import ChatPanel from '$lib/chat/ChatPanel.svelte';
  import { CHAT_FIELD, chatUi, hasChat, tabShown, unreadCount } from '$lib/chat/chat.svelte';
  import { selectedPassage } from '$lib/comments/marks';
  import { commentsUi } from '$lib/comments/ui.svelte';
  import EditorHost from '$lib/editor/EditorHost.svelte';
  import { kindsCss, kindsShownCss, showSheet, TEXTS_ELSEWHERE } from '$lib/editor/base/kinds';
  import { signOf } from '$lib/project/model/families';
  import { ownKindsUi } from '$lib/editor/own-kinds.svelte';
  import { editorUi, hooksOf } from '$lib/editor/base/ui.svelte';
  import { library } from '$lib/references/library.svelte';
  import { projects } from '$lib/projects/projects.svelte';
  import { surfaces } from '$lib/projects/surfaces.svelte';
  import SurfaceShown from '$lib/surfaces/SurfaceShown.svelte';
  import { jumpFor } from '$lib/search/everything.svelte';
  import { takeCitations } from '$lib/references/doing/citing.svelte';
  import { formatRoute, router } from '$lib/state/router.svelte';
  import { madeAfterTheFirst } from '$lib/state/window-place';
  import { listPane, toggleProjectsPane } from '$lib/sides/list.svelte';
  import RowEnd from './RowEnd.svelte';
  import RowStart from '$lib/home/RowStart.svelte';
  import { getCurrentWindow } from '@tauri-apps/api/window';
  import { behindDialog, keysFor, shortcuts } from '$lib/shell/keys.svelte';
  import { settings } from '$lib/state/settings.svelte';
  import { documents, isTypeset, typesetAt } from '$lib/document/documents.svelte';
  import { typesetFrom } from '$lib/document/held-types.svelte';
  import Divider from '$lib/ui/Divider.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { t } from '$lib/i18n';
  import { comparing } from '$lib/project/copies.svelte';
  import { clamp, sameBeside, sideWidth, type Beside } from '$lib/sides/layout';
  import { DocumentPane } from './document-pane.svelte';
  import ProjectDialogs from './ProjectDialogs.svelte';
  import BesideDialog from './BesideDialog.svelte';
  import { pickElement } from '$lib/project/picker.svelte';
  import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import FolderTree from '@lucide/svelte/icons/folder-tree';
  import Path from './Path.svelte';
  import type { ProjectInfo } from '$lib/api/projects';
  import ArrowLeftRight from '@lucide/svelte/icons/arrow-left-right';
  import ListTree from '@lucide/svelte/icons/list-tree';
  import { kindsOfAllTypes } from '$lib/document/kinds-of-types';
  import { kindsAt, kindsLacked } from '$lib/project/model/document-kinds';
  import { PROJECT } from '$lib/project/model/types';
  import { closesHere } from '$lib/projects/elsewhere';
  import PicturePanel from '$lib/project/PicturePanel.svelte';
  import ReferencePanel from '$lib/project/ReferencePanel.svelte';
  import SideBySideButton from './SideBySideButton.svelte';
  import SideTabs from './SideTabs.svelte';
  import SideView from './SideView.svelte';
  import TabsSide from '$lib/viewer/TabsSide.svelte';
  import FilePath from './FilePath.svelte';
  import ListPath from './ListPath.svelte';
  import SurfacePath from './SurfacePath.svelte';
  import ListSide from './ListSide.svelte';
  import FileStack from '@lucide/svelte/icons/file-stack';
  import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
  import LibraryBig from '@lucide/svelte/icons/library-big';
  import PanelRight from '@lucide/svelte/icons/panel-right';
  import type { Target } from '$lib/api/documents';
  import { bookletUi } from '$lib/print/booklet.svelte';
  import { exportDocument, printDocument } from '$lib/print/document';
  import { exportUi, kindFor } from '$lib/print/export.svelte';
  import { aboutDocumentUi, aboutTitle } from '$lib/sides/about-document.svelte';
  import { historyOf } from '$lib/history/history.svelte';
  import { me } from '$lib/history/me.svelte';
  import HistoryPanel from '$lib/history/HistoryPanel.svelte';
  import { provideReviewing } from '$lib/review/context';
  import ReviewPanel from '$lib/review/ReviewPanel.svelte';
  import { openProjects, type OpenProject } from '$lib/opened/open-projects.svelte';
  import { panes } from '$lib/sides/panes.svelte';
  import { sideApis } from '$lib/opened/side-api.svelte';
  import {
    isList,
    isListPlace,
    isMap,
    isSurface,
    isTabs,
    listPlace,
    sides,
  } from '$lib/sides/sides.svelte';
  import type { MapSide, SideSpec } from '$lib/api/arrangement';

  // ---- the arrangement, as it was kept and as it changes ----

  {
    const route = router.route;
    if (route.view !== 'home' && route.view !== 'settings') {
      const exists = (id: string) => !projects.loaded || projects.list.some((p) => p.id === id);
      sides.exists = exists;
      // Back from the start screen, what was in view is as it was.
      if (!sides.still(route)) {
        const kept = settings.value.arrangement;
        // A window that was made for a list or a surface has it alone, and not what the other was at.
        const alone =
          (isListPlace(route) || route.view === 'surface') &&
          !!madeAfterTheFirst()?.open &&
          !sides.sides.length;
        sides.arrange(alone ? null : kept, route, exists);
        panes.take(kept);
      }
    }
  }

  // The arrangement is kept with the settings as it changes: the sides, the
  // focus, the switch, the split, the panes. It depends on all of them; it
  // writes only what differs from what it wrote last.
  let keptJson = '';
  $effect(() => {
    if (!sides.sides.length) return;
    const keep = sides.toKeep(panes.parts());
    const json = JSON.stringify(keep);
    untrack(() => {
      if (json === keptJson) return;
      keptJson = json;
      settings.set('arrangement', keep);
    });
  });

  // With no side left, the window goes to the start screen, and the house no
  // longer goes back to what was in view. It depends on how many sides there are.
  $effect(() => {
    if (sides.sides.length) return;
    untrack(() => {
      settings.set('arrangement', sides.toKeep(panes.parts()));
      router.forgetShown();
      router.go({ view: 'home' });
    });
  });

  // A side with tabs of a project that is gone, deleted or in the trash, closes,
  // so that its sources are not kept for a project that is not there. It
  // depends on the list of projects and the sides. A side of a surface that is
  // gone as the window opens closes too.
  $effect(() => {
    if (!projects.loaded) return;
    const ids = new Set(projects.list.map((p) => p.id));
    const gone = sides.sides.filter((s) => isTabs(s) && s.project && !ids.has(s.project));
    if (gone.length) untrack(() => gone.forEach((s) => closeSideOf(s.key)));
  });
  // A document that is open and was deleted in another window, or on another computer, is left as where it is
  // deleted here: what was written in it is saved with it, in the trash. One whose Document properties are open
  // is left when they are closed, with what was written there. It depends on the list of projects, the sides,
  // what is open and those properties.
  $effect(() => {
    if (!projects.loaded) return;
    const ids = new Set(projects.list.map((p) => p.id));
    const asked = aboutDocumentUi.request?.project;
    const gone = new Set<string>();
    for (const spec of sides.maps) {
      if (ids.has(spec.project)) continue;
      const open = openOf(spec);
      if (open?.state === 'open' && open.project !== asked) gone.add(spec.project);
    }
    for (const id of gone)
      void projects.gone(id).then(
        (yes) => yes && closeAllOf(id),
        (error) => console.warn('Whether a document is there could not be asked', error),
      );
  });
  $effect(() => {
    const shown = sides.sides.filter(isSurface);
    if (!shown.length) return;
    if (!surfaces.loaded) return void surfaces.load();
    const gone = shown.filter((s) => !surfaces.of(s.surface));
    if (gone.length) untrack(() => gone.forEach((s) => closeSideOf(s.key)));
  });

  // The place follows the active side: its project, element and view, the
  // file of its tab and the page it was at when the tab was shown, or the
  // collection or the folder and what is selected in it. It depends on those
  // alone; scrolling a tab does not change it.
  $effect(() => {
    const side = sides.active;
    if (isTabs(side)) {
      const tab = sides.activeTab(side.key);
      if (!tab) return;
      const place = {
        view: 'file' as const,
        file: tab.file,
        page: untrack(() => tab.place.page),
      };
      untrack(() => {
        const now = router.route;
        if (now.view === 'file' && now.file === place.file) return;
        router.replace(place);
      });
      return;
    }
    if (isList(side) || isSurface(side)) {
      const place = isList(side)
        ? listPlace(side)
        : { view: 'surface' as const, surface: side.surface };
      untrack(() => router.replace(place));
      return;
    }
    if (!side?.at) return;
    const place = { view: 'project' as const, project: side.project, at: side.at, mode: side.mode };
    untrack(() => {
      const now = router.route;
      if (
        now.view === 'project' &&
        now.project === place.project &&
        now.at === place.at &&
        now.mode === place.mode
      )
        return;
      router.replace(place);
    });
  });

  // A place gone to from elsewhere (the list, a link, back and forward) is
  // shown where the rule of the sides has it: another project opens in the
  // side that shows one, the other side stays as it was. It depends on the
  // place alone.
  $effect(() => {
    const route = router.route;
    if (route.view === 'surface') {
      untrack(() => sides.openSurface(route.surface));
      return;
    }
    if (isListPlace(route)) {
      untrack(() => {
        const side = sides.active;
        if (isList(side) && formatRoute(listPlace(side)) === formatRoute(route)) return;
        sides.openList(route);
      });
      return;
    }
    if (route.view === 'file') {
      untrack(() => {
        const side = sides.active;
        if (isTabs(side) && sides.activeTab(side.key)?.file === route.file) {
          // Among the tabs of the project named, where one is: else it is shown there.
          if (!route.project || side.project === route.project) return;
        }
        const place = route.page ? { page: route.page, at: 0 } : undefined;
        if (route.project && projects.list.some((p) => p.id === route.project))
          sides.showFileOf(route.project, route.file, place);
        else sides.showFile(route.file, place);
      });
      return;
    }
    if (route.view !== 'project') return;
    untrack(() => {
      const side = sides.active;
      if (!isMap(side) || side.project !== route.project) {
        sides.open(route.project, route.at ?? null, route.mode);
        return;
      }
      if (route.at && route.at !== side.at) sideApis.get(side.key)?.show(route.at);
      if (route.mode && route.mode !== side.mode) sides.setMode(side.key, route.mode);
    });
  });

  // ---- the active side ----

  /**
   * The side whose document the panes, the dialogs and the keys of a project
   * are about: the active side where it shows a project, else the other
   * where that does.
   */
  const active = $derived(sides.map);
  /** Whether the side that has the focus shows a project: the keys of the tree, the views and writing act only then. */
  const mapFocused = $derived(isMap(sides.active));
  const activeApi = $derived(active ? sideApis.get(active.key) : undefined);
  const activeOpen = $derived<OpenProject | undefined>(
    activeApi?.open ?? openProjects.get(active?.project),
  );
  /** The project of the active side, once it is open: what the keys, the undo and the dialogs act on. */
  const project = $derived(activeOpen?.project ?? null);
  const at = $derived(active?.at ?? PROJECT);
  /** The document of the active side: the nearest typeset element at or over the one in view. What the keys of the document open. */
  const activeDocument = $derived(project ? typesetAt(project, at) : at);

  const openOf = (spec: SideSpec) => (isMap(spec) ? openProjects.get(spec.project) : undefined);

  // ---- a project comes back as it was shown ----

  // Each project shown keeps what stands beside it: its tabs, itself at
  // another element or the other way, or the references or the files at their
  // place; else nothing, as beside another project. Of a project in both sides, as the active one
  // sees it, which is where the project was left. It depends on the sides,
  // their elements and the focus.
  $effect(() => {
    const all = sides.sides;
    const active = sides.active;
    const first = isMap(active) ? [active, ...all.filter((s) => s.key !== active.key)] : all;
    const done = new Set<string>();
    for (const spec of first) {
      // A project that has just come is not alone yet: what it brings is still to come.
      if (!isMap(spec) || spec.arriving || done.has(spec.project)) continue;
      done.add(spec.project);
      const open = openOf(spec);
      if (open?.state !== 'open') continue;
      const other = all[1 - sides.indexOf(spec.key)];
      // Beside a project that has just come, what stands here may be about to go with it: wait.
      if (isMap(other) && other.arriving) continue;
      const beside: Beside | null =
        isTabs(other) && other.project === spec.project
          ? { kind: 'tabs' }
          : isMap(other) && other.project === spec.project && other.at
            ? { kind: 'map', at: other.at, mode: other.mode }
            : other?.kind === 'references'
              ? { kind: 'references', collection: other.shown.collection }
              : other?.kind === 'files'
                ? { kind: 'files', folder: other.shown.folder, type: other.shown.type }
                : null;
      untrack(() => {
        if (sameBeside(open.beside, beside)) return;
        open.beside = beside;
        openProjects.changed(open);
      });
    }
  });

  // A project that has just come into a side, from the list, a link or the
  // start screen, brings what stood beside it when it was left (see
  // `sides.arrived`). Once for each coming.
  $effect(() => {
    for (const spec of sides.maps) {
      if (!spec.arriving) continue;
      const open = openOf(spec);
      if (open?.state !== 'open' || !open.project?.node(PROJECT)) continue;
      const { beside, project } = open;
      untrack(() =>
        sides.arrived(
          spec.key,
          beside?.kind === 'map' && !project.node(beside.at) ? { ...beside, at: PROJECT } : beside,
        ),
      );
    }
  });

  // What was asked of a project before it was open is answered once it is:
  // what was found through everything in what is written about a work is
  // shown with the references; the library asked where a work is cited; the
  // citations of a document it was made of are gone through.
  openProjects.onopened = (open) => {
    if (jumpFor(open.id)?.references) documentPane.show('references', true);
    const citations = takeCitations(open.id);
    if (citations) {
      documentPane.citationsOf = citations;
      documentPane.show('references', true);
    }
    const found = takeWaiting(open.id);
    if (found && open.project?.node(found)) goThrough(found);
  };

  // The lists at the left, outside the view, mark the collections and the
  // folders of the sides, and that of the projects shows the projects of the
  // sides and where one is in each. It depends on the sides, their projects and
  // which has the focus. Two sides of one project are one project to the
  // list, at the element of the one with the focus.
  $effect(() => {
    const shown: ShownSide[] = [];
    sides.sides.forEach((spec, i) => {
      if (!isMap(spec)) return;
      const has = i === sides.index;
      const at = spec.at ?? PROJECT;
      const there = shown.find((s) => s.id === spec.project);
      if (there) {
        if (has) Object.assign(there, { at, focused: true });
        return;
      }
      shown.push({
        id: spec.project,
        project: openOf(spec)?.project ?? null,
        at,
        focused: has,
      });
    });
    viewing.sides = shown;
    viewing.collections = sides.sides.flatMap((s, i) =>
      s.kind === 'references'
        ? [{ collection: s.shown.collection, focused: i === sides.index }]
        : [],
    );
    viewing.folders = sides.sides.flatMap((s, i) =>
      s.kind === 'files'
        ? [{ folder: s.shown.folder, type: s.shown.type, focused: i === sides.index }]
        : [],
    );
    viewing.surfaces = sides.sides.flatMap((s, i) =>
      isSurface(s) ? [{ id: s.surface, focused: i === sides.index }] : [],
    );
    viewing.enter = (id, element) => {
      const spec =
        (active?.project === id ? active : undefined) ?? sides.maps.find((s) => s.project === id);
      if (spec) sideApis.get(spec.key)?.show(element);
    };
    viewing.beside = (id, element) => sides.beside(id, element ?? null);
    viewing.close = closeShown;
    viewing.share = shareProject;
    closesHere(closeAllOf);
  });

  // The list names an open project as the project names itself, at once: also where it is renamed in its diagram,
  // and where that or a renaming in the list is undone. It depends on the names alone.
  $effect(() => {
    for (const { id, project } of viewing.sides) {
      const name = project?.name ?? '';
      untrack(() => projects.called(id, name));
    }
  });

  // What asks for the project in view is told it also while a list or a file has the focus.
  $effect(() => {
    router.inView = active ? { project: active.project, at: active.at } : null;
  });
  viewing.there = true;

  // ---- the document pane, of the active side's document ----

  /** What the document pane does: see `document-pane.svelte`. Whether it is open, and its tab, are `panes`'. */
  const documentPane = new DocumentPane({
    get key() {
      return active?.key;
    },
    get id() {
      return active?.project ?? '';
    },
    project: () => project,
    ownPane: () => (active?.at ? { at: active.at, mode: active.mode } : undefined),
    holding: (element) => activeApi?.holding(element) ?? PROJECT,
    show: (target) => activeApi?.show(target),
    toText: (target) => {
      if (active && active.at === target && active.mode !== 'text')
        sides.setMode(active.key, 'text');
    },
  });
  provideReviewing({
    get review() {
      return documentPane.review;
    },
  });
  // With no side that shows a project, the document pane has nothing to show,
  // and closes; the Document button of a map side opens it again. It depends
  // on whether a map is shown.
  $effect(() => {
    if (sides.map) return;
    untrack(() => {
      if (panes.document) panes.document = false;
    });
  });

  // A review is not begun as the window opens: the tab of changes kept is left closed.
  if (panes.tab === 'changes') {
    panes.tab = 'references';
    panes.document = false;
  }

  /** The element the document pane is about: that whose changes are reviewed, else the one in view. */
  const sideElement = $derived(
    documentPane.kind === 'history'
      ? undefined
      : project?.node((documentPane.kind === 'changes' && documentPane.review?.at) || at),
  );

  // ---- the document of the side printed and exported ----

  /**
   * Prints what the side that has the focus shows: a
   * side with tabs its file; else the document of the side. A list is not
   * printed.
   */
  async function printActive() {
    const shown = sides.active;
    if (isTabs(shown)) return tabsSideViews[shown.key]?.print();
    if (mapFocused && active && project)
      await printDocument(project, active.project, activeDocument, { side: active.key });
  }

  // The e2e scripts print the document of the active side to a file, where the dialog cannot be pressed.
  onMount(() => {
    testHook('__glaukopisPrint', {
      toFile: (path: string) =>
        active && project
          ? printDocument(project, active.project, activeDocument, {
              toFile: path,
              side: active.key,
            })
          : null,
    });
    // And export it, as Export… in More does once the system has been asked where.
    testHook('__glaukopisExport', {
      to: async (path: string, target: Target) =>
        active && project
          ? exportDocument(project, active.project, activeDocument, target, path)
          : null,
    });
    return () => {
      testHook('__glaukopisPrint', undefined);
      testHook('__glaukopisExport', undefined);
    };
  });

  // ---- the window, while projects are shown ----

  // Every sharing that has ended from the other side is answered once. It
  // depends on why each ended, which it takes at once.
  $effect(() => {
    for (const open of openProjects.all()) {
      const shared = open.sharing as ProjectSharing | null;
      const why = shared?.ended;
      if (!why || !shared) continue;
      untrack(() => {
        shared.ended = null;
        if (showShare?.id === open.id) showShare = null;
        const fetched = !!open.project?.node(PROJECT);
        if (!fetched) {
          // There is nothing here to keep: it is taken off the list, its sides close, and that
          // it is gone is said once it is, or that it could not be.
          const title = why === 'deleted' ? t('project-unshared') : t('project-left-out');
          sides.closeProject(open.id);
          projects.remove(open.id).then(
            () => notify(title, t('project-unshared-unfetched')),
            (error) => notifyError(t('project-unshared-not-removed'), error),
          );
          return;
        }
        void confirm({
          title: why === 'deleted' ? t('project-unshared-this') : t('project-left-out'),
          message: why === 'deleted' ? t('project-unshared-kept') : t('project-left-out-kept'),
          confirm: t('project-understood'),
          cancel: '',
        });
      });
    }
  });

  // Who works here, as the history knows them: again when they are named
  // anew. It depends on who that is and on the projects open; the projects
  // are told untracked.
  $effect(() => {
    const who = me();
    const all = openProjects.all().map((o) => o.project);
    untrack(() => {
      for (const p of all) p?.setMe(who);
    });
  });

  // For the tests of the running application, which ask the history as the
  // review does: of the active side's project. Only when the harness asks for it.
  $effect(() => {
    const p = project;
    const id = active?.project;
    if (!p || !id) return;
    testHook('__glaukopisHistory', {
      history: historyOf(p, id),
      get review() {
        return documentPane.review;
      },
    });
  });

  // The window is named after the project of the active side. It depends on its name.
  $effect(() => {
    const name = project?.name;
    const title = name ? `Glaukopis – ${name}` : 'Glaukopis';
    document.title = title;
    void getCurrentWindow()
      .setTitle(title)
      .catch(() => {});
  });

  // The kinds of paragraph and of words are seen at once: a style sheet in
  // the head of the document sets those of the document of each side, under
  // the side (`kindsCss`), since a project may hold several documents of several kinds, and what is
  // of a kind that the document has not stands there as ordinary text; and
  // each as the design of the document sets it on its
  // pages, italic, bold, in capitals or in a colour (`kindsShownCss`).
  // `:where` has the side weigh nothing. What is typeset by itself within the document has its own kinds there too, those that the
  // whole lacks. In what stands beside the sides, as a card on a surface, are the writer's own of every project open: those that
  // the types bring are there already (`showKindsOfTypes`).
  // It depends on the kinds of every project open, on the sides and their documents, and on the
  // theme, whose ground a colour is to be read on.
  $effect(() => {
    const ofOwn = openProjects.all().flatMap((o) => o.project?.passageKinds ?? []);
    void [settings.value.theme, settings.value.ownTheme];
    const root = getComputedStyle(document.documentElement);
    const ground = {
      paper: root.getPropertyValue('--paper').trim(),
      ink: root.getPropertyValue('--ink').trim(),
    };
    const shown = sides.maps.flatMap((side) => {
      const p = openProjects.get(side.project)?.project;
      if (!p) return [];
      const at = typesetAt(p, side.at ?? PROJECT);
      const told = documents.shownAt(p, at)?.kinds;
      const scope = `[data-side-key="${side.key}"][data-document="${at}"]`;
      const own = kindsAt(p, at);
      const within = p
        .documentElements()
        .filter((id) => id !== at && p.pathTo(id).includes(at))
        .flatMap((id) => kindsLacked(p, at, id));
      const all = [
        ...own,
        ...within.filter((kind, n) => within.findIndex(({ id }) => id === kind.id) === n),
      ];
      return [
        kindsCss(all, all, `:where(${scope}) .prose`),
        ...(told ? [kindsShownCss(told, own, scope, ground)] : []),
      ];
    });
    const every = [...ofOwn, ...kindsOfAllTypes()];
    const elsewhere = kindsCss(
      ofOwn.map((kind) => ({ ...kind, sign: signOf(kind.id, every) })),
      every,
      TEXTS_ELSEWHERE,
    );
    showSheet('kinds-of-documents', [elsewhere, ...shown].join('\n'));
  });

  // The images figures show are sent and fetched for the active side's
  // project. It depends on that project.
  $effect(() => {
    const p = project;
    const id = active?.project;
    if (!p || !id) return;
    untrack(() => {
      if (pictures.project === id) return;
      pictures.open(
        id,
        () => p.usedFiles(),
        // Where what pictures say of themselves stays here, each is given a copy without it first.
        async () => {
          if (!p.whenceHere) return false;
          await plainPictures(p);
          return true;
        },
      );
    });
  });

  // The pictures of a project that is shared, and the fonts it carries, are with the others as well:
  // when the connection is there, what either side lacks is sent and fetched,
  // and again when the set of pictures the project uses has changed.
  const usedPictureSet = $derived(project ? pictureSet(project) : '');
  const pictureSync = new PictureSync();
  $effect(() => {
    if (!project) return;
    const shared = activeOpen?.sharing as ProjectSharing | null | undefined;
    pictures.shared = !!shared?.sharing;
    // It depends on the set of pictures, a derived string that tells only
    // when it has become another, and on the connection; a keystroke, which
    // makes the pictures be read again, gives the same set and syncs nothing.
    const synced = !!(shared?.sharing && shared.connection?.synced);
    if (pictureSync.wanted(usedPictureSet, synced)) untrack(() => void pictures.sync());
  });

  // Where a work is cited, and what a file is used in, is known by what each project said when it was
  // last written whole. Beside a list the project is open and says it at once: as the list comes, and
  // as the project comes to cite or show something else; not at every word that is written.
  const uses = $derived.by(() => {
    if (!project || !sides.sides.some(isList)) return null;
    const cited = new Set<string>();
    for (const node of project.nodes.values()) for (const id of node.cited) cited.add(id);
    return `${usedPictureSet} ${[...cited].sort().join(' ')}`;
  });
  $effect(() => {
    if (uses !== null) untrack(() => void project?.snapshot());
  });

  onMount(() => {
    library.load();
  });

  onDestroy(() => {
    document.title = 'Glaukopis';
    void getCurrentWindow()
      .setTitle('Glaukopis')
      .catch(() => {});
    document.getElementById('passage-kinds')?.remove();
    aboutDocumentUi.close();
    ownKindsUi.editing = null;
    documentPane.review?.close();
    comparing.copy = null;
    openProjects.onopened = null;
    viewing.there = false;
    viewing.sides = [];
    viewing.collections = [];
    viewing.folders = [];
    viewing.surfaces = [];
    router.inView = null;
    viewing.enter = null;
    viewing.beside = null;
    viewing.close = null;
    viewing.share = null;
    closesHere(null);
    pictures.open(null);
  });

  /** When the user turns to something else, what is there is put in order on disk. */
  function onblur() {
    void openProjects.snapshotAll();
  }

  /**
   * Alt+Shift+Up goes up from anywhere in the active side, the text as
   * well, with the cursor in a name or a text; not from a field, or from the
   * box of an element in the diagram, which is written in over the map.
   */
  function onkeydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.key !== 'ArrowUp' || !event.altKey) return;
    if (event.ctrlKey || event.metaKey || !event.shiftKey) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest?.('input, textarea, select')) return;
    const writing = target?.closest?.('[contenteditable="true"], .prose');
    if (writing && !writing.closest('.text-view')) return;
    if (!mapFocused || behindDialog()) return;
    event.preventDefault();
    activeApi?.up();
  }

  // ---- the sides ----

  /** Closes a side, by its × or by Ctrl+W; with none left, the start screen comes. */
  function closeSideOf(key: string) {
    sides.close(key);
  }

  /** The sides that show a project close, as Close in the list's menu of a project asks. */
  function closeShown(id: string) {
    for (const spec of sides.maps.filter((s) => s.project === id)) closeSideOf(spec.key);
  }

  /** Every side of a project closes, its sides with tabs too: before it goes to the trash. */
  function closeAllOf(id: string) {
    for (const spec of sides.sides.filter((s) => s.project === id)) closeSideOf(spec.key);
  }

  /** One side again: the side without the focus closes. */
  function oneAtATime() {
    const other = sides.sides.find((_, i) => i !== sides.index);
    if (other) closeSideOf(other.key);
  }

  /** Another element of the active side's project, chosen in its tree, in the other side. */
  async function besideElement() {
    if (!project || !active) return;
    const id = await pickElement(project, {
      title: t('project-beside-element-title'),
      action: t('project-beside-show'),
      at: active.at ?? undefined,
    });
    if (id) sides.beside(active.project, id);
  }

  /** The top row, in which the button of Split view stands where the sides have it. */
  let topEl = $state<HTMLDivElement>();
  /** Whether the chooser of another project to show beside is open. */
  let choosingBeside = $state(false);

  /**
   * The menu of Split view: what the other side shows, switching the sides,
   * and one side again. It opens at the button pressed, or, by its key, at
   * the button wherever it stands: in the cell of one side, or on the join of two.
   */
  function sideBySideMenu(button?: HTMLElement) {
    const at = button ?? topEl?.querySelector<HTMLElement>('[data-side-by-side]');
    if (!at || !sides.active) return;
    const items: MenuItem[] = [
      {
        label: t('project-beside-this'),
        icon: Columns2,
        disabled: !mapFocused,
        action: () => sides.bothWays(),
      },
      {
        label: t('project-beside-element'),
        icon: ListTree,
        disabled: !mapFocused,
        action: () => void besideElement(),
      },
      {
        label: t('project-beside-project'),
        icon: FolderTree,
        action: () => (choosingBeside = true),
      },
      {
        label: t('project-beside-tabs'),
        icon: PanelRight,
        action: () => sides.showTabs(),
      },
      { kind: 'separator' },
      // As they were last left.
      {
        label: t('home-list-references'),
        icon: LibraryBig,
        action: () => sides.showList('references'),
      },
      { label: t('home-list-files'), icon: FileStack, action: () => sides.showList('files') },
      {
        kind: 'submenu',
        label: t('project-beside-surface'),
        icon: LayoutDashboard,
        disabled: !surfaces.list.length,
        items: surfaces.list.map((s) => ({
          label: s.name,
          action: () => sides.surfaceBeside(s.id),
        })),
      },
    ];
    if (sides.sides.length > 1)
      items.push(
        { kind: 'separator' },
        {
          label: t('project-switch-sides'),
          icon: ArrowLeftRight,
          action: () => sides.switchSides(),
        },
        { label: t('project-one-at-a-time'), icon: X, action: oneAtATime },
      );
    openMenu(at, items, { align: 'start' });
  }

  /** Shows a project in a side, at its top or at an element of it, as it is chosen in the lists of the side's path. */
  function projectIn(spec: SideSpec, id: string, at?: string) {
    if (isMap(spec) && spec.project === id) {
      sideApis.get(spec.key)?.show(at ?? PROJECT);
      return;
    }
    sides.openIn(spec.key, id, at ?? PROJECT);
  }

  /** The sides with tabs as they are drawn, by their keys: Ctrl+W closes the tab one shows. */
  const tabsSideViews: Record<string, TabsSide | undefined> = {};

  /** Shows a file of the library in a side, as its tree chooses it: as a tab, or the side made one with tabs. */
  function fileIn(spec: SideSpec, hash: string) {
    sides.showFileIn(spec.key, hash);
  }

  /** The project of a side, as the list has it, for its path: the folder it lies in. */
  function infoOf(spec: MapSide, of: Project): ProjectInfo {
    return (
      projects.list.find((x) => x.id === spec.project) ??
      openOf(spec)?.info ?? {
        id: spec.project,
        name: of.name,
        description: '',
        created: '',
        modified: '',
        maps: [],
        words: 0,
        references: 0,
      }
    );
  }

  /** How the project of a side is shared, and how it is connected, for the badge of its path. */
  function sharingOf(
    spec: SideSpec,
  ): { owner: boolean; status: 'connected' | 'offline' | 'refused' } | null {
    const shared = openOf(spec)?.sharing as ProjectSharing | null | undefined;
    const sharing = shared?.sharing;
    if (!sharing) return null;
    const connection = shared?.connection;
    const status = connection?.tooLarge
      ? 'refused'
      : connection?.status === 'connected'
        ? 'connected'
        : 'offline';
    return { owner: sharing.owner, status };
  }

  /** The sharing window, while it is open, for a project. */
  let showShare = $state<OpenProject | null>(null);
  /** The project whose sharing window is to open once it is open. */
  let sharingWanted = $state<string | null>(viewing.shareWanted);
  viewing.shareWanted = null;

  /**
   * Share… in the menu of a project in the list: the sharing window of a
   * project shown in a side; one that is not is opened in the active side
   * first, since the sharing needs the project open.
   */
  function shareProject(id: string) {
    if (!sides.maps.some((s) => s.project === id)) sides.open(id);
    sharingWanted = id;
  }

  // The sharing window opens once its project is open, with what it is
  // shared by. It depends on the project asked for and on its state.
  $effect(() => {
    const id = sharingWanted;
    if (!id) return;
    const open = openProjects.get(id);
    if (open?.state === 'failed') sharingWanted = null;
    if (open?.state !== 'open' || !open.sharing || !open.project) return;
    untrack(() => {
      showShare = open;
      sharingWanted = null;
    });
  });

  // Document properties… in the menu of a document in the list: the window opens once the document
  // is open, in the side that shows it, which then has the focus. It depends on the document asked
  // for and on its state.
  $effect(() => {
    const id = aboutDocumentUi.wanted;
    if (!id) return;
    const open = openProjects.get(id);
    if (open?.state === 'failed') aboutDocumentUi.wanted = null;
    if (open?.state !== 'open' || !open.project) return;
    const whole = open.project;
    untrack(() => {
      aboutDocumentUi.wanted = null;
      const side = sides.maps.find((s) => s.project === id);
      if (side && active?.project !== id) sides.focus(side.key);
      aboutDocumentUi.open({ project: whole, at: PROJECT });
    });
  });

  // ---- the top row: a cell over each side, as wide as it ----

  let panesEl = $state<HTMLDivElement>();
  /** The widths of the sides, and of the row of them, as drawn. */
  let paneWidths = $state.raw<number[]>([]);
  let panesWidth = $state(0);
  /** What stands between the cells: the width of the line between the sides. */
  const between = $derived(
    paneWidths.length > 1 ? Math.max(0, panesWidth - paneWidths[0] - paneWidths[1]) : 0,
  );
  /** The width of the start of the row, where it stands in the top row: while the list of projects is hidden. */
  let startWidth = $state(0);
  const startTaken = $derived(listPane.shown ? 0 : startWidth);
  /** The cell shown leftmost, which gives the start of the row its width, so that the line between the cells stays over that between the sides. */
  const leftmost = $derived(sides.sides.length > 1 && sides.mirrored ? 1 : 0);
  /** The sides from the left to the right. */
  const inOrder = $derived(sides.mirrored ? [...sides.sides].reverse() : sides.sides);

  // The sides are measured as they change width. It depends on the elements
  // of the sides and on how many there are.
  $effect(() => {
    const box = panesEl;
    const els = sides.sides
      .map(
        (s) =>
          sideApis.get(s.key)?.el ??
          panesEl?.querySelector<HTMLElement>(`[data-side-key="${s.key}"]`) ??
          undefined,
      )
      .filter((el): el is HTMLElement => !!el);
    if (!box) return;
    const measure = () => {
      paneWidths = els.map((el) => el.getBoundingClientRect().width);
      panesWidth = box.getBoundingClientRect().width;
    };
    // A frame later, so that the cells changing width is not a change within the observing.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    observer.observe(box);
    for (const el of els) observer.observe(el);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  });

  // ---- the room each part has ----

  let work = $state<HTMLDivElement>();
  /** The document pane, as drawn. */
  let referencesEl = $state<HTMLDivElement>();

  function moveSplit(dx: number) {
    const width = panesEl?.offsetWidth ?? 0;
    // Where the sides are switched, the first stands at the right: the line follows the pointer still.
    if (width) sides.split = clamp(sides.split + (sides.mirrored ? -dx : dx) / width, 0.2, 0.8);
  }

  /** The pane is measured when the dragging begins: until then it has what it is given. */
  function measure() {
    if (referencesEl && !panes.documentWidth) panes.documentWidth = referencesEl.offsetWidth;
  }

  function moveSide(dx: number) {
    panes.documentWidth = sideWidth(panes.documentWidth, dx, work?.offsetWidth ?? 1200);
  }

  // ---- what the panel and the keys ask of the active side ----

  let host = $state<ReturnType<typeof EditorHost>>();

  function keep(id: string) {
    host?.keep(id);
  }

  /**
   * Begins a comment: on the passage that is selected in the text, or on
   * the element the cursor is in; or on the element selected in the diagram.
   */
  function beginComment() {
    // A note takes none on its words.
    const view = editorUi.selection?.kind === 'note' ? null : editorUi.selection?.view;
    const element = view ? hooksOf.get(view)?.element : undefined;
    if (view && element && view.hasFocus()) {
      commentsUi.begin(element, selectedPassage(view));
      return;
    }
    const chosen = activeApi?.diagram()?.chosen() ?? [];
    if (chosen.length === 1) commentsUi.begin(chosen[0]);
  }

  // What is asked of the document pane from elsewhere (the comments, the
  // citations found, the images) is answered, and the review follows the
  // element in view: the effects are those of `document-pane.svelte`.
  documentPane.follow();

  /**
   * How many citations that were found the element in view has left, for
   * the tab of their panel. It depends on the shape of the branch and on the
   * record of each element in it (what `countFound` reads).
   */
  const foundCount = $derived(project ? countFound(project, at) : 0);

  /** Shows a citation that was found where a side shows the element in view as text: scrolled to, and selected. */
  function showFound(element: string, entry: Entry) {
    for (const spec of sides.maps) {
      if (spec.project !== active?.project || spec.at !== element || spec.mode !== 'text') continue;
      const surface = sideApis.get(spec.key)?.text()?.searchSurface();
      if (surface) void revealFound(surface, entry.target, entry.element);
    }
  }

  // The keys of a project, while one is shown: see `shell/keys`. They act in the active side.
  onMount(() => {
    const reviewing = () => !!documentPane.review;
    /** The keys of the tree, the views and writing: only while a side that shows a project has the focus. */
    const onMap = () => !!active && mapFocused;
    return shortcuts.bind({
      'diagram-or-text': {
        run: () => {
          // From the pages too, the text.
          const toText = active?.mode === 'diagram' || active?.mode === 'pages';
          void activeApi?.turn(toText ? 'text' : 'diagram');
        },
        when: onMap,
      },
      'pages-or-text': {
        run: () => {
          void activeApi?.turn(active?.mode === 'pages' ? 'text' : 'pages');
        },
        when: onMap,
      },
      print: {
        run: () => void printActive(),
        when: () => mapFocused || isTabs(sides.active),
      },
      'print-booklet': {
        run: () => {
          if (active && project)
            bookletUi.open({
              project,
              projectId: active.project,
              at: activeDocument,
              side: active.key,
            });
        },
        when: onMap,
      },
      export: {
        run: () => {
          if (active && project)
            exportUi.open({
              project,
              projectId: active.project,
              at: activeDocument,
              side: active.key,
              kind: kindFor(active.mode),
            });
        },
        when: onMap,
      },
      'document-settings': {
        run: () => {
          if (project) aboutDocumentUi.open({ project, at: activeDocument });
        },
        when: () => !!project,
        called: () => aboutTitle(activeDocument),
      },
      'what-document': {
        run: () => {
          if (project) aboutDocumentUi.open({ project, at: activeDocument, section: 'type' });
        },
        when: () => !!project,
      },
      // The element in view of the active side is typeset by itself, or no longer; the top always is.
      'mark-document': {
        run: () => {
          if (project) void typesetFrom(project, at, !isTypeset(project, at));
        },
        when: () => !!project && at !== PROJECT,
      },
      'projects-pane': toggleProjectsPane,
      'side-references': () => documentPane.show('references'),
      // Not Ctrl+Shift+I, which the window keeps for itself while the application is being developed.
      'side-pictures': () => documentPane.show('images'),
      'side-comments': () => documentPane.show('comments'),
      'side-chat': { run: () => documentPane.show('chat'), when: () => hasChat(activeOpen) },
      'side-found': () => documentPane.show('found'),
      comment: { run: beginComment, when: () => !!project && mapFocused },
      'side-history': () => documentPane.show('history'),
      'side-changes': () => documentPane.toggleReview(),
      'side-panel': () => panes.toggleDocument(),
      'side-by-side': () => sideBySideMenu(),
      // On a side with tabs, the tab shown closes first, and the side with its last.
      'close-side': {
        run: () => {
          const side = sides.active;
          if (!side) return;
          const shown = isTabs(side) ? tabsSideViews[side.key] : undefined;
          if (shown) shown.closeShown();
          else closeSideOf(side.key);
        },
        when: () => !!sides.active,
      },
      'switch-sides': { run: () => sides.switchSides(), when: () => sides.sides.length > 1 },
      'writing-marks': () => (panes.marks = !panes.marks),
      'text-outline': {
        run: () => activeApi?.toggleOutline(),
        when: onMap,
      },
      find: { run: () => activeApi?.find(false), when: onMap },
      replace: { run: () => activeApi?.find(true), when: onMap },
      // The keys act in the project of the active side.
      undo: { run: () => project?.undo(), when: () => !!project && mapFocused },
      redo: { run: () => project?.redo(), when: () => !!project && mapFocused },
      'redo-y': { run: () => project?.redo(), when: () => !!project && mapFocused },
      'review-next': { run: () => documentPane.review?.next(), when: reviewing },
      'review-previous': { run: () => documentPane.review?.previous(), when: reviewing },
      'review-accept': { run: () => void documentPane.review?.accept(), when: reviewing },
      'review-reject': { run: () => void documentPane.review?.reject(), when: reviewing },
    });
  });
</script>

<!-- Alt+Shift+Up is a key of the whole window, like those of `shell/keys`, which cannot hold an arrow. -->
<svelte:window {onblur} {onkeydown} />

<div class="project">
  <!-- the top row: the start of the row while the list of projects is hidden; over each side a cell with its path and its ×, as wide as the side, with Split view before the × of one side or on the join of two; the end of the row at the right end. -->
  <div class="top" data-top data-window-part bind:this={topEl}>
    {#if !listPane.shown}
      <div class="start" bind:offsetWidth={startWidth}><RowStart /></div>
    {/if}
    <div
      class="cells"
      style:gap="{between / 2}px"
      style:flex-basis="{Math.max(0, panesWidth - startTaken)}px"
    >
      <!-- As they stand, so that Tab goes from the left to the right also where the sides are switched. -->
      {#each inOrder as spec, n (spec.key)}
        {@const i = sides.sides.indexOf(spec)}
        {@const of = openOf(spec)?.project}
        {#if n === 1}
          <!-- On the join of the two cells, over the line between the sides. -->
          <div class="join">
            <SideBySideButton join onopen={sideBySideMenu} />
          </div>
        {/if}
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
          class="cell"
          class:active={sides.sides.length > 1 && i === sides.index}
          class:other={sides.sides.length > 1 && i !== sides.index}
          class:before-join={sides.sides.length > 1 && i === (sides.mirrored ? 1 : 0)}
          class:after-join={sides.sides.length > 1 && i === (sides.mirrored ? 0 : 1)}
          data-side={i}
          style:flex-basis="{Math.max(
            0,
            (paneWidths[i] ?? 0) - (i === leftmost ? startTaken : 0),
          )}px"
          style:flex-shrink={i === (sides.mirrored ? 0 : sides.sides.length - 1) ? 1 : 0}
          onpointerdowncapture={() => sides.focus(spec.key)}
          onfocusin={() => sides.focus(spec.key)}
        >
          {#if isSurface(spec)}
            <SurfacePath
              {spec}
              onproject={(id, element) => projectIn(spec, id, element)}
              onsurface={(id) => sides.surfaceIn(spec.key, id)}
              onlist={(place) => sides.listIn(spec.key, place)}
            />
          {:else if isList(spec)}
            <ListPath
              {spec}
              onsurface={(id) => sides.surfaceIn(spec.key, id)}
              onproject={(id, element) => projectIn(spec, id, element)}
              onlist={(place) => sides.listIn(spec.key, place)}
            />
          {:else if isTabs(spec)}
            <FilePath
              {spec}
              onsurface={(id) => sides.surfaceIn(spec.key, id)}
              onproject={(id, element) => projectIn(spec, id, element)}
              onlist={(place) => sides.listIn(spec.key, place)}
              onfile={(hash) => fileIn(spec, hash)}
            />
          {:else if of && of.node(PROJECT) && spec.at}
            <Path
              project={of}
              info={infoOf(spec, of)}
              at={spec.at}
              sharing={sharingOf(spec)}
              status={of.status === 'error' ? 'error' : 'saved'}
              fault={of.saveError ?? undefined}
              onselect={(id) => sideApis.get(spec.key)?.show(id)}
              onup={() => sideApis.get(spec.key)?.up()}
              onproject={(id, element) => projectIn(spec, id, element)}
              onsurface={(id) => sides.surfaceIn(spec.key, id)}
              onlist={(place) => sides.listIn(spec.key, place)}
              onfile={(hash) => fileIn(spec, hash)}
              side={spec.key}
              menuInView={(anchor) => {
                const api = sideApis.get(spec.key);
                return api?.text()?.menuInView(anchor) ?? api?.diagram()?.menuInView(anchor) ?? [];
              }}
            />
          {/if}
          <!-- At the right end of the cell: the path gives way, the × stays. With one side, closing it brings the start screen; Split view stands before it. -->
          <span class="close">
            {#if sides.sides.length === 1}
              <SideBySideButton join={false} onopen={sideBySideMenu} />
            {/if}
            <IconButton
              label={t('project-close-side')}
              shortcut={keysFor('close-side')}
              size="sm"
              data-close-side
              onclick={() => closeSideOf(spec.key)}
            >
              <X size={14} />
            </IconButton>
          </span>
        </div>
      {/each}
    </div>
    <div class="end"><RowEnd /></div>
  </div>
  <!-- /the top row -->
  {#if active && project}
    <WordsBar {project} />
  {/if}

  <div class="work" bind:this={work}>
    <div
      class="panes"
      class:two={sides.sides.length > 1}
      class:across={sides.across}
      class:mirrored={sides.mirrored}
      bind:this={panesEl}
    >
      {#each sides.sides as spec, i (spec.key)}
        {#if i === 1}
          <Divider
            label={t('project-between-maps')}
            onmove={moveSplit}
            onreset={() => (sides.split = 0.5)}
          />
        {/if}
        {@const otherSpec = sides.sides[1 - i]}
        {@const grow = sides.sides.length > 1 ? (i === 0 ? sides.split : 1 - sides.split) : 1}
        {#if isMap(spec)}
          <SideView
            {spec}
            count={sides.sides.length}
            active={i === sides.index}
            other={isMap(otherSpec) && otherSpec.project !== spec.project
              ? (openOf(otherSpec)?.project ?? null)
              : null}
            {grow}
            looking={documentPane.lookingIn(spec.key)}
            onlooked={() => (documentPane.looking = null)}
            onclose={() => closeSideOf(spec.key)}
          />
        {:else if isList(spec)}
          <ListSide
            bind:spec={
              () => spec,
              // The side changes what it shows, and is never another side.
              () => {}
            }
            count={sides.sides.length}
            active={i === sides.index}
            {grow}
          />
        {:else if isSurface(spec)}
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div
            class="surface-side"
            data-side-key={spec.key}
            data-surface-side={spec.surface}
            data-window-part="view"
            style:flex-grow={grow}
            onpointerdowncapture={() => sides.focus(spec.key)}
            onfocusin={() => sides.focus(spec.key)}
          >
            <SurfaceShown id={spec.surface} ongone={() => closeSideOf(spec.key)} />
          </div>
        {:else}
          <TabsSide
            bind:this={tabsSideViews[spec.key]}
            {spec}
            count={sides.sides.length}
            active={i === sides.index}
            {grow}
            onclose={() => closeSideOf(spec.key)}
          />
        {/if}
      {/each}
    </div>

    <!-- the document pane -->
    {#if documentPane.kind && project && active}
      {@const kind = tabShown(documentPane.kind, activeOpen)}
      {@const shared = activeOpen?.sharing as ProjectSharing | null | undefined}
      {#snippet tabs()}
        <SideTabs
          current={kind}
          counts={{ found: foundCount, chat: unreadCount(activeOpen) }}
          without={hasChat(activeOpen) ? [] : ['chat']}
          onpick={(tab) => documentPane.show(tab, true)}
        />
      {/snippet}
      <Divider
        label={kind === 'images'
          ? t('project-between-pictures')
          : kind === 'history'
            ? t('history-between')
            : kind === 'comments'
              ? t('comments-between')
              : kind === 'found'
                ? t('found-between')
                : kind === 'chat'
                  ? t('chat-between')
                  : t('project-between-references')}
        onstart={measure}
        onmove={moveSide}
        onreset={() => (panes.documentWidth = 0)}
      />
      <div
        class="side"
        data-document-pane
        data-window-part
        bind:this={referencesEl}
        style:width={panes.documentWidth ? `${panes.documentWidth}px` : undefined}
      >
        {#if sideElement || (shared?.connection && project?.others.length)}
          <div class="side-map" class:split={sides.sides.length > 1}>
            {#if sideElement}
              <!-- While a file or a list has the focus, the pane is of the map in the other side, and says so. -->
              <span class="overline" data-document-of-other={!mapFocused || undefined}
                >{!mapFocused
                  ? t('project-document-of-other')
                  : t(
                      sideElement.id === PROJECT ? 'project-bar-document' : 'project-element',
                    )}</span
              >
              <!-- Where two projects are shown, which one the pane is about. -->
              {#if sides.across}
                <span class="of" data-side-project>{project?.name}</span>
                <span class="sep" aria-hidden="true">›</span>
              {/if}
              <strong>{sideElement.title || t('project-untitled')}</strong>
            {/if}
            <span class="grow"></span>
            <!-- Who else is in the project: a small sign, the names on hover. -->
            {#if shared?.connection}
              <Presence people={project?.others ?? []} compact />
            {/if}
          </div>
        {/if}
        {#if kind === 'changes' && documentPane.review}
          <ReviewPanel
            review={documentPane.review}
            head={tabs}
            onclose={() => documentPane.close()}
          />
        {:else if kind === 'history'}
          <HistoryPanel
            {project}
            history={historyOf(project, active?.project ?? '')}
            looking={documentPane.looking}
            onlook={(l) => (documentPane.looking = l)}
            head={tabs}
            onclose={() => documentPane.close()}
          />
        {:else if kind === 'comments'}
          <CommentsPanel
            {project}
            {at}
            drafts={activeOpen?.drafts}
            bind:beginning={
              () => activeOpen?.commenting ?? null,
              (beginning) => {
                if (activeOpen) activeOpen.commenting = beginning;
              }
            }
            head={tabs}
            onclose={() => documentPane.close()}
            ongo={(element) => activeApi?.goTo(element)}
            onopen={(element) => {
              // In the diagram, where the element is within view, its box opens; else the text is gone to.
              if (active?.mode === 'diagram' && activeApi?.holding(element) === at)
                activeApi?.diagram()?.write(element);
              else activeApi?.goTo(element, { mode: 'text' });
            }}
          />
        {:else if kind === 'found'}
          {#key `${active?.project}:${at}`}
            <FoundPanel
              {project}
              {at}
              head={tabs}
              onclose={() => documentPane.close()}
              onkeep={keep}
              onshow={(entry) => showFound(at, entry)}
            />
          {/key}
        {:else if kind === 'chat'}
          <ChatPanel
            {project}
            shared={!!shared?.shared}
            bind:draft={
              () => activeOpen?.drafts.of(CHAT_FIELD) ?? '',
              (text) => activeOpen?.drafts.write(CHAT_FIELD, text)
            }
            fresh={activeOpen ? chatUi.fresh.get(activeOpen.id) : undefined}
            head={tabs}
            onclose={() => documentPane.close()}
          />
        {:else if kind === 'images'}
          <PicturePanel
            {project}
            {at}
            bind:scope={documentPane.pictureScope}
            head={tabs}
            onclose={() => documentPane.close()}
            onenter={(id) => activeApi?.show(id)}
          />
        {:else}
          <ReferencePanel
            {project}
            head={tabs}
            onclose={() => documentPane.close()}
            show={documentPane.citationsOf}
            ongo={(element) => activeApi?.goTo(element)}
          />
        {/if}
      </div>
    {/if}
    <!-- /the document pane -->
  </div>
</div>

{#if project}
  {#key active?.project}
    <EditorHost bind:this={host} {project} />
  {/key}
{/if}
<ChatHost />

<!-- What is asked from the menu of an element is done in the project of the active side. -->
<ProjectDialogs
  focused={project}
  at={active?.at ?? undefined}
  ongo={(element) => activeApi?.goTo(element)}
/>

{#if choosingBeside && sides.active}
  <BesideDialog
    current={active?.project ?? ''}
    onchoose={(id, element) => sides.beside(id, element ?? null)}
    onclose={() => (choosingBeside = false)}
  />
{/if}

{#if showShare?.sharing && showShare.project}
  <SharePanel
    shared={showShare.sharing as ProjectSharing}
    projectId={showShare.id}
    projectName={showShare.project.name}
    onclose={() => (showShare = null)}
  />
{/if}

<style>
  .project {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
  }
  /* The top row: the places of the window at both ends, and between them the paths of the sides. */
  .top {
    /* What is written in a field of the row is in the window's own ink, whatever the ink of its cell is. */
    --field-ink: var(--ink);
    display: flex;
    align-items: stretch;
    height: var(--bar-h);
    flex: none;
    border-bottom: 1px solid var(--line);
    background: var(--paper);
  }
  .cells {
    display: flex;
    flex: 0 1 auto;
    min-width: 0;
  }
  .panes.mirrored {
    flex-direction: row-reverse;
  }
  /* Where the end of the row needs room, the cell at the right gives way, so that the line between the cells stays over that between the sides. */
  .cell {
    display: flex;
    align-items: center;
    flex-grow: 0;
    min-width: 0;
    padding: 0 6px 0 8px;
    overflow: hidden;
  }
  /* Of two sides, that with the focus in the accent, with the accent's ink for all in it; the other sunken and grey. */
  .cell.active {
    background: var(--accent);
    color: var(--accent-ink);
    --ink: var(--accent-ink);
    --ink-2: var(--accent-ink);
    --ink-3: color-mix(in srgb, var(--accent-ink) 78%, transparent);
    --ink-4: color-mix(in srgb, var(--accent-ink) 55%, transparent);
    --accent-strong: var(--accent-ink);
    --paper-hover: color-mix(in srgb, var(--accent-ink) 14%, transparent);
    --line: color-mix(in srgb, var(--accent-ink) 30%, transparent);
  }
  .cell.other {
    background: var(--paper-sunken);
    color: var(--ink-3);
    --ink: var(--ink-3);
    --ink-2: var(--ink-3);
  }
  .start {
    display: flex;
    align-items: center;
    flex: none;
  }
  .end {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex: 1 0 auto;
  }
  .close {
    display: flex;
    align-items: center;
    gap: 2px;
    flex: none;
    margin-left: auto;
    padding-left: 4px;
  }
  /* Where two sides are shown, the cells leave room on the join for the button of Split view. */
  .cell.before-join {
    padding-right: 16px;
  }
  .cell.after-join {
    padding-left: 18px;
  }
  .join {
    position: relative;
    flex: 0 0 0;
    width: 0;
    z-index: 2;
  }
  .work {
    flex: 1;
    min-height: 0;
    display: flex;
  }
  .panes {
    flex: 1;
    /* Of a narrow window the pane beside them takes the larger share, or it would stand out of the window. */
    min-width: min(240px, 29%);
    display: flex;
  }
  .surface-side {
    display: flex;
    flex: 1 1 0;
    min-width: 0;
    min-height: 0;
  }
  /* Two projects side by side: the line between them is doubled. */
  .panes.across > :global(.divider) {
    width: 5px;
    background: transparent;
    border-left: 1px solid var(--line-strong);
    border-right: 1px solid var(--line-strong);
  }
  .panes.across > :global(.divider)::after {
    left: 1px;
  }
  .side {
    display: flex;
    flex-direction: column;
    width: 340px;
    max-width: 70%;
    flex: 0 1 auto;
    min-height: 0;
  }
  .side > :global(.panel) {
    flex: 1;
    min-height: 0;
  }
  /* Which element the panel is about, as the head of the pane in view is marked. */
  .side-map {
    display: flex;
    align-items: baseline;
    gap: 8px;
    flex: none;
    min-width: 0;
    padding: 5px 16px;
    border-bottom: 1px solid var(--line);
    background: var(--paper-raised);
    font-size: var(--text-sm);
  }
  .side-map.split {
    background: var(--accent-softer);
  }
  .side-map .of {
    font-weight: 600;
    white-space: nowrap;
  }
  .side-map .sep {
    color: var(--ink-4);
  }
  .side-map strong {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .side-map .grow {
    flex: 1;
  }
</style>
