<script lang="ts">
  import type { Snippet } from 'svelte';
  import X from '@lucide/svelte/icons/x';
  import { t } from '$lib/i18n';
  import { leaveField } from '$lib/util/leave-field';
  import { confirm } from './confirm.svelte';
  import { giveBack } from './focus-kept';
  import IconButton from './IconButton.svelte';
  import { focusAgain } from './focus-again';
  import { over } from './over';
  import { reached } from './reached';
  import { dialogClosed, dialogOpened } from './top';

  interface Props {
    open: boolean;
    title?: string;
    /** A line under the title. */
    subtitle?: string;
    width?: number;
    /** Fills most of the window's height instead of fitting the content. */
    tall?: boolean;
    /** When false, Escape and clicking outside do not close it. */
    dismissable?: boolean;
    /**
     * Can be dragged about by its header, to see what lies under it: every
     * dialog can, unless it says otherwise. A double-click on the header
     * puts it back in the middle.
     */
    movable?: boolean;
    padded?: boolean;
    /** The subtitle on the title's line, and the header lower: for a dialog whose body needs the height. */
    inline?: boolean;
    onclose: () => void;
    /**
     * What a press beside the dialog does, where that is not to close it as its cross does. With
     * null it does nothing, and only the cross, Escape and the dialog's own buttons lead out.
     */
    onbeside?: (() => void) | null;
    /**
     * Whether something is written in it that is lost as it closes, but by its own button. Then a press beside
     * it does nothing, and the cross and Escape ask first; its Cancel says itself what it does. The dialog sees by
     * itself that something was written or chosen in a field of it. This is for one that knows better, as where a
     * colour is pressed; and it is false for one that keeps what is written as it goes, that one finds something in,
     * or that says how a copy, a print or a file is to be made.
     */
    written?: boolean;
    header?: Snippet;
    children: Snippet;
    footer?: Snippet;
  }

  let {
    open,
    title,
    subtitle,
    width = 520,
    tall = false,
    dismissable = true,
    movable = true,
    padded = true,
    inline = false,
    onclose,
    onbeside,
    written,
    header,
    children,
    footer,
  }: Props = $props();

  let el = $state<HTMLDialogElement>();

  /** Something was written or chosen in a field since it opened: what one searches by is no such thing. */
  let touched = $state(false);
  $effect(() => {
    if (open) touched = false;
  });
  const holds = $derived(written ?? touched);
  function touch(event: Event) {
    if ((event.target as HTMLElement).matches('input:not([type="search"]), textarea, select'))
      touched = true;
  }

  /** How often one went on writing, asked whether to leave: Back on a phone, which took its step, is told anew. */
  let goneOn = $state(0);

  /** Out by the cross, Escape or the system's Back: asked first, where something written would be lost. */
  async function leave() {
    if (
      holds &&
      !(await confirm({
        title: t('ui-leave-title'),
        message: t('ui-leave-message'),
        confirm: t('ui-leave-confirm'),
        cancel: t('ui-leave-cancel'),
      }))
    )
      goneOn++;
    else if (open) {
      // As the cross is pressed: a field that keeps what is written in it as it is left has been left.
      leaveField(el);
      onclose();
    }
  }

  $effect(() => {
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      // The focus goes to what the dialog is for, not to its close button.
      const field = el.querySelector<HTMLElement>(
        '.body :is(input, textarea, select):not(:disabled)',
      );
      const first =
        el.querySelector<HTMLElement>('[data-autofocus]') ??
        // Of things to choose among, the one that is chosen, so that another does not look so too.
        field?.closest('[role="radiogroup"]')?.querySelector<HTMLElement>('input:checked') ??
        field ??
        el.querySelector<HTMLElement>('footer .button.primary:not(:disabled)');
      // Where there is nothing to write or to choose, as in the sheet of keys, the keys scroll what is read.
      const read = el.querySelector<HTMLElement>('.body');
      if (!first && read && !reached(read).length) read.tabIndex = 0;
      (first ?? (read?.tabIndex === 0 ? read : el)).focus();
    }
    if (!open && el.open) el.close();
  });

  // What floats is put into the dialog that lies over the others (see top.ts).
  $effect(() => {
    if (!open || !el) return;
    const dialog = el;
    dialogOpened(dialog);
    return () => dialogClosed(dialog);
  });

  // Whoever is to be told of what lies over the window (on a phone, its
  // steps, so that the system's Back closes the dialog) is told when one
  // that can be dismissed opens, and told again when it has closed. On a
  // computer nobody listens.
  $effect(() => {
    void goneOn;
    if (!open || !dismissable || !over.opened) return;
    const closed = over.opened(() => void leave());
    return closed;
  });

  // What had the focus before the dialog opened has it again when the dialog
  // goes, closed or taken away: the text one was writing in, so that its
  // tools stay awake. Not where the focus has gone on to somewhere else.
  let before: HTMLElement | null = null;
  $effect.pre(() => {
    if (!open) return;
    before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => {
      const back = before;
      before = null;
      const now = document.activeElement;
      const lost = !now || now === document.body || (!!el && el.contains(now));
      if (back && back !== document.body && lost)
        queueMicrotask(() => {
          const still = document.activeElement;
          if (still && still !== document.body) return;
          // What it was opened from may be gone, as a row that was deleted.
          if (back.isConnected) focusAgain(back);
          else giveBack(back);
        });
    };
  });

  // The scrollbars of what lies behind are drawn over the dialog by WebKitGTK;
  // while a dialog is open they are made to be unseen (see app.css).
  $effect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.dataset.dialogs = String(Number(root.dataset.dialogs ?? 0) + 1);
    return () => {
      const left = Number(root.dataset.dialogs ?? 1) - 1;
      if (left > 0) root.dataset.dialogs = String(left);
      else delete root.dataset.dialogs;
    };
  });

  function oncancel(event: Event) {
    event.preventDefault();
    if (dismissable) void leave();
  }

  /**
   * A field to search in keeps Escape for itself, to be emptied by it (WebKit). Where nothing is
   * written in it, Escape closes the dialog, as it does anywhere else in it.
   */
  function onkeydown(event: KeyboardEvent) {
    const field = event.target;
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    if (field instanceof HTMLInputElement && field.type === 'search' && !field.value)
      oncancel(event);
  }

  let pressedOutside = false;
  function onpointerdown(event: PointerEvent) {
    pressedOutside = event.target === el;
  }

  // Where the dialog has been dragged to, from where it opened; forgotten when it is opened again.
  let moved = $state({ x: 0, y: 0 });
  $effect(() => {
    if (open) moved = { x: 0, y: 0 };
  });
  /** How much of the header stays in the window, at the least, sideways: enough to take hold of it again. */
  const KEPT = 80;
  /** Whether a press on the header is on something of its own: a button, a field. */
  const onControl = (event: Event) =>
    !!(event.target as HTMLElement).closest('button, a, input, select, textarea');
  function grab(event: PointerEvent) {
    if (!movable || !el || event.button !== 0 || onControl(event)) return;
    const header = event.currentTarget as HTMLElement;
    const from = { x: event.clientX - moved.x, y: event.clientY - moved.y };
    // Where the dialog stands unmoved, and the header's height: the header is
    // never dragged out of the window, so that it can always be taken again.
    const box = el.getBoundingClientRect();
    const still = { left: box.left - moved.x, top: box.top - moved.y };
    const high = header.getBoundingClientRect().height;
    const within = (value: number, least: number, most: number) =>
      Math.min(Math.max(value, least), Math.max(least, most));
    header.setPointerCapture(event.pointerId);
    const onmove = (e: PointerEvent) => {
      moved = {
        x: within(
          e.clientX - from.x,
          KEPT - still.left - box.width,
          window.innerWidth - KEPT - still.left,
        ),
        y: within(e.clientY - from.y, -still.top, window.innerHeight - high - still.top),
      };
    };
    const onup = () => {
      header.removeEventListener('pointermove', onmove);
      header.removeEventListener('pointerup', onup);
      header.removeEventListener('pointercancel', onup);
    };
    header.addEventListener('pointermove', onmove);
    header.addEventListener('pointerup', onup);
    header.addEventListener('pointercancel', onup);
    event.preventDefault();
  }
  function onclick(event: MouseEvent) {
    if (dismissable && pressedOutside && event.target === el) {
      if (onbeside !== undefined) onbeside?.();
      else if (!holds) onclose();
    }
    pressedOutside = false;
  }
</script>

{#if open}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
  <dialog
    bind:this={el}
    class:tall
    style:width="min({width}px, calc(100vw - 48px))"
    style:transform={moved.x || moved.y ? `translate(${moved.x}px, ${moved.y}px)` : undefined}
    aria-label={title}
    tabindex="-1"
    {oncancel}
    {onkeydown}
    {onpointerdown}
    {onclick}
  >
    <div class="frame">
      {#if title || header}
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <header
          class:movable
          class:inline
          onpointerdown={grab}
          ondblclick={(event) => {
            if (movable && !onControl(event)) moved = { x: 0, y: 0 };
          }}
          data-dialog-header
        >
          <div class="titles">
            {#if header}
              {@render header()}
            {:else}
              <h2>{title}</h2>
              {#if subtitle}<p class="subtitle">{subtitle}</p>{/if}
            {/if}
          </div>
          {#if dismissable}
            <IconButton label={t('common-close')} shortcut="Esc" onclick={() => void leave()}
              ><X size={16} /></IconButton
            >
          {/if}
        </header>
      {/if}
      <div class="body" class:padded oninput={touch} onchange={touch}>
        {@render children()}
      </div>
      {#if footer}
        <footer>{@render footer()}</footer>
      {/if}
    </div>
  </dialog>
{/if}

<style>
  dialog {
    padding: 0;
    border: 1px solid var(--line);
    border-radius: var(--radius-l);
    background: var(--paper-raised);
    color: var(--ink);
    /* One that is opened in a text stands in its letters, which are larger. */
    font-size: var(--text-md);
    box-shadow: var(--shadow-3);
    max-height: calc(100vh - 64px);
    overflow: hidden;
    outline: none;
    animation: rise var(--slow) var(--ease);
  }
  dialog[open] {
    display: flex;
    flex-direction: column;
  }
  dialog.tall {
    height: calc(100vh - 96px);
  }
  dialog::backdrop {
    background: var(--scrim);
    animation: fade var(--slow) var(--ease);
  }
  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(8px) scale(0.985);
    }
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  .frame {
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
    min-height: 0;
  }
  header {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
    padding: var(--space-4) var(--space-4) var(--space-3) var(--space-5);
    flex: none;
  }
  header.movable {
    cursor: move;
    touch-action: none;
    user-select: none;
  }
  .titles {
    flex: 1;
    min-width: 0;
    padding-top: 3px;
    /* A name in it may be one long word. */
    overflow-wrap: anywhere;
  }
  h2 {
    font-family: var(--font-text);
    font-size: var(--text-xl);
    font-weight: 600;
    letter-spacing: -0.01em;
  }
  .subtitle {
    margin-top: 2px;
    color: var(--ink-3);
  }
  header.inline {
    padding-top: var(--space-3);
    padding-bottom: var(--space-2);
  }
  header.inline .titles {
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 4px 12px;
    padding-top: 1px;
  }
  header.inline h2 {
    font-size: var(--text-lg);
  }
  header.inline .subtitle {
    margin-top: 0;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .body {
    flex: 1 1 auto;
    min-height: 0;
    overflow: auto;
    outline: none;
  }
  .body.padded {
    padding: var(--space-2) var(--space-5) var(--space-5);
  }
  footer {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-3) var(--space-5);
    border-top: 1px solid var(--line);
    background: var(--paper);
    flex: none;
  }
</style>
