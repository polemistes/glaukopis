<script lang="ts">
  /**
   * The snippets of the notebook in a column, newest first or by name
   * (record 0101): each a row of one height, its name, and under it the day
   * it was collected and the first words of a text, or the picture of an
   * image small at its right. Only
   * the rows in view are drawn (`ui/FixedRows.svelte`), so that thousands
   * stay quick. A press chooses, Shift and Ctrl select more; the arrows,
   * Home and End move; Delete deletes what is selected. What is selected
   * is dragged by its rows, onto a box (stage 2). A snippet taken in and not
   * yet looked at has a dot before its name (stage 4).
   *
   * Stacks (`docs/plans/snippets-and-stacks.md`, stage 2) stand among the
   * snippets as rows with their names and counts (`list-rows.ts`), opened
   * and closed where they stand by the arrow before them or the arrow keys,
   * what they hold under them set in; selected as snippets are, and opened
   * alone by two presses or Enter. In a list searched or filtered, a
   * snippet that lies in a stack says which.
   *
   * The list in the document pane of a project is this list too
   * (`SnippetsPanel.svelte`, stage 4): there it leaves the text being
   * written its cursor, and marks what has gone into the project.
   */
  import Check from '@lucide/svelte/icons/check';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Layers from '@lucide/svelte/icons/layers';
  import Thumb from '$lib/files/Thumb.svelte';
  import { t } from '$lib/i18n';
  import { keyOf } from '$lib/shell/keys.svelte';
  import { startDrag } from '$lib/ui/drag.svelte';
  import FixedRows from '$lib/ui/FixedRows.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import type { ListRow } from './list-rows';
  import type { SnippetRecord, StackRecord } from './model/types';
  import { snippetsDragged } from './dragged';
  import { rowOf, stackName, type SnippetSelection } from './page.svelte';

  interface Props {
    rows: ListRow[];
    selection: SnippetSelection;
    /** A snippet pressed: the writer chose it. */
    onpress?: (id: string) => void;
    /** Enter on the snippet chosen: to its text. */
    onopen?: (id: string) => void;
    /** Enter or two presses on a stack: opened alone. */
    onopenstack?: (id: string) => void;
    /** A stack opened or closed where it stands; none where stacks are not opened where they stand. */
    ontoggle?: (id: string, open: boolean) => void;
    /** A line before the row at this place, where something dragged would go. */
    line?: number | null;
    ondelete?: (ids: string[]) => void;
    oncontext?: (event: MouseEvent, ids: string[]) => void;
    /** A press leaves the focus where it is: the text being written keeps its cursor. */
    keepFocus?: boolean;
    /** Whether a snippet or a stack is to be marked as used, where something is. */
    used?: (of: SnippetRecord | StackRecord) => boolean;
  }

  let {
    rows,
    selection,
    onpress,
    onopen,
    onopenstack,
    ontoggle,
    line = null,
    ondelete,
    oncontext,
    keepFocus = false,
    used,
  }: Props = $props();

  const ROW = 60;
  /** How far a row is set in for each stack it lies in. */
  const STEP = 18;

  let list = $state<ReturnType<typeof FixedRows<ListRow>>>();
  let viewport = $state<HTMLDivElement>();

  const order = $derived(rows.map((r) => r.id));
  const selected = $derived(new Set(selection.ids));

  /** Brings a snippet or a stack into view. */
  export function scrollTo(id: string) {
    list?.reveal(order.indexOf(id));
  }

  /** Gives the list the focus, for its keys. */
  export function focus() {
    viewport?.focus({ preventScroll: true });
  }

  /** The place between two rows nearest a height of the window. */
  export function gapAt(clientY: number): number {
    return list?.gapAt(clientY) ?? 0;
  }

  /** What is selected, in the order the list has it. */
  function selectedInOrder(): string[] {
    return order.filter((x) => selection.has(x));
  }

  /** One of several selected, pressed alone: chosen alone once the press is a click, not a drag. */
  let pressedAlone: string | null = null;

  function titleOf(row: ListRow): string {
    if (row.kind === 'stack') return stackName(row.stack);
    return rowOf(row.snippet).title || t('notebook-empty-note');
  }

  function onpointerdown(event: PointerEvent, row: ListRow) {
    if (event.button !== 0) return;
    if (!keepFocus) viewport?.focus({ preventScroll: true });
    const id = row.id;
    const plain = !event.shiftKey && !event.ctrlKey && !event.metaKey;
    pressedAlone = plain && selection.has(id) && selection.ids.length > 1 ? id : null;
    if (!pressedAlone) selection.press(id, event, order);
    startDrag(event, () => {
      const ids = selectedInOrder();
      if (!ids.length) return null;
      const one = ids.length === 1 ? rows.find((r) => r.id === ids[0]) : undefined;
      const label = one ? titleOf(one) : t('notebook-selected', { count: ids.length });
      return snippetsDragged(ids, label);
    });
  }

  function onclick(id: string) {
    if (pressedAlone === id) selection.only(id);
    pressedAlone = null;
    onpress?.(id);
  }

  function oncontextmenu(event: MouseEvent, id: string) {
    if (!oncontext) return;
    event.preventDefault();
    if (!selection.has(id)) selection.only(id);
    oncontext(event, selectedInOrder());
  }

  function onkeydown(event: KeyboardEvent) {
    if (!rows.length) return;
    // Ctrl+A by its letter, which is found on a Greek or a Russian keyboard too.
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && keyOf(event) === 'a') {
      selection.set(order);
      event.preventDefault();
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const focused = selection.focused ? rows.find((r) => r.id === selection.focused) : undefined;
    switch (event.key) {
      case 'Enter':
        if (selection.single && focused?.kind === 'stack') onopenstack?.(selection.single);
        else if (selection.single) onopen?.(selection.single);
        event.preventDefault();
        return;
      case 'ArrowRight':
      case 'ArrowLeft':
        // A stack opens and closes where it stands.
        if (focused?.kind === 'stack' && !event.shiftKey) {
          const open = event.key === 'ArrowRight';
          if (focused.open !== open) ontoggle?.(focused.id, open);
          event.preventDefault();
        }
        return;
      case 'Delete':
        if (selection.ids.length) ondelete?.(selectedInOrder());
        event.preventDefault();
        return;
      case 'Escape':
        if (selection.ids.length > 1 && selection.focused) {
          selection.only(selection.focused);
          event.preventDefault();
        }
        return;
    }
    const moved = selection.key(event.key, event.shiftKey, order, list?.pageSize() ?? 10);
    if (moved === null) return;
    event.preventDefault();
    list?.reveal(order.indexOf(moved));
  }
</script>

{#snippet drawRow(row: ListRow)}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <div
    class="row"
    class:selected={selected.has(row.id)}
    class:stack={row.kind === 'stack'}
    role="option"
    tabindex="-1"
    aria-selected={selected.has(row.id)}
    data-note={row.kind === 'snippet' ? row.id : undefined}
    data-kind={row.kind === 'snippet' ? row.snippet.kind : undefined}
    data-stack-row={row.kind === 'stack' ? row.id : undefined}
    data-depth={row.depth}
    data-unseen={row.kind === 'snippet' && !row.snippet.seen ? '' : undefined}
    style:height="{ROW}px"
    style:padding-left="{14 + row.depth * STEP}px"
    onmousedown={(e) => keepFocus && e.preventDefault()}
    onpointerdown={(e) => onpointerdown(e, row)}
    onclick={() => onclick(row.id)}
    ondblclick={() => row.kind === 'stack' && onopenstack?.(row.id)}
    oncontextmenu={(e) => oncontextmenu(e, row.id)}
  >
    {#if row.kind === 'stack' && ontoggle}
      <button
        type="button"
        class="fold"
        tabindex="-1"
        aria-label={row.open ? t('notebook-stack-fold') : t('notebook-stack-unfold')}
        data-stack-toggle
        onpointerdown={(e) => e.stopPropagation()}
        onclick={(e) => {
          e.stopPropagation();
          ontoggle?.(row.id, !row.open);
        }}
        ondblclick={(e) => e.stopPropagation()}
      >
        {#if row.open}<ChevronDown size={14} />{:else}<ChevronRight size={14} />{/if}
      </button>
    {/if}
    {#if row.kind === 'stack'}
      <span class="sign"><Layers size={16} strokeWidth={1.7} /></span>
      <div class="text">
        <span class="title truncate" class:faint={!row.stack.name}>{stackName(row.stack)}</span>
        <span class="under">
          <span class="day" data-stack-count
            >{t('notebook-stack-count', { count: row.stack.count })}</span
          >
        </span>
      </div>
      {@render usedMark(row.stack)}
    {:else}
      {@const snippet = row.snippet}
      {@const facts = rowOf(snippet)}
      {#if !snippet.seen}
        <span class="unseen" title={t('notebook-unseen')}></span>
      {/if}
      <div class="text">
        <span class="title truncate" class:empty={facts.empty}
          >{facts.empty ? t('notebook-empty-note') : facts.title}</span
        >
        <span class="under">
          <span class="day">{facts.day}</span>
          {#if facts.line}
            <span class="line truncate" data-snippet-line>{facts.line}</span>
          {/if}
          {#if row.inStack}
            <span class="in-stack truncate" data-in-stack
              ><Layers size={11} />{t('notebook-in-stack', { name: stackName(row.inStack) })}</span
            >
          {/if}
        </span>
      </div>
      {@render usedMark(snippet)}
      {#if facts.picture}
        <div class="thumb">
          <Thumb hash={facts.picture.hash} extension={facts.picture.extension} small />
        </div>
      {/if}
    {/if}
  </div>
{/snippet}

{#snippet usedMark(of: SnippetRecord | StackRecord)}
  {#if used?.(of)}
    <span
      class="used"
      role="img"
      aria-label={t('notebook-pane-used')}
      data-used
      use:tooltip={t('notebook-pane-used')}
    >
      <Check size={13} strokeWidth={2.2} />
    </span>
  {/if}
{/snippet}

<FixedRows
  bind:this={list}
  bind:element={viewport}
  items={rows}
  rowHeight={ROW}
  {line}
  key={(row) => row.id}
  row={drawRow}
  role="listbox"
  aria-label={t('notebook-notes')}
  aria-multiselectable="true"
  tabindex={0}
  data-notes
  {onkeydown}
/>

<style>
  .row {
    position: relative;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 12px 0 14px;
    border-bottom: 1px solid var(--line);
    cursor: default;
  }
  .row:hover:not(.selected) {
    background: var(--paper-hover);
  }
  .row.selected {
    background: var(--accent-soft);
    border-bottom-color: transparent;
  }
  :global(.rows:focus-visible) .row.selected {
    box-shadow: inset 2px 0 0 var(--accent);
  }
  .row.stack {
    gap: 6px;
  }
  /* A snippet taken in and not yet looked at: a dot before its name. */
  .unseen {
    position: absolute;
    left: 4px;
    top: 50%;
    width: 7px;
    height: 7px;
    margin-top: -4px;
    border-radius: 50%;
    background: var(--accent);
  }
  .fold {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 20px;
    height: 20px;
    margin-left: -6px;
    padding: 0;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-3);
    cursor: pointer;
  }
  .fold:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .sign {
    display: inline-flex;
    flex: none;
    color: var(--ink-3);
    margin-right: 4px;
  }
  .text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .title {
    font-weight: 550;
    color: var(--ink);
  }
  .title.empty {
    font-weight: 400;
    font-style: italic;
    color: var(--ink-4);
  }
  .title.faint {
    color: var(--ink-3);
  }
  .under {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    font-size: var(--text-xs);
    color: var(--ink-3);
  }
  .day {
    flex: none;
    font-variant-numeric: tabular-nums;
  }
  .line {
    min-width: 0;
    color: var(--ink-2);
  }
  .in-stack {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    min-width: 0;
    color: var(--ink-3);
  }
  .used {
    display: inline-flex;
    flex: none;
    color: var(--accent);
  }
  .thumb {
    flex: none;
    width: 40px;
    height: 40px;
  }
</style>
