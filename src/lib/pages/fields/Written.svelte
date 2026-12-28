<script lang="ts">
  /**
   * A field that something is written in, a number or a few words. What is
   * written is told when it is done with: by Enter, or by going from it.
   * Escape leaves it as it was. What cannot be read is marked and stays to be
   * mended, and is let go of when one goes from it. Less and more are the
   * arrows down and up, where there is such a thing.
   */
  import { tick } from 'svelte';
  import { toldAgain } from './again';

  interface Props {
    label: string;
    /** As it is told while nobody writes in it: `4.4 mm`. */
    told: string;
    /** As it stands to be written in, where that is otherwise: `5` of `5 letters`. */
    written?: string;
    /** What was written; false where it cannot be read. */
    onsay: (written: string) => boolean;
    /** One step of less or more. */
    onstep?: (way: -1 | 1) => void;
    /** The number it is, for those who cannot see it, and between which it must be. */
    now?: number | null;
    least?: number;
    most?: number;
    placeholder?: string;
    align?: 'start' | 'middle' | 'end';
    /** It looks like words until it is pointed at or written in. */
    quiet?: boolean;
    /** What it tells is that there is nothing. */
    nothing?: boolean;
    /** As wide as there is room for, and not as what it tells. */
    wide?: boolean;
    /** The spaces at its ends are of what is written, and one more or less is another. */
    exact?: boolean;
    el?: HTMLInputElement;
  }

  let {
    label,
    told,
    written,
    onsay,
    onstep,
    now,
    least,
    most,
    placeholder,
    align = 'end',
    quiet = false,
    nothing = false,
    wide = false,
    exact = false,
    el = $bindable(),
  }: Props = $props();

  const again = toldAgain();
  const stands = $derived(written ?? told);
  let within = $state(false);
  /** What was written in it since it was last told. */
  let said = $state<string | null>(null);
  let wrong = $state(false);

  /** The press that gives the field the cursor leaves all of it chosen: letting go does not take that away. */
  let entered = false;
  const choose = () => void tick().then(() => within && el?.select());
  function onfocus() {
    within = true;
    entered = true;
    choose();
  }
  function onmouseup(event: MouseEvent) {
    if (entered) event.preventDefault();
    entered = false;
  }

  /** Tells what was written, where something was; whether it could be read. */
  function tell(): boolean {
    const text = said;
    const isSame = text !== null && (exact ? text === stands : text.trim() === stands.trim());
    if (text === null || (isSame && !again())) {
      said = null;
      return true;
    }
    if (!onsay(text)) return false;
    said = null;
    return true;
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.isComposing) return;
    const { key } = event;
    if (key === 'Enter') {
      wrong = !tell();
      choose();
    } else if (key === 'Escape') {
      // Where there is nothing to leave, it is for what the field stands in.
      if (said === null && !wrong) return;
      said = null;
      wrong = false;
      choose();
    } else if ((key === 'ArrowUp' || key === 'ArrowDown') && onstep) {
      if (tell()) onstep(key === 'ArrowUp' ? 1 : -1);
      else wrong = true;
      choose();
    } else {
      // What is written here is no key of the window; but those given with Ctrl are.
      if (!event.ctrlKey && !event.metaKey && key !== 'Tab') event.stopPropagation();
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  function onblur() {
    within = entered = false;
    // A field that is taken away has nobody who goes from it.
    if (el?.isConnected) tell();
    said = null;
    wrong = false;
  }
</script>

<input
  bind:this={el}
  type="text"
  class:quiet
  class:nothing={nothing && !within}
  autocomplete="off"
  spellcheck="false"
  role={onstep ? 'spinbutton' : undefined}
  aria-label={label}
  aria-invalid={wrong}
  data-being-written={said !== null || undefined}
  aria-valuenow={onstep ? (now ?? undefined) : undefined}
  aria-valuetext={onstep ? told : undefined}
  aria-valuemin={onstep ? least : undefined}
  aria-valuemax={onstep ? most : undefined}
  {placeholder}
  value={said ?? (within ? stands : told)}
  style:text-align={align === 'middle' ? 'center' : align}
  style:width={wide ? '100%' : `calc(${Math.max(4, told.length + 1)}ch + 14px)`}
  oninput={(event) => {
    said = event.currentTarget.value;
    wrong = false;
  }}
  {onfocus}
  {onmouseup}
  {onkeydown}
  {onblur}
/>

<style>
  input {
    box-sizing: border-box;
    min-width: 0;
    max-width: 100%;
    height: 24px;
    margin: 0;
    padding: 0 6px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    color: var(--ink);
    font: inherit;
    font-variant-numeric: tabular-nums;
    text-overflow: ellipsis;
  }
  input::placeholder {
    color: var(--ink-4);
  }
  .quiet {
    border-color: transparent;
    background: transparent;
    color: var(--ink-2);
  }
  .nothing {
    color: var(--ink-3);
  }
  @media (hover: hover) {
    input:hover {
      border-color: var(--line-strong);
    }
  }
  input:focus {
    border-color: var(--accent);
    background: var(--paper-raised);
    box-shadow: 0 0 0 2px var(--focus-ring);
    color: var(--ink);
    outline: none;
  }
  input[aria-invalid='true'] {
    border-color: var(--danger);
    box-shadow: 0 0 0 2px var(--danger-soft);
  }
</style>
