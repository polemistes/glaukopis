<script lang="ts">
  /**
   * The snippets of the notebook in a column, newest first (record 0101): each
   * a row of one height, its name or how it begins, the day it was made and
   * what it holds, and a small picture of the first picture it holds. Only
   * the rows in view are drawn, as in the library's list, so that thousands
   * stay quick. A press chooses, Shift and Ctrl select more; the arrows,
   * Home and End move; Delete deletes what is selected. What is selected
   * is dragged by its rows, onto a box (stage 2). A snippet taken in and not
   * yet looked at has a dot before its name (stage 4).
   */
  import ImageIcon from '@lucide/svelte/icons/image';
  import Paperclip from '@lucide/svelte/icons/paperclip';
  import Quote from '@lucide/svelte/icons/quote';
  import Thumb from '$lib/files/Thumb.svelte';
  import { t } from '$lib/i18n';
  import { keyOf } from '$lib/shell/keys.svelte';
  import { startDrag } from '$lib/ui/drag.svelte';
  import type { SnippetRecord } from './model/types';
  import { SNIPPETS_DRAGGED, rowOf, type SnippetSelection } from './page.svelte';

  interface Props {
    snippets: SnippetRecord[];
    selection: SnippetSelection;
    /** A snippet pressed: the writer chose it. */
    onpress?: (id: string) => void;
    /** Enter on the snippet chosen: to its text. */
    onopen?: (id: string) => void;
    ondelete?: (ids: string[]) => void;
    oncontext?: (event: MouseEvent, ids: string[]) => void;
  }

  let { snippets, selection, onpress, onopen, ondelete, oncontext }: Props = $props();

  const ROW = 60;
  const OVERSCAN = 6;

  let viewport = $state<HTMLDivElement>();
  let scrollTop = $state(0);
  let height = $state(600);

  const order = $derived(snippets.map((n) => n.id));
  const first = $derived(Math.max(0, Math.floor(scrollTop / ROW) - OVERSCAN));
  const last = $derived(
    Math.min(snippets.length, Math.ceil((scrollTop + height) / ROW) + OVERSCAN),
  );
  const visible = $derived(snippets.slice(first, last));
  const selected = $derived(new Set(selection.ids));

  $effect(() => {
    if (!viewport) return;
    const observer = new ResizeObserver(() => (height = viewport!.clientHeight || 600));
    observer.observe(viewport);
    return () => observer.disconnect();
  });

  function reveal(index: number) {
    if (!viewport || index < 0) return;
    const top = index * ROW;
    if (top < viewport.scrollTop) viewport.scrollTop = top;
    else if (top + ROW > viewport.scrollTop + viewport.clientHeight)
      viewport.scrollTop = top + ROW - viewport.clientHeight;
  }

  /** Brings a snippet into view. */
  export function scrollTo(id: string) {
    reveal(order.indexOf(id));
  }

  /** Gives the list the focus, for its keys. */
  export function focus() {
    viewport?.focus({ preventScroll: true });
  }

  /** A snippet of several selected, pressed alone: chosen alone once the press is a click, not a drag. */
  let pressedAlone: string | null = null;

  function onpointerdown(event: PointerEvent, id: string) {
    if (event.button !== 0) return;
    viewport?.focus({ preventScroll: true });
    const plain = !event.shiftKey && !event.ctrlKey && !event.metaKey;
    pressedAlone = plain && selection.has(id) && selection.ids.length > 1 ? id : null;
    if (!pressedAlone) selection.press(id, event, order);
    startDrag(event, () => {
      const ids = order.filter((x) => selection.has(x));
      if (!ids.length) return null;
      const one = ids.length === 1 ? snippets.find((n) => n.id === ids[0]) : undefined;
      const label = one
        ? rowOf(one).title || t('notebook-empty-note')
        : t('notebook-selected', { count: ids.length });
      return { kind: SNIPPETS_DRAGGED, data: ids, label };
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
    oncontext(
      event,
      order.filter((x) => selection.has(x)),
    );
  }

  function onkeydown(event: KeyboardEvent) {
    if (!snippets.length) return;
    // Ctrl+A by its letter, which is found on a Greek or a Russian keyboard too.
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && keyOf(event) === 'a') {
      selection.set(order);
      event.preventDefault();
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    switch (event.key) {
      case 'Enter':
        if (selection.single) onopen?.(selection.single);
        event.preventDefault();
        return;
      case 'Delete':
        if (selection.ids.length) ondelete?.(order.filter((x) => selection.has(x)));
        event.preventDefault();
        return;
      case 'Escape':
        if (selection.ids.length > 1 && selection.focused) {
          selection.only(selection.focused);
          event.preventDefault();
        }
        return;
    }
    const page = Math.max(1, Math.floor(height / ROW) - 1);
    const moved = selection.key(event.key, event.shiftKey, order, page);
    if (moved === null) return;
    event.preventDefault();
    reveal(order.indexOf(moved));
  }
</script>

<div
  bind:this={viewport}
  class="list"
  role="listbox"
  aria-label={t('notebook-notes')}
  aria-multiselectable="true"
  tabindex="0"
  data-notes
  onscroll={() => (scrollTop = viewport!.scrollTop)}
  {onkeydown}
>
  <div class="sizer" style:height="{snippets.length * ROW}px">
    <div class="window" style:transform="translateY({first * ROW}px)">
      {#each visible as snippet (snippet.id)}
        {@const row = rowOf(snippet)}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div
          class="row"
          class:selected={selected.has(snippet.id)}
          role="option"
          tabindex="-1"
          aria-selected={selected.has(snippet.id)}
          data-note={snippet.id}
          data-unseen={snippet.seen ? undefined : ''}
          style:height="{ROW}px"
          onpointerdown={(e) => onpointerdown(e, snippet.id)}
          onclick={() => onclick(snippet.id)}
          oncontextmenu={(e) => oncontextmenu(e, snippet.id)}
        >
          {#if !snippet.seen}
            <span class="unseen" title={t('notebook-unseen')}></span>
          {/if}
          <div class="text">
            <span class="title truncate" class:empty={row.empty}
              >{row.empty ? t('notebook-empty-note') : row.title}</span
            >
            <span class="under">
              <span class="day">{row.day}</span>
              {#if row.pictures}
                <span class="mark" title={t('notebook-holds-picture')}><ImageIcon size={12} /></span
                >
              {/if}
              {#if row.files}
                <span class="mark" title={t('notebook-holds-file')}><Paperclip size={12} /></span>
              {/if}
              {#if row.passages}
                <span class="mark" title={t('notebook-holds-passage')}><Quote size={12} /></span>
              {/if}
            </span>
          </div>
          {#if row.picture}
            <div class="thumb">
              <Thumb hash={row.picture.hash} extension={row.picture.extension} small />
            </div>
          {/if}
        </div>
      {/each}
    </div>
  </div>
</div>

<style>
  .list {
    height: 100%;
    overflow-y: auto;
    outline: none;
  }
  .sizer {
    position: relative;
  }
  .window {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
  }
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
  .list:focus-visible .row.selected {
    box-shadow: inset 2px 0 0 var(--accent);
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
  .under {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: var(--text-xs);
    color: var(--ink-3);
  }
  .day {
    font-variant-numeric: tabular-nums;
  }
  .mark {
    display: inline-flex;
    color: var(--ink-4);
  }
  .thumb {
    flex: none;
    width: 40px;
    height: 40px;
  }
</style>
