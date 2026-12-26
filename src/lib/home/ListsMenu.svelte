<script lang="ts">
  /**
   * The three lists over a side, under the chevron of its path: what is
   * chosen in one opens in that side, whatever it holds. The list of the
   * side's own kind is shown first. They only choose: the menus, the dragging
   * and the making of things are at the left of the window.
   */
  import type { ListPlace } from '$lib/sides/sides.svelte';
  import CollectionTree from '$lib/library/CollectionTree.svelte';
  import FolderTree from '$lib/files/view/FolderTree.svelte';
  import { projects } from '$lib/projects/projects.svelte';
  import type { ListName } from '$lib/sides/list.svelte';
  import { viewing } from '$lib/sides/viewing.svelte';
  import Popover from '$lib/ui/Popover.svelte';
  import { t } from '$lib/i18n';
  import ListNames from './ListNames.svelte';
  import { ProjectActions } from './project-actions.svelte';
  import ProjectList from './ProjectList.svelte';

  interface Props {
    /** Where it opens from; closed where it is nothing. */
    anchor: HTMLElement | null;
    /** The list of the side's own kind. */
    first: ListName;
    /** Where the list of documents is opened: at an element, or at a folder. */
    revealAt?: { project: string; element: string } | { folder: string };
    onproject: (id: string, at?: string) => void;
    onsurface: (id: string) => void;
    /** A collection, a folder or a type, or all of either. */
    onlist: (place: ListPlace) => void;
    onclose: () => void;
  }

  let { anchor, first, revealAt, onproject, onsurface, onlist, onclose }: Props = $props();

  /** The list chosen since it was opened; none yet shows the first. */
  let chosen = $state<ListName | null>(null);
  const which = $derived(chosen ?? first);
  const WIDTH = 340;
  // The list asks for the actions of its place; where it chooses, none of them is offered.
  const actions = new ProjectActions({ open: () => {} });

  function close() {
    chosen = null;
    onclose();
  }
  function open(place: ListPlace) {
    close();
    onlist(place);
  }

  $effect(() => {
    if (anchor && !projects.loaded) void projects.load();
  });
</script>

<Popover
  open={!!anchor}
  anchor={anchor ?? undefined}
  width={WIDTH}
  label={t('home-lists')}
  onclose={close}
>
  <div class="lists" data-path-tree>
    <ListNames value={which} width={WIDTH} onchange={(next) => (chosen = next)} />
    <div class="rows">
      {#if which === 'references'}
        <CollectionTree
          shown={viewing.collections}
          choosing
          onselect={(id) => open({ view: 'library', collection: id ?? undefined })}
        />
      {:else if which === 'files'}
        <FolderTree
          shown={viewing.folders}
          choosing
          onselect={(id) => open({ view: 'files', folder: id ?? undefined })}
          ontype={(type) => open({ view: 'files', type })}
        />
      {:else if projects.loaded}
        <ProjectList
          {actions}
          sides={viewing.sides}
          choose={(id, at) => {
            close();
            onproject(id, at);
          }}
          onsurface={(id) => {
            close();
            onsurface(id);
          }}
          surfaces
          {revealAt}
          focusField
        />
      {/if}
    </div>
  </div>
</Popover>

<style>
  .lists {
    display: flex;
    flex-direction: column;
    max-height: min(520px, 76vh);
  }
  .rows {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 4px 6px 0;
  }
</style>
