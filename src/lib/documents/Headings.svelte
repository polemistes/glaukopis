<script lang="ts">
  /**
   * What each depth of headings in a file becomes in the type that the
   * document made of it is to have, where the type has levels: a level, an
   * other part, or none.
   */
  import type { Imported } from '$lib/api/imported';
  import { t } from '$lib/i18n';
  import { depthsIn } from '$lib/project/model/import';
  import Select from '$lib/ui/Select.svelte';
  import { becomes, NO_LEVEL } from './levels';
  import type { TypeOfFile } from './type-of-file.svelte';

  interface Props {
    type: TypeOfFile;
    /** What was read, as it is made. */
    imported: Imported;
    disabled?: boolean;
  }

  let { type, imported, disabled = false }: Props = $props();

  const depths = $derived(depthsIn(imported));
  const rows = $derived(type.levels ? becomes(type.levels, depths, type.said) : []);
  const options = $derived([
    ...(type.levels?.levels ?? []).map(({ id, called }) => ({
      value: id,
      label: called,
      group: t('project-set-as-levels'),
    })),
    ...(type.levels?.others ?? []).map(({ id, called }) => ({
      value: id,
      label: called,
      group: t('project-set-as-others'),
    })),
    { value: NO_LEVEL, label: t('levels-like-none') },
  ]);
</script>

{#if rows.length}
  <div class="depths" data-depths>
    {#each rows as row, i (i)}
      <span id="depth-{i + 1}">{t('documents-heading-depth', { depth: i + 1 })}</span>
      <Select
        size="sm"
        value={row.as}
        {options}
        ariaLabel={t('documents-heading-depth', { depth: i + 1 })}
        {disabled}
        onchange={(as) => type.said.set(i + 1, as)}
      />
    {/each}
  </div>
{/if}

<style>
  .depths {
    display: grid;
    grid-template-columns: max-content minmax(0, 240px);
    align-items: center;
    gap: 6px 14px;
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
</style>
