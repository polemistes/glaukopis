<script lang="ts">
  /**
   * The page ends here, in the bar of a line that is taken (sketch 28):
   * pressed, the page ends after the line, and the button is shown as on;
   * pressed again, or its arrow, lets that go. One step of undo each.
   * Nothing of it where the line has no letters of the writer's.
   */
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import SeparatorHorizontal from '@lucide/svelte/icons/separator-horizontal';
  import { t } from '$lib/i18n';
  import { tooltip } from '$lib/ui/tooltip';
  import { targetOf } from '../adjusting';
  import type { Adjusting } from '../adjusting.svelte';
  import { endPage, letPageEndGo, pageEndsAt } from './ending';

  interface Props {
    adjusting: Adjusting;
    onkeys: () => void;
  }

  let { adjusting, onkeys }: Props = $props();

  const now = $derived(adjusting.now);
  const target = $derived(now && targetOf(now));
  const project = $derived(adjusting.about.project);
  const said = $derived(target?.on === 'line' ? pageEndsAt(project, target, now?.map) : []);
  const on = $derived(said.length > 0);

  function press() {
    const [of, all] = [target, said];
    if (!of) return;
    adjusting.change(() => (all.length ? letPageEndGo(project, all) : endPage(project, of)));
    onkeys();
  }
</script>

{#if target?.on === 'line'}
  <div class="ends">
    <button type="button" class="tool" class:on aria-pressed={on} data-page-ends onclick={press}>
      <SeparatorHorizontal size={13} />{t('pages-page-ends')}
    </button>
    <button
      type="button"
      class="tool"
      class:unseen={!on}
      disabled={!on}
      aria-label={t('pages-let-go')}
      data-page-ends-let-go
      use:tooltip={{ text: t('pages-let-go'), side: 'bottom' }}
      onclick={() => {
        const all = said;
        adjusting.change(() => letPageEndGo(project, all));
        onkeys();
      }}
    >
      <RotateCcw size={13} />
    </button>
  </div>
{/if}

<style>
  .ends {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-top: 4px;
  }
  .unseen {
    visibility: hidden;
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
  .tool:hover:not(:disabled) {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .tool.on {
    background: var(--accent-soft);
    color: var(--accent-strong);
  }
</style>
