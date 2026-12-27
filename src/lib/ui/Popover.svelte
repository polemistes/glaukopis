<script lang="ts" module>
  /** The popovers that are open, the one that lies over the others last. */
  const opened: symbol[] = [];
</script>

<script lang="ts">
  import type { Snippet } from 'svelte';
  import { leaveField } from '$lib/util/leave-field';
  import { place, type Align, type RectLike, type Side } from './floating';
  import { isTab, reached } from './reached';
  import { onTop } from './top';

  interface Props {
    open: boolean;
    anchor: HTMLElement | RectLike | null | undefined;
    side?: Side;
    align?: Align;
    gap?: number;
    width?: number;
    /** When false, clicks outside do not close the popover. */
    dismissable?: boolean;
    onclose: () => void;
    children: Snippet;
    label?: string;
  }

  let {
    open,
    anchor,
    side = 'bottom',
    align = 'start',
    gap = 6,
    width,
    dismissable = true,
    onclose,
    children,
    label,
  }: Props = $props();

  let el = $state<HTMLDivElement>();

  function reposition() {
    if (!el || !anchor) return;
    const rect = anchor instanceof HTMLElement ? anchor.getBoundingClientRect() : anchor;
    place(el, rect, { side, align, gap });
  }

  $effect(() => {
    if (!open || !el) return;
    reposition();
    const observer = new ResizeObserver(() => requestAnimationFrame(reposition));
    observer.observe(el);
    window.addEventListener('resize', reposition);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', reposition);
    };
  });

  // What had the focus as it opened. It has it again when the popover is left, by Escape or a press beside it;
  // where something was chosen in it, what is chosen says where the focus goes.
  let before: HTMLElement | null = null;
  $effect.pre(() => {
    if (!open) return;
    before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  });

  /** Closed by a press beside it, or by Escape: a field that keeps what is written in it as it is left has been left. */
  function close() {
    const was = el;
    leaveField(was);
    onclose();
    queueMicrotask(() => {
      const now = document.activeElement;
      if (now && now !== document.body && !was?.contains(now)) return;
      if (before?.isConnected) before.focus({ preventScroll: true });
    });
  }

  /** Whether what had the focus is written in, where the cursor stays as something is opened beside it. */
  const written = (at: HTMLElement | null) => !!at?.isContentEditable;

  // Opened by a button, it has the focus, unless what is in it has taken it already.
  $effect(() => {
    if (!open || !el || !dismissable) return;
    const box = el;
    const frame = requestAnimationFrame(() => {
      const now = document.activeElement;
      if (box.contains(now) || now !== before || written(before)) return;
      if (now?.closest('[role="document"]')) return;
      (reached(box)[0] ?? box).focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  });

  /** Tab goes round in it, and into it from where the cursor stayed: what lies behind it is not to be reached. */
  function onTab(event: KeyboardEvent) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    const all = reached(el);
    if (!all.length) return;
    const at = all.indexOf(document.activeElement as HTMLElement);
    const past = event.shiftKey ? at <= 0 : at === all.length - 1 || at < 0;
    if (!past) return;
    event.preventDefault();
    all[event.shiftKey ? all.length - 1 : 0].focus();
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      event.preventDefault();
      close();
    } else if (isTab(event) && dismissable) onTab(event);
  }

  // Escape closes the popover also when nothing in it has the cursor, as
  // after a button in it was used, and Tab goes into it; of several, the one that lies over the others.
  $effect(() => {
    if (!open) return;
    const me = Symbol('popover');
    opened.push(me);
    const outside = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' && !isTab(event)) return;
      if (opened[opened.length - 1] !== me) return;
      if (el?.contains(event.target as Node)) return;
      if ((event.target as HTMLElement | null)?.closest?.('.menu')) return;
      if (event.key !== 'Escape') {
        if (dismissable) onTab(event);
        if (event.defaultPrevented) event.stopPropagation();
        return;
      }
      event.stopPropagation();
      event.preventDefault();
      close();
    };
    window.addEventListener('keydown', outside, true);
    return () => {
      window.removeEventListener('keydown', outside, true);
      const at = opened.indexOf(me);
      if (at >= 0) opened.splice(at, 1);
    };
  });
</script>

{#if open}
  <!-- What is within is moved to where it lies over everything; this stays. -->
  <div class="holder">
    {#if dismissable}
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div class="backdrop" use:onTop onpointerdown={close}></div>
    {/if}
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      bind:this={el}
      class="popover"
      use:onTop
      role="dialog"
      tabindex="-1"
      aria-label={label}
      style:width={width ? `${width}px` : undefined}
      {onkeydown}
    >
      {@render children()}
    </div>
  </div>
{/if}

<style>
  .holder {
    display: contents;
  }
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 799;
    width: 100vw;
    height: 100vh;
    padding: 0;
    border: none;
    background: transparent;
  }
  .popover {
    position: fixed;
    z-index: 800;
    left: 0;
    top: 0;
    max-width: calc(100vw - 16px);
    max-height: calc(100vh - 16px);
    padding: 0;
    overflow: auto;
    background: var(--paper-raised);
    border: 1px solid var(--line);
    border-radius: var(--radius-l);
    box-shadow: var(--shadow-3);
    animation: appear var(--fast) var(--ease);
  }
  @keyframes appear {
    from {
      opacity: 0;
      transform: translateY(-3px);
    }
  }
</style>
