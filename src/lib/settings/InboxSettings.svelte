<script lang="ts">
  /**
   * The Inbox in the settings (`docs/plans/the-inbox-and-surfaces.md`, stage
   * 4): what the names of the documents made of what comes without a name
   * begin with, before the time it came (`inboxPrefix`, which follows the
   * writer to their other computers), and what the images Glaukopis cuts
   * out are kept as. Which folder receives is said in the list at the left,
   * in the menu of the Inbox and of the folders in it.
   */
  import { untrack } from 'svelte';
  import { t } from '$lib/i18n';
  import { nameFor } from '$lib/notebook/model/names';
  import { settings } from '$lib/state/settings.svelte';
  import Segmented from '$lib/ui/Segmented.svelte';
  import TextField from '$lib/ui/TextField.svelte';

  // What names begin with, as it is typed: kept when the field is left.
  let prefix = $state(untrack(() => settings.value.inboxPrefix));
  let typing = false;
  $effect(() => {
    const now = settings.value.inboxPrefix;
    untrack(() => {
      if (!typing) prefix = now;
    });
  });

  function keepPrefix() {
    typing = false;
    const given = prefix.replace(/\s+/g, ' ').trim();
    prefix = given;
    if (given !== settings.value.inboxPrefix) settings.set('inboxPrefix', given);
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

<div class="inbox" data-inbox-settings>
  <TextField
    bind:value={prefix}
    label={t('settings-inbox-prefix')}
    hint={nameFor(new Date(), prefix.replace(/\s+/g, ' ').trim())}
    spellcheck="false"
    data-inbox-prefix
    oninput={() => (typing = true)}
    onblur={keepPrefix}
    onkeydown={(e: KeyboardEvent) => {
      if (e.key === 'Enter') keepPrefix();
    }}
  />
  <div class="images" data-images-cut>
    <div class="choice">
      <span class="caption">{t('settings-inbox-images')}</span>
      <Segmented
        value={images.format}
        label={t('settings-inbox-images')}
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
          label={t('settings-inbox-quality')}
          type="number"
          min="1"
          max="100"
          step="1"
          inputmode="numeric"
          data-images-quality
          onblur={keepQuality}
          onkeydown={(e: KeyboardEvent) => {
            if (e.key === 'Enter') keepQuality();
          }}
        />
      </div>
    {/if}
  </div>
</div>

<style>
  .inbox {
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
  @media (max-width: 640px) {
    .inbox {
      grid-template-columns: 1fr;
    }
  }
</style>
