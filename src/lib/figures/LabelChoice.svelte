<script lang="ts">
  /**
   * The label of an image, a table or a formula, chosen in its panel: as for
   * all of the kind, none, *Figure*, *Table*, one of the writer's own that the
   * document has, or a new one written here (`labels.ts`).
   */
  import { untrack } from 'svelte';
  import type { Labelled } from '$lib/project/model/schema';
  import { t } from '$lib/i18n';
  import { labelChoices, labelChosen, labelWritten, NEW_LABEL } from './labels';

  interface Props {
    kind: Labelled;
    /** As it is kept: null as for all of the kind, empty for none. */
    label: string | null;
    /** The label of all of the kind that say none; empty for none. */
    usually: string;
    /** The labels of the writer's own that the document has. */
    own: readonly string[];
    /** A new label is written at once. */
    write?: boolean;
    onchange: (label: string | null) => void;
  }

  let { kind, label, usually, own, write = false, onchange }: Props = $props();

  /** The label as it is now: as it was given, and as it is chosen here since, which the panel is not told again. */
  let now = $state(untrack(() => label));
  $effect(() => {
    now = label;
  });
  const choices = $derived(labelChoices(kind, now, usually, own));
  let chosen = $state(untrack(() => choices.chosen));
  /** A new label is being written. */
  let writing = $state(untrack(() => write));
  let written = $state('');
  let field = $state<HTMLInputElement>();
  $effect(() => {
    if (untrack(() => write)) requestAnimationFrame(() => field?.focus());
  });

  // What another changes meanwhile is shown here as well.
  $effect(() => {
    const now = choices.chosen;
    if (!untrack(() => writing)) chosen = now;
  });

  function choose() {
    if (chosen === NEW_LABEL) {
      writing = true;
      written = '';
      requestAnimationFrame(() => field?.focus());
      return;
    }
    now = labelChosen(chosen);
    onchange(now);
  }

  /** Keeps what was written as a label; nothing written is as it was. */
  function keep() {
    if (!writing) return;
    writing = false;
    const name = labelWritten(written);
    if (name === null) chosen = choices.chosen;
    else {
      now = name;
      chosen = name;
      onchange(name);
    }
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      keep();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      writing = false;
      chosen = choices.chosen;
    }
  }
</script>

<div class="row">
  <label for="{kind}-label">{kind === 'equation' ? t('figures-number') : t('figures-label')}</label>
  {#if writing}
    <input
      id="{kind}-label"
      type="text"
      data-label-written
      bind:this={field}
      bind:value={written}
      placeholder={t('figures-label-new-placeholder')}
      {onkeydown}
      onblur={keep}
    />
  {:else}
    <select id="{kind}-label" data-label-choice bind:value={chosen} onchange={choose}>
      {#each choices.options as option (option.value)}
        <option value={option.value}>{option.label}</option>
      {/each}
    </select>
  {/if}
</div>

<style>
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
  input[type='text'],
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
  input[type='text']:focus,
  select:focus {
    outline: none;
    border-color: var(--accent);
    box-shadow: 0 0 0 2px var(--accent-soft);
  }
</style>
