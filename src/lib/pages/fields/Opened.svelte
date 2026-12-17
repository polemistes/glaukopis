<script lang="ts">
  /**
   * A button that shows what something is, and opens what it is chosen in. The
   * keyboard goes into that as it opens, round in it, and back to the button
   * as it closes.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import { tick, type Snippet } from 'svelte';
  import Popover from '$lib/ui/Popover.svelte';

  interface Props {
    label: string;
    open?: boolean;
    /** How wide what opens is, in pixels. */
    width?: number;
    /** As high as the fields of a form, and as wide as its room is, or low as in a row of the panel. */
    size?: 'sm' | 'md';
    /** What the button shows. */
    face: Snippet;
    children: Snippet;
  }

  let {
    label,
    open = $bindable(false),
    width = 260,
    size = 'sm',
    face,
    children,
  }: Props = $props();

  const uid = $props.id();
  let button = $state<HTMLButtonElement>();
  let inside = $state<HTMLDivElement>();

  const reached = () =>
    [
      ...(inside?.querySelectorAll<HTMLElement>(
        'button, input, select, [tabindex], [contenteditable]',
      ) ?? []),
    ].filter((el) => el.tabIndex >= 0 && !(el as HTMLButtonElement).disabled);

  $effect(() => {
    if (!open) return;
    void tick().then(() => {
      const at = (css: string) => inside?.querySelector<HTMLElement>(css);
      // What is written in first, else what is chosen now.
      const first = at('[data-first]') ?? at('[aria-pressed="true"]') ?? reached()[0];
      first?.focus({ preventScroll: true });
    });
    return () => button?.focus({ preventScroll: true });
  });

  /** What was written in it is told as it closes, as where one goes from a field: it is gone before it could be. */
  function close() {
    const at = document.activeElement;
    if (at instanceof HTMLElement && inside?.contains(at)) at.blur();
    open = false;
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key !== 'Tab' || event.ctrlKey || event.altKey) return;
    const all = reached();
    const at = all.indexOf(document.activeElement as HTMLElement);
    const past = event.shiftKey ? at <= 0 : at === all.length - 1;
    if (!past || !all.length) return;
    event.preventDefault();
    all[event.shiftKey ? all.length - 1 : 0].focus();
  }
</script>

<button
  bind:this={button}
  type="button"
  class="face {size}"
  aria-haspopup="dialog"
  aria-expanded={open}
  aria-labelledby="{uid}-label {uid}-face"
  onclick={() => (open = !open)}
>
  <span class="said" id="{uid}-label">{label}</span>
  <span class="shown" id="{uid}-face">{@render face()}</span>
  <ChevronDown size={13} aria-hidden="true" />
</button>
<Popover {open} anchor={button} align="end" {width} {label} onclose={close}>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="inside" bind:this={inside} {onkeydown}>{@render children()}</div>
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
  @media (hover: hover) {
    .face:hover {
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
