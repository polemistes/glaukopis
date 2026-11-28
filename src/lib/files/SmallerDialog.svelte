<script lang="ts">
  /**
   * What a PDF is made smaller by: how many dots to the inch its images keep,
   * how good the JPEG is, and what colour they are kept in, with what it will
   * come to under them (`smaller.svelte.ts`).
   */
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import Segmented from '$lib/ui/Segmented.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { sayEstimate, smallerPdf, type Choices } from './smaller.svelte';

  let { name }: { name: string } = $props();

  const resolutions = $derived([
    { value: 'asItIs' as const, label: t('files-smaller-as-it-is') },
    { value: '300' as const, label: '300' },
    { value: '200' as const, label: '200' },
    { value: '150' as const, label: '150' },
  ]);
  const qualities = $derived([
    { value: 'high' as const, label: t('files-smaller-high') },
    { value: 'medium' as const, label: t('files-smaller-medium') },
    { value: 'low' as const, label: t('files-smaller-low') },
  ]);
  const colours = $derived([
    { value: 'asItIs' as const, label: t('files-smaller-as-it-is') },
    { value: 'grey' as const, label: t('files-smaller-grey') },
    { value: 'blackAndWhite' as const, label: t('files-smaller-black-white') },
  ]);

  const choices = $derived(smallerPdf.choices);
  const estimating = $derived(smallerPdf.estimating);

  const choose = (change: Partial<Choices>) => smallerPdf.choose(change);
</script>

<Dialog
  open
  title={t('files-smaller-title', { name })}
  subtitle={t('files-smaller-beside')}
  width={520}
  onclose={() => smallerPdf.close()}
>
  <div class="body" data-smaller>
    <div class="row">
      <span class="label">{t('files-smaller-resolution')}</span>
      <Segmented
        value={choices.resolution}
        options={resolutions}
        label={t('files-smaller-resolution')}
        onchange={(resolution) => choose({ resolution })}
      />
    </div>
    <div class="row">
      <span class="label">{t('files-smaller-quality')}</span>
      <Segmented
        value={choices.quality}
        options={qualities}
        label={t('files-smaller-quality')}
        onchange={(quality) => choose({ quality })}
      />
    </div>
    <div class="row">
      <span class="label">{t('files-smaller-colour')}</span>
      <Segmented
        value={choices.colour}
        options={colours}
        label={t('files-smaller-colour')}
        onchange={(colour) => choose({ colour })}
      />
    </div>
    <p class="comes-to" role="status" data-smaller-estimate>
      {#if estimating.state === 'trying'}
        <Spinner size={14} />
        <span class="quiet">{t('files-smaller-trying')}</span>
      {:else if estimating.state === 'told'}
        {sayEstimate(estimating.estimate)}
      {:else}
        <span class="quiet">{estimating.message}</span>
      {/if}
    </p>
  </div>

  {#snippet footer()}
    <Button variant="ghost" onclick={() => smallerPdf.close()}>{t('common-cancel')}</Button>
    <Button variant="primary" onclick={() => void smallerPdf.make()} data-smaller-go>
      {t('files-smaller-go')}
    </Button>
  {/snippet}
</Dialog>

<style>
  .body {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
  .row {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .label {
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .comes-to {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 1.6em;
    margin: var(--space-1) 0 0;
    font-weight: 500;
  }
  .quiet {
    color: var(--ink-3);
    font-weight: 400;
  }
</style>
