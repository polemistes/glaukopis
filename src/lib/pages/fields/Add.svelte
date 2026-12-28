<script lang="ts">
  /** The button at the foot of a list that adds one more to it. */
  import Plus from '@lucide/svelte/icons/plus';

  interface Props {
    label: string;
    disabled?: boolean;
    /** It opens a menu of what can be added. */
    menu?: boolean;
    onclick: (event: MouseEvent) => void;
    el?: HTMLButtonElement;
  }

  let { label, disabled = false, menu = false, onclick, el = $bindable() }: Props = $props();
</script>

<button
  bind:this={el}
  type="button"
  aria-haspopup={menu ? 'menu' : undefined}
  data-add={menu ? 'menu' : ''}
  {disabled}
  {onclick}
>
  <Plus size={14} aria-hidden="true" />{label}
</button>

<style>
  button {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 26px;
    margin: 3px 0 0 -6px;
    padding: 0 8px 0 6px;
    border: none;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--text-sm);
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.4;
    cursor: default;
  }
  @media (hover: hover) {
    button:hover:not(:disabled) {
      background: var(--paper-hover);
      color: var(--ink);
    }
  }
</style>
