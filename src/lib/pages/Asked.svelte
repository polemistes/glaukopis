<script lang="ts">
  /**
   * What is waited for, over the pages, as after *Tie* that a word in another text is pressed: in a few
   * words, with a way out. It stands there whether or not the panel beside the pages is shown.
   */
  import X from '@lucide/svelte/icons/x';

  interface Props {
    /** What is waited for, by which the scripts know it. */
    id: 'tie' | 'go-on' | 'colour';
    words: string;
    /** What the way out is called. */
    out: string;
    onout: () => void;
  }

  let { id, words, out, onout }: Props = $props();
</script>

<div class="asked" role="status" data-asked={id}>
  <span>{words}</span>
  <button type="button" aria-label={out} data-asked-out onclick={onout}>
    <X size={13} />
  </button>
</div>

<style>
  .asked {
    position: absolute;
    bottom: 18px;
    left: 50%;
    z-index: 3;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px 6px 14px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    box-shadow: var(--shadow-2);
    color: var(--ink);
    font-size: var(--text-sm);
    white-space: nowrap;
    transform: translateX(-50%);
  }
  button {
    display: inline-flex;
    padding: 4px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    cursor: pointer;
  }
  button:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
</style>
