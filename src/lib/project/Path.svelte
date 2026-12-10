<script lang="ts">
  /**
   * The path over a side (ADR 0063): where one is, from the top down. First
   * a chevron, which opens the menu of all projects; then the crumbs: the
   * folders the project lies in, small; the project, in bold with its badge;
   * the elements from the top of the project down to the element in view,
   * the last in the strongest type. A folder opens the menu of all projects
   * at that folder, the project shows the project at its top, an element
   * enters it. What can be done with an element is in its menu, in the
   * diagram and the text (ADR 0064). The last crumb is where one is, whose
   * name is drawn nowhere over the text (record 0181): a press makes it
   * editable in place, and a right-click opens the menu of the element in
   * view. Where the project could not be saved,
   * its crumb has a sign, Not saved, with the fault in its tooltip.
   *
   * Where the path does not fit, the crumbs in the middle hide behind one,
   * …, whose menu has them (`fitCrumbs`). The crumbs are measured when the
   * room changes, or the crumbs or their names do; never on a keystroke in
   * the text, which changes neither.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import FolderIcon from '@lucide/svelte/icons/folder';
  import Book from '@lucide/svelte/icons/book';
  import BookOpenText from '@lucide/svelte/icons/book-open-text';
  import { tick, untrack } from 'svelte';
  import type { ProjectInfo } from '$lib/api/projects';
  import ProjectBadge from '$lib/home/ProjectBadge.svelte';
  import { renameProject } from '$lib/home/changes';
  import { ProjectActions } from '$lib/home/project-actions.svelte';
  import ProjectList from '$lib/home/ProjectList.svelte';
  import { t } from '$lib/i18n';
  import { projects } from '$lib/state/projects.svelte';
  import { openContextMenu, openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import Popover from '$lib/ui/Popover.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import type { Project } from './model/project.svelte';
  import { PROJECT } from './model/types';
  import { viewing } from './ProjectView.svelte';
  import FilesMenu from '$lib/viewer/FilesMenu.svelte';
  import { crumbsOf, fitCrumbs, type Crumb } from './path';
  import { pathRenaming } from './path-rename.svelte';

  interface Props {
    project: Project;
    /** The project as the list has it: its id, its name and the folder it lies in. */
    info: ProjectInfo;
    /** The element in view in this side. */
    at: string;
    /** The element marked as the document of the project, or none: its crumb carries the sign of the typesetting (record 0081). */
    marked?: string | null;
    /** How the project is shared, and how it is connected, for its badge. */
    sharing?: { owner: boolean; status?: 'connected' | 'offline' | 'refused' } | null;
    /** Whether the project's changes are on disk; where they could not be written, the fault. */
    status?: 'saved' | 'error';
    fault?: string;
    /** Enters an element of this project, or its top (`PROJECT`). */
    onselect: (id: string) => void;
    /** Shows another project in this side, at its top or at an element of it. */
    onproject: (id: string, at?: string) => void;
    /** Shows a file of the library in this side, chosen in the menu of files (ADR 0069). */
    onfile: (hash: string) => void;
    /** The side the path is over: where its text asks for the name of where one is to be written (`pathRenaming`). */
    side?: string;
    /** The menu of the element in view, as its view has it, for a right-click on the last crumb. */
    menuInView?: (anchor: HTMLElement) => MenuItem[];
  }

  let {
    project,
    info,
    at,
    marked = null,
    sharing = null,
    status = 'saved',
    fault,
    onselect,
    onproject,
    onfile,
    side,
    menuInView,
  }: Props = $props();

  // The crumbs as a string first, so that what follows them, the drawing and
  // the measuring, runs only when one of them is another or is named anew,
  // and not when the record of an element on the way changes otherwise.
  const said = $derived(JSON.stringify(crumbsOf(projects.folders, info, project, at)));
  const crumbs = $derived(JSON.parse(said) as Crumb[]);
  const tree = $derived(project.tree());
  /** The parent of the element in view; none for the project itself. */
  const parent = $derived(at === PROJECT ? null : (tree.parent.get(at) ?? null));
  /** The names of the elements beside the one in view, for the scripts that test the application. */
  const siblings = $derived(
    JSON.stringify((tree.children.get(parent ?? PROJECT) ?? []).map((id) => nameOf(id))),
  );

  function nameOf(id: string): string {
    return project.node(id)?.title || t('project-untitled');
  }

  const labelOf = (c: Crumb) => c.name || (c.kind === 'element' ? t('project-untitled') : '');

  // ---- fitting the crumbs into the room ----

  let room = $state<HTMLDivElement>();
  let measuring = $state<HTMLDivElement>();
  /** The width the crumbs have. */
  let roomWidth = $state(0);
  /** The widths of the crumbs drawn whole, with their separators; and of the crumb … */
  let widths = $state.raw<number[]>([]);
  let ellipsisWidth = $state(0);

  // The room is measured when the cell changes width. It depends on the element alone.
  $effect(() => {
    const el = room;
    if (!el) return;
    // A frame later, so that the crumbs drawn anew are not a change within the observing.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => (roomWidth = el.clientWidth));
    });
    observer.observe(el);
    roomWidth = el.clientWidth;
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  });

  // The crumbs are measured, drawn whole out of sight, when they or their
  // names change. It depends on what they say.
  $effect(() => {
    void said;
    void marked;
    const el = measuring;
    if (!el) return;
    const measure = () => {
      const steps = Array.from(el.querySelectorAll<HTMLElement>(':scope > .step'));
      ellipsisWidth = steps.pop()?.offsetWidth ?? 0;
      widths = steps.map((s) => s.offsetWidth);
    };
    void tick().then(measure);
    // Again once the fonts are there, where they were not yet when the path was first drawn.
    void document.fonts?.ready.then(measure);
  });

  const fitted = $derived.by(() => {
    const all = crumbs.map((_, i) => i);
    // Until the crumbs are measured, all are drawn: the room cuts what does not fit.
    if (widths.length !== crumbs.length || !roomWidth) return { shown: all, hidden: [] };
    // The project always shows, so that each path says which project it is in.
    const project = crumbs.findIndex((c) => c.kind === 'project');
    return fitCrumbs(widths, roomWidth, ellipsisWidth, [project]);
  });

  // ---- what the crumbs do ----

  /**
   * The tree of all projects, which the chevron opens (ADR 0064): the list
   * of projects as the list at the left has it, with its field, unfolded
   * along the path to the element in view, which is marked; a folder's crumb
   * opens it unfolded at that folder. A project chosen opens at its top, an
   * element chosen is entered, in this side. The files of the library have a
   * menu of their own, beside the chevron (`FilesMenu`).
   */
  let treeAt = $state<{ anchor: HTMLElement; folder: string | null } | null>(null);
  // The list asks for the actions of its place; where it chooses, none of them is offered.
  const listActions = new ProjectActions({ open: () => {} });

  function allProjects(anchor: HTMLElement, folder: string | null = null) {
    if (!projects.loaded) void projects.load();
    treeAt = { anchor, folder };
  }

  function choose(id: string, element?: string) {
    treeAt = null;
    if (id === info.id) onselect(element ?? PROJECT);
    else onproject(id, element);
  }

  function go(c: Crumb, anchor: HTMLElement) {
    if (c.kind === 'folder') allProjects(anchor, c.id);
    else if (c.kind === 'project') onselect(PROJECT);
    else onselect(c.id);
  }

  // ---- the name of where one is, written in place ----

  /** What is written in the last crumb while it is renamed; nothing while it is not. */
  let renaming = $state<string | null>(null);
  let field = $state<HTMLInputElement>();

  /** The name as it is: the project's element's, else the list's, at the top; the element's below it. */
  function nameNow(): string {
    if (at === PROJECT) return project.node(PROJECT)?.title || info.name;
    return project.node(at)?.title ?? '';
  }

  function beginRename() {
    renaming = nameNow();
    void tick().then(() => {
      field?.focus();
      field?.select();
    });
  }

  /**
   * Enter keeps what is written: the project is renamed as the list renames
   * it, an element is named in the project, one step of undo each. Escape,
   * or leaving the field, leaves the name as it was.
   */
  function endRename(keep: boolean) {
    const written = renaming;
    renaming = null;
    if (!keep || written === null) return;
    const name = written.replace(/\s+/g, ' ').trim();
    if (!name || name === nameNow()) return;
    if (at === PROJECT) void renameProject(info, name);
    else {
      project.checkpoint();
      project.setTitle(at, name);
      project.checkpoint();
    }
  }

  // Asked by the text of this side. Only what is asked after the path is there.
  let seen = untrack(() => pathRenaming.asked?.count ?? 0);
  $effect(() => {
    const asked = pathRenaming.asked;
    if (!asked || asked.count <= seen) return;
    seen = asked.count;
    if (asked.side === side) untrack(beginRename);
  });

  function menuOfLast(event: MouseEvent) {
    const items = menuInView?.(event.currentTarget as HTMLElement) ?? [];
    if (!items.length) return;
    openContextMenu(event, items);
  }

  /** The menu of the crumbs hidden behind …, each doing what it does: a folder opens the tree there. */
  function openHidden(event: MouseEvent, hidden: number[]) {
    const anchor = event.currentTarget as HTMLElement;
    const items: MenuItem[] = hidden.map((i): MenuItem => {
      const c = crumbs[i];
      if (c.kind === 'folder')
        return { label: c.name, icon: FolderIcon, action: () => allProjects(anchor, c.id) };
      return {
        label: labelOf(c),
        icon: c.kind === 'project' ? Book : undefined,
        action: () => onselect(c.kind === 'project' ? PROJECT : c.id),
      };
    });
    openMenu(anchor, items, { align: 'start' });
  }
</script>

{#snippet crumb(c: Crumb, i: number, measured: boolean)}
  {@const last = i === crumbs.length - 1}
  {@const up =
    (c.kind === 'element' && c.id === parent) || (c.kind === 'project' && parent === PROJECT)}
  {@const isDocument =
    (c.kind === 'element' && c.id === marked) || (c.kind === 'project' && marked === PROJECT)}
  <span class="step" class:last>
    {#if i > 0}<span class="sep" aria-hidden="true">›</span>{/if}
    {#if !measured && last && renaming !== null}
      <!-- The name of where one is, written in place. -->
      <input
        bind:this={field}
        class="crumb rename"
        data-crumb-rename
        aria-label={t('common-rename')}
        size={Math.max(8, renaming.length + 1)}
        bind:value={renaming}
        onkeydown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            endRename(true);
          } else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            endRename(false);
          }
        }}
        onblur={() => endRename(false)}
      />
    {:else if measured}
      <span class="crumb {c.kind}" class:last>
        {#if c.kind === 'project'}<ProjectBadge name={c.name} {sharing} size={15} />{/if}
        {#if isDocument}<span class="document"><BookOpenText size={13} /></span>{/if}
        <span class="name">{labelOf(c)}</span>
        {#if c.kind === 'project' && status === 'error'}<span class="unsaved"
            ><CircleAlert size={14} /></span
          >{/if}
      </span>
    {:else}
      <button
        type="button"
        class="crumb {c.kind}"
        class:last
        data-crumb={c.kind}
        data-crumb-last={last ? '' : undefined}
        data-up={up ? '' : undefined}
        aria-haspopup={c.kind === 'folder' ? 'menu' : undefined}
        aria-current={last ? 'location' : undefined}
        use:tooltip={{
          text:
            (up ? t('project-up-hint', { name: labelOf(c) }) : labelOf(c)) +
            (isDocument ? ` · ${t('project-the-document')}` : ''),
          side: 'bottom',
        }}
        onclick={(e) => (last ? beginRename() : go(c, e.currentTarget))}
        oncontextmenu={last ? menuOfLast : undefined}
      >
        {#if c.kind === 'project'}<ProjectBadge name={c.name} {sharing} size={15} />{/if}
        {#if isDocument}
          <span
            class="document"
            role="img"
            aria-label={t('project-the-document')}
            data-document-sign><BookOpenText size={13} /></span
          >
        {/if}
        <span class="name">{labelOf(c)}</span>
        {#if c.kind === 'project' && status === 'error'}
          <!-- The changes could not be written: what went wrong is told on hover. -->
          <span
            class="unsaved"
            role="status"
            aria-label={t('project-not-saved')}
            data-not-saved
            use:tooltip={{
              text: fault ? `${t('project-not-saved')}: ${fault}` : t('project-not-saved'),
              side: 'bottom',
            }}
          >
            <CircleAlert size={14} />
          </span>
        {/if}
      </button>
    {/if}
  </span>
{/snippet}
<nav
  class="path"
  aria-label={t('project-where')}
  data-path
  data-project={info.id}
  data-siblings={siblings}
>
  <button
    type="button"
    class="all"
    data-path-all
    aria-haspopup="dialog"
    aria-expanded={!!treeAt}
    aria-label={t('project-all-projects-menu')}
    use:tooltip={{ text: t('project-all-projects-menu'), side: 'bottom' }}
    onclick={(e) => allProjects(e.currentTarget)}
  >
    <ChevronDown size={14} />
  </button>
  <FilesMenu {onfile} />
  <div class="room" bind:this={room}>
    {#each fitted.shown as i, k (crumbs[i].kind + crumbs[i].id)}
      {@const before = k > 0 ? fitted.shown[k - 1] : i - 1}
      {#if i - before > 1}
        {@const hidden = crumbs.map((_, j) => j).filter((j) => j > before && j < i)}
        <span class="step">
          <span class="sep" aria-hidden="true">›</span>
          <button
            type="button"
            class="crumb more"
            data-crumb="more"
            aria-haspopup="menu"
            aria-label={t('project-path-hidden')}
            use:tooltip={{ text: t('project-path-hidden'), side: 'bottom' }}
            onclick={(e) => openHidden(e, hidden)}>…</button
          >
        </span>
      {/if}
      {@render crumb(crumbs[i], i, false)}
    {/each}
  </div>
  <Popover
    open={!!treeAt}
    anchor={treeAt?.anchor}
    width={340}
    label={t('project-all-projects-menu')}
    onclose={() => (treeAt = null)}
  >
    <div class="tree" data-path-tree>
      {#if projects.loaded}
        <ProjectList
          actions={listActions}
          sides={viewing.sides}
          {choose}
          revealAt={treeAt?.folder ? { folder: treeAt.folder } : { project: info.id, element: at }}
          focusField
        />
      {/if}
    </div>
  </Popover>
  <!-- Every crumb drawn whole, out of sight, to be measured; and the crumb … last. -->
  <div class="measuring" bind:this={measuring} aria-hidden="true">
    {#each crumbs as c, i (c.kind + c.id)}
      {@render crumb(c, i, true)}
    {/each}
    <span class="step"><span class="sep">›</span><span class="crumb more">…</span></span>
  </div>
</nav>

<style>
  .path {
    position: relative;
    display: flex;
    align-items: center;
    gap: 2px;
    min-width: 0;
    width: 100%;
    height: 100%;
  }
  .room {
    display: flex;
    align-items: center;
    flex: 1;
    min-width: 0;
    overflow: hidden;
  }
  .measuring {
    position: absolute;
    top: 0;
    left: 0;
    display: flex;
    visibility: hidden;
    pointer-events: none;
    white-space: nowrap;
  }
  .step {
    display: inline-flex;
    align-items: center;
    flex: none;
    min-width: 0;
  }
  /* The last crumb gives way last: it is cut where the first and it alone do not fit. */
  .room > .step.last {
    flex: 0 1 auto;
  }
  .sep {
    flex: none;
    padding: 0 3px;
    color: var(--ink-4);
    font-size: var(--text-sm);
  }
  .all {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 26px;
    height: 26px;
    padding: 0;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-3);
    cursor: pointer;
  }
  .all:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .crumb {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-width: 0;
    max-width: 100%;
    height: 26px;
    padding: 0 5px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--text-sm);
    white-space: nowrap;
    cursor: pointer;
  }
  button.crumb:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  /* The sign of the element marked as the document: the open book of the Typesetting button. */
  .crumb .document {
    flex: none;
    display: inline-flex;
    color: var(--ink-3);
  }
  .crumb .name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .crumb.folder {
    color: var(--ink-3);
    font-size: var(--text-xs);
  }
  .crumb.project {
    font-weight: 600;
  }
  .crumb.more {
    color: var(--ink-3);
  }
  .crumb.last {
    color: var(--ink);
    font-family: var(--font-text);
    font-size: 15px;
    font-weight: 600;
  }
  /* The name of where one is, written in place: as the last crumb looks. */
  input.crumb.rename {
    min-width: 6em;
    max-width: 100%;
    border: 1px solid var(--accent);
    background: var(--paper);
    color: var(--ink);
    cursor: text;
    font-family: var(--font-text);
    font-size: 15px;
    font-weight: 600;
    outline: none;
  }
  /* The tree of all projects, under the chevron. */
  .tree {
    max-height: min(480px, 70vh);
    overflow-y: auto;
    padding: 8px 6px 0;
  }
  /* The project's changes could not be written. */
  .unsaved {
    display: inline-flex;
    flex: none;
    color: var(--danger);
  }
</style>
