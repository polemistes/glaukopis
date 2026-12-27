<script lang="ts">
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import CircleCheck from '@lucide/svelte/icons/circle-check';
  import X from '@lucide/svelte/icons/x';
  import { t } from '$lib/i18n';
  import { toasts } from './toast.svelte';
  import { lower, raise } from './top';

  let el = $state<HTMLDivElement>();

  // A message lies over whatever is open when it comes.
  $effect(() => {
    if (!el) return;
    if (toasts.list.length) raise(el);
    else lower(el);
  });
</script>

<div class="toaster" aria-live="polite" data-outlives-dialog bind:this={el}>
  {#each toasts.list as toast (toast.id)}
    <!-- It comes in by an animation of its own, not a transition of Svelte's: one that came
         while a dialog was open is moved out of the dialog when it goes (see top.ts), and a
         transition cut short so was never done, and its message never went away. -->
    <div class="toast {toast.kind}" role="status">
      {#if toast.kind === 'error'}
        <span class="mark"><CircleAlert size={16} /></span>
      {:else if toast.kind === 'ok'}
        <span class="mark"><CircleCheck size={16} /></span>
      {/if}
      <div class="text selectable">
        <div class="message">{toast.message}</div>
        {#if toast.detail}<div class="detail">{toast.detail}</div>{/if}
        {#each toast.more ?? [] as line}<div class="more">{line}</div>{/each}
      </div>
      {#if toast.also}
        <button class="action" onclick={() => toast.also?.run()}>{toast.also.label}</button>
      {/if}
      {#if toast.action}
        <button
          class="action"
          onclick={() => {
            toast.action?.run();
            toasts.dismiss(toast.id);
          }}>{toast.action.label}</button
        >
      {/if}
      <button class="close" aria-label={t('ui-dismiss')} onclick={() => toasts.dismiss(toast.id)}>
        <X size={14} />
      </button>
    </div>
  {/each}
</div>

<style>
  .more {
    margin-top: 2px;
  }
  .toaster {
    position: fixed;
    z-index: 950;
    /* As wide as the window, or a message would have no more than the half of it. */
    left: 0;
    right: 0;
    top: auto;
    bottom: 22px;
    width: auto;
    margin: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 0;
    border: none;
    overflow: visible;
    background: transparent;
    pointer-events: none;
  }
  .toast {
    animation: toast-in 180ms var(--ease);
    pointer-events: auto;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    max-width: min(560px, calc(100vw - 48px));
    padding: 9px 10px 9px 14px;
    background: var(--ink);
    color: var(--paper);
    border-radius: var(--radius-m);
    box-shadow: var(--shadow-3);
  }
  .mark {
    display: inline-flex;
    margin-top: 1px;
  }
  .error .mark {
    color: var(--danger-on-ink);
  }
  .ok .mark {
    color: var(--ok-on-ink);
  }
  .text {
    min-width: 0;
  }
  .message {
    font-weight: 500;
  }
  .detail {
    margin-top: 1px;
    font-size: var(--text-sm);
    opacity: 0.72;
    overflow-wrap: anywhere;
  }
  button {
    border: none;
    background: transparent;
    color: inherit;
    cursor: pointer;
    border-radius: var(--radius-s);
  }
  .action {
    flex: none;
    white-space: nowrap;
    padding: 1px 8px;
    font-weight: 600;
    color: var(--accent-on-ink);
  }
  .close {
    display: inline-flex;
    padding: 3px;
    opacity: 0.6;
  }
  @media (hover: hover) {
    .close:hover,
    .action:hover {
      opacity: 1;
      background: rgba(255, 255, 255, 0.12);
    }
  }
  @keyframes toast-in {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
  }
</style>
