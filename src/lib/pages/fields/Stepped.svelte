<script lang="ts">
  /**
   * Something that can be less and more: as it is, which can be written in,
   * and a small minus and plus. The arrows of the keyboard do what those do, so
   * Tab goes past them.
   */
  import Minus from '@lucide/svelte/icons/minus';
  import Plus from '@lucide/svelte/icons/plus';
  import { t } from '$lib/i18n';
  import Written from './Written.svelte';

  interface Props {
    label: string;
    told: string;
    written?: string;
    /** There is nothing, or nought. */
    nothing?: boolean;
    now?: number | null;
    least?: number;
    most?: number;
    canLess?: boolean;
    canMore?: boolean;
    onsay: (written: string) => boolean;
    onstep: (way: -1 | 1) => void;
  }

  let {
    label,
    told,
    written,
    nothing = false,
    now,
    least,
    most,
    canLess = true,
    canMore = true,
    onsay,
    onstep,
  }: Props = $props();

  const step = (way: -1 | 1) => (way < 0 ? canLess : canMore) && onstep(way);
</script>

<span class="stepped">
  <Written {label} {told} {written} {nothing} {now} {least} {most} {onsay} onstep={step} quiet />
  <span class="steps">
    <button
      type="button"
      tabindex="-1"
      aria-label={t('dials-less', { of: label })}
      disabled={!canLess}
      data-less
      onclick={() => step(-1)}
    >
      <Minus size={13} />
    </button>
    <button
      type="button"
      tabindex="-1"
      aria-label={t('dials-more', { of: label })}
      disabled={!canMore}
      data-more
      onclick={() => step(1)}
    >
      <Plus size={13} />
    </button>
  </span>
</span>

<style>
  .stepped {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    min-width: 0;
    max-width: 100%;
  }
  .steps {
    display: inline-flex;
    flex: none;
    height: 24px;
    padding: 0 2px;
    border: 1px solid var(--line-strong);
    border-radius: 6px;
    background: var(--paper-raised);
  }
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 23px;
    margin: 2px 0;
    padding: 0;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: var(--ink-2);
    cursor: pointer;
  }
  @media (hover: hover) {
    button:hover:not(:disabled) {
      background: var(--paper-hover);
      color: var(--ink);
    }
  }
  button:disabled {
    opacity: 0.35;
    cursor: default;
  }
</style>
