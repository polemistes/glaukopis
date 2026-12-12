<script lang="ts">
  /**
   * A length in the bar at what is taken of a page: told as it is, and
   * written in to be fixed at another. Enter fixes it; Escape, and going from
   * it, leave it as it was. What is no length is marked, and stays to be mended.
   */
  import { tick } from 'svelte';
  import { lengthRead } from './adjusting';

  interface Props {
    label: string;
    /** As it is told now. */
    told: string;
    unit: 'mm' | 'pt';
    /** Fixes it at so many points, or as it is where nothing else was written; whether that could be. */
    onfix: (points?: number) => boolean;
    /** Done with it, one way or the other: the keys go back to the pages. */
    ondone: () => void;
  }

  let { label, told, unit, onfix, ondone }: Props = $props();

  /** What is written, while it is written in. */
  let said = $state<string | null>(null);
  let wrong = $state(false);

  /** The press that gives the field the cursor leaves all of it chosen: letting go does not take that away. */
  let entered = false;
  function onfocus(event: FocusEvent) {
    said = told;
    entered = true;
    const field = event.currentTarget as HTMLInputElement;
    void tick().then(() => field.select());
  }
  function onmouseup(event: MouseEvent) {
    if (entered) event.preventDefault();
    entered = false;
  }

  function onkeydown(event: KeyboardEvent) {
    // What is written here is no key of the window; but those given with Ctrl are.
    if (!event.ctrlKey && !event.metaKey) event.stopPropagation();
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      const points = said === null || said.trim() === told ? undefined : lengthRead(said, unit);
      if (points === null || !onfix(points)) {
        wrong = true;
        (event.currentTarget as HTMLInputElement).select();
        return;
      }
    } else if (event.key !== 'Escape') return;
    event.preventDefault();
    left();
    ondone();
  }
  function left() {
    said = null;
    wrong = false;
  }
</script>

<input
  type="text"
  autocomplete="off"
  aria-label={label}
  aria-invalid={wrong}
  value={said ?? told}
  style:width="{Math.max(8, told.length) + 1}ch"
  data-dial-value
  oninput={(event) => {
    said = event.currentTarget.value;
    wrong = false;
  }}
  {onfocus}
  {onmouseup}
  {onkeydown}
  onblur={left}
/>

<style>
  input {
    height: 24px;
    padding: 0 6px;
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--paper-sunken);
    color: var(--ink);
    font: inherit;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    text-align: center;
  }
  input:hover {
    border-color: var(--line-strong);
  }
  input:focus {
    border-color: var(--accent);
    background: var(--paper-raised);
    outline: none;
  }
  input[aria-invalid='true'] {
    border-color: var(--danger);
  }
</style>
