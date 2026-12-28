<script lang="ts">
  /**
   * The window of a snippet: one text, the text's own editor
   * over the body schema as the notebook's snippets have it, with its marks,
   * its lists, its keys and its undo; over it the one row of tools of every
   * place a text is written in (`WritingTools`), with undo and
   * redo, and at its end *Add a file…*, *Clear the snippet* and *To
   * Snippets*; between the row and the text a name, empty until one is
   * written, which the snippet is given, or the stack where the text holds
   * pictures; without one it is named by its time. Pictures and files come in pasted, dropped on
   * the window, or chosen; each is copied beside the snippet until it is
   * sent. Ctrl+S sends; Escape closes the window where the snippet is empty
   * and does nothing where it is not. What is written is kept a moment
   * after each change and before the window closes, and is there when it
   * is next opened; sent, the window goes. In Snippets it is a text snippet,
   * or where it holds pictures a stack of its texts and its pictures in
   * their order, and a file that is neither text nor image goes to Files
   * (`inbox.ts`).
   */
  import { onMount, tick, untrack } from 'svelte';
  import Eraser from '@lucide/svelte/icons/eraser';
  import Paperclip from '@lucide/svelte/icons/paperclip';
  import Redo2 from '@lucide/svelte/icons/redo-2';
  import Undo2 from '@lucide/svelte/icons/undo-2';
  import { open as openFiles } from '@tauri-apps/plugin-dialog';
  import { getCurrentWebview } from '@tauri-apps/api/webview';
  import { getCurrentWindow } from '@tauri-apps/api/window';
  import { Node } from 'prosemirror-model';
  import { Selection, type Command, type EditorState } from 'prosemirror-state';
  import type { EditorView } from 'prosemirror-view';
  import { prosemirrorToYXmlFragment } from 'y-prosemirror';
  import * as Y from 'yjs';
  import { inTauri } from '$lib/api/backend';
  import { noteWindowKeep, noteWindowSend, type Added, type NoteText } from '$lib/api/notewindow';
  import { insertFigure, placeForBlock } from '$lib/editor/base/commands';
  import type { TextHolder } from '$lib/editor/holder';
  import RichText from '$lib/editor/RichText.svelte';
  import WritingTools from '$lib/editor/WritingTools.svelte';
  import { bodySchema } from '$lib/project/model/schema';
  import { t } from '$lib/i18n';
  import { keyOf, keysFor } from '$lib/shell/keys.svelte';
  import { testHook } from '$lib/shell/testing';
  import { beforeClose } from '$lib/ui/closing';
  import Button from '$lib/ui/Button.svelte';
  import ConfirmHost from '$lib/ui/ConfirmHost.svelte';
  import {
    outsideDrop,
    outsideLeave,
    outsideOver,
    type DragPayload,
    outsidePoint,
  } from '$lib/ui/drag.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import MenuHost from '$lib/ui/MenuHost.svelte';
  import Toaster from '$lib/ui/Toaster.svelte';
  import { describeError } from '$lib/ui/toast.svelte';
  import { followFields } from '$lib/ui/field-undo';
  import { followRing } from '$lib/ui/ring';
  import { followParts, toPart } from '$lib/ui/window-parts';
  import { tooltip } from '$lib/ui/tooltip';
  import { pastedFiles, pastedPaths } from '$lib/shell/paste';
  import { addBlob, addPaths, CLEARED, figureOfAdded, snippetHolder } from './holder';
  import { isEmptySnippet, snippetTextOf } from './text';

  let { unsent, isSent = false }: { unsent: NoteText | null; isSent?: boolean } = $props();

  // ---- the text ----

  const doc = new Y.Doc();
  const fragment = doc.getXmlFragment('text');
  /** The name written over the text, kept beside it so that clearing the snippet is undone with it. */
  const named = doc.getText('name');

  /** The snippet not sent before, as the field shows it: as it was, else its words line by line. */
  function shownOf(text: NoteText): Node | null {
    try {
      const node = Node.fromJSON(bodySchema, text.doc);
      node.check();
      return node;
    } catch {
      const lines = text.words.split(/\r?\n/).filter((l) => l.trim());
      if (!lines.length) return null;
      return bodySchema.node(
        'doc',
        null,
        lines.map((l) => bodySchema.node('paragraph', null, [bodySchema.text(l)])),
      );
    }
  }
  /** The snippet not sent before, as the window was opened with it: shown once, at the start. */
  const opened = untrack(() => unsent);
  // Before the history begins: what was there is not undone.
  const before = opened ? shownOf(opened) : null;
  if (before) prosemirrorToYXmlFragment(before, fragment);
  if (opened?.title) named.insert(0, opened.title);
  const holder: TextHolder = {
    ...snippetHolder(doc, fragment, named),
    // Files dragged in from the desktop, dropped on the text: where they are dropped.
    drops: {
      accepts: ['files'],
      ondrop: (_v, at, dropped) => void addAndPut(dropped.data as string[], at ?? undefined),
    },
  };

  let editor = $state<RichText>();
  let nameField = $state<HTMLInputElement>();
  let empty = $state(!opened || isEmptySnippet(opened));
  /** The name as the field shows it. */
  let name = $state(named.toString());
  let canUndo = $state(false);
  let canRedo = $state(false);
  const undoable = () => {
    canUndo = holder.undoManager.undoStack.length > 0;
    canRedo = holder.undoManager.redoStack.length > 0;
  };
  holder.undoManager.on('stack-item-added', undoable);
  holder.undoManager.on('stack-cleared', undoable);
  // After every undo and redo, also one that found nothing to do: such a step is gone and is told by no `stack-item-popped`.
  doc.on('afterTransaction', ({ origin }: Y.Transaction) => {
    if (origin === holder.undoManager) undoable();
  });
  // A name brought back by undo, or taken away with the snippet, is shown; and kept, as any change is.
  named.observe(() => {
    const now = named.toString();
    if (now === name) return;
    name = now;
    written();
  });
  /** What went wrong when the snippet was last sent. */
  let problem = $state<string | null>(null);
  let sending = $state(false);
  /** Whether the window says that a snippet was sent: where it stayed, until the next is begun. */
  let told = $state(untrack(() => isSent));

  const view = (): EditorView | undefined => editor?.getView();

  /** The snippet as it stands now, with its name; nothing where the editor is not there. */
  function textNow(): NoteText | null {
    const v = view();
    return v ? snippetTextOf(v.state.doc, named.toString()) : null;
  }

  /** The name typed in its field: the name of the snippet from now on. Its own undo is the field's. */
  function rename(value: string) {
    name = value;
    doc.transact(() => {
      named.delete(0, named.length);
      named.insert(0, value);
    });
    written();
  }

  // ---- keeping what is written, and sending it ----

  /** How long after a change what is written is kept. */
  const KEEP_AFTER = 400;
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** The keepings and the sending, one after another, so that an older one never lands last. */
  let queue: Promise<unknown> = Promise.resolve();
  let sent = false;
  let lastDoc: Node | null = null;

  /** Keeps what is written now, after what was asked before. */
  function keepNow(): Promise<void> {
    clearTimeout(timer);
    const text = textNow();
    if (sent || !text) return queue.then(() => {});
    const done = queue.then(() => noteWindowKeep(text));
    queue = done.catch((error) => console.warn('the snippet was not kept', error));
    return done;
  }

  // What is written is kept before the window closes, by its own × or the
  // system: a failure keeps it open and is said, and a second closing closes it.
  onMount(() => beforeClose(() => keepNow(), 'first'));

  function changed(state: EditorState) {
    if (state.doc === lastDoc) return;
    lastDoc = state.doc;
    empty = isEmptySnippet(snippetTextOf(state.doc));
    written();
  }

  /** Something was written, in the text or the name: what was said goes, and it is kept a moment later. */
  function written() {
    problem = null;
    told = false;
    clearTimeout(timer);
    timer = setTimeout(() => void keepNow().catch(() => {}), KEEP_AFTER);
  }

  /** Writes the snippet into the notebook's inbox, and the window goes; where it cannot, it stays and says why. */
  async function send() {
    const text = textNow();
    if (!text || isEmptySnippet(text) || sending) return;
    sending = true;
    clearTimeout(timer);
    try {
      await queue;
      await noteWindowSend(text);
      sent = true;
      if (inTauri && !(await gone())) again();
    } catch (error) {
      problem = describeError(error) ?? String(error);
    } finally {
      sending = false;
    }
  }

  /** The window goes, with its snippet sent; whether it did. The one window of a phone cannot. */
  const gone = (): Promise<boolean> =>
    getCurrentWindow()
      .destroy()
      .then(
        () => true,
        () => false,
      );

  /**
   * A window that stays when its snippet is sent begins a new snippet: the field
   * is emptied and says that the snippet was sent, and what is written next
   * is kept as a snippet of its own. Without this the words sent stayed in
   * the field as if they were not, and nothing written after them was kept.
   */
  function again() {
    const v = view();
    if (!v) return;
    sent = false;
    clear(v.state, v.dispatch);
    doc.transact(() => named.delete(0, named.length));
    told = true;
  }

  function close() {
    if (inTauri) void getCurrentWindow().close();
  }

  // ---- pictures and files ----

  /** Puts a file of the snippet where it was dropped, or where the cursor is: a picture as a figure, any other file by its name. */
  function putFile(v: EditorView, file: Added, at?: number) {
    const figure = figureOfAdded(file);
    if (figure) insertFigure(figure, at)(v.state, v.dispatch);
    else insertFile(file, at)(v.state, v.dispatch);
  }

  /** A file the snippet holds, where the cursor is, or at `at`, as the notebook shows one: a block of its own. */
  function insertFile(file: Added, at?: number): Command {
    return (state, dispatch) => {
      const type = state.schema.nodes.file;
      let from = state;
      if (at !== undefined) {
        const there = state.doc.resolve(Math.max(0, Math.min(at, state.doc.content.size)));
        from = state.apply(state.tr.setSelection(Selection.near(there)));
      }
      const where = placeForBlock(from, type);
      if (!where) return false;
      if (dispatch) {
        const node = type.create({ hash: file.hash, name: file.name, extension: file.extension });
        const tr = state.tr.replaceWith(where.from, where.to, node);
        tr.setSelection(Selection.near(tr.doc.resolve(where.from + node.nodeSize)));
        dispatch(tr.scrollIntoView());
      }
      return true;
    };
  }

  /** Adds files of this computer to the snippet, and puts them in it. */
  async function addAndPut(paths: string[], at?: number) {
    const added = await addPaths(paths);
    const v = view();
    if (!v || v.isDestroyed) return;
    for (const file of added) {
      putFile(v, file, at);
      at = undefined;
    }
    v.focus();
  }

  async function chooseFiles() {
    if (!inTauri) return;
    const chosen = await openFiles({ multiple: true, title: t('notebook-note-window-add-file') });
    const paths = Array.isArray(chosen) ? chosen : chosen ? [chosen] : [];
    await addAndPut(paths);
  }

  // The scripts add files by their paths, as the system's dialog gives them.
  testHook('__glaukopisNoteWindow', { add: (paths: string[]) => addAndPut(paths) });

  /**
   * Files pasted: those copied in a file manager, pictures or not, and a
   * picture on the clipboard alone, as a screenshot is. With words beside a
   * picture, as when something is copied from a page, the words are what is
   * pasted, by the editor. Taken here, before the editor sees the paste.
   */
  function onpaste(event: ClipboardEvent) {
    const data = event.clipboardData;
    const paths = [...pastedPaths(data).filter((p): p is string => !!p), ...pastedFiles(data)];
    const blobs = [...(data?.files ?? [])].filter(
      (file, i) => !pastedPaths(data)[i] && file.type.startsWith('image/'),
    );
    if (!paths.length && (!blobs.length || data?.getData('text/plain')?.trim())) return;
    event.preventDefault();
    event.stopPropagation();
    void (async () => {
      if (paths.length) await addAndPut(paths);
      for (const blob of paths.length ? [] : blobs) {
        const added = await addBlob(blob, blob.name || 'image.png');
        const v = view();
        if (added && v && !v.isDestroyed) putFile(v, added);
      }
    })();
  }

  // Files dragged in from the desktop: into the text where they are
  // dropped on it (the holder's drops, `holder.ts`), else where the cursor is.
  onMount(() => {
    if (!inTauri) return;
    // The window has no zoom of its own.
    const at = (p: { x: number; y: number }) => outsidePoint(p);
    const payload = (paths: string[]): DragPayload => ({ kind: 'files', data: paths, label: '' });
    const stop = getCurrentWebview().onDragDropEvent((event) => {
      const e = event.payload;
      if (e.type === 'enter' || e.type === 'over') {
        const { x, y } = at(e.position);
        if (e.type === 'enter') outsideOver(payload(e.paths), x, y);
        else outsideOver(payload([]), x, y);
      } else if (e.type === 'drop') {
        const { x, y } = at(e.position);
        if (!outsideDrop(payload(e.paths), x, y)) void addAndPut(e.paths);
      } else outsideLeave();
    });
    return () => void stop.then((off) => off());
  });

  // ---- keys ----

  /** The keys of what the window does not make (a note, a formula, a table, a reference to a place, a mark of a place): not taken. */
  const NOT_MADE = new Set(['f', 'm', 'e', 'r', 'k', 't']);

  onMount(followParts);
  onMount(followRing);
  onMount(followFields);

  function onkeydown(event: KeyboardEvent) {
    const mod = event.ctrlKey || event.metaKey;
    // Between the tools and the text, where Tab sets a line in: as in the window of the application.
    if (
      event.key === 'F6' &&
      !mod &&
      !event.altKey &&
      !document.querySelector('.menu, dialog[open]')
    ) {
      event.preventDefault();
      event.stopPropagation();
      toPart(event.shiftKey ? -1 : 1);
      return;
    }
    if (mod && !event.shiftKey && !event.altKey && keyOf(event) === 's') {
      event.preventDefault();
      event.stopPropagation();
      void send();
      return;
    }
    if (mod && event.altKey && !event.shiftKey && NOT_MADE.has(keyOf(event))) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  // ---- the row ----

  function run(command: Command) {
    const v = view();
    if (!v) return;
    command(v.state, v.dispatch, v);
    v.focus();
  }

  /** The buttons of the row keep the cursor where it is. */
  const keep = (event: MouseEvent) => event.preventDefault();

  /** Takes away everything that is written, in one step, which undo takes back: the snippet is as when the window was opened empty. */
  const clear: Command = (state, dispatch) => {
    if (dispatch) {
      const tr = state.tr.replaceWith(
        0,
        state.doc.content.size,
        bodySchema.nodes.paragraph.create(),
      );
      dispatch(tr.setSelection(Selection.atStart(tr.doc)).scrollIntoView());
    }
    return true;
  };

  /** Clears the snippet, its name too, as a step of its own: undo brings back what was cleared, and nothing done just before it is undone with it. */
  function clearSnippet() {
    holder.undoManager.stopCapturing();
    run(clear);
    if (named.length) doc.transact(() => named.delete(0, named.length), CLEARED);
    holder.undoManager.stopCapturing();
  }

  /** Whether nothing is written, in the text or the name. */
  const blank = $derived(empty && !name.trim());

  // ---- the window ----

  // Its title is its name, Quick document, in the language of the settings.
  $effect(() => {
    const title = t('notebook-note-window-title');
    document.title = title;
    if (inTauri)
      void getCurrentWindow()
        .setTitle(title)
        .catch(() => {});
  });

  // Shown once it is drawn, its text with the cursor in it.
  onMount(() => {
    void (async () => {
      await tick();
      if (!inTauri) return;
      const w = getCurrentWindow();
      await w.show().catch((error) => console.error('The window could not be shown', error));
      await w.setFocus().catch(() => {});
      editor?.focus('end');
    })();
  });
</script>

<!-- The window's own keys and pastes, seen before the editor sees them. -->
<div class="note-window" onkeydowncapture={onkeydown} onpastecapture={onpaste} role="presentation">
  <!-- The one row of tools, with what the window adds at its end. -->
  <div class="tools" data-note-window-tools data-window-part>
    <WritingTools project={null} narrow alone>
      {#snippet middle()}
        <IconButton
          label={t('common-undo')}
          shortcut={keysFor('undo')}
          size="sm"
          disabled={!canUndo}
          data-note-window-undo
          onmousedown={keep}
          onclick={() => holder.undo()}><Undo2 size={15} /></IconButton
        >
        <IconButton
          label={t('notebook-redo')}
          shortcut={keysFor('redo')}
          size="sm"
          disabled={!canRedo}
          data-note-window-redo
          onmousedown={keep}
          onclick={() => holder.redo()}><Redo2 size={15} /></IconButton
        >
      {/snippet}
      {#snippet end()}
        <IconButton
          label={t('notebook-note-window-add-file')}
          size="sm"
          data-note-window-add
          onmousedown={keep}
          onclick={() => void chooseFiles()}><Paperclip size={15} /></IconButton
        >
        <span class="gap"></span>
        <!-- Clears the snippet: everything written is taken away, and undo brings it back. -->
        <IconButton
          label={t('notebook-note-window-clear')}
          size="sm"
          disabled={blank}
          data-note-window-clear
          onmousedown={keep}
          onclick={clearSnippet}><Eraser size={15} /></IconButton
        >
        <span
          use:tooltip={{
            text: t('notebook-note-window-send'),
            shortcut: keysFor('notebook-note-window-send'),
          }}
        >
          <Button
            size="sm"
            variant="primary"
            disabled={empty || sending}
            data-note-window-send
            onclick={() => void send()}>{t('notebook-note-window-send')}</Button
          >
        </span>
      {/snippet}
    </WritingTools>
  </div>
  <!-- The name: empty until one is written; Enter and the arrow down go to the text, and the arrow up from its first line comes back. -->
  <input
    bind:this={nameField}
    value={name}
    class="name"
    placeholder={t('notebook-name')}
    aria-label={t('notebook-name')}
    spellcheck="false"
    data-note-window-name
    oninput={(event) => rename(event.currentTarget.value)}
    onkeydown={(event) => {
      if (event.key === 'Enter' || event.key === 'ArrowDown') {
        event.preventDefault();
        editor?.focus('start');
      } else if (event.key === 'Escape' && blank) {
        event.preventDefault();
        close();
      }
    }}
  />
  <div class="field" data-note-window-field data-window-part="view">
    <RichText
      bind:this={editor}
      {holder}
      {fragment}
      kind="body"
      placeholder={t('notebook-note-window-placeholder')}
      autofocus="end"
      onstate={(v) => changed(v.state)}
      onaction={(action) => {
        if (action === 'up-out') {
          nameField?.focus();
          return true;
        }
        if (action !== 'escape') return false;
        // Where something is written, Escape does nothing: nothing is lost by a key.
        if (blank) close();
        return true;
      }}
    />
  </div>
  {#if problem}
    <p class="problem" role="alert" data-note-window-problem>
      {t('notebook-note-window-not-sent')}: {problem}
    </p>
  {:else if told}
    <p class="told" role="status" data-note-window-told>{t('notebook-note-window-sent')}</p>
  {/if}
</div>
<!-- What the tools of a text open, here as in the window of the application: the menus (of colours) and what is asked before something is taken away. -->
<ConfirmHost />
<MenuHost />
<Toaster />

<style>
  :global(html),
  :global(body),
  :global(#app) {
    height: 100%;
  }
  .note-window {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: var(--paper);
    color: var(--ink);
  }
  .field {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 10px 14px;
  }
  .field :global(.rich-text),
  .field :global(.ProseMirror) {
    min-height: 100%;
  }
  .field :global(.ProseMirror) {
    outline: none;
    font-family: var(--font-editor, var(--font-text));
    font-size: var(--text-size);
  }
  .problem {
    margin: 0;
    padding: 4px 14px;
    color: var(--danger, var(--ink));
    font-size: var(--text-sm);
  }
  .told {
    margin: 0;
    padding: 4px 14px;
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .tools {
    padding: 6px 10px;
    border-bottom: 1px solid var(--line);
  }
  /* The row's own tools wrap where the window is narrow; what the window adds goes to the right. */
  .tools :global([role='toolbar']) {
    row-gap: 4px;
  }
  /* The name as the page of Snippets shows a snippet's, smaller for the small window. */
  .name {
    flex: none;
    margin: 10px 14px 0;
    padding: 0;
    border: none;
    background: transparent;
    outline: none;
    font-family: var(--font-text);
    font-size: 18px;
    font-weight: 600;
    color: var(--ink);
  }
  .name::placeholder {
    color: var(--ink-4);
    font-weight: 400;
  }
  @media (pointer: coarse) {
    /* The whole field takes the finger, not the lines written alone: the
       web view of a phone gives a height in hundredths no meaning here,
       and a tap under the last line met nothing. */
    .field {
      display: flex;
      flex-direction: column;
    }
    .field :global(.rich-text) {
      flex: 1 0 auto;
      display: flex;
      flex-direction: column;
    }
    .field :global(.ProseMirror) {
      flex: 1 0 auto;
    }
  }
  .gap {
    flex: 1;
  }
</style>
