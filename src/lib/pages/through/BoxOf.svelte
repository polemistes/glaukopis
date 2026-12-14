<script lang="ts">
  /**
   * In the bar of a box that is taken, where the text it has runs through
   * several: which of them it is, *Box 2 of 3*. Pressed, the boxes are
   * pressed in the order the text is to run (`through.svelte.ts`).
   */
  import ListOrdered from '@lucide/svelte/icons/list-ordered';
  import { t } from '$lib/i18n';
  import type { BoxesOfText } from './all-boxes';

  interface Props {
    through: BoxesOfText;
  }

  let { through }: Props = $props();
</script>

{#if through.of}
  <button
    type="button"
    class="tool"
    data-box-of={through.of.number}
    onclick={() => through.order()}
  >
    <ListOrdered size={13} />
    {t('pages-box-of', { number: through.of.number, count: through.of.count })}
  </button>
{/if}

<style>
  .tool {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 24px;
    margin: 0 -6px;
    padding: 0 6px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    font: inherit;
    white-space: nowrap;
    cursor: pointer;
  }
  .tool:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
</style>
