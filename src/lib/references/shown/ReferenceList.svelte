<script lang="ts">
  import type { Summary } from '$lib/api/library';
  import { t } from '$lib/i18n';
  import { FILES_DRAGGED } from '$lib/files/store.svelte';
  import { dropTarget, startDrag } from '$lib/ui/drag.svelte';
  import { copyReferences } from '../copying';
  import { shortLabel } from '../format';
  import ReferenceRow from './ReferenceRow.svelte';
  import { keyOf } from '$lib/shell/keys.svelte';

  interface Props {
    entries: Summary[];
    /** Ids of the selected entries, in the order they were selected. */
    selection: string[];
    compact?: boolean;
    onopen?: (entry: Summary) => void;
    oncontext?: (event: MouseEvent, entries: Summary[]) => void;
    ondelete?: (entries: Summary[]) => void;
    label?: string;
    /** Where the list keeps how far it was scrolled, to be scrolled so again when it is made anew. */
    scroll?: { top: number };
    /** Files from the list of files dropped on a reference: given to it. Where it is not said, none are taken. */
    ongive?: (entry: Summary, files: string[]) => void;
  }

  let {
    entries,
    selection = $bindable(),
    compact = false,
    onopen,
    oncontext,
    ondelete,
    label,
    scroll,
    ongive,
  }: Props = $props();

  const uid = $props.id();
  const ROW = 56;
  const OVERSCAN = 6;

  let viewport = $state<HTMLDivElement>();
  let scrollTop = $state(0);
  let height = $state(600);
  /** Where a range selected with Shift begins. */
  let anchor = $state<string | null>(null);

  const selected = $derived(new Set(selection));
  const first = $derived(Math.max(0, Math.floor(scrollTop / ROW) - OVERSCAN));
  const last = $derived(Math.min(entries.length, Math.ceil((scrollTop + height) / ROW) + OVERSCAN));
  const visible = $derived(entries.slice(first, last));
  const focused = $derived(selection.length ? selection[selection.length - 1] : null);

  $effect(() => {
    if (!viewport) return;
    if (scroll?.top) {
      viewport.scrollTop = scroll.top;
      scrollTop = viewport.scrollTop; // as far as the list reaches
    }
    const observer = new ResizeObserver(() => (height = viewport!.clientHeight));
    observer.observe(viewport);
    return () => observer.disconnect();
  });

  function indexOf(id: string | null): number {
    return id ? entries.findIndex((e) => e.id === id) : -1;
  }

  function reveal(index: number) {
    if (!viewport) return;
    const top = index * ROW;
    if (top < viewport.scrollTop) viewport.scrollTop = top;
    else if (top + ROW > viewport.scrollTop + viewport.clientHeight) {
      viewport.scrollTop = top + ROW - viewport.clientHeight;
    }
  }

  function range(a: number, b: number): string[] {
    const [lo, hi] = a < b ? [a, b] : [b, a];
    const ids = entries.slice(lo, hi + 1).map((e) => e.id);
    return a < b ? ids : ids.reverse();
  }

  function select(
    entry: Summary,
    event: { shiftKey: boolean; ctrlKey: boolean; metaKey: boolean },
  ) {
    if (event.shiftKey && anchor) {
      const a = indexOf(anchor);
      const b = indexOf(entry.id);
      if (a >= 0 && b >= 0) {
        selection = range(a, b);
        return;
      }
    }
    if (event.ctrlKey || event.metaKey) {
      selection = selected.has(entry.id)
        ? selection.filter((id) => id !== entry.id)
        : [...selection, entry.id];
      anchor = entry.id;
      return;
    }
    selection = [entry.id];
    anchor = entry.id;
  }

  function onpointerdown(event: PointerEvent, entry: Summary) {
    if (event.button !== 0) return;
    viewport?.focus({ preventScroll: true });
    // Pressing on something selected may begin a drag of the whole selection,
    // so the selection is narrowed only when the button is released.
    const wasSelected =
      selected.has(entry.id) && !event.shiftKey && !event.ctrlKey && !event.metaKey;
    if (!wasSelected) select(entry, event);
    let dragged = false;
    startDrag(
      event,
      () => {
        dragged = true;
        const ids = selection.filter((id) => entries.some((e) => e.id === id));
        if (!ids.length) return null;
        return {
          kind: 'references',
          data: ids,
          label: ids.length === 1 ? shortLabel(entry) : t('library-count', { count: ids.length }),
        };
      },
      () => {},
    );
    if (wasSelected) {
      const up = () => {
        if (!dragged) select(entry, event);
      };
      window.addEventListener('pointerup', up, { once: true });
    }
  }

  function oncontextmenu(event: MouseEvent, entry: Summary) {
    if (!oncontext) return;
    event.preventDefault();
    if (!selected.has(entry.id)) {
      selection = [entry.id];
      anchor = entry.id;
    }
    const chosen = entries.filter((e) => selection.includes(e.id) || e.id === entry.id);
    oncontext(event, chosen);
  }

  function onkeydown(event: KeyboardEvent) {
    if (!entries.length) return;
    // The note of the row is opened from its button; the keys that go through the list are the list's there too.
    if ((event.target as HTMLElement).closest('button')) {
      if (!/^(Arrow(Up|Down)|Page|Home$|End$)/.test(event.key)) return;
      viewport?.focus({ preventScroll: true });
    }
    const current = indexOf(focused);
    let next = current;
    const page = Math.max(1, Math.floor(height / ROW) - 1);
    // Ctrl+A by its letter, which is found on a Greek or a Russian keyboard too.
    if ((event.ctrlKey || event.metaKey) && keyOf(event) === 'a') {
      selection = entries.map((e) => e.id);
      event.preventDefault();
      return;
    }
    // Ctrl+C copies those selected, as the usual reference style writes them, in the order they are listed.
    if (
      (event.ctrlKey || event.metaKey) &&
      !event.shiftKey &&
      !event.altKey &&
      keyOf(event) === 'c'
    ) {
      const ids = entries.filter((e) => selected.has(e.id)).map((e) => e.id);
      if (!ids.length) return;
      event.preventDefault();
      void copyReferences(ids);
      return;
    }
    switch (event.key) {
      case 'ArrowDown':
        next = Math.min(entries.length - 1, current + 1);
        break;
      case 'ArrowUp':
        next = current < 0 ? 0 : Math.max(0, current - 1);
        break;
      case 'PageDown':
        next = Math.min(entries.length - 1, Math.max(0, current) + page);
        break;
      case 'PageUp':
        next = Math.max(0, current - page);
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = entries.length - 1;
        break;
      case 'Enter':
        if (current >= 0) onopen?.(entries[current]);
        event.preventDefault();
        return;
      case 'Delete':
        if (selection.length) ondelete?.(entries.filter((e) => selected.has(e.id)));
        event.preventDefault();
        return;
      case 'Escape':
        if (selection.length > 1 && focused) {
          selection = [focused];
          event.preventDefault();
        }
        return;
      default:
        return;
    }
    event.preventDefault();
    if (next < 0) return;
    if (event.shiftKey && anchor) {
      const a = indexOf(anchor);
      selection = range(a >= 0 ? a : next, next);
    } else {
      selection = [entries[next].id];
      anchor = entries[next].id;
    }
    reveal(next);
  }

  /** Brings an entry into view; used when a new entry has been added. */
  export function scrollTo(id: string) {
    const i = indexOf(id);
    if (i >= 0) reveal(i);
  }
</script>

<div
  bind:this={viewport}
  class="list"
  role="listbox"
  aria-label={label ?? t('library-references')}
  aria-multiselectable="true"
  aria-activedescendant={focused && visible.some((e) => e.id === focused)
    ? `${uid}-${focused}`
    : undefined}
  tabindex="0"
  onscroll={() => {
    scrollTop = viewport!.scrollTop;
    if (scroll) scroll.top = scrollTop;
  }}
  onfocusin={(e) => {
    // A row that is pressed is not left with the focus: it goes as it is scrolled away, and the keys with it.
    if ((e.target as HTMLElement).getAttribute('role') === 'option')
      viewport?.focus({ preventScroll: true });
  }}
  {onkeydown}
>
  <div class="sizer" style:height="{entries.length * ROW}px">
    <div class="window" style:transform="translateY({first * ROW}px)">
      {#each visible as entry (entry.id)}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div
          id="{uid}-{entry.id}"
          class="item"
          role="option"
          tabindex="-1"
          aria-selected={selected.has(entry.id)}
          data-id={entry.id}
          style:height="{ROW}px"
          onpointerdown={(e) => onpointerdown(e, entry)}
          ondblclick={() => onopen?.(entry)}
          oncontextmenu={(e) => oncontextmenu(e, entry)}
          use:dropTarget={{
            disabled: !ongive,
            accepts: [FILES_DRAGGED],
            ondrop: (e) => ongive?.(entry, e.payload.data as string[]),
          }}
        >
          <ReferenceRow {entry} selected={selected.has(entry.id)} {compact} />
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
  .item:global([data-drop-over]) {
    box-shadow: inset 0 0 0 2px var(--accent);
  }
  .item:hover :global(.row:not(.selected)) {
    background: var(--paper-hover);
  }
  /* The focus is seen at what is selected; where nothing in view is, on the list. */
  .list:focus-visible:not(:has([aria-selected='true'])) {
    outline: 2px solid var(--focus-ring);
    outline-offset: -2px;
  }
  .list:focus-visible .item[aria-selected='true'] :global(.row) {
    box-shadow: inset 2px 0 0 var(--accent);
  }
</style>
