<script lang="ts">
  /**
   * What is waited for after *Tie*, over the pages: that a word in another text is to be pressed,
   * with a way out. It stands there whether or not the panel beside the pages is shown.
   */
  import X from '@lucide/svelte/icons/x';
  import { t } from '$lib/i18n';
  import type { Tying } from './tying.svelte';

  interface Props {
    tying: Tying;
    onkeys: () => void;
  }

  let { tying, onkeys }: Props = $props();
</script>

{#if tying.waiting}
  <div class="asked" role="status" data-tie-waiting>
    <span>{t('pages-tie-press')}</span>
    <button
      type="button"
      aria-label={t('pages-tie-give-up')}
      data-tie-give-up
      onclick={() => {
        tying.giveUp();
        onkeys();
      }}
    >
      <X size={13} />
    </button>
  </div>
{/if}

<style>
  .asked {
    position: absolute;
    bottom: 18px;
    left: 50%;
    z-index: 3;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px 6px 14px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    box-shadow: var(--shadow-2);
    color: var(--ink);
    font-size: var(--text-sm);
    white-space: nowrap;
    transform: translateX(-50%);
  }
  button {
    display: inline-flex;
    padding: 4px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    cursor: pointer;
  }
  button:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
</style>
