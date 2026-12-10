<script module lang="ts">
  /** The box the list of the pane shows, kept while the window is open: none for all snippets. */
  let keptBox = $state<string | null>(null);
</script>

<script lang="ts">
  /**
   * Snippets in the document pane of a project (record 0101; stage 4 of
   * `docs/plans/snippets-and-stacks.md`): the boxes to choose among, and in
   * the box chosen its loose stacks, as rows that open where they stand,
   * and its loose snippets, the newest first; a search makes the list flat.
   * Rows are of one height and drawn only where in view (`SnippetList`,
   * `ui/FixedRows.svelte`). A snippet or a stack is dragged whole: among
   * elements it is an element, in a text it is text. The menu of a row
   * puts it into the text that had the cursor last, as text or, of a text
   * snippet, as a quotation, and has Make a reference of its sources.
   *
   * From record 0146 a snippet dragged into the project is moved there, and
   * elements of the project dropped on the list are moved into the box it
   * shows (the box that receives, where it shows all), copied with Ctrl.
   */
  import { onMount } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import type { EditorView } from 'prosemirror-view';
  import BookPlus from '@lucide/svelte/icons/book-plus';
  import NotebookIcon from '@lucide/svelte/icons/notebook';
  import TextQuote from '@lucide/svelte/icons/text-quote';
  import FileInput from '@lucide/svelte/icons/file-input';
  import Search from '@lucide/svelte/icons/search';
  import X from '@lucide/svelte/icons/x';
  import type { Snippet } from 'svelte';
  import { editorUi } from '$lib/editor/ui.svelte';
  import { t } from '$lib/i18n';
  import type { Project } from '$lib/project/model/project.svelte';
  import type { ElementsPayload } from '$lib/project/elements';
  import { router } from '$lib/state/router.svelte';
  import { dropTarget, type DropEvent } from '$lib/ui/drag.svelte';
  import Button from '$lib/ui/Button.svelte';
  import EmptyState from '$lib/ui/EmptyState.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openContextMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import Select from '$lib/ui/Select.svelte';
  import { elementsIntoSnippets } from './between';
  import { listRows } from './list-rows';
  import type { SnippetRecord, StackRecord } from './model/types';
  import { theSnippets } from './tree/open.svelte';
  import { heldPicturesIn } from '$lib/pictures/elements';
  import { outwardItems } from '$lib/files/outward';
  import { elementOf, makeReferences, snippetsIntoText, sourcesToMake } from './out';
  import { boxInView, boxName, SnippetSelection } from './page.svelte';
  import SnippetList from './SnippetList.svelte';

  interface Props {
    project: Project;
    onclose: () => void;
    /** What stands at the head of the panel in place of its name: the tabs of the document pane. */
    head?: Snippet;
  }

  let { project, onclose, head }: Props = $props();

  /** The value of the choice of all snippets, which no box has. */
  const ALL = '';

  let query = $state('');
  /** The stacks opened where they stand. */
  const open = new SvelteSet<string>();
  const selection = new SnippetSelection();
  /** The text of the project that had the cursor last: where a snippet is put when that is asked for. */
  let written: EditorView | null = null;

  onMount(() => {
    // Said in the panel where it cannot be read.
    theSnippets.open().catch(() => {});
  });

  const notebook = $derived(theSnippets.current);
  const box = $derived(notebook ? boxInView(keptBox, notebook.boxes) : null);
  const searching = $derived(!!query.trim());
  const found = $derived(notebook ? notebook.find(query, { box }) : []);
  const rows = $derived(notebook ? listRows(notebook, found, { flat: searching, box, open }) : []);
  const boxes = $derived([
    { value: ALL, label: t('notebook-all-notes') },
    ...(notebook?.boxes ?? []).map((b) => ({ value: b.id, label: boxName(b) })),
  ]);

  $effect(() => {
    const s = editorUi.selection;
    if (s?.kind === 'body' && elementOf(project, s.view)) written = s.view;
  });

  /** The text of the project a snippet is put into when that is asked for: the one that has the cursor, or had it last. */
  function text(): EditorView | null {
    const s = editorUi.selection;
    if (s?.kind === 'body' && elementOf(project, s.view)) return s.view;
    return written && !written.isDestroyed && written.dom.isConnected ? written : null;
  }

  function goTo(snippet?: string) {
    router.go(snippet ? { view: 'notebook', note: snippet } : { view: 'notebook' });
  }

  /** Elements of the project dropped on the list: moved into the box it shows, copied with Ctrl. */
  function dropElements(event: DropEvent) {
    const data = event.payload.data as ElementsPayload;
    void elementsIntoSnippets(data.project, data.ids, box, !event.copy);
  }

  function toggle(id: string, opened: boolean) {
    if (opened) open.add(id);
    else open.delete(id);
  }

  /**
   * The menu of what is selected: put into the text that has the cursor, or
   * had it last, as text or, of one text snippet, as a quotation; of one
   * snippet, a reference made of its sources that are none, and the snippet
   * in Snippets.
   */
  function menu(event: MouseEvent, ids: string[]) {
    const nb = notebook;
    if (!nb || !ids.length) return;
    const view = text();
    const one = ids.length === 1 ? nb.snippet(ids[0]) : undefined;
    const items: MenuItem[] = [];
    if (view) {
      items.push({
        label: t('notebook-pane-put-into-text'),
        icon: FileInput,
        action: () => void snippetsIntoText(project, view, null, ids),
      });
      if (one?.kind === 'text')
        items.push({
          label: t('notebook-pane-put-quotation'),
          icon: TextQuote,
          action: () => void snippetsIntoText(project, view, null, [one.id], 'quotation'),
        });
    }
    if (one && sourcesToMake(nb, one.id).length)
      items.push({
        label: t('notebook-source-make-reference'),
        icon: BookPlus,
        action: () => void makeReferences(nb, one.id),
      });
    if (one)
      items.push({
        label: t('notebook-pane-open-note'),
        icon: NotebookIcon,
        action: () => goTo(one.id),
      });
    // The images themselves, out of Glaukopis (`files/outward.ts`).
    const files = [...new Map(heldPicturesIn(nb.project, ids).map((i) => [i.hash, i])).values()];
    if (files.length)
      items.push(
        { kind: 'separator' },
        ...outwardItems(files, t('files-copy-images', { count: files.length })),
      );
    if (items.length) openContextMenu(event, items);
  }
</script>

<aside class="panel" aria-label={t('notebook-notes')} data-beside-text data-snippets-pane>
  <header>
    {#if head}{@render head()}{:else}<h2>{t('notebook-notes')}</h2>{/if}
    <IconButton label={t('common-close')} size="sm" onclick={onclose}><X size={15} /></IconButton>
  </header>

  <div class="tools">
    {#if notebook}
      <div class="boxes" data-pane-box>
        <Select
          size="sm"
          ariaLabel={t('notebook-boxes')}
          value={box ?? ALL}
          options={boxes}
          onchange={(value) => (keptBox = value === ALL ? null : value)}
        />
      </div>
    {/if}
    <div class="find">
      <div class="search">
        <Search size={14} />
        <input
          bind:value={query}
          type="search"
          placeholder={t('common-search')}
          aria-label={t('notebook-pane-find')}
          spellcheck="false"
        />
      </div>
      <IconButton label={t('notebook-pane-open')} size="sm" onclick={() => goTo()}>
        <NotebookIcon size={15} />
      </IconButton>
    </div>
  </div>

  <div
    class="body"
    data-snippets-pane-list
    use:dropTarget={{
      accepts: (p) => p.kind === 'elements' && !!notebook,
      ondrop: dropElements,
    }}
  >
    {#if notebook}
      {#if rows.length}
        <SnippetList
          {rows}
          {selection}
          keepFocus
          onopen={goTo}
          onopenstack={(id) => toggle(id, !open.has(id))}
          ontoggle={toggle}
          oncontext={menu}
        />
      {:else if searching}
        <EmptyState compact title={t('notebook-pane-nothing-found')} />
      {:else if notebook.snippets.size}
        <EmptyState compact title={t('notebook-box-empty')} />
      {:else}
        <EmptyState compact icon={NotebookIcon} title={t('notebook-pane-empty')}>
          <Button size="sm" onclick={() => goTo()}>{t('notebook-pane-open')}</Button>
        </EmptyState>
      {/if}
    {:else if theSnippets.failure}
      <EmptyState compact title={t('notebook-pane-unread')} text={theSnippets.failure} />
    {/if}
  </div>

  {#if notebook && rows.length}
    <footer>{t('notebook-pane-drag')}</footer>
  {/if}
</aside>

<style>
  .panel {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-width: 0;
    min-height: 0;
    background: var(--paper-raised);
  }
  header {
    display: flex;
    align-items: center;
    gap: 2px;
    height: 40px;
    flex: none;
    padding: 0 8px 0 16px;
  }
  h2 {
    flex: 1;
    font-size: var(--text-md);
    font-weight: 600;
  }
  .tools {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 2px 8px 10px 12px;
    border-bottom: 1px solid var(--line);
  }
  .find {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .search {
    display: flex;
    flex: 1;
    min-width: 0;
    align-items: center;
    gap: 7px;
    height: 28px;
    padding: 0 9px;
    border-radius: var(--radius-s);
    background: var(--paper-sunken);
    color: var(--ink-3);
  }
  .search input {
    flex: 1;
    min-width: 0;
    border: none;
    background: transparent;
    outline: none;
    color: var(--ink);
  }
  .search input::-webkit-search-cancel-button {
    display: none;
  }
  .body {
    flex: 1;
    min-height: 0;
  }
  .body:global([data-drop-over]) {
    box-shadow: inset 0 0 0 2px var(--accent);
  }
  footer {
    flex: none;
    padding: 8px 16px 10px;
    border-top: 1px solid var(--line);
    font-size: var(--text-xs);
    color: var(--ink-4);
    line-height: 1.5;
  }
</style>
