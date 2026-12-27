<script lang="ts">
  /**
   * A file read among the files, or among the references from the files of
   * one: a PDF page by page, or an image, large, with the viewer of the
   * window (its bar, its pages, its zoom, the text over the pages to be
   * selected and copied). `ListRoom` says where it stands. Nothing of the
   * window's sides or of any project's tabs is touched, and where it was
   * read to is not kept. Back, or Escape, returns to the list.
   */
  import { onDestroy, onMount, tick, untrack } from 'svelte';
  import ArrowLeft from '@lucide/svelte/icons/arrow-left';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import FileX from '@lucide/svelte/icons/file-x';
  import Lock from '@lucide/svelte/icons/lock';
  import { attachmentOpen } from '$lib/api/library';
  import { t } from '$lib/i18n';
  import { printFile, printable, type Printed } from '../printing';
  import { testHook } from '$lib/shell/testing';
  import Button from '$lib/ui/Button.svelte';
  import EmptyState from '$lib/ui/EmptyState.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { describeError, notifyError } from '$lib/ui/toast.svelte';
  import { fileEnding } from '$lib/util/file-name';
  import { newId } from '$lib/util/id';
  import ImageView from '$lib/viewer/ImageView.svelte';
  import MarkPart from '$lib/viewer/MarkPart.svelte';
  import PdfView from '$lib/viewer/PdfView.svelte';
  import PrintRangeDialog from '$lib/viewer/PrintRangeDialog.svelte';
  import ViewerBar from '$lib/viewer/ViewerBar.svelte';
  import { START } from '$lib/sides/sources';
  import { ToNotebook } from '$lib/viewer/to-notebook.svelte';
  import { shortcuts } from '$lib/shell/keys.svelte';
  import { viewers } from '$lib/viewer/viewers.svelte';
  import { files } from '../store.svelte';

  interface Props {
    /** The hash of the file. */
    hash: string;
    onback: () => void;
  }

  let { hash, onback }: Props = $props();
  const back = $derived(t('viewer-back'));

  /** The reader's own name with what is known of the files shown: it is no side. */
  const key = `reader-${newId()}`;

  /** What the list of the files calls the file; nothing where it has it not. */
  const listed = $derived(files.get(hash)?.name);
  // The facts of the file, asked for as it comes to be read, and again where
  // it is renamed, removed or taken in again. It depends on these alone.
  $effect(() => {
    const file = hash;
    void listed;
    untrack(() => void viewers.fetch(key, file));
  });
  onDestroy(() => viewers.forget(key));

  const viewed = $derived(viewers.get(key));
  const facts = $derived(viewed?.file === hash ? viewed.facts : null);
  const name = $derived(facts?.name ?? files.get(hash)?.name ?? '');

  let view = $state<PdfView | ImageView>();
  let zoom = $state<number | null>(null);
  /** The page at the middle of the view, as the bar says it: the first of each file, until the view tells. */
  let middle = $state(1);
  $effect(() => {
    void hash;
    middle = 1;
  });
  const percent = $derived.by(() => {
    void zoom;
    void middle;
    return view?.percent() ?? 100;
  });

  function zoomTo(next: number | null) {
    if (view && 'zoomed' in view) view.zoomed(next);
    else zoom = next;
  }

  function goToPage(page: number) {
    if (view && 'goToPlace' in view) view.goToPlace({ page, at: 0 });
  }

  async function openElsewhere() {
    const path = files.get(hash)?.path;
    if (path)
      await attachmentOpen(path).catch((e) => notifyError(t('library-file-open-failed'), e));
  }

  // ---- printing: the file read prints as a file in a view does ----

  let printing = $state(false);
  let askingRange = $state(false);

  /** Prints the file read: a PDF once the pages to print are chosen, a picture as it is. */
  function print() {
    if (printing || !printable(facts)) return;
    if (facts.picture) void printRead(1, 1);
    else askingRange = true;
  }

  async function printRead(from: number, to: number, toFile?: string): Promise<Printed | null> {
    const shown = facts;
    if (printing || !shown) return null;
    printing = true;
    try {
      return await printFile(hash, shown, from, to, toFile);
    } finally {
      printing = false;
    }
  }

  let root = $state<HTMLElement>();

  // ---- to the notebook (the plan of the notebook, stage 3): as from a file in a view ----

  const toNotebook = new ToNotebook(() => ({ file: hash, facts, root }));
  /** A drawing has no pixels to mark. */
  const notebookDisabled = $derived(
    !!facts?.picture && fileEnding(viewed?.image?.path ?? '') === 'svg',
  );
  // Another file read gives a marking up.
  $effect(() => {
    void hash;
    return () => toNotebook.cancel();
  });
  onMount(() =>
    shortcuts.bind({
      'viewer-to-notebook': {
        run: () => void toNotebook.press(),
        when: () => !!facts && !facts.locked && !notebookDisabled,
      },
    }),
  );

  // The focus that the reader was given goes on to the pages, once they are there.
  $effect(() => {
    if (!facts) return;
    void tick().then(() => {
      if (root && document.activeElement === root)
        root.querySelector<HTMLElement>('[data-viewer-pages]')?.focus();
    });
  });

  onMount(() => {
    root?.querySelector<HTMLElement>('[data-viewer-pages]')?.focus();
    // The e2e scripts print to a file, where the dialog cannot be pressed.
    testHook('__glaukopisFilePrint', {
      toFile: (path: string, from: number, to: number) => printRead(from, to, path),
    });
    return () => testHook('__glaukopisFilePrint', undefined);
  });

  function onkeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    if (document.querySelector('dialog[open], .menu')) return;
    event.preventDefault();
    event.stopPropagation();
    onback();
  }
</script>

<!-- Escape anywhere in it goes back to the list. -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<section
  class="reader"
  bind:this={root}
  aria-label={name}
  tabindex="-1"
  data-reader={hash}
  {onkeydown}
>
  <header>
    <Button variant="ghost" size="sm" onclick={onback} data-reader-back>
      {#snippet icon()}<ArrowLeft size={14} />{/snippet}
      {back}
    </Button>
    <span class="name truncate" title={name}>{name}</span>
  </header>
  {#if facts && !facts.locked && facts.pages > 0}
    <ViewerBar
      page={middle}
      count={facts.pages}
      labels={facts.labels}
      picture={facts.picture}
      {zoom}
      {percent}
      onpage={goToPage}
      onzoom={zoomTo}
      ontonotebook={(anchor) => void toNotebook.press(anchor)}
      marking={toNotebook.marking}
      {notebookDisabled}
      onprint={print}
      {printing}
    />
  {/if}
  {#if viewed?.gone}
    <EmptyState icon={FileX} title={t('viewer-not-found')}>
      <Button onclick={onback}>{back}</Button>
    </EmptyState>
  {:else if facts?.locked}
    <EmptyState icon={Lock} title={t('viewer-locked')}>
      <Button onclick={onback}>{back}</Button>
    </EmptyState>
  {:else if viewed?.failure}
    <EmptyState
      icon={CircleAlert}
      title={t('viewer-not-shown')}
      text={describeError(viewed.failure)}
    >
      <Button onclick={openElsewhere}>{t('files-open-elsewhere')}</Button>
      <Button onclick={onback}>{back}</Button>
    </EmptyState>
  {:else if !facts}
    <div class="centre"><Spinner size={20} /> <span>{t('viewer-loading')}</span></div>
  {:else if facts.picture && viewed?.image}
    <ImageView
      bind:this={view}
      source={viewed.image}
      size={facts.sizes[0]}
      name={facts.name}
      {zoom}
      onzoom={(z) => (zoom = z)}
    >
      {#if toNotebook.marking}{@render marker()}{/if}
    </ImageView>
  {:else}
    {#key hash}
      <PdfView
        bind:this={view}
        file={hash}
        {facts}
        tab={key}
        place={START}
        {zoom}
        onplace={() => {}}
        onmiddle={(n) => (middle = n)}
        onzoom={(z) => (zoom = z)}
      >
        {#if toNotebook.marking}{@render marker()}{/if}
      </PdfView>
    {/key}
  {/if}
</section>

{#snippet marker()}
  <MarkPart
    onmarked={(part) => void toNotebook.marked(part)}
    oncancel={() => toNotebook.cancel()}
  />
{/snippet}

{#if askingRange && facts}
  <PrintRangeDialog
    count={facts.pages}
    page={middle}
    onprint={(from, to) => {
      askingRange = false;
      void printRead(from, to);
    }}
    onclose={() => (askingRange = false)}
  />
{/if}

<style>
  .reader:focus {
    outline: none;
  }
  .reader {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    background: var(--canvas);
  }
  header {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: none;
    min-width: 0;
    height: 36px;
    padding: 0 10px 0 6px;
    border-bottom: 1px solid var(--line);
    background: var(--paper);
  }
  .name {
    min-width: 0;
    color: var(--ink);
    font-family: var(--font-text);
    font-size: 15px;
    font-weight: 600;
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
</style>
