<script lang="ts">
  /**
   * What the bar of a side has while its pages are shown, in the place of
   * the writing tools: the page in view, which can be written in to go to
   * another; how large the pages are; one page or two beside each other; the
   * pages taken out into a window of their own; and
   * what there is to know of the pages, where there is anything. It reads the
   * view of the pages and acts on it. What the bar has no room for goes into
   * its menu More (`tuckedItems`, `project/bar-fit.ts`). The window of the pages
   * has the same in its row (`window/PagesWindow.svelte`).
   */
  import type { Snippet } from 'svelte';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import Columns2 from '@lucide/svelte/icons/columns-2';
  import Minus from '@lucide/svelte/icons/minus';
  import PictureInPicture2 from '@lucide/svelte/icons/picture-in-picture-2';
  import Plus from '@lucide/svelte/icons/plus';
  import RectangleVertical from '@lucide/svelte/icons/rectangle-vertical';
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
  import { t } from '$lib/i18n';
  import { keysFor } from '$lib/shell/keys.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import Popover from '$lib/ui/Popover.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import { percent, ZOOMS } from '$lib/ui/zoom';
  import { pageAsked } from '$lib/viewer/pages';
  import type PagesView from './PagesView.svelte';

  interface Props {
    /** The view of the pages, once it is there. */
    view: ReturnType<typeof PagesView> | undefined;
    /** Whether how many pages there are is left out. */
    narrow?: boolean;
    /** What of it is in More: the choice of one page or two with the window, and the steps of the zoom. */
    tuck?: { two?: boolean; steps?: boolean };
    /** Shows the pages in a window of their own; not there where they are in one. */
    onwindow?: () => void;
    /** What the bar has between these and the sign of what there is to know: undo, redo and Find. */
    middle?: Snippet;
  }

  let { view, narrow = false, tuck = {}, onwindow, middle }: Props = $props();

  const count = $derived(view?.pageCount() ?? 0);
  const page = $derived(view?.pageNow() ?? 0);
  const labels = $derived(view?.labels() ?? []);
  /** A page by its number as it is printed, or its count where it has none. */
  const called = (n: number) => labels[n - 1] || String(n);
  /** How many letters the longest number has, so that the bar does not move as one reads. */
  const letters = $derived(
    labels.reduce((most, l) => Math.max(most, l.length), String(count).length),
  );
  const zoom = $derived(view?.zoomChosen() ?? null);
  const factor = $derived(view?.factor() ?? 1);
  const two = $derived(view?.twoShown() ?? null);

  // ---- the page ----

  /** What is written in the field, while it is written in. */
  let said = $state<string | null>(null);

  function go(event: SubmitEvent) {
    event.preventDefault();
    const n = said === null ? null : pageAsked(said, labels);
    if (n) view?.toPage(n);
    said = null;
    view?.focus();
  }

  /** The press that gives the field the cursor leaves all of it chosen: letting go does not take that away. */
  let entered = false;
  function onfocus(event: FocusEvent) {
    said = called(page);
    entered = true;
    const field = event.currentTarget as HTMLInputElement;
    queueMicrotask(() => field.select());
  }
  function onmouseup(event: MouseEvent) {
    if (entered) event.preventDefault();
    entered = false;
  }
  function onkeydown(event: KeyboardEvent) {
    // What is written here is no key of the window; but those given with Ctrl are.
    if (!event.ctrlKey && !event.metaKey) event.stopPropagation();
    if (event.key !== 'Escape') return;
    event.preventDefault();
    said = null;
    view?.focus();
  }

  // ---- the zoom ----

  /** Whether the pages are as wide as the view: chosen, or so because there is no room for them as on paper. */
  const fitted = $derived(zoom === 'width' || (zoom === null && factor < 0.995));
  const at = (z: number) => zoom === z || (zoom === null && !fitted && z === 1);

  function zoomMenu(event: MouseEvent) {
    openMenu(event.currentTarget as HTMLElement, [
      { label: t('pages-fit-width'), checked: fitted, action: () => view?.zoomTo('width') },
      { label: t('pages-whole'), checked: zoom === 'page', action: () => view?.zoomTo('page') },
      { kind: 'separator' },
      ...ZOOMS.map((z) => ({
        label: t('pages-percent', { percent: percent(z) }),
        checked: at(z),
        action: () => view?.zoomTo(z),
      })),
    ]);
  }

  // ---- what there is to know ----

  let telling = $state<HTMLElement | null>(null);
  const trouble = $derived(view?.trouble() ?? []);
  /** Said of a page, and in its order. */
  const ofPages = $derived(
    trouble
      .filter((x) => x.kind === 'picture' || x.kind === 'over')
      .sort((a, b) => a.page - b.page)
      .map((x) => ({
        page: x.page,
        words:
          x.kind === 'picture'
            ? x.name
              ? t('pages-picture-gone', { page: called(x.page), name: x.name })
              : t('pages-picture-gone-nameless', { page: called(x.page) })
            : t('pages-too-much', { page: called(x.page), box: x.box }),
      })),
  );
  const works = $derived(trouble.filter((x) => x.kind === 'work').length);
  const saidOf = $derived(trouble.flatMap((x) => (x.kind === 'said' ? [x.words] : [])));
  /** How many lines of it there are to read: the works that are not known are one. */
  const lines = $derived(ofPages.length + (works ? 1 : 0) + saidOf.length);
  $effect(() => {
    if (!lines) telling = null;
  });

  function toPage(n: number) {
    telling = null;
    view?.toPage(n);
    view?.focus();
  }

  /** What of it the bar has no room for, for its menu More. */
  export function tuckedItems(): MenuItem[] {
    return [
      ...(tuck.steps
        ? [
            {
              label: t('pages-larger'),
              icon: Plus,
              shortcut: keysFor('pages-zoom-in'),
              disabled: !count,
              action: () => view?.zoomBy(1),
            },
            {
              label: t('pages-smaller'),
              icon: Minus,
              shortcut: keysFor('pages-zoom-out'),
              disabled: !count,
              action: () => view?.zoomBy(-1),
            },
          ]
        : []),
      ...(tuck.two && two !== null
        ? [
            {
              label: t('pages-one'),
              icon: RectangleVertical,
              checked: !two,
              action: () => view?.setTwo(false),
            },
            {
              label: t('pages-two'),
              icon: Columns2,
              checked: two,
              action: () => view?.setTwo(true),
            },
          ]
        : []),
      ...(tuck.two && onwindow
        ? [{ label: t('pages-window'), icon: PictureInPicture2, action: onwindow }]
        : []),
    ];
  }
</script>

<!-- A press on a button leaves the focus where it is, in the pages, so that their keys go on. -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div
  class="tools"
  role="group"
  aria-label={t('pages-title')}
  data-pages-tools
  onmousedown={(e) => {
    if (!(e.target instanceof HTMLInputElement)) e.preventDefault();
  }}
>
  <form class="where" onsubmit={go}>
    <input
      type="text"
      autocomplete="off"
      aria-label={t('pages-go-to')}
      disabled={!count}
      value={said ?? (count ? called(page) : '')}
      style:width="{Math.max(2, letters) + 1.5}ch"
      data-pages-go
      data-page-now={page}
      use:tooltip={{ text: t('pages-go-to'), side: 'bottom' }}
      oninput={(e) => (said = e.currentTarget.value)}
      {onfocus}
      {onmouseup}
      {onkeydown}
      onblur={() => (said = null)}
    />
    {#if !narrow && count}
      <span class="of" data-pages-count>{t('pages-of', { count })}</span>
    {/if}
  </form>

  <span class="rule" role="separator"></span>

  {#if !tuck.steps}
    <IconButton
      label={t('pages-smaller')}
      shortcut={keysFor('pages-zoom-out')}
      size="sm"
      disabled={!count}
      data-pages-smaller
      onclick={() => view?.zoomBy(-1)}
    >
      <Minus size={14} />
    </IconButton>
  {/if}
  <button
    type="button"
    class="zoom"
    aria-haspopup="menu"
    aria-label={t('pages-zoom')}
    disabled={!count}
    data-pages-zoom
    use:tooltip={{ text: t('pages-zoom'), side: 'bottom' }}
    onclick={zoomMenu}
  >
    <span>{t('pages-percent', { percent: percent(factor) })}</span>
    <ChevronDown size={12} />
  </button>
  {#if !tuck.steps}
    <IconButton
      label={t('pages-larger')}
      shortcut={keysFor('pages-zoom-in')}
      size="sm"
      disabled={!count}
      data-pages-larger
      onclick={() => view?.zoomBy(1)}
    >
      <Plus size={14} />
    </IconButton>
  {/if}

  {#if !tuck.two && two !== null}
    <span class="rule" role="separator"></span>
    <IconButton
      label={t('pages-one')}
      size="sm"
      active={!two}
      data-pages-one
      onclick={() => view?.setTwo(false)}
    >
      <RectangleVertical size={15} />
    </IconButton>
    <IconButton
      label={t('pages-two')}
      size="sm"
      active={two}
      data-pages-two
      onclick={() => view?.setTwo(true)}
    >
      <Columns2 size={15} />
    </IconButton>
  {/if}

  {#if !tuck.two && onwindow}
    <span class="rule" role="separator"></span>
    <IconButton label={t('pages-window')} size="sm" data-pages-window onclick={onwindow}>
      <PictureInPicture2 size={15} />
    </IconButton>
  {/if}

  {#if middle}
    <span class="rule" role="separator"></span>
    {@render middle()}
  {/if}

  {#if lines}
    <span class="rule" role="separator"></span>
    <button
      type="button"
      class="trouble"
      aria-haspopup="dialog"
      aria-label={t('pages-trouble', { count: lines })}
      data-pages-trouble={lines}
      use:tooltip={{ text: t('pages-trouble', { count: lines }), side: 'bottom' }}
      onclick={(e) => (telling = e.currentTarget)}
    >
      <TriangleAlert size={14} />
      <span>{lines}</span>
    </button>
  {/if}
</div>

<Popover
  open={!!telling}
  anchor={telling}
  width={340}
  label={t('pages-trouble', { count: lines })}
  onclose={() => (telling = null)}
>
  <div class="told" data-pages-told>
    {#each ofPages as one}
      <button type="button" onclick={() => toPage(one.page)}>{one.words}</button>
    {/each}
    {#if works}<p>{t('pages-works-gone', { count: works })}</p>{/if}
    {#each saidOf as words}<p>{words}</p>{/each}
  </div>
</Popover>

<style>
  .tools {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    font-size: var(--text-sm);
    color: var(--ink-2);
  }
  .where {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  /* A number to read, and a field once it is pressed. */
  .where input {
    height: 24px;
    padding: 0 4px;
    border: 1px solid transparent;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink);
    font: inherit;
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  .where input:hover:not(:disabled) {
    border-color: var(--line);
  }
  .where input:focus {
    border-color: var(--accent);
    background: var(--paper-raised);
    outline: none;
  }
  .zoom,
  .trouble {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    height: 24px;
    padding: 0 5px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    font: inherit;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    cursor: pointer;
  }
  /* As wide for 75 % as for 100 %. */
  .zoom {
    min-width: 60px;
  }
  .zoom:hover:not(:disabled),
  .trouble:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .zoom:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .rule {
    flex: none;
    width: 1px;
    height: 16px;
    margin: 0 4px;
    background: var(--line);
  }
  .told {
    display: flex;
    flex-direction: column;
    max-height: 60vh;
    padding: 6px;
    overflow-y: auto;
    font-size: var(--text-sm);
    line-height: 1.45;
  }
  .told button,
  .told p {
    margin: 0;
    padding: 5px 8px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink);
    font: inherit;
    text-align: left;
    overflow-wrap: anywhere;
  }
  .told p {
    color: var(--ink-2);
    user-select: text;
  }
  .told button {
    cursor: pointer;
  }
  .told button:hover,
  .told button:focus-visible {
    background: var(--accent-soft);
    outline: none;
  }
</style>
