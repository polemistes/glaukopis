<script lang="ts">
  /** The kinds of paragraph that a numbering counts: those that are ticked, by their names, and the list that they are ticked in. */
  import type { Numbering } from '$lib/api/numberings';
  import { t } from '$lib/i18n';
  import { kindsAt } from '$lib/project/model/document-kinds';
  import type { Project } from '$lib/project/model/project.svelte';
  import Opened from '$lib/ui/Opened.svelte';
  import { allTicked, isTicked, kindTicked, kindTicks, type Change } from './settings';

  interface Props {
    project: Project;
    /** The element that the numbering belongs to: the kinds are those of its document. */
    element: string;
    of: Numbering;
    change: (change: Change) => void;
  }

  let { project, element, of, change }: Props = $props();

  const own = $derived(kindsAt(project, element));
  const ticks = $derived(
    kindTicks(project, of, own).map((one) => ({ ...one, on: isTicked(of, one.id, own) })),
  );
  const told = $derived(
    ticks
      .filter(({ on }) => on)
      .map(({ label }) => label)
      .join(', '),
  );
</script>

{#snippet face()}{told || t('numberings-kinds-none')}{/snippet}

<Opened label={t('numberings-kinds')} {face} size="md" width={420}>
  <div class="all">
    <button type="button" data-numbering-kinds-all onclick={() => change(allTicked(of, true, own))}
      >{t('numberings-kinds-all')}</button
    >
    <button
      type="button"
      data-numbering-kinds-none
      onclick={() => change(allTicked(of, false, own))}>{t('numberings-kinds-none')}</button
    >
  </div>
  <div class="ticks" data-numbering-kinds>
    {#each ticks as { id, label, on } (id)}
      <label data-kind={id}>
        <input
          type="checkbox"
          checked={on}
          onchange={(event) => change(kindTicked(of, id, event.currentTarget.checked, own))}
        />
        {label}
      </label>
    {/each}
  </div>
</Opened>

<style>
  .all {
    display: flex;
    gap: 12px;
    padding: 10px 14px 0;
  }
  button {
    padding: 0;
    border: none;
    background: transparent;
    color: var(--accent-strong);
    font-size: var(--text-sm);
    cursor: pointer;
  }
  button:hover {
    text-decoration: underline;
  }
  /* Read down, in two columns: the order says which the document uses. */
  .ticks {
    max-height: 60vh;
    padding: 10px 14px;
    overflow-y: auto;
    columns: 2;
    column-gap: 18px;
  }
  label {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 26px;
    break-inside: avoid;
    line-height: 1.25;
    cursor: pointer;
  }
  input {
    flex: none;
    width: 15px;
    height: 15px;
    margin: 0;
    accent-color: var(--accent);
  }
</style>
