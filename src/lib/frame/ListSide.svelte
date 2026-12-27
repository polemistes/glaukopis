<script lang="ts">
  /** A side of the window that shows a list: the references or the files. */
  import { onMount } from 'svelte';
  import type { ListSide } from '$lib/api/arrangement';
  import FilesView from '$lib/files/view/FilesView.svelte';
  import LibraryView from '$lib/library/LibraryView.svelte';
  import { sides } from '$lib/sides/sides.svelte';
  import { takeIfNowhere } from '$lib/ui/focus-kept';

  interface Props {
    spec: ListSide;
    /** How many sides are shown, and whether this one has the focus. */
    count: number;
    active: boolean;
    /** How much of the width it takes, of two. */
    grow: number;
  }

  let { spec = $bindable(), count, active, grow }: Props = $props();

  let el = $state<HTMLElement>();
  // The list has the keys as it is shown; where it is empty, the field that searches it.
  onMount(() => {
    if (!active) return;
    const frame = requestAnimationFrame(() =>
      takeIfNowhere(
        el?.querySelector<HTMLElement>('[role="listbox"]') ?? el?.querySelector('input'),
      ),
    );
    return () => cancelAnimationFrame(frame);
  });
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  bind:this={el}
  class="list-side"
  data-side-key={spec.key}
  data-list-side={spec.kind}
  data-window-part="view"
  style:flex-grow={grow}
  class:focused={count > 1 && active}
  onpointerdowncapture={() => sides.focus(spec.key)}
  onfocusin={() => sides.focus(spec.key)}
>
  {#if spec.kind === 'references'}
    <LibraryView bind:showing={spec.shown} focused={active} />
  {:else}
    <FilesView bind:showing={spec.shown} focused={active} />
  {/if}
</div>

<style>
  /* The bar of a list is as high as that of a document, so that their lines meet. */
  .list-side {
    --bar-h: 40px;
    flex: 1 1 0;
    min-width: 0;
    /* A row that is wider than a very narrow side does not lie over the side beside it. */
    overflow: hidden;
    min-height: 0;
    background: var(--paper);
  }
</style>
