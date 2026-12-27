<script lang="ts">
  /** Whether a line is whole, dashed or dotted, or has strokes and gaps that are written (`dashes.ts`). */
  import { t } from '$lib/i18n';
  import Opened from '$lib/ui/Opened.svelte';
  import { dashId, dashOf, type DashId } from './dashes';
  import { numbersRead, numberTold } from './numbers';
  import Written from './Written.svelte';

  interface Props {
    label: string;
    /** How long the strokes are and the room between them, in points; nothing for a whole line. */
    value: readonly number[];
    onchange: (value: number[]) => void;
    /** How thick the line is, in points, by which the dots and dashes go. */
    width?: number;
    /** It is not the same of all that it is of: nothing is shown. */
    mixed?: boolean;
  }

  let { label, value, onchange, width = 0.5, mixed = false }: Props = $props();

  let now = $derived(mixed ? null : value);
  const id = $derived(now && dashId(now, width || 0.5));

  const NAMES: Record<DashId, () => string> = {
    whole: () => t('dials-dash-whole'),
    dashed: () => t('dials-dash-dashed'),
    dotted: () => t('dials-dash-dotted'),
  };

  function say(next: number[]) {
    now = next;
    onchange(next);
  }
  function onsay(written: string): boolean {
    const read = numbersRead(written);
    if (!read || (read.length && !read.some((n) => n > 0))) return false;
    say(read);
    return true;
  }
</script>

<!-- A line as it is, but so much larger that its dots are told from each other. -->
{#snippet line(dash: readonly number[])}
  {@const by = 2 / (width || 0.5)}
  <svg width="64" height="10" aria-hidden="true">
    <line x1="0" y1="5" x2="64" y2="5" stroke-dasharray={dash.map((n) => n * by).join(' ')} />
  </svg>
{/snippet}
{#snippet face()}
  {#if now}{@render line(now)}{/if}
  {#if now && !id}<span class="own">{t('dials-dash-own')}</span>{/if}
{/snippet}

<Opened {label} {face} width={244}>
  <div class="dashes">
    {#each ['whole', 'dashed', 'dotted'] as const as of (of)}
      <button
        type="button"
        aria-pressed={id === of}
        data-dash={of}
        onclick={() => say(dashOf(of, width || 0.5))}
      >
        {@render line(dashOf(of, width || 0.5))}
        {NAMES[of]()}
      </button>
    {/each}
    <div class="row">
      <span>{t('dials-dash-lengths')}</span>
      <Written
        label={t('dials-dash-lengths')}
        told={(now ?? []).map((n) => numberTold(n)).join('  ')}
        placeholder="–"
        align="start"
        {onsay}
      />
    </div>
  </div>
</Opened>

<style>
  .dashes {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 6px;
    font-size: var(--text-sm);
  }
  svg {
    flex: none;
  }
  line {
    stroke: currentColor;
    stroke-width: 2;
  }
  button {
    display: flex;
    align-items: center;
    gap: 12px;
    height: 28px;
    padding: 0 8px;
    border: none;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  @media (hover: hover) {
    button:hover {
      background: var(--paper-hover);
    }
  }
  button[aria-pressed='true'] {
    background: var(--accent-soft);
    color: var(--accent-strong);
  }
  button:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -1px;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 4px;
    padding: 8px 8px 4px;
    border-top: 1px solid var(--line);
  }
  .row > span {
    flex: 1;
    color: var(--ink-2);
  }
</style>
