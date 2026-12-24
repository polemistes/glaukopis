<script lang="ts">
  /**
   * Of a box that is taken, where the text it has runs through several, which of
   * them it is, *Box 2 of 3*, in the panel beside the pages. Pressed, the boxes are
   * pressed in the order the text is to run (`through.svelte.ts`).
   */
  import ListOrdered from '@lucide/svelte/icons/list-ordered';
  import { t } from '$lib/i18n';
  import Field from '../panel/Field.svelte';
  import type { BoxesOfText } from './all-boxes';

  interface Props {
    through: BoxesOfText;
  }

  let { through }: Props = $props();
</script>

{#if through.of}
  {@const told = t('pages-box-of', { number: through.of.number, count: through.of.count })}
  <Field name={told}>
    <button
      type="button"
      class="tool"
      aria-label="{told}: {t('pages-order')}"
      data-box-of={through.of.number}
      onclick={() => through.order()}
    >
      <ListOrdered size={13} />{t('pages-order')}
    </button>
  </Field>
{/if}

<style>
  .tool {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 26px;
    padding: 0 8px;
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    color: var(--ink-2);
    font: inherit;
    white-space: nowrap;
    cursor: pointer;
  }
  .tool:hover {
    border-color: var(--line-strong);
    color: var(--ink);
  }
</style>
