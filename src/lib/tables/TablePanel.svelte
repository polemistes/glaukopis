<script lang="ts">
  /**
   * What can be said of a table as a whole: whether it is numbered, how
   * wide it is, where it stands.
   */
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import { untrack } from 'svelte';
  import type { Flow, Stand } from '$lib/editor/schema';
  import Placing from '$lib/figures/Placing.svelte';
  import { t } from '$lib/i18n';
  import type { TableTools } from './views.svelte';
  import { keyOf } from '$lib/shell/keys.svelte';

  interface Props {
    tools: TableTools;
    /** While the width is being set: shown, and not yet kept. */
    ontry: (width: number) => void;
    onchange: (change: {
      width?: number;
      numbered?: boolean | null;
      align?: Stand;
      flow?: Flow;
    }) => void;
    /** It is put beside what is before it, or stands by itself again. */
    onbeside: () => void;
    onalone: () => void;
    onremove: () => void;
    onclose: () => void;
  }

  let { tools, ontry, onchange, onbeside, onalone, onremove, onclose }: Props = $props();

  const now = $derived(tools.now);
  const usual = $derived(tools.usual());

  /** Nought for as wide as it needs to be. */
  let wide = $state(untrack(() => tools.now?.width ?? 0));
  /** The choice of the number, as the select has it: as the document says, or said of it (record 0140). */
  const numberChoice = (n: boolean | null | undefined) =>
    n === true ? 'yes' : n === false ? 'no' : 'usual';
  let counted = $state(untrack(() => numberChoice(tools.now?.numbered)));
  const counts = $derived(now ? tools.counts() : false);
  /** What the bar stands at while the table is as wide as it needs to be. */
  let share = $state(untrack(() => tools.now?.width || 100));

  // What another changes meanwhile is shown here as well.
  $effect(() => {
    wide = now?.width ?? 0;
    if (now?.width) share = now.width;
  });
  $effect(() => {
    counted = numberChoice(now?.numbered);
  });

  const WIDTHS = $derived([
    { value: 0, label: t('tables-width-needed') },
    { value: 50, label: t('tables-width-half') },
    { value: 75, label: t('tables-width-three-quarters') },
    { value: 100, label: t('tables-width-whole') },
  ]);

  function set(width: number) {
    wide = width;
    if (width) share = width;
    onchange({ width });
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' || (event.key === 'Enter' && !event.shiftKey)) {
      event.preventDefault();
      event.stopPropagation();
      onclose();
    } else if ((event.ctrlKey || event.metaKey) && ['z', 'y'].includes(keyOf(event))) {
      event.stopPropagation();
    }
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="table-settings" {onkeydown}>
  <div class="head">
    <div class="note-number">{t('tables-table')}</div>
    <span class="size">
      {t('tables-size', { rows: now?.rows ?? 0, columns: now?.columns ?? 0 })}
    </span>
  </div>

  <div class="row">
    <label for="table-width">{t('tables-width')}</label>
    <input
      id="table-width"
      type="range"
      min="10"
      max="100"
      step="5"
      bind:value={share}
      oninput={() => {
        wide = share;
        ontry(share);
      }}
      onchange={() => set(share)}
    />
    <span class="amount">{wide ? `${wide}%` : '—'}</span>
  </div>
  <div class="row widths">
    <span></span>
    <div class="choices">
      {#each WIDTHS as w (w.value)}
        <button type="button" class:on={wide === w.value} onclick={() => set(w.value)}>
          {w.label}
        </button>
      {/each}
    </div>
  </div>
  <div class="hint indent">
    {#if wide}
      {t('tables-width-of-text')}
    {:else}
      {t('tables-width-as-needed')}
    {/if}
  </div>

  <div class="row">
    <label for="table-number">{t('tables-number')}</label>
    <select
      id="table-number"
      bind:value={counted}
      onchange={() => onchange({ numbered: counted === 'usual' ? null : counted === 'yes' })}
    >
      <option value="usual">{t('tables-number-usual', { numbered: counts ? 'yes' : 'no' })}</option>
      <option value="yes">{t('tables-numbered-as')}</option>
      <option value="no">{t('tables-number-not')}</option>
    </select>
  </div>

  <Placing
    kind="table"
    align={now?.stands ?? ''}
    flow={now?.flow ?? ''}
    {usual}
    beside={now?.beside ?? 'no'}
    {onchange}
    {onbeside}
    {onalone}
  />

  <div class="actions">
    <button type="button" onclick={onclose}>{t('common-done')}</button>
    <span class="spring"></span>
    <button type="button" class="danger" onclick={onremove}>
      <Trash2 size={14} />
      {t('tables-remove')}
    </button>
  </div>
</div>

<style>
  .table-settings {
    font-family: var(--font-ui);
    font-size: var(--text-sm);
    color: var(--ink-2);
  }
  .head {
    display: flex;
    align-items: baseline;
    gap: 10px;
    margin-bottom: 8px;
  }
  .head .note-number {
    margin-bottom: 0;
  }
  .size {
    flex: 1;
    min-width: 0;
    color: var(--ink-4);
    font-size: var(--text-xs);
    text-align: right;
  }
  .row {
    display: grid;
    grid-template-columns: 56px minmax(0, 1fr) auto;
    align-items: center;
    gap: 8px;
    margin-top: 6px;
  }
  .row > label:first-child {
    color: var(--ink-3);
  }
  .amount {
    width: 40px;
    color: var(--ink-3);
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  input[type='range'] {
    width: 100%;
    accent-color: var(--accent);
  }
  select {
    grid-column: 2 / 4;
    height: 28px;
    padding: 0 8px;
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
  }
  select:focus {
    outline: none;
    border-color: var(--accent);
    box-shadow: 0 0 0 2px var(--accent-soft);
  }
  .widths {
    margin-top: 2px;
  }
  .choices {
    grid-column: 2 / 4;
    display: flex;
    gap: 2px;
  }
  .choices button {
    height: 22px;
    padding: 0 7px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-3);
    font: inherit;
    font-size: var(--text-xs);
    cursor: pointer;
  }
  .choices button:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .choices button.on {
    background: var(--accent-soft);
    color: var(--accent-strong);
  }
  .hint {
    margin-top: 2px;
    color: var(--ink-4);
    font-size: var(--text-xs);
  }
  .indent {
    margin-left: 64px;
  }
  .actions {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 12px;
    padding-top: 8px;
    border-top: 1px solid var(--line);
  }
  .actions button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 26px;
    padding: 0 8px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    font: inherit;
    cursor: pointer;
  }
  .actions button:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .actions button.danger:hover {
    background: var(--danger-soft);
    color: var(--danger);
  }
  .spring {
    flex: 1;
  }
</style>
