<!--
  The outline of the element in view, beside any view of it: it and every
  element under it by its name, as deep as it stands, the one in view marked. A name is pressed to go there;
  what has something under it folds and opens by its chevron, or with the
  left and right arrows; the up and down arrows go through the names, and
  Alt with the arrows moves an element, as in the text and the diagram. An
  element is dragged by its name to another place among the names: a line
  shows where it would stand, as deep as the pointer has gone sideways, and
  the element it would stand under is marked. What is dragged is what the
  text and the diagram drag, so that elements go between the three.

  Several are selected as in the diagram: Ctrl and a click adds one or takes
  it away, Shift and a click, or the arrows, takes all between, and Escape lets
  go. What can be done to several in the diagram is then done to them here, by
  the same menu and keys, and dragged they go together. One by itself has the
  menu that it has in the view beside. The selection is the
  outline's own, as the element in view is marked for the text alone: the
  diagram beside it has one of its own.
-->
<script lang="ts">
  import { tick } from 'svelte';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import X from '@lucide/svelte/icons/x';
  import { t } from '$lib/i18n';
  import { whatTheyAre } from '$lib/document/window/what-they-are.svelte';
  import { numbering } from '$lib/figures/numbering.svelte';
  import { keyOf, keysFor } from '$lib/shell/keys.svelte';
  import {
    drag,
    dropTarget,
    startDrag,
    type DragPayload,
    type DropEvent,
  } from '$lib/ui/drag.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openContextMenu, openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import {
    addElement,
    canJoinElements,
    elementMenu,
    indent,
    joinChosen,
    outdent,
    putDragged,
    removeElements,
    shift,
    type ElementActions,
  } from '$lib/project/elements';
  import type { ElementsPayload } from '$lib/projects/elements-of';
  import { kindColour } from '$lib/project/model/kinds';
  import { kindLabel } from '$lib/project/model/parts';
  import PartWord from '$lib/project/PartWord.svelte';
  import type { Project } from '$lib/project/model/project.svelte';
  import { subtree, topmost } from '$lib/project/model/tree';
  import {
    canPaste,
    copyElements,
    cutElements,
    pasteElements,
    pastesUnderItself,
  } from '$lib/project/clipboard.svelte';
  import { notify, notifyOk } from '$lib/ui/toast.svelte';
  import {
    between,
    depthWanted,
    listed,
    outlineFolds,
    outlineIndent,
    outlinePlace,
    type OutlineItem,
  } from './outline';
  import { placeAt } from './layout';

  interface Props {
    project: Project;
    /** The element in view, whose branch is listed. */
    at: string;
    /**
     * The element whose document the numbers and the words that point are
     * of: the nearest typeset one at or over the element in view.
     */
    documentAt: string;
    items: OutlineItem[];
    /** The element in view: at the top of the text, or chosen. */
    current: string | null;
    ongo: (id: string) => void;
    /** Shows an element in the text, where it is written in. */
    ontext: (id: string) => void;
    /** The menu that one element has in the view beside; nothing where the view has no names of elements to press. */
    menuOf?: (id: string, row: HTMLElement) => MenuItem[];
    onclose: () => void;
    /** How wide it stands, in pixels. */
    width?: number;
    /** The project of the other side, where it shows another: its elements dragged here are carried across. */
    besideProject?: Project | null;
    /** The element whose row files from the desktop are held over: it lights up, and takes them. */
    filesOver?: string | null;
  }

  let {
    project,
    at,
    documentAt,
    items: all,
    current,
    ongo,
    ontext,
    menuOf,
    onclose,
    width = 240,
    besideProject = null,
    filesOver = null,
  }: Props = $props();

  const folded = $derived(outlineFolds(at));
  /** The items that are listed: not those under a folded one. */
  const items = $derived(listed(all, folded));
  /** The numbers of the headings as the document prints them. */
  const printed = $derived(numbering.of(project, documentAt));
  const numberOf = (id: string) => {
    const p = printed.byId.get(id);
    return p?.kind === 'part' ? p.number : null;
  };

  /** What each is in the document, while its pages or its properties are looked at. */
  const says = $derived(whatTheyAre(project));

  function fold(id: string, to?: boolean) {
    const now = folded.has(id);
    if (to === now) return;
    if (now) folded.delete(id);
    else folded.add(id);
  }

  let list = $state<HTMLOListElement>();

  // The one in view is kept in view here as well.
  $effect(() => {
    if (!current || !list) return;
    list
      .querySelector(`[data-outline="${CSS.escape(current)}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  });

  const rowOf = (id: string) =>
    list?.querySelector<HTMLElement>(`[data-outline="${CSS.escape(id)}"]`);
  function focusItem(id: string) {
    rowOf(id)?.focus();
  }

  // ---- several selected ----

  /** The elements selected here, by Ctrl or Shift; none while one has only gone to an element. */
  let selection = $state.raw<string[]>([]);
  /** The one that Shift takes all from: that which was gone to, or selected, last without it. */
  let from: string | null = null;
  /** Those of them that are listed, in their order: what is folded away, or gone, is not selected. */
  const selected = $derived.by(() => {
    if (!selection.length) return [];
    const those = new Set(selection);
    return items.map(({ id }) => id).filter((id) => those.has(id));
  });
  const isSelected = $derived(new Set(selected));

  /** Selects all from the one that was gone to last to another; with `adding`, besides those that are selected. */
  function selectTo(id: string, adding = false) {
    from ??= current;
    const all = between(
      items.map((item) => item.id),
      from,
      id,
    );
    selection = adding ? [...new Set([...selected, ...all])] : all;
  }

  function onclick(event: MouseEvent, id: string) {
    const adds = event.ctrlKey || event.metaKey;
    if (!adds && !event.shiftKey) {
      selection = [];
      from = id;
      ongo(id);
      return;
    }
    if (event.shiftKey) selectTo(id, adds);
    else {
      // The one gone to last is the first of several, where it is still marked.
      const before = selected.length || from !== current || !from ? selected : [from];
      selection = isSelected.has(id) ? selected.filter((one) => one !== id) : [...before, id];
      from = id;
    }
    // The keys that follow are of what is selected.
    focusItem(id);
  }

  const actions: ElementActions = {
    get at() {
      return at;
    },
    select: (ids) => {
      selection = ids.length > 1 ? ids : [];
      if (ids[0]) void tick().then(() => focusItem(ids[0]));
    },
    enter: (id) => ongo(id),
    copy: (ids) => hold(ids, false),
    cut: (ids) => hold(ids, true),
    paste: (id) => paste(id),
  };

  /** Holds elements, each with all under it, copied or cut, and says how many. */
  function hold(ids: string[], cut: boolean) {
    const n = cut ? cutElements(project, ids) : copyElements(project, ids);
    if (n) notifyOk(t(cut ? 'diagram-cut' : 'diagram-copied', { count: n }));
  }

  /** Pastes what is held under an element, at the end of what is under it. */
  function paste(id: string) {
    if (!canPaste(project)) return;
    if (pastesUnderItself(project, id)) return notify(t('project-pick-itself'));
    project.checkpoint();
    const made = pasteElements(project, { under: id });
    project.checkpoint();
    if (!made.length) return;
    fold(id, false);
    actions.select?.(made);
  }

  /** What a key does with those that are selected, as in the diagram. Whether it did something. */
  function pressed(event: KeyboardEvent): boolean {
    if (event.key === 'Escape') selection = [];
    else if (event.key === 'Delete' || event.key === 'Backspace') {
      if (removeElements(project, selected)) selection = [];
    } else if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey) {
      const key = keyOf(event);
      if (key === 'c') hold(selected, false);
      else if (key === 'x') hold(selected, true);
      else if (key === 'j' && canJoinElements(project, selected))
        joinChosen(project, selected, actions);
      else return false;
    } else return false;
    return true;
  }

  /** The menu of those that are selected, where an element is among them; else its own, as in the view beside. */
  function menuFor(id: string, row: HTMLElement): MenuItem[] {
    if (isSelected.has(id) && selected.length > 1)
      return elementMenu(project, selected, actions, row);
    if (menuOf) return menuOf(id, row);
    const add = (of: string, where: 'after' | 'under') => {
      const made = addElement(project, of, where);
      if (made) ontext(made);
    };
    return elementMenu(project, [id], { ...actions, edit: ontext, add }, row, 'other');
  }

  function onmenu(event: MouseEvent, id: string) {
    if (!isSelected.has(id)) selection = [];
    openContextMenu(event, menuFor(id, event.currentTarget as HTMLElement));
  }

  async function onkeydown(event: KeyboardEvent, i: number) {
    const id = items[i].id;
    // Alt+Shift and the arrows are the view's: in and out of an element.
    if (event.altKey && event.shiftKey) return;
    if (selected.length && pressed(event)) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (event.altKey && !event.shiftKey && event.key.startsWith('Arrow')) {
      event.preventDefault();
      event.stopPropagation();
      // One is moved by the keys, and several by the pointer, as in the diagram.
      if (selected.length > 1) return;
      const tree = project.tree(at);
      const moved =
        event.key === 'ArrowUp'
          ? shift(project, tree, id, -1)
          : event.key === 'ArrowDown'
            ? shift(project, tree, id, 1)
            : event.key === 'ArrowRight'
              ? indent(project, tree, id)
              : outdent(project, tree, id);
      if (moved) {
        await tick();
        focusItem(id);
      }
      return;
    }
    if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) {
      event.preventDefault();
      const row = event.currentTarget as HTMLElement;
      openMenu(row, menuFor(id, row));
      return;
    }
    // The left arrow folds, the right opens; on one that has nothing under it, they go up and down.
    const item = items[i];
    if (item.children > 0 && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      const wants = event.key === 'ArrowLeft';
      if (folded.has(item.id) !== wants) {
        event.preventDefault();
        fold(item.id, wants);
        return;
      }
    }
    const next =
      event.key === 'ArrowDown'
        ? items[i + 1]
        : event.key === 'ArrowUp'
          ? items[i - 1]
          : event.key === 'Home'
            ? items[0]
            : event.key === 'End'
              ? items[items.length - 1]
              : undefined;
    if (next) {
      event.preventDefault();
      if (event.shiftKey) {
        if (!selected.length) from = id;
        selectTo(next.id);
      } else {
        selection = [];
        from = next.id;
      }
      focusItem(next.id);
    }
  }

  // ---- dragging ----

  /** The room at each side of the rows, and the width of a chevron with what is after it: see the styles. */
  const SIDE = 6;
  const CHEVRON = 16;
  /** How near its upper or lower edge the list scrolls under what is dragged, and how far in each frame. */
  const EDGE = 28;
  const SCROLL = 6;

  /** Where what is dragged would go: under which element, at which place, and where the line is drawn. */
  interface Place {
    parent: string;
    index: number;
    top: number;
    left: number;
  }

  let place = $state<Place | null>(null);
  /** The drag that began here, while it lasts: where the pointer took the element, and how deep it stood. */
  let grabbed: { x: number; depth: number } | null = null;

  /** Whether what is dragged is elements the outline takes: the project's own, or those of the project beside. */
  function takes(data: ElementsPayload): boolean {
    return data.project === project || (!!besideProject && data.project === besideProject);
  }

  /** The elements of this project that are dragged, and all under them: no places for themselves. */
  const lifted = $derived.by(() => {
    const out = new Set<string>();
    const p = drag.payload;
    if (p?.kind !== 'elements') return out;
    const data = p.data as ElementsPayload;
    if (data.project !== project) return out;
    const tree = project.tree(at);
    for (const id of data.ids) for (const d of subtree(tree, id)) out.add(d);
    return out;
  });

  function ongrab(event: PointerEvent, item: OutlineItem) {
    // The element in view stays where it is; a chevron folds.
    if (item.id === at || (event.target as HTMLElement).closest('.chevron')) return;
    startDrag(
      event,
      () => {
        // Those that are selected go together, each with all under it, where the one taken is among them.
        const all = isSelected.has(item.id) ? selected.filter((id) => id !== at) : [item.id];
        const ids = topmost(project.tree(at), all);
        const data: ElementsPayload = { project, at, ids, grab: { x: 0, y: 0 } };
        grabbed = { x: event.clientX, depth: item.level };
        const name = project.node(item.id)?.title || t('project-untitled');
        return {
          kind: 'elements',
          data,
          label: ids.length === 1 ? name : t('project-elements', { count: ids.length }),
        };
      },
      () => (grabbed = null),
    );
  }

  /**
   * Where elements dragged would go, with the pointer where it is. Its
   * height says between which two rows; how far it has gone sideways says
   * how deep, among the depths that place allows. The choice is made in
   * `outline`; here the rows are measured.
   */
  function placeOf(payload: DragPayload, x: number, y: number): Place | null {
    if (!list || payload.kind !== 'elements') return null;
    const data = payload.data as ElementsPayload;
    const rows = [...list.querySelectorAll<HTMLElement>('[data-outline]')].filter(
      (row) => !lifted.has(row.dataset.outline!),
    );
    if (!rows.length) return null;
    const above = placeAt(y, rows.length, (i) => rows[i].getBoundingClientRect());
    const box = list.getBoundingClientRect();
    const wanted = depthWanted(x, grabbed, box.left + SIDE + outlineIndent(1) + CHEVRON);
    const chosen = outlinePlace(
      project,
      at,
      rows.map((row) => row.dataset.outline!),
      above,
      wanted,
      data.project === project ? data.ids : null,
    );
    if (!chosen) return null;
    return {
      parent: chosen.parent,
      index: chosen.index,
      top: Math.round(rows[above].getBoundingClientRect().bottom - box.top + list.scrollTop),
      left: SIDE + outlineIndent(chosen.depth),
    };
  }

  let scrolling = 0;

  /** Near its upper or lower edge, the list scrolls under what is dragged, for as long as it is held there. */
  function scrollNear(y: number | null) {
    cancelAnimationFrame(scrolling);
    scrolling = 0;
    if (y === null || !list) return;
    const box = list.getBoundingClientRect();
    const by = y < box.top + EDGE ? -1 : y > box.bottom - EDGE ? 1 : 0;
    if (!by) return;
    scrolling = requestAnimationFrame(() => {
      if (!list || !drag.payload) return;
      list.scrollTop += by * SCROLL;
      scrollNear(drag.y);
    });
  }

  function onover(event: DropEvent | null) {
    place = event ? placeOf(event.payload, event.x, event.y) : null;
    scrollNear(event ? event.y : null);
  }

  async function ondrop(event: DropEvent) {
    const to = placeOf(event.payload, event.x, event.y);
    place = null;
    if (!to) return;
    const made = putDragged(project, event.payload.data as ElementsPayload, to, event.copy);
    if (!made.length) return;
    // What it went under is opened here, so that it is seen where it stands.
    fold(to.parent, false);
    selection = made.length > 1 ? made : [];
    await tick();
    focusItem(made[0]);
  }
</script>

<aside
  class="outline"
  aria-label={t('text-outline')}
  data-window-part
  style:--outline-width="{width}px"
>
  <header>
    <h2>{t('text-outline')}</h2>
    <IconButton
      label={t('common-close')}
      shortcut={keysFor('text-outline')}
      size="sm"
      onclick={onclose}
    >
      <X size={14} />
    </IconButton>
  </header>
  <ol
    bind:this={list}
    use:dropTarget={{
      accepts: (p) => p.kind === 'elements' && takes(p.data as ElementsPayload),
      ondrop,
      onover,
    }}
    onscroll={() => {
      // The rows have moved under the pointer: by the wheel, or near an edge.
      if (place && drag.payload) place = placeOf(drag.payload, drag.x, drag.y);
    }}
  >
    {#if place && drag.payload}
      <!-- Where what is dragged would go: the line set in as deep as it would stand. -->
      <li
        class="drop-line"
        role="presentation"
        style:top="{place.top}px"
        style:left="{place.left}px"
      ></li>
    {/if}
    {#each items as item, i (item.id)}
      {@const node = project.nodes.get(item.id)}
      {@const number = numberOf(item.id)}
      {@const said = says?.(item.id)}
      <li>
        <button
          type="button"
          data-outline={item.id}
          class:chosen={item.id === current}
          class:selected={isSelected.has(item.id)}
          class:away={item.away}
          class:excluded={item.excluded}
          class:lifted={lifted.has(item.id)}
          class:into={(place?.parent === item.id && !!drag.payload) || filesOver === item.id}
          style:padding-left="{outlineIndent(item.level)}px"
          aria-current={item.id === current ? 'location' : undefined}
          aria-pressed={isSelected.has(item.id) || undefined}
          tabindex={item.id === current || (!current && i === 0) ? 0 : -1}
          onclick={(e) => onclick(e, item.id)}
          onkeydown={(e) => onkeydown(e, i)}
          oncontextmenu={(e) => onmenu(e, item.id)}
          onpointerdown={(e) => ongrab(e, item)}
        >
          {#if item.children > 0}
            <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
            <span
              class="chevron"
              role="button"
              tabindex="-1"
              aria-expanded={!folded.has(item.id)}
              aria-label={folded.has(item.id)
                ? t('text-outline-unfold')
                : t('text-outline-fold-sub')}
              onclick={(e) => {
                e.stopPropagation();
                fold(item.id);
              }}
            >
              {#if folded.has(item.id)}<ChevronRight size={12} />{:else}<ChevronDown
                  size={12}
                />{/if}
            </span>
          {:else}
            <span class="chevron none"></span>
          {/if}
          {#if node?.kind}
            <!-- A dot of its label of the writer's own, in its colour. -->
            {@const label = kindLabel(project, node.kind)}
            {#if label}
              <span class="dot" style:background={kindColour(label.colour).ink} title={label.name}
              ></span>
            {/if}
          {/if}
          {#if number}<span class="number">{number}</span>{/if}
          <span class="name truncate">{node?.title || t('project-untitled')}</span>
          {#if said}<PartWord
              {project}
              id={item.id}
              is={said.is}
              document={said.document}
              at="row"
            />{/if}
        </button>
      </li>
    {/each}
  </ol>
</aside>

<style>
  .outline {
    display: flex;
    flex-direction: column;
    width: var(--outline-width, 240px);
    flex: none;
    min-height: 0;
    border-right: 1px solid var(--line);
    background: var(--paper-sunken);
  }
  header {
    display: flex;
    align-items: center;
    height: 36px;
    flex: none;
    padding: 0 6px 0 14px;
  }
  h2 {
    flex: 1;
    margin: 0;
    color: var(--ink-3);
    font-size: var(--text-xs);
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  ol {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    margin: 0;
    padding: 0 6px 24px;
    list-style: none;
  }
  .drop-line {
    position: absolute;
    right: 6px;
    z-index: 1;
    height: 2px;
    margin-top: -1px;
    border-radius: 2px;
    background: var(--accent);
    pointer-events: none;
  }
  .drop-line::before {
    content: '';
    position: absolute;
    left: -3px;
    top: -2px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--accent);
  }
  button {
    display: flex;
    align-items: flex-start;
    width: 100%;
    padding-top: 4px;
    padding-bottom: 4px;
    padding-right: 8px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    font-size: var(--text-sm);
    text-align: left;
    cursor: pointer;
  }
  button:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  button.chosen {
    background: var(--accent-soft);
    color: var(--accent-strong);
    font-weight: 550;
  }
  button.away {
    color: var(--ink-4);
  }
  button.selected {
    background: var(--selection);
    color: var(--ink);
  }
  /* What is dragged, where it still stands; and the element it would go under. */
  button.lifted {
    opacity: 0.45;
  }
  button.into {
    box-shadow: inset 0 0 0 1px var(--accent);
  }
  button.excluded .name {
    text-decoration: line-through;
    text-decoration-color: var(--ink-4);
  }
  .name {
    flex: 1;
    min-width: 0;
  }
  .number {
    flex: none;
    margin-right: 0.35em;
    color: var(--ink-3);
    font-variant-numeric: tabular-nums;
  }
  .chevron {
    flex: none;
    display: inline-flex;
    width: 14px;
    height: 18px;
    margin-right: 2px;
    align-items: center;
    justify-content: center;
    border-radius: 3px;
    color: var(--ink-4);
  }
  .chevron:not(.none):hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .dot {
    flex: none;
    width: 8px;
    height: 8px;
    margin: 5px 6px 0 -2px;
    border-radius: 50%;
  }
</style>
