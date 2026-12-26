<script lang="ts">
  /**
   * The path over a side with the references or the files: the chevron of the
   * three lists, that of this side first, and the way to the collection, the
   * folder or the type in view, each part of which is a place to go to. While
   * a file is read, its name stands last, and the part before it leads back to
   * the list.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import FileStack from '@lucide/svelte/icons/file-stack';
  import FileText from '@lucide/svelte/icons/file-text';
  import LibraryBig from '@lucide/svelte/icons/library-big';
  import { tick } from 'svelte';
  import type { ListSide } from '$lib/api/arrangement';
  import { files } from '$lib/files/store.svelte';
  import ListsMenu from '$lib/home/ListsMenu.svelte';
  import { t } from '$lib/i18n';
  import { library } from '$lib/references/library.svelte';
  import type { ListPlace } from '$lib/sides/sides.svelte';
  import { formatRoute } from '$lib/state/router.svelte';
  import { ancestors } from '$lib/ui/folders';
  import { tooltip } from '$lib/ui/tooltip';

  interface Props {
    spec: ListSide;
    /** Shows a project in this side, at its top or at an element of it. */
    onproject: (id: string, at?: string) => void;
    /** Shows a surface in this side. */
    onsurface: (id: string) => void;
    /** Shows the references or the files in this side, at a place in them. */
    onlist: (place: ListPlace) => void;
  }

  let { spec, onproject, onsurface, onlist }: Props = $props();

  interface Crumb {
    name: string;
    place: ListPlace;
  }

  const Icon = $derived(spec.kind === 'references' ? LibraryBig : FileStack);
  const crumbs = $derived.by((): Crumb[] => {
    if (spec.kind === 'references') {
      const way = ancestors(library.collections, spec.shown.collection).reverse();
      return [
        { name: t('home-list-references'), place: { view: 'library' } },
        ...way.map((id) => ({
          name: library.collection(id)?.name ?? '',
          place: { view: 'library', collection: id } as const,
        })),
      ];
    }
    const { folder, type } = spec.shown;
    return [
      { name: t('home-list-files'), place: { view: 'files' } },
      ...(type
        ? [{ name: t(`files-filter-${type}`), place: { view: 'files', type } as const }]
        : ancestors(files.folders, folder)
            .reverse()
            .map((id) => ({
              name: files.folder(id)?.name ?? '',
              place: { view: 'files', folder: id } as const,
            }))),
    ];
  });

  /** The file that is read, by its name. */
  const read = $derived(
    files.get(
      spec.kind === 'references'
        ? spec.shown.reading
        : spec.shown.viewing && spec.shown.selection.length === 1
          ? spec.shown.selection[0]
          : null,
    )?.name ?? (spec.kind === 'references' && spec.shown.reading ? t('viewer-file') : null),
  );

  $effect(() => {
    if (read && !files.loaded) void files.load();
  });

  let listsAt = $state<HTMLElement | null>(null);
  let nav = $state<HTMLElement>();

  /** Goes to a place; from a file that is read, the place it was read from is the list as it was. */
  function go(place: ListPlace) {
    const last = formatRoute(place) === formatRoute(crumbs[crumbs.length - 1].place);
    if (!read || !last) return onlist(place);
    if (spec.kind === 'references') spec.shown.reading = null;
    else spec.shown.viewing = false;
    const { key } = spec;
    void tick().then(() =>
      nav?.ownerDocument
        .querySelector<HTMLElement>(`[data-side-key="${key}"] [role="listbox"]`)
        ?.focus(),
    );
  }
</script>

<nav
  class="path"
  aria-label={t('project-where')}
  data-path
  data-list-path={spec.kind}
  bind:this={nav}
>
  <button
    type="button"
    class="all"
    data-path-all
    aria-haspopup="dialog"
    aria-expanded={!!listsAt}
    aria-label={t('home-lists')}
    use:tooltip={{ text: t('home-lists'), side: 'bottom' }}
    onclick={(e) => (listsAt = e.currentTarget)}
  >
    <ChevronDown size={14} />
  </button>
  {#each crumbs as c, i (formatRoute(c.place))}
    {@const last = i === crumbs.length - 1 && !read}
    {#if i}<span class="sep" aria-hidden="true">›</span>{/if}
    <button
      type="button"
      class="crumb"
      class:last
      data-crumb="place"
      data-crumb-last={last ? '' : undefined}
      aria-current={last ? 'location' : undefined}
      title={c.name}
      onclick={() => go(c.place)}
    >
      {#if !i}<Icon size={14} />{/if}
      <span class="name">{c.name}</span>
    </button>
  {/each}
  {#if read}
    <span class="sep" aria-hidden="true">›</span>
    <span class="crumb last" data-crumb="file" data-crumb-last title={read}>
      <FileText size={14} />
      <span class="name">{read}</span>
    </span>
  {/if}
  <ListsMenu
    anchor={listsAt}
    first={spec.kind}
    {onproject}
    {onsurface}
    {onlist}
    onclose={() => (listsAt = null)}
  />
</nav>

<style>
  .path {
    display: flex;
    align-items: center;
    gap: 2px;
    min-width: 0;
    width: 100%;
    height: 100%;
  }
  .all {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 26px;
    height: 26px;
    padding: 0;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-3);
    cursor: pointer;
  }
  .all:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .sep {
    flex: none;
    padding: 0 1px;
    color: var(--ink-4);
    font-size: var(--text-sm);
  }
  /* Where there is little room the way gives up room before its end does. */
  .crumb {
    display: inline-flex;
    align-items: center;
    flex: 0 4 auto;
    gap: 5px;
    min-width: 26px;
    height: 26px;
    padding: 0 5px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--text-sm);
    white-space: nowrap;
  }
  .crumb > :global(svg) {
    flex: none;
  }
  button.crumb {
    cursor: pointer;
  }
  button.crumb:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .crumb .name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .crumb.last {
    flex-shrink: 1;
    color: var(--ink);
    font-family: var(--font-text);
    font-size: 15px;
    font-weight: 600;
  }
</style>
