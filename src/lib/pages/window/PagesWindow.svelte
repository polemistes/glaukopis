<script lang="ts">
  /**
   * The pages of a document in a window of their own, on a second screen say:
   * the pages as a side has them (`PagesView.svelte`), and over them a row with
   * the name of the document, the tools of the pages as the bar of a side has
   * them (`PagesTools.svelte`), and *Put back into the window*.
   *
   * It shows the document of a side of the window it belongs to, which tells
   * it of another (`between.ts`). *Go to the text* shows a place in the
   * text there. The project is opened here as in any window, so that what is
   * adjusted on the pages goes to all of them, and is undone here.
   */
  import { flushSync, onMount, tick, untrack, type Component } from 'svelte';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import PictureInPicture from '@lucide/svelte/icons/picture-in-picture';
  import { getCurrentWindow } from '@tauri-apps/api/window';
  import { inTauri } from '$lib/api/backend';
  import { t } from '$lib/i18n';
  import type { PagesLeft } from '$lib/api/pages';
  import { PROJECT } from '$lib/project/model/types';
  import { OpenProjects, type OpenProject } from '$lib/opened/open-projects.svelte';
  import { shortcuts } from '$lib/shell/keys.svelte';
  import { look, speak } from '$lib/fonts/page-start';
  import { followChanges } from '$lib/state/changes.svelte';
  import { readAgain } from '$lib/opened/read-again';
  import { asItCloses, beforeClose } from '$lib/ui/closing';
  import EditorHost from '$lib/editor/EditorHost.svelte';
  import NumberField from '$lib/numberings/NumberField.svelte';
  import NumberingHost from '$lib/numberings/NumberingHost.svelte';
  import { projects } from '$lib/projects/projects.svelte';
  import { settings } from '$lib/state/settings.svelte';
  import { panes } from '$lib/sides/panes.svelte';
  import { paneParts } from '$lib/sides/sides.svelte';
  import { windowPlace } from '$lib/state/window-place';
  import ConfirmHost from '$lib/ui/ConfirmHost.svelte';
  import DragGhost from '$lib/ui/DragGhost.svelte';
  import EmptyState from '$lib/ui/EmptyState.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { followArrows } from '$lib/ui/arrows';
  import { keepFocus } from '$lib/ui/focus-kept';
  import MenuHost from '$lib/ui/MenuHost.svelte';
  import { openMenu } from '$lib/ui/menu.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { followFields } from '$lib/ui/field-undo';
  import { followRing } from '$lib/ui/ring';
  import Toaster from '$lib/ui/Toaster.svelte';
  import { followParts, toPart } from '$lib/ui/window-parts';
  import { wantOnPages } from '../going.svelte';
  import PagesTools from '../PagesTools.svelte';
  import PagesView from '../PagesView.svelte';
  import { BACK, hear, PLACE, READY, SHOW, tell, TEXT, type GoAsked } from './between';
  import type { MadeWith } from '$lib/shell/windows/pages';
  import type { Shown } from '$lib/api/pages';
  import { pagesOpener } from './opener';

  interface Props {
    made: MadeWith;
    /** The dialogs of references, as a citation asks for them: they lie over the pages, and are handed in (`main.ts`). */
    References: Component;
  }

  let { made, References }: Props = $props();
  const { of } = untrack(() => made);

  /** What the pages are in, as a side has a key. */
  const HERE = 'pages-window';

  // The panel beside the pages is here as it is in the main window, which keeps it.
  panes.take(untrack(() => settings.value.arrangement));
  // The signs of formatting are shown in both windows or in none.
  $effect(() => {
    panes.marks = paneParts(settings.value.arrangement).marks;
  });

  // ---- what is shown ----

  const opened = new OpenProjects(pagesOpener);
  let shown = $state.raw<Shown>(untrack(() => made.shown));
  let open = $state.raw<OpenProject | null>(null);
  /** Where the pages of each document stand here, by its name below. */
  let lefts = $state.raw<Readonly<Record<string, PagesLeft>>>({});
  const nameOf = ({ project, at }: Shown) => `${project}\n${at}`;
  function stands(of: Shown, left: PagesLeft) {
    lefts = { ...lefts, [nameOf(of)]: left };
  }
  untrack(() => {
    if (shown.left) stands(shown, shown.left);
  });
  /** Keeps where the pages of a document of one project were left, which they say as they go, when another may be shown. */
  const keeping = (project: string) => (at: string, left: PagesLeft) =>
    stands({ project, at }, left);

  // The project, opened here as long as it is shown.
  const projectId = $derived(shown.project);
  $effect(() => {
    const id = projectId;
    open = untrack(() => opened.acquire(id));
    return () => void opened.release(id);
  });
  const project = $derived(open?.id === projectId && open.state === 'open' ? open.project : null);

  let view = $state<ReturnType<typeof PagesView>>();
  /** It is closing: the pages are let go of before the window is. */
  let closing = $state(false);

  const name = $derived.by(() => {
    const own = project?.node(shown.at)?.title;
    if (own) return own;
    return shown.at === PROJECT ? (open?.info?.name ?? '') : t('project-untitled');
  });
  $effect(() => {
    const title = name ? t('pages-window-title', { name }) : 'Glaukopis';
    document.title = title;
    if (inTauri)
      void getCurrentWindow()
        .setTitle(title)
        .catch(() => {});
  });

  function show(told: Shown) {
    if (told.left) stands(told, told.left);
    if (nameOf(told) !== nameOf(shown)) shown = told;
    else if (told.left) view?.standAt(told.left);
  }

  // ---- with the window it belongs to ----

  onMount(() => {
    const heard = [
      hear<Shown>(SHOW, show),
      hear<GoAsked>(PLACE, (place) => wantOnPages({ ...place, side: HERE })),
    ];
    // Once it hears, that window tells what its side has come to meanwhile.
    void Promise.all(heard).then(() => tell(of, READY));
    return () => heard.forEach((stop) => void stop.then((f) => f()));
  });

  function close() {
    if (inTauri) void getCurrentWindow().close();
  }

  /** The side it came from shows the pages again, where they stand here. */
  function putBack() {
    const { project, at } = shown;
    const left = view?.leftNow() ?? lefts[nameOf(shown)];
    tell(of, BACK, { project, at, left } satisfies Shown);
    close();
  }

  // ---- as a window ----

  // Its place is kept as it closes, and the pages are let go of; the project is closed and the
  // settings are written by those who have them.
  onMount(() => {
    const stops = [
      asItCloses(async () => {
        const place = await windowPlace(getCurrentWindow(), settings.value.pagesWindow);
        if (place) settings.set('pagesWindow', place);
      }),
      beforeClose(() => {
        closing = true;
        flushSync();
      }),
    ];
    return () => stops.forEach((stop) => stop());
  });

  onMount(() => {
    if (!inTauri) return;
    const window = getCurrentWindow();
    void tick()
      .then(() => window.show())
      .then(() => window.setFocus())
      .catch((error) => console.error('The window could not be shown', error));
  });

  // What another window writes is read again here: the settings, and which documents there are.
  onMount(() => {
    const stop = followChanges(readAgain);
    return () => void stop.then((f) => f());
  });

  // A document that is deleted has no pages. It depends on the list of them, in which one that
  // was just made may not be yet.
  let listed: string | null = null;
  $effect(() => {
    const there = projects.list.some((p) => p.id === projectId);
    if (there) listed = projectId;
    else if (listed === projectId) close();
  });

  // The language and the look are those of the settings, also when they are changed.
  const chosen = $derived.by(() => {
    const s = settings.value;
    const { language, textLanguage, theme, ownTheme, interfaceSize, textSize, editorFont } = s;
    return JSON.stringify([
      language,
      textLanguage,
      theme,
      ownTheme,
      interfaceSize,
      textSize,
      editorFont,
    ]);
  });
  // svelte-ignore state_referenced_locally
  let had = chosen;
  $effect(() => {
    if (chosen === had) return;
    had = chosen;
    const now = untrack(() => settings.value);
    void speak(now).then(() => look(now));
  });

  // What the row has no room for: the words of its buttons, and then what goes into More, as in the bar of a side.
  let wide = $state(0);
  let tools = $state<ReturnType<typeof PagesTools>>();
  const narrow = $derived(wide < 860);
  const tuck = $derived({ steps: wide < 640, two: wide < 640, keep: wide < 520 });

  onMount(() =>
    shortcuts.bind({
      undo: () => project?.undo(),
      redo: () => project?.redo(),
      'redo-y': () => project?.redo(),
      'next-part': () => toPart(1),
      'previous-part': () => toPart(-1),
    }),
  );
  onMount(followParts);
  onMount(followRing);
  onMount(followFields);
  onMount(keepFocus);
  onMount(followArrows);
</script>

<svelte:window
  bind:innerWidth={wide}
  onkeydown={(event) => shortcuts.handle(event)}
  oncontextmenu={(event) => event.preventDefault()}
/>

<div class="window" data-pages-window-of={of} data-side-key={HERE}>
  <div class="row" data-window-part>
    <span class="name" data-pages-window-name>{name}</span>
    <PagesTools bind:this={tools} {view} {narrow} {tuck} />
    <span class="end">
      {#if tuck.steps}
        <IconButton
          label={t('editor-more')}
          size="sm"
          data-bar-more
          onclick={(e) =>
            openMenu(
              e.currentTarget as HTMLElement,
              [...(tools?.tuckedItems('before') ?? []), ...(tools?.tuckedItems('after') ?? [])],
              { align: 'end' },
            )}
        >
          <Ellipsis size={15} />
        </IconButton>
      {/if}
      <IconButton label={t('pages-window-back')} size="sm" data-pages-window-back onclick={putBack}>
        <PictureInPicture size={15} />
      </IconButton>
    </span>
  </div>
  <div class="pages" data-window-part="view">
    {#if open?.state === 'failed'}
      <EmptyState
        icon={CircleAlert}
        title={t('project-open-failed')}
        text={open.failure || t('project-open-failed-detail')}
      />
    {:else if project?.node(shown.at) && !closing}
      {#key nameOf(shown)}
        <PagesView
          bind:this={view}
          {project}
          {projectId}
          side={HERE}
          at={shown.at}
          left={lefts[nameOf(shown)] ?? open?.pages[shown.at] ?? null}
          onleft={keeping(projectId)}
          ontext={(spot, to) => tell(of, TEXT, { project: projectId, spot, to })}
          focused
        />
      {/key}
    {:else}
      <div class="centre"><Spinner size={20} /></div>
    {/if}
  </div>
</div>

<EditorHost {project} />
<References />
<ConfirmHost />
<NumberingHost />
<NumberField />
<MenuHost />
<DragGhost />
<Toaster />

<style>
  .window {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: var(--paper);
    color: var(--ink);
  }
  .row {
    display: flex;
    flex: none;
    align-items: center;
    gap: 12px;
    height: var(--bar-h);
    padding: 0 8px 0 14px;
    border-bottom: 1px solid var(--line);
  }
  /* The tools stand in the middle, as long as the name leaves them there. */
  .name,
  .end {
    flex: 1 1 0;
    min-width: 0;
  }
  .name {
    overflow: hidden;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .end {
    display: flex;
    justify-content: flex-end;
    min-width: max-content;
  }
  .pages {
    flex: 1;
    min-height: 0;
  }
  .centre {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
  }
</style>
