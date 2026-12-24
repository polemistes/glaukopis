<script lang="ts">
  /**
   * What can be done with what is taken, each with its icon and its name (`doing/actions.ts`): all
   * that such a thing has, of which what cannot be done now is grey.
   */
  import { openMenu } from '$lib/ui/menu.svelte';
  import type { ActionId } from '../doing/actions';
  import { actionOf } from '../doing/actions';
  import type { Doing } from '../doing/doing.svelte';

  interface Props {
    doing: Doing;
    /** Gives the pages the keys, when something was done. */
    onkeys: () => void;
  }

  let { doing, onkeys }: Props = $props();

  const all = $derived(doing.list());

  function press(event: MouseEvent, id: ActionId) {
    // Where it can be done in several ways, a menu asks in which.
    const asked = doing.asked(id);
    if (asked.length) return openMenu(event.currentTarget as HTMLElement, asked);
    doing.run(id);
    onkeys();
  }
</script>

{#if all.length}
  <div class="actions" data-actions>
    {#each all as { id, name, can, on } (id)}
      {@const Icon = actionOf(id).icon}
      <!-- A press leaves the keys with the pages. -->
      <button
        type="button"
        class:on
        disabled={!can}
        aria-pressed={on}
        aria-haspopup={doing.asked(id).length ? 'menu' : undefined}
        data-action={id}
        onmousedown={(event) => event.preventDefault()}
        onclick={(event) => press(event, id)}
      >
        <Icon size={16} />
        <span>{name}</span>
      </button>
    {/each}
  </div>
{/if}

<style>
  .actions {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
    margin: 2px 0 12px;
  }
  button {
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 4px;
    min-height: 50px;
    padding: 7px 3px 6px;
    border: 1px solid var(--line);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    color: var(--ink-2);
    font: inherit;
    font-size: var(--text-xs);
    line-height: 1.2;
    text-align: center;
    cursor: pointer;
  }
  button:hover:not(:disabled) {
    border-color: var(--accent);
    color: var(--accent-strong);
  }
  button.on {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent-strong);
  }
  button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  button:global(.sought) {
    animation: sought 1.4s ease-out;
  }
  @keyframes sought {
    0%,
    40% {
      background: var(--accent-soft);
      box-shadow: 0 0 0 3px var(--accent-soft);
    }
  }
</style>
