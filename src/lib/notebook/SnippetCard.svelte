<script lang="ts">
  /**
   * A snippet in the list of the document pane (record 0101): its head, with
   * its name and its day; under it the first words of a text, some lines of
   * them, or the picture of an image (`docs/plans/snippets-and-stacks.md`,
   * stage 3). The card drags the whole snippet into a text; its menu has
   * the commands of a snippet (`SnippetsPanel.svelte`).
   */
  import Check from '@lucide/svelte/icons/check';
  import { editorUi } from '$lib/editor/ui.svelte';
  import Thumb from '$lib/files/Thumb.svelte';
  import { t } from '$lib/i18n';
  import { blocksText } from '$lib/project/model/text';
  import { startDrag } from '$lib/ui/drag.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import type { SnippetRecord } from './model/types';
  import { SNIPPET_PIECES } from './out';
  import { dayOf } from './page.svelte';

  interface Props {
    snippet: SnippetRecord;
    /** Whether something of it has gone into the project. */
    used: boolean;
    /** Goes to the snippet in Snippets. */
    onopen: (snippet: string) => void;
    /** The menu of the snippet. */
    onmenu: (event: MouseEvent, snippet: string) => void;
  }

  let { snippet, used, onopen, onmenu }: Props = $props();

  const title = $derived(snippet.name || snippet.begins || t('notebook-pane-a-picture'));
  const day = $derived(dayOf(snippet.made));
  /** The words of a text, paragraphs by a line break; cut to some lines where it is drawn. */
  const words = $derived(
    snippet.kind === 'image'
      ? ''
      : snippet.pieces
          .map((p) => (p.kind === 'file' ? '' : blocksText(p.blocks)))
          .filter((w) => w.trim())
          .join('\n'),
  );
  /** The picture of an image; of a text that holds no words, the first it holds, as a note of the old shape might. */
  const picture = $derived(snippet.image ?? (words ? null : snippet.picture));

  function drag(event: PointerEvent) {
    startDrag(event, () => ({
      kind: SNIPPET_PIECES,
      data: { snippet: snippet.id, pieces: null },
      label: title,
    }));
  }

  /** The text being written keeps the cursor. */
  function keepCursor(event: MouseEvent) {
    if (editorUi.selection) event.preventDefault();
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<article
  class="card"
  data-note={snippet.id}
  data-kind={snippet.kind}
  aria-label={title}
  onmousedown={keepCursor}
  onpointerdown={drag}
  ondblclick={() => onopen(snippet.id)}
  oncontextmenu={(e) => onmenu(e, snippet.id)}
>
  <div class="head">
    <span class="name truncate" class:unnamed={!snippet.name}>{title}</span>
    {#if used}
      <span
        class="used"
        role="img"
        aria-label={t('notebook-pane-used')}
        use:tooltip={t('notebook-pane-used')}
      >
        <Check size={13} strokeWidth={2.2} />
      </span>
    {/if}
    <span class="day">{day}</span>
  </div>

  {#if picture}
    <div class="picture" data-card-picture>
      <Thumb hash={picture.hash} extension={picture.extension} whole />
    </div>
  {:else if words}
    <p class="words" data-card-words>{words}</p>
  {/if}
</article>

<style>
  .card {
    margin: 0 10px 10px;
    border: 1px solid var(--line);
    border-radius: var(--radius-m, 8px);
    background: var(--paper);
    overflow: hidden;
    cursor: grab;
    user-select: none;
  }
  .card:hover {
    background: var(--paper-hover);
  }
  .head {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 7px 10px 5px;
  }
  .name {
    flex: 1;
    min-width: 0;
    font-weight: 550;
    color: var(--ink);
  }
  .name.unnamed {
    font-weight: 450;
    color: var(--ink-2);
  }
  .used {
    display: inline-flex;
    flex: none;
    color: var(--accent);
  }
  .day {
    flex: none;
    font-size: var(--text-xs);
    color: var(--ink-4);
  }
  .words {
    display: -webkit-box;
    margin: 0;
    padding: 0 10px 8px;
    overflow: hidden;
    -webkit-line-clamp: 6;
    line-clamp: 6;
    -webkit-box-orient: vertical;
    font-family: var(--font-text);
    font-size: 14px;
    line-height: 1.45;
    white-space: pre-line;
    overflow-wrap: anywhere;
    color: var(--ink-2);
  }
  .picture {
    padding: 0 10px 10px;
  }
</style>
