<script lang="ts">
  /**
   * The picture of an image snippet, large, as wide as where it stands, and
   * under it the words read in it, with *Read text*, or *Read again*, as the
   * window of a source has it for an image (`reading.svelte.ts`): what is
   * read is kept with the file, and not undone.
   */
  import { t } from '$lib/i18n';
  import Thumb from '$lib/files/Thumb.svelte';
  import Button from '$lib/ui/Button.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import type { Notebook } from './model/notebook.svelte';
  import type { SnippetImage } from './model/types';
  import { imageReading } from './reading.svelte';

  interface Props {
    notebook: Notebook;
    image: SnippetImage;
  }

  let { notebook, image }: Props = $props();

  /** The words read in it; none where it has not been read. */
  const read = $derived(notebook.files.get(image.hash)?.text);
</script>

<div class="image" data-snippet-image={image.hash}>
  <div class="picture">
    <Thumb hash={image.hash} extension={image.extension} whole alt={image.alt ?? ''} />
  </div>

  <section class="read" aria-label={t('notebook-text-read')} data-text-read={image.hash}>
    {#if read !== undefined}
      <h3 class="overline">{t('notebook-text-read')}</h3>
      {#if read}
        <p class="words selectable" data-read-words>{read}</p>
      {:else}
        <p class="nothing">{t('ocr-picture-empty')}</p>
      {/if}
    {/if}
    <div class="actions">
      {#if imageReading.now}
        {@const now = imageReading.now}
        <span class="busy" role="status">
          <Spinner size={13} />
          <span class="truncate"
            >{t('notebook-reading', { name: now.name, done: now.done + 1, count: now.count })}</span
          >
        </span>
        <Button size="sm" variant="ghost" onclick={() => imageReading.stop()}
          >{t('notebook-reading-stop')}</Button
        >
      {:else}
        <Button
          size="sm"
          variant="ghost"
          data-read-text
          onclick={() => void imageReading.read(notebook, [{ hash: image.hash, name: image.name }])}
        >
          {read !== undefined ? t('notebook-read-again') : t('notebook-read-text')}
        </Button>
      {/if}
    </div>
  </section>
</div>

<style>
  .image {
    margin-top: 16px;
  }
  .picture {
    border-radius: var(--radius-s);
    overflow: hidden;
  }
  .read {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 12px;
  }
  .words {
    max-height: 18em;
    margin: 0;
    padding: 8px 10px;
    overflow-y: auto;
    border-radius: var(--radius-s);
    background: var(--paper-sunken);
    font-family: var(--font-text);
    white-space: pre-line;
    overflow-wrap: anywhere;
  }
  .nothing {
    margin: 0;
    font-size: var(--text-sm);
    color: var(--ink-3);
  }
  .actions {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .busy {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 8px;
    min-width: 0;
    font-size: var(--text-sm);
    color: var(--ink-2);
  }
</style>
