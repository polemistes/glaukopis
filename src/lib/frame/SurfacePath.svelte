<script lang="ts">
  /** The path over a side with a surface: the chevron of the three lists, the documents and the surfaces first, and its name. */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
  import type { SurfaceSide } from '$lib/api/arrangement';
  import ListsMenu from '$lib/home/ListsMenu.svelte';
  import { t } from '$lib/i18n';
  import { surfaces } from '$lib/projects/surfaces.svelte';
  import type { ListPlace } from '$lib/sides/sides.svelte';
  import { tooltip } from '$lib/ui/tooltip';

  interface Props {
    spec: SurfaceSide;
    /** Shows a project in this side, at its top or at an element of it. */
    onproject: (id: string, at?: string) => void;
    /** Shows a surface in this side. */
    onsurface: (id: string) => void;
    /** Shows the references or the files in this side, at a place in them. */
    onlist: (place: ListPlace) => void;
  }

  let { spec, onproject, onsurface, onlist }: Props = $props();

  const name = $derived(surfaces.of(spec.surface)?.name ?? '');
  let listsAt = $state<HTMLElement | null>(null);
</script>

<nav class="path" aria-label={t('project-where')} data-path data-surface-path={spec.surface}>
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
  <span class="crumb" data-crumb="surface" data-crumb-last title={name}>
    <LayoutDashboard size={14} />
    <span class="name">{name}</span>
  </span>
  <ListsMenu
    anchor={listsAt}
    first="documents"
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
  .crumb {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-width: 0;
    height: 26px;
    padding: 0 5px;
    color: var(--ink);
    font-family: var(--font-text);
    font-size: 15px;
    font-weight: 600;
    white-space: nowrap;
  }
  .crumb > :global(svg) {
    flex: none;
  }
  .crumb .name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
