<script lang="ts">
  /**
   * The three choices a PDF is made smaller by: how many dots to the inch its
   * images keep, how good the JPEG is, and what colour they are kept in; for
   * one PDF and for many alike (`SmallerDialog`, `SmallerManyDialog`).
   */
  import { t } from '$lib/i18n';
  import Segmented from '$lib/ui/Segmented.svelte';
  import type { Choices } from './smaller.svelte';

  let { choices, choose }: { choices: Choices; choose: (change: Partial<Choices>) => void } =
    $props();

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
</script>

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

<style>
  .row {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .label {
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
</style>
