<script lang="ts">
  /**
   * The snippet chosen on the page of the notebook (record 0101): the tools of
   * writing with undo and redo, its name in one line, its text in the editor
   * of the texts, and under the text the sources of what it holds, each
   * once, and what became of it. From stage 2: its tags under its name,
   * Divide in its bar, and beside the surface an × that closes it. From
   * stage 4, a snippet begun from a starting text takes the cursor at the end
   * of its first line.
   *
   * From stage 3 of `docs/plans/snippets-and-stacks.md` a snippet is a text
   * or an image: a text in the editor, an image as its picture, large, with
   * the words read in it (`SnippetImage`), its name above either; under it
   * the lists *From* and *About* (`SnippetFacts`), open under an image and
   * folded under a text. An image has no tools of writing, nor Divide.
   */
  import { TextSelection } from 'prosemirror-state';
  import { untrack } from 'svelte';
  import Redo2 from '@lucide/svelte/icons/redo-2';
  import Scissors from '@lucide/svelte/icons/scissors';
  import Undo2 from '@lucide/svelte/icons/undo-2';
  import X from '@lucide/svelte/icons/x';
  import type { TextHolder } from '$lib/editor/holder';
  import RichText from '$lib/editor/RichText.svelte';
  import WritingTools from '$lib/editor/WritingTools.svelte';
  import { t } from '$lib/i18n';
  import { keysFor } from '$lib/shell/keys.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { divideHere } from './dividing';
  import { selectsWords } from '$lib/project/text/heading';
  import type { SnippetTree } from './tree/snippets.svelte';
  import SnippetFacts from './SnippetFacts.svelte';
  import SnippetImage from './SnippetImage.svelte';
  import { firstLineEnd } from './starting';
  import TagsField from './TagsField.svelte';

  interface Props {
    notebook: SnippetTree;
    holder: TextHolder;
    id: string;
    /** Whether the snippet was just made: the cursor goes into its text. */
    fresh?: boolean;
    /** Whether it was begun from a starting text: the cursor goes to the end of its first line. */
    begun?: boolean;
    /** Where the snippet stands beside the surface: an × at its head closes it, as Escape does. */
    onclose?: () => void;
    /** The snippet was divided: the new snippet. */
    ondivided?: (id: string) => void;
  }

  let { notebook, holder, id, fresh = false, begun = false, onclose, ondivided }: Props = $props();

  let scope = $state<HTMLElement>();
  let nameField = $state<HTMLInputElement>();
  let text = $state<ReturnType<typeof RichText>>();

  const snippet = $derived(notebook.snippet(id));
  // Of an image snippet the picture, shown as an image: no text to write in.
  const fragment = $derived(snippet?.kind === 'image' ? null : notebook.fragment(id));

  // The name as it is typed: what is written in the notebook is trimmed, so
  // the field keeps its own words while they are written, and takes the
  // name anew where it is changed otherwise, as by undo or another window.
  let name = $state(untrack(() => notebook.snippet(id)?.name ?? ''));
  $effect(() => {
    const now = snippet?.name ?? '';
    untrack(() => {
      if (now !== name.trim()) name = now;
    });
  });

  /** Whether the text has the cursor: dividing is offered only then. */
  let textFocused = $state(false);
  /** Whether words are selected in the text, which the button of dividing names. */
  let selecting = $state(false);
  $effect(() => {
    const read = () => {
      const view = text?.getView();
      selecting = !!view && view.hasFocus() && selectsWords(view.state.selection);
    };
    document.addEventListener('selectionchange', read);
    return () => document.removeEventListener('selectionchange', read);
  });

  /** Gives the name field the focus. */
  export function focusName() {
    nameField?.focus();
    nameField?.select();
  }

  /** Gives the text the cursor, at its end. */
  export function focusText() {
    text?.focus('end');
  }

  /**
   * Divides the snippet as Alt+Enter divides an element (`divideHere`): the
   * paragraph the cursor is in, or what is selected, and all after it, a
   * snippet of its own after this one. Gives the new snippet; none where
   * nothing could be done.
   */
  export function divide(): string | null {
    const view = text?.getView();
    if (!view || !snippet) return null;
    const made = divideHere(notebook, id, view);
    if (made) ondivided?.(made);
    return made;
  }

  /**
   * Alt+Enter in the text divides the snippet, as it makes an element in a
   * project's text: taken before the text's own keys, as the text of a
   * project takes it.
   */
  function onkeydowncapture(event: KeyboardEvent) {
    if (event.key !== 'Enter' || !event.altKey || event.ctrlKey || event.metaKey) return;
    if (!(event.target as HTMLElement | null)?.closest?.('[data-note-text]')) return;
    event.preventDefault();
    event.stopPropagation();
    divide();
  }

  /** Escape closes the snippet beside the surface, where the cursor is not in its text. */
  function onkeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !onclose || event.defaultPrevented) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest?.('.prose, [contenteditable="true"]')) return;
    event.preventDefault();
    onclose();
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="note" bind:this={scope} data-note-editor={id} {onkeydown} {onkeydowncapture}>
  <div class="bar">
    {#snippet history()}
      <IconButton
        label={t('common-undo')}
        shortcut={keysFor('notebook-undo')}
        size="sm"
        disabled={!notebook.canUndo}
        data-undo
        onclick={() => notebook.undo()}
      >
        <Undo2 size={15} />
      </IconButton>
      <IconButton
        label={t('notebook-redo')}
        shortcut={keysFor('notebook-redo')}
        size="sm"
        disabled={!notebook.canRedo}
        data-redo
        onclick={() => notebook.redo()}
      >
        <Redo2 size={15} />
      </IconButton>
    {/snippet}
    {#if !fragment}
      <!-- An image: nothing to write, only undo and redo. -->
      {@render history()}
    {:else}
      <WritingTools project={null} {scope}>
        {#snippet middle()}
          {@render history()}
          <!-- The text keeps the cursor: dividing acts where it is. -->
          <IconButton
            label={t(selecting ? 'text-make-selection-element' : 'text-make-paragraph-element')}
            shortcut={keysFor('tree-new')}
            size="sm"
            disabled={!textFocused}
            data-divide
            onmousedown={(e) => e.preventDefault()}
            onclick={() => divide()}
          >
            <Scissors size={15} />
          </IconButton>
        {/snippet}
      </WritingTools>
    {/if}
    {#if onclose}
      <span class="end">
        <IconButton label={t('notebook-close-note')} size="sm" data-close-note onclick={onclose}>
          <X size={15} />
        </IconButton>
      </span>
    {/if}
  </div>

  <div class="scroller">
    <div class="column">
      <input
        bind:this={nameField}
        bind:value={name}
        class="name"
        placeholder={t('notebook-name')}
        aria-label={t('notebook-name')}
        spellcheck="false"
        data-note-name
        oninput={() => notebook.setName(id, name)}
        onkeydown={(e) => {
          if (e.key === 'Enter' || e.key === 'ArrowDown') {
            e.preventDefault();
            text?.focus('start');
          }
        }}
      />

      {#if snippet}
        <TagsField
          tags={snippet.tags}
          all={notebook.tags}
          onadd={(tag) => {
            notebook.checkpoint();
            notebook.addTag([id], tag);
            notebook.checkpoint();
          }}
          onremove={(tag) => {
            notebook.checkpoint();
            notebook.removeTag([id], tag);
            notebook.checkpoint();
          }}
        />
      {/if}

      {#if fragment}
        <div
          class="text"
          data-note-text
          onfocusin={() => (textFocused = true)}
          onfocusout={() => (textFocused = false)}
        >
          <RichText
            bind:this={text}
            {holder}
            {fragment}
            kind="body"
            placeholder={t('notebook-write')}
            autofocus={fresh ? 'end' : null}
            onready={(view) => {
              const at = begun ? firstLineEnd(view.state.doc) : null;
              if (at !== null)
                view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, at)));
            }}
            onaction={(action) => {
              if (action !== 'up-out') return false;
              nameField?.focus();
              return true;
            }}
          />
        </div>
      {/if}

      {#if snippet?.image}
        <SnippetImage {notebook} snippet={snippet.id} image={snippet.image} />
      {/if}

      {#if snippet}
        {#key snippet.id}
          <SnippetFacts {notebook} {snippet} folded={snippet.kind === 'text'} />
        {/key}
      {/if}
    </div>
  </div>
</div>

<style>
  .note {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-width: 0;
    min-height: 0;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 4px;
    flex: none;
    min-height: var(--bar-h);
    padding: 4px 12px;
    border-bottom: 1px solid var(--line);
  }
  .end {
    display: inline-flex;
    margin-left: auto;
    flex: none;
  }
  .scroller {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
    scroll-padding: 80px 0;
  }
  /* A readable measure, as the text of a project has, centred in the space. */
  .column {
    max-width: 780px;
    margin: 0 auto;
    padding: 36px 40px 30vh;
  }
  .name {
    width: 100%;
    padding: 0;
    border: none;
    background: transparent;
    outline: none;
    font-family: var(--font-text);
    font-size: 24px;
    font-weight: 600;
    letter-spacing: -0.005em;
    color: var(--ink);
  }
  .name::placeholder {
    color: var(--ink-4);
    font-weight: 400;
  }
  .text {
    margin-top: 16px;
    min-height: 6em;
  }
  .text :global(.prose) {
    min-height: 6em;
  }
  @media (max-width: 760px) {
    .column {
      padding-inline: 20px;
    }
  }
</style>
