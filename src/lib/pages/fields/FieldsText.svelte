<script lang="ts">
  /**
   * Words with fields in them (`fields-text.ts`): what is typed is the words,
   * and the fields are small pieces among them, put in by the buttons under.
   * What was written is told by Enter and by going from it, and a field as it
   * is put in; Escape leaves it as it was. Where it may have lines, Shift+Enter
   * begins a new one.
   */
  import { keymap } from 'prosemirror-keymap';
  import { baseKeymap } from 'prosemirror-commands';
  import { Slice } from 'prosemirror-model';
  import { EditorState, Selection } from 'prosemirror-state';
  import { EditorView } from 'prosemirror-view';
  import { onMount, untrack } from 'svelte';
  import { fieldNode, lineNode, wordsRead, wordsWritten, type FieldOf } from './fields-text';

  interface Props {
    label: string;
    /** `{number} {name}\t{page}` */
    value: string;
    onchange: (value: string) => void;
    /** Those that can be put in, a tab among them where there can be one (`tabField`). */
    fields: readonly FieldOf[];
    /** It may have lines, as the words of a box. */
    lines?: boolean;
  }

  let { label, value, onchange, fields, lines = false }: Props = $props();

  let now = $derived(value);
  let el = $state<HTMLDivElement>();
  let view: EditorView | undefined;
  /** How it stood before each change that is not told yet: what is told is undone as everything else is. */
  let before: EditorState[] = [];

  const written = () => (view ? wordsWritten(view.state.doc) : now);

  function tell() {
    const words = written();
    before = [];
    if (words === now) return;
    now = words;
    onchange(words);
  }

  function stateOf(words: string): EditorState {
    before = [];
    const doc = wordsRead(words, fields, lines);
    return EditorState.create({
      doc,
      // What is put in before anyone has been in it comes last.
      selection: Selection.atEnd(doc),
      plugins: [
        keymap({
          'Mod-z': () => {
            const state = before.pop();
            if (state) view!.updateState(state);
            return !!state;
          },
          Enter: () => {
            tell();
            return true;
          },
          'Shift-Enter': () => {
            if (!lines) return false;
            view!.dispatch(view!.state.tr.replaceSelectionWith(lineNode(), false).scrollIntoView());
            return true;
          },
        }),
        keymap(baseKeymap),
      ],
    });
  }

  onMount(() => {
    view = new EditorView(el!, {
      state: stateOf(now),
      dispatchTransaction(tr) {
        if (tr.docChanged) before.push(view!.state);
        view!.updateState(view!.state.apply(tr));
      },
      attributes: () => ({
        role: 'textbox',
        'aria-label': label,
        spellcheck: 'false',
      }),
      clipboardTextSerializer: (slice) => slice.content.textBetween(0, slice.content.size),
      clipboardTextParser: (text) => new Slice(wordsRead(text, fields, lines).content, 0, 0),
      // What is pasted is its words alone, whatever it looked like.
      handlePaste(of, event) {
        const text = event.clipboardData?.getData('text/plain');
        if (text === undefined) return false;
        of.dispatch(
          of.state.tr.replaceSelection(new Slice(wordsRead(text, fields, lines).content, 0, 0)),
        );
        return true;
      },
      handleDOMEvents: {
        blur: () => {
          if (el?.isConnected) tell();
          return false;
        },
        keydown: (of, event) => {
          if (event.key === 'Escape' && written() !== now) {
            of.updateState(stateOf(now));
            event.preventDefault();
            event.stopPropagation();
            return true;
          }
          if (!['Escape', 'Tab'].includes(event.key) && !event.ctrlKey && !event.metaKey)
            event.stopPropagation();
          return false;
        },
      },
    });
    return () => view?.destroy();
  });

  // What comes from outside takes its place, unless it is what stands there.
  $effect(() => {
    const words = now;
    void fields;
    untrack(() => {
      if (view && wordsWritten(view.state.doc) !== words) view.updateState(stateOf(words));
    });
  });

  function put(field: FieldOf) {
    if (!view) return;
    view.dispatch(
      view.state.tr.replaceSelectionWith(fieldNode(field.said, fields), false).scrollIntoView(),
    );
    tell();
    view.focus();
  }
</script>

<div class="words">
  <div class="written" bind:this={el}></div>
  <div class="offered">
    {#each fields as field (field.said)}
      <button
        type="button"
        data-put={field.said}
        onmousedown={(event) => event.preventDefault()}
        onclick={() => put(field)}>{field.name}</button
      >
    {/each}
  </div>
</div>

<style>
  .words {
    width: 100%;
  }
  .written > :global(.ProseMirror) {
    box-sizing: border-box;
    min-height: 30px;
    padding: 4px 8px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    color: var(--ink);
    line-height: 20px;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font-variant-ligatures: none;
  }
  .written > :global(.ProseMirror:focus) {
    border-color: var(--accent);
    box-shadow: 0 0 0 2px var(--focus-ring);
    outline: none;
  }
  .written :global(.in-words) {
    display: inline-block;
    margin: 0 1px;
    padding: 0 6px;
    border-radius: 5px;
    background: var(--accent-soft);
    color: var(--accent-strong);
    font-size: 0.93em;
    line-height: 18px;
    white-space: nowrap;
    cursor: default;
  }
  .written :global(.in-words.ProseMirror-selectednode) {
    background: var(--accent);
    color: var(--accent-ink);
  }
  .written :global(.ProseMirror-separator) {
    display: inline !important;
    margin: 0 !important;
    border: none !important;
  }
  .offered {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 6px;
  }
  button {
    height: 22px;
    padding: 0 8px;
    border: 1px solid var(--line-strong);
    border-radius: 6px;
    background: var(--paper-raised);
    color: var(--ink-2);
    font: inherit;
    font-size: var(--text-sm);
    cursor: pointer;
  }
  @media (hover: hover) {
    button:hover {
      background: var(--paper-hover);
      color: var(--ink);
    }
  }
  button:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -1px;
  }
</style>
