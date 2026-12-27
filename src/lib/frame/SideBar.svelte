<script lang="ts">
  /**
   * The bar of a side: icons with tooltips, in this order: the
   * outline; the views, Diagram, Text, Pages, and Timeline where the element
   * has times; the writing tools with their three menus, undo and redo of the
   * side's project and Find between them and spelling, and
   * Insert; Document properties, Document, and More, which
   * holds Print…, Print as a booklet… and Export…. Document properties, Print and
   * Export act on the document of the side. The bar is one
   * line: what it has no room for goes into More, the least used first
   * (`bar-fit.ts`), until the views and what stands at the end are left, and comes back as the room does. The ×
   * that closes the side stands in the top row, in the side's cell.
   * While the side shows no text, the writing tools are disabled,
   * not hidden, so that the bar does not shift; while it shows the pages,
   * the tools of the pages stand in their place (`pages/PagesTools.svelte`).
   */
  import BookOpen from '@lucide/svelte/icons/book-open';
  import BookOpenText from '@lucide/svelte/icons/book-open-text';
  import Clock from '@lucide/svelte/icons/clock';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import FileCog from '@lucide/svelte/icons/file-cog';
  import FileText from '@lucide/svelte/icons/file-text';
  import ListTree from '@lucide/svelte/icons/list-tree';
  import Network from '@lucide/svelte/icons/network';
  import PanelRight from '@lucide/svelte/icons/panel-right';
  import Printer from '@lucide/svelte/icons/printer';
  import Redo2 from '@lucide/svelte/icons/redo-2';
  import Search from '@lucide/svelte/icons/search';
  import Share from '@lucide/svelte/icons/share';
  import Undo2 from '@lucide/svelte/icons/undo-2';
  import { aboutDocumentUi, aboutTitle } from '$lib/sides/about-document.svelte';
  import WritingTools from '$lib/editor/WritingTools.svelte';
  import { t } from '$lib/i18n';
  import { PagesTools, type PagesView } from '$lib/pages';
  import { bookletUi } from '$lib/print/booklet.svelte';
  import { printDocument } from '$lib/print/document';
  import { exportUi, kindFor } from '$lib/print/export.svelte';
  import { keysFor } from '$lib/shell/keys.svelte';
  import type { MapMode, MapSide } from '$lib/api/arrangement';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import { DEEPEST, folds, refit } from './bar-fit';
  import type { Project } from '$lib/project/model/project.svelte';
  import { panes } from '$lib/sides/panes.svelte';
  import { unreadCount } from '$lib/chat/chat.svelte';
  import { openProjects } from '$lib/opened/open-projects.svelte';

  interface Props {
    spec: MapSide;
    /** The side's project, once it is open. */
    project: Project | null;
    /** Whether the side has the focus. */
    focused: boolean;
    /** The element of the side, within which the writing tools find their editor. */
    scope: HTMLElement | undefined;
    /** Whether the element in view has anything to show as a timeline. */
    timed: boolean;
    /** The document of the side: the nearest typeset element at or over the one in view. */
    documentAt: string;
    /** Whether the search over the text of the side is open. */
    finding: boolean;
    /** The view of the pages, while the side shows them. */
    pages?: ReturnType<typeof PagesView>;
    /** Shows the pages of the side in a window of their own. */
    onwindow: () => void;
    onview: (mode: MapMode) => void;
    /** Whether the outline is shown, and whether the side has room for it. */
    outline: { shown: boolean; fits: boolean };
    onoutline: () => void;
    /** Opens the search over the text, turning the side to its text, or closes it. */
    onfind: () => void;
    /** Shows an element that Insert put in as a part of the document. */
    onpart: (element: string) => void;
  }

  let {
    spec,
    project,
    focused,
    scope,
    timed,
    documentAt,
    finding,
    pages,
    onwindow,
    onview,
    outline,
    onoutline,
    onfind,
    onpart,
  }: Props = $props();

  const views = $derived([
    { mode: 'diagram' as const, label: t('project-diagram'), icon: Network },
    { mode: 'text' as const, label: t('project-text'), icon: FileText },
    { mode: 'pages' as const, label: t('pages-title'), icon: BookOpen },
    ...(timed || spec.mode === 'timeline'
      ? [{ mode: 'timeline' as const, label: t('timeline-title'), icon: Clock }]
      : []),
  ]);

  /** The views by the arrow keys, as a group of radio buttons is gone through. */
  function onviewkey(event: KeyboardEvent) {
    const i = views.findIndex((v) => v.mode === spec.mode);
    const by = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!by || i < 0) return;
    event.preventDefault();
    const next = views[(i + by + views.length) % views.length];
    onview(next.mode);
    (event.currentTarget as HTMLElement)
      .querySelector<HTMLElement>(`[data-view="${next.mode}"]`)
      ?.focus();
  }

  /** Whether the side has a document to print or export: a project that has come, and its element. */
  const documented = $derived(!!project?.node(documentAt));

  /** Whether the Document button is lit: the pane is open, and shows this side, which has the focus. */
  const documentShown = $derived(panes.document && focused);

  // A press on the Document button of the side without the focus gives the
  // side the focus before the button hears of it: the pane, which follows
  // the focus, then shows this side, and is not closed. When the side was
  // given the focus is kept for that; it depends on the focus alone.
  let focusedAt = 0;
  $effect(() => {
    if (focused) focusedAt = performance.now();
  });

  function onDocument() {
    if (panes.document && performance.now() - focusedAt < 400) return;
    panes.toggleDocument();
  }

  // ---- one line, and More ----

  let outer = $state<HTMLElement>();
  let inner = $state<HTMLElement>();
  let end = $state<HTMLElement>();
  let tools = $state<WritingTools>();
  let pageTools = $state<PagesTools>();
  /** How much of the bar is in More: see `bar-fit.ts`. */
  let level = $state(0);
  /** What each level needed when it was measured. */
  const needs: number[] = [];
  const f = $derived(folds(level));

  // The bar is measured when its room changes and when its buttons do (a kind's name, a view more
  // or less), once a frame: the level it comes to is drawn, and measured in its turn.
  // Other tools, as the pages have, are measured from the start: what a level needed was of those before.
  $effect(() => {
    void (spec.mode === 'pages');
    if (!outer || !inner || !end || typeof ResizeObserver === 'undefined') return;
    const [o, i, e] = [outer, inner, end];
    needs.length = 0;
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next = refit(level, i.offsetWidth + e.offsetWidth, o.clientWidth, needs);
        if (next !== level) level = Math.min(DEEPEST, next);
      });
    });
    observer.observe(o);
    observer.observe(i);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  });

  const inPlace = $derived(spec.mode === 'pages' ? pageTools : tools);

  /** The menu More: what the bar has no room for, in the order of the bar, then Print and Export. */
  function moreItems(): MenuItem[] {
    const tucked: MenuItem[] = [
      ...(f.outline
        ? [
            {
              label: t('text-outline'),
              icon: ListTree,
              shortcut: keysFor('text-outline'),
              checked: outline.shown,
              disabled: !outline.fits,
              action: onoutline,
            },
          ]
        : []),
      ...(inPlace?.tuckedItems('before') ?? []),
      ...(f.undo && project
        ? [
            {
              label: t('common-undo'),
              icon: Undo2,
              shortcut: keysFor('undo'),
              disabled: !project.canUndo,
              action: () => project?.undo(),
            },
            {
              label: t('project-redo'),
              icon: Redo2,
              shortcut: keysFor('redo'),
              disabled: !project.canRedo,
              action: () => project?.redo(),
            },
          ]
        : []),
      ...(f.find && project
        ? [
            {
              label: t('search-find'),
              icon: Search,
              shortcut: keysFor('find'),
              checked: finding,
              action: onfind,
            },
          ]
        : []),
      ...(inPlace?.tuckedItems('after') ?? []),
    ];
    return [
      ...tucked,
      ...(tucked.length ? [{ kind: 'separator' as const }] : []),
      {
        label: t('project-bar-print'),
        icon: Printer,
        shortcut: focused ? keysFor('print') : undefined,
        disabled: !documented,
        action: () =>
          project && void printDocument(project, spec.project, documentAt, { side: spec.key }),
      },
      {
        label: t('project-bar-print-booklet'),
        icon: BookOpenText,
        disabled: !documented,
        action: () =>
          project &&
          bookletUi.open({ project, projectId: spec.project, at: documentAt, side: spec.key }),
      },
      {
        label: t('project-bar-export'),
        icon: Share,
        shortcut: focused ? keysFor('export') : undefined,
        disabled: !documented,
        action: () =>
          project &&
          exportUi.open({
            project,
            projectId: spec.project,
            at: documentAt,
            side: spec.key,
            kind: kindFor(spec.mode),
          }),
      },
    ];
  }
</script>

{#snippet history()}
  <!-- In the project of this side. -->
  <!-- The text keeps the focus, so that the cursor is seen where something was undone. -->
  {#if !f.undo}
    <IconButton
      label={t('common-undo')}
      shortcut={keysFor('undo')}
      size="sm"
      disabled={!project?.canUndo}
      data-undo
      onmousedown={(e) => e.preventDefault()}
      onclick={() => project?.undo()}
    >
      <Undo2 size={15} />
    </IconButton>
    <IconButton
      label={t('project-redo')}
      shortcut={keysFor('redo')}
      size="sm"
      disabled={!project?.canRedo}
      data-redo
      onmousedown={(e) => e.preventDefault()}
      onclick={() => project?.redo()}
    >
      <Redo2 size={15} />
    </IconButton>
  {/if}
  {#if !f.find}
    <!-- Not disabled beside the diagram: as Ctrl+F does, it turns the side to its text. The
         text keeps the focus, and what is selected in it, for a search in the selection. -->
    <IconButton
      label={t('search-find')}
      shortcut={focused ? keysFor('find') : undefined}
      size="sm"
      active={finding}
      data-bar-find
      onmousedown={(e) => e.preventDefault()}
      onclick={onfind}
    >
      <Search size={15} />
    </IconButton>
  {/if}
{/snippet}

<div class="bar" data-bar data-bar-level={level} bind:this={outer}>
  <div class="clip">
    <div class="row" bind:this={inner}>
      {#if !f.outline}
        <IconButton
          label={t('text-outline')}
          shortcut={keysFor('text-outline')}
          size="sm"
          active={outline.shown}
          disabled={!outline.fits}
          data-outline-button
          onclick={onoutline}
        >
          <ListTree size={15} />
        </IconButton>

        <span class="rule" role="separator"></span>
      {/if}

      <!-- svelte-ignore a11y_interactive_supports_focus -->
      <div
        class="views"
        role="radiogroup"
        aria-label={t('project-view-this')}
        onkeydown={onviewkey}
      >
        {#each views as view (view.mode)}
          {@const Icon = view.icon}
          <button
            type="button"
            role="radio"
            class:on={spec.mode === view.mode}
            aria-checked={spec.mode === view.mode}
            aria-label={view.label}
            data-view={view.mode}
            tabindex={spec.mode === view.mode ? 0 : -1}
            use:tooltip={{
              text: view.label,
              shortcut:
                view.mode === 'timeline'
                  ? undefined
                  : keysFor(view.mode === 'pages' ? 'pages-or-text' : 'diagram-or-text'),
              side: 'bottom',
            }}
            onmousedown={(e) => {
              // Pressed by the pointer, the button does not take the focus: the pages and the diagram do, so that their
              // keys hold.
              if (view.mode === 'pages' || view.mode === 'diagram') e.preventDefault();
            }}
            onclick={() => onview(view.mode)}
          >
            <Icon size={15} />
          </button>
        {/each}
      </div>

      <!-- Little or nothing is left between the views and the end, once all of the tools are in More: no lines either. -->
      {#if !f.kinds}
        <span class="rule" role="separator"></span>
      {/if}

      {#if project && spec.mode === 'pages'}
        <PagesTools
          bind:this={pageTools}
          view={pages}
          narrow={f.narrow}
          tuck={{
            two: f.breaks,
            steps: f.spelling,
            keep: f.outline,
            levels: f.light,
            add: f.insert,
            panel: f.marks,
            zoom: f.kinds,
          }}
          {onwindow}
          middle={f.undo && f.find ? undefined : history}
        />
      {:else if project}
        <WritingTools
          bind:this={tools}
          {project}
          {scope}
          at={spec.at}
          disabled={spec.mode !== 'text'}
          narrow={f.narrow}
          tuck={{
            breaks: f.breaks,
            spelling: f.spelling,
            light: f.light,
            insert: f.insert,
            marks: f.marks,
            kinds: f.kinds,
          }}
          middle={f.undo && f.find ? undefined : history}
          {onpart}
        />
      {/if}

      {#if !f.kinds}
        <span class="rule" role="separator"></span>
      {/if}
    </div>
  </div>

  <!-- The end of the bar stays whole, whatever the room: More is always to be reached. -->
  <div class="row end" bind:this={end}>
    <IconButton
      label={aboutTitle(documentAt)}
      shortcut={focused ? keysFor('document-settings') : undefined}
      size="sm"
      disabled={!documented}
      data-document-properties
      onclick={() => project && aboutDocumentUi.open({ project, at: documentAt })}
    >
      <FileCog size={15} />
    </IconButton>
    <IconButton
      label={t('project-bar-document')}
      size="sm"
      active={documentShown}
      data-document
      onclick={onDocument}
    >
      <!-- A dot while the chat of the project has messages unread, seen with the pane closed. -->
      <span class="with-dot"
        ><PanelRight size={15} />{#if unreadCount(openProjects.get(spec.project))}<span
            class="dot"
            data-chat-unread
          ></span>{/if}</span
      >
    </IconButton>
    <IconButton
      label={t('editor-more')}
      size="sm"
      data-bar-more
      onmousedown={(e) => e.preventDefault()}
      onclick={(e) => openMenu(e.currentTarget as HTMLElement, moreItems(), { align: 'end' })}
    >
      <Ellipsis size={15} />
    </IconButton>
  </div>
</div>

<style>
  /* One line, never wrapped: what has no room goes into More, and what still has
     none is cut before the end, which stays whole. The row is as wide as its buttons, so that what
     it needs is measured. */
  .bar {
    display: flex;
    align-items: center;
    min-width: 0;
    flex: 1;
  }
  /* With room for the ring of a button, which would be cut with what has no room. */
  .clip {
    flex: 0 1 auto;
    min-width: 0;
    overflow: hidden;
    margin: -3px;
    padding: 3px;
  }
  .row {
    display: flex;
    flex: none;
    flex-wrap: nowrap;
    align-items: center;
    gap: 2px;
    width: max-content;
  }
  .views {
    display: inline-flex;
    gap: 1px;
  }
  .views button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    padding: 0;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    cursor: pointer;
  }
  .views button:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .views button.on {
    background: var(--accent-soft);
    color: var(--accent-strong);
  }
  .with-dot {
    position: relative;
    display: inline-flex;
  }
  .dot {
    position: absolute;
    top: -3px;
    right: -4px;
    width: 7px;
    height: 7px;
    border: 1px solid var(--paper);
    border-radius: 50%;
    background: var(--accent);
  }
  .rule {
    flex: none;
    width: 1px;
    height: 16px;
    margin: 0 4px;
    background: var(--line);
  }
</style>
