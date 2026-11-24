<script lang="ts">
  /**
   * A stack opened, on the phone (stage 2 of `docs/plans/snippets-and-stacks.md`):
   * at the top the row with Back and the stack's name, and under it what the
   * stack holds in its order, as the list shows snippets: its snippets, then
   * the stacks in it, each a row that opens them in the same way. Back
   * leads out, to the list or to the stack it lies in. Nothing is changed here.
   * Where the stack is there no more, taken apart or deleted on another
   * device, the place goes back.
   */
  import { tick, untrack } from 'svelte';
  import Layers from '@lucide/svelte/icons/layers';
  import { t } from '$lib/i18n';
  import type { Notebook } from '$lib/notebook/model/notebook.svelte';
  import EmptyState from '$lib/ui/EmptyState.svelte';
  import { places } from './places.svelte';
  import { holdingOf, stackName } from './rows';
  import SnippetRows from './SnippetRows.svelte';
  import TopBar from './TopBar.svelte';

  let { notebook, id }: { notebook: Notebook; id: string } = $props();

  const stack = $derived(notebook.stacks.get(id));
  const items = $derived(stack ? holdingOf(notebook, stack) : []);

  // Where the stack is there no more, the place goes up: once, and only
  // where it is the place shown, so that nothing else is left.
  $effect(() => {
    if (!stack) untrack(() => void leave());
  });

  async function leave() {
    await tick();
    const at = places.current;
    if (at.at === 'stack' && at.stack === id) places.up();
  }
</script>

<section class="place" data-phone-stack={id}>
  <TopBar back title={stack ? stackName(stack) : ''} />

  {#if !stack}
    <div class="centre"></div>
  {:else if !items.length}
    <div class="centre" data-phone-empty="stack-empty">
      <EmptyState icon={Layers} title={t('phone-stack-empty')} />
    </div>
  {:else}
    <SnippetRows {notebook} {items} keep={id} />
  {/if}
</section>

<style>
  .place {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
  }
  .centre {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 var(--phone-gutter, 16px);
  }
</style>
