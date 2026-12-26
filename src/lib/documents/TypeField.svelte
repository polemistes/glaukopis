<script lang="ts">
  /**
   * The type that a document made of a file is to have, which opens the types
   * as pages of what was read; and, where the type has levels, what each depth
   * of headings in the file becomes: a level, an other part, or none.
   */
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import type { Imported } from '$lib/api/imported';
  import { documents } from '$lib/document/documents.svelte';
  import { t } from '$lib/i18n';
  import { ChoosingTypes } from '$lib/pages';
  import { depthsIn, type StyleChoice } from '$lib/project/model/import';
  import Dialog from '$lib/ui/Dialog.svelte';
  import Select from '$lib/ui/Select.svelte';
  import { becomes, NO_LEVEL } from './levels';
  import type { TypeOfFile } from './type-of-file.svelte';

  interface Props {
    type: TypeOfFile;
    /** What was read, as it is made. */
    imported: Imported;
    title: string;
    styles: ReadonlyMap<number, StyleChoice>;
    disabled?: boolean;
  }

  let { type, imported, title, styles, disabled = false }: Props = $props();

  $effect(() => {
    void documents.load();
  });
  // They are no longer shown, chosen among or not.
  $effect(() => {
    if (type.choosing && !type.choosing.shown) type.chosen();
  });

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

<!-- A document is made without it where the types could not be read. -->
{#if documents.templates.length}
  <div class="type" data-type={type.id}>
    <span class="label" id="type-of-file">{t('documents-type')}</span>
    <button
      type="button"
      class="chosen"
      aria-labelledby="type-of-file type-chosen"
      aria-haspopup="dialog"
      data-type-choose
      {disabled}
      onclick={() => void type.choose(imported, title, styles)}
    >
      <span id="type-chosen" class="truncate">{type.name}</span>
      <ChevronRight size={14} aria-hidden="true" />
    </button>
  </div>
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
{/if}

{#if type.choosing}
  <Dialog
    open
    title={t('chooser-title')}
    width={1160}
    tall
    padded={false}
    onclose={() => type.choosing?.close()}
  >
    <div class="types"><ChoosingTypes choosing={type.choosing} apart /></div>
  </Dialog>
{/if}

<style>
  .type {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .label {
    color: var(--ink-2);
    font-size: var(--text-sm);
    font-weight: 500;
  }
  .chosen {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    height: var(--control-h);
    padding: 0 9px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    color: var(--ink);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .chosen:hover:not(:disabled) {
    border-color: var(--ink-4);
  }
  .chosen > :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
  .depths {
    display: grid;
    grid-template-columns: max-content minmax(0, 240px);
    align-items: center;
    gap: 6px 14px;
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .types {
    position: relative;
    height: 100%;
  }
</style>
