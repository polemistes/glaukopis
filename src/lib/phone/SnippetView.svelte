<script module lang="ts">
  import type { TextHolder } from '$lib/editor/holder';
  import { holderOfNotebook } from '$lib/notebook/holder';
  import type { Notebook } from '$lib/notebook/model/notebook.svelte';

  const holders = new WeakMap<Notebook, TextHolder>();

  /** The notebook as what holds the text of a snippet on the phone, with citing off: one for each notebook. */
  function holderFor(notebook: Notebook): TextHolder {
    let holder = holders.get(notebook);
    if (!holder) {
      holder = { ...holderOfNotebook(notebook), cites: false };
      holders.set(notebook, holder);
    }
    return holder;
  }
</script>

<script lang="ts">
  /**
   * A snippet, on the phone (stage 2 of `docs/plans/an-app-for-android.md`,
   * part D; its two kinds are those of the second round of stage 3 of
   * `docs/plans/snippets-and-stacks.md`). At the top the row with Back, and
   * More at its right end, which opens a sheet with Put in a stack, Redo and
   * Delete. Under it, scrolled: the name in one line; of an image snippet its
   * picture as wide as the screen, and the words read in it where it has
   * been read (on a computer); the tags, the box (a button that opens the
   * sheet of the boxes) and, where the snippet lies in a stack, the stack (a
   * button that opens the sheet of the stacks of the box); of a text snippet
   * its text; and last two plain lists, *From*, a line for each source, each
   * opening the sheet of its source, and *About*, what else is known of it,
   * each a name and a value. At the foot, and so over the keyboard, the row
   * of tools. A snippet shown is looked at; where it is there no more,
   * deleted here or on another device, the view goes back.
   */
  import { onMount, tick, untrack } from 'svelte';
  import BoxIcon from '@lucide/svelte/icons/box';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import Layers from '@lucide/svelte/icons/layers';
  import Redo2 from '@lucide/svelte/icons/redo-2';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import type { EditorState } from 'prosemirror-state';
  import RichText from '$lib/editor/RichText.svelte';
  import Thumb from '$lib/files/Thumb.svelte';
  import { t } from '$lib/i18n';
  import type { Source } from '$lib/notebook/model/types';
  import { boxName, chipsOf } from '$lib/notebook/page.svelte';
  import { sourceLabel } from '$lib/notebook/sources';
  import TagsField from '$lib/notebook/TagsField.svelte';
  import { testHook, testing } from '$lib/shell/testing';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { describeError, notifyError, toasts } from '$lib/ui/toast.svelte';
  import { fromBase64 } from '$lib/util/base64';
  import BoxSheet from './BoxSheet.svelte';
  import { aboutLines, sortName } from './known';
  import { places } from './places.svelte';
  import Sheet from './Sheet.svelte';
  import { stackName } from './rows';
  import SourceSheet from './SourceSheet.svelte';
  import StackSheet from './StackSheet.svelte';
  import { takePictures, type Added } from './taking';
  import ToolRow from './ToolRow.svelte';
  import TopBar from './TopBar.svelte';
  import { toolCommand, type FileTool, type TextTool } from './tools';

  let {
    notebook,
    id,
    fresh = false,
  }: { notebook: Notebook; id: string; fresh?: boolean } = $props();

  const holder = $derived(holderFor(notebook));
  const snippet = $derived(notebook.snippet(id));
  const fragment = $derived(notebook.fragment(id));
  const chips = $derived(snippet ? chipsOf(notebook, snippet) : []);
  /** What else is known of it, a line each. */
  const about = $derived(snippet ? aboutLines(snippet) : []);
  /** Whether it is an image snippet: its picture is shown, and it has no text to write in. */
  const image = $derived(snippet?.kind === 'image' ? snippet.image : null);
  /** The words read in its image, where it has been read (on a computer); none where it has not. */
  const read = $derived(image ? (notebook.files.get(image.hash)?.text ?? '').trim() : '');
  const box = $derived(
    snippet ? (notebook.boxes.find((b) => b.id === snippet.box) ?? notebook.boxes[0]) : null,
  );
  /** The stack the snippet lies in; none where it lies loose. */
  const stack = $derived(snippet?.in ? (notebook.stacks.get(snippet.in) ?? null) : null);

  let text = $state<ReturnType<typeof RichText>>();
  /** The state of the text, for the row of tools. */
  let current = $state.raw<EditorState | null>(null);
  /** Whether the text has the cursor: the tools of the text are there to be pressed only then. */
  let focused = $state(false);
  /** Whether files are being taken in: the buttons that bring them are not there to be pressed meanwhile. */
  let taking = $state(false);

  let moreOpen = $state(false);
  let boxesOpen = $state(false);
  let stacksOpen = $state(false);
  /** The source whose sheet is open: a chip pressed. */
  let opened = $state<{ source: Source | null } | null>(null);

  // The name as it is typed: what is written in the notebook is trimmed, so
  // the field keeps its own words while they are written, and takes the
  // name anew where it is changed otherwise, as by undo or another device.
  let name = $state(untrack(() => notebook.snippet(id)?.name ?? ''));
  $effect(() => {
    const now = snippet?.name ?? '';
    untrack(() => {
      if (now !== name.trim()) name = now;
    });
  });

  // A snippet made to be written in (Write, or New snippet on the icon) and
  // left with nothing written is not kept: its place is left, by Done, Back
  // or the arrow, and it goes, with nothing said and nothing to undo.
  const madeAs = untrack(() => notebook.snippet(id)?.name ?? '');
  onMount(() => () => {
    if (fresh) notebook.dropUnwritten(id, madeAs);
  });

  /** Done, on a snippet made to be written in: back where Write was pressed, as Back goes; out of the app where it was entered from outside. */
  function done() {
    text?.getView()?.dom.blur();
    places.back();
  }

  // A snippet shown is looked at.
  $effect(() => {
    if (snippet && !snippet.seen) untrack(() => notebook.lookedAt(id));
  });

  // Where the snippet is there no more, the view goes back: once, and with
  // nothing of its own lying over it, so that the arrow leaves the place.
  // It goes up and does not go back: a snippet arrived at from outside, and
  // deleted, shows the snippets, and the app stays where it is.
  let present = false;
  $effect(() => {
    if (snippet) {
      present = true;
      return;
    }
    if (!present) return;
    present = false;
    untrack(() => void leave());
  });

  async function leave() {
    moreOpen = false;
    boxesOpen = false;
    stacksOpen = false;
    opened = null;
    await tick();
    const at = places.current;
    if (at.at === 'note' && at.snippet === id) places.up();
  }

  /** A tool of the text pressed: done where the cursor is, which stays there. */
  function run(tool: TextTool) {
    const view = text?.getView();
    if (!view) return;
    toolCommand(tool)(view.state, view.dispatch, view);
    view.focus();
  }

  /** Deletes the snippet, as a step of undo of its own, and says so with Undo; the view goes back as the snippet goes. */
  async function remove() {
    moreOpen = false;
    await tick();
    notebook.checkpoint();
    notebook.deleteSnippets([id]);
    notebook.checkpoint();
    toasts.show(
      {
        kind: 'info',
        message: t('notebook-deleted', { count: 1 }),
        action: { label: t('common-undo'), run: () => notebook.undo() },
      },
      7000,
    );
  }

  /** Opens the sheet of the stacks, in place of the menu. */
  async function putInStack() {
    moreOpen = false;
    await tick();
    stacksOpen = true;
  }

  function redo() {
    notebook.redo();
    moreOpen = false;
  }

  /**
   * Pictures chosen in the picker or photographed, made image snippets
   * beside this one (`takePictures`): in its stack after it where it lies in
   * one, else loose in its box. A file that is no picture is refused, and what
   * could not be taken is said once, when all are done, with the reasons, a
   * line each. What was made is said, with Show to go to it. After a
   * photograph that was taken in the Android part is told, so that the file
   * the camera left is removed; not after one that failed, whose file it finds
   * at the next start.
   */
  async function takeIn(files: File[], from: FileTool): Promise<void> {
    if (taking) return;
    taking = true;
    let added: Added | null = null;
    try {
      added = await takePictures(notebook, files, from === 'photograph' ? 'camera' : 'file', id);
    } catch (error) {
      notifyError(t('notebook-files-not-taken'), error);
    } finally {
      taking = false;
    }
    if (!added) return;
    if (added.problems.length)
      notifyError(t('notebook-files-not-taken'), added.problems.slice(0, 4).join('\n'));
    const { unit, count } = added;
    if (unit)
      toasts.show(
        {
          kind: 'info',
          message: t('phone-pictures-added', { count }),
          action: { label: t('common-show'), run: () => show(unit) },
        },
        7000,
      );
    if (from === 'photograph' && count) window.glaukopisAndroid?.photographed?.();
  }

  /** Goes to what was made of pictures: the image snippet, or the stack of them. */
  function show(unit: string) {
    if (notebook.stacks.has(unit)) places.go({ at: 'stack', stack: unit });
    else if (notebook.snippet(unit)) places.go({ at: 'note', snippet: unit });
  }

  /** A picture put beside the snippet in view as Picture puts one, for the scripts. */
  async function file(fileName: string, content64: string): Promise<void> {
    const bytes = fromBase64(content64);
    await takeIn([new File([bytes.slice()], fileName)], 'file');
  }

  // The scripts put a picture or a file beside the snippet in view through the hooks of the phone's page.
  onMount(() => {
    if (!testing) return;
    const hooks = (window as unknown as { __glaukopisPhone?: Record<string, unknown> })
      .__glaukopisPhone;
    if (hooks) Object.assign(hooks, { picture: file, file });
    else testHook('__glaukopisPhone', { picture: file, file });
    return () => {
      const now = (window as unknown as { __glaukopisPhone?: Record<string, unknown> })
        .__glaukopisPhone;
      if (now?.file === file) {
        delete now.picture;
        delete now.file;
      }
    };
  });
</script>

<section class="note" data-phone-note={id}>
  <TopBar back>
    {#if fresh && !image}
      <button type="button" class="done" data-phone-done onclick={done}>
        {t('common-done')}
      </button>
    {/if}
    <IconButton
      label={t('phone-more')}
      aria-haspopup="dialog"
      data-phone-more
      onclick={() => (moreOpen = true)}
    >
      <Ellipsis size={20} />
    </IconButton>
  </TopBar>

  <div class="scroller">
    <div class="column">
      <input
        bind:value={name}
        class="name"
        placeholder={t('notebook-name')}
        aria-label={t('notebook-name')}
        enterkeyhint="next"
        autocomplete="off"
        data-phone-name
        oninput={() => notebook.setName(id, name)}
        onkeydown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            // An image snippet has no text to go on in: the keyboard goes down.
            if (text) text.focus('start');
            else e.currentTarget.blur();
          }
        }}
      />

      {#if image}
        <!-- The picture as wide as the screen, as high as it then is. -->
        <div class="picture" data-phone-picture>
          <Thumb
            hash={image.hash}
            extension={image.extension}
            whole
            alt={image.alt || snippet?.name || ''}
          />
        </div>
        {#if read}
          <section class="read" aria-label={t('notebook-text-read')} data-phone-read>
            <h3 class="overline">{t('notebook-text-read')}</h3>
            <p class="read-words">{read}</p>
          </section>
        {/if}
      {/if}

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

      {#if box}
        <div class="where">
          <button type="button" class="box" data-phone-box onclick={() => (boxesOpen = true)}>
            <BoxIcon size={18} />
            <span class="box-name">{boxName(box)}</span>
          </button>
          {#if stack}
            <button
              type="button"
              class="box"
              data-phone-in-stack={stack.id}
              onclick={() => (stacksOpen = true)}
            >
              <Layers size={18} />
              <span class="box-name">{stackName(stack)}</span>
            </button>
          {/if}
        </div>
      {/if}

      {#if fragment}
        <div
          class="text"
          data-phone-text
          onfocusin={() => (focused = true)}
          onfocusout={() => (focused = false)}
        >
          <RichText
            bind:this={text}
            {holder}
            {fragment}
            kind="body"
            placeholder={t('notebook-write')}
            autofocus={fresh ? 'end' : null}
            onstate={(view) => (current = view.state)}
            onfocus={(view) => (current = view.state)}
          />
        </div>
      {/if}

      {#if chips.length}
        <section class="known" aria-label={t('phone-from')} data-phone-sources>
          <h3 class="overline">{t('phone-from')}</h3>
          {#each chips as chip (chip.id ?? '')}
            <button
              type="button"
              class="line press"
              class:wanting={!chip.source}
              data-phone-source={chip.id ?? 'none'}
              onclick={() => (opened = { source: chip.source })}
            >
              <span class="line-name">{sortName(chip.source)}</span>
              <span class="line-value">{sourceLabel(chip.source)}</span>
            </button>
          {/each}
        </section>
      {/if}

      {#if about.length}
        <section class="known" aria-label={t('phone-about')} data-phone-known>
          <h3 class="overline">{t('phone-about')}</h3>
          {#each about as line (line.key)}
            <div class="line" data-phone-known-line={line.key}>
              <span class="line-name">{line.name}</span>
              <span class="line-value">{line.value}</span>
            </div>
          {/each}
        </section>
      {/if}
    </div>
  </div>

  <ToolRow
    state={current}
    {focused}
    text={!image}
    canUndo={notebook.canUndo}
    {taking}
    onrun={run}
    onundo={() => notebook.undo()}
    ontake={(files, from) => void takeIn(files, from)}
  />

  <!-- The sheets lie over the place, from the bottom of the screen. -->
  <Sheet open={moreOpen} title={t('phone-more')} onclose={() => (moreOpen = false)}>
    <div class="more">
      <button type="button" class="action" data-phone-stack-put onclick={() => void putInStack()}>
        <Layers size={20} />
        <span>{t('phone-stack-put')}</span>
      </button>
      <button
        type="button"
        class="action"
        disabled={!notebook.canRedo}
        data-phone-redo
        onclick={redo}
      >
        <Redo2 size={20} />
        <span>{t('notebook-redo')}</span>
      </button>
      <button type="button" class="action danger" data-phone-delete onclick={() => void remove()}>
        <Trash2 size={20} />
        <span>{t('common-delete')}</span>
      </button>
    </div>
  </Sheet>

  <BoxSheet {notebook} snippet={id} open={boxesOpen} onclose={() => (boxesOpen = false)} />
  <StackSheet {notebook} snippet={id} open={stacksOpen} onclose={() => (stacksOpen = false)} />

  {#if opened}
    <SourceSheet {notebook} snippet={id} source={opened.source} onclose={() => (opened = null)} />
  {/if}
</section>

<style>
  .done {
    min-height: 44px;
    padding: 0 14px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--accent);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .done:active {
    background: var(--paper-hover);
  }
  .note {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    min-width: 0;
    background: var(--paper);
    color: var(--ink);
  }
  /* What is left under the row is scrolled, and the text fills what the
     rest leaves of it: the whole of it takes the finger, not the lines
     written alone. */
  .scroller {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    overflow-x: hidden;
    overflow-y: auto;
  }
  .column {
    display: flex;
    flex-direction: column;
    flex: 1 0 auto;
    min-width: 0;
    padding: 8px 16px 16px;
  }
  .name {
    width: 100%;
    min-width: 0;
    min-height: 44px;
    padding: 0;
    border: none;
    background: transparent;
    outline: none;
    color: var(--ink);
    font-family: var(--font-text);
    font-size: 1.4em;
    font-weight: 600;
  }
  .name::placeholder {
    color: var(--ink-4);
    font-weight: 400;
  }
  /* Where the snippet lies: its box and, where it lies in one, its stack. */
  .where {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    gap: 8px;
    margin-top: 4px;
  }
  .box {
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    gap: 8px;
    max-width: 100%;
    min-height: 44px;
    padding: 0 12px 0 10px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    color: var(--ink-2);
    font: inherit;
    font-size: var(--text-sm);
    cursor: pointer;
  }
  .box:active {
    background: var(--paper-hover);
  }
  .box-name {
    min-width: 0;
    overflow-wrap: anywhere;
    text-align: left;
  }
  .text {
    display: flex;
    flex-direction: column;
    flex: 1 0 auto;
    min-height: 8em;
    margin-top: 12px;
  }
  .text :global(.rich-text) {
    display: flex;
    flex-direction: column;
    flex: 1 0 auto;
  }
  .text :global(.ProseMirror) {
    flex: 1 0 auto;
    outline: none;
    font-family: var(--font-editor, var(--font-text));
    font-size: var(--text-size);
  }
  /* The picture of an image snippet, and the words read in it. */
  .picture {
    margin-top: 8px;
    border-radius: var(--radius-s);
    overflow: hidden;
  }
  .read {
    margin-top: 12px;
  }
  .read-words {
    margin: 4px 0 0;
    font-family: var(--font-editor, var(--font-text));
    font-size: var(--text-size);
    line-height: 1.5;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    user-select: text;
  }
  /* From and About: plain lines of a name and a value, nothing between them. */
  .known {
    margin-top: 24px;
    padding-top: 8px;
    border-top: 1px solid var(--line);
  }
  .known + .known {
    margin-top: 12px;
    border-top: none;
    padding-top: 0;
  }
  .line {
    display: grid;
    grid-template-columns: minmax(5.5em, 32%) minmax(0, 1fr);
    gap: 4px 12px;
    align-items: baseline;
    width: 100%;
    min-height: 36px;
    padding: 6px 0;
    border: none;
    background: transparent;
    color: var(--ink);
    font: inherit;
    font-size: var(--text-sm);
    text-align: left;
  }
  .line.press {
    min-height: 44px;
    cursor: pointer;
  }
  .line.press:active {
    background: var(--paper-hover);
  }
  .line-name {
    color: var(--ink-3);
    overflow-wrap: anywhere;
  }
  .line-value {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .line.wanting .line-value {
    color: var(--warn);
  }
  .more {
    display: flex;
    flex-direction: column;
    padding-bottom: 8px;
  }
  .action {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    min-height: 48px;
    padding: 8px 16px;
    border: none;
    background: transparent;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .action:active:not(:disabled) {
    background: var(--paper-hover);
  }
  .action:disabled {
    color: var(--ink-4);
    cursor: default;
  }
  .action.danger {
    color: var(--danger, var(--ink));
  }
</style>
