<script lang="ts">
  /**
   * The room of a list, the references or the files: the bar, the list under it, and what is said of
   * the one selected. Where the view is wide enough, that stands at the right, with a line that is
   * dragged; where it is not, it stands under the list, while something is selected. A file that is
   * read takes the place of what is said at the right, and that of the list where there is no right.
   * It goes by the width of the view and not of the window.
   */
  import { tick, untrack, type Snippet } from 'svelte';
  import { t } from '$lib/i18n';
  import { columns } from '$lib/references/columns.svelte';
  import Divider from '$lib/ui/Divider.svelte';

  interface Props {
    /** What the list is of, in words; and what stands beside it, where that does not say it itself. */
    label: string;
    aboutLabel?: string;
    /** Whether something is selected, and whether a file is read. */
    chosen: boolean;
    reading: boolean;
    /** The bar, told whether it is short of room for words on its button. */
    bar: Snippet<[boolean]>;
    /** The list, with what stands over it and under it. */
    rows: Snippet;
    /** What is said of the one selected, or the file that is read. */
    about: Snippet;
    /** Ends the reading, for Escape in the list as in the file. */
    onback: () => void;
  }

  let { label, aboutLabel, chosen, reading, bar, rows, about, onback }: Props = $props();

  /** Under this width the button of the bar is its icon alone; the style has the same. */
  const WORDS = 520;
  let width = $state(WORDS);
  let middle = $state<HTMLElement>();
  let under = $state<HTMLElement>();
  let beside = $state<HTMLElement>();

  // Where a file that is read has taken the place of the list, it takes the focus too, so that its
  // keys and Escape are its own. Beside the list the focus stays there, and goes from file to file;
  // it goes there where what was pressed went away as the file came.
  $effect(() => {
    if (!reading) return;
    untrack(() => {
      void tick().then(() => {
        if (under?.offsetHeight) {
          if (!document.activeElement || document.activeElement === document.body) focus();
          return;
        }
        const reader = beside?.querySelector<HTMLElement>('[data-reader]');
        (reader?.querySelector<HTMLElement>('[data-viewer-pages]') ?? reader)?.focus();
      });
    });
  });

  /** Escape in the list goes back from the file that is read beside it. */
  function onkeydown(event: KeyboardEvent) {
    if (!reading || event.key !== 'Escape' || event.defaultPrevented) return;
    if (document.querySelector('dialog[open], .menu')) return;
    event.preventDefault();
    event.stopPropagation();
    onback();
  }

  /** Puts the focus on the list. */
  export function focus() {
    middle?.querySelector<HTMLElement>('[role="listbox"]')?.focus();
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  {onkeydown}
  class="room"
  class:chosen
  class:reading
  style:--about="{reading ? columns.viewer : columns.detail}px"
>
  <section class="middle" aria-label={label} bind:this={middle} bind:clientWidth={width}>
    {@render bar(width < WORDS)}
    <div class="under" bind:this={under}>{@render rows()}</div>
  </section>
  <Divider
    label={t('library-resize-detail')}
    onmove={(dx) => (reading ? columns.moveViewer(dx) : columns.moveDetail(dx))}
    onreset={() => (reading ? columns.resetViewer() : columns.resetDetail())}
  />
  <svelte:element
    this={aboutLabel ? 'aside' : 'div'}
    class="detail"
    aria-label={aboutLabel}
    bind:this={beside}
  >
    {@render about()}
  </svelte:element>
</div>

<style>
  .room {
    display: grid;
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
    height: 100%;
    min-height: 0;
  }
  .middle,
  .under {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
  }
  .middle {
    container: middle / inline-size;
  }
  .under {
    flex: 1;
  }
  .detail {
    min-width: 0;
    min-height: 0;
    overflow-y: auto;
    background: var(--paper-raised);
  }
  @container middle (max-width: 519px) {
    .middle :global(header .split .button .text) {
      display: none;
    }
  }

  /* Where there is no room beside the list: under it, the lower half, or in its place. */
  @container view (max-width: 699px) {
    .room > :global(.divider),
    .room:not(.chosen, .reading) .detail,
    .reading .under {
      display: none;
    }
    .chosen {
      grid-template-rows: minmax(0, 1fr) minmax(0, 1fr);
    }
    .reading {
      grid-template-rows: auto minmax(0, 1fr);
    }
    .chosen:not(.reading) .detail {
      border-top: 1px solid var(--line-strong);
    }
    .detail > :global(.pane) {
      border-left: none;
    }
  }
  /* The column at the right is as wide as it was dragged to be, and gives way before the list does. */
  @container view (min-width: 700px) {
    .room {
      grid-template-columns: minmax(360px, 1fr) auto minmax(0, var(--about));
    }
  }
</style>
