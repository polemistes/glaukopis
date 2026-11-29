<script lang="ts">
  /**
   * An element with elements under it, as a column on a surface (records
   * 0126 and 0143; one column for every tree from stage 8 of
   * `docs/plans/a-general-writing-program.md`): a frame as high as what it
   * holds, with its head at the top (its name, how many it holds at every
   * depth, the fold, its menu). The cards in it, and the columns set in it,
   * are drawn by the surface over the frame, where `layout.ts` lays them.
   * Folded, or holding more than `LONG`, it is its head alone, and a long one
   * has no fold to open it by: two presses on its head open it. Its head and
   * its frame drag it whole; what a press means is the surface's.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import Layers from '@lucide/svelte/icons/layers';
  import { languages, t } from '$lib/i18n';
  import { HEAD, type LaidColumn, type Point } from './layout';

  interface Props {
    id: string;
    /** What it is called: its name, or what the surface calls one without. */
    name: string;
    /** Whether it has a name of its own. */
    named: boolean;
    column: LaidColumn;
    /** Where its top left corner is shown: while it is moved, not yet as kept. */
    at: Point;
    /** How wide it is shown: while it is made wider, not yet as kept. */
    width: number;
    selected: boolean;
    /** An association being drawn would end here. */
    target: boolean;
    moving: boolean;
    /** It stands in the row of what has not been placed. */
    inRow?: boolean;
    onpress: (event: PointerEvent, id: string) => void;
    /** Two presses on its head: opened. */
    onopen: (id: string) => void;
    onfold: (id: string, folded: boolean) => void;
    onmenu: (event: MouseEvent, id: string) => void;
    onlinkstart: (event: PointerEvent, id: string) => void;
    /** Its right edge pressed, to be made wider or narrower: only a column on the surface itself. */
    onresize?: (event: PointerEvent, id: string) => void;
    onusual?: (id: string) => void;
  }

  let {
    id,
    name,
    named,
    column,
    at,
    width,
    selected,
    target,
    moving,
    inRow = false,
    onpress,
    onopen,
    onfold,
    onmenu,
    onlinkstart,
    onresize,
    onusual,
  }: Props = $props();
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
<div
  class="stack"
  class:folded={column.folded}
  class:selected
  class:target
  class:moving
  class:inner={column.depth > 0}
  role="option"
  aria-selected={selected}
  aria-label={name}
  data-stack-column={id}
  data-column={id}
  data-row={inRow ? '' : undefined}
  data-unplaced={inRow ? id : undefined}
  data-unplaced-stack={inRow ? '' : undefined}
  data-depth={column.depth}
  data-folded={column.folded ? '' : undefined}
  style:transform="translate({at.x}px, {at.y}px)"
  style:width="{width}px"
  style:height="{column.height}px"
  style:--head="{HEAD}px"
  onpointerdown={(e) => onpress(e, id)}
  oncontextmenu={(e) => {
    e.preventDefault();
    e.stopPropagation();
    onmenu(e, id);
  }}
>
  <div
    class="head"
    role="presentation"
    data-stack-head={id}
    ondblclick={(e) => {
      e.stopPropagation();
      onopen(id);
    }}
  >
    {#if column.long}
      <span class="sign"><Layers size={14} strokeWidth={1.7} /></span>
    {:else}
      <button
        type="button"
        class="fold"
        aria-label={column.folded ? t('surface-unfold') : t('surface-fold')}
        aria-expanded={!column.folded}
        data-stack-fold
        onpointerdown={(e) => e.stopPropagation()}
        onclick={(e) => {
          e.stopPropagation();
          onfold(id, !column.folded);
        }}
      >
        {#if column.folded}<ChevronRight size={14} />{:else}<ChevronDown size={14} />{/if}
      </button>
    {/if}
    <span class="name truncate" class:faint={!named}>{name}</span>
    <span class="count" data-stack-count>{column.count.toLocaleString(languages.current)}</span>
    <button
      type="button"
      class="menu"
      aria-label={t('surface-menu')}
      data-stack-menu
      onpointerdown={(e) => e.stopPropagation()}
      onclick={(e) => {
        e.stopPropagation();
        onmenu(e, id);
      }}
    >
      <Ellipsis size={14} />
    </button>
  </div>
  {#if onresize}
    <span
      class="edge"
      role="presentation"
      data-stack-edge
      onpointerdown={(e) => {
        e.stopPropagation();
        onresize(e, id);
      }}
      ondblclick={(e) => {
        e.stopPropagation();
        onusual?.(id);
      }}
    ></span>
  {/if}
  <span
    class="link-handle"
    role="presentation"
    title={t('surface-link-handle')}
    data-link-handle
    onpointerdown={(e) => {
      e.stopPropagation();
      onlinkstart(e, id);
    }}
  ></span>
</div>

<style>
  .stack {
    position: absolute;
    left: 0;
    top: 0;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-m);
    background: color-mix(in srgb, var(--paper-sunken) 85%, transparent);
    box-shadow: var(--shadow-1);
    user-select: none;
    cursor: default;
  }
  .stack.inner {
    box-shadow: none;
  }
  .stack.selected {
    border-color: var(--accent);
    box-shadow:
      0 0 0 1px var(--accent),
      var(--shadow-1);
  }
  .stack.target {
    border-color: var(--gold);
    box-shadow:
      0 0 0 2px var(--gold),
      var(--shadow-1);
  }
  .stack.moving {
    z-index: 5;
    box-shadow: var(--shadow-2);
    cursor: grabbing;
  }
  .stack.folded {
    background: var(--paper-raised);
  }
  .head {
    display: flex;
    align-items: center;
    gap: 6px;
    height: var(--head);
    padding: 0 6px 0 6px;
    box-sizing: border-box;
  }
  .sign,
  .fold,
  .menu {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 22px;
    height: 22px;
    padding: 0;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-3);
  }
  .fold,
  .menu {
    cursor: pointer;
  }
  .fold:hover,
  .menu:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .name {
    flex: 1;
    min-width: 0;
    font-weight: 600;
    color: var(--ink);
  }
  .name.faint {
    font-weight: 500;
    color: var(--ink-3);
  }
  .count {
    flex: none;
    font-size: var(--text-xs);
    color: var(--ink-4);
    font-variant-numeric: tabular-nums;
  }
  .edge {
    position: absolute;
    top: 0;
    right: -5px;
    bottom: 8px;
    width: 10px;
    cursor: ew-resize;
  }
  .link-handle {
    position: absolute;
    bottom: -6px;
    left: 50%;
    width: 11px;
    height: 11px;
    margin-left: -5.5px;
    border-radius: 50%;
    border: 2px solid var(--paper-raised);
    background: var(--gold);
    cursor: crosshair;
    opacity: 0;
    transform: scale(0.6);
    transition:
      opacity var(--fast) var(--ease),
      transform var(--fast) var(--ease);
  }
  .head:hover ~ .link-handle,
  .stack.selected > .link-handle {
    opacity: 1;
    transform: scale(1);
  }
  .link-handle:hover {
    opacity: 1;
    transform: scale(1.35) !important;
  }
  .stack.moving .link-handle {
    opacity: 0;
  }
</style>
