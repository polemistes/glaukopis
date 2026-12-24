<script lang="ts">
  /**
   * What stands under a page, as it is read and among all pages: its number; a grip where the page
   * can be moved; that it repeats; and a line that joins it with the pages that hang together with
   * it. One that the program added, since a text went on, is pale.
   */
  import GripVertical from '@lucide/svelte/icons/grip-vertical';
  import Repeat from '@lucide/svelte/icons/repeat';
  import type { Snippet } from 'svelte';
  import type { Seen } from './row';

  interface Props {
    label: string;
    seen: Seen;
    /** The page is taken. */
    on?: boolean;
    /** What stands after the number besides. */
    children?: Snippet;
  }

  let { label, seen, on = false, children }: Props = $props();
</script>

{#if seen.before}<i class="before"></i>{/if}
{#if seen.after}<i class="after"></i>{/if}
<span class="tab" class:on class:added={seen.added} class:moves={seen.moves}>
  {#if seen.moves}<span class="grip" data-grip><GripVertical size={11} /></span>{/if}
  <span>{label}</span>
  {#if seen.repeats}<span class="repeats" data-repeats><Repeat size={10} /></span>{/if}
  {@render children?.()}
</span>

<style>
  .tab {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    min-width: 22px;
    height: 18px;
    padding: 0 6px;
    border: 1px solid transparent;
    border-radius: var(--radius-s);
    background: var(--paper-sunken);
    color: var(--ink-2);
    font-size: var(--text-xs, 11px);
    font-variant-numeric: tabular-nums;
    line-height: 1;
    white-space: nowrap;
  }
  .added {
    color: var(--ink-3);
  }
  .moves {
    padding-left: 2px;
    border-color: var(--line);
    background: var(--paper-raised);
  }
  .on {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent-strong);
  }
  .grip,
  .repeats {
    display: inline-flex;
    color: var(--ink-3);
  }
  .repeats {
    color: var(--accent);
  }
  i {
    position: absolute;
    top: 50%;
    height: 1px;
    background: var(--ink-3);
    opacity: 0.5;
  }
  .before {
    left: 0;
    right: 50%;
  }
  .after {
    left: 50%;
    right: 0;
  }
</style>
