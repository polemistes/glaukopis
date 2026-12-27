<script lang="ts">
  /**
   * The pane at the left, with three lists, of which one is shown: the
   * documents, the collections of the references, and the folders of the
   * files. Choosing another list changes nothing else. What each side of the
   * window shows is marked in its list.
   *
   * The list of projects is the one place where the folders, the projects and
   * the elements are shown as a tree. One click opens a project; under the
   * project of each side is its tree, down to the element in view there. Its
   * head has the start of the row at the top of the window, and begins,
   * joins and opens projects, and shows the deleted ones and the project of
   * all the projects.
   *
   * The pane stands outside the views, so that it stays as it was when
   * another is opened; whether it is shown, and how wide, the settings
   * remember.
   */
  import { onMount, tick, untrack } from 'svelte';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import Plus from '@lucide/svelte/icons/plus';
  import type { ProjectInfo } from '$lib/api/projects';
  import { t } from '$lib/i18n';
  import RowStart from './RowStart.svelte';
  import type { ShownSide } from '$lib/sides/viewing.svelte';
  import { PROJECT } from '$lib/project/model/types';
  import { projects } from '$lib/projects/projects.svelte';
  import { router } from '$lib/state/router.svelte';
  import { keyOf } from '$lib/shell/keys.svelte';
  import type { MapMode } from '$lib/api/arrangement';
  import CollectionTree from '$lib/library/CollectionTree.svelte';
  import { library } from '$lib/references/library.svelte';
  import FolderTree from '$lib/files/view/FolderTree.svelte';
  import { files } from '$lib/files/store.svelte';
  import Divider from '$lib/ui/Divider.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { listPane, listUi, PANE_WIDTH, paneWidth } from '$lib/sides/list.svelte';
  import { sides as windowSides } from '$lib/sides/sides.svelte';
  import { viewing } from '$lib/sides/viewing.svelte';
  import ListNames from './ListNames.svelte';
  import { ProjectActions } from './project-actions.svelte';
  import ProjectActionsHost from './ProjectActionsHost.svelte';
  import ProjectList from './ProjectList.svelte';
  import { watchPastes } from './taking-in';

  interface Props {
    /** The sides of the window and the projects they show; none on the start screen. */
    sides?: readonly ShownSide[];
    /** Enters an element of a project shown in a side. */
    onenter?: (project: string, id: string) => void;
  }

  let { sides = [], onenter }: Props = $props();

  const width = $derived(paneWidth(listPane.width, 0));

  function open(p: ProjectInfo, mode?: MapMode) {
    if (!mode && sides.some((s) => s.id === p.id)) {
      // The row of a project that is shown is the top of its tree.
      onenter?.(p.id, PROJECT);
      return;
    }
    router.go({ view: 'project', project: p.id, mode });
  }

  const actions = new ProjectActions({ open });

  onMount(() => {
    if (!projects.loaded) void projects.load();
  });

  // The list asked for by its key: the row that is marked takes the focus, else the first, once what
  // the list shows is read. The list of projects does it itself, since it draws only what is in view.
  $effect(() => {
    const { which } = listPane;
    if (!listUi.markedAsked || which === 'documents') return;
    if (!(which === 'references' ? library.loaded : files.loaded)) return;
    untrack(() => {
      listUi.markedAsked = false;
      void tick().then(() => {
        const rows = pane?.querySelector('[data-list]');
        const row =
          rows?.querySelector<HTMLElement>('[data-marked]') ??
          rows?.querySelector<HTMLElement>('[data-place-row]');
        row?.focus();
        row?.scrollIntoView({ block: 'nearest' });
      });
    });
  });

  /**
   * Undo and redo pressed in a list are not those of the document beside it, which is seen as the side with
   * the focus still: the list of documents takes them itself, and in the others there is nothing to undo.
   */
  function onkeydown(event: KeyboardEvent) {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || !['z', 'y'].includes(keyOf(event)))
      return;
    const at = event.target as HTMLElement;
    if (!at.closest('.body') || at.closest('input, textarea, [contenteditable="true"]')) return;
    event.preventDefault();
    event.stopPropagation();
  }

  // A paste while a row of the list has the focus is a document in the folder that receives.
  let pane = $state<HTMLElement>();
  onMount(() => watchPastes(() => pane));
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<aside
  class="projects-pane"
  data-projects-pane
  data-window-part
  aria-label={t('home-lists')}
  style:width="{width}px"
  bind:this={pane}
  {onkeydown}
>
  <!-- The start of the row at the top of the window stands in the head of the list while it is shown. -->
  <header>
    <RowStart />
    <div class="spring"></div>
    <!-- Of the documents: the other lists have their own +. -->
    {#if listPane.which === 'documents'}
      <IconButton
        label={t('home-new-menu')}
        size="sm"
        data-projects-new
        onclick={(e) => actions.newMenu(e.currentTarget)}
      >
        <Plus size={15} />
      </IconButton>
      <IconButton
        label={t('home-page-menu')}
        size="sm"
        data-projects-more
        onclick={(e) => actions.moreMenu(e.currentTarget)}
      >
        <Ellipsis size={15} />
      </IconButton>
    {/if}
  </header>
  <ListNames value={listPane.which} {width} onchange={(which) => (listPane.which = which)} />
  <!-- The documents stay while another list is shown, as they were folded and scrolled. -->
  <div class="body" hidden={listPane.which !== 'documents'}>
    {#if projects.loaded}
      <ProjectList {actions} {sides} {onenter} search surfaces />
    {:else}
      <div class="centre"><Spinner size={18} /></div>
    {/if}
  </div>
  {#if listPane.which === 'references'}
    <nav class="body" data-list="references" aria-label={t('library-collections')}>
      <CollectionTree
        shown={viewing.collections}
        onselect={(id) => router.go({ view: 'library', collection: id ?? undefined })}
        onbeside={viewing.there
          ? (id) => windowSides.listBeside({ view: 'library', collection: id ?? undefined })
          : undefined}
      />
    </nav>
  {:else if listPane.which === 'files'}
    <nav class="body" data-list="files" aria-label={t('files-folders')}>
      <FolderTree
        shown={viewing.folders}
        onselect={(id) => router.go({ view: 'files', folder: id ?? undefined })}
        ontype={(type) => router.go({ view: 'files', type })}
        onbeside={viewing.there
          ? (place) => windowSides.listBeside({ view: 'files', ...place })
          : undefined}
      />
    </nav>
  {/if}
</aside>
<Divider
  label={t('home-pane-between')}
  onmove={(dx) => (listPane.width = paneWidth(width, dx))}
  onreset={() => (listPane.width = PANE_WIDTH)}
/>

<ProjectActionsHost {actions} />

<style>
  .projects-pane {
    display: flex;
    flex-direction: column;
    flex: none;
    min-height: 0;
    background: var(--paper-sunken);
  }
  /* As high as the bar of the project beside it, so that their lines meet. */
  header {
    display: flex;
    align-items: center;
    gap: 2px;
    height: var(--bar-h);
    flex: none;
    padding: 0 6px 0 0;
    border-bottom: 1px solid var(--line);
  }
  .spring {
    flex: 1;
    min-width: 0;
  }
  .body {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 8px 6px 0;
    --list-over: 8px;
    --list-ground: var(--paper-sunken);
  }
  .body[hidden] {
    display: none;
  }
  .centre {
    display: flex;
    justify-content: center;
    padding: 30px 0;
  }
</style>
