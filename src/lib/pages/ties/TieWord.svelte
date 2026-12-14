<script lang="ts">
  /**
   * Tie, in the bar of a word that is taken (sketch 26): pressed, the bar
   * says that a word in another text is to be pressed, with a way out; the
   * word pressed there is tied to this one (`Tying.pressAt`). Nothing of it
   * where the word is none that can be tied, or the bar is not in a view of
   * pages.
   */
  import Link from '@lucide/svelte/icons/link';
  import X from '@lucide/svelte/icons/x';
  import { t } from '$lib/i18n';
  import { tooltip } from '$lib/ui/tooltip';
  import type { Taking } from '../taking.svelte';
  import { wordOf } from './ties';
  import { tyingOf } from './tying.svelte';

  interface Props {
    taking: Taking;
    onkeys: () => void;
  }

  let { taking, onkeys }: Props = $props();

  const tying = tyingOf();
  const word = $derived(wordOf(taking.taken));
</script>

{#if tying && word}
  <div class="tie" data-tie-word-bar>
    <button
      type="button"
      class="tool"
      class:on={!!tying.waiting}
      aria-pressed={!!tying.waiting}
      data-tie-begin
      onclick={() => {
        if (tying.waiting) tying.giveUp();
        else tying.begin();
        onkeys();
      }}
    >
      <Link size={13} />{t('pages-tie')}
    </button>
    {#if tying.waiting}
      <span class="press" data-tie-waiting>{t('pages-tie-press')}</span>
      <button
        type="button"
        class="tool"
        aria-label={t('pages-tie-give-up')}
        data-tie-give-up
        use:tooltip={{ text: t('pages-tie-give-up'), side: 'bottom' }}
        onclick={() => {
          tying.giveUp();
          onkeys();
        }}
      >
        <X size={13} />
      </button>
    {/if}
  </div>
{/if}

<style>
  .tie {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 4px;
  }
  .press {
    color: var(--ink-2);
    white-space: nowrap;
  }
  .tool {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 24px;
    padding: 0 6px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    font: inherit;
    white-space: nowrap;
    cursor: pointer;
  }
  .tool:first-child {
    margin-left: -6px;
  }
  .tool:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .tool.on {
    background: var(--accent-soft);
    color: var(--accent-strong);
  }
</style>
