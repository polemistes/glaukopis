<script lang="ts">
  /**
   * A text written on the phone (stage 6 of
   * `docs/plans/a-general-writing-program.md`), as the window of a snippet
   * writes one (`notebook/window/`): the editor of the texts
   * over the body schema, with the one row of tools over the keyboard
   * (`ToolRow`), a picture or a photograph put in where the
   * cursor is. What is written is
   * kept a moment after each change, and is there when the place is next
   * opened; *Done* makes it a document in the folder of the Inbox that
   * receives (`making.ts`), and goes back to the Inbox. An empty text makes
   * nothing.
   */
  import { onMount } from 'svelte';
  import { Node } from 'prosemirror-model';
  import type { EditorState } from 'prosemirror-state';
  import { prosemirrorToYXmlFragment } from 'y-prosemirror';
  import * as Y from 'yjs';
  import {
    noteWindowKeep,
    noteWindowSend,
    noteWindowStart,
    type NoteText,
  } from '$lib/api/notewindow';
  import { insertFigure } from '$lib/editor/base/commands';
  import RichText from '$lib/editor/RichText.svelte';
  import { bodySchema } from '$lib/project/model/schema';
  import { t } from '$lib/i18n';
  import { snippetHolder } from '$lib/notebook/window/holder';
  import { isEmptySnippet, snippetTextOf } from '$lib/notebook/window/text';
  import { begunWith } from '$lib/notebook/window/unsent';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { describeError, notifyError } from '$lib/ui/toast.svelte';
  import { takeInbox } from './making';
  import { places } from './places.svelte';
  import ToolRow from './ToolRow.svelte';
  import TopBar from './TopBar.svelte';

  const doc = new Y.Doc();
  const fragment = doc.getXmlFragment('text');
  const holder = snippetHolder(doc, fragment);

  /** Whether what was written before and not sent has been read: the editor is made then. */
  let ready = $state(false);
  let text = $state<RichText>();
  let empty = $state(true);
  let sending = $state(false);
  let taking = $state(false);
  let canUndo = $state(false);
  let canRedo = $state(false);
  const undoable = () => {
    canUndo = holder.undoManager.undoStack.length > 0;
    canRedo = holder.undoManager.redoStack.length > 0;
  };
  holder.undoManager.on('stack-item-added', undoable);
  holder.undoManager.on('stack-cleared', undoable);
  // After each undo and redo: a step that found nothing to do is gone, and is told by no `stack-item-popped`.
  doc.on('afterTransaction', ({ origin }: Y.Transaction) => {
    if (origin === holder.undoManager) undoable();
  });

  /** A text kept before, as the editor shows it: as it was, else its words line by line. */
  function shownOf(kept: NoteText): Node | null {
    try {
      const node = Node.fromJSON(bodySchema, kept.doc);
      node.check();
      return node;
    } catch {
      const lines = kept.words.split(/\r?\n/).filter((l) => l.trim());
      if (!lines.length) return null;
      return bodySchema.node(
        'doc',
        null,
        lines.map((l) => bodySchema.node('paragraph', null, [bodySchema.text(l)])),
      );
    }
  }

  onMount(() => {
    noteWindowStart()
      .then(async (start) => {
        const { unsent, isSent } = await begunWith(start.unsent);
        if (isSent) void takeInbox();
        const before = unsent ? shownOf(unsent) : null;
        if (before) {
          prosemirrorToYXmlFragment(before, fragment);
          // The history begins here: what was there is not undone, as in the window of a snippet.
          holder.undoManager.clear();
          empty = isEmptySnippet(unsent!);
        }
      })
      .catch((error) => console.warn('what was written before could not be read', error))
      .finally(() => (ready = true));
    return () => {
      void keepNow().catch(() => {});
    };
  });

  // ---- keeping what is written ----

  const KEEP_AFTER = 400;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let queue: Promise<unknown> = Promise.resolve();
  let sent = false;
  let lastDoc: Node | null = null;

  function textNow(): NoteText | null {
    const view = text?.getView();
    return view ? snippetTextOf(view.state.doc) : null;
  }

  function keepNow(): Promise<void> {
    clearTimeout(timer);
    const now = textNow();
    if (sent || !now) return queue.then(() => {});
    const done = queue.then(() => noteWindowKeep(now));
    queue = done.catch((error) => console.warn('the text was not kept', error));
    return done;
  }

  function changed(state: EditorState) {
    if (state.doc === lastDoc) return;
    lastDoc = state.doc;
    empty = isEmptySnippet(snippetTextOf(state.doc));
    clearTimeout(timer);
    timer = setTimeout(() => void keepNow().catch(() => {}), KEEP_AFTER);
  }

  // ---- the tools ----

  /** Pictures chosen or photographed, put into the text where the cursor is, one after another. */
  async function take(files: File[]) {
    taking = true;
    try {
      for (const file of files) {
        const figure = await holder.pictureFromBlob(file, file.name || 'photograph.jpg');
        const view = text?.getView();
        if (figure && view) insertFigure(figure)(view.state, view.dispatch);
      }
    } catch (error) {
      notifyError(t('figures-picture-not-taken'), error);
    } finally {
      taking = false;
    }
  }

  // ---- sending ----

  /** Makes the text a document, and goes back to the Inbox; where it cannot be kept, it stays and says why. */
  async function done() {
    const now = textNow();
    if (!now || isEmptySnippet(now) || sending) {
      if (!sending) places.up();
      return;
    }
    sending = true;
    clearTimeout(timer);
    try {
      await queue;
      await noteWindowSend(now);
      sent = true;
      void takeInbox();
      places.up();
    } catch (error) {
      notifyError(t('phone-text-not-made'), describeError(error) ?? error);
    } finally {
      sending = false;
    }
  }
</script>

<section class="place" data-phone-write-place>
  <TopBar back title={t('phone-new-snippet')}>
    <button
      type="button"
      class="done"
      data-phone-done
      disabled={sending}
      onclick={() => void done()}
    >
      {#if sending}<Spinner size={16} />{/if}
      {empty ? t('common-close') : t('common-done')}
    </button>
  </TopBar>
  <div class="text" data-phone-text>
    {#if ready}
      <RichText
        bind:this={text}
        {holder}
        {fragment}
        kind="body"
        placeholder={t('notebook-write')}
        autofocus="end"
        onstate={(v) => changed(v.state)}
      />
    {/if}
  </div>
  <ToolRow
    {canUndo}
    {canRedo}
    {taking}
    onundo={() => holder.undo()}
    onredo={() => holder.redo()}
    ontake={(files) => void take(files)}
  />
</section>

<style>
  .place {
    display: flex;
    flex-direction: column;
    min-height: 0;
  }
  .text {
    flex: 1;
    overflow-y: auto;
    padding: var(--space-3);
  }
  .done {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border: none;
    background: none;
    color: var(--accent);
    font: inherit;
    font-weight: 600;
    padding: 6px 10px;
  }
</style>
