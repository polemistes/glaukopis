<script lang="ts">
  /**
   * What the search of the panel found (`doing/finding.ts`), in the place of what is shown of what
   * is taken: actions and settings, each with what it is of. Pressed, or chosen by the keys of the
   * field, one is gone to or done. What is of nothing at hand is grey.
   */
  import { t } from '$lib/i18n';
  import type { Hit } from '../doing/finding';

  interface Props {
    hits: readonly Hit[];
    /** Which of them the keys are at. */
    active: number;
    /** What it is told to those who cannot see by, for the field over it. */
    id: string;
    onchoose: (hit: Hit) => void;
  }

  let { hits, active, id, onchoose }: Props = $props();
</script>

<div class="hits" {id} role="listbox" aria-label={t('doing-panel')} data-found-list>
  {#each hits as hit, i (`${hit.what.is} ${hit.what.id}`)}
    <button
      type="button"
      role="option"
      id="{id}-{i}"
      class:active={i === active}
      aria-selected={i === active}
      tabindex="-1"
      disabled={!hit.can}
      data-found="{hit.what.is} {hit.what.id}"
      onclick={() => onchoose(hit)}
    >
      <span class="name">{hit.name}</span>
      <span class="of">{hit.of}</span>
    </button>
  {:else}
    <p>{t('adjust-find-none')}</p>
  {/each}
</div>

<style>
  /* No row is wider than the panel, however many things a setting is of. */
  .hits {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1px;
    margin: 0 -8px;
  }
  button {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    min-height: 32px;
    padding: 6px 8px;
    border: 0;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  button:hover:not(:disabled),
  button.active {
    background: var(--paper-hover);
  }
  button:disabled {
    color: var(--ink-4);
    cursor: default;
  }
  .name {
    flex: none;
    max-width: 65%;
  }
  .of {
    min-width: 0;
    overflow: hidden;
    color: var(--ink-3);
    text-align: end;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  button:disabled .of {
    color: inherit;
  }
  p {
    margin: 18px 0;
    color: var(--ink-3);
    text-align: center;
  }
</style>
