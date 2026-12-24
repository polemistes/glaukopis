<script lang="ts">
  /**
   * Something of what is taken that is no setting of the design, in a row as those have
   * (`everything/Row.svelte`): what it is called, and what it is chosen in.
   */
  import type { Snippet } from 'svelte';

  interface Props {
    name?: string;
    /** By which the search finds it (`ROWS` in `doing/finding.ts`). */
    row?: string;
    /** What it is chosen in stands under its name, with all the room there is. */
    under?: boolean;
    /** It is nothing to what is taken as that stands now: it is grey. */
    off?: boolean;
    children: Snippet;
  }

  let { name = '', row, under = false, off = false, children }: Props = $props();
</script>

<div class="row" class:under class:off data-row={row}>
  {#if name}<span class="name">{name}</span>{/if}
  <span class="field">{@render children()}</span>
</div>

<style>
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 6px;
    min-height: 34px;
    padding: 3px 0;
    border-bottom: 1px solid var(--line);
  }
  .name {
    flex: 1 1 0;
    min-width: 96px;
    line-height: 1.25;
  }
  .field {
    display: inline-flex;
    flex: 0 1 auto;
    align-items: center;
    justify-content: flex-end;
    gap: 6px;
    min-width: 0;
    max-width: 210px;
  }
  .off .name {
    color: var(--ink-3);
  }
  .field :global(input[type='checkbox']) {
    width: 16px;
    height: 16px;
    margin: 0;
    accent-color: var(--accent);
  }
  .under .field {
    flex: 1 0 100%;
    justify-content: flex-start;
    max-width: none;
    padding-bottom: 4px;
  }
</style>
