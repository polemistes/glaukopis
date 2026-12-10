<script lang="ts">
  import { onMount, tick, untrack } from 'svelte';
  import { getCurrentWebview } from '@tauri-apps/api/webview';
  import { getCurrentWindow } from '@tauri-apps/api/window';
  import { inTauri } from '$lib/api/backend';
  import { languageSet, languagesInfo, logPage } from '$lib/api/system';
  import { listPane, newWindow, toSearch } from '$lib/home/list.svelte';
  import { noticesTake, onNotices } from '$lib/api/notices';
  import { languageName, languages, load, t } from '$lib/i18n';
  import { notifyError, toasts } from '$lib/ui/toast.svelte';
  import { readOwnWords } from '$lib/words/own';
  import { library } from '$lib/state/library.svelte';
  import { formatRoute, parseRoute, router, type Route } from '$lib/state/router.svelte';
  import { projects } from '$lib/state/projects.svelte';
  import { surfaces } from '$lib/surfaces/list.svelte';
  import SurfaceShown from '$lib/surfaces/SurfaceShown.svelte';
  import { asItCloses } from '$lib/state/closing';
  import { followChanges } from '$lib/state/changes.svelte';
  import { madeAfterTheFirst, placeWindow, windowPlace, windowSays } from '$lib/state/window-place';
  import { watchDrawn } from '$lib/shell/as-drawn';
  import { askIfToldHere } from '$lib/state/new-version.svelte';
  import { keysUi, shortcuts } from '$lib/shell/keys.svelte';
  import KeySheet from '$lib/shell/KeySheet.svelte';
  import Palette from '$lib/shell/Palette.svelte';
  import { settings } from '$lib/state/settings.svelte';
  import { applyOwn, clearOwn } from '$lib/theme/own';
  import ConfirmHost from '$lib/ui/ConfirmHost.svelte';
  import PickerHost from '$lib/project/PickerHost.svelte';
  import ElementFrom from '$lib/project/ElementFrom.svelte';
  import DragGhost from '$lib/ui/DragGhost.svelte';
  import ReferenceHost from '$lib/library/ReferenceHost.svelte';
  import MenuHost from '$lib/ui/MenuHost.svelte';
  import Toaster from '$lib/ui/Toaster.svelte';
  import TopRow from '$lib/shell/TopRow.svelte';
  import LibrarySwitch from '$lib/files/LibrarySwitch.svelte';
  import ProjectsPane from '$lib/home/ProjectsPane.svelte';
  import StartView from '$lib/home/StartView.svelte';
  import LibraryView from '$lib/library/LibraryView.svelte';
  import FilesView from '$lib/files/FilesView.svelte';
  import { outwardItems, storeFileAt } from '$lib/files/outward';
  import { smallerItems } from '$lib/files/smaller.svelte';
  import { pagesItems } from '$lib/notebook/pdf-pages.svelte';
  import { openContextMenu } from '$lib/ui/menu.svelte';
  import NotebookView from '$lib/notebook/NotebookView.svelte';
  import SplitPagesView from '$lib/pictures/SplitPagesView.svelte';
  import { splitPages } from '$lib/pictures/split-pages.svelte';
  import { isUnlisted } from '$lib/project/elsewhere';
  import { watchInbox } from '$lib/notebook/arriving.svelte';
  import { bringProjectsIntoShape, type ShapingNow } from '$lib/home/shaping';
  import ShapingFirst from '$lib/home/ShapingFirst.svelte';
  import { convertSnippets, type ConvertingNow } from '$lib/notebook/converting';
  import ConvertingFirst from '$lib/notebook/ConvertingFirst.svelte';
  import ProjectView, { viewing } from '$lib/project/ProjectView.svelte';
  import { openProjects } from '$lib/project/open-projects.svelte';
  import { sides } from '$lib/project/sides.svelte';
  import { PROJECT } from '$lib/project/model/types';
  import { panes } from '$lib/project/panes.svelte';
  import SettingsDialog from '$lib/settings/SettingsDialog.svelte';
  import ApartHost from '$lib/sync/ApartHost.svelte';
  import { settingsUi } from '$lib/settings/settings-ui.svelte';
  import HelpView from '$lib/help/HelpView.svelte';
  import { HELP_OFFERED, helpUi } from '$lib/help/help-ui.svelte';
  import { toggleHelp } from '$lib/help/open';
  // The ways a file is shown in a side, with the hook of the e2e scripts.
  import '$lib/viewer/show';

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
    // Whether a newer version is out, asked once, by the first window (record 0099).
    if (!madeAfterTheFirst()) void askIfToldHere();
    // What lies in the notebook's inbox is taken in by the first window: what the plugin for
    // Firefox handed over (record 0102), and the snippets of the window of a snippet (record 0109).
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
    // The own words, laid over those built in, by the interface and the core (ADR 0035).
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
   * when it was closed (ADR 0063). An address that names one wins, as a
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

  // What another window writes is read again here (ADR 0085).
  onMount(() => {
    const stop = followChanges();
    return () => void stop.then((f) => f());
  });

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
    say('--words-picture-caption', 'figures-caption-placeholder');
    say('--words-table-caption', 'tables-caption-empty');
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
    if (font)
      document.documentElement.style.setProperty('--font-editor', `"${font}", var(--font-text)`);
    else document.documentElement.style.removeProperty('--font-editor');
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
      // To the notebook, at the snippet chosen in it when it was left.
      notebook: () => go(router.lastNotebook ?? { view: 'notebook' }),
      settings: () => settingsUi.toggle(),
      // The user's guide, at the part about where one is.
      help: () => toggleHelp(),
      // To the field of the list of projects, which searches them (record 0098): where the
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

{#if ready}
  <!-- The places of the window stand in the row at its top, at both ends (ADR 0096): in the
       project's top row and the head of the list of projects, and over the other views. -->
  <div class="app">
    <main>
      {#if route.view === 'library' || route.view === 'files'}
        <!-- The switch of the library stays in the row while a file of it is read. -->
        <TopRow><LibrarySwitch current={route.view === 'files' ? 'files' : 'references'} /></TopRow>
        <div class="under-row">
          {#if route.view === 'library'}
            <LibraryView />
          {:else}
            <FilesView />
          {/if}
        </div>
      {:else if route.view === 'notebook'}
        <!-- Snippets stands with the projects (record 0146): the list at the left, its page beside it. -->
        <div class="in-project">
          {#if listPane.shown}
            <ProjectsPane />
          {/if}
          <div class="project-view">
            <TopRow start={!listPane.shown} />
            <div class="under-row">
              <!-- The pages of a stack split together take the page's place while it goes on (record 0137). -->
              {#if splitPages.now && isUnlisted(splitPages.now.project)}
                <SplitPagesView />
              {:else}
                <NotebookView />
              {/if}
            </div>
          </div>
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
  <ConfirmHost />
  <PickerHost />
  <ElementFrom />
  <!-- What is told of a project written in on two computers apart (record 0120). -->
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
