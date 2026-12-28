<script lang="ts">
  /**
   * A field in a form of settings. What is written in it is told when it is done with, by Enter or by going from it, and
   * is then shown as it is kept. What cannot be read is marked, and stays to be mended.
   */
  import { tick } from 'svelte';
  import type { HTMLInputAttributes } from 'svelte/elements';

  interface Props extends Omit<HTMLInputAttributes, 'value' | 'onchange'> {
    value: string;
    /** What was written; false where it cannot be read. */
    onsay: (written: string) => boolean | void;
    /** It is a number, or as short as one. */
    short?: boolean;
    /** Each letter of it counts. */
    literal?: boolean;
    el?: HTMLInputElement;
  }

  let { value, onsay, short = false, literal = false, el = $bindable(), ...rest }: Props = $props();

  let wrong = $state(false);
  // What is another meanwhile, as by an undo, is no fault.
  $effect(() => {
    void value;
    wrong = false;
  });

  function onchange(event: Event) {
    const field = event.currentTarget as HTMLInputElement;
    wrong = onsay(field.value) === false;
    // Where it comes to what it was, nothing else would show it so.
    if (!wrong) void tick().then(() => (field.value = value));
  }
</script>

<input
  bind:this={el}
  {value}
  class:short
  class:literal
  class:invalid={wrong}
  aria-invalid={wrong || undefined}
  autocomplete="off"
  spellcheck={literal || short ? 'false' : undefined}
  {onchange}
  {...rest}
/>
