<script lang="ts">
  /**
   * The row of a snippet or a stack of Snippets in the list at the left
   * (`docs/plans/the-surface-filled-from-the-list.md`, part 1), under its
   * folder or its stack: what a line of a stack shows of it (`surface/line.ts`),
   * marked where it lies on the surface itself. Pressed, the page shows it
   * at the right; dragged, it is the one drag of snippets, a stack with all
   * it holds, onto the surface or anywhere else that takes it, with what
   * else is chosen among the rows where it is chosen (the rows say what,
   * `dragged`). A stack's
   * row unfolds to what it holds, and takes snippets and stacks dropped on
   * it, which go into it and lie on the surface no more. A snippet's row
   * takes nothing.
   */
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import { t } from '$lib/i18n';
  import { draggedSnippets } from '$lib/notebook/dragged';
  import { stackName } from '$lib/notebook/page.svelte';
  import type { SnippetTree } from '$lib/notebook/tree/snippets.svelte';
  import { cardLine, stackLine } from '$lib/surface/line';
  import LineShown from '$lib/surface/LineShown.svelte';
  import { dropTarget, startDrag, type DragPayload } from '$lib/ui/drag.svelte';
  import type { SnippetsRow } from './snippets-rows';

  type ThingRow = Extract<SnippetsRow, { kind: 'stack' | 'snippet' }>;

  interface Props {
    tree: SnippetTree;
    row: ThingRow;
    selected: boolean;
    /** It is chosen among the rows, alone or with others. */
    chosen: boolean;
    /** It is what the page shows at the right. */
    current: boolean;
    tabindex: number;
    /** How far it is drawn in. */
    indent: number;
    /** Pressed, with the keys held. */
    onpress: (event: MouseEvent) => void;
    /** What it is dragged as, with its own words beside the pointer where it goes alone. */
    dragged: (label: string) => DragPayload;
    /** A stack's row folded or unfolded. */
    ontoggle?: () => void;
    /** The menu of a stack's row; a snippet's row has none. */
    onmenu?: (event: MouseEvent) => void;
  }

  let {
    tree,
    row,
    selected,
    chosen,
    current,
    tabindex,
    indent,
    onpress,
    dragged,
    ontoggle,
    onmenu,
  }: Props = $props();

  const id = $derived(row.kind === 'stack' ? row.stack.id : row.snippet.id);
  const line = $derived(
    row.kind === 'stack'
      ? stackLine(row.stack.name, row.stack.count)
      : cardLine(row.snippet.name, row.snippet.pieces),
  );
  const holds = $derived(row.kind === 'stack' && row.holds);
  const open = $derived(row.kind === 'stack' && row.open);
  const label = $derived(
    row.kind === 'stack' ? stackName(row.stack) : line.words || t('project-untitled'),
  );
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<div
  class="row"
  class:stack={row.kind === 'stack'}
  class:chosen
  class:current
  role="treeitem"
  {tabindex}
  aria-selected={selected || chosen}
  data-chosen={chosen ? '' : undefined}
  aria-expanded={holds ? open : undefined}
  aria-current={current ? 'page' : undefined}
  data-current={current ? '' : undefined}
  data-row={row.key}
  data-row-kind="element"
  data-row-parent={row.parent}
  data-row-holds={holds ? '' : undefined}
  data-row-open={open ? '' : undefined}
  data-depth={row.depth}
  data-box-stack={row.kind === 'stack' ? id : undefined}
  data-box-snippet={row.kind === 'snippet' ? id : undefined}
  data-lies={row.lies ? '' : undefined}
  title={label}
  style:padding-left="{indent}px"
  use:dropTarget={row.kind === 'stack'
    ? {
        accepts: (p) => {
          const ids = draggedSnippets(p);
          return !!ids && !ids.includes(id);
        },
        ondrop: (e) => {
          const ids = draggedSnippets(e.payload);
          if (!ids) return;
          tree.checkpoint();
          tree.putInStack(ids, id);
          tree.checkpoint();
        },
      }
    : { accepts: () => false, ondrop: () => {} }}
  onclick={onpress}
  oncontextmenu={onmenu
    ? (e) => {
        e.preventDefault();
        onmenu(e);
      }
    : undefined}
  onpointerdown={(e) => startDrag(e, () => dragged(label))}
>
  <button
    type="button"
    class="fold"
    class:open
    class:hidden={!holds}
    tabindex="-1"
    aria-label={open ? t('home-fold') : t('home-unfold')}
    aria-expanded={holds ? open : undefined}
    onclick={(e) => {
      e.stopPropagation();
      ontoggle?.();
    }}
    onpointerdown={(e) => e.stopPropagation()}
  >
    <ChevronRight size={12} />
  </button>
  <LineShown {line} nameless={t('notebook-stack')} lies={row.lies} />
</div>

<style>
  .row {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    flex: none;
    padding-right: 6px;
    border-radius: var(--radius-s);
    color: var(--ink-3);
    font-size: var(--text-sm);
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
  .row.stack {
    color: var(--ink-2);
  }
  /* Chosen, alone or with others, as a row of Snippets' own list is. */
  .row.chosen {
    background: var(--accent-soft);
    color: var(--ink);
  }
  .row.current {
    background: var(--accent-soft);
    color: var(--accent-strong);
  }
  .fold {
    display: inline-flex;
    flex: none;
    width: 16px;
    height: 16px;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-4);
    cursor: pointer;
    transition: transform var(--fast) var(--ease);
  }
  .fold:hover {
    background: var(--paper-raised);
    color: var(--ink);
  }
  .fold.open {
    transform: rotate(90deg);
  }
  .fold.hidden {
    visibility: hidden;
  }
</style>
