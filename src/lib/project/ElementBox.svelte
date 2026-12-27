<script module lang="ts">
  /**
   * Where the box was last put by hand in each view, for the session: the
   * next element opened in the view of that element opens there. Not kept
   * with the project.
   */
  const putAt = new Map<string, { x: number; y: number }>();
</script>

<script lang="ts">
  import X from '@lucide/svelte/icons/x';
  import type { EditorView } from 'prosemirror-view';
  import { onDestroy, tick, untrack } from 'svelte';
  import type { KeyAction } from '$lib/editor/base/ui.svelte';
  import { citationLabel } from '$lib/editor/base/references.svelte';
  import RichText from '$lib/editor/RichText.svelte';
  import { holderOf } from '$lib/editor/project-holder';
  import WritingTools from '$lib/editor/WritingTools.svelte';
  import { editorUi } from '$lib/editor/base/ui.svelte';
  import { numbering, pointerText } from '$lib/figures/numbering.svelte';
  import { t } from '$lib/i18n';
  import SearchBar from '$lib/search/SearchBar.svelte';
  import { TextSearch, type Surface } from '$lib/search/text.svelte';
  import { place, type RectLike } from '$lib/ui/floating';
  import IconButton from '$lib/ui/IconButton.svelte';
  import type { Project } from './model/project.svelte';
  import { PROJECT } from './model/types';
  import { keyOf } from '$lib/shell/keys.svelte';

  interface Props {
    project: Project;
    id: string;
    anchor: RectLike;
    /** The element whose document the element is read as part of: the nearest typeset one at or over the element in view; the project where none is given. */
    at?: string | null;
    /** The element in view, where a citation that was found is gone through; `at`, where it is not given. */
    inView?: string | null;
    /** Where to begin: in the name, or in the text. */
    begin?: 'title' | 'body';
    onkeep: (id: string) => void;
    onclose: () => void;
  }

  let {
    project,
    id,
    anchor,
    at = null,
    inView = null,
    begin = 'body',
    onkeep,
    onclose,
  }: Props = $props();

  let el = $state<HTMLDivElement>();
  let name = $state<ReturnType<typeof RichText>>();
  let body = $state<ReturnType<typeof RichText>>();

  const node = $derived(project.node(id));
  const title = $derived(project.fragment(id, 'title'));
  const text = $derived(project.fragment(id, 'body'));
  /** The element whose document the numbers and the tools are of. */
  const within = $derived(at ?? PROJECT);

  const MARGIN = 12;

  /** Where the box stands since it was dragged, or null while it stands beside its element. */
  let moved: { x: number; y: number } | null = untrack(() => putAt.get(within) ?? null);

  /** Puts the box where it was dragged to, kept within the window, or beside its element. */
  function position() {
    if (!el) return;
    if (!moved) {
      place(el, anchor, { side: 'right', align: 'start', gap: 14, margin: MARGIN });
      return;
    }
    const x = Math.max(MARGIN, Math.min(moved.x, window.innerWidth - el.offsetWidth - MARGIN));
    const y = Math.max(MARGIN, Math.min(moved.y, window.innerHeight - el.offsetHeight - MARGIN));
    el.style.left = `${Math.round(x)}px`;
    el.style.top = `${Math.round(y)}px`;
  }

  $effect(() => {
    if (!el) return;
    void anchor;
    position();
    const observer = new ResizeObserver(() => requestAnimationFrame(position));
    observer.observe(el);
    return () => observer.disconnect();
  });

  /**
   * The box is dragged by the header, around the name: not by the name
   * itself, which is written in, nor by the button that closes it. Once
   * moved it stays where it was put, and the next box of the view opens there.
   */
  function grab(event: PointerEvent) {
    if (event.button !== 0 || !el) return;
    const target = event.target as HTMLElement;
    if (target.closest('.box-title, button')) return;
    event.preventDefault();
    const header = event.currentTarget as HTMLElement;
    const start = { x: event.clientX, y: event.clientY };
    const was = { x: el.offsetLeft, y: el.offsetTop };
    let dragged = false;
    header.setPointerCapture(event.pointerId);
    const onmove = (e: PointerEvent) => {
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (!dragged && Math.hypot(dx, dy) < 3) return;
      dragged = true;
      moved = { x: was.x + dx, y: was.y + dy };
      position();
    };
    const onup = () => {
      header.removeEventListener('pointermove', onmove);
      header.removeEventListener('pointerup', onup);
      header.removeEventListener('pointercancel', onup);
      if (dragged && moved) putAt.set(within, moved);
    };
    header.addEventListener('pointermove', onmove);
    header.addEventListener('pointerup', onup);
    header.addEventListener('pointercancel', onup);
  }

  // The element may go while its box is open: deleted by a collaborator, or by undo.
  $effect(() => {
    if (!node) onclose();
  });

  $effect(() => {
    const outside = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target || !el || el.contains(target)) return;
      if (target.closest('.popover, .menu, dialog, .backdrop, .note-panel, .bar, .toaster')) return;
      // What stands at the side to be put into the text is part of the writing.
      if (target.closest('[data-beside-text]')) return;
      onclose();
    };
    window.addEventListener('pointerdown', outside, true);
    return () => window.removeEventListener('pointerdown', outside, true);
  });

  // ---- searching the name and the text ----

  let searching = $state<TextSearch | null>(null);
  let bar = $state<ReturnType<typeof SearchBar>>();

  const surface: Surface = {
    get project() {
      return project;
    },
    elements: () => [id],
    labels: () => ({
      citation: citationLabel,
      crossref: (target, form) => pointerText(numbering.of(project, within).byId.get(target), form),
    }),
    holder: (_element, part) =>
      el?.querySelector<HTMLElement>(part === 'title' ? 'header .rich-text' : '.text .rich-text') ??
      null,
    inView: () => null,
    // The box stands over the page, where the web view does not draw highlights.
    editorsDraw: true,
    reveal: async (_element, part) => (part === 'title' ? name : body)?.getView() ?? null,
    where: (view) =>
      view === name?.getView()
        ? { element: id, part: 'title' }
        : view === body?.getView()
          ? { element: id, part: 'body' }
          : null,
    looked: () => id,
    scroller: () => el?.querySelector<HTMLElement>('.text') ?? null,
  };

  /** Opens the search in the box, or turns to it; with `replacing`, to the field of what replaces. */
  function find(replacing: boolean) {
    const view = [name?.getView(), body?.getView()].find((v) => v?.hasFocus()) ?? null;
    if (!searching) searching = new TextSearch(surface);
    searching.open(replacing, view);
    tick().then(() => (replacing ? bar?.focusReplace() : bar?.focusQuery()));
  }

  function closeSearch(focus: boolean) {
    const s = searching;
    searching = null;
    void s?.close(focus);
  }

  onDestroy(() => void searching?.close(false));

  function onkeydown(event: KeyboardEvent) {
    const mod = event.ctrlKey || event.metaKey;
    const letter = keyOf(event);
    // Ctrl+F searches the name and the text, Ctrl+H replaces; F3 goes on to the next.
    const plain = mod && !event.altKey && !event.shiftKey;
    if (event.key === 'F3' || (plain && (letter === 'f' || letter === 'h'))) {
      event.preventDefault();
      if (event.key !== 'F3') find(letter === 'h');
      else if (!searching) find(false);
      else if (event.shiftKey) searching.previous();
      else searching.next();
    }
    // The search through everything is reached from here as from anywhere.
    if (mod && event.shiftKey && letter === 'f') return;
    event.stopPropagation();
  }

  function titleAction(action: KeyAction): boolean {
    if (action === 'enter' || action === 'down-out' || action === 'tab') {
      body?.focus('start');
      return true;
    }
    if (action === 'escape') {
      if (searching) closeSearch(false);
      else onclose();
      return true;
    }
    return false;
  }

  function bodyAction(action: KeyAction, _view: EditorView): boolean {
    if (action === 'escape') {
      if (editorUi.picking || editorUi.citation) return false;
      // The search is closed first; the box stays.
      if (searching) closeSearch(false);
      else onclose();
      return true;
    }
    return false;
  }
</script>

{#if node && title && text}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    bind:this={el}
    class="box"
    role="dialog"
    aria-label={t('project-element')}
    tabindex="-1"
    {onkeydown}
  >
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <header onpointerdown={grab}>
      <RichText
        bind:this={name}
        holder={holderOf(project)}
        fragment={title}
        kind="title"
        placeholder={t('project-name-placeholder')}
        autofocus={begin === 'title' ? 'all' : null}
        onaction={titleAction}
        class="box-title"
      />
      <IconButton label={t('common-close')} shortcut="Esc" size="sm" onclick={onclose}
        ><X size={14} /></IconButton
      >
    </header>

    <!-- Come to by F6 from the text, where Tab sets a line in. -->
    <div class="tools" data-window-part><WritingTools {project} scope={el} at={within} /></div>
    {#if searching}
      <div class="find">
        <SearchBar bind:this={bar} search={searching} compact onclose={() => closeSearch(true)} />
      </div>
    {/if}

    <div class="text">
      <RichText
        bind:this={body}
        holder={holderOf(project)}
        fragment={text}
        kind="body"
        element={id}
        at={within}
        inView={inView ?? undefined}
        placeholder={t('project-write-here')}
        autofocus={begin === 'body' ? 'end' : null}
        onaction={bodyAction}
        oncite={onkeep}
      />
    </div>

    {#if node.words}
      <footer><span class="count">{t('project-words', { count: node.words })}</span></footer>
    {/if}
  </div>
{/if}

<style>
  .box {
    position: fixed;
    z-index: 600;
    left: 0;
    top: 0;
    display: flex;
    flex-direction: column;
    width: min(500px, calc(100vw - 32px));
    max-height: min(640px, calc(100vh - 32px));
    background: var(--paper-raised);
    border: 1px solid var(--line);
    border-radius: var(--radius-l);
    box-shadow: var(--shadow-3);
    outline: none;
    animation: appear var(--slow) var(--ease);
  }
  .box:global([data-drop-over]) {
    box-shadow:
      0 0 0 2px var(--accent),
      var(--shadow-3);
  }
  @keyframes appear {
    from {
      opacity: 0;
      transform: translateY(4px) scale(0.99);
    }
  }
  header {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 16px 12px 4px 22px;
    flex: none;
    /* The box is dragged by the room around the name. */
    cursor: move;
    touch-action: none;
  }
  header :global(.box-title) {
    flex: 1;
    cursor: text;
  }
  header :global(.box-title .prose) {
    font-size: 20px;
    letter-spacing: -0.005em;
  }
  .tools {
    flex: none;
    margin: 2px 12px 0 13px;
    padding-bottom: 5px;
    border-bottom: 1px solid var(--line);
  }
  .find {
    flex: none;
    margin: 0 12px;
  }
  .find :global(.search-bar) {
    padding: 5px 0;
    background: transparent;
  }
  .text {
    flex: 1;
    min-height: 120px;
    overflow-y: auto;
    padding: 12px 22px 16px;
    cursor: text;
  }
  .text :global(.prose) {
    min-height: 96px;
  }
  footer {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px 8px 16px;
    flex: none;
    border-top: 1px solid var(--line);
    background: var(--paper);
    border-radius: 0 0 var(--radius-l) var(--radius-l);
  }
  .count {
    flex: none;
    font-size: var(--text-xs);
    color: var(--ink-4);
  }
</style>
