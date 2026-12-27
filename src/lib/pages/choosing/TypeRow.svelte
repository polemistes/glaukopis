<script lang="ts">
  /**
   * *Document type*, the first of what is said of all that is typeset, in the
   * panel beside the pages: the type it has, which opens the types in the
   * place of the pages (`Choosing.svelte`).
   */
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import { templateName, typeIdAt } from '$lib/document/documents.svelte';
  import { t } from '$lib/i18n';
  import type { Project } from '$lib/project/model/project.svelte';
  import Field from '../panel/Field.svelte';

  interface Props {
    project: Project;
    at: string;
    /** Shows the types. */
    onchoose: () => void;
  }

  let { project, at, onchoose }: Props = $props();

  const called = $derived(templateName(project, typeIdAt(project, at)));
</script>

<Field name={t('documents-type')} row="type">
  <button
    type="button"
    aria-label="{t('documents-type')}: {called}"
    data-type-choose
    onclick={onchoose}
  >
    <span>{called}</span>
    <ChevronRight size={12} aria-hidden="true" />
  </button>
</Field>

<style>
  button {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    min-width: 0;
    max-width: 100%;
    height: 24px;
    padding: 0 7px 0 9px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  button:hover {
    border-color: var(--ink-4);
  }
  span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  button :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
</style>
