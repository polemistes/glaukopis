<script lang="ts">
  /**
   * A side of the window that shows files of the library in tabs:
   * the sources of a project, each tab a PDF, page by page, or an
   * image, as one page, at a place of its own. Its bar holds what a file
   * needs: the page, a field to go to one, and the zoom. An image can be edited in it:
   * a row of controls under the bar, the image showing the edit over
   * a lighter copy, kept as a new file of the library made from the one in
   * view, which the side then shows. A scan of two facing pages is split in
   * two there too (the plan of the pages of a scan, stage 4): a line over
   * the image where its fold is found, and what is kept is two files.
   */
  import { onDestroy, onMount, untrack } from 'svelte';
  import { fileEnding } from '$lib/util/file-name';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import FileX from '@lucide/svelte/icons/file-x';
  import Lock from '@lucide/svelte/icons/lock';
  import { attachmentOpen } from '$lib/api/library';
  import { printFile, printable, type Printed } from '$lib/files/printing';
  import FileChooser from '$lib/files/tools/FileChooser.svelte';
  import { files } from '$lib/files/store.svelte';
  import { snippetImageEdit } from '$lib/pictures/edit-image.svelte';
  import { shortcuts } from '$lib/shell/keys.svelte';
  import { t } from '$lib/i18n';
  import type { TabsSide } from '$lib/api/arrangement';
  import { sides } from '$lib/sides/sides.svelte';
  import Button from '$lib/ui/Button.svelte';
  import EmptyState from '$lib/ui/EmptyState.svelte';
  import { takeIfNowhere } from '$lib/ui/focus-kept';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { testHook } from '$lib/shell/testing';
  import { describeError, notifyError, notifyOk, toasts } from '$lib/ui/toast.svelte';
  import ImageEditor from './ImageEditor.svelte';
  import { ImageEditing } from './image-editing.svelte';
  import ImageView from './ImageView.svelte';
  import MarkPart from './MarkPart.svelte';
  import PdfView from './PdfView.svelte';
  import PlacesPopover from './PlacesPopover.svelte';
  import PrintRangeDialog from './PrintRangeDialog.svelte';
  import { showFile } from '$lib/sides/show';
  import { activeTab, START } from '$lib/sides/sources';
  import TabRow from './TabRow.svelte';
  import { ToNotebook } from './to-notebook.svelte';
  import ViewerBar from './ViewerBar.svelte';
  import { viewers } from './viewers.svelte';

  interface Props {
    spec: TabsSide;
    /** How many sides there are. */
    count: number;
    /** Whether it has the focus. */
    active: boolean;
    /** How much of the width it takes, of two. */
    grow: number;
    onclose: () => void;
  }

  let { spec, count, active, grow, onclose }: Props = $props();

  /** The tabs, and the one shown. */
  const sources = $derived(sides.tabs(spec.key));
  const tab = $derived(activeTab(sources));
  const file = $derived(tab?.file ?? '');

  /** What the list of the files calls the file; nothing where it has it not. */
  const listed = $derived(files.get(file)?.name);
  // The facts of the file, asked for as the side comes to show it, and again
  // where it is renamed, removed or taken in again. It depends on these alone.
  $effect(() => {
    const key = spec.key;
    const shown = file;
    void listed;
    // What the fetching reads and writes of what is known is not what this depends on.
    if (shown) untrack(() => void viewers.fetch(key, shown));
  });

  /** The page at the middle of the view, as the bar says it: from the tab's place until the view tells. */
  let middle = $state(1);
  /** The tab shown, by its id alone: a change of its zoom is not another tab. */
  const tabId = $derived(tab?.id);
  $effect(() => {
    void tabId;
    middle = untrack(() => tab?.place.page ?? 1);
  });
  // The side's key lasts while it is shown.
  // svelte-ignore state_referenced_locally
  const key = spec.key;
  onDestroy(() => viewers.forget(key));

  const viewed = $derived(viewers.get(spec.key));
  const facts = $derived(file && viewed?.file === file ? viewed.facts : null);

  let view = $state<PdfView | ImageView>();
  // Its keys are those of the file, as it is shown. It depends on the view alone.
  $effect(() => {
    if (view && untrack(() => active))
      takeIfNowhere(pane?.querySelector<HTMLElement>('[data-viewer-pages], [data-viewer-image]'));
  });
  /** The zoom as the bar shows it, in percent: what the view says it shows at. */
  const percent = $derived.by(() => {
    void tab?.zoom;
    void middle;
    return view?.percent() ?? 100;
  });

  function zoomTo(zoom: number | null) {
    if (view && 'zoomed' in view) view.zoomed(zoom);
    else if (tab) sides.setTabZoom(spec.key, tab.id, zoom);
  }

  /** Goes to a page of the file shown, its top at the top of the view. */
  function goToPage(page: number) {
    if (view && 'goToPlace' in view) view.goToPlace({ page, at: 0 });
  }

  // ---- the tabs ----

  let choosing = $state(false);

  /** Whether the tab shown may be left: an edit not kept is asked about first. */
  async function mayLeave(): Promise<boolean> {
    if (!editing) return true;
    if (editor.untouched(editing)) {
      dropEditing();
      return true;
    }
    await editor.cancel();
    return !editor.editing;
  }

  async function activate(id: string) {
    if (id === sources.active) return;
    if (await mayLeave()) sides.activate(spec.key, id);
  }
  async function closeTab(id: string) {
    if (id === sources.active && !(await mayLeave())) return;
    sides.closeTab(spec.key, id);
  }
  async function closeOthers(id: string) {
    if (id !== sources.active && !(await mayLeave())) return;
    sides.closeOtherTabs(spec.key, id);
  }
  async function again(id: string) {
    if (await mayLeave()) sides.again(spec.key, id);
  }
  async function step(by: 1 | -1) {
    if (sources.tabs.length > 1 && (await mayLeave())) sides.stepTab(spec.key, by);
  }

  /** Several files chosen at once: each a tab after the one shown, in the order chosen, the last shown. */
  async function addAll(hashes: string[]) {
    if (!hashes.length || !(await mayLeave())) return;
    for (const hash of hashes) sides.showFileIn(spec.key, hash);
  }

  // ---- the bookmarks and the contents ----

  let pane = $state<HTMLDivElement>();
  let placesAt = $state<HTMLElement | null>(null);
  let marking = $state(false);

  function openPlaces(anchor: HTMLElement, mark = false) {
    marking = mark;
    placesAt = anchor;
  }

  /** The place a bookmark marks: the page the bar says, and where in it the view begins. */
  const placeNow = () => (view && 'markPlace' in view ? view.markPlace() : { page: middle, at: 0 });

  function goToPlace(place: { page: number; at: number }) {
    if (view && 'goToPlace' in view) view.goToPlace(place);
  }

  /** Closes the tab shown, as Ctrl+W does on a side with tabs; the side with its last. */
  export function closeShown() {
    if (tab) void closeTab(tab.id);
    else onclose();
  }

  // ---- printing ----

  /** Whether the file is being drawn or printed: the button waits. */
  let printing = $state(false);
  /** Whether the pages of a PDF to print are being asked. */
  let askingRange = $state(false);

  /**
   * Prints the file shown, as Print… and Ctrl+P do: a PDF once the pages to
   * print are chosen, since they must be drawn; a picture as it is.
   */
  export function print() {
    if (printing || !file || !printable(facts)) return;
    if (facts.picture) void printShown(1, 1);
    else askingRange = true;
  }

  /** Prints the pages `from` to `to` of the file shown (`files/printing.ts`); with `toFile`, to a PDF there for the e2e scripts. */
  async function printShown(from: number, to: number, toFile?: string): Promise<Printed | null> {
    const hash = file;
    const shown = facts;
    if (printing || !hash || !shown) return null;
    printing = true;
    try {
      return await printFile(hash, shown, from, to, toFile);
    } finally {
      printing = false;
    }
  }

  // The e2e scripts print to a file, where neither dialog can be pressed.
  onMount(() => {
    testHook('__glaukopisFilePrint', {
      toFile: (path: string, from: number, to: number) => printShown(from, to, path),
    });
    return () => testHook('__glaukopisFilePrint', undefined);
  });

  onMount(() =>
    shortcuts.bind({
      'viewer-tab-next': { run: () => void step(1), when: () => active || count === 1 },
      'viewer-tab-previous': { run: () => void step(-1), when: () => active || count === 1 },
      'viewer-bookmark': {
        run: () => {
          const button = pane?.querySelector<HTMLElement>('[data-viewer-places]');
          if (button) openPlaces(button, true);
        },
        when: () => (active || count === 1) && !!facts && !facts.picture && !facts.locked,
      },
    }),
  );

  // ---- editing an image (what it knows and does is `image-editing.svelte.ts`'s) ----

  const editor = new ImageEditing(() => ({
    replaced: (hash) => sides.setFile(spec.key, hash),
    kept: async (made, now) => {
      // Of Snippets, the edit takes the place of the snippet's image, and the window goes back to it.
      if (now.snippet) return await snippetImageEdit.kept(made);
      sides.setFile(spec.key, made.hash);
      notifyOk(t('viewer-edit-kept', { name: made.name }));
    },
    keptSplit: async ([first, second], now) => {
      // Of Snippets, the two take the place of the snippet's image; of a file, the image stays as it was.
      if (now.snippet) return await snippetImageEdit.keptSplit([first, second]);
      toasts.show({
        kind: 'ok',
        message: t('viewer-edit-split-kept'),
        action: { label: t('common-show'), run: () => showFile(first.hash) },
      });
    },
    keptForAll: (edit, now) =>
      now.snippet ? snippetImageEdit.keptForAll(now.snippet, edit) : Promise.resolve(false),
    left: (now) => {
      if (now?.snippet) snippetImageEdit.leave();
    },
  }));
  const editing = $derived(editor.editing);

  /** An image with pixels can be edited; a drawing cannot. */
  const editable = $derived(!!facts?.picture && fileEnding(viewed?.image?.path ?? '') !== 'svg');

  /** Begins to edit the image in view; for a snippet of Snippets, the edit is kept in the place of its image. */
  async function beginEditing(snippet: string | null = null) {
    const began = await editor.begin(file, snippet, (hash) => file === hash);
    if (began && tab) sides.setTabZoom(spec.key, tab.id, null);
  }

  /** Ends the editing as the side goes on to something else: the window is not taken back to Snippets. */
  function dropEditing() {
    if (editor.editing?.snippet) snippetImageEdit.drop();
    editor.end();
  }

  // An image of Snippets is edited at once where the side shows it: the edit is asked for there.
  $effect(() => {
    const snippet = snippetImageEdit.wanted(file);
    if (!snippet || editor.editing || !facts?.picture || !editable) return;
    snippetImageEdit.started();
    untrack(() =>
      beginEditing(snippet).then(() => {
        // It could not begin: the window goes back to the snippet.
        if (!editor.editing) snippetImageEdit.leave();
      }),
    );
  });

  // The side going to another file, or away, drops what was being edited.
  $effect(() => {
    if (editing && editing.file !== file) untrack(dropEditing);
  });
  onDestroy(dropEditing);

  function onEscape(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !editing || editor.asking || event.defaultPrevented) return;
    if (!active && count > 1) return;
    if (document.querySelector('dialog[open]')) return;
    event.preventDefault();
    void editor.cancel();
  }

  // For the scripts: the edit of the active side set exactly, rather than by dragging.
  $effect(() => {
    if (!active && count > 1) return;
    testHook(
      '__glaukopisImageEditing',
      editor.hooks(() => beginEditing()),
    );
  });

  // ---- to the notebook (the plan of the notebook, stage 3) ----

  const toNotebook = new ToNotebook(() => ({ file, facts, root: pane }));
  /** Nothing is sent from an image being edited, or from a drawing, which has no pixels to mark. */
  const notebookDisabled = $derived(!!editing || (!!facts?.picture && !editable));
  // Another file shown, or editing begun, gives a marking up.
  $effect(() => {
    void file;
    void !!editing;
    return () => toNotebook.cancel();
  });
  onMount(() =>
    shortcuts.bind({
      'viewer-to-notebook': {
        run: () => void toNotebook.press(),
        when: () => (active || count === 1) && !!facts && !facts.locked && !notebookDisabled,
      },
    }),
  );

  async function openElsewhere() {
    const path = files.get(file)?.path;
    if (!path) return;
    await attachmentOpen(path).catch((e) => notifyError(t('library-file-open-failed'), e));
  }
</script>

<svelte:window onkeydown={onEscape} />

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  bind:this={pane}
  class="pane file-side"
  data-side-key={spec.key}
  data-window-part="view"
  data-tabs-side={file}
  style:flex-grow={grow}
  class:focused={count > 1 && active}
  onpointerdowncapture={() => sides.focus(spec.key)}
  onfocusin={() => sides.focus(spec.key)}
>
  <TabRow
    {sources}
    onactivate={(id) => void activate(id)}
    onclose={(id) => void closeTab(id)}
    oncloseothers={(id) => void closeOthers(id)}
    onagain={(id) => void again(id)}
    onmove={(id, to) => sides.moveTab(spec.key, id, to)}
    onadd={() => (choosing = true)}
  />
  {#if facts && !facts.locked && facts.pages > 0}
    <ViewerBar
      page={middle}
      count={facts.pages}
      labels={facts.labels}
      picture={facts.picture}
      zoom={tab?.zoom ?? null}
      {percent}
      onpage={goToPage}
      onplaces={(anchor) => openPlaces(anchor)}
      ontonotebook={(anchor) => void toNotebook.press(anchor)}
      marking={toNotebook.marking}
      {notebookDisabled}
      onprint={print}
      {printing}
      onzoom={zoomTo}
      {editable}
      editing={!!editing}
      onedit={() => void beginEditing()}
    />
  {/if}
  {#if !tab}
    <EmptyState icon={FileX} title={t('viewer-tabs-none')}>
      <Button onclick={() => (choosing = true)}>{t('viewer-tab-add')}</Button>
    </EmptyState>
  {:else if viewed?.gone}
    <EmptyState icon={FileX} title={t('viewer-not-found')}>
      <Button onclick={onclose}>{t('project-close-side')}</Button>
    </EmptyState>
  {:else if facts?.locked}
    <EmptyState icon={Lock} title={t('viewer-locked')}>
      <Button onclick={onclose}>{t('project-close-side')}</Button>
    </EmptyState>
  {:else if viewed?.failure}
    <EmptyState
      icon={CircleAlert}
      title={t('viewer-not-shown')}
      text={describeError(viewed.failure)}
    >
      {#if files.get(file)}
        <Button onclick={openElsewhere}>{t('files-open-elsewhere')}</Button>
      {/if}
      <Button onclick={onclose}>{t('project-close-side')}</Button>
    </EmptyState>
  {:else if !facts}
    <div class="centre"><Spinner size={20} /> <span>{t('viewer-loading')}</span></div>
  {:else if facts.picture && viewed?.image}
    {#key tabId}
      {@const id = tabId ?? ''}
      {#if editing}
        <ImageEditor
          bind:view
          {editor}
          source={viewed.image}
          name={facts.name}
          zoom={tab?.zoom ?? null}
          onzoom={(z) => sides.setTabZoom(spec.key, id, z)}
          keepsForAll={!!editing.snippet && snippetImageEdit.keepsForAll}
          keepAllLabel={snippetImageEdit.keepAllLabel}
        />
      {:else}
        <!-- The file shown, which the right button takes out of Glaukopis (`outward.ts`). -->
        <div
          class="store-file"
          data-store-file={file}
          data-store-ending={fileEnding(viewed.image.path)}
        >
          <ImageView
            bind:this={view}
            source={viewed.image}
            size={facts.sizes[0]}
            name={facts.name}
            zoom={tab?.zoom ?? null}
            onzoom={(z) => sides.setTabZoom(spec.key, id, z)}
          >
            {#if toNotebook.marking}{@render marker()}{/if}
          </ImageView>
        </div>
      {/if}
    {/key}
  {:else}
    <!-- Each tab its own view, laid out anew at its place; what it tells of its place is of the tab it was made for. -->
    {#key tabId}
      {@const id = tabId ?? ''}
      <div class="store-file" data-store-file={file} data-store-ending="pdf">
        <PdfView
          bind:this={view}
          {file}
          {facts}
          tab={id}
          place={tab?.place ?? START}
          zoom={tab?.zoom ?? null}
          onplace={(of, place) => sides.setPlace(spec.key, of, place)}
          onmiddle={(n) => (middle = n)}
          onzoom={(z) => sides.setTabZoom(spec.key, id, z)}
        >
          {#if toNotebook.marking}{@render marker()}{/if}
        </PdfView>
      </div>
    {/key}
  {/if}
</div>

{#snippet marker()}
  <MarkPart
    onmarked={(part) => void toNotebook.marked(part)}
    oncancel={() => toNotebook.cancel()}
  />
{/snippet}

{#if placesAt && facts && file}
  <PlacesPopover
    anchor={placesAt}
    {file}
    labels={facts.labels}
    outline={facts.outline}
    {marking}
    here={placeNow}
    ongo={goToPlace}
    onclose={() => {
      placesAt = null;
      marking = false;
    }}
  />
{/if}

{#if askingRange && facts}
  <PrintRangeDialog
    count={facts.pages}
    page={middle}
    onprint={(from, to) => {
      askingRange = false;
      void printShown(from, to);
    }}
    onclose={() => (askingRange = false)}
  />
{/if}
{#if choosing}
  <FileChooser
    title={t('viewer-tab-add-title')}
    kinds={['pdf', 'picture']}
    except={sides.tabs(spec.key).tabs.map((tab) => tab.file)}
    onpick={(hashes) => {
      choosing = false;
      void addAll(hashes);
    }}
    onclose={() => (choosing = false)}
  />
{/if}

<style>
  .pane {
    display: flex;
    flex-direction: column;
    flex: 1 1 0;
    min-width: 0;
    min-height: 0;
    background: var(--canvas);
  }
  .centre {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: var(--ink-3);
    font-size: var(--text-sm);
  }
  /* Only a mark of the file shown: the view lays out as if it were not there. */
  .store-file {
    display: contents;
  }
</style>
