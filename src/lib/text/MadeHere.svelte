<script lang="ts">
  /**
   * What the program prints in a half title, a title block or a contents, seen
   * where the text is written: line by line as on the pages, but for the numbers
   * of these. It is not written in. A press on it leads to where it is said: the
   * name in the text that a line of a contents tells of, and Document properties
   * of what the title is of.
   */
  import type { MadeLine } from '$lib/api/design';

  interface Props {
    lines: readonly MadeLine[];
    /** Goes to an element that a line tells of. */
    ongo: (element: string) => void;
    /** Opens where the title and the rest of it are said. */
    onabout: () => void;
  }

  let { lines, ongo, onabout }: Props = $props();
</script>

<div class="made" data-made>
  {#each lines as { words, level, element }, i (i)}
    <button
      type="button"
      tabindex="-1"
      style:--in={Math.max(0, level - 1)}
      onmousedown={(event) => event.preventDefault()}
      onclick={() => (element ? ongo(element) : onabout())}>{words}</button
    >
  {/each}
</div>

<style>
  .made {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding: 2px 0 6px;
  }
  button {
    max-width: 100%;
    padding: 0 0 0 calc(var(--in) * 1.4em);
    border: none;
    background: none;
    color: var(--ink-4);
    font-family: var(--font-editor, var(--font-text));
    font-size: calc(var(--text-size, 17px) * 0.88);
    line-height: 1.5;
    text-align: start;
    white-space: pre-line;
    overflow-wrap: anywhere;
    cursor: pointer;
  }
  @media (hover: hover) {
    button:hover {
      color: var(--ink-3);
    }
  }
</style>
