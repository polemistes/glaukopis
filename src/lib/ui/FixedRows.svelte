<script lang="ts" generics="T">
  /**
   * A list of rows that are all of one height, of which only those in view,
   * and a few round them, are drawn: so that a list of thousands scrolls as
   * quickly as one of ten, and nothing in it is measured (`CLAUDE.md`, *Many
   * of a thing*). Where each row stands is its place times the height.
   * What a row is, is the one who uses it's (`row`); what is given besides
   * goes to the element that scrolls, its role, its keys and its words.
   */
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'onscroll'> {
    items: readonly T[];
    /** The height of every row, in pixels. */
    rowHeight: number;
    /** What tells a row apart from the others, kept while it moves. */
    key: (item: T) => string;
    /** A row, with its place in the list. */
    row: Snippet<[T, number]>;
    /** How many rows are drawn beyond those in view, on each side. */
    overscan?: number;
    /** A line drawn before the row at this place (at the end, past the last), where something dragged would go; none for none. */
    line?: number | null;
    /** The element that scrolls. */
    element?: HTMLDivElement;
  }

  let {
    items,
    rowHeight,
    key,
    row,
    overscan = 6,
    line = null,
    element = $bindable(),
    ...rest
  }: Props = $props();

  let scrollTop = $state(0);
  let height = $state(600);

  const first = $derived(Math.max(0, Math.floor(scrollTop / rowHeight) - overscan));
  const last = $derived(
    Math.min(items.length, Math.ceil((scrollTop + height) / rowHeight) + overscan),
  );
  const visible = $derived(items.slice(first, last));

  $effect(() => {
    if (!element) return;
    const el = element;
    const observer = new ResizeObserver(() => (height = el.clientHeight || 600));
    observer.observe(el);
    return () => observer.disconnect();
  });

  /** Scrolls the least that brings the row at a place into view. */
  export function reveal(index: number) {
    if (!element || index < 0) return;
    const top = index * rowHeight;
    if (top < element.scrollTop) element.scrollTop = top;
    else if (top + rowHeight > element.scrollTop + element.clientHeight)
      element.scrollTop = top + rowHeight - element.clientHeight;
    scrollTop = element.scrollTop;
  }

  /** How many rows a page is, for Page Up and Page Down. */
  export function pageSize(): number {
    return Math.max(1, Math.floor(height / rowHeight) - 1);
  }

  /** The place between two rows nearest a height of the window: how many rows stand above it. */
  export function gapAt(clientY: number): number {
    if (!element) return 0;
    const y = clientY - element.getBoundingClientRect().top + element.scrollTop;
    return Math.max(0, Math.min(items.length, Math.round(y / rowHeight)));
  }
</script>

<div bind:this={element} class="rows" {...rest} onscroll={() => (scrollTop = element!.scrollTop)}>
  <div class="sizer" style:height="{items.length * rowHeight}px">
    <div class="window" style:transform="translateY({first * rowHeight}px)">
      {#each visible as item, i (key(item))}
        {@render row(item, first + i)}
      {/each}
    </div>
    {#if line !== null}
      <div class="line" data-rows-line style:top="{line * rowHeight}px"></div>
    {/if}
  </div>
</div>

<style>
  .rows {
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
  .line {
    position: absolute;
    left: 6px;
    right: 6px;
    height: 3px;
    margin-top: -1.5px;
    border-radius: 2px;
    background: var(--accent);
    pointer-events: none;
    z-index: 1;
  }
</style>
