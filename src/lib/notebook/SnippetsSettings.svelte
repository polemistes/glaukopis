<script lang="ts">
  /**
   * Snippets in the settings (`docs/plans/snippets-and-stacks.md`, *The
   * settings of Snippets, on every device*): the box that receives what is
   * collected outside the page of Snippets, and what the names of snippets
   * made without one begin with. Both are kept in the document of Snippets,
   * so that they are the same on every device, and set on the phone too.
   */
  import { onMount, untrack } from 'svelte';
  import { t } from '$lib/i18n';
  import Select from '$lib/ui/Select.svelte';
  import TextField from '$lib/ui/TextField.svelte';
  import { nameFor } from './model/names';
  import { theNotebook } from './open.svelte';
  import { boxName } from './page.svelte';

  onMount(() => {
    // Said in the section where it cannot be read.
    void theNotebook.open().catch(() => {});
  });

  const notebook = $derived(theNotebook.current);
  const boxes = $derived((notebook?.boxes ?? []).map((b) => ({ value: b.id, label: boxName(b) })));

  // What names begin with, as it is typed: kept when the field is left.
  let prefix = $state(untrack(() => theNotebook.current?.prefix ?? ''));
  let typing = false;
  $effect(() => {
    const now = notebook?.prefix ?? '';
    untrack(() => {
      if (!typing) prefix = now;
    });
  });

  function keepPrefix() {
    typing = false;
    notebook?.setPrefix(prefix);
    prefix = notebook?.prefix ?? prefix;
  }
</script>

{#if notebook}
  <div class="snippets" data-snippets-settings>
    <Select
      value={notebook.receiving}
      options={boxes}
      label={t('settings-snippets-receives')}
      onchange={(box) => notebook.receiveIn(box)}
    />
    <TextField
      bind:value={prefix}
      label={t('settings-snippets-prefix')}
      hint={nameFor(new Date(), prefix)}
      spellcheck="false"
      data-snippets-prefix
      oninput={() => (typing = true)}
      onblur={keepPrefix}
      onkeydown={(e: KeyboardEvent) => {
        if (e.key === 'Enter') keepPrefix();
      }}
    />
  </div>
{:else if theNotebook.failure}
  <p class="failure">{theNotebook.failure}</p>
{/if}

<style>
  .snippets {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px 24px;
  }
  .failure {
    color: var(--ink-3);
    font-size: var(--text-sm);
  }
  @media (max-width: 640px) {
    .snippets {
      grid-template-columns: 1fr;
    }
  }
</style>
