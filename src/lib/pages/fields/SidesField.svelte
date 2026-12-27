<script lang="ts">
  /** Which of some lines there are, each turned on and off by itself (`sides.ts`). */
  import { tooltip } from '$lib/ui/tooltip';
  import type { Side } from './sides';

  interface Props {
    label: string;
    /** The words of those there are, with a space between. */
    value: string;
    onchange: (value: string) => void;
    of: readonly Side[];
    /** All are there where nothing is said. There is then always one. */
    emptyIsAll?: boolean;
    /** They are not the same of all that it is of: none is shown to be there. */
    mixed?: boolean;
  }

  let { label, value, onchange, of, emptyIsAll = false, mixed = false }: Props = $props();

  let now = $derived(mixed ? null : value);
  const on = $derived.by(() => {
    if (now === null) return [];
    const words = now.split(/\s+/).filter(Boolean);
    const all = of.map((side) => side.said);
    return emptyIsAll && !words.length ? all : all.filter((side) => words.includes(side));
  });

  function turn(said: string) {
    const next = of
      .map((side) => side.said)
      .filter((side) => (side === said ? !on.includes(side) : on.includes(side)));
    if (emptyIsAll && !next.length) return;
    const all = emptyIsAll && next.length === of.length;
    onchange((now = all ? '' : next.join(' ')));
  }
</script>

<div class="sides" role="group" aria-label={label}>
  {#each of as side (side.said)}
    {@const Icon = side.icon}
    {@const there = on.includes(side.said)}
    <button
      type="button"
      class:icon={Icon}
      aria-pressed={there}
      aria-label={side.name}
      aria-disabled={emptyIsAll && there && on.length === 1}
      data-side={side.said}
      use:tooltip={Icon ? side.name : null}
      onclick={() => turn(side.said)}
    >
      {#if Icon}<Icon size={15} />{:else}{side.name}{/if}
    </button>
  {/each}
</div>

<style>
  .sides {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 2px;
    max-width: 100%;
    padding: 2px;
    border: 1px solid var(--line);
    border-radius: var(--radius-m);
    background: var(--paper-sunken);
  }
  button {
    display: inline-flex;
    align-items: center;
    height: 20px;
    padding: 0 7px;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: var(--ink-3);
    font: inherit;
    font-size: var(--text-sm);
    cursor: pointer;
  }
  .icon {
    padding: 0 6px;
  }
  @media (hover: hover) {
    button:hover {
      color: var(--ink);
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
</style>
