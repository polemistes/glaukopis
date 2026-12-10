<script lang="ts">
  /**
   * Snippets in the settings (`docs/plans/snippets-and-stacks.md`, *The
   * settings of Snippets, on every device*): the box that receives what is
   * collected outside the page of Snippets, and what the names of snippets
   * made without one begin with. Both are kept in the document of Snippets,
   * so that they are the same on every device, and set on the phone too.
   */
  import { onMount, untrack } from 'svelte';
  import { t } from '$lib/i18n';
  import { settings } from '$lib/state/settings.svelte';
  import Segmented from '$lib/ui/Segmented.svelte';
  import Select from '$lib/ui/Select.svelte';
  import TextField from '$lib/ui/TextField.svelte';
  import { nameFor } from './model/names';
  import { theSnippets } from './tree/open.svelte';
  import { boxName } from './model/boxes';

  onMount(() => {
    // Said in the section where it cannot be read.
    void theSnippets.open().catch(() => {});
  });

  const notebook = $derived(theSnippets.current);
  const boxes = $derived((notebook?.boxes ?? []).map((b) => ({ value: b.id, label: boxName(b) })));

  // What names begin with, as it is typed: kept when the field is left.
  let prefix = $state(untrack(() => theSnippets.current?.prefix ?? ''));
  let typing = false;
  $effect(() => {
    const now = notebook?.prefix ?? '';
    untrack(() => {
      if (!typing) prefix = now;
    });
  });

  function keepPrefix() {
    typing = false;
    notebook?.setPrefix(prefix);
    prefix = notebook?.prefix ?? prefix;
  }

  // What the images cut out are kept as: PNG, or JPEG with its quality, typed and kept when the field is left.
  const images = $derived(settings.value.snippetImages);
  let quality = $state(String(untrack(() => settings.value.snippetImages.quality)));
  $effect(() => {
    const now = String(images.quality);
    untrack(() => (quality = now));
  });

  function keepQuality() {
    const typed = Number.parseInt(quality, 10);
    const next = Number.isFinite(typed) ? Math.min(100, Math.max(1, typed)) : images.quality;
    quality = String(next);
    if (next !== images.quality) settings.set('snippetImages', { ...images, quality: next });
  }
</script>

<div class="snippets" data-snippets-settings>
  {#if notebook}
    <Select
      value={notebook.receiving}
      options={boxes}
      label={t('settings-snippets-receives')}
      onchange={(box) => notebook.receiveIn(box)}
    />
    <TextField
      bind:value={prefix}
      label={t('settings-snippets-prefix')}
      hint={nameFor(new Date(), prefix)}
      spellcheck="false"
      data-snippets-prefix
      oninput={() => (typing = true)}
      onblur={keepPrefix}
      onkeydown={(e: KeyboardEvent) => {
        if (e.key === 'Enter') keepPrefix();
      }}
    />
  {/if}
  <div class="images" data-snippet-images>
    <div class="choice">
      <span class="caption">{t('settings-snippets-images')}</span>
      <Segmented
        value={images.format}
        label={t('settings-snippets-images')}
        options={[
          { value: 'png', label: 'PNG' },
          { value: 'jpeg', label: 'JPEG' },
        ]}
        onchange={(format: 'png' | 'jpeg') => settings.set('snippetImages', { ...images, format })}
      />
    </div>
    {#if images.format === 'jpeg'}
      <div class="quality">
        <TextField
          bind:value={quality}
          label={t('settings-snippets-quality')}
          type="number"
          min="1"
          max="100"
          step="1"
          inputmode="numeric"
          data-snippet-quality
          onblur={keepQuality}
          onkeydown={(e: KeyboardEvent) => {
            if (e.key === 'Enter') keepQuality();
          }}
        />
      </div>
    {/if}
  </div>
</div>
{#if !notebook && theSnippets.failure}
  <p class="failure">{theSnippets.failure}</p>
{/if}

<style>
  .snippets {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px 24px;
  }
  .images {
    grid-column: 1 / -1;
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 14px 24px;
  }
  .choice {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  .caption {
    font-size: var(--text-sm);
    font-weight: 500;
    color: var(--ink-2);
  }
  .quality {
    width: 6rem;
  }
  .failure {
    color: var(--ink-3);
    font-size: var(--text-sm);
  }
  @media (max-width: 640px) {
    .snippets {
      grid-template-columns: 1fr;
    }
  }
</style>
