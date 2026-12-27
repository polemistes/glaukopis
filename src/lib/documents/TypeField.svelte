<script lang="ts">
  /**
   * The type that a document is to have which is not made yet, which opens the
   * types as pages of it (`type-to-be.svelte.ts`).
   */
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import { documents } from '$lib/document/documents.svelte';
  import { t } from '$lib/i18n';
  import { ChoosingTypes } from '$lib/pages';
  import Dialog from '$lib/ui/Dialog.svelte';
  import type { TypeToBe } from './type-to-be.svelte';

  interface Props {
    type: TypeToBe;
    /** Shows the types, on pages of what the document is to hold. */
    onchoose: () => void;
    disabled?: boolean;
  }

  let { type, onchoose, disabled = false }: Props = $props();

  $effect(() => {
    void documents.load();
  });
  // They are no longer shown, chosen among or not.
  $effect(() => {
    if (type.choosing && !type.choosing.shown) type.chosen();
  });
</script>

<!-- A document is made without it where the types could not be read. -->
{#if documents.templates.length || !documents.listed}
  <div class="type" data-type={type.id}>
    <span class="label" id="type-to-be">{t('documents-type')}</span>
    <button
      type="button"
      class="chosen"
      aria-labelledby="type-to-be type-chosen"
      aria-haspopup="dialog"
      data-type-choose
      disabled={disabled || !documents.templates.length}
      onclick={onchoose}
    >
      <!-- Its name is known once the types are read. -->
      <span id="type-chosen" class="truncate">{documents.templates.length ? type.name : ''}</span>
      <ChevronRight size={14} aria-hidden="true" />
    </button>
  </div>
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
  .types {
    position: relative;
    height: 100%;
  }
</style>
