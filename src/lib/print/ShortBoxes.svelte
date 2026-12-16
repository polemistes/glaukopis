<!--
  The boxes of a document's pages that do not show all that is in them, and
  what stands past the foot of its page, a line each, by what they contain
  and their page (`short.ts`): said where a
  PDF is made of the pages and where they are printed, before either is
  done. A line takes the writer to its box, where the pages can be shown.
-->
<script lang="ts">
  import type { Found, PageOf } from '$lib/api/pages';
  import type { Project } from '$lib/project/model/project.svelte';
  import { foundOf, shortKey, shortWords, type Short } from './short';

  interface Props {
    project: Project;
    pages: readonly PageOf[];
    called: Readonly<Record<string, string>>;
    short: readonly Short[];
    /** Takes the writer to a box; nothing where the pages cannot be shown. */
    ongo?: (found: Found) => void;
  }

  let { project, pages, called, short, ongo }: Props = $props();

  const lines = $derived(
    short.map((one) => ({
      key: shortKey(one),
      words: shortWords({ project, pages, called }, one),
      found: foundOf(one, pages),
    })),
  );
</script>

{#if lines.length}
  <ul class="short" data-short>
    {#each lines as line (line.key)}
      <li>
        {#if ongo}
          <button type="button" onclick={() => ongo(line.found)}>{line.words}</button>
        {:else}
          {line.words}
        {/if}
      </li>
    {/each}
  </ul>
{/if}

<style>
  .short {
    display: flex;
    flex-direction: column;
    gap: 2px;
    max-height: 9.5em;
    overflow: auto;
    margin: 2px 0 0;
    padding: 0;
    list-style: none;
    color: var(--warn);
    font-size: var(--text-sm);
    line-height: 1.4;
  }
  .short button {
    padding: 1px 0;
    border: none;
    background: none;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .short button:hover {
    text-decoration: underline;
  }
</style>
