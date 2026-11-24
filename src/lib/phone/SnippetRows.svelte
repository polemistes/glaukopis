<script lang="ts" module>
  /**
   * Where each list was scrolled to, kept while the page lives, by the name of
   * the list (`keep`): a snippet opened and left finds its list where it was,
   * and a stack left finds the snippets as they were.
   */
  const kept = new Map<string, number>();
</script>

<script lang="ts">
  /**
   * The snippets and stacks on the phone, one row each, in the order they are
   * given: for a snippet the dot of one not looked at; its name; under it a
   * line of what it holds (of a text how it begins, of an image the words
   * read in it), and under that the day, the source it came from, where the
   * list is flat the stack it lies in, and its tags, in one line that is cut;
   * at the right its picture, small, where it is an image. A stack has its
   * name, under it how many snippets it holds, an empty line, and at the
   * right the sign of a stack; so that every row is of one height. A row pressed
   * opens its snippet or its stack. Only the rows in view are drawn, as on a
   * computer, so that thousands stay quick (a stack of a thousand is opened
   * and scrolled as the list is); the one height of a row is measured from a
   * row that is drawn, since the letters are as large as the system makes
   * them.
   */
  import { untrack } from 'svelte';
  import Layers from '@lucide/svelte/icons/layers';
  import Thumb from '$lib/files/Thumb.svelte';
  import { t } from '$lib/i18n';
  import type { Notebook } from '$lib/notebook/model/notebook.svelte';
  import { places } from './places.svelte';
  import { keyOf, phoneRowOf, stackName, type Item } from './rows';

  let {
    notebook,
    items,
    keep,
  }: {
    notebook: Notebook;
    items: Item[];
    /** The name this list's place is kept by while the page lives: where it was scrolled to. */
    keep: string;
  } = $props();

  /** How many rows are drawn beyond those in view, on either side. */
  const OVERSCAN = 6;
  /** How many rows are drawn before one has been measured. */
  const FIRST = 16;

  let viewport = $state<HTMLDivElement>();
  let scrollTop = $state(untrack(() => kept.get(keep) ?? 0));
  let height = $state(0);
  /** The height of a row, as one that is drawn has it; none until one is. */
  let row = $state(0);

  const first = $derived(row ? Math.max(0, Math.floor(scrollTop / row) - OVERSCAN) : 0);
  const last = $derived(
    row
      ? Math.min(items.length, Math.ceil((scrollTop + height) / row) + OVERSCAN)
      : Math.min(items.length, FIRST),
  );
  const visible = $derived(items.slice(first, last));

  $effect(() => {
    if (!viewport) return;
    const observer = new ResizeObserver(() => (height = viewport!.clientHeight));
    observer.observe(viewport);
    return () => observer.disconnect();
  });

  // Back where it was, once the rows have their height.
  let restored = false;
  $effect(() => {
    if (restored || !row || !viewport) return;
    restored = true;
    viewport.scrollTop = untrack(() => kept.get(keep) ?? 0);
  });

  /** Measures each row drawn: they are all of one height, which the letters decide. */
  function measured(node: HTMLElement) {
    const observer = new ResizeObserver(([entry]) => {
      const h = entry.borderBoxSize?.[0]?.blockSize ?? node.getBoundingClientRect().height;
      if (h > 0 && Math.abs(h - row) > 0.5) row = h;
    });
    observer.observe(node);
    return { destroy: () => observer.disconnect() };
  }

  function onscroll() {
    scrollTop = viewport!.scrollTop;
    kept.set(keep, scrollTop);
  }
</script>

<div bind:this={viewport} class="list" data-phone-rows {onscroll}>
  <div class="sizer" style:height={row ? `${items.length * row}px` : undefined}>
    <div class="window" style:transform={row ? `translateY(${first * row}px)` : undefined}>
      {#each visible as item (keyOf(item))}
        {#if item.kind === 'stack'}
          <button
            type="button"
            class="row"
            data-phone-stack-row={item.stack.id}
            use:measured
            onclick={() => places.go({ at: 'stack', stack: item.stack.id })}
          >
            <span class="text">
              <span class="title truncate" data-phone-row-title>{stackName(item.stack)}</span>
              <span class="words truncate" data-phone-row-count
                >{t('phone-stack-count', { count: item.stack.count })}</span
              >
              <span class="under truncate" data-phone-row-under></span>
            </span>
            <span class="thumb sign"><Layers size={24} /></span>
          </button>
        {:else}
          {@const snippet = item.snippet}
          {@const shown = phoneRowOf(notebook, snippet)}
          <button
            type="button"
            class="row"
            data-phone-row={snippet.id}
            data-unseen={snippet.seen ? undefined : ''}
            use:measured
            onclick={() => places.go({ at: 'note', snippet: snippet.id })}
          >
            {#if !snippet.seen}
              <span class="unseen" role="img" aria-label={t('notebook-unseen')}></span>
            {/if}
            <span class="text">
              <span class="title truncate" class:empty={shown.empty} data-phone-row-title
                >{shown.empty ? t('notebook-empty-note') : shown.title}</span
              >
              <span class="words truncate" data-phone-row-words>{shown.words}</span>
              <span class="under truncate" data-phone-row-under>
                <span class="day" data-phone-row-day>{shown.day}</span
                >{#if shown.source !== null}<span class="source" data-phone-row-source
                    >{shown.source}</span
                  >{/if}{#if item.within}<span class="source" data-phone-row-stack
                    >{stackName(item.within)}</span
                  >{/if}{#if shown.tags.length}<span class="tags" data-phone-row-tags
                    >{#each shown.tags as tag (tag)}<span class="tag">{tag}</span>{/each}</span
                  >{/if}
              </span>
            </span>
            {#if shown.picture}
              <span class="thumb">
                <Thumb hash={shown.picture.hash} extension={shown.picture.extension} small />
              </span>
            {/if}
          </button>
        {/if}
      {/each}
    </div>
  </div>
</div>

<style>
  .list {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    /* Room under the last row for the round button that makes a snippet. */
    padding-bottom: calc(var(--control-h) + var(--space-7));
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
    gap: var(--space-3);
    width: 100%;
    padding: var(--space-2) var(--space-3) var(--space-2) var(--phone-gutter, 16px);
    border: none;
    border-bottom: 1px solid var(--line);
    background: transparent;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .row:active {
    background: var(--paper-hover);
  }
  /* A snippet taken in and not yet looked at: a dot before its name. */
  .unseen {
    position: absolute;
    left: 5px;
    top: 50%;
    width: 8px;
    height: 8px;
    margin-top: -4px;
    border-radius: 50%;
    background: var(--accent);
  }
  .text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }
  .title,
  .words,
  .under {
    display: block;
    line-height: 1.35;
  }
  .title {
    font-weight: 600;
  }
  .title.empty {
    font-weight: 400;
    font-style: italic;
    color: var(--ink-4);
  }
  /* Always a line, with words or without: every row is of one height. */
  .words {
    min-height: 1.35em;
    font-size: var(--text-sm);
    color: var(--ink-2);
  }
  /* Always a line as well, with a day or without (a stack has none). */
  .under {
    min-height: 1.35em;
    font-size: var(--text-sm);
    color: var(--ink-3);
  }
  .day {
    font-variant-numeric: tabular-nums;
  }
  .source::before {
    content: ' · ';
  }
  /* The tags end the line, set off from what comes before. */
  .tags {
    margin-left: var(--space-3);
    color: var(--accent-strong);
  }
  .tag + .tag {
    margin-left: var(--space-2);
  }
  .thumb {
    flex: none;
    width: 48px;
    height: 48px;
  }
  /* The sign of a stack stands where a picture does. */
  .sign {
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--ink-3);
  }
</style>
