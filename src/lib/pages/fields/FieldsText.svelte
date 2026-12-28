<script lang="ts">
  /**
   * Words with fields in them (`fields-text.ts`): what is typed is the words,
   * and the fields are small pieces among them, put in by the buttons under.
   * What was written is told by Enter and by going from it, and a field as it
   * is put in; Escape leaves it as it was. A count has the menu that it has in a text,
   * where it is pressed, and by Enter where it is selected.
   */
  import { keymap } from 'prosemirror-keymap';
  import { baseKeymap } from 'prosemirror-commands';
  import { EditorState, NodeSelection, Selection } from 'prosemirror-state';
  import { EditorView } from 'prosemirror-view';
  import { onMount, untrack } from 'svelte';
  import { keysOfItsOwn } from '$lib/editor/base/keys';
  import { editorUi } from '$lib/editor/base/ui.svelte';
  import { countMenu } from '$lib/figures/fields';
  import { openMenu } from '$lib/ui/menu.svelte';
  import {
    countOf,
    countSaid,
    fieldNode,
    putField,
    wordsMoved,
    wordsRead,
    wordsWritten,
    type CountSaid,
    type FieldOf,
  } from './fields-text';

  interface Props {
    label: string;
    /** `{number} {name}\t{page}` */
    value: string;
    onchange: (value: string) => void;
    /** Those that can be put in, a tab among them where there can be one (`tabField`). */
    fields: readonly FieldOf[];
    /** Whether other words are written there than were told. */
    pending?: boolean;
  }

  let { label, value, onchange, fields, pending = $bindable(false) }: Props = $props();

  let now = $derived(value);
  let el = $state<HTMLDivElement>();
  let view: EditorView | undefined;
  /** How it stood before each change that is not told yet: what is told is undone as everything else is. */
  let before: EditorState[] = [];

  const written = () => (view ? wordsWritten(view.state.doc) : now);

  function tell() {
    const words = written();
    before = [];
    pending = false;
    if (words === now) return;
    now = words;
    onchange(words);
  }

  function stateOf(words: string): EditorState {
    before = [];
    const doc = wordsRead(words, fields);
    return EditorState.create({
      doc,
      // What is put in before anyone has been in it comes last.
      selection: Selection.atEnd(doc),
      plugins: [
        keysOfItsOwn(),
        keymap({
          'Mod-z': () => {
            const state = before.pop();
            if (state) view!.updateState(state);
            return !!state;
          },
          Enter: ({ selection }) => {
            if (!(selection instanceof NodeSelection) || !openCount(selection.from)) tell();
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
        pending = written() !== now;
      },
      attributes: () => ({
        role: 'textbox',
        'aria-label': label,
        spellcheck: 'false',
      }),
      ...wordsMoved(() => fields),
      handleDOMEvents: {
        blur: () => {
          if (el?.isConnected) tell();
          return false;
        },
        click: (of, { target }) => {
          const piece = target instanceof Element && target.closest('.in-words');
          return !!piece && openCount(of.posAtDOM(piece, 0));
        },
        keydown: (of, event) => {
          if (event.key === 'Escape' && written() !== now) {
            of.updateState(stateOf(now));
            pending = false;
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
      pending = false;
    });
  });

  /** The menu of the count at a place in the words; nothing where no count stands there. */
  function openCount(at: number): boolean {
    const said = view?.state.doc.nodeAt(at)?.attrs.said as string | undefined;
    const count = said ? countOf(said) : null;
    const piece = view?.nodeDOM(at);
    if (!view || !count || !(piece instanceof HTMLElement)) return false;
    // Selected while its menu is open, so that it is seen which.
    view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, at)));
    /** Has another stand in its place, or none, where it stands there still. */
    const change = (to: string | null) => {
      if (!view || view.state.doc.nodeAt(at)?.attrs.said !== said) return;
      const { tr } = view.state;
      view.dispatch(
        to === null ? tr.delete(at, at + 1) : tr.replaceWith(at, at + 1, fieldNode(to, fields)),
      );
      tell();
    };
    const say = (more: Partial<CountSaid>) => change(countSaid({ ...count, ...more }));
    openMenu(
      piece,
      countMenu({
        written: count.written,
        onwritten: (written) => say({ written: written ?? '' }),
        shows: fields.map((field) => ({
          label: field.name,
          checked: !!countOf(field.said),
          action: () => !countOf(field.said) && change(field.said),
        })),
        onwords: () =>
          editorUi.wordField({
            name: fields.find((field) => countOf(field.said))?.name ?? '',
            before: count.before,
            after: count.after,
            onset: say,
          }),
        onremove: () => change(null),
      }),
      { align: 'start', onclose: () => view?.focus() },
    );
    return true;
  }

  function put(field: FieldOf) {
    if (!view) return;
    putField(view, field, fields);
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
  .written :global(.in-words[role='button']) {
    cursor: pointer;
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
