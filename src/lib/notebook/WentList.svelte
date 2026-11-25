<script lang="ts">
  /**
   * What became of a snippet or a stack: a line for each project and kind,
   * the project's name leading to where it went while the project is
   * there; of what became an element, the element's name after it
   * (`docs/plans/snippets-and-stacks.md`, stage 4).
   */
  import { t } from '$lib/i18n';
  import { projects } from '$lib/state/projects.svelte';
  import { router } from '$lib/state/router.svelte';
  import type { Went } from './model/types';
  import { wentLines } from './page.svelte';

  interface Props {
    went: Went[];
  }

  let { went }: Props = $props();

  const lines = $derived(wentLines(went, projects.list));

  const WENT_WORDS = {
    text: 'notebook-went-text',
    quotation: 'notebook-went-quotation',
    figure: 'notebook-went-figure',
    reference: 'notebook-went-reference',
    file: 'notebook-went-file',
    element: 'notebook-went-element',
  } as const;
</script>

{#if lines.length}
  <section class="went" aria-label={t('notebook-went')} data-note-went>
    {#each lines as line, i (i)}
      <p data-went={line.what}>
        {t('notebook-used-in')}
        {#if line.here && line.project}
          {@const project = line.project}
          <button
            type="button"
            class="link"
            onclick={() => router.go({ view: 'project', project, at: line.element })}
            >{line.name}</button
          >
        {:else}
          <span class="gone">{line.name}</span>
        {/if}
        <span class="what">· {t(WENT_WORDS[line.what])}</span>
        {#if line.called}<span class="called">· {line.called}</span>{/if}
      </p>
    {/each}
  </section>
{/if}

<style>
  .went {
    margin-top: 16px;
    font-size: var(--text-sm);
    color: var(--ink-3);
  }
  .went p {
    margin: 0 0 2px;
  }
  .link {
    padding: 0;
    border: none;
    background: none;
    color: var(--accent-strong);
    font: inherit;
    cursor: pointer;
  }
  .link:hover {
    text-decoration: underline;
  }
  .gone,
  .called {
    color: var(--ink-2);
  }
</style>
