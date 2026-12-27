<!--
  New style…: a name, and what the style begins from, which
  is a shape (the smallest working style of its kind) or a style there is
  on this computer, found by the words of its name as the browser of
  styles finds them. It is saved as a style of the writer's own under the
  name, and whoever asked is told its id, which gives it to the document
  and opens it in the editor.
-->
<script lang="ts">
  import Search from '@lucide/svelte/icons/search';
  import {
    stylesRead,
    stylesSave,
    stylesShape,
    type StyleShape,
    type StyleSummary,
  } from '$lib/api/documents';
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import { describeError } from '$lib/ui/toast.svelte';
  import { documents, kindWords } from '$lib/document/documents.svelte';
  import { stylesFound } from './new-style';

  interface Props {
    /** Called with the id of the style made. */
    oncreated: (id: string) => void;
    onclose: () => void;
  }

  let { oncreated, onclose }: Props = $props();

  const SHAPES: readonly StyleShape[] = ['author-date', 'numeric', 'note'];

  let name = $state('');
  let query = $state('');
  /** What it begins from: a shape, or the id of a style, by `shape:` and `style:`. */
  let from = $state<string>('shape:author-date');
  let creating = $state(false);
  let error = $state<string | null>(null);

  $effect(() => {
    documents.load();
  });

  const found = $derived<StyleSummary[]>(stylesFound(documents.styles, query));

  async function create() {
    if (!name.trim() || creating) return;
    creating = true;
    error = null;
    try {
      const xml = from.startsWith('shape:')
        ? await stylesShape(from.slice('shape:'.length) as StyleShape)
        : await stylesRead(from.slice('style:'.length));
      const saved = await stylesSave('', name.trim(), xml);
      await documents.reload();
      oncreated(saved.id);
    } catch (e) {
      error = describeError(e) ?? t('style-new-failed');
    } finally {
      creating = false;
    }
  }
</script>

<Dialog open title={t('style-new-title')} width={520} tall {onclose} written={!!name.trim()}>
  <form
    id="new-style"
    class="new-style"
    onsubmit={(e) => {
      e.preventDefault();
      void create();
    }}
  >
    {#if error}<p class="error selectable" role="alert">{error}</p>{/if}
    <label class="name">
      <span class="what">{t('style-new-name')}</span>
      <!-- svelte-ignore a11y_autofocus -->
      <input bind:value={name} data-new-style-name autofocus spellcheck="false" />
    </label>
    <div class="what">{t('style-new-from')}</div>
    <div class="field">
      <Search size={15} />
      <input
        bind:value={query}
        placeholder={t('style-browser-search')}
        aria-label={t('style-browser-search')}
        spellcheck="false"
        data-new-style-search
      />
    </div>
    <div class="choices" role="radiogroup" aria-label={t('style-new-from')}>
      {#if !query.trim()}
        {#each SHAPES as shape (shape)}
          <button
            type="button"
            role="radio"
            class="choice"
            aria-checked={from === `shape:${shape}`}
            data-shape={shape}
            onclick={() => (from = `shape:${shape}`)}>{kindWords(shape)}</button
          >
        {/each}
        <hr />
      {/if}
      {#each found as s (s.id)}
        <button
          type="button"
          role="radio"
          class="choice"
          aria-checked={from === `style:${s.id}`}
          data-style={s.id}
          onclick={() => (from = `style:${s.id}`)}
        >
          <span class="title">{s.title}</span>
          <span class="meta">{kindWords(s.kind) ?? s.kind}</span>
        </button>
      {/each}
    </div>
  </form>
  {#snippet footer()}
    <Button variant="ghost" onclick={onclose}>{t('common-cancel')}</Button>
    <Button
      type="submit"
      form="new-style"
      variant="primary"
      data-create-style
      disabled={creating || !name.trim()}>{t('style-new-create')}</Button
    >
  {/snippet}
</Dialog>

<style>
  .new-style {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    height: 100%;
    min-height: 0;
  }
  .name {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: var(--space-2);
  }
  .name input {
    flex: 1;
    min-width: 0;
  }
  .what {
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .field {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 0 10px;
    height: 32px;
    flex: none;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-m);
    color: var(--ink-3);
  }
  .field:focus-within {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--focus-ring);
  }
  .field input {
    flex: 1;
    min-width: 0;
    border: none;
    background: transparent;
    outline: none;
    color: var(--ink);
  }
  .choices {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
  }
  .choice {
    display: flex;
    align-items: baseline;
    gap: 10px;
    width: 100%;
    padding: 6px 10px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink);
    text-align: left;
    cursor: pointer;
  }
  .choice:hover {
    background: var(--paper-hover);
  }
  .choice[aria-checked='true'] {
    background: var(--accent-soft);
  }
  .title {
    flex: 1;
    min-width: 0;
  }
  .meta {
    flex: none;
    font-size: var(--text-xs);
    color: var(--ink-3);
  }
  hr {
    border: none;
    border-top: 1px solid var(--line);
    margin: 4px 0;
  }
  .error {
    padding: 8px 12px;
    border-radius: var(--radius-m);
    background: var(--danger-soft);
    color: var(--danger);
  }
</style>
