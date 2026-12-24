<script lang="ts">
  /**
   * Something of what is taken that is no setting of the design, in a row as those have
   * (`everything/Row.svelte`): what it is called, and what it is chosen in.
   */
  import type { Snippet } from 'svelte';

  interface Props {
    name?: string;
    /** What it is chosen in stands under its name, with all the room there is. */
    under?: boolean;
    children: Snippet;
  }

  let { name = '', under = false, children }: Props = $props();
</script>

<div class="row" class:under>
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
  .under .field {
    flex: 1 0 100%;
    justify-content: flex-start;
    max-width: none;
    padding-bottom: 4px;
  }
</style>
