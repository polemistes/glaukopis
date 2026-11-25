<script lang="ts" module>
  import type { SnippetKind } from '$lib/notebook/model/types';

  /**
   * What is searched for and the kind asked for, kept while the page lives: a
   * snippet opened and left finds the list as it was.
   */
  const finding = $state<{ query: string; kind: SnippetKind | null }>({ query: '', kind: null });
</script>

<script lang="ts">
  /**
   * The snippets, the phone's first place: at the top a row with the field
   * that finds, the filter's button and the settings' button; under it the
   * line, where something waits or is wrong; then the snippets and the stacks
   * that lie loose, newest first, in the box in view (a stack is opened to
   * what it holds); where words are asked for, a tag is on or a kind is
   * asked for, the snippets found, flat, each saying its stack; and at the
   * foot the row of ways to catch (stage 5 of
   * `docs/plans/snippets-and-stacks.md`, *Catching on the phone*): Write,
   * Photograph and Picture, each one press, each ending here with what was
   * caught at the top of the list.
   */
  import Camera from '@lucide/svelte/icons/camera';
  import ImageIcon from '@lucide/svelte/icons/image';
  import ListFilter from '@lucide/svelte/icons/list-filter';
  import NotebookPen from '@lucide/svelte/icons/notebook-pen';
  import PenLine from '@lucide/svelte/icons/pen-line';
  import Search from '@lucide/svelte/icons/search';
  import SearchX from '@lucide/svelte/icons/search-x';
  import Settings from '@lucide/svelte/icons/settings';
  import X from '@lucide/svelte/icons/x';
  import { t } from '$lib/i18n';
  import type { Notebook } from '$lib/notebook/model/notebook.svelte';
  import { theNotebook } from '$lib/notebook/open.svelte';
  import { boxInView, tagsInView } from '$lib/notebook/page.svelte';
  import { pageView } from '$lib/notebook/page-view.svelte';
  import { aboutOf } from '$lib/notebook/whence.svelte';
  import EmptyState from '$lib/ui/EmptyState.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import TextField from '$lib/ui/TextField.svelte';
  import { notifyError } from '$lib/ui/toast.svelte';
  import FilterSheet from './FilterSheet.svelte';
  import Line from './Line.svelte';
  import SnippetRows from './SnippetRows.svelte';
  import { places } from './places.svelte';
  import { listOf } from './rows';
  import { takePictures } from './taking';
  import TopBar from './TopBar.svelte';

  let { notebook }: { notebook: Notebook | null } = $props();

  let filtering = $state(false);
  /** Whether pictures are being taken in: the ways that bring them are not there to be pressed meanwhile. */
  let taking = $state(false);
  /** The hidden fields of files: the system's choosing of pictures, and the system's camera. */
  let pictureField = $state<HTMLInputElement>();
  let cameraField = $state<HTMLInputElement>();

  /** The box in view; none for all snippets. */
  const inView = $derived(notebook ? boxInView(pageView.box, notebook.boxes) : null);
  const tagsOn = $derived(notebook ? tagsInView(pageView.tags, notebook.tags) : []);
  const shown = $derived(
    notebook
      ? listOf(notebook, finding.query, { box: inView, tags: tagsOn, kind: finding.kind })
      : [],
  );
  /** How many of the filters are on: a box in view, each tag, and a kind. */
  const on = $derived((inView === null ? 0 : 1) + tagsOn.length + (finding.kind === null ? 0 : 1));

  /**
   * A text snippet, named as names are (what names begin with and the time),
   * in the box in view, or where all snippets are shown in the box that
   * receives, with the tags that are on; then to it.
   */
  function newSnippet() {
    const nb = notebook;
    if (!nb) return;
    nb.checkpoint();
    const id = nb.addTextSnippet({
      box: inView ?? nb.receiving,
      tags: tagsOn,
      about: aboutOf('written'),
    });
    nb.checkpoint();
    finding.query = '';
    places.go({ at: 'note', snippet: id, fresh: true });
  }

  /**
   * Pictures chosen, or a photograph of the system's camera, made image
   * snippets where a new snippet goes (several at once one stack), the
   * newest at the top of the list; nothing is asked, and only what could not
   * be taken is said. After a photograph that was taken in, the Android part
   * is told, so that the file the camera left is removed.
   */
  async function takeIn(files: File[], way: 'camera' | 'file') {
    const nb = notebook;
    if (!nb || taking || !files.length) return;
    taking = true;
    try {
      const added = await takePictures(nb, files, way, null, inView ?? nb.receiving);
      if (added.problems.length)
        notifyError(t('notebook-files-not-taken'), added.problems.slice(0, 4).join('\n'));
      if (added.count) finding.query = '';
      if (way === 'camera' && added.count) window.glaukopisAndroid?.photographed?.();
    } catch (error) {
      notifyError(t('notebook-files-not-taken'), error);
    } finally {
      taking = false;
    }
  }

  /** The files a field was given, handed on; the field emptied, so that the same file can be chosen again. */
  function chosen(event: Event, way: 'camera' | 'file') {
    const field = event.currentTarget as HTMLInputElement;
    const files = Array.from(field.files ?? []);
    field.value = '';
    void takeIn(files, way);
  }

  /** Enter in the field: the keyboard goes down, and the snippets found are seen whole. */
  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') (event.currentTarget as HTMLInputElement).blur();
  }
</script>

<section class="place" data-phone-notes>
  <TopBar>
    <div class="find">
      <TextField
        bind:value={finding.query}
        type="search"
        inputmode="search"
        enterkeyhint="search"
        placeholder={t('notebook-search')}
        aria-label={t('notebook-search')}
        data-phone-find
        {onkeydown}
      >
        {#snippet leading()}<Search size={18} />{/snippet}
        {#snippet trailing()}
          {#if finding.query}
            <IconButton
              label={t('notebook-search-clear')}
              data-phone-find-clear
              onclick={() => (finding.query = '')}
            >
              <X size={18} />
            </IconButton>
          {/if}
        {/snippet}
      </TextField>
    </div>
    <IconButton
      label={on ? t('notebook-filters-on', { count: on }) : t('notebook-filters')}
      active={on > 0}
      aria-expanded={filtering}
      data-phone-filter
      data-on={on > 0 ? '' : undefined}
      disabled={!notebook}
      onclick={() => (filtering = true)}
    >
      <ListFilter size={22} />
    </IconButton>
    <IconButton
      label={t('settings-title')}
      data-phone-to-settings
      onclick={() => places.go({ at: 'settings' })}
    >
      <Settings size={22} />
    </IconButton>
  </TopBar>

  <Line />

  {#if !notebook}
    <div class="centre" data-phone-empty={theNotebook.failure ? 'unreadable' : 'reading'}>
      {#if theNotebook.failure}
        <EmptyState
          icon={NotebookPen}
          title={t('notebook-unreadable')}
          text={theNotebook.failure}
        />
      {:else}
        <Spinner size={22} />
      {/if}
    </div>
  {:else if !notebook.snippets.size && !notebook.stacks.size}
    <div class="centre" data-phone-empty="empty">
      <EmptyState icon={NotebookPen} title={t('notebook-empty')} text={t('notebook-empty.text')} />
    </div>
  {:else if !shown.length}
    <div class="centre" data-phone-empty="nothing-found">
      <EmptyState icon={SearchX} title={t('notebook-nothing-found')} />
    </div>
  {:else}
    <SnippetRows {notebook} items={shown} keep="notes" />
  {/if}

  {#if notebook}
    <nav class="ways" aria-label={t('phone-ways')} data-phone-ways>
      <button type="button" class="way" data-phone-way="write" data-phone-new onclick={newSnippet}>
        <PenLine size={22} />
        <span>{t('phone-write')}</span>
      </button>
      <button
        type="button"
        class="way"
        disabled={taking}
        data-phone-way="photograph"
        onclick={() => cameraField?.click()}
      >
        <Camera size={22} />
        <span>{t('phone-photograph')}</span>
      </button>
      <button
        type="button"
        class="way"
        disabled={taking}
        data-phone-way="picture"
        onclick={() => pictureField?.click()}
      >
        {#if taking}<Spinner size={22} />{:else}<ImageIcon size={22} />{/if}
        <span>{t('phone-picture-or-file')}</span>
      </button>
      <input
        bind:this={pictureField}
        type="file"
        accept="image/*"
        multiple
        hidden
        data-phone-way-input="picture"
        onchange={(event) => chosen(event, 'file')}
      />
      <input
        bind:this={cameraField}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        data-phone-way-input="photograph"
        onchange={(event) => chosen(event, 'camera')}
      />
    </nav>
    <FilterSheet
      {notebook}
      open={filtering}
      kind={finding.kind}
      onkind={(kind) => (finding.kind = kind)}
      onclose={() => (filtering = false)}
    />
  {/if}
</section>

<style>
  .place {
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
  }
  .find {
    flex: 1;
    min-width: 0;
  }
  /* The × within the field: as high as the field, at its right edge. */
  .find :global(.adornment .icon-button) {
    margin-right: -9px;
    height: calc(var(--control-h) - 2px);
  }
  .find :global(input::-webkit-search-cancel-button) {
    display: none;
  }
  .centre {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow-y: auto;
    padding: 0 var(--phone-gutter, 16px);
  }
  /* The ways to catch, a row at the foot under the list, a third of it each. */
  .ways {
    display: flex;
    flex: none;
    border-top: 1px solid var(--line);
    background: var(--paper);
  }
  .way {
    flex: 1 1 0;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    min-height: 60px;
    padding: 6px 4px;
    border: none;
    background: transparent;
    color: var(--ink);
    font: inherit;
    font-size: var(--text-sm);
    cursor: pointer;
  }
  .way span {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .way:active:not(:disabled) {
    background: var(--paper-hover);
  }
  .way:disabled {
    color: var(--ink-4);
    cursor: default;
  }
</style>
