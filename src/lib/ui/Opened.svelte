<script lang="ts">
  /**
   * A button that shows what something is, and opens what it is chosen in. The
   * keyboard goes into that as it opens, and back to the button as it closes.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import { tick, type Snippet } from 'svelte';
  import Popover from '$lib/ui/Popover.svelte';
  import { reached } from '$lib/ui/reached';

  interface Props {
    label: string;
    open?: boolean;
    /** How wide what opens is, in pixels. */
    width?: number;
    /** As high as the fields of a form, and as wide as its room is, or low as in a row of the panel. */
    size?: 'sm' | 'md';
    /** Nothing can be chosen in it now: it is grey, and shows what it is all the same. */
    disabled?: boolean;
    /** What the button shows. */
    face: Snippet;
    children: Snippet;
  }

  let {
    label,
    open = $bindable(false),
    width = 260,
    size = 'sm',
    disabled = false,
    face,
    children,
  }: Props = $props();

  const uid = $props.id();
  let button = $state<HTMLButtonElement>();
  let inside = $state<HTMLDivElement>();

  $effect(() => {
    if (!open) return;
    void tick().then(() => {
      const at = (css: string) => inside?.querySelector<HTMLElement>(css);
      // What is written in first, else what is chosen now.
      const first = at('[data-first]') ?? at('[aria-pressed="true"]') ?? reached(inside)[0];
      first?.focus({ preventScroll: true });
    });
    return () => button?.focus({ preventScroll: true });
  });
</script>

<button
  bind:this={button}
  type="button"
  class="face {size}"
  aria-haspopup="dialog"
  aria-expanded={open}
  aria-labelledby="{uid}-label {uid}-face"
  {disabled}
  onclick={() => (open = !open)}
>
  <span class="said" id="{uid}-label">{label}</span>
  <span class="shown" id="{uid}-face">{@render face()}</span>
  <ChevronDown size={13} aria-hidden="true" />
</button>
<Popover
  open={open && !disabled}
  anchor={button}
  align="end"
  {width}
  {label}
  onclose={() => (open = false)}
>
  <div class="inside" bind:this={inside}>{@render children()}</div>
</Popover>

<style>
  .face {
    /* What is only said in it stands in it, and not somewhere down the page. */
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    max-width: 100%;
    height: 24px;
    padding: 0 6px 0 8px;
    border: 1px solid var(--line-strong);
    border-radius: 6px;
    background: var(--paper-raised);
    color: var(--ink);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .md {
    width: 100%;
    height: var(--control-h);
    border-radius: var(--radius-s);
  }
  .face:disabled {
    opacity: 0.5;
    cursor: default;
  }
  @media (hover: hover) {
    .face:hover:not(:disabled) {
      background: var(--paper-hover);
    }
  }
  .face:focus-visible {
    border-color: var(--accent);
    box-shadow: 0 0 0 2px var(--focus-ring);
    outline: none;
  }
  .face > :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
  .shown {
    display: inline-flex;
    flex: 1;
    align-items: center;
    gap: 6px;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .said {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
