<script lang="ts">
  /**
   * A stack shown at the right of the page of Snippets
   * (`docs/plans/the-surface-filled-from-the-list.md`, part 2; stage 2 of
   * `docs/plans/snippets-and-stacks.md` before it), beside the surface or the
   * list: in its head its name, changed in place, how many it holds, the
   * switch *Stack | Text | Diagram*, its menu and the ×; under them the stacks
   * it lies in, each pressed to show it, and its folder's name. As a stack,
   * what it holds as one list in its order, its snippets as the list has them
   * and its stacks as rows, with a choosing of its own; the list draws only
   * the rows in view (`SnippetList`, on `ui/FixedRows`), so that a stack of a
   * book's pages opens and scrolls at once. What is chosen in it is dragged
   * to another place in it, onto a stack it lies in, onto the surface or onto
   * the list at the left. Enter or two presses on a line show that snippet,
   * a stack in it that stack. As text or as a diagram, what `StackAs` gives.
   */
  import { tick } from 'svelte';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import FileText from '@lucide/svelte/icons/file-text';
  import Layers from '@lucide/svelte/icons/layers';
  import Network from '@lucide/svelte/icons/network';
  import X from '@lucide/svelte/icons/x';
  import { t } from '$lib/i18n';
  import { dropTarget, type DragPayload, type DropEvent } from '$lib/ui/drag.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Segmented from '$lib/ui/Segmented.svelte';
  import type { ListRow } from './list-rows';
  import type { SnippetTree } from './tree/snippets.svelte';
  import type { StackRecord } from './model/types';
  import { draggedSnippets } from './dragged';
  import { boxName, SnippetSelection, stackName } from './page.svelte';
  import { pageView } from './page-view.svelte';
  import SnippetList from './SnippetList.svelte';
  import StackAs from './StackAs.svelte';

  interface Props {
    notebook: SnippetTree;
    stack: StackRecord;
    /** A snippet pressed: the writer chose it. */
    onpress?: (id: string) => void;
    /** Enter or two presses on a snippet in it: it is shown. */
    onopen: (id: string) => void;
    /** A stack in it, or one it lies in, to be shown. */
    onopenstack: (id: string) => void;
    /** The ×: nothing is shown at the right. */
    onclose: () => void;
    ondelete?: (ids: string[]) => void;
    oncontext?: (event: MouseEvent, ids: string[]) => void;
  }

  let { notebook, stack, onpress, onopen, onopenstack, onclose, ondelete, oncontext }: Props =
    $props();

  /** What is chosen among its lines: its own, apart from what is chosen on the page. */
  const selection = new SnippetSelection();
  let list = $state<ReturnType<typeof SnippetList>>();
  let nameField = $state<HTMLInputElement>();
  /** Where what is dragged over the list would go: before the row at this place. */
  let line = $state<number | null>(null);

  /** The stacks it lies in, the outermost first. */
  const path = $derived.by(() => {
    const out: StackRecord[] = [];
    const seen = new Set<string>([stack.id]);
    for (let up = stack.in; up !== null && !seen.has(up);) {
      const s = notebook.stacks.get(up);
      if (!s) break;
      seen.add(up);
      out.unshift(s);
      up = s.in;
    }
    return out;
  });
  const box = $derived(notebook.boxes.find((b) => b.id === stack.box));
  /** What it holds, in its order: its snippets, then its stacks. */
  const children = $derived([
    ...stack.snippets.map((id) => ({ id, kind: 'snippet' as const })),
    ...stack.stacks.map((id) => ({ id, kind: 'stack' as const })),
  ]);

  // What is chosen among its lines is what it holds.
  $effect(() => {
    const holds = new Set(children.map((c) => c.id));
    selection.keep((id) => holds.has(id));
  });

  /**
   * Before which of what it holds what is dropped at a place of it goes, as
   * `putInStack` takes it: snippets before the next snippet after the place,
   * or at the end of the snippets; stacks alone before the next stack, or at
   * the end.
   */
  function droppedBefore(index: number, stacksOnly: boolean): string | null {
    const kind = stacksOnly ? 'stack' : 'snippet';
    return children.slice(index).find((c) => c.kind === kind)?.id ?? null;
  }
  const rows = $derived<ListRow[]>(
    children.flatMap((c): ListRow[] => {
      if (c.kind === 'snippet') {
        const snippet = notebook.snippets.get(c.id);
        return snippet ? [{ kind: 'snippet', id: c.id, snippet, depth: 0, inStack: null }] : [];
      }
      const inner = notebook.stacks.get(c.id);
      return inner ? [{ kind: 'stack', id: c.id, stack: inner, depth: 0, open: false }] : [];
    }),
  );

  /** What is written in the field of the name, kept apart so that a change from elsewhere shows while it is not being written. */
  let typed = $state('');
  let writing = $state(false);
  $effect(() => {
    if (!writing) typed = stack.name;
  });

  function keepName() {
    writing = false;
    notebook.renameStack(stack.id, typed);
    typed = notebook.stacks.get(stack.id)?.name ?? '';
  }

  /** The name to be written: the field takes the cursor, with the name selected. */
  export async function rename() {
    await tick();
    nameField?.focus();
    nameField?.select();
  }

  /** Brings a snippet or a stack in it into view. */
  export function scrollTo(id: string) {
    list?.scrollTo(id);
  }

  /** Gives the list the focus, for its keys. */
  export function focus() {
    list?.focus();
  }

  /** What is dragged that is taken here: snippets and stacks, from this list or anywhere on the page. */
  function draggedOf(payload: DragPayload): string[] | null {
    return draggedSnippets(payload);
  }

  function overList(event: DropEvent | null) {
    line = event && draggedOf(event.payload) && list ? list.gapAt(event.y) : null;
  }

  /** Dropped on the list: put at the place pointed at, one step of undo. */
  function dropOnList(event: DropEvent) {
    line = null;
    const ids = draggedOf(event.payload);
    if (!ids || !list) return;
    const stacksOnly = ids.every((id) => notebook.stacks.has(id));
    const before = droppedBefore(list.gapAt(event.y), stacksOnly);
    notebook.putInStack(ids, stack.id, before);
  }
</script>

<div class="stack-view" data-stack-view={stack.id}>
  <header class="head">
    <input
      bind:this={nameField}
      bind:value={typed}
      class="name"
      placeholder={t('notebook-stack')}
      aria-label={t('notebook-stack-name')}
      spellcheck="false"
      data-stack-name
      onfocus={() => (writing = true)}
      onblur={keepName}
      onkeydown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          keepName();
          list?.focus();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          writing = false;
          typed = stack.name;
          list?.focus();
        }
        e.stopPropagation();
      }}
    />
    <span class="count" data-stack-view-count
      >{t('notebook-stack-count', { count: stack.count })}</span
    >
    <span class="as" data-stack-as-choice>
      <Segmented
        value={pageView.stackAs}
        label={t('notebook-shown-as')}
        size="sm"
        options={[
          { value: 'stack', label: t('notebook-stack-as-stack'), icon: Layers, iconOnly: true },
          { value: 'text', label: t('notebook-stack-as-text'), icon: FileText, iconOnly: true },
          {
            value: 'diagram',
            label: t('notebook-stack-as-diagram'),
            icon: Network,
            iconOnly: true,
          },
        ]}
        onchange={(as) => pageView.setStackAs(as)}
      />
    </span>
    {#if oncontext}
      <IconButton
        label={t('notebook-stack-menu')}
        size="sm"
        data-stack-view-menu
        onclick={(e: MouseEvent) => oncontext(e, [stack.id])}
      >
        <Ellipsis size={15} />
      </IconButton>
    {/if}
    <IconButton label={t('common-close')} size="sm" data-stack-view-close onclick={onclose}>
      <X size={15} />
    </IconButton>
  </header>
  <nav class="path" aria-label={t('notebook-stack-path')}>
    {#each path as up (up.id)}
      <button
        type="button"
        class="crumb truncate"
        data-path-stack={up.id}
        use:dropTarget={{
          accepts: (p) => !!draggedOf(p),
          ondrop: (e) => notebook.putInStack(draggedOf(e.payload) ?? [], up.id),
        }}
        onclick={() => onopenstack(up.id)}>{stackName(up)}</button
      >
      <ChevronRight size={13} />
    {/each}
    <span class="folder truncate" data-path-box>{box ? boxName(box) : ''}</span>
  </nav>
  {#if pageView.stackAs !== 'stack'}
    {#key `${stack.id}:${pageView.stackAs}`}
      <StackAs {notebook} stack={stack.id} as={pageView.stackAs} onenter={onopenstack} />
    {/key}
  {:else}
    <div
      class="body"
      use:dropTarget={{
        accepts: (p) => !!draggedOf(p),
        onover: overList,
        ondrop: dropOnList,
        quiet: true,
      }}
    >
      {#if rows.length}
        <SnippetList
          bind:this={list}
          {rows}
          {selection}
          {line}
          {onpress}
          {onopen}
          {onopenstack}
          {ondelete}
          {oncontext}
        />
      {:else}
        <p class="none" data-stack-empty>{t('notebook-stack-empty')}</p>
      {/if}
    </div>
  {/if}
</div>

<style>
  .stack-view {
    display: flex;
    flex-direction: column;
    min-height: 0;
    height: 100%;
  }
  .head {
    display: flex;
    align-items: center;
    gap: 4px;
    flex: none;
    height: var(--bar-h);
    padding: 0 6px 0 8px;
    border-bottom: 1px solid var(--line);
    background: var(--paper-raised);
  }
  .path {
    display: flex;
    align-items: center;
    gap: 2px;
    flex: none;
    min-height: 30px;
    padding: 2px 10px 2px 8px;
    border-bottom: 1px solid var(--line);
    color: var(--ink-4);
    font-size: var(--text-sm);
  }
  .crumb {
    flex: 0 1 auto;
    min-width: 2em;
    max-width: 12em;
    padding: 2px 6px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-3);
    font: inherit;
    cursor: pointer;
  }
  .crumb:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .crumb:global([data-drop-over]) {
    background: var(--accent-soft);
    box-shadow: inset 0 0 0 1.5px var(--accent);
  }
  .folder {
    flex: 0 1 auto;
    min-width: 2em;
    padding: 2px 6px;
    color: var(--ink-4);
  }
  .name {
    flex: 1 1 8em;
    min-width: 4em;
    padding: 3px 6px;
    border: 1px solid transparent;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink);
    font: inherit;
    font-weight: 600;
    outline: none;
  }
  .name:hover {
    border-color: var(--line);
  }
  .name:focus {
    background: var(--paper-raised);
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--focus-ring);
  }
  .as {
    flex: none;
  }
  .count {
    flex: none;
    font-size: var(--text-xs);
    color: var(--ink-4);
    font-variant-numeric: tabular-nums;
  }
  .body {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
  }
  .body > :global(*) {
    flex: 1;
    min-height: 0;
  }
  .none {
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0;
    color: var(--ink-4);
  }
</style>
