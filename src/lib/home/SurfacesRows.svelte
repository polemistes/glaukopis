<script lang="ts">
  /**
   * The surfaces in the list at the left (the plan
   * `docs/plans/the-inbox-and-surfaces.md`, stage 2): the row *Surfaces*,
   * first in the list, and under it, where it is unfolded (by hand, or at
   * the start where its menu says *Unfolded at start*, as a folder's does),
   * the surfaces by name. A press on a surface shows it in the window, as a
   * press on a document shows the document; those the sides show are marked.
   *
   * *New surface*, from the menu of the row, its +, and the menu at the head
   * of the list, names the new surface at once, in its row, and shows it. A
   * surface is renamed in its row, from its menu or by F2, and deleted from
   * its menu or by Delete, asked first; a deleted one is brought back from
   * *Deleted surfaces* in the menu of the row, as a deleted document is.
   * Each of these is undone as the changes of the list are.
   *
   * The keys are the list's (`list-keys.ts`): the list asks this of what its
   * keys name (`surfaces-rows.ts`).
   *
   * What a surface's row takes of what is dragged onto it, and what a drop
   * on it does, is said by whoever shows these rows (`takes`, `ondrop`):
   * laying things on a surface is no part of this.
   */
  import { onMount, tick, untrack } from 'svelte';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import LayoutDashboard from '@lucide/svelte/icons/layout-dashboard';
  import Pencil from '@lucide/svelte/icons/pencil';
  import Plus from '@lucide/svelte/icons/plus';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import {
    surfacePurge,
    surfaceTrash,
    type SurfaceInfo,
    type TrashedSurface,
  } from '$lib/api/surfaces';
  import { t } from '$lib/i18n';
  import { keysFor } from '$lib/shell/keys.svelte';
  import { router } from '$lib/state/router.svelte';
  import { settings } from '$lib/state/settings.svelte';
  import { deleteSurface, makeSurface, renameSurface } from '$lib/surfaces/changes';
  import { surfaces } from '$lib/projects/surfaces.svelte';
  import { dropTarget, type DragPayload, type DropEvent } from '$lib/ui/drag.svelte';
  import { openContextMenu, openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { notifyError } from '$lib/ui/toast.svelte';
  import { listUi } from '$lib/sides/list.svelte';
  import { openItems } from '$lib/sides/opening';
  import { sides } from '$lib/sides/sides.svelte';
  import { viewing } from '$lib/sides/viewing.svelte';
  import type { ListRow } from './list-keys';
  import { SURFACES_KEY, surfaceKey, surfacesKeyRows, surfacesThing } from './surfaces-rows';
  import TrashDialog from './TrashDialog.svelte';

  interface Props {
    /** The row selected in the list, by its key. */
    selected: string | null;
    /** Which row the Tab key comes to: 0 for that one, -1 for the others. */
    tabOf: (key: string) => number;
    /** Where the rows at the top begin, and how far each step deeper is drawn in. */
    left: number;
    step: number;
    /** A row pressed: the list selects it. */
    onselect: (key: string) => void;
    /** Whether the row of a surface, named by its id, takes what is dragged over it; nothing, where it is not said. */
    takes?: (payload: DragPayload, surface: string) => boolean;
    /** What a drop on the row of a surface does. */
    ondrop?: (event: DropEvent, surface: string) => void;
    /** Where the list only chooses, as over a side: what a surface that is chosen is told to. Without menus and the making of things. */
    choose?: (surface: string) => void;
  }

  let { selected, tabOf, left, step, onselect, takes, ondrop, choose }: Props = $props();

  const unfolded = $derived(listUi.surfacesUnfolded);
  /** Whether a side shows a surface: that with the focus, or the other. */
  const inFocus = (id: string) => viewing.surfaces.some((s) => s.id === id && s.focused);
  const inOther = (id: string) => viewing.surfaces.some((s) => s.id === id && !s.focused);

  onMount(() => {
    if (!surfaces.loaded) void surfaces.load();
  });

  function toggleSurfaces() {
    listUi.foldSurfaces(!unfolded);
  }

  /** Shows a surface in the window. */
  function show(id: string) {
    if (choose) choose(id);
    else router.go({ view: 'surface', surface: id });
  }

  // ---- naming in place ----

  /** The surface being named: by its id, or 'new' for one to be made. */
  let naming = $state<{ id: string | 'new' } | null>(null);
  let typed = $state('');
  let input = $state<HTMLInputElement>();

  async function nameInPlace(id: string | 'new', value: string, select = true) {
    listUi.foldSurfaces(true);
    naming = { id };
    typed = value;
    await tick();
    input?.focus();
    if (select) input?.select();
    else input?.setSelectionRange(value.length, value.length);
  }

  /** Begins a new surface, named in place after the others. */
  export function newSurface() {
    void nameInPlace('new', '');
  }

  // A new surface asked for from elsewhere, as by the menu at the head of the
  // list, is named here. It depends on how many times one was asked for.
  let asked = surfaces.newAsked;
  $effect(() => {
    const now = surfaces.newAsked;
    if (now === asked || choose) return;
    asked = now;
    untrack(newSurface);
  });

  /** What was typed is the name: of a new surface, which is made and shown, or of the one renamed. */
  async function commit() {
    if (!naming) return;
    const { id } = naming;
    const value = typed.replace(/\s+/g, ' ').trim();
    naming = null;
    if (id === 'new') {
      if (!value) return;
      try {
        const made = await makeSurface(value);
        onselect(surfaceKey(made.id));
        show(made.id);
      } catch (error) {
        notifyError(t('surfaces-make-failed'), error);
      }
      return;
    }
    const surface = surfaces.of(id);
    if (surface && value) {
      try {
        await renameSurface(surface, value);
      } catch (error) {
        notifyError(t('surfaces-rename-failed'), error);
      }
    }
    onselect(surfaceKey(id));
  }

  // ---- those deleted ----

  /** The surfaces in the trash, as last read. */
  let trash = $state.raw<TrashedSurface[]>([]);
  let showTrash = $state(false);

  async function readTrash() {
    try {
      trash = await surfaceTrash();
    } catch (error) {
      console.error('the deleted surfaces could not be read', error);
    }
  }

  // The trash is read again whenever a surface goes into it or comes out of it, here, by an undo or elsewhere.
  $effect(() => {
    void surfaces.trashed;
    untrack(() => void readTrash());
  });

  // ---- the menus ----

  function surfacesItems(): MenuItem[] {
    return [
      { label: t('surfaces-new'), icon: Plus, action: newSurface },
      {
        label: t('surfaces-deleted', { count: trash.length }),
        icon: Trash2,
        disabled: !trash.length,
        action: () => (showTrash = true),
      },
      { kind: 'separator' },
      { label: unfolded ? t('home-fold') : t('home-unfold'), action: toggleSurfaces },
      // As a folder says it of itself: folded at the start, where nothing else was said.
      {
        label: t('home-folder-open-at-start'),
        checked: settings.value.surfacesUnfolded,
        action: () => settings.set('surfacesUnfolded', !settings.value.surfacesUnfolded),
      },
    ];
  }

  function surfaceItems(s: SurfaceInfo): MenuItem[] {
    return [
      ...openItems(
        { view: 'surface', surface: s.id },
        inFocus(s.id) || inOther(s.id),
        () => show(s.id),
        viewing.there ? () => sides.surfaceBeside(s.id) : undefined,
      ),
      { kind: 'separator' },
      {
        label: t('common-rename'),
        icon: Pencil,
        shortcut: keysFor('tree-rename'),
        action: () => void nameInPlace(s.id, s.name),
      },
      {
        label: t('common-delete'),
        icon: Trash2,
        danger: true,
        shortcut: keysFor('tree-delete'),
        action: () => void deleteSurface(s),
      },
    ];
  }

  // ---- what the keys of the list ask of these rows ----

  /** Whether a key of the list is one of these rows. */
  export function owns(key: string): boolean {
    return surfacesThing(key) !== null;
  }

  /** These rows as the keys of the list go about them, top to bottom. */
  export function keyRows(): ListRow[] {
    return surfacesKeyRows(
      surfaces.list.map((s) => s.id),
      unfolded,
    );
  }

  const surfaceOf = (key: string) => {
    const thing = surfacesThing(key);
    return thing?.kind === 'surface' ? surfaces.of(thing.id) : undefined;
  };

  /** Folds or unfolds what is under the row *Surfaces*. */
  export function toggle(key: string) {
    if (surfacesThing(key)?.kind === 'surfaces') toggleSurfaces();
  }

  /** What a press on a row does: the row *Surfaces* folds and unfolds, a surface is shown. */
  export function open(key: string) {
    const thing = surfacesThing(key);
    if (thing?.kind === 'surfaces') toggleSurfaces();
    else if (thing) show(thing.id);
  }

  export function rename(key: string, startingWith?: string) {
    const s = choose ? undefined : surfaceOf(key);
    if (s) void nameInPlace(s.id, startingWith ?? s.name, startingWith === undefined);
  }

  export function remove(key: string) {
    const s = choose ? undefined : surfaceOf(key);
    if (s) void deleteSurface(s);
  }

  /** The menu of a row, opened at it. */
  export function menu(key: string, at: HTMLElement) {
    if (choose) return;
    const s = surfaceOf(key);
    const items = s ? surfaceItems(s) : key === SURFACES_KEY ? surfacesItems() : null;
    if (items) openMenu(at, items, { align: 'start' });
  }
</script>

{#snippet nameField()}
  <div class="row naming" style:padding-left="{left + step}px">
    <span class="fold"></span>
    <LayoutDashboard size={14} strokeWidth={1.6} />
    <input
      bind:this={input}
      bind:value={typed}
      placeholder={t('surfaces-name')}
      aria-label={t('surfaces-name')}
      spellcheck="false"
      data-naming
      onblur={() => void commit()}
      onkeydown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          void commit();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          const was = naming?.id;
          naming = null;
          if (was && was !== 'new') onselect(surfaceKey(was));
        }
        e.stopPropagation();
      }}
    />
  </div>
{/snippet}

<!-- svelte-ignore a11y_click_events_have_key_events -->
<div
  class="row surfaces"
  class:shown={viewing.surfaces.length > 0 && !unfolded}
  role="treeitem"
  tabindex={tabOf(SURFACES_KEY)}
  aria-selected={selected === SURFACES_KEY}
  aria-expanded={unfolded}
  data-row={SURFACES_KEY}
  data-depth={0}
  data-surfaces-row
  style:padding-left="{left}px"
  onclick={() => {
    onselect(SURFACES_KEY);
    toggleSurfaces();
  }}
  oncontextmenu={(e) => (choose ? e.preventDefault() : openContextMenu(e, surfacesItems()))}
>
  <!-- As a folder: no arrow where there is nothing to unfold. -->
  <span class="twisty" class:open={unfolded} class:hidden={!surfaces.list.length && !naming}>
    <ChevronRight size={13} />
  </span>
  <LayoutDashboard size={15} strokeWidth={1.6} />
  <span class="name truncate">{t('surfaces-title')}</span>
  {#if !choose}
    <button
      type="button"
      class="row-menu"
      tabindex="-1"
      aria-label={t('surfaces-new')}
      title={t('surfaces-new')}
      data-new-surface
      onclick={(e) => {
        e.stopPropagation();
        newSurface();
      }}
      onpointerdown={(e) => e.stopPropagation()}
    >
      <Plus size={15} />
    </button>
  {/if}
</div>

{#if unfolded}
  <div class="tree" data-surfaces>
    {#each surfaces.list as s (s.id)}
      {@const key = surfaceKey(s.id)}
      {#if naming?.id === s.id}
        {@render nameField()}
      {:else}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div
          class="row surface"
          class:current={inFocus(s.id)}
          class:other={inOther(s.id)}
          role="treeitem"
          tabindex={tabOf(key)}
          aria-selected={selected === key}
          aria-current={inFocus(s.id) ? 'page' : undefined}
          data-row={key}
          data-depth={1}
          data-surface-row={s.id}
          data-current={inFocus(s.id) ? '' : undefined}
          data-shown={inOther(s.id) ? '' : undefined}
          title={s.name}
          style:padding-left="{left + step}px"
          onclick={() => {
            onselect(key);
            show(s.id);
          }}
          oncontextmenu={(e) => (choose ? e.preventDefault() : openContextMenu(e, surfaceItems(s)))}
          use:dropTarget={{
            accepts: (payload) => takes?.(payload, s.id) ?? false,
            ondrop: (event) => ondrop?.(event, s.id),
          }}
        >
          <span class="fold"></span>
          <LayoutDashboard size={14} strokeWidth={1.6} />
          <span class="name serif truncate">{s.name}</span>
          {#if !choose}
            <button
              type="button"
              class="row-menu"
              tabindex="-1"
              aria-label={t('home-more-for', { name: s.name })}
              onclick={(e) => {
                e.stopPropagation();
                openMenu(e.currentTarget, surfaceItems(s), { align: 'end' });
              }}
              onpointerdown={(e) => e.stopPropagation()}
            >
              <Ellipsis size={15} />
            </button>
          {/if}
        </div>
      {/if}
    {/each}
    {#if naming?.id === 'new'}
      {@render nameField()}
    {/if}
  </div>
{/if}

{#if showTrash}
  <TrashDialog
    {trash}
    of={{
      title: t('surfaces-trash-title'),
      restore: (entry) => surfaces.restore(entry),
      restored: (name) => t('surfaces-restored', { name }),
      restoreFailed: t('surfaces-restore-failed'),
      purge: surfacePurge,
      purgeMessage: t('surfaces-purge-message'),
      purgeFailed: t('surfaces-purge-failed'),
    }}
    onchange={async () => {
      await readTrash();
      if (!trash.length) showTrash = false;
    }}
    onclose={() => (showTrash = false)}
  />
{/if}

<style>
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
  .row:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .row:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -2px;
  }
  .row:global([data-drop-over]) {
    background: var(--accent-soft);
    box-shadow: inset 0 0 0 1.5px var(--accent);
  }
  .name {
    flex: 1;
    min-width: 0;
    font-size: var(--text-sm);
  }
  .row.surfaces .name {
    font-weight: 500;
  }
  .row.surface .name {
    color: var(--ink);
    font-size: var(--text-md);
  }
  /* Where the fold of a document stands in its row: a surface holds nothing to unfold, and stands as far in as a document does. */
  .fold {
    flex: none;
    width: 16px;
    height: 16px;
  }
  /* The surface shown, as the list marks the document in view. */
  .row.current {
    background: var(--accent-soft);
  }
  .row.current .name {
    color: var(--accent-strong);
    font-weight: 550;
  }
  /* That of the other side, and the row that is folded over one that is shown: marked quietly, as the document of the other side is. */
  .row.surface.other,
  .row.surfaces.shown {
    box-shadow: inset 2px 0 0 var(--accent);
  }
  .tree {
    display: flex;
    flex-direction: column;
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
  .naming {
    cursor: text;
    background: var(--paper-raised);
    box-shadow: inset 0 0 0 1.5px var(--accent);
  }
  .naming input {
    flex: 1;
    min-width: 0;
    border: none;
    background: transparent;
    outline: none;
    color: var(--ink);
    font: inherit;
    font-size: var(--text-md);
  }
  .row-menu {
    display: inline-flex;
    flex: none;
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
</style>
