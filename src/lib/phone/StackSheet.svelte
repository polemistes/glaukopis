<script lang="ts">
  /**
   * The sheet of the stacks of a snippet's box on the phone (stage 2 of
   * `docs/plans/snippets-and-stacks.md`): each stack of the box by its name,
   * those in a stack set in under it, the one the snippet lies in marked;
   * one pressed, the snippet is put at the end of it and the sheet closes.
   * Where the snippet lies in a stack, the first row takes it out, loose in
   * its box. Stacks are not made, named or taken apart here.
   */
  import Check from '@lucide/svelte/icons/check';
  import { t } from '$lib/i18n';
  import type { Notebook } from '$lib/notebook/model/notebook.svelte';
  import Sheet from './Sheet.svelte';
  import { stackName, stacksOfBox } from './rows';

  interface Props {
    notebook: Notebook;
    /** The snippet that is put in a stack. */
    snippet: string;
    open: boolean;
    onclose: () => void;
  }

  let { notebook, snippet, open, onclose }: Props = $props();

  const record = $derived(notebook.snippet(snippet));
  /** The stack it lies in; none where it lies loose. */
  const own = $derived(record?.in ?? null);
  const stacks = $derived(record ? stacksOfBox(notebook, record.box) : []);

  /** Puts the snippet at the end of a stack, as one step of undo; nothing where it lies in it already. */
  function choose(stack: string) {
    if (stack !== own) notebook.putInStack([snippet], stack);
    onclose();
  }

  /** Takes the snippet out of its stack, loose in its box, as one step of undo. */
  function takeOut() {
    notebook.takeOut([snippet], null);
    onclose();
  }
</script>

<Sheet {open} title={t('phone-stack-put')} {onclose}>
  {#if own !== null}
    <button type="button" class="row take-out" data-phone-stack-take-out onclick={takeOut}>
      <span class="name">{t('phone-stack-take-out')}</span>
    </button>
  {/if}
  {#if stacks.length}
    <ul class="stacks" data-phone-stacks>
      {#each stacks as { stack, depth } (stack.id)}
        <li>
          <button
            type="button"
            class="row"
            class:own={stack.id === own}
            style:--depth={depth}
            aria-current={stack.id === own ? 'true' : undefined}
            data-phone-stack-choice={stack.id}
            onclick={() => choose(stack.id)}
          >
            <span class="name">{stackName(stack)}</span>
            {#if stack.id === own}<Check size={18} />{/if}
          </button>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="none" data-phone-stack-none>{t('phone-stack-none')}</p>
  {/if}
</Sheet>

<style>
  .stacks {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 48px;
    padding: 8px 16px 8px calc(16px + var(--depth, 0) * 20px);
    border: none;
    background: transparent;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .row.own {
    color: var(--accent-strong);
    font-weight: 600;
  }
  .row:active {
    background: var(--paper-hover);
  }
  /* Taking out stands apart from the stacks, which are chosen. */
  .take-out {
    border-bottom: 1px solid var(--line);
  }
  .name {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .none {
    margin: 0;
    padding: 12px 16px;
    color: var(--ink-3);
  }
</style>
