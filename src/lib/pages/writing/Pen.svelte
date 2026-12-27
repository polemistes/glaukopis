<script lang="ts">
  /**
   * What is written in on the pages, and is not seen: the editor of the text view, with the name or
   * the text that the cursor is in, one line high where the cursor stands. So an input method has its
   * windows there, and nothing is scrolled to it. In a box that has no text yet it is a field that
   * waits for the first letters, and in a line that a box prints itself an editor of that (`Line.svelte`).
   *
   * The keys that go by lines are taken before the editor sees them (`Writing.key`).
   */
  import { keepReference } from '$lib/editor/base/references.svelte';
  import { TAB } from '$lib/editor/spaces';
  import RichText from '$lib/editor/RichText.svelte';
  import { t } from '$lib/i18n';
  import { holderOf } from '$lib/editor/project-holder';
  import type { Project } from '$lib/project/model/project.svelte';
  import { keyOf } from '$lib/shell/keys.svelte';
  import type { EditorView } from 'prosemirror-view';
  import { isLine } from './flow';
  import Line from './Line.svelte';
  import type { Writing } from './writing.svelte';

  interface Props {
    writing: Writing;
    project: Project;
    /** The document that the pages are of. */
    at: string;
    /** Where the cursor stands in what holds the pages, in pixels, and how high; nothing where it is not known yet. */
    stands: { x: number; y: number; height: number } | null;
  }

  let { writing, project, at, stands }: Props = $props();

  let editor = $state<{ getView: () => EditorView | undefined }>();
  let field = $state<HTMLTextAreaElement>();
  // svelte-ignore state_referenced_locally
  writing.editor = () => {
    if (writing.empty) field?.focus({ preventScroll: true });
    return editor?.getView();
  };

  const part = $derived(writing.part);
  const fragment = $derived(part && !isLine(part) && project.fragment(part.element, part.part));
  let host = $state<HTMLDivElement>();

  function onkeydown(event: KeyboardEvent) {
    if (!writing.key(event)) return;
    event.preventDefault();
    event.stopPropagation();
  }
  // Before the editor, which would take them for its own lines.
  $effect(() => {
    const el = host;
    el?.addEventListener('keydown', onkeydown, true);
    return () => el?.removeEventListener('keydown', onkeydown, true);
  });

  // ---- the first letters in a box ----

  let composing = false;
  function written() {
    const text = field?.value ?? '';
    if (composing || !text) return;
    field!.value = '';
    writing.first(text);
  }
  function onfieldkey(event: KeyboardEvent) {
    const key = keyOf(event);
    if ((event.ctrlKey || event.metaKey) && !event.altKey && (key === 'z' || key === 'y')) {
      // The undo of the project, as in a text: what was done last may be that the box was drawn.
      event.preventDefault();
      event.stopPropagation();
      if (key === 'y' || event.shiftKey) project.redo();
      else project.undo();
      return;
    }
    if (event.key === 'Tab' && event.ctrlKey && !event.altKey && !event.shiftKey) {
      event.preventDefault();
      event.stopPropagation();
      writing.first(TAB);
      return;
    }
    // Nothing is there yet that these could do something to.
    if (['Enter', 'Tab', 'Backspace', 'Delete'].includes(event.key)) event.preventDefault();
    else if (event.key === 'Escape' && !event.isComposing) {
      event.preventDefault();
      event.stopPropagation();
      writing.leave();
    }
  }

  // Where the cursor stood last, while that is not known, so that nothing is scrolled to.
  let stood = 'left: 0; top: 0; height: 8px;';
  const place = $derived.by(() => {
    if (stands)
      stood = `left: ${stands.x}px; top: ${stands.y}px; height: ${Math.max(8, stands.height)}px;`;
    return stood;
  });
</script>

{#if writing.empty}
  <textarea
    bind:this={field}
    class="pen"
    style={place}
    data-pen="empty"
    data-undoes
    aria-label={t('editor-text')}
    spellcheck="false"
    oninput={written}
    oncompositionstart={() => (composing = true)}
    oncompositionend={() => {
      composing = false;
      written();
    }}
    onpaste={(event) => {
      if (writing.pasteFirst(event)) event.preventDefault();
    }}
    onkeydown={onfieldkey}></textarea>
{:else if isLine(part)}
  <div class="pen" style={place} bind:this={host} data-pen="line">
    {#key writing.made}
      <Line bind:this={editor} {writing} {project} line={part.onward} />
    {/key}
  </div>
{:else if part && fragment}
  <!-- A press in it is none on the pages: it is not seen, and nothing presses it. -->
  <div class="pen" style={place} bind:this={host} data-pen={part.part}>
    {#key writing.made}
      <RichText
        bind:this={editor}
        holder={holderOf(project)}
        {fragment}
        kind={part.part}
        element={part.element}
        {at}
        inView={at}
        seenAt={writing.seenAt}
        onaction={writing.action}
        onstate={(view, transactions) => writing.changed(view, transactions)}
        oncite={(id) => void keepReference(project, id)}
      />
    {/key}
  </div>
{/if}

<style>
  /* It is there, so that it has the keys and an input method its place; nothing of it is painted. */
  .pen {
    position: absolute;
    z-index: 1;
    width: 240px;
    padding: 0;
    border: 0;
    margin: 0;
    overflow: hidden;
    contain: strict;
    opacity: 0;
    outline: none;
    resize: none;
    pointer-events: none;
  }
</style>
