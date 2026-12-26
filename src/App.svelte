<script lang="ts">
  import { onMount, tick, untrack } from 'svelte';
  import { getCurrentWebview } from '@tauri-apps/api/webview';
  import { getCurrentWindow } from '@tauri-apps/api/window';
  import { inTauri } from '$lib/api/backend';
  import { languageSet, languagesInfo, logPage } from '$lib/api/system';
  import { listPane, newWindow, toSearch } from '$lib/sides/list.svelte';
  import { noticesTake, onNotices } from '$lib/api/notices';
  import { setEditorFont } from '$lib/fonts/letters';
  import { languageName, languages, load, t } from '$lib/i18n';
  import { notifyError, toasts } from '$lib/ui/toast.svelte';
  import { readOwnWords } from '$lib/words/own';
  import { library } from '$lib/references/library.svelte';
  import { formatRoute, parseRoute, router, type Route } from '$lib/state/router.svelte';
  import { projects } from '$lib/projects/projects.svelte';
  import { surfaces } from '$lib/projects/surfaces.svelte';
  import SurfaceShown from '$lib/surfaces/SurfaceShown.svelte';
  import { asItCloses } from '$lib/ui/closing';
  import { followChanges } from '$lib/state/changes.svelte';
  import { readAgain } from '$lib/opened/read-again';
  import { madeAfterTheFirst, placeWindow, windowPlace, windowSays } from '$lib/state/window-place';
  import { watchDrawn } from '$lib/shell/as-drawn';
  import { askIfToldHere } from '$lib/state/new-version.svelte';
  import { keysUi, shortcuts } from '$lib/shell/keys.svelte';
  import KeySheet from '$lib/frame/KeySheet.svelte';
  import Palette from '$lib/frame/Palette.svelte';
  import { settings } from '$lib/state/settings.svelte';
  import { applyOwn, clearOwn } from '$lib/theme/own';
  import ConfirmHost from '$lib/ui/ConfirmHost.svelte';
  import PickerHost from '$lib/project/PickerHost.svelte';
  import ElementFrom from '$lib/project/ElementFrom.svelte';
  import DragGhost from '$lib/ui/DragGhost.svelte';
  import ReferenceHost from '$lib/library/ReferenceHost.svelte';
  import MenuHost from '$lib/ui/MenuHost.svelte';
  import Toaster from '$lib/ui/Toaster.svelte';
  import TopRow from '$lib/frame/TopRow.svelte';
  import LibrarySwitch from '$lib/files/view/LibrarySwitch.svelte';
  import ProjectsPane from '$lib/home/ProjectsPane.svelte';
  import StartView from '$lib/home/StartView.svelte';
  import CollectionTree from '$lib/library/CollectionTree.svelte';
  import LibraryView from '$lib/library/LibraryView.svelte';
  import FilesHost from '$lib/files/view/FilesHost.svelte';
  import FilesView from '$lib/files/view/FilesView.svelte';
  import FolderTree from '$lib/files/view/FolderTree.svelte';
  import { files } from '$lib/files/store.svelte';
  import type { FileKind } from '$lib/api/files';
  import { columns } from '$lib/references/columns.svelte';
  import { filesAtFirst, referencesAtFirst } from '$lib/sides/lists';
  import DocumentHost from '$lib/documents/DocumentHost.svelte';
  import Divider from '$lib/ui/Divider.svelte';
  import { outwardItems, storeFileAt } from '$lib/files/tools/outward';
  import { smallerItems } from '$lib/files/tools/smaller.svelte';
  import { pagesItems } from '$lib/notebook/pdf-pages.svelte';
  import { openContextMenu } from '$lib/ui/menu.svelte';
  import ReadingLine from '$lib/pictures/ReadingLine.svelte';
  import SplitPagesView from '$lib/pictures/SplitPagesView.svelte';
  import { splitPages } from '$lib/pictures/split-pages.svelte';
  import { isUnlisted } from '$lib/projects/elsewhere';
  import { watchInbox } from '$lib/notebook/arriving.svelte';
  import { bringProjectsIntoShape, type ShapingNow } from '$lib/home/shaping';
  import ShapingFirst from '$lib/home/ShapingFirst.svelte';
  import { convertSnippets, type ConvertingNow } from '$lib/notebook/converting';
  import ConvertingFirst from '$lib/notebook/ConvertingFirst.svelte';
  import ProjectView from '$lib/frame/ProjectView.svelte';
  import { viewing } from '$lib/sides/viewing.svelte';
  import { openProjects } from '$lib/opened/open-projects.svelte';
  import { sides } from '$lib/sides/sides.svelte';
  import { PROJECT } from '$lib/project/model/types';
  import { panes } from '$lib/sides/panes.svelte';
  import SettingsDialog from '$lib/settings/SettingsDialog.svelte';
  import ApartHost from '$lib/sync/apart/ApartHost.svelte';
  import { settingsUi } from '$lib/shell/settings-ui.svelte';
  import HelpView from '$lib/help/HelpView.svelte';
  import { HELP_OFFERED, helpUi } from '$lib/shell/help-ui.svelte';
  import { toggleHelp } from '$lib/help/open';
  import { hearPagesWindow } from '$lib/pages';
  // The ways a file is shown in a side, with the hook of the e2e scripts.
  import '$lib/sides/show';

  const route = $derived(router.route);

  /** Whether the settings and the languages are known: nothing is shown before, lest it be shown in another language first. */
  let ready = $state(false);
  /** What is shown of the projects of an earlier version, before anything else is (`home/shaping.ts`). */
  let shaping = $state.raw<ShapingNow | null>(null);
  /** What is shown of Snippets converted into the Inbox, before anything else is (`notebook/converting.ts`). */
  let converting = $state.raw<ConvertingNow | null>(null);

  onMount(async () => {
    let goOn = true;
    try {
      goOn = await begin();
    } finally {
      // Whatever came of it, the page is drawn and the window shown: a window
      // that stays hidden is the worst there is. Not where the writer chose
      // to leave the program rather than have the projects converted.
      if (goOn) {
        ready = true;
        await tick();
        await showWindow();
      }
    }
    if (!goOn) return void leave();
    // Whether a newer version is out, asked once, by the first window.
    if (!madeAfterTheFirst()) void askIfToldHere();
    // What waits to be taken in is taken in by the first window: what the plugin for Firefox
    // handed over, and what was written in the window Quick document.
    if (!madeAfterTheFirst()) watchInbox();
  });

  /** How long the projects are looked through before the window is shown saying so. */
  const SAY_LOOKING_AFTER = 700;

  /**
   * Every project here brought into the shape of this version, once, by the
   * first window, before it shows or opens anything: the writer is asked
   * first, and may leave the program instead. The window is shown for it
   * only where there is something to see: the question at once, the looking
   * through after a moment. Whether the window goes on.
   */
  async function projectsFirst(): Promise<boolean> {
    if (madeAfterTheFirst()) return true;
    let late: ReturnType<typeof setTimeout> | undefined;
    const say = (now: ShapingNow | null) => {
      shaping = now;
      if (now) void showWindow();
    };
    try {
      return await bringProjectsIntoShape((now) => {
        clearTimeout(late);
        if (now?.kind === 'looking') late = setTimeout(() => say(now), SAY_LOOKING_AFTER);
        else say(now);
      });
    } finally {
      clearTimeout(late);
    }
  }

  /**
   * What Snippets holds made documents in the Inbox, once, by the first
   * window, after the projects are in shape and before anything is shown
   * or opened: asked first, as the projects are, and shown in the same way.
   * Whether the window goes on.
   */
  async function snippetsFirst(): Promise<boolean> {
    if (madeAfterTheFirst()) return true;
    let late: ReturnType<typeof setTimeout> | undefined;
    const say = (now: ConvertingNow | null) => {
      converting = now;
      if (now) void showWindow();
    };
    try {
      return await convertSnippets((now) => {
        clearTimeout(late);
        if (now?.kind === 'looking') late = setTimeout(() => say(now), SAY_LOOKING_AFTER);
        else say(now);
      });
    } finally {
      clearTimeout(late);
    }
  }

  /** The program is left as it was started, with nothing written: the window goes without what closing it writes. */
  async function leave() {
    if (!inTauri) return;
    await getCurrentWindow()
      .destroy()
      .catch((error) => console.error('The window could not be closed', error));
  }

  /**
   * What is known before anything is shown: the settings, the languages, and the place to begin at.
   * Whether the window goes on: not where the writer chose to leave the program.
   */
  async function begin(): Promise<boolean> {
    const known = languagesInfo()
      .then((info) => {
        languages.system = info.system;
        languages.interface = info.interface;
        languages.interfaceDefault = info.interfaceDefault;
        languages.texts = info.texts;
        languages.textDefault = info.textDefault;
      })
      // The page goes on in English, the language it always has; the log is told.
      .catch((error) =>
        console.warn('The languages of the application could not be read: English is used', error),
      );
    // The own words, laid over those built in, by the interface and the core.
    const own = readOwnWords().catch((error) => console.warn('Own words not read', error));
    await Promise.all([settings.load(), known, own]);
    // The list of projects of this window begins as the one it came from has it, or as it was left.
    listPane.begin();
    // And the words of the language, lest the interface be shown in English first.
    // Those that do not come are tried again, and said, as the language is spoken below.
    const tag = interfaceTag();
    const spoken = await load(tag).then(
      () => true,
      () => false,
    );
    if (spoken) languages.current = tag;
    // Before any project is opened: opening one converts it.
    if (!(await projectsFirst())) return false;
    // And what Snippets holds is made documents before the list is shown.
    if (!(await snippetsFirst())) return false;
    await goToPlaceKept().catch((error) => console.warn('The place kept was not gone to', error));
    return true;
  }

  /**
   * At start, where the address names no place: the place the window was at
   * when it was closed. An address that names one wins, as a
   * link does. A project that is gone gives the start screen.
   *
   * The place is forgotten as it is gone to, and kept again when it is
   * arrived at (see `arrived`): a start that never gets there, as when the
   * window stands still over a project and is ended from outside, is then
   * followed by one at the start screen, and not by another that stands
   * still over the same project.
   */
  async function goToPlaceKept() {
    if (location.hash && location.hash !== '#' && location.hash !== '#/') return;
    // A window made after the first shows what it was made for, or the start screen.
    const made = madeAfterTheFirst();
    const kept = made ? made.open : settings.value.lastPlace;
    if (typeof kept !== 'string' || !kept) return;
    const place = parseRoute(kept);
    if (place.view === 'home' || place.view === 'settings') return;
    if (!made) {
      settings.set('lastPlace', null);
      await settings.flush();
    }
    if (place.view === 'project') {
      await projects.load();
      if (!projects.list.some((p) => p.id === place.project)) return;
      // The project alone: its view is laid out as it was left, both sides
      // with it, where a place that names an element would show that one alone.
      router.replace({ view: 'project', project: place.project });
      return;
    }
    // A surface that is gone gives the start screen too.
    if (place.view === 'surface') {
      await surfaces.load();
      if (!surfaces.of(place.surface)) return;
    }
    router.replace(place);
  }

  /**
   * Whether the place has been arrived at: a project, when every project
   * shown is there, open with what it holds or known not to open; any other
   * place at once.
   */
  const arrived = $derived(
    route.view === 'project'
      ? openProjects.there(route.project) && sides.maps.every((s) => openProjects.there(s.project))
      : route.view !== 'file' || sides.maps.every((s) => openProjects.there(s.project)),
  );

  // The place is kept once it is arrived at and the page has been drawn with
  // it and answers again, and before the window closes, to be gone to at the
  // next start: a window that stands still over what it shows keeps no place.
  // Not the settings, which stand over another place and are replaced at
  // once. It depends on the place and on whether it is arrived at.
  $effect(() => {
    if (!ready || route.view === 'settings' || !arrived) return;
    const place = formatRoute(route);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        timer = setTimeout(() => {
          if (settings.value.lastPlace !== place) settings.set('lastPlace', place);
        });
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  });

  /** Whether the window was shown: it is put where it was left once. */
  let windowShown = false;

  /**
   * The window, made hidden, is put where it was left and shown once the page
   * is drawn, so that it neither jumps nor flashes white. A failure to place
   * it is logged; it is shown whatever came before.
   */
  async function showWindow() {
    if (!inTauri || windowShown) return;
    windowShown = true;
    const window = getCurrentWindow();
    try {
      // A window made after the first was placed by the shell, beside the one it came from.
      if (!madeAfterTheFirst()) await placeWindow(window, settings.value.window);
    } catch (error) {
      console.warn('The window could not be put where it was left', error);
    } finally {
      await window.show().catch((error) => console.error('The window could not be shown', error));
      // A window made after the first comes to the front, over the one it came from.
      if (madeAfterTheFirst())
        await window
          .setFocus()
          .catch((error) => console.warn('The window was not brought to the front', error));
      // What the page has of the window it is drawn in, for the log of the
      // run: a window drawn for another size or scale than it is shown at
      // is no fault the page can see.
      watchDrawn({
        window: () => windowSays(window),
        zoom: () => (settings.value.interfaceSize > 0 ? settings.value.interfaceSize : 1),
        more: () => `view ${router.route.view}, list ${listPane.shown ? 'shown' : 'hidden'}`,
        write: (level, line) => void logPage(level, line).catch(() => {}),
      });
    }
  }

  // What another window writes is read again here.
  onMount(() => {
    const stop = followChanges(readAgain);
    return () => void stop.then((f) => f());
  });

  // The pages of a document in a window of their own, which belongs to this one.
  hearPagesWindow();

  // Its size and place are kept as it closes, and written with the other settings.
  onMount(() =>
    asItCloses(async () => {
      const place = await windowPlace(getCurrentWindow(), settings.value.window);
      if (place) settings.set('window', place);
      // The list of projects as this window has it, and the place in the program: of
      // several windows, the last to close is what the next start begins with.
      listPane.keep();
      if (route.view !== 'settings') settings.set('lastPlace', formatRoute(route));
    }),
  );

  // ---- the references and the files, each handed all that it shows ----

  // What is searched for, the filters, the order and how far the list is scrolled outlive the view.
  // The place, and what is selected, are named by the address.
  let references = $state(referencesAtFirst());
  let filesShown = $state(filesAtFirst(untrack(() => settings.value.filesView)));
  const inReferences = $derived(route.view === 'library');
  const inFiles = $derived(route.view === 'files');
  let referencesView = $state<ReturnType<typeof LibraryView>>();
  let filesView = $state<ReturnType<typeof FilesView>>();
  let folders = $state<ReturnType<typeof FolderTree>>();
  const collectionId = $derived(library.collection(references.collection)?.id ?? null);
  const folderId = $derived((!filesShown.type && files.folder(filesShown.folder)?.id) || null);

  /**
   * What the address named that is selected, and what was selected last that it was made to name:
   * the address is changed when the selection changes, not when the address does.
   */
  let applied: string | undefined;
  let named: string | undefined;

  // Each comes into view with nothing selected but what the address names, and the files as they are
  // set to be shown. Before the view is made.
  $effect.pre(() => {
    if (!ready || !(inReferences || inFiles)) return;
    untrack(() => {
      applied = named = undefined;
      if (inReferences) Object.assign(references, { selection: [], reading: null });
      else Object.assign(filesShown, { selection: [], viewing: false }, settings.value.filesView);
    });
  });
  $effect.pre(() => {
    if (route.view === 'library') references.collection = route.collection ?? null;
    if (route.view === 'files') {
      filesShown.folder = route.folder ?? null;
      filesShown.type = route.type ?? null;
    }
  });

  // The entry the address names is selected, once the library is loaded, and
  // once only: the effect also reads the entries, which change with every
  // save, import or change from outside, and without the guard each of them
  // took the selection back to the entry of the address while another was
  // being written in. What is selected is named by the address in its
  // turn, without a step in the history, and so for the files.
  $effect(() => {
    if (route.view !== 'library') return;
    const wanted = route.entry;
    if (!library.loaded || wanted === applied) return;
    // An entry the library does not hold yet, as one added a moment before, is
    // waited for: read here, so that the effect runs again when it comes.
    if (wanted && !library.get(wanted)) return;
    applied = wanted;
    if (wanted) {
      named = wanted;
      references.selection = [wanted];
      queueMicrotask(() => referencesView?.scrollTo(wanted));
    }
  });
  $effect(() => {
    if (!inReferences) return;
    const { selection } = references;
    const entry = selection.length === 1 ? selection[0] : undefined;
    if (!library.loaded || entry === named || (!entry && selection.length)) return;
    named = applied = entry;
    untrack(() => {
      if (route.view === 'library' && entry !== route.entry)
        router.replace({ view: 'library', collection: collectionId ?? undefined, entry });
    });
  });
  $effect(() => {
    if (route.view !== 'files') return;
    const wanted = route.file;
    if (!files.loaded || wanted === applied) return;
    applied = wanted;
    if (wanted && files.get(wanted)) {
      named = wanted;
      filesShown.selection = [wanted];
      queueMicrotask(() => filesView?.scrollTo(wanted));
    }
  });
  $effect(() => {
    if (!inFiles) return;
    const { selection } = filesShown;
    const file = selection.length === 1 ? selection[0] : undefined;
    if (!files.loaded || file === named || (!file && selection.length)) return;
    named = applied = file;
    untrack(() => {
      if (route.view === 'files' && file !== route.file)
        router.replace({
          view: 'files',
          folder: folderId ?? undefined,
          type: filesShown.type ?? undefined,
          file,
        });
    });
  });

  // The address of a collection, of a folder or of a type names nothing in it;
  // it comes when the window says that the place has changed.
  function selectCollection(id: string | null) {
    named = applied = undefined;
    references.selection = [];
    router.go({ view: 'library', collection: id ?? undefined });
  }
  function selectFolder(id: string | null) {
    named = applied = undefined;
    filesShown.selection = [];
    router.go({ view: 'files', folder: id ?? undefined });
  }
  /** Shows every file of a type, wherever it lies. */
  function selectType(type: FileKind) {
    named = applied = undefined;
    filesShown.selection = [];
    router.go({ view: 'files', type });
  }

  /** The language of the interface: the one chosen, or that of the system. */
  function interfaceTag(): string {
    const chosen = settings.value.language;
    return languages.interface.some((l) => l.tag === chosen) ? chosen : languages.interfaceDefault;
  }

  // The language of the interface, spoken once its words are loaded. Not
  // before the settings are read: the system's language would be loaded
  // first, and its slow words, coming last, would overrule the one chosen.
  $effect(() => {
    if (!ready) return;
    const tag = interfaceTag();
    document.documentElement.lang = tag;
    languageSet(tag).catch((error) => console.warn('The core was not told the language', error));
    // Only if it is still the one wanted: another may have been chosen meanwhile.
    // A language whose words did not come is not the one spoken: the
    // interface stays in the one it was, and says why.
    load(tag).then(
      () => {
        if (interfaceTag() === tag) languages.current = tag;
      },
      (error) => {
        if (interfaceTag() === tag)
          notifyError(t('settings-language-error-load', { language: languageName(tag) }), error);
      },
    );
  });

  // What the core tells without being asked, such as a file of its own set
  // aside because it could not be read: taken once the interface speaks
  // its language, and whenever the core says there is more. Each stays at
  // the foot of the window until it is dismissed.
  function takeNotices() {
    if (!ready) return;
    noticesTake()
      .then((told) => {
        for (const message of told) toasts.show({ kind: 'error', message }, 0);
      })
      .catch((error) => console.warn('What the core had to tell was not taken', error));
  }
  onMount(() => {
    const listening = onNotices(takeNotices);
    return () => void listening.then((unlisten) => unlisten());
  });
  $effect(() => {
    if (ready) takeNotices();
  });

  // Words the stylesheet shows where the page has no element for them.
  $effect(() => {
    const root = document.documentElement.style;
    const say = (name: string, id: string) => root.setProperty(name, JSON.stringify(t(id)));
    say('--words-picture-absent', 'figures-picture-absent');
    say('--words-caption', 'figures-caption');
  });

  // The language new texts are given.
  $effect(() => {
    const chosen = settings.value.textLanguage;
    languages.newTexts = chosen && chosen !== 'system' ? chosen : languages.textDefault;
  });

  $effect(() => {
    document.documentElement.dataset.theme = settings.theme;
  });

  // Whether the marks of whitespace are shown in the texts (app.css): the window's, kept with its arrangement.
  $effect(() => {
    document.documentElement.dataset.marks = panes.marks ? 'on' : 'off';
  });

  // A colouring of the writer's own: its tokens are derived from the four colours chosen and laid on the root.
  $effect(() => {
    if (settings.theme === 'own') applyOwn(settings.value.ownTheme);
    else clearOwn();
  });

  $effect(() => {
    document.documentElement.style.setProperty('--text-size', `${settings.value.textSize}px`);
  });

  // The font of the text editor, where one is chosen; else that of the interface's text.
  $effect(() => {
    const font = settings.value.editorFont;
    untrack(() => void setEditorFont(font));
  });

  // The size of the whole interface, as the window's own zoom: everything
  // grows alike, and the pointer stays where it is drawn.
  $effect(() => {
    const size = settings.value.interfaceSize;
    if (ready)
      void getCurrentWebview()
        .setZoom(size > 0 ? size : 1)
        .catch(() => {});
  });

  // The settings are a window over the view that is open. The old place
  // `#/settings` opens it over the start screen, so that old links still work.
  $effect(() => {
    if (route.view !== 'settings') return;
    settingsUi.show();
    router.replace({ view: 'home' });
  });

  // The keys that hold wherever one is. Going to a place closes the settings
  // and Help, which would otherwise lie over it.
  const go = (route: Route) => {
    settingsUi.hide();
    helpUi.hide();
    router.go(route);
  };
  onMount(() =>
    shortcuts.bind({
      // To the projects: the one shown last, where it was; else the start screen.
      projects: () => go(router.lastProject ?? { view: 'home' }),
      // To the references of the library as they were left; to its files, at the folder and file they showed.
      // (The book in the row goes to whichever of the library's three was shown last.)
      library: () => go(router.lastReferences ?? { view: 'library' }),
      files: () => go(router.lastFiles ?? { view: 'files' }),
      settings: () => settingsUi.toggle(),
      // The user's guide, at the part about where one is.
      help: () => toggleHelp(),
      // To the field of the list of projects, which searches them: where the
      // view has no list, to the projects first.
      'search-everything': () => {
        const view = router.route.view;
        if (view === 'library' || view === 'files') go(router.lastProject ?? { view: 'home' });
        settingsUi.hide();
        helpUi.hide();
        toSearch();
      },
      'new-window': () => void newWindow().catch((error) => console.error('No new window', error)),
      palette: () => keysUi.togglePalette(),
      sheet: () => keysUi.toggleSheet(),
    }),
  );

  // Every key comes here, and is done where it is bound: see `shell/keys`.
  function onkeydown(event: KeyboardEvent) {
    shortcuts.handle(event);
  }
</script>

<!-- Changes made to the library file from outside are taken up on coming back, wherever one is. -->
<svelte:window
  {onkeydown}
  onfocus={() => library.checkForChanges()}
  oncontextmenu={(e) => {
    // A picture or a file with no menu of its own is taken out of Glaukopis from here.
    const file = e.defaultPrevented ? null : storeFileAt(e.target);
    if (file)
      openContextMenu(e, [...outwardItems([file]), ...smallerItems([file]), ...pagesItems([file])]);
    else e.preventDefault();
  }}
/>

<!-- What stands at the left of the references and of the files, with the line between: the same width for both. -->
{#snippet collections()}
  <nav class="side" aria-label={t('library-collections')}>
    <CollectionTree selected={collectionId} onselect={selectCollection} />
  </nav>
  {@render besideTree()}
{/snippet}
{#snippet folderTree()}
  <nav class="side" aria-label={t('files-folders')}>
    <FolderTree
      bind:this={folders}
      selected={folderId}
      onselect={selectFolder}
      type={filesShown.type}
      ontype={selectType}
    />
  </nav>
  {@render besideTree()}
{/snippet}
{#snippet besideTree()}
  <Divider
    label={t('library-resize-side')}
    onmove={(dx) => columns.moveSide(dx)}
    onreset={() => columns.resetSide()}
  />
{/snippet}

{#if ready}
  <!-- The places of the window stand in the row at its top, at both ends: in the
       project's top row and the head of the list of projects, and over the other views. -->
  <div class="app">
    <main>
      {#if route.view === 'library' || route.view === 'files'}
        <!-- The switch of the library stays in the row while a file of it is read. -->
        <TopRow><LibrarySwitch current={route.view === 'files' ? 'files' : 'references'} /></TopRow>
        <div class="under-row">
          {#if route.view === 'library'}
            <LibraryView bind:this={referencesView} bind:showing={references} tree={collections} />
          {:else}
            <FilesView
              bind:this={filesView}
              bind:showing={filesShown}
              tree={folderTree}
              onnewfolder={(parent) => void folders?.begin(parent)}
            />
          {/if}
        </div>
      {:else if route.view === 'surface'}
        <!-- A surface stands with the documents: the list at the left, the surface beside it. -->
        <div class="in-project">
          {#if listPane.shown}
            <ProjectsPane />
          {/if}
          <div class="project-view">
            <TopRow start={!listPane.shown} />
            <div class="under-row">
              <SurfaceShown id={route.surface} />
            </div>
          </div>
        </div>
      {:else if route.view === 'project' || route.view === 'file'}
        <!-- The pane of projects stands outside the view of a project, which is made anew for each. -->
        <div class="in-project">
          {#if listPane.shown}
            <!-- Until the view says what its sides show, the project of the place is the one shown. -->
            <ProjectsPane
              sides={viewing.sides.length || route.view === 'file'
                ? viewing.sides
                : [{ id: route.project, project: null, at: route.at ?? PROJECT, focused: true }]}
              onenter={(project, id) => viewing.enter?.(project, id)}
            />
          {/if}
          <div class="project-view">
            <!-- Made once while projects are shown: its sides open and close projects as they change. -->
            <ProjectView />
            <!-- The pictures of a project split together stand over it while it goes on, the view kept under them. -->
            {#if splitPages.now && !isUnlisted(splitPages.now.project)}
              <div class="over">
                <SplitPagesView />
              </div>
            {/if}
          </div>
        </div>
      {:else if route.view === 'home' || route.view === 'settings'}
        <div class="in-project">
          {#if listPane.shown}
            <ProjectsPane />
          {/if}
          <div class="project-view">
            <TopRow start={!listPane.shown} />
            <StartView />
          </div>
        </div>
      {/if}
    </main>
  </div>

  <ReferenceHost />
  <FilesHost />
  <!-- A document among the files, or from the disk, is brought in as elements from here. -->
  <DocumentHost />
  <ConfirmHost />
  <PickerHost />
  <ElementFrom />
  <!-- What is being done with pictures, wherever they stand, and Stop. -->
  <ReadingLine />
  <!-- What is told of a project written in on two computers apart. -->
  <ApartHost />
  {#if keysUi.sheet}<KeySheet onclose={() => (keysUi.sheet = false)} />{/if}
  {#if keysUi.palette}<Palette onclose={() => (keysUi.palette = false)} />{/if}
  <SettingsDialog />
  {#if HELP_OFFERED}<HelpView />{/if}
  <MenuHost />
  <DragGhost />
{:else if shaping}
  <ShapingFirst now={shaping} />
{:else if converting}
  <ConvertingFirst now={converting} />
{/if}
<Toaster />

<style>
  .app {
    display: flex;
    height: 100%;
  }
  main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    background: var(--paper);
  }
  /* The view under the row, as high as is left of the window. */
  .under-row {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  /* The collections and the folders. In a narrow window they lie over the list as a strip. */
  .side {
    background: var(--paper-sunken);
    overflow-y: auto;
  }
  @media (max-width: 760px) {
    .side {
      grid-column: 1 / -1;
      max-height: 28vh;
      border-right: none;
      border-bottom: 1px solid var(--line);
    }
  }
  .in-project {
    flex: 1;
    min-height: 0;
    display: flex;
  }
  .project-view {
    position: relative;
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .over {
    position: absolute;
    inset: 0;
    z-index: 20;
    display: flex;
    flex-direction: column;
    background: var(--canvas);
  }
</style>
