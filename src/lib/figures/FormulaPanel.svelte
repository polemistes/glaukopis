<script lang="ts">
  /**
   * Where a formula is written: in the notation of TeX, with what it looks
   * like shown beneath while it is written.
   */
  import { untrack } from 'svelte';
  import TextWrap from '@lucide/svelte/icons/text-wrap';
  import type { Stand } from '$lib/project/model/schema';
  import { t } from '$lib/i18n';
  import { labelChoices, labelChosen } from './labels';
  import { mathematics } from './math.svelte';
  import Placing from './Placing.svelte';
  import { markBreak } from './breaking';
  import type { Usual } from './placing';
  import { keyOf } from '$lib/shell/keys.svelte';

  interface Props {
    tex: string;
    /** On a line of its own, and not in the line. */
    display: boolean;
    /** Of an equation, its label: `equation` for a number, empty for none, null as for all formulas. */
    label?: string | null;
    /** The label of all formulas that say none; empty for none. */
    usually?: string;
    /** Of an equation: where it stands, where that is said of it; what the format says; the row. */
    align?: Stand;
    usual?: Usual;
    beside?: 'in' | 'can' | 'no';
    onplace?: (change: { align?: Stand }) => void;
    onbeside?: () => void;
    onalone?: () => void;
    /** With what was written, when it is to be kept. */
    ondone: (tex: string, label: string | null) => void;
    oncancel: () => void;
  }

  let {
    tex,
    display,
    label = null,
    usually = '',
    align = '',
    usual = { align: 'center', wrap: false },
    beside = 'no',
    onplace,
    onbeside,
    onalone,
    ondone,
    oncancel,
  }: Props = $props();

  let draft = $state(untrack(() => tex));
  /** Its label as it is chosen here; as it was until another is chosen. */
  let labelled = $state(untrack(() => label));
  const choices = $derived(labelChoices('equation', labelled, usually, []));
  /** What is shown follows what is written, a moment behind. */
  let settled = $state(untrack(() => tex));
  let field = $state<HTMLTextAreaElement>();
  /** The mark of where it may break was not put in, as it cannot break there; until it is written in again. */
  let refused = $state(false);

  $effect(() => {
    const value = draft;
    refused = false;
    const timer = setTimeout(() => (settled = value), 220);
    return () => clearTimeout(timer);
  });

  const shown = $derived(mathematics.of(settled, display));

  /** What can be put in by pressing, for those who do not know it by heart. */
  const SIGNS = $derived<{ label: string; hint: string; put: string; into?: number }[]>([
    { label: 'x²', hint: t('figures-sign-raised'), put: '^{}', into: 2 },
    { label: 'xᵢ', hint: t('figures-sign-lowered'), put: '_{}', into: 2 },
    { label: '½', hint: t('figures-sign-fraction'), put: '\\frac{}{}', into: 6 },
    { label: '√', hint: t('figures-sign-root'), put: '\\sqrt{}', into: 6 },
    { label: '∑', hint: t('figures-sign-sum'), put: '\\sum_{}^{}', into: 6 },
    { label: '∫', hint: t('figures-sign-integral'), put: '\\int_{}^{}', into: 6 },
    { label: '( )', hint: t('figures-sign-brackets'), put: '\\left(  \\right)', into: 7 },
    { label: 'α', hint: t('figures-sign-alpha'), put: '\\alpha ' },
    { label: 'β', hint: t('figures-sign-beta'), put: '\\beta ' },
    { label: 'γ', hint: t('figures-sign-gamma'), put: '\\gamma ' },
    { label: 'λ', hint: t('figures-sign-lambda'), put: '\\lambda ' },
    { label: 'π', hint: t('figures-sign-pi'), put: '\\pi ' },
    { label: 'σ', hint: t('figures-sign-sigma'), put: '\\sigma ' },
    { label: '≤', hint: t('figures-sign-less-or-equal'), put: '\\leq ' },
    { label: '≥', hint: t('figures-sign-greater-or-equal'), put: '\\geq ' },
    { label: '≠', hint: t('figures-sign-not-equal'), put: '\\neq ' },
    { label: '≈', hint: t('figures-sign-nearly-equal'), put: '\\approx ' },
    { label: '×', hint: t('figures-sign-times'), put: '\\times ' },
    { label: '±', hint: t('figures-sign-plus-or-minus'), put: '\\pm ' },
    { label: '→', hint: t('figures-sign-arrow'), put: '\\to ' },
    { label: '∞', hint: t('figures-sign-infinity'), put: '\\infty ' },
    { label: 'ab', hint: t('figures-sign-words'), put: '\\text{}', into: 6 },
  ]);

  function put(sign: (typeof SIGNS)[number]) {
    const el = field;
    if (!el) return;
    const from = el.selectionStart ?? draft.length;
    const to = el.selectionEnd ?? from;
    const selected = draft.slice(from, to);
    // What is selected goes into what is put in, where that has room for it.
    const into = sign.into;
    const text =
      into !== undefined ? sign.put.slice(0, into) + selected + sign.put.slice(into) : sign.put;
    draft = draft.slice(0, from) + text + draft.slice(to);
    const at = into !== undefined ? from + into + selected.length : from + text.length;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(at, at);
    });
  }

  /** Says where the cursor is that the formula may break there. */
  function mayBreak() {
    const el = field;
    if (!el) return;
    const marked = markBreak(draft, el.selectionStart ?? draft.length);
    if (!marked) {
      refused = true;
      el.focus();
      return;
    }
    draft = marked.tex;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(marked.at, marked.at);
    });
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      event.stopPropagation();
      ondone(draft.trim(), labelled);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      oncancel();
    } else if ((event.ctrlKey || event.metaKey) && ['z', 'y'].includes(keyOf(event))) {
      // What is taken back here is what was typed here.
      event.stopPropagation();
    }
  }

  export function focus() {
    field?.focus();
    field?.setSelectionRange(draft.length, draft.length);
  }

  /** What has been written, for when the panel is left without a key. */
  export function written(): { tex: string; label: string | null } {
    return { tex: draft.trim(), label: labelled };
  }
</script>

<div class="head">
  <div class="note-number">{display ? t('figures-equation') : t('figures-formula')}</div>
  {#if display}
    <select
      class="counted"
      data-label-choice
      aria-label={t('figures-number')}
      value={choices.chosen}
      onchange={(event) => (labelled = labelChosen(event.currentTarget.value))}
    >
      {#each choices.options as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </select>
  {/if}
</div>

<textarea
  bind:this={field}
  bind:value={draft}
  rows={display ? 3 : 2}
  spellcheck="false"
  autocomplete="off"
  aria-label={t('figures-formula-field')}
  placeholder={display ? 'a^2 + b^2 = c^2' : 'x_i'}
  {onkeydown}></textarea>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="signs" onmousedown={(e) => e.preventDefault()}>
  {#each SIGNS as sign (sign.label)}
    <button type="button" title={sign.hint} aria-label={sign.hint} onclick={() => put(sign)}>
      {sign.label}
    </button>
  {/each}
  <button
    type="button"
    class="break"
    title={t('figures-may-break')}
    aria-label={t('figures-may-break')}
    onclick={mayBreak}
  >
    <TextWrap size={14} />
  </button>
</div>
{#if refused}
  <div class="refused" role="status">{t('figures-may-break-not-here')}</div>
{/if}

<div class="shown" class:display aria-live="polite">
  {#if !settled.trim()}
    <span class="quiet">{t('figures-formula-empty')}</span>
  {:else if shown?.mathml}
    <!-- Made by `sanitise`: mathematics and nothing else. -->
    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
    {@html shown.mathml}
  {:else if shown?.problem}
    <span class="problem">{shown.problem}</span>
  {:else if shown}
    <span class="quiet">{settled}</span>
  {:else}
    <span class="quiet">…</span>
  {/if}
</div>

{#if display && onplace}
  <Placing
    kind="equation"
    {align}
    {usual}
    {beside}
    onchange={(change) => onplace?.(change)}
    onbeside={() => onbeside?.()}
    onalone={() => onalone?.()}
  />
{/if}

<div class="hint">
  {display ? t('figures-equation-hint') : t('figures-formula-hint')}
</div>

<style>
  .head {
    display: flex;
    align-items: baseline;
    gap: 10px;
    margin-bottom: 4px;
  }
  .head .note-number {
    flex: 1;
    margin-bottom: 0;
  }
  .counted {
    height: 22px;
    padding: 0 4px;
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--paper);
    color: var(--ink-2);
    font-family: var(--font-ui);
    font-size: var(--text-xs);
  }
  textarea {
    display: block;
    width: 100%;
    box-sizing: border-box;
    padding: 7px 9px;
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--paper);
    color: var(--ink);
    font-family: var(--font-mono, ui-monospace, monospace);
    font-size: 13px;
    line-height: 1.5;
    resize: vertical;
  }
  textarea:focus {
    outline: none;
    border-color: var(--accent);
    box-shadow: 0 0 0 2px var(--accent-soft);
  }
  .signs {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
    margin-top: 6px;
  }
  .signs button {
    min-width: 26px;
    height: 24px;
    padding: 0 5px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    font-family: var(--font-text);
    font-size: 14px;
    cursor: pointer;
  }
  .signs button:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .signs .break {
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .refused {
    margin-top: 4px;
    color: var(--danger);
    font-family: var(--font-ui);
    font-size: var(--text-xs);
  }
  .shown {
    min-height: 2.2em;
    margin-top: 8px;
    padding: 8px 10px;
    border-radius: var(--radius-s);
    background: var(--paper-sunken, var(--paper-hover));
    color: var(--ink);
    font-size: 17px;
    overflow-x: auto;
  }
  .shown.display {
    text-align: center;
  }
  .quiet {
    color: var(--ink-4);
    font-family: var(--font-ui);
    font-size: var(--text-sm);
  }
  .problem {
    color: var(--danger);
    font-family: var(--font-ui);
    font-size: var(--text-sm);
  }
  .hint {
    margin-top: 6px;
    color: var(--ink-4);
    font-family: var(--font-ui);
    font-size: var(--text-xs);
  }
</style>
