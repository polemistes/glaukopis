<script lang="ts">
  /**
   * A side of the window that shows files of the library in tabs (ADR 0069,
   * 0072): the sources of a project, each tab a PDF, page by page, or an
   * image, as one page, at a place of its own. Its bar holds what a file
   * needs: the page, a field to go to one, and the zoom. An image can be edited in it (ADR
   * 0071): a row of controls under the bar, the image showing the edit over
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
  import {
    fileEditFacts,
    fileEditFold,
    fileEditKeep,
    fileEditPreview,
    fileEditSkew,
    fileEditSplit,
    fileSmallerCopy,
    type Crop,
    type Edit,
    type EditFacts,
    type Split,
  } from '$lib/api/files';
  import { attachmentOpen } from '$lib/api/library';
  import { printFile, printable, type Printed } from '$lib/print/file';
  import FileChooser from '$lib/files/FileChooser.svelte';
  import { files } from '$lib/files/store.svelte';
  import { snippetImageEdit } from '$lib/pictures/edit-image.svelte';
  import { shortcuts } from '$lib/shell/keys.svelte';
  import { t } from '$lib/i18n';
  import type { FileSide } from '$lib/project/sides.svelte';
  import { sides } from '$lib/project/sides.svelte';
  import Button from '$lib/ui/Button.svelte';
  import EmptyState from '$lib/ui/EmptyState.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { testHook } from '$lib/shell/testing';
  import { confirm } from '$lib/ui/confirm.svelte';
  import { describeError, notifyError, notifyOk, toasts } from '$lib/ui/toast.svelte';
  import CropFrame from './CropFrame.svelte';
  import { clampedLine, firstSplit, isNothing, nothing, splitFollowing } from './editing';
  import EditRow from './EditRow.svelte';
  import ImageView from './ImageView.svelte';
  import MarkPart from './MarkPart.svelte';
  import PdfView from './PdfView.svelte';
  import PlacesPopover from './PlacesPopover.svelte';
  import PrintRangeDialog from './PrintRangeDialog.svelte';
  import { showFile } from './show';
  import SplitLine from './SplitLine.svelte';
  import StraightGuides from './StraightGuides.svelte';
  import { activeTab, START } from './sources';
  import TabRow from './TabRow.svelte';
  import { ToNotebook } from './to-notebook.svelte';
  import ViewerBar from './ViewerBar.svelte';
  import { viewers } from './viewers.svelte';

  interface Props {
    spec: FileSide;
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

  // The facts of the file, once for each file the side shows. It depends on the file alone.
  $effect(() => {
    const key = spec.key;
    const shown = file;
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

  // ---- the tabs (ADR 0072) ----

  let choosing = $state(false);

  /** Whether the tab shown may be left: an edit not kept is asked about first. */
  async function mayLeave(): Promise<boolean> {
    if (!editing) return true;
    if (untouched(editing)) {
      dropEditing();
      return true;
    }
    await cancelEditing();
    return !editing;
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
  async function add(hash: string) {
    if (await mayLeave()) sides.showFileIn(spec.key, hash);
  }

  /** Several files chosen at once: each a tab after the one shown, in the order chosen, the last shown. */
  async function addAll(hashes: string[]) {
    if (!hashes.length || !(await mayLeave())) return;
    for (const hash of hashes) sides.showFileIn(spec.key, hash);
  }

  // ---- the bookmarks and the contents (ADR 0072) ----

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

  /** Closes the tab shown, as Ctrl+W does on a file side; the side with its last. */
  export function closeShown() {
    if (tab) void closeTab(tab.id);
    else onclose();
  }

  // ---- printing (record 0075) ----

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

  /** Prints the pages `from` to `to` of the file shown (`print/file.ts`); with `toFile`, to a PDF there for the e2e scripts. */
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

  // ---- editing an image (ADR 0071) ----

  interface Editing {
    /** The file being edited: the one in view when editing began. */
    file: string;
    facts: EditFacts;
    edit: Edit;
    /** The lighter copy shown while it is edited, as a URL of its own. */
    preview: string;
    cropping: boolean;
    keeping: boolean;
    /** The line the image is split along, where it is to be split in two; none where it is not. */
    split: Split | null;
    /** Whether the fold is being looked for, and which asking is the last, so that an answer that comes late is let go. */
    finding: boolean;
    asked: number;
    /** Whether the slider of the slight turn is held or moved: lines are drawn over the image. */
    adjusting: boolean;
    /** The snippet of Snippets whose image is edited, which the edit takes the place of; none for a file. */
    snippet: string | null;
  }
  let editing = $state<Editing | null>(null);
  /** Whether a question is being asked: Escape is the question's then. */
  let asking = false;

  /** An image with pixels can be edited; a drawing cannot. */
  const editable = $derived(
    !!facts?.picture && !(files.get(file)?.name ?? '').toLowerCase().endsWith('.svg'),
  );

  /**
   * Begins to edit the image in view: a smaller copy first, where it is too
   * large. For a snippet of Snippets (`edit-image.svelte.ts`), the edit is
   * kept in the place of its image.
   */
  async function beginEditing(snippet: string | null = null) {
    if (editing) return;
    let hash = file;
    let known: EditFacts;
    try {
      known = await fileEditFacts(hash);
    } catch (e) {
      notifyError(t('viewer-edit-not-opened'), e);
      return;
    }
    if (!known.editable) return;
    if (known.tooLarge) {
      asking = true;
      const smaller = await confirm({
        title: t('viewer-edit-too-large-title'),
        message: t('viewer-edit-too-large-message', { most: 50 }),
        confirm: t('viewer-edit-make-smaller'),
      }).finally(() => (asking = false));
      if (!smaller) return;
      try {
        const copy = await fileSmallerCopy(hash);
        await files.reload();
        sides.setFile(spec.key, copy.hash);
        hash = copy.hash;
        known = await fileEditFacts(hash);
      } catch (e) {
        notifyError(t('viewer-edit-not-kept'), e);
        return;
      }
    }
    let preview: string;
    try {
      const bytes = await fileEditPreview(hash);
      preview = URL.createObjectURL(new Blob([bytes as BlobPart]));
    } catch (e) {
      notifyError(t('viewer-edit-not-opened'), e);
      return;
    }
    // The side may have gone to another file while the copy was being made.
    if (file !== hash) {
      URL.revokeObjectURL(preview);
      return;
    }
    editing = {
      file: hash,
      facts: known,
      edit: nothing(),
      preview,
      cropping: false,
      keeping: false,
      split: null,
      finding: false,
      asked: 0,
      adjusting: false,
      snippet,
    };
    if (tab) sides.setTabZoom(spec.key, tab.id, null);
  }

  /** Whether nothing was changed: no edit, no split. */
  function untouched(now: Editing): boolean {
    return isNothing(now.edit) && !now.split;
  }

  /** Ends the editing, keeping nothing. */
  function endEditing() {
    clearTimeout(foldTimer);
    if (editing) URL.revokeObjectURL(editing.preview);
    editing = null;
  }

  /** Ends the editing as the side goes on to something else: the window is not taken back to Snippets. */
  function dropEditing() {
    if (editing?.snippet) snippetImageEdit.drop();
    endEditing();
  }

  // An image of Snippets is edited at once where the side shows it: the edit is asked for there.
  $effect(() => {
    const snippet = snippetImageEdit.wanted(file);
    if (!snippet || editing || !facts?.picture || !editable) return;
    snippetImageEdit.started();
    untrack(() =>
      beginEditing(snippet).then(() => {
        // It could not begin: the window goes back to the snippet.
        if (!editing) snippetImageEdit.leave();
      }),
    );
  });

  /** Leaves the editing: after asking, where something was changed. */
  async function cancelEditing() {
    if (!editing || editing.keeping) return;
    if (!untouched(editing)) {
      asking = true;
      const leave = await confirm({
        title: t('viewer-edit-leave-title'),
        message: t('viewer-edit-leave-message'),
        confirm: t('viewer-edit-leave'),
        danger: true,
      }).finally(() => (asking = false));
      if (!leave) return;
    }
    const snippet = editing.snippet;
    endEditing();
    if (snippet) snippetImageEdit.leave();
  }

  /** Keeps the edit as a new file of the library, which the side then shows; or, split, as two. */
  async function keepEditing() {
    const now = editing;
    if (!now || now.keeping || untouched(now)) return;
    now.keeping = true;
    try {
      if (now.split) return await keepSplit(now, now.split);
      const made = await fileEditKeep(now.file, $state.snapshot(now.edit));
      await files.reload();
      endEditing();
      // Of Snippets, the edit takes the place of the snippet's image, and the window goes back to it.
      if (now.snippet) return await snippetImageEdit.kept(made);
      sides.setFile(spec.key, made.hash);
      notifyOk(t('viewer-edit-kept', { name: made.name }));
    } catch (e) {
      now.keeping = false;
      notifyError(t('viewer-edit-not-kept'), e);
    }
  }

  /**
   * Keeps the edit for every image of the stack the snippet lies in (record
   * 0139): the core edits them one after another, with Stop at the foot of the
   * window, and the picture of each snippet is replaced, in one step of undo.
   * Where it is stopped or fails, nothing is changed and the editing goes on.
   */
  async function keepForAll() {
    const now = editing;
    if (!now?.snippet || now.keeping || now.split || untouched(now)) return;
    now.keeping = true;
    if (await snippetImageEdit.keptForAll(now.snippet, $state.snapshot(now.edit))) endEditing();
    else now.keeping = false;
  }

  /**
   * Keeps the edit and the split as two new files of the library, in the
   * order they are to be read. Of Snippets, they take the place of the
   * snippet's image, which becomes two snippets; of a file, the image stays
   * as it was and the message says the two are made, with Show.
   */
  async function keepSplit(now: Editing, split: Split) {
    const [first, second] = await fileEditSplit(
      now.file,
      $state.snapshot(now.edit),
      $state.snapshot(split),
    );
    await files.reload();
    endEditing();
    if (now.snippet) return await snippetImageEdit.keptSplit([first, second]);
    toasts.show({
      kind: 'ok',
      message: t('viewer-edit-split-kept'),
      action: { label: t('common-show'), run: () => showFile(first.hash) },
    });
  }

  function changeEdit(edit: Edit) {
    const now = editing;
    if (!now || now.keeping) return;
    const before = now.edit;
    now.edit = edit;
    // The line goes with the frame it stands in: found anew where the image is turned, mirrored where it is flipped.
    if (now.split) {
      const following = splitFollowing(before, edit, $state.snapshot(now.split));
      now.split = following.split;
      if (following.find) {
        if (following.later) findFoldSoon();
        else void findFold();
      }
    }
  }

  /** Turns the crop on or off. The crop and the split are not on together: the split is put away. */
  function setCropping(on: boolean) {
    if (!editing || editing.keeping) return;
    editing.cropping = on;
    if (on) editing.split = null;
  }

  /** Turns the split on or off; on, the crop is put away and the fold is looked for. */
  function setSplitting(on: boolean) {
    const now = editing;
    if (!now || now.keeping) return;
    if (!on) {
      now.split = null;
      return;
    }
    if (now.split) return;
    now.cropping = false;
    if (now.edit.crop) now.edit = { ...now.edit, crop: null };
    now.split = firstSplit();
    void findFold();
  }

  function changeSplit(split: Split) {
    if (editing && !editing.keeping && editing.split) editing.split = split;
  }

  /**
   * Looks for the fold in the frame the edit has made, and puts the line
   * there. A line the writer moved meanwhile, or an image turned again, is
   * not put back by an answer that comes late; where nothing is found, the
   * line stays where it is, in the middle.
   */
  async function findFold() {
    const now = editing;
    if (!now?.split) return;
    const asking = ++now.asked;
    const was = now.split.at;
    now.finding = true;
    try {
      const fold = await fileEditFold(now.file, $state.snapshot(now.edit));
      if (editing === now && now.split && now.asked === asking && now.split.at === was)
        now.split = { ...now.split, at: clampedLine(fold.at) };
    } catch (e) {
      console.error('the fold could not be looked for', e);
    } finally {
      if (now.asked === asking) now.finding = false;
    }
  }
  /** Looks for the fold again once the slider of the slight turn has rested: it is asked of the core, which reads the whole image, not at every step. */
  let foldTimer: ReturnType<typeof setTimeout> | undefined;
  function findFoldSoon() {
    clearTimeout(foldTimer);
    foldTimer = setTimeout(() => void findFold(), 300);
  }

  /**
   * Looks for the angle that straightens the image, in the frame its turns
   * and flips make: the turn in tenths of a degree, which the slider takes,
   * or none where no lines of text were found.
   */
  async function findAngle(): Promise<number | null> {
    const now = editing;
    if (!now || now.keeping) return null;
    try {
      const skew = await fileEditSkew(now.file, $state.snapshot(now.edit));
      return skew.sure ? skew.angle : null;
    } catch (e) {
      console.error('the angle could not be looked for', e);
      return null;
    }
  }

  function changeCrop(crop: Crop) {
    if (editing && !editing.keeping) editing.edit = { ...editing.edit, crop };
  }

  // The side going to another file, or away, drops what was being edited.
  $effect(() => {
    if (editing && editing.file !== file) untrack(dropEditing);
  });
  onDestroy(dropEditing);

  function onEscape(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !editing || asking || event.defaultPrevented) return;
    if (!active && count > 1) return;
    if (document.querySelector('dialog[open]')) return;
    event.preventDefault();
    void cancelEditing();
  }

  // For the scripts: the edit of the active side set exactly, rather than by dragging.
  $effect(() => {
    if (!active && count > 1) return;
    testHook('__glaukopisImageEditing', {
      begin: () => beginEditing(),
      set: (part: Partial<Edit>) => editing && changeEdit({ ...editing.edit, ...part }),
      cropping: (on: boolean) => setCropping(on),
      splitting: (on: boolean) => setSplitting(on),
      split: (part: Partial<Split>) => editing?.split && changeSplit({ ...editing.split, ...part }),
      splitNow: () => (editing?.split ? $state.snapshot(editing.split) : null),
      find: async () => {
        const angle = await findAngle();
        if (angle !== null && editing) changeEdit({ ...editing.edit, angle });
        return angle !== null;
      },
      keep: () => keepEditing(),
      cancel: () => cancelEditing(),
      edit: () => (editing ? $state.snapshot(editing.edit) : null),
    });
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
  data-file-side={file}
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
    {#if editing}
      <EditRow
        edit={editing.edit}
        facts={editing.facts}
        cropping={editing.cropping}
        keeping={editing.keeping}
        forSnippet={!!editing.snippet}
        keepsForAll={!!editing.snippet && snippetImageEdit.keepsForAll}
        keepAllLabel={snippetImageEdit.keepAllLabel}
        splitting={editing.split}
        finding={editing.finding}
        onfind={findAngle}
        ongrid={(on) => editing && (editing.adjusting = on)}
        onchange={changeEdit}
        oncropping={setCropping}
        onsplitting={setSplitting}
        onsplit={changeSplit}
        onkeep={() => void keepEditing()}
        onkeepall={() => void keepForAll()}
        oncancel={() => void cancelEditing()}
      />
    {/if}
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
      <!-- The file shown, which the right button takes out of Glaukopis (`outward.ts`). -->
      <div class="store-file" data-store-file={file} data-store-ending={fileEnding(facts.name)}>
        <ImageView
          bind:this={view}
          source={viewed.image}
          size={editing ? [editing.facts.width, editing.facts.height] : facts.sizes[0]}
          name={facts.name}
          zoom={tab?.zoom ?? null}
          onzoom={(z) => sides.setTabZoom(spec.key, id, z)}
          edit={editing?.edit ?? null}
          previewUrl={editing?.preview ?? null}
        >
          {#if editing && (editing.cropping || editing.edit.crop)}
            <CropFrame
              crop={editing.edit.crop ?? { x: 0, y: 0, width: 1, height: 1 }}
              active={editing.cropping && !editing.keeping}
              onchange={changeCrop}
            />
          {/if}
          {#if editing?.split}
            <SplitLine
              at={editing.split.at}
              cut={editing.split.cut}
              leftFirst={editing.split.leftFirst}
              active={!editing.keeping}
              onchange={(at) => changeSplit({ ...editing!.split!, at })}
            />
          {/if}
          {#if editing?.adjusting}<StraightGuides />{/if}
          {#if toNotebook.marking}{@render marker()}{/if}
        </ImageView>
      </div>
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
