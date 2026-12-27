<script lang="ts">
  import BookOpenText from '@lucide/svelte/icons/book-open-text';
  import FileText from '@lucide/svelte/icons/file-text';
  import EyeOff from '@lucide/svelte/icons/eye-off';
  import FileInput from '@lucide/svelte/icons/file-input';
  import GitCompare from '@lucide/svelte/icons/git-compare';
  import Maximize2 from '@lucide/svelte/icons/maximize-2';
  import Minimize2 from '@lucide/svelte/icons/minimize-2';
  import MessageSquare from '@lucide/svelte/icons/message-square';
  import type { EditorView } from 'prosemirror-view';
  import { untrack } from 'svelte';
  import type { Says } from '$lib/document/window/what-they-are.svelte';
  import { commentsUi } from '$lib/comments/ui.svelte';
  import RichText from '$lib/editor/RichText.svelte';
  import { holderOf } from '$lib/editor/project-holder';
  import type { KeyAction } from '$lib/editor/base/ui.svelte';
  import { t } from '$lib/i18n';
  import { keysFor } from '$lib/shell/keys.svelte';
  import { initials } from '$lib/sharing/connection.svelte';
  import type { MenuItem } from '$lib/ui/menu.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import { compareCopy } from '$lib/project/copies.svelte';
  import { kindColour } from '$lib/project/model/kinds';
  import { kindLabel } from '$lib/project/model/parts';
  import PartWord from '$lib/project/PartWord.svelte';
  import { number, statusWords } from '$lib/project/status';
  import type { Other, Project } from '$lib/project/model/project.svelte';
  import type { NodeRecord } from '$lib/project/model/types';
  import type { Placed } from './layout';
  import type { Measuring } from './measuring';

  interface Props {
    project: Project;
    node: NodeRecord;
    /** The number before its name: as the document prints it, or its place in the tree, as the settings say. */
    numberShown?: string | null;
    placed: Placed;
    selected: boolean;
    /** Whether something dragged would be put under this element if dropped now. */
    target: boolean;
    /** Whether the element is being dragged. */
    lifted: boolean;
    renaming: boolean;
    hasChildren: boolean;
    /** Inherited: the element or one above it is left out of the document. */
    excluded: boolean;
    /** It is typeset by itself: its box carries the sign of the typesetting. */
    typeset?: boolean;
    /** Those of the others who are at this element. */
    others?: Other[];
    /** What it is in the document, where that is said. */
    says?: Says | null;
    /** The menu of that: of all that are chosen with it. */
    partMenu: () => MenuItem[];
    /** What measures it, with the others of its diagram. */
    measuring: Measuring;
    onrenamed: (id: string, action: KeyAction | 'blur') => void;
    /** The id of the element in the page, for those who hear it read: unique to its diagram. */
    domId?: string;
    /** What was typed before the name could be written in, and how it was ended: it goes in first. */
    typedAhead?: () => { text: string; then: KeyAction | null } | null;
    ontoggle: (id: string) => void;
    onlinkstart: (id: string, event: PointerEvent) => void;
    /** Makes the element the one in view: a button on it, under the pointer or selected. */
    onenter?: (id: string) => void;
    /** On the element in view: goes up, to the element over it, with a button where the other is. */
    onleave?: () => void;
    /** While the diagram is read as a picture: nothing lit, nothing moving, no comments. */
    still?: boolean;
  }

  let {
    project,
    node,
    numberShown = null,
    placed,
    selected,
    target,
    lifted,
    renaming,
    hasChildren,
    excluded,
    typeset = false,
    others = [],
    says = null,
    partMenu,
    measuring,
    domId,
    typedAhead,
    onrenamed,
    ontoggle,
    onlinkstart,
    onenter,
    onleave,
    still = false,
  }: Props = $props();

  let el = $state<HTMLDivElement>();

  // Depends on the element alone: it is measured for as long as it is
  // there, with the others of its diagram, and no longer when it goes.
  $effect(() => {
    if (!el) return;
    const target = el;
    return untrack(() => measuring.watch(node.id, target));
  });

  const title = $derived(project.fragment(node.id, 'title'));
  /** A copy whose original has changed since it was copied. */
  const behind = $derived(!!node.origin && project.copyOf(node.id)?.changed === true);
  /** The name of the original, where the element is a clone. */
  const originalName = $derived(
    node.include ? project.node(node.include)?.title || t('project-untitled') : '',
  );
  /** The threads of comments on it that are open. */
  const commented = $derived(project.threadsOf(node.id).filter((th) => !th.resolved));
  /** Its kind, with its colour, where it has one. */
  const kind = $derived(kindLabel(project, node.kind));
  /** The name of the element over it, which going up enters: said only of the element in view. */
  const above = $derived.by(() => {
    if (placed.depth !== 0 || !onleave) return '';
    const parent = project.tree().parent.get(node.id);
    return (parent && project.node(parent)?.title) || t('project-untitled');
  });

  function action(a: KeyAction, _view: EditorView): boolean {
    if (a === 'enter' || a === 'escape' || a === 'tab') {
      onrenamed(node.id, a);
      return true;
    }
    return false;
  }
</script>

<div
  bind:this={el}
  class="node depth-{Math.min(placed.level, 2)} {placed.side}"
  class:root={placed.depth === 0}
  class:selected
  class:target
  class:lifted
  class:renaming
  class:excluded
  class:plain={node.printed === false}
  class:pinned={placed.pinned}
  data-node={node.id}
  id={domId}
  role="treeitem"
  aria-label={kind
    ? `${node.title || t('project-untitled')} (${kind.name})`
    : node.title || t('project-untitled')}
  aria-selected={selected}
  class:kinded={!!kind}
  class:commented={!still && commented.length > 0}
  class:hot={!still && commentsUi.hovered?.element === node.id}
  class:still
  style:--kind={kind ? kindColour(kind.colour).ink : undefined}
  aria-level={placed.depth + 1}
  aria-expanded={hasChildren ? !node.collapsed : undefined}
  style:transform="translate({Math.round(placed.x - placed.w / 2)}px, {Math.round(
    placed.y - placed.h / 2,
  )}px)"
>
  <div class="caption">
    {#if typeset && !still && !renaming}<span
        class="document"
        role="img"
        aria-label={t('project-the-document')}
        use:tooltip={t('project-the-document')}
        data-document-sign><BookOpenText size={placed.depth === 0 ? 15 : 12} /></span
      >{/if}{#if renaming && title}
      <RichText
        holder={holderOf(project)}
        fragment={title}
        kind="title"
        placeholder={t('diagram-idea')}
        autofocus="all"
        onaction={action}
        onready={(view) => {
          const typed = typedAhead?.();
          if (!typed) return;
          if (typed.text) view.dispatch(view.state.tr.insertText(typed.text));
          if (typed.then) onrenamed(node.id, typed.then);
        }}
        onblur={() => {
          // The field of a new element that was left goes with it, and lets go of the keys as it goes.
          if (node as NodeRecord | undefined) onrenamed(node.id, 'blur');
        }}
        class="rename"
      />
    {:else if node.titleHtml}
      <!-- The name holds only the marks a name can have; its text is escaped. -->
      <!-- eslint-disable-next-line svelte/no-at-html-tags -->
      {#if numberShown}<span class="number">{numberShown}</span>{/if}<span class="name"
        >{@html node.titleHtml}</span
      >
    {:else}
      <span class="name unnamed">{t('project-untitled')}</span>
    {/if}
  </div>

  {#if !renaming && (!node.empty || node.include || excluded || behind || node.status || commented.length)}
    <div class="marks">
      {#if node.status}
        <span
          class="mark status {node.status}"
          aria-label={statusWords(node.status, node.words)}
          use:tooltip={statusWords(node.status, node.words)}
          ><span class="dot"></span>{#if node.status !== 'idea' && node.words}{number(
              node.words,
            )}{/if}</span
        >
      {/if}
      {#if behind}
        <button
          type="button"
          class="mark behind"
          aria-label={t('copy-changed-mark')}
          use:tooltip={t('copy-changed-mark')}
          tabindex="-1"
          onpointerdown={(e) => e.stopPropagation()}
          onclick={(e) => {
            e.stopPropagation();
            compareCopy(node.id);
          }}><GitCompare size={11} /></button
        >
      {/if}
      {#if commented.length}
        <button
          type="button"
          class="mark comments"
          aria-label={t('comments-mark', { count: commented.length })}
          use:tooltip={t('comments-mark-hint', { count: commented.length })}
          tabindex="-1"
          class:open={commentsUi.cards || commentsUi.shownOn.has(node.id)}
          onpointerdown={(e) => e.stopPropagation()}
          onclick={(e) => {
            e.stopPropagation();
            commentsUi.toggleOn(node.id);
          }}><MessageSquare size={10} />{commented.length}</button
        >
      {/if}
      {#if node.include}<span
          class="mark include"
          aria-label={t('project-clone-of', { name: originalName })}
          use:tooltip={t('project-clone-of', { name: originalName })}><FileInput size={11} /></span
        >{/if}
      {#if !node.empty}<span class="mark"><FileText size={11} /></span>{/if}
      {#if excluded}<span class="mark"><EyeOff size={11} /></span>{/if}
    </div>
  {/if}

  {#if says && !renaming}
    <PartWord {project} id={node.id} is={says.is} at="box" menu={partMenu} />
  {/if}

  {#if others.length}
    <div class="others">
      {#each others.slice(0, 3) as o (o.client)}
        <span
          class="other"
          style:background={o.color}
          use:tooltip={t('project-other-here', { name: o.name })}>{initials(o.name)}</span
        >
      {/each}
    </div>
  {/if}

  {#if hasChildren && !renaming}
    <button
      type="button"
      class="fold"
      class:folded={node.collapsed}
      aria-label={node.collapsed ? t('diagram-unfold-sub') : t('diagram-fold-sub')}
      use:tooltip={{
        text: node.collapsed ? t('diagram-unfold-sub') : t('diagram-fold-sub'),
        shortcut: keysFor('tree-fold'),
      }}
      tabindex="-1"
      onpointerdown={(e) => e.stopPropagation()}
      onclick={(e) => {
        e.stopPropagation();
        ontoggle(node.id);
      }}
    >
      {node.collapsed ? placed.hidden : '–'}
    </button>
  {/if}

  {#if !renaming && placed.depth !== 0 && onenter}
    <button
      type="button"
      class="corner enter"
      aria-label={t('diagram-open-as-map')}
      use:tooltip={{ text: t('diagram-open-as-map'), shortcut: keysFor('tree-enter') }}
      tabindex="-1"
      onpointerdown={(e) => e.stopPropagation()}
      ondblclick={(e) => e.stopPropagation()}
      onclick={(e) => {
        e.stopPropagation();
        onenter(node.id);
      }}
    >
      <Minimize2 size={11} />
    </button>
  {:else if !renaming && placed.depth === 0 && onleave}
    <button
      type="button"
      class="corner leave"
      aria-label={t('project-leave-map', { name: above })}
      use:tooltip={{ text: t('project-leave-map', { name: above }), shortcut: keysFor('tree-up') }}
      tabindex="-1"
      onpointerdown={(e) => e.stopPropagation()}
      ondblclick={(e) => e.stopPropagation()}
      onclick={(e) => {
        e.stopPropagation();
        onleave();
      }}
    >
      <Maximize2 size={11} />
    </button>
  {/if}

  {#if !renaming}
    <span
      class="link-handle"
      role="presentation"
      title={t('diagram-link-handle')}
      onpointerdown={(e) => {
        e.stopPropagation();
        onlinkstart(node.id, e);
      }}
    ></span>
  {/if}
</div>

<style>
  .node {
    /* Every shadow of a box begins with its edge: the colour of its label, where it has one. */
    --edge: 0 0 transparent;
    position: absolute;
    left: 0;
    top: 0;
    display: flex;
    align-items: center;
    gap: 7px;
    /* The canvas has no width of its own to take a share of. */
    width: max-content;
    max-width: 260px;
    min-height: 34px;
    padding: 6px 13px;
    background: var(--paper-raised);
    border: 1px solid var(--line-strong);
    border-radius: 9px;
    box-shadow: var(--edge), var(--shadow-1);
    color: var(--ink);
    font-family: var(--font-text);
    font-size: 14.5px;
    line-height: 1.3;
    cursor: default;
    will-change: transform;
    transition:
      box-shadow var(--fast) var(--ease),
      border-color var(--fast) var(--ease),
      opacity var(--fast) var(--ease);
  }
  .node.root {
    max-width: 320px;
    min-height: 46px;
    padding: 10px 22px;
    background: var(--accent);
    border-color: var(--accent-strong);
    border-radius: 14px;
    color: var(--accent-ink);
    font-size: 18px;
    font-weight: 600;
    letter-spacing: -0.005em;
    box-shadow: var(--edge), var(--shadow-2);
  }
  .node.depth-1 {
    font-weight: 600;
    font-size: 15px;
  }
  /* From the second level down, lighter and smaller, so that more of a map is seen at once. */
  .node.depth-2 {
    min-height: 28px;
    padding: 4px 10px;
    background: color-mix(in srgb, var(--paper-raised) 70%, transparent);
    border-color: var(--line);
    box-shadow: var(--edge);
    font-size: 13.5px;
  }
  /* An element of a kind carries the kind's colour at its left edge, however deep it stands, selected or not. */
  .node.kinded {
    --edge: inset 4px 0 0 var(--kind);
  }
  /* An element with open comments stands out a little; more while its comment is pointed at. */
  .node.commented {
    border-color: color-mix(in srgb, var(--gold) 70%, var(--line-strong));
  }
  .node.hot {
    box-shadow:
      var(--edge),
      0 0 0 2px color-mix(in srgb, var(--gold) 60%, transparent),
      var(--shadow-1);
  }
  .node.plain .name {
    font-style: italic;
    font-weight: 400;
    color: var(--ink-2);
  }
  .node.excluded {
    opacity: 0.5;
  }
  .node:not(.still):hover {
    border-color: var(--ink-4);
  }
  /* Read as a picture: as it stands, with nothing on its way. */
  .node.still,
  .node.still * {
    transition: none !important;
  }
  .node.selected {
    border-color: var(--accent);
    box-shadow:
      var(--edge),
      0 0 0 2px var(--focus-ring),
      var(--shadow-1);
  }
  .node.root.selected {
    box-shadow:
      var(--edge),
      0 0 0 3px var(--focus-ring),
      var(--shadow-2);
  }
  .node.target {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--ink);
    box-shadow:
      var(--edge),
      0 0 0 4px var(--focus-ring),
      0 0 0 1px var(--accent);
  }
  /* Lifted, it is seen through, so that what it is over is seen: the element it will go under. */
  .node.lifted {
    opacity: 0.45;
    box-shadow: var(--edge), var(--shadow-3);
    z-index: 5;
    transition: none;
  }
  .node.renaming {
    z-index: 6;
    border-color: var(--accent);
    box-shadow:
      var(--edge),
      0 0 0 3px var(--focus-ring),
      var(--shadow-2);
    background: var(--paper-raised);
    color: var(--ink);
    cursor: text;
  }
  .caption {
    min-width: 0;
    overflow-wrap: break-word;
  }
  .caption .number {
    margin-right: 0.35em;
    color: var(--ink-3);
    font-variant-numeric: tabular-nums;
  }
  /* The sign of an element that is typeset: the open book of the Typesetting button. */
  .caption .document {
    display: inline-flex;
    vertical-align: -0.15em;
    margin-right: 0.35em;
    color: var(--ink-3);
  }
  .root .caption .document {
    color: color-mix(in srgb, var(--accent-ink) 85%, transparent);
  }
  .caption :global(.rename) {
    min-width: 60px;
  }
  .caption :global(.rename .prose) {
    font-size: inherit;
    font-weight: inherit;
    line-height: inherit;
    font-variant-numeric: normal;
  }
  .unnamed {
    color: var(--ink-4);
    font-style: italic;
    font-weight: 400;
  }
  .root .unnamed {
    color: color-mix(in srgb, var(--accent-ink) 60%, transparent);
  }
  .others {
    position: absolute;
    top: -9px;
    right: -7px;
    display: flex;
    pointer-events: auto;
  }
  .other {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    margin-left: -4px;
    border: 1.5px solid var(--canvas);
    border-radius: 50%;
    color: #fff;
    font-family: var(--font-ui);
    font-size: 8px;
    font-weight: 700;
    letter-spacing: 0.02em;
  }
  .marks {
    display: flex;
    align-items: center;
    gap: 5px;
    flex: none;
    color: var(--ink-4);
    font-family: var(--font-ui);
    font-size: 10.5px;
    font-weight: 500;
  }
  .root .marks {
    color: color-mix(in srgb, var(--accent-ink) 70%, transparent);
  }
  .mark {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }
  .mark.include {
    color: var(--gold);
  }
  /* How far the writing has come: an empty ring, half full, full. */
  .mark.status {
    gap: 3px;
  }
  .mark.status .dot {
    width: 7px;
    height: 7px;
    border: 1.5px solid currentColor;
    border-radius: 50%;
  }
  .mark.status.draft {
    color: var(--gold);
  }
  .mark.status.draft .dot {
    background: linear-gradient(90deg, currentColor 50%, transparent 50%);
  }
  .mark.status.done {
    color: var(--ok);
  }
  .mark.status.done .dot {
    background: currentColor;
  }
  .mark.behind {
    padding: 1px;
    border: none;
    border-radius: 3px;
    background: none;
    color: var(--accent-strong);
    cursor: pointer;
  }
  .mark.behind:hover {
    background: var(--accent-soft);
  }
  .mark.comments {
    gap: 2px;
    padding: 1px 2px;
    border: none;
    border-radius: 3px;
    background: none;
    color: var(--gold);
    cursor: pointer;
  }
  /* On the element in view, which is in the accent, the marks have its ink. */
  .root .mark:is(.comments, .include, .status, .behind) {
    color: var(--accent-ink);
  }
  .mark.comments:hover,
  .mark.comments.open {
    background: var(--accent-soft);
  }
  /* On the element in view, which is of the colour of the buttons, no sign has a colour of its own: it could not be read. */
  .node.root .mark:not(:hover, .open) {
    color: inherit;
  }

  .fold {
    position: absolute;
    top: 50%;
    width: 18px;
    height: 18px;
    margin-top: -9px;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--line-strong);
    border-radius: 50%;
    background: var(--paper-raised);
    color: var(--ink-3);
    font-family: var(--font-ui);
    font-size: 10px;
    font-weight: 600;
    line-height: 1;
    cursor: pointer;
    opacity: 0;
    transition: opacity var(--fast) var(--ease);
  }
  .right .fold {
    right: -24px;
  }
  .left .fold {
    left: -24px;
  }
  .root .fold {
    display: none;
  }
  .node:not(.still):hover .fold,
  .node.selected .fold,
  .fold.folded {
    opacity: 1;
  }
  .fold.folded {
    min-width: 18px;
    width: auto;
    padding: 0 5px;
    border-radius: 9px;
    background: var(--accent-soft);
    border-color: var(--accent);
    color: var(--accent-strong);
  }
  .fold:hover {
    border-color: var(--accent);
    color: var(--accent-strong);
  }

  /*
   * Opens the element as a map, or, on the element in view, goes up: at the
   * upper left corner, under the pointer or while selected.
   */
  .corner {
    position: absolute;
    top: -10px;
    left: -10px;
    width: 20px;
    height: 20px;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--accent);
    border-radius: 50%;
    background: var(--accent-soft);
    color: var(--accent-strong);
    cursor: pointer;
    box-shadow: var(--shadow-1);
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--fast) var(--ease);
  }
  .node:hover .corner,
  .node.selected .corner {
    opacity: 1;
    pointer-events: auto;
  }
  .corner:hover {
    background: var(--accent);
    color: var(--accent-ink);
  }
  /* On the element in view, which is of the colour of the buttons: a ring of the paper's. */
  .corner.leave {
    border-color: var(--paper-raised);
  }

  .link-handle {
    position: absolute;
    bottom: -6px;
    width: 11px;
    height: 11px;
    border-radius: 50%;
    border: 2px solid var(--paper-raised);
    background: var(--gold);
    cursor: crosshair;
    opacity: 0;
    transform: scale(0.6);
    transition:
      opacity var(--fast) var(--ease),
      transform var(--fast) var(--ease);
  }
  .right .link-handle {
    right: 10px;
  }
  .left .link-handle {
    left: 10px;
  }
  .node:hover .link-handle,
  .node.selected .link-handle {
    opacity: 1;
    transform: scale(1);
  }
  .link-handle:hover {
    transform: scale(1.35) !important;
  }
</style>
