<script lang="ts">
  /**
   * The picture of an image snippet, large, as wide as where it stands, and
   * under it the words read in it, with *Read text*, or *Read again*, as the
   * window of a source has it for an image (`reading.svelte.ts`): what is
   * read is kept with the file, and not undone; and *Without its details*,
   * which keeps a copy of the image that says nothing of itself and shows
   * that in the snippet instead, the image itself kept in Files. Above the
   * picture, *Edit* opens it in the editor of images, and what is kept takes
   * the place of the image (`edit-image.svelte.ts`).
   */
  import { fileWithoutDetails } from '$lib/api/files';
  import { t } from '$lib/i18n';
  import Pencil from '@lucide/svelte/icons/pencil';
  import { fileEnding } from '$lib/util/file-name';
  import Thumb from '$lib/files/Thumb.svelte';
  import { files } from '$lib/files/store.svelte';
  import Button from '$lib/ui/Button.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { notifyError, notifyOk } from '$lib/ui/toast.svelte';
  import { canEditImage, snippetImageEdit } from '$lib/pictures/edit-image.svelte';
  import type { SnippetTree } from './tree/snippets.svelte';
  import type { SnippetImage } from './model/types';
  import { imageReading } from '$lib/pictures/reading.svelte';

  interface Props {
    notebook: SnippetTree;
    /** The snippet, by its id. */
    snippet: string;
    image: SnippetImage;
  }

  let { notebook, snippet, image }: Props = $props();

  /** Whether a copy without its details is being made. */
  let cleaning = $state(false);

  /** Keeps a copy of the image without what it says of itself, and shows it in the snippet. */
  async function withoutDetails() {
    if (cleaning) return;
    cleaning = true;
    const id = snippet;
    try {
      const made = await fileWithoutDetails(image.hash);
      if (made.hash === image.hash) {
        notifyOk(t('notebook-without-details-nothing'));
        return;
      }
      notebook.setImage(id, { hash: made.hash, extension: fileEnding(made.name), name: made.name });
      // The copy is in Files where the image is.
      void files.reload();
      notifyOk(t('notebook-without-details-done', { name: made.name }));
    } catch (error) {
      notifyError(t('notebook-without-details-failed'), error);
    } finally {
      cleaning = false;
    }
  }

  /** The words read in it; none where it has not been read. */
  const read = $derived(notebook.files.get(image.hash)?.text);
</script>

<div class="image" data-snippet-image={image.hash}>
  {#if canEditImage(notebook.project, snippet)}
    <div class="head">
      <Button
        size="sm"
        variant="ghost"
        data-snippet-edit-image
        disabled={!!snippetImageEdit.now}
        onclick={() => snippetImageEdit.begin(notebook.project, snippet)}
      >
        <Pencil size={13} />
        {t('notebook-edit-image')}
      </Button>
    </div>
  {/if}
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
          onclick={() =>
            void imageReading.read(notebook.project, [
              { hash: image.hash, name: image.name, extension: image.extension },
            ])}
        >
          {read !== undefined ? t('notebook-read-again') : t('notebook-read-text')}
        </Button>
      {/if}
      <Button
        size="sm"
        variant="ghost"
        data-without-details
        disabled={cleaning}
        onclick={() => void withoutDetails()}
      >
        {t('notebook-without-details')}
      </Button>
    </div>
  </section>
</div>

<style>
  .image {
    margin-top: 16px;
  }
  .head {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 4px;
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
