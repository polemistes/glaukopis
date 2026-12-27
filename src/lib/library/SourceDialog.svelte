<script lang="ts">
  /**
   * A reference written as BibLaTeX, as the core keeps it. Once something is
   * written in it, it is closed by its buttons alone.
   */
  import { libraryUpdateSource } from '$lib/api/library';
  import { t } from '$lib/i18n';
  import { library } from '$lib/references/library.svelte';
  import type { SourceRequest } from '$lib/references/references.svelte';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import { describeError } from '$lib/ui/toast.svelte';

  let { request, onclose }: { request: SourceRequest; onclose: () => void } = $props();

  // svelte-ignore state_referenced_locally
  let source = $state(request.source);
  let problem = $state<string | null>(null);

  function close() {
    request.resolve(null);
    onclose();
  }

  async function apply() {
    try {
      const saved = await libraryUpdateSource(request.id, source);
      library.put(saved);
      request.resolve(saved);
      onclose();
    } catch (e) {
      problem = describeError(e) ?? t('library-source-unread');
    }
  }
</script>

<Dialog
  open
  title={t('library-source')}
  subtitle={t('library-pane-source-subtitle')}
  width={680}
  dismissable={source === request.source}
  onclose={close}
>
  <textarea
    bind:value={source}
    spellcheck="false"
    aria-label={t('library-source-label')}
    oninput={() => (problem = null)}
    data-source></textarea>
  {#if problem}<p class="problem selectable" role="alert">{problem}</p>{/if}
  {#snippet footer()}
    <Button variant="ghost" onclick={close}>{t('common-cancel')}</Button>
    <Button variant="primary" onclick={apply}>{t('common-apply')}</Button>
  {/snippet}
</Dialog>

<style>
  textarea {
    display: block;
    width: 100%;
    height: 380px;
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
  }
  textarea:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--focus-ring);
  }
  .problem {
    margin-top: var(--space-3);
    padding: 8px 12px;
    border-radius: var(--radius-m);
    background: var(--danger-soft);
    color: var(--danger);
  }
</style>
