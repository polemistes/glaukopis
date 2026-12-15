<script lang="ts">
  /**
   * Where a page is folded, as the panels between its edges and its folds, from the inner edge: each
   * with its width, or the spine, whose width is what the book's spine comes to and is not written
   * here. A panel is added and taken away; the page is as wide as they are together, which is told
   * under them.
   */
  import Book from '@lucide/svelte/icons/book';
  import X from '@lucide/svelte/icons/x';
  import { t } from '$lib/i18n';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Add from './Add.svelte';
  import { lengthSaid, lengthShown } from './numbers';
  import { added, spineAt, widened, without, type Panel } from './panels';
  import Written from './Written.svelte';

  interface Props {
    label: string;
    value: readonly Panel[];
    /** How wide the page is now, in points. */
    width: number;
    /** How wide the spine comes to, where one of them is that and it is known. */
    spine: number | null;
    onchange: (value: Panel[]) => void;
  }

  let { label, value, width, spine, onchange }: Props = $props();

  let now = $derived(value);

  function say(next: Panel[]) {
    now = next;
    onchange([...next]);
  }
  function widthSaid(i: number, written: string): boolean {
    const points = lengthSaid(written, 'mm');
    if (points === null || points <= 0) return false;
    say(widened(now, i, points));
    return true;
  }
</script>

<div class="panels" role="group" aria-label={label}>
  {#each now as panel, i (i)}
    <div class="panel" data-panel={i + 1}>
      <span class="number">{i + 1}</span>
      {#if panel === 'spine'}
        <span class="spine" data-spine>
          {t('adjust-panel-spine')}
          <span class="told">{spine === null ? '–' : lengthShown(spine, 'mm')}</span>
        </span>
      {:else}
        <Written
          label={t('adjust-panel-width', { number: i + 1 })}
          told={lengthShown(panel, 'mm')}
          align="end"
          onsay={(written) => widthSaid(i, written)}
        />
      {/if}
      <IconButton
        label={t('adjust-panel-is-spine')}
        size="sm"
        active={panel === 'spine'}
        data-make-spine
        onclick={() => say(spineAt(now, i, spine))}
      >
        <Book size={14} />
      </IconButton>
      <IconButton
        label={t('adjust-panel-remove')}
        size="sm"
        data-remove-panel
        onclick={() => say(without(now, i))}
      >
        <X size={14} />
      </IconButton>
    </div>
  {/each}
  <div class="foot">
    <Add label={t('adjust-panel-add')} onclick={() => say(added(now, width))} />
    {#if now.length}
      <span class="width" data-panels-width
        >{t('adjust-panels-page-width', { length: lengthShown(width, 'mm') })}</span
      >
    {/if}
  </div>
</div>

<style>
  .panel {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 3px 0;
    border-bottom: 1px solid var(--line);
  }
  .number {
    width: 1.5em;
    color: var(--ink-3);
    font-variant-numeric: tabular-nums;
  }
  .panel :global(input) {
    flex: 1 1 auto;
  }
  .spine {
    display: inline-flex;
    flex: 1 1 auto;
    justify-content: space-between;
    gap: 6px;
    padding: 0 7px;
    color: var(--ink-2);
  }
  .told {
    font-variant-numeric: tabular-nums;
  }
  .foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }
  .width {
    color: var(--ink-3);
    font-size: var(--text-sm);
    font-variant-numeric: tabular-nums;
  }
</style>
