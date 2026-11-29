<script lang="ts">
  /**
   * Where an element came from, in a window of its own (record 0142): *From*,
   * its sources, each as the window of a source of Snippets says it; and
   * *About*, what is known of how it came. Nothing here is printed.
   */
  import { t } from '$lib/i18n';
  import { aboutWords } from '$lib/notebook/page.svelte';
  import { sourceLines } from '$lib/notebook/sources';
  import Dialog from '$lib/ui/Dialog.svelte';
  import { elementFrom } from './from.svelte';

  const shown = $derived(elementFrom.current);
  const node = $derived(shown ? shown.project.node(shown.id) : null);
  const sources = $derived(shown && node ? shown.project.sourcesOf(shown.id) : []);
  const about = $derived(node ? aboutWords(node.about) : []);
</script>

{#if shown && node}
  <Dialog
    open
    title={t('project-from-title', { name: node.title || t('project-untitled') })}
    width={460}
    onclose={() => elementFrom.close()}
  >
    <div class="from" data-element-from>
      {#if sources.length}
        <h4>{t('notebook-from')}</h4>
        {#each sources as source (source.id)}
          <dl class="source" data-source={source.sort}>
            {#each sourceLines(source) as line, i (i)}
              <dt>{line.name}</dt>
              <dd class="selectable">{line.value}</dd>
            {/each}
          </dl>
        {/each}
      {/if}
      {#if about.length}
        <h4>{t('notebook-about')}</h4>
        <dl class="about" data-about>
          {#each about as line, i (i)}
            <dt>{line.name}</dt>
            <dd class="selectable">{line.value}</dd>
          {/each}
        </dl>
      {/if}
    </div>
  </Dialog>
{/if}

<style>
  .from {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  h4 {
    margin: 6px 0 0;
    font-size: var(--text-xs);
    font-weight: 500;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  dl {
    display: grid;
    grid-template-columns: minmax(80px, auto) minmax(0, 1fr);
    gap: 3px 12px;
    margin: 0;
    padding: 8px 10px;
    border: 1px solid var(--line);
    border-radius: var(--radius-m);
  }
  dt {
    color: var(--ink-3);
  }
  dd {
    margin: 0;
    overflow-wrap: anywhere;
  }
</style>
