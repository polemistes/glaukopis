<script lang="ts">
  /**
   * What the panel beside the pages has of a tie that is taken: the pages its two words stand on,
   * where they are to stand, on the same page or on pages that face each other, and, where they do
   * not stand so, that it is so and why.
   */
  import type { PageOf } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import Select from '$lib/ui/Select.svelte';
  import Field from '../panel/Field.svelte';
  import { pageName } from '../told';
  import type { Holds, Tie } from './ties';
  import type { Tying } from './tying.svelte';

  interface Props {
    tying: Tying;
    tie: Tie;
    /** All pages, for their names. */
    labels: readonly PageOf[];
  }

  let { tying, tie, labels }: Props = $props();

  const holds = $derived<{ value: Holds; label: string }[]>([
    { value: 'same', label: t('pages-tie-same') },
    { value: 'facing', label: t('pages-tie-facing') },
  ]);

  /** The pages of its words, each once, in their order. */
  const where = $derived.by(() => {
    const all = [...new Set(tying.standsOn.filter((n) => n > 0))].sort((a, b) => a - b);
    const names = all.map((n) => pageName(labels, n));
    if (names.length === 2) return t('pages-pages-two', { first: names[0], second: names[1] });
    return names.length ? t('pages-page', { number: names[0] }) : '';
  });
</script>

<div data-tie-rows={tie.id}>
  {#if where}<p class="where" data-tie-pages>{where}</p>{/if}
  <Field name={t('pages-tie-holds')} under>
    <span class="holds" data-tie-holds={tie.holds}>
      <Select
        ariaLabel={t('pages-tie-holds')}
        size="sm"
        value={tie.holds}
        options={holds}
        onchange={(chosen) => tying.hold(chosen as Holds)}
      />
    </span>
  </Field>
  {#if tying.unheld}
    <p class="unheld" data-tie-unheld={tying.unheld}>
      <span class="name">{t('pages-tie-unheld')}</span>
      {t(tying.unheld === 'box' ? 'pages-tie-unheld-box' : 'pages-tie-unheld-ties')}
    </p>
  {/if}
</div>

<style>
  .where {
    margin: 0 0 4px;
    color: var(--ink-3);
  }
  .holds {
    display: inline-flex;
    flex: 1;
  }
  .holds > :global(*) {
    flex: 1;
  }
  .unheld {
    margin: 6px 0 0;
    color: var(--warn);
    line-height: 1.4;
  }
  .unheld .name {
    margin-right: 4px;
    font-weight: 600;
  }
</style>
