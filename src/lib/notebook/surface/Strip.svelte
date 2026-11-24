<script lang="ts">
  /**
   * The strip at the left edge of a surface: the snippets of the box that are
   * not yet put anywhere, the newest on top, each a small card with its name
   * or how it begins and its first picture. What is pressed here is selected
   * as cards are, with Ctrl and Shift (the surface says how); any of those
   * selected dragged from here takes all of them, in the order they stand,
   * with the application's own dragging (`ui/drag.svelte.ts`); a card let go
   * over the strip is taken off the ground, which the surface sees for
   * itself.
   */
  import Thumb from '$lib/files/Thumb.svelte';
  import { t } from '$lib/i18n';
  import { startDrag } from '$lib/ui/drag.svelte';
  import type { Notebook } from '../model/notebook.svelte';
  import type { SnippetRecord } from '../model/types';
  import { SNIPPET_UNPLACED, type UnplacedPayload } from './strip';

  interface Props {
    notebook: Notebook;
    snippets: SnippetRecord[];
    selection: string[];
    /** A card of the ground is being moved over the strip, and would be taken off. */
    taking: boolean;
    /** A card of the ground is being moved: the strip stands the whole height of the surface, to be dropped on. */
    offered?: boolean;
    domPrefix: string;
    /** The strip itself, for the surface to know where it is. */
    element?: HTMLElement;
    /** A press, to be selected as the surface selects; gives whether the one pressed is selected after it. */
    onpress: (event: PointerEvent, id: string) => boolean;
    /** A press without a key, not a drag: the one pressed alone is selected. */
    onalone: (id: string) => void;
    onopen: (id: string) => void;
  }

  let {
    notebook,
    snippets,
    selection,
    taking,
    offered = false,
    domPrefix,
    element = $bindable(),
    onpress,
    onalone,
    onopen,
  }: Props = $props();

  const selected = $derived(new Set(selection));

  function titleOf(snippet: SnippetRecord): string {
    return (
      snippet.name ||
      snippet.begins ||
      (snippet.picture ? t('notebook-pane-a-picture') : t('notebook-surface-empty-note'))
    );
  }

  function press(event: PointerEvent, snippet: SnippetRecord) {
    if (event.button !== 0) return;
    event.stopPropagation();
    if (!onpress(event, snippet.id)) return;
    startDrag(event, () => {
      // What is selected when the drag begins, in the order it stands here.
      const ids = snippets.filter((n) => selection.includes(n.id)).map((n) => n.id);
      if (!ids.includes(snippet.id)) return null;
      return {
        kind: SNIPPET_UNPLACED,
        data: { notebook, ids } satisfies UnplacedPayload,
        label: ids.length === 1 ? titleOf(snippet) : t('notebook-selected', { count: ids.length }),
      };
    });
  }
</script>

<div bind:this={element} class="strip" class:taking class:offered data-strip>
  <div class="heading">{t('notebook-surface-not-placed')}</div>
  <div class="column">
    {#each snippets as snippet (snippet.id)}
      {@const title = titleOf(snippet)}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
      <div
        id={domPrefix + snippet.id}
        class="item"
        class:selected={selected.has(snippet.id)}
        role="option"
        aria-selected={selected.has(snippet.id)}
        aria-label={title}
        data-unplaced={snippet.id}
        onpointerdown={(e) => press(e, snippet)}
        onclick={(e) => {
          if (!e.shiftKey && !e.ctrlKey && !e.metaKey) onalone(snippet.id);
        }}
        ondblclick={(e) => {
          e.stopPropagation();
          onopen(snippet.id);
        }}
      >
        {#if snippet.picture}
          <div class="picture">
            <Thumb hash={snippet.picture.hash} extension={snippet.picture.extension} small />
          </div>
        {/if}
        <span class="title" class:faint={!snippet.name && !snippet.begins}>{title}</span>
      </div>
    {/each}
  </div>
</div>

<style>
  .strip {
    position: absolute;
    left: 10px;
    top: 10px;
    /* As high as what it holds, and no higher than the surface: it covers no more of the ground than it needs. */
    max-height: calc(100% - 20px);
    min-height: 96px;
    z-index: 8;
    display: flex;
    flex-direction: column;
    width: 196px;
    max-width: calc(100% - 20px);
    border: 1px solid var(--line);
    border-radius: var(--radius-m);
    background: color-mix(in srgb, var(--paper-raised) 92%, transparent);
    box-shadow: var(--shadow-1);
    cursor: default;
  }
  .strip.offered {
    bottom: 10px;
    max-height: none;
  }
  .strip.taking {
    border-color: var(--accent);
    box-shadow:
      0 0 0 1px var(--accent),
      var(--shadow-1);
  }
  .heading {
    flex: none;
    padding: 8px 10px 4px;
    font-size: var(--text-xs);
    color: var(--ink-4);
  }
  .column {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 2px 6px 6px;
  }
  .item {
    display: flex;
    align-items: center;
    gap: 7px;
    margin-bottom: 4px;
    padding: 5px 7px;
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--paper);
    font-size: var(--text-sm);
    cursor: grab;
    user-select: none;
  }
  .item:hover {
    background: var(--paper-hover);
  }
  .item.selected {
    border-color: var(--accent);
    background: var(--accent-softer);
  }
  .picture {
    flex: none;
    width: 34px;
    height: 34px;
  }
  .title {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    min-width: 0;
    overflow: hidden;
    overflow-wrap: anywhere;
    color: var(--ink);
  }
  .title.faint {
    font-style: italic;
    color: var(--ink-4);
  }
</style>
