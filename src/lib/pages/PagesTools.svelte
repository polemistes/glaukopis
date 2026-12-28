<script lang="ts">
  /**
   * What the bar of a side has while its pages are shown, in the place of
   * the writing tools: the page in view, which can be written in to go to
   * another; how large the pages are; one page or two beside each other; the
   * pages taken out into a window of their own;
   * what there is to know of the pages, where there is anything; whether
   * the pages are kept as they are (`keeping/`); and whether the panel stands
   * beside them (`panel/`). It reads the
   * view of the pages and acts on it. What the bar has no room for goes into
   * its menu More (`tuckedItems`, `frame/bar-fit.ts`). The window of the pages
   * has the same in its row (`window/PagesWindow.svelte`).
   */
  import type { Snippet } from 'svelte';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import Columns2 from '@lucide/svelte/icons/columns-2';
  import ListOrdered from '@lucide/svelte/icons/list-ordered';
  import Lock from '@lucide/svelte/icons/lock';
  import Minus from '@lucide/svelte/icons/minus';
  import PictureInPicture2 from '@lucide/svelte/icons/picture-in-picture-2';
  import Plus from '@lucide/svelte/icons/plus';
  import RectangleVertical from '@lucide/svelte/icons/rectangle-vertical';
  import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal';
  import SquareDashed from '@lucide/svelte/icons/square-dashed';
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
  import ZoomIn from '@lucide/svelte/icons/zoom-in';
  import { t } from '$lib/i18n';
  import { keysFor } from '$lib/shell/keys.svelte';
  import { settings } from '$lib/state/settings.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import Popover from '$lib/ui/Popover.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import { percent, ZOOMS } from '$lib/ui/zoom';
  import { pageAsked } from '$lib/ui/pages';
  import type PagesView from './PagesView.svelte';
  import type { Adds } from './adding/adding';
  import AddButton, { addItems } from './adding/AddButton.svelte';

  interface Props {
    /** The view of the pages, once it is there. */
    view: ReturnType<typeof PagesView> | undefined;
    /** Whether how many pages there are is left out. */
    narrow?: boolean;
    /**
     * What of it is in More: the choice of one page or two with the window, the steps of the zoom, whether the pages
     * are kept, Levels, Add, the panel, and how large the pages are.
     */
    tuck?: {
      two?: boolean;
      steps?: boolean;
      keep?: boolean;
      levels?: boolean;
      add?: boolean;
      panel?: boolean;
      zoom?: boolean;
    };
    /** Shows the pages in a window of their own; not there where they are in one. */
    onwindow?: () => void;
    /** What the bar has between these and the sign of what there is to know: undo, redo and Find. */
    middle?: Snippet;
  }

  let { view, narrow = false, tuck = {}, onwindow, middle }: Props = $props();

  const count = $derived(view?.pageCount() ?? 0);
  /** The writer deleted them all: one can be added. */
  const none = $derived(view?.hasNone() ?? false);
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
  /** Whether all pages are shown, small. */
  const all = $derived(view?.allShown() ?? false);
  /** Whether a document type is being chosen, in the place of the pages. */
  const types = $derived(view?.choosingShown() ?? false);
  /** Whether what each level does is shown beside the pages. */
  const levels = $derived(view?.levelsOpen() ?? false);
  /** Whether the panel stands beside the pages, with what can be done with what is taken. */
  const panel = $derived(view?.panelShown() ?? false);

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

  const zoomItems = (): MenuItem[] => [
    { label: t('pages-all'), checked: all, action: () => view?.showAll(true) },
    { kind: 'separator' },
    {
      label: t('pages-fit-width'),
      checked: !all && fitted,
      action: () => view?.zoomTo('width'),
    },
    {
      label: t('pages-whole'),
      checked: !all && zoom === 'page',
      action: () => view?.zoomTo('page'),
    },
    { kind: 'separator' },
    ...ZOOMS.map((z) => ({
      label: t('pages-percent', { percent: percent(z) }),
      checked: !all && at(z),
      action: () => view?.zoomTo(z),
    })),
  ];
  const zoomMenu = (event: MouseEvent) => openMenu(event.currentTarget as HTMLElement, zoomItems());

  // ---- the borders of all boxes, on the screen alone ----

  const borders = $derived(settings.value.pagesBorders);
  const showBorders = () => settings.set('pagesBorders', !borders);

  // ---- the pages kept ----

  const kept = $derived(view?.keptShown() ?? false);

  // ---- what there is to know ----

  let telling = $state<HTMLElement | null>(null);
  const remarks = $derived(view?.remarks() ?? []);
  const lines = $derived(remarks.length);
  $effect(() => {
    if (!lines) telling = null;
  });

  function toPage(n: number) {
    telling = null;
    view?.toPage(n);
    view?.focus();
  }

  // ---- what is added, and what stands beside the pages ----

  const adds = $derived({
    bare: none,
    pages: () => view?.pagesToAdd() ?? [],
    onadd: (added: Adds | null) => view?.add(added),
  });
  const showLevels = () => view?.showLevels(!levels);
  /** Not where there is no page, all of them are shown, or a type is chosen among. */
  const panelless = $derived((!count && !none) || all || types);
  const showPanel = () => view?.showPanel(!panel);

  /** What of it the bar has no room for, for its menu More: what stands before undo, redo and Find in the bar, and what after. */
  export function tuckedItems(where: 'before' | 'after'): MenuItem[] {
    if (where === 'after')
      return [
        ...(tuck.levels
          ? [
              {
                label: t('levels-title'),
                icon: ListOrdered,
                checked: levels,
                disabled: !count,
                action: showLevels,
              },
            ]
          : []),
        ...(tuck.add
          ? [
              {
                kind: 'submenu' as const,
                label: t('pages-add'),
                icon: Plus,
                disabled: !count && !none,
                items: addItems(adds),
              },
            ]
          : []),
        ...(tuck.keep
          ? [
              {
                label: t('pages-keep'),
                icon: Lock,
                checked: kept,
                disabled: !count,
                action: () => view?.setKept(!kept),
              },
            ]
          : []),
        ...(tuck.panel
          ? [
              {
                label: t('doing-panel'),
                icon: SlidersHorizontal,
                checked: panel,
                disabled: panelless,
                action: showPanel,
              },
            ]
          : []),
      ];
    return [
      ...(tuck.zoom
        ? [
            {
              kind: 'submenu' as const,
              label: t('pages-zoom'),
              icon: ZoomIn,
              disabled: !count,
              items: zoomItems(),
            },
          ]
        : []),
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
      ...(tuck.two
        ? [{ label: t('pages-borders'), icon: SquareDashed, checked: borders, action: showBorders }]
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

  {#if !tuck.zoom}
    <span class="rule" role="separator"></span>
  {/if}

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
  {#if !tuck.zoom}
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
      <span>{all ? t('pages-all') : t('pages-percent', { percent: percent(factor) })}</span>
      <ChevronDown size={12} />
    </button>
  {/if}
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

  {#if !tuck.two}
    <span class="rule" role="separator"></span>
    <IconButton
      label={t('pages-borders')}
      size="sm"
      active={borders}
      disabled={!count}
      data-pages-borders={borders ? 'on' : 'off'}
      onclick={showBorders}
    >
      <SquareDashed size={15} />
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

  <!-- Its place is kept where there is nothing to know, so that what stands after it is never moved. -->
  {#if !tuck.zoom}
    <span class="rule" class:none={!lines} role="separator"></span>
  {/if}
  <span class="place" class:close={tuck.zoom}>
    {#if lines}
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
  </span>

  {#if !tuck.add}
    <span class="rule" role="separator"></span>
  {/if}
  {#if !tuck.levels}
    <button
      type="button"
      class="levels"
      class:on={levels}
      aria-pressed={levels}
      aria-label={t('levels-title')}
      disabled={!count}
      data-pages-levels={levels ? 'on' : 'off'}
      use:tooltip={narrow ? { text: t('levels-title'), side: 'bottom' } : null}
      onclick={showLevels}
    >
      <ListOrdered size={14} />
      {#if !narrow}<span>{t('levels-title')}</span>{/if}
    </button>
  {/if}
  {#if !tuck.add}
    <AddButton adding={view?.adding() ?? null} disabled={!count && !none} {narrow} {...adds} />
  {/if}

  {#if !tuck.keep}
    <span class="rule" role="separator"></span>
    <button
      type="button"
      class="keep"
      role="switch"
      aria-checked={kept}
      aria-label={t('pages-keep')}
      disabled={!count}
      data-pages-keep={kept ? 'on' : 'off'}
      use:tooltip={narrow ? { text: t('pages-keep'), side: 'bottom' } : null}
      onclick={() => view?.setKept(!kept)}
    >
      <Lock size={14} />
      {#if !narrow}<span>{t('pages-keep')}</span>{/if}
      <span class="track" class:on={kept} aria-hidden="true"><span class="knob"></span></span>
    </button>
  {/if}

  {#if !tuck.panel}
    <span class="rule" role="separator"></span>
    <IconButton
      label={t('doing-panel')}
      size="sm"
      active={panel}
      disabled={panelless}
      data-pages-panel={panel ? 'on' : 'off'}
      onclick={showPanel}
    >
      <SlidersHorizontal size={15} />
    </IconButton>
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
    {#each remarks as { page, words, choices }}
      {#if page}<button type="button" onclick={() => toPage(page)}>{words}</button>
      {:else if choices}
        <div class="chosen" data-pages-choices>
          <p>{words}</p>
          <span>
            {#each choices as { label, run, menu }}
              <button
                type="button"
                class="choice"
                aria-haspopup={menu ? 'menu' : undefined}
                onclick={(event) => run(event.currentTarget)}
                >{label}{#if menu}<ChevronDown size={12} aria-hidden="true" />{/if}</button
              >
            {/each}
          </span>
        </div>
      {:else}<p>{words}</p>{/if}
    {/each}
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
  /* As wide as the sign is with a number of two figures. */
  .place {
    flex: none;
    min-width: calc(27px + 2ch);
    font-variant-numeric: tabular-nums;
  }
  .place.close {
    min-width: calc(21px + 1ch);
  }
  .place.close .trouble {
    padding: 0 2px;
  }
  .levels {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 24px;
    padding: 0 6px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    font: inherit;
    white-space: nowrap;
    cursor: pointer;
  }
  .levels:hover:not(:disabled) {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .levels.on {
    background: var(--accent-soft);
    color: var(--accent-strong);
  }
  .levels:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .keep {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 24px;
    padding: 0 6px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    font: inherit;
    white-space: nowrap;
    cursor: pointer;
  }
  .keep:hover:not(:disabled) {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .keep:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .keep:focus-visible {
    box-shadow: 0 0 0 2px var(--focus-ring);
    outline: none;
  }
  .track {
    position: relative;
    flex: none;
    width: 28px;
    height: 16px;
    border-radius: 8px;
    background: var(--line-strong);
    transition: background var(--fast) var(--ease);
  }
  .track.on {
    background: var(--accent);
  }
  .knob {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--paper-raised);
    transition: transform var(--fast) var(--ease);
  }
  .track.on .knob {
    transform: translateX(12px);
  }
  .rule {
    flex: none;
    width: 1px;
    height: 16px;
    margin: 0 4px;
    background: var(--line);
  }
  .rule.none {
    visibility: hidden;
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
  /* What can be chosen of a line, under it. */
  .chosen span {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: 0 8px 5px;
  }
  .told .choice {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 2px 8px;
    border: 1px solid var(--line);
    color: var(--ink);
  }
</style>
