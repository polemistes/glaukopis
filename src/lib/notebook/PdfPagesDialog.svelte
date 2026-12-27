<script lang="ts">
  /**
   * What the pages of a PDF are made a stack by: which pages, with how many
   * the PDF has, and the resolution of those that have to be drawn
   * (`pdf-pages.svelte.ts`). A page that is a scan keeps the image it is.
   */
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import Segmented from '$lib/ui/Segmented.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { pdfPages, RESOLUTIONS, type Resolution } from './pdf-pages.svelte';

  let { name }: { name: string } = $props();

  const count = $derived(pdfPages.asking?.pages ?? null);
  const choices = $derived(pdfPages.choices);
  const resolutions = $derived(RESOLUTIONS.map((dpi) => ({ value: String(dpi), label: `${dpi}` })));

  function choose(change: Partial<typeof choices>) {
    pdfPages.choices = { ...pdfPages.choices, ...change };
  }
</script>

<Dialog
  open
  title={t('notebook-pages-title', { name })}
  subtitle={t('notebook-pages-beside')}
  width={480}
  onclose={() => pdfPages.close()}
  written={false}
>
  <form
    class="body"
    data-pdf-pages
    onsubmit={(e) => {
      e.preventDefault();
      void pdfPages.make();
    }}
  >
    <div class="group">
      <span class="label">{t('notebook-pages-range')}</span>
      {#if count === null}
        <p class="counting" role="status">
          <Spinner size={14} />
          <span class="quiet">{t('notebook-pages-counting')}</span>
        </p>
      {:else}
        <label class="row">
          <input
            type="radio"
            name="range"
            checked={choices.all}
            onchange={() => choose({ all: true })}
            data-pages-all
          />
          <span>{t('notebook-pages-all', { count })}</span>
        </label>
        <label class="row">
          <input
            type="radio"
            name="range"
            checked={!choices.all}
            onchange={() => choose({ all: false })}
          />
          <span>{t('notebook-pages-from')}</span>
          <input
            type="number"
            min="1"
            max={count}
            value={choices.from}
            oninput={(e) => choose({ all: false, from: e.currentTarget.valueAsNumber })}
            onfocus={() => choose({ all: false })}
            aria-label={t('notebook-pages-from')}
            data-pages-from
          />
          <span>{t('notebook-pages-to')}</span>
          <input
            type="number"
            min="1"
            max={count}
            value={choices.to}
            oninput={(e) => choose({ all: false, to: e.currentTarget.valueAsNumber })}
            onfocus={() => choose({ all: false })}
            aria-label={t('notebook-pages-to')}
            data-pages-to
          />
        </label>
      {/if}
    </div>
    <div class="group">
      <span class="label">{t('notebook-pages-resolution')}</span>
      <Segmented
        value={String(choices.dpi)}
        options={resolutions}
        label={t('notebook-pages-resolution')}
        onchange={(dpi) => choose({ dpi: Number(dpi) as Resolution })}
      />
      <span class="quiet">{t('notebook-pages-scans')}</span>
    </div>
    <!-- So that Enter makes the stack. -->
    <button type="submit" hidden aria-hidden="true" tabindex="-1"></button>
  </form>

  {#snippet footer()}
    <Button variant="ghost" onclick={() => pdfPages.close()}>{t('common-cancel')}</Button>
    <Button
      variant="primary"
      disabled={count === null}
      onclick={() => void pdfPages.make()}
      data-pages-go
    >
      {t('notebook-pages-go')}
    </Button>
  {/snippet}
</Dialog>

<style>
  .body {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
  .group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .label {
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .row {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: var(--text-md);
  }
  .counting {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
  }
  .quiet {
    color: var(--ink-3);
    font-size: var(--text-sm);
  }
  input[type='number'] {
    width: 5.5em;
    height: var(--control-h);
    padding: 0 8px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    font-variant-numeric: tabular-nums;
  }
</style>
