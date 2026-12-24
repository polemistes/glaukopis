<script lang="ts">
  /**
   * What stands over the pages while an option of a choice is changed (`changing.svelte.ts`): the names of
   * the choice and of the option, and *Done*.
   */
  import { choiceName, optionName } from '$lib/document/choices';
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import type { Changing } from './changing.svelte';

  interface Props {
    changing: Changing;
    onkeys: () => void;
  }

  let { changing, onkeys }: Props = $props();
</script>

{#if changing.now}
  {@const { choice, option } = changing.now}
  <div class="changed" role="status" data-option-changed={option.id}>
    <span
      >{t('choice-changed', {
        choice: choiceName(choice),
        option: optionName(choice, option),
      })}</span
    >
    <Button
      size="sm"
      variant="primary"
      data-option-done
      onclick={() => {
        changing.done();
        onkeys();
      }}>{t('common-done')}</Button
    >
  </div>
{/if}

<style>
  .changed {
    position: absolute;
    top: 12px;
    left: 50%;
    z-index: 3;
    display: flex;
    align-items: center;
    gap: 10px;
    max-width: calc(100% - 24px);
    padding: 6px 8px 6px 14px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    box-shadow: var(--shadow-2);
    color: var(--ink);
    font-size: var(--text-sm);
    transform: translateX(-50%);
  }
  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
