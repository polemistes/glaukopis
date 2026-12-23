<script lang="ts">
  import { onMount } from 'svelte';
  import Code from '@lucide/svelte/icons/code';
  import {
    collectionAdd,
    collectionList,
    libraryAdd,
    libraryDraftSource,
    libraryFindMatches,
    libraryGet,
    libraryParseSource,
    librarySuggestKey,
    libraryUpdate,
    type Match,
  } from '$lib/api/library';
  import { isBackendError } from '$lib/api/backend';
  import { t } from '$lib/i18n';
  import { library } from '$lib/references/library.svelte';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import { describeError } from '$lib/ui/toast.svelte';
  import DuplicateNotice from './DuplicateNotice.svelte';
  import { fillEmpty } from './filling';
  import Lookup from './Lookup.svelte';
  import NoteButton from '$lib/references/shown/NoteButton.svelte';
  import { withNoteAsItIs } from '$lib/references/shown/notes.svelte';
  import ReferenceForm from './ReferenceForm.svelte';
  import { rememberType, type FormRequest } from '$lib/references/references.svelte';

  let { request, onclose }: { request: FormRequest; onclose: () => void } = $props();

  // The dialog is made anew for every request, so the first value is the only one.
  // svelte-ignore state_referenced_locally
  let draft = $state($state.snapshot(request.draft));
  let matches = $state<Match[]>([]);
  let suggestedKey = $state('');
  let error = $state<string | null>(null);
  let keyError = $state<string | null>(null);
  let saving = $state(false);
  let changed = $state(false);

  /** The source view: null when the form is shown. */
  let source = $state<string | null>(null);
  let sourceError = $state<string | null>(null);

  // svelte-ignore state_referenced_locally
  const isNew = request.mode === 'new';
  const hasContent = $derived(
    Object.values(draft.fields).some((v) => v.trim()) ||
      Object.values(draft.names).some((list) =>
        list.some((p) => p.family?.trim() || p.given?.trim()),
      ),
  );

  let timer: ReturnType<typeof setTimeout> | undefined;
  let round = 0;
  let lookFailed = false;

  function onchange() {
    changed = true;
    error = null;
    keyError = null;
    clearTimeout(timer);
    timer = setTimeout(look, 350);
  }

  async function look() {
    const mine = ++round;
    const snapshot = $state.snapshot(draft);
    try {
      const [found, key] = await Promise.all([
        hasContent ? libraryFindMatches(snapshot, request.reference?.id) : Promise.resolve([]),
        librarySuggestKey(snapshot, request.reference?.id),
      ]);
      if (mine !== round) return;
      matches = found;
      suggestedKey = key;
    } catch (error) {
      // Looking for duplicates is a help, not a condition: the form goes on
      // without it, and the log says why, once for the form.
      if (!lookFailed) console.warn('duplicates and a key could not be looked for', error);
      lookFailed = true;
    }
  }

  // Looked for once when the form opens, and then a moment after each
  // change (`onchange`). Not in an effect: `look` reads the whole draft,
  // which an effect would follow, so that every keystroke looked at once
  // and the wait before it was cleared.
  onMount(() => {
    void look();
    return () => clearTimeout(timer);
  });

  /** How many times the writer has changed the form, and how many when a lookup began. */
  let edits = 0;
  let editsAsked = 0;
  // svelte-ignore state_referenced_locally
  const typeBegun = draft.type;

  function edited() {
    edits++;
    onchange();
  }

  /**
   * What a lookup found fills the form: all of it where the writer chose
   * it, or where nothing was written while the lookup was out; otherwise
   * only what is still empty, so that an answer that comes late does not
   * take away what the writer typed meanwhile. Returns whether all of it
   * was filled.
   */
  function picked(found: Parameters<typeof fillEmpty>[1], how: 'chosen' | 'found'): boolean {
    if (how === 'chosen' || edits === editsAsked) {
      draft = found;
      onchange();
      return true;
    }
    const filled = fillEmpty($state.snapshot(draft), found, typeBegun);
    draft = filled.draft;
    onchange();
    return !filled.kept;
  }

  function finish(result: Parameters<FormRequest['resolve']>[0]) {
    request.resolve(result);
    onclose();
  }

  async function useExisting(match: Match) {
    try {
      const existing = await libraryGet(match.id);
      if (request.collection) {
        await collectionAdd(request.collection, [existing.id]);
        library.setCollections(await collectionList());
      }
      finish(existing);
    } catch (e) {
      error = describeError(e) ?? t('library-dialog-open-failed');
    }
  }

  async function save() {
    if (saving) return;
    if (source !== null && !(await leaveSource())) return;
    saving = true;
    error = null;
    keyError = null;
    try {
      const snapshot = $state.snapshot(draft);
      const saved = isNew
        ? await libraryAdd(snapshot)
        : await libraryUpdate(
            request.reference!.id,
            await withNoteAsItIs(request.reference!.id, snapshot, request.reference!),
          );
      library.put(saved);
      rememberType(saved.type);
      if (isNew && request.collection) {
        await collectionAdd(request.collection, [saved.id]);
        library.setCollections(await collectionList());
      }
      finish(saved);
    } catch (e) {
      const message = describeError(e) ?? t('library-dialog-save-failed');
      if (isBackendError(e) && e.kind === 'key') keyError = message;
      else error = message;
    } finally {
      saving = false;
    }
  }

  async function showSource() {
    try {
      source = await libraryDraftSource($state.snapshot(draft));
      sourceError = null;
    } catch (e) {
      error = describeError(e) ?? null;
    }
  }

  /** Reads the source back into the form. False when it cannot be read. */
  async function leaveSource(): Promise<boolean> {
    if (source === null) return true;
    try {
      draft = await libraryParseSource(source);
      source = null;
      sourceError = null;
      onchange();
      return true;
    } catch (e) {
      sourceError = describeError(e) ?? t('library-source-unread');
      return false;
    }
  }

  function close() {
    finish(null);
  }

  function onkeydown(event: KeyboardEvent) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      save();
    }
  }
</script>

<Dialog
  open
  title={isNew ? t('library-new-reference') : t('library-dialog-edit')}
  width={620}
  dismissable={!changed}
  onclose={close}
>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="content" {onkeydown}>
    {#if isNew && source === null}
      <Lookup initial={request.lookup} onpick={picked} onask={() => (editsAsked = edits)} />
    {/if}
    {#if isNew}
      <DuplicateNotice {matches} onuse={useExisting} />
    {/if}
    {#if error}<p class="error selectable" role="alert">{error}</p>{/if}

    {#if source !== null}
      <textarea
        class="source"
        bind:value={source}
        spellcheck="false"
        aria-label={t('library-source-label')}
        oninput={() => {
          changed = true;
          sourceError = null;
        }}></textarea>
      {#if sourceError}<p class="error selectable" role="alert">{sourceError}</p>{/if}
    {:else}
      <ReferenceForm bind:draft onchange={edited} {suggestedKey} {keyError} autofocus={!isNew} />
    {/if}
  </div>

  {#snippet footer()}
    <div class="left">
      <Button
        variant="ghost"
        size="sm"
        onclick={() => (source === null ? showSource() : leaveSource())}
      >
        {#snippet icon()}<Code size={14} />{/snippet}
        {source === null ? t('library-source') : t('library-dialog-back')}
      </Button>
      {#if !isNew && request.reference}
        <NoteButton id={request.reference.id} size={14} always />
      {/if}
    </div>
    <Button variant="ghost" onclick={close}>{t('common-cancel')}</Button>
    <Button variant="primary" disabled={saving || (!hasContent && source === null)} onclick={save}>
      {isNew ? t('library-dialog-add') : t('common-save')}
    </Button>
  {/snippet}
</Dialog>

<style>
  .content {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    min-height: 380px;
  }
  .error {
    padding: 8px 12px;
    border-radius: var(--radius-m);
    background: var(--danger-soft);
    color: var(--danger);
  }
  .source {
    flex: 1;
    min-height: 360px;
    padding: 12px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-m);
    background: var(--paper);
    font-family: var(--font-mono);
    font-size: 12.5px;
    line-height: 1.6;
    resize: vertical;
    outline: none;
    white-space: pre;
    overflow: auto;
    tab-size: 2;
  }
  .source:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--focus-ring);
  }
  .left {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-right: auto;
  }
</style>
