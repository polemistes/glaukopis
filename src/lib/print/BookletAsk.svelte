<!--
  How a document is made a booklet, asked where it is printed as one and
  where a PDF is made for one: the paper, and whether the pages of the inner
  sheets are moved towards the fold, by the paper's weight or its thickness;
  and what the booklet comes to, said as soon as the pages are made and
  whenever anything is chosen.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { pagesBooklet, type BookletTold } from '$lib/api/pages';
  import { printPaper } from '$lib/api/printing';
  import { t } from '$lib/i18n';
  import Select from '$lib/ui/Select.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { bookletOf, paperOfSystem, papersOffered, toldLines, type BookletAsked } from './booklet';
  import type { PagesForPrint } from './for-print.svelte';

  interface Props {
    asked: BookletAsked;
    onchange: (asked: BookletAsked) => void;
    /** The pages the booklet is made of. */
    forPrint: PagesForPrint;
    disabled?: boolean;
  }

  let { asked, onchange, forPrint, disabled = false }: Props = $props();

  onMount(() => {
    void forPrint.look({ lacks: false });
    // The paper the system prints on, where the document has not said one.
    if (asked.paper) return;
    void printPaper()
      .catch(() => null)
      .then((paper) => {
        if (!asked.paper) onchange({ ...asked, paper: paperOfSystem(paper) });
      });
  });

  const papers = $derived(papersOffered(asked.paper));
  const thicknessBy = $derived([
    { value: 'weight' as const, label: t('export-booklet-weight') },
    { value: 'thickness' as const, label: t('export-booklet-thickness') },
  ]);

  /** What the booklet comes to, of the pages as they were made last. */
  let told = $state.raw<BookletTold | null>(null);
  $effect(() => {
    const booklet = bookletOf(asked);
    if (!forPrint.pages || !asked.paper) return;
    let gone = false;
    pagesBooklet(forPrint.key, booklet).then(
      (came) => !gone && (told = came),
      (error) => console.warn('what a booklet comes to could not be told', error),
    );
    return () => (gone = true);
  });
  const lines = $derived(told ? toldLines(told) : []);

  /** A number of a field, where a paper can be so heavy or so thick. */
  function numberOf(input: HTMLInputElement): number | null {
    const n = input.valueAsNumber;
    return n >= Number(input.min) && n <= Number(input.max) ? n : null;
  }
</script>

<div class="booklet" data-booklet>
  <div class="paper">
    <Select
      label={t('export-booklet-paper')}
      value={asked.paper}
      options={papers}
      {disabled}
      onchange={(paper) => onchange({ ...asked, paper })}
    />
  </div>

  <label class="option">
    <input
      type="checkbox"
      checked={asked.moved}
      {disabled}
      onchange={(e) => onchange({ ...asked, moved: e.currentTarget.checked })}
      data-booklet-moved
    />
    <span>
      {t('export-booklet-move')}
      <small>{t('export-booklet-move-when')}</small>
    </span>
  </label>
  {#if asked.moved}
    <div class="thickness" data-booklet-thickness>
      <Select
        ariaLabel={t('export-booklet-by')}
        size="sm"
        value={asked.by}
        options={thicknessBy}
        {disabled}
        onchange={(by) => onchange({ ...asked, by })}
      />
      {#if asked.by === 'weight'}
        <input
          type="number"
          min="20"
          max="400"
          step="5"
          value={asked.grams}
          {disabled}
          aria-label={t('export-booklet-weight')}
          oninput={(e) => {
            const grams = numberOf(e.currentTarget);
            if (grams) onchange({ ...asked, grams });
          }}
          onblur={(e) => (e.currentTarget.value = String(asked.grams))}
          data-booklet-grams
        />
        <span class="unit">{t('export-booklet-grams')}</span>
      {:else}
        <input
          type="number"
          min="0.01"
          max="1"
          step="0.01"
          value={asked.millimetres}
          {disabled}
          aria-label={t('export-booklet-thickness')}
          oninput={(e) => {
            const millimetres = numberOf(e.currentTarget);
            if (millimetres) onchange({ ...asked, millimetres });
          }}
          onblur={(e) => (e.currentTarget.value = String(asked.millimetres))}
          data-booklet-millimetres
        />
        <span class="unit">mm</span>
      {/if}
    </div>
  {/if}

  {#if forPrint.failed}
    <p class="failed">{t('export-booklet-failed')}</p>
  {:else if !lines.length}
    <p class="told"><Spinner /> {t('export-booklet-setting')}</p>
  {:else}
    <ul class="told" data-booklet-told>
      {#each lines as line (line)}<li>{line}</li>{/each}
    </ul>
  {/if}
</div>

<style>
  .booklet {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .paper {
    max-width: 16em;
  }
  .option {
    display: flex;
    gap: 9px;
    cursor: pointer;
  }
  .option input {
    margin: 3px 0 0;
    accent-color: var(--accent);
  }
  .option small {
    display: block;
    margin-top: 2px;
    font-size: var(--text-sm);
    color: var(--ink-3);
    line-height: 1.45;
  }
  .thickness {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: 22px;
  }
  .thickness input {
    width: 5.5em;
    height: var(--control-h);
    padding: 0 8px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
  }
  .unit {
    color: var(--ink-3);
    font-size: var(--text-sm);
  }
  .told {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 2px 0 0;
    padding: 0;
    list-style: none;
    color: var(--ink-2);
    font-size: var(--text-sm);
    line-height: 1.4;
  }
  p.told {
    flex-direction: row;
    align-items: center;
    gap: 8px;
    color: var(--ink-3);
  }
  .failed {
    margin: 0;
    color: var(--danger);
    font-size: var(--text-sm);
  }
</style>
