<script lang="ts">
  /**
   * All pages of a document, small, in rows: chosen where the zoom is chosen,
   * over the pages as they are read, which stay where they were under it. Those
   * that face each other stand together, as many as the width holds, in groups
   * by what they are of (`grouped.ts`), with the same groups at the left as a
   * list, and over that a field in which a page is found by its number or by
   * words of its text (`finding.ts`). A dot under a page says that something
   * adjusted by hand acts on it, a triangle that something there is to be
   * looked at; over the pages, *All*, *Adjusted by hand* and *Look at these*
   * show only those.
   *
   * A page pressed is gone to: the pages are read again as they were, at it.
   * Its menu, from the three dots at it or its own, has what can be done with it
   * (`doing/actions.ts`), and leads to its design; a page that can be moved
   * is dragged to another place among its pages (`moving.ts`), a line showing
   * where, and the tab under it says that it can (`row/Tab.svelte`). The arrows go from page to page, and with Alt they
   * move one before the one before it, or after the one after it. Only what is in view is drawn, and its pictures asked for.
   */
  import { flushSync, onDestroy, onMount, tick, untrack } from 'svelte';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import Search from '@lucide/svelte/icons/search';
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
  import type { Found, Laying } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import type { Project } from '$lib/project/model/project.svelte';
  import type { Match } from '$lib/search/searching';
  import { testHook } from '$lib/shell/testing';
  import { openContextMenu, openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { drawn } from '../drawn';
  import Folds from '../Folds.svelte';
  import { layPage } from '../laying';
  import type { Pages } from '../pages.svelte';
  import { pageName } from '../told';
  import { asked, spotOf, wordsIn } from './finding';
  import {
    adjustedOn,
    groupsOf,
    headed,
    showing,
    toLookAt,
    type Group,
    type Showing,
  } from './grouped';
  import {
    HEIGHT,
    HEIGHTS,
    layAll,
    fromBy,
    middleOf,
    nearest,
    ROOM,
    scrolledTo,
    seenOf,
    slotsOf,
    topOf,
    type InMiddle,
    type Slot,
  } from './layout';
  import { moveBy, seenAs } from '../row/row';
  import Tab from '../row/Tab.svelte';
  import { movedOf, placesFor, type Moved } from './moving';

  interface Props {
    project: Project;
    /** The document: the element whose branch it is. */
    at: string;
    /** What the pages are made under. */
    key: string;
    pages: Pages;
    /** The page that was read when they were all shown, which is marked. */
    current: number;
    /** A page is gone to, with where words were found on it. */
    onopen: (page: number, found?: Found) => void;
    /** What can be done with a page, by its number. */
    items: (page: number) => MenuItem[];
    /** The pages are read again as they were. */
    onclose: () => void;
  }

  let { project, at, key, pages, current, items, onopen, onclose }: Props = $props();

  // ---- the groups ----

  const groups = $derived(
    groupsOf({ project, at, pages: pages.pages, called: pages.called, boxed: pages.boxed }),
  );
  const look = $derived(toLookAt(pages.trouble));
  let shown = $state<Showing>('all');
  const shownGroups = $derived(showing(groups, pages.pages, look, shown));
  const anyHeaded = $derived(groups.some(headed));
  /** How wide all of it is: the list stands beside the pages where there is room for both. */
  let wide = $state(0);
  const besideList = $derived(anyHeaded && wide >= 600);

  /** What a group is called over its pages, and in the list. */
  function nameOf(group: Group): string {
    switch (group.of.kind) {
      case 'element':
        return group.of.name;
      case 'laid':
        return t('pages-all-laid');
      case 'rest':
        return t('pages-all-rest');
      default:
        return '';
    }
  }
  /** What is said beside that: which pages are laid by hand, and what stands on those not placed yet. */
  function besideOf(group: Group): string {
    if (group.of.kind === 'rest') return group.of.names.join(', ');
    if (group.of.kind !== 'laid') return '';
    const { first, last } = group.of;
    return first === last
      ? t('pages-all-page', { page: called(first) })
      : t('pages-all-from-to', { first: called(first), last: called(last) });
  }
  const called = (n: number) => pageName(pages.pages, n);

  // ---- where they stand ----

  let high = $state(HEIGHT);
  let scroller = $state<HTMLDivElement>();
  let room = $state.raw({ width: 0, height: 0 });
  let scrolled = $state(0);

  const laid = $derived(
    layAll(
      shownGroups.map((group) => ({ pages: group.pages, headed: headed(group) })),
      pages.pages,
      pages.sides,
      HEIGHTS[high],
      room.width,
    ),
  );
  const seen = $derived(seenOf(laid, scrolled, scrolled + room.height, room.height / 4));
  /** The page that is marked: the one that was read, gone to, found or laid last. */
  let marked = $state(untrack(() => current));
  /** The page that has the keys: that, or the first where it is not among those that are shown. */
  const keyed = $derived(laid.at.has(marked) ? marked : (laid.placed[0]?.n ?? 0));
  const drawnNow = $derived.by(() => {
    // The one with the keys is there wherever it is, so that it does not lose them as the pages are scrolled.
    const all = new Set(seen.near);
    const own = laid.at.get(keyed);
    if (own !== undefined) all.add(own);
    return [...all].map((i) => laid.placed[i]);
  });
  const headingsNow = $derived(
    laid.headings.filter(
      (h) => h.y + ROOM.heading >= scrolled - room.height && h.y <= scrolled + 2 * room.height,
    ),
  );

  // The pictures of those in view are asked for first, then those near them.
  $effect(() => {
    const view = seen.view.map((i) => laid.placed[i].n);
    const near = seen.near.map((i) => laid.placed[i].n);
    untrack(() => pages.look(view, near));
  });

  /** What is in the middle of the view, as the reader scrolled it last, and stays there while anything else changes. */
  let middle: InMiddle | null = null;
  /** Where the view was put so: a scroll to there is not the reader's. */
  let put = -1;
  /** Does what changes how the pages lie, and leaves the page in the middle there. */
  function keepingMiddle(change: () => void) {
    middle ??= middleOf(laid, scrolled, room.height, marked);
    change();
    flushSync();
    const to = middle && scrolledTo(laid, middle, room.height);
    if (!scroller || to === null) return;
    scroller.scrollTop = to;
    scrolled = put = scroller.scrollTop;
  }
  function onscroll() {
    scrolled = scroller?.scrollTop ?? 0;
    if (Math.abs(scrolled - put) >= 1) middle = null;
    put = -1;
  }

  function measure() {
    const [width, height] = [scroller?.clientWidth ?? 0, scroller?.clientHeight ?? 0];
    if (!width || !height || (width === room.width && height === room.height)) return;
    const now = { width, height };
    if (room.width) keepingMiddle(() => (room = now));
    else room = now;
  }
  onMount(() => {
    const el = scroller;
    if (!el) return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    void tick().then(() => {
      bringIntoView(current, true);
      el.focus({ preventScroll: true });
    });
    return () => observer.disconnect();
  });

  /** Scrolls so that a page is seen, in the middle where it is not seen yet or `middle` asks it. */
  function bringIntoView(n: number, middle = false) {
    const el = scroller;
    const top = topOf(laid, n);
    if (!el || top === null) return;
    const i = laid.at.get(n)!;
    const bottom = top + laid.placed[i].height + ROOM.label;
    if (!middle && top >= el.scrollTop && bottom <= el.scrollTop + el.clientHeight) return;
    el.scrollTop = Math.max(0, top - (el.clientHeight - (bottom - top)) / 2);
    scrolled = el.scrollTop;
  }

  /** Goes to a page here, and marks it. */
  export function toPage(n: number) {
    const to = Math.min(pages.pages.length, Math.max(1, n));
    if (!laid.at.has(to)) shown = 'all';
    marked = to;
    void tick().then(() => {
      bringIntoView(to, true);
      if (scroller?.contains(document.activeElement)) giveKeys(to);
    });
  }
  /** The keys are those of a page. */
  function giveKeys(n: number) {
    flushSync();
    const page = scroller?.querySelector<HTMLElement>(`[data-all-page="${n}"] .sheet-of`);
    page?.focus({ preventScroll: true });
  }

  /** Gives the pages here the keys. */
  export const focus = () => scroller?.focus({ preventScroll: true });

  /** Larger and smaller pages here, the page in the middle kept there. */
  export function zoomBy(steps: number) {
    const next = Math.min(HEIGHTS.length - 1, Math.max(0, high + Math.sign(steps)));
    if (next !== high) keepingMiddle(() => (high = next));
  }

  // ---- the list at the left ----

  const listed = $derived(
    shownGroups.map((group, g) => ({ group, g })).filter(({ group }) => headed(group)),
  );
  /** The group whose pages are at the top of the view. */
  const groupNow = $derived.by(() => {
    let now = -1;
    for (const h of laid.headings) if (h.y <= scrolled + 40) now = h.group;
    return now;
  });
  // The list follows: the group whose pages are in view is seen in it.
  let list = $state<HTMLElement>();
  $effect(() => {
    const now = groupNow;
    untrack(() =>
      list?.querySelector(`[data-all-group="${now}"]`)?.scrollIntoView?.({ block: 'nearest' }),
    );
  });
  function toGroup(g: number) {
    const heading = laid.headings.find((h) => h.group === g);
    if (!scroller || !heading) return;
    scroller.scrollTop = Math.max(0, heading.y - ROOM.before);
    scrolled = scroller.scrollTop;
  }

  // ---- found by its number or its words ----

  let written = $state('');
  /** Where the words were found in the text, and which of them was gone to last. */
  let found = $state.raw<{ words: string; matches: Match[]; index: number } | null>(null);
  /** The words found on the page that is marked, which are lit there when it is gone to. */
  let foundAt = $state.raw<Found | null>(null);
  let finding = 0;

  async function find(back: boolean) {
    const now = asked(
      written,
      pages.pages.map((p) => p.label),
    );
    if (!now) return;
    if ('page' in now) {
      found = null;
      foundAt = null;
      toPage(now.page);
      return;
    }
    if (found?.words !== now.words)
      found = { words: now.words, matches: wordsIn(project, at, now.words), index: -1 };
    const { matches } = found;
    if (!matches.length) return;
    const index = (found.index + (back ? -1 : 1) + matches.length) % matches.length;
    found = { ...found, index };
    const mine = ++finding;
    const spot = spotOf(project, matches[index]);
    const there = spot ? await pages.find(spot, 1) : null;
    if (mine !== finding || !there) return;
    foundAt = there;
    toPage(there.page);
  }

  function onfieldkey(event: KeyboardEvent) {
    // What is written here is no key of the window; but those given with Ctrl are.
    if (!event.ctrlKey && !event.metaKey) event.stopPropagation();
    if (event.key === 'Enter') {
      event.preventDefault();
      void find(event.shiftKey);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      if (written) written = '';
      else scroller?.focus({ preventScroll: true });
    }
  }

  // ---- a page pressed, and its menu ----

  function open(n: number) {
    onopen(n, foundAt?.page === n ? foundAt : undefined);
  }

  /** Pages made after a page was laid by hand: the one it said is then gone to. */
  let after: { were: typeof pages.pages; page: number } | null = null;
  $effect(() => {
    const now = pages.pages;
    untrack(() => {
      if (!after || now === after.were) return;
      const { page } = after;
      after = null;
      if (page <= now.length) toPage(page);
    });
  });

  /** Does something to a page by hand: one step of undo. */
  export async function lay(n: number, what: Laying) {
    const were = pages.pages;
    const page = await layPage(project, at, key, n, what, were);
    if (page === null) return;
    marked = page;
    foundAt = null;
    after = { were, page };
  }

  // ---- a page moved ----

  interface Held {
    moved: Moved;
    /** Where it was taken hold of, in the window. */
    from: { x: number; y: number };
    /** It is being dragged, and no longer only pressed. */
    moves: boolean;
    slots: Slot[];
    to: Slot | null;
    /** Where the pointer is, in what is scrolled. */
    at: { x: number; y: number };
    /** Where it was taken hold of, from the top left corner of what is moved. */
    by: { x: number; y: number };
    target: Element;
    pointer: number;
  }
  let held = $state.raw<Held | null>(null);
  /** A press that dragged is no click. */
  let dragged = false;

  /** Where a point of the window is in what is scrolled. */
  function within(x: number, y: number) {
    const box = scroller!.getBoundingClientRect();
    return { x: x - box.left + scroller!.scrollLeft, y: y - box.top + scroller!.scrollTop };
  }

  /** What is dragged, as it follows the pointer: its pages beside each other. */
  function ghostOf(of: Held) {
    const list: { n: number; x: number; width: number; height: number }[] = [];
    let x = 0;
    // Of many that hang together the first two are seen.
    for (let n = of.moved.page; n < of.moved.page + Math.min(2, of.moved.count); n++) {
      const i = laid.at.get(n);
      if (i === undefined) continue;
      const { width, height } = laid.placed[i];
      list.push({ n, x, width, height });
      x += width;
    }
    if (!list.length) return null;
    return { pages: list, width: x, height: Math.max(...list.map((g) => g.height)) };
  }

  function onpointerdown(event: PointerEvent, n: number) {
    dragged = false;
    if (event.button !== 0 || shown !== 'all') return;
    const moved = movedOf(pages.pages, n, pages.sides);
    const first = moved ? laid.at.get(moved.page) : undefined;
    if (!moved || first === undefined) return;
    const at = within(event.clientX, event.clientY);
    held = {
      moved,
      from: { x: event.clientX, y: event.clientY },
      moves: false,
      slots: [],
      to: null,
      at,
      by: { x: at.x - laid.placed[first].x, y: at.y - laid.placed[first].y },
      target: event.currentTarget as Element,
      pointer: event.pointerId,
    };
  }

  function onpointermove(event: PointerEvent) {
    if (!held || event.pointerId !== held.pointer) return;
    const far = Math.hypot(event.clientX - held.from.x, event.clientY - held.from.y);
    if (!held.moves && far < 5) return;
    if (!held.moves) {
      held.target.setPointerCapture?.(event.pointerId);
      window.addEventListener('keydown', onheldkey, true);
      held = { ...held, moves: true, slots: slotsOf(laid, placesFor(pages.pages, held.moved)) };
    }
    const at = within(event.clientX, event.clientY);
    held = { ...held, at, to: nearest(held.slots, at.x, at.y) };
  }

  function end(given: boolean) {
    const was = held;
    held = null;
    window.removeEventListener('keydown', onheldkey, true);
    if (!was) return;
    if (was.target.hasPointerCapture?.(was.pointer)) was.target.releasePointerCapture(was.pointer);
    if (!was.moves) return;
    dragged = true;
    if (given && was.to) void movePages(was.moved, was.to.to);
  }

  /** Moves pages to stand before the page `to`, as a drag that is let go there does. */
  async function movePages(moved: Moved, to: number) {
    await lay(moved.page, { do: 'move', count: moved.count, to });
  }

  function onheldkey(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    end(false);
  }

  function onclick(n: number) {
    if (dragged) {
      dragged = false;
      return;
    }
    open(n);
  }

  onDestroy(() => end(false));

  // ---- by the keys ----

  /** The arrows go from page to page, and with Alt move the page that has the keys, where it can be moved. */
  function onpagekey(event: KeyboardEvent) {
    const { key } = event;
    if (event.ctrlKey || event.metaKey || event.shiftKey || !keyed) return;
    if (key === 'Enter' && event.target === scroller) open(keyed);
    else if (!/^Arrow/.test(key)) return;
    else if (event.altKey) {
      const way = key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 1;
      const what = shown === 'all' ? moveBy(pages.pages, keyed, way, pages.sides) : null;
      if (what) void lay(keyed, what);
    } else {
      const to = fromBy(laid, keyed, key);
      if (to) {
        marked = to;
        bringIntoView(to);
        giveKeys(to);
      }
    }
    event.preventDefault();
    event.stopPropagation();
  }

  // Escape reads the pages again as they were.
  function onkeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onclose();
  }

  const showings = $derived([
    { value: 'all' as const, label: t('pages-all-all') },
    { value: 'adjusted' as const, label: t('pages-all-adjusted') },
    { value: 'look' as const, label: t('pages-all-look') },
  ]);

  // The scripts move pages as a drag does, and read what is shown.
  onMount(() => {
    testHook('__glaukopisAllPages', {
      move: (page: number, to: number) => {
        const moved = movedOf(pages.pages, page, pages.sides);
        if (!moved || !placesFor(pages.pages, moved).includes(to)) return null;
        return movePages(moved, to).then(() => marked);
      },
      groups: () =>
        shownGroups.map((group) => ({
          kind: group.of.kind,
          name: nameOf(group),
          beside: besideOf(group),
          pages: group.pages,
        })),
      marked: () => marked,
      // What was adjusted on some pages, said here until the pages are made anew: the core tells it otherwise.
      adjusted: (numbers: number[]) =>
        (pages.pages = pages.pages.map((page, i) =>
          numbers.includes(i + 1) ? { ...page, adjusted: ['by-hand'] } : page,
        )) && null,
      menu: (n: number) =>
        items(n).flatMap((item) => ('action' in item && !item.disabled ? [item.label] : [])),
      choose: (n: number, label: string) => {
        const item = items(n).find((one) => 'label' in one && one.label === label);
        if (item && 'action' in item && !item.disabled) item.action();
        return !!item;
      },
    });
    return () => testHook('__glaukopisAllPages', undefined);
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div
  class="all-pages"
  class:listed={besideList}
  bind:clientWidth={wide}
  role="region"
  aria-label={t('pages-all')}
  data-all-pages
  {onkeydown}
>
  {#snippet field()}
    <label class="field">
      <Search size={14} aria-hidden="true" />
      <input
        type="text"
        autocomplete="off"
        placeholder={t('pages-all-find')}
        aria-label={t('pages-all-find')}
        bind:value={written}
        oninput={() => (found = null)}
        onkeydown={onfieldkey}
        data-all-find
      />
      {#if found}
        <span class="count" data-all-found={found.matches.length}>
          {found.matches.length
            ? t('pages-all-found', { at: found.index + 1, count: found.matches.length })
            : t('pages-all-not-found')}
        </span>
      {/if}
    </label>
  {/snippet}

  <aside class="list" bind:this={list} data-all-list>
    {#if besideList}{@render field()}{/if}
    {#each listed as { group, g } (g)}
      <button
        type="button"
        class="entry"
        class:now={g === groupNow}
        data-all-group={g}
        onclick={() => toGroup(g)}
      >
        <span class="name truncate">{nameOf(group)}</span>
        <span class="begins">{called(group.pages[0])}</span>
      </button>
    {/each}
  </aside>

  <div class="main">
    <div class="showing" role="radiogroup" aria-label={t('pages-all')}>
      {#if !besideList}{@render field()}{/if}
      {#each showings as option (option.value)}
        <button
          type="button"
          role="radio"
          aria-checked={shown === option.value}
          class:on={shown === option.value}
          data-all-showing={option.value}
          onclick={() => (shown = option.value)}
        >
          {#if option.value === 'adjusted'}<span class="dot" aria-hidden="true"></span>{/if}
          {#if option.value === 'look'}<TriangleAlert size={13} aria-hidden="true" />{/if}
          {option.label}
        </button>
      {/each}
    </div>

    <!-- The pages are pressed, and their keys are those of buttons; what is dragged is followed here. -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_static_element_interactions -->
    <div
      class="scroller"
      bind:this={scroller}
      {onscroll}
      onkeydown={onpagekey}
      {onpointermove}
      onpointerup={() => end(true)}
      onpointercancel={() => end(false)}
      onlostpointercapture={() => end(false)}
      tabindex={laid.placed.length ? -1 : 0}
      data-all-scroller
    >
      {#if !shownGroups.length}
        <p class="none" data-all-none>
          {shown === 'look' ? t('pages-all-none-look') : t('pages-all-none-adjusted')}
        </p>
      {/if}
      <div class="sheet" style:width="{laid.width}px" style:height="{laid.height}px">
        {#each headingsNow as heading (heading.group)}
          {@const group = shownGroups[heading.group]}
          <div class="heading" style:top="{heading.y}px" data-all-heading={group.of.kind}>
            <span class="name">{nameOf(group)}</span>
            {#if besideOf(group)}<span class="beside truncate">{besideOf(group)}</span>{/if}
          </div>
        {/each}
        {#each drawnNow as p (p.n)}
          {@const page = pages.pages[p.n - 1]}
          {@const moving =
            held?.moves && p.n >= held.moved.page && p.n < held.moved.page + held.moved.count}
          <div
            class="page"
            class:marked={marked === p.n}
            class:moving
            class:left={p.side === 'left' && p.paired}
            class:right={p.side === 'right' && p.paired}
            style:left="{p.x}px"
            style:top="{p.y}px"
            style:width="{p.width}px"
            style:height="{p.height}px"
            data-all-page={p.n}
          >
            <button
              type="button"
              class="sheet-of"
              tabindex={p.n === keyed ? 0 : -1}
              aria-label={t('pages-page', { number: called(p.n) })}
              onclick={() => onclick(p.n)}
              onpointerdown={(event) => onpointerdown(event, p.n)}
              oncontextmenu={(event) => {
                openContextMenu(event, items(p.n));
              }}
            >
              <canvas
                aria-hidden="true"
                use:drawn={{ svg: pages.picture(p.n), width: p.width, height: p.height }}
              ></canvas>
            </button>
            {#if page?.folds?.length}<Folds folds={page.folds} scale={p.width / page.width} />{/if}
            {#if look.has(p.n)}
              <span class="look" title={t('pages-all-look')} data-all-look>
                <TriangleAlert size={12} />
              </span>
            {/if}
            {#if page?.laid}
              <button
                type="button"
                class="dots"
                tabindex={p.n === keyed ? 0 : -1}
                aria-label={t('pages-all-menu')}
                aria-haspopup="menu"
                data-all-menu={p.n}
                onclick={(event) => openMenu(event.currentTarget, items(p.n), { align: 'end' })}
              >
                <Ellipsis size={14} />
              </button>
            {/if}
          </div>
          <!-- The page is moved by the grip as by the page itself; its keys are those of the page. -->
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div
            class="label"
            style:left="{p.x}px"
            style:top="{p.y + p.height}px"
            style:width="{p.width}px"
            data-all-tab={p.n}
            onpointerdown={(event) => onpointerdown(event, p.n)}
          >
            <Tab label={called(p.n)} seen={seenAs(pages.pages, p.n, pages.sides)}>
              {#if adjustedOn(page)}<span
                  class="dot"
                  title={t('pages-all-adjusted')}
                  data-all-adjusted
                ></span>{/if}
            </Tab>
          </div>
        {/each}
        {#if held?.moves && held.to}
          <div
            class="line"
            style:left="{held.to.x - 1.5}px"
            style:top="{held.to.y - 4}px"
            style:height="{held.to.height + 8}px"
            data-all-line={held.to.to}
          ></div>
        {/if}
        {#if held?.moves}
          {@const ghost = ghostOf(held)}
          {#if ghost}
            <div
              class="ghost"
              style:left="{held.at.x - held.by.x}px"
              style:top="{held.at.y - held.by.y}px"
              style:width="{ghost.width}px"
              style:height="{ghost.height}px"
            >
              {#each ghost.pages as g (g.n)}
                <canvas
                  aria-hidden="true"
                  style:left="{g.x}px"
                  style:width="{g.width}px"
                  style:height="{g.height}px"
                  use:drawn={{ svg: pages.picture(g.n), width: g.width, height: g.height }}
                ></canvas>
              {/each}
            </div>
          {/if}
        {/if}
      </div>
    </div>
  </div>
</div>

<style>
  .all-pages {
    position: absolute;
    inset: 0;
    z-index: 4;
    display: flex;
    background: var(--paper-sunken);
    outline: none;
  }
  .list {
    display: none;
    flex: none;
    flex-direction: column;
    gap: 1px;
    width: 250px;
    padding: 10px 8px;
    border-right: 1px solid var(--line);
    overflow-y: auto;
  }
  /* The list where there is room for it beside the pages; else only the field, over them. */
  .all-pages.listed .list {
    display: flex;
  }
  .main {
    position: relative;
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
  }
  .field {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 30px;
    margin-bottom: 8px;
    padding: 0 8px;
    border: 1px solid var(--line);
    border-radius: var(--radius-m, 6px);
    background: var(--paper);
    color: var(--ink-3, var(--ink-2));
  }
  .field:focus-within {
    border-color: var(--accent);
  }
  .field input {
    flex: 1;
    min-width: 0;
    border: none;
    background: transparent;
    color: var(--ink);
    font: inherit;
    font-size: var(--text-sm);
    outline: none;
  }
  .count {
    flex: none;
    font-size: var(--text-xs, 11px);
    color: var(--ink-2);
    font-variant-numeric: tabular-nums;
  }
  .entry {
    display: flex;
    align-items: baseline;
    gap: 8px;
    padding: 5px 8px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink);
    font: inherit;
    font-size: var(--text-sm);
    text-align: left;
    cursor: pointer;
  }
  .entry:hover {
    background: var(--paper-hover);
  }
  .entry.now {
    background: var(--accent-soft);
  }
  .entry .name {
    flex: 1;
    min-width: 0;
  }
  .begins {
    flex: none;
    color: var(--ink-2);
    font-variant-numeric: tabular-nums;
  }
  .showing {
    display: flex;
    flex-wrap: wrap;
    flex: none;
    gap: 6px;
    padding: 10px 24px 4px;
  }
  .showing button {
    display: inline-flex;
    flex: none;
    white-space: nowrap;
    align-items: center;
    gap: 5px;
    height: 26px;
    padding: 0 10px;
    border: 1px solid var(--line);
    border-radius: 13px;
    background: var(--paper);
    color: var(--ink-2);
    font: inherit;
    font-size: var(--text-sm);
    cursor: pointer;
  }
  .showing button.on {
    border-color: transparent;
    background: var(--accent-soft);
    color: var(--ink);
  }
  .scroller {
    contain: strict;
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: auto;
    outline: none;
  }
  .sheet {
    position: relative;
  }
  .none {
    margin: 24px;
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .heading {
    position: absolute;
    left: 24px;
    right: 24px;
    display: flex;
    align-items: baseline;
    gap: 10px;
    height: 28px;
    white-space: nowrap;
  }
  .heading .name {
    flex: none;
    max-width: 70%;
    overflow: hidden;
    text-overflow: ellipsis;
    color: var(--ink);
    font-family: var(--font-text);
    font-size: var(--text-md, 15px);
    font-weight: 600;
  }
  .heading .beside {
    min-width: 0;
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  /* Paper in every colour of the window. */
  .page {
    contain: layout paint style;
    position: absolute;
    background: #fff;
    box-shadow:
      0 0 0 1px rgba(0, 0, 0, 0.08),
      0 1px 2px rgba(0, 0, 0, 0.12);
  }
  .page.left {
    box-shadow:
      -1px 0 0 0 rgba(0, 0, 0, 0.08),
      0 -1px 0 0 rgba(0, 0, 0, 0.08),
      0 1px 2px rgba(0, 0, 0, 0.12);
  }
  .page.marked {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
    z-index: 1;
  }
  .page.moving {
    opacity: 0.35;
  }
  .sheet-of:focus-visible {
    outline: none;
  }
  .page:has(.sheet-of:focus-visible) {
    outline: 3px solid var(--accent);
    outline-offset: 2px;
    z-index: 1;
  }
  .sheet-of {
    position: absolute;
    inset: 0;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .look {
    position: absolute;
    top: 3px;
    right: 3px;
    display: flex;
    padding: 2px;
    border-radius: 4px;
    background: var(--paper);
    color: var(--warn);
    pointer-events: none;
  }
  .dots {
    position: absolute;
    top: 3px;
    right: 3px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 18px;
    padding: 0;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: var(--paper);
    color: var(--ink-2);
    opacity: 0;
    cursor: pointer;
  }
  .page:hover .dots,
  .dots:focus-visible {
    opacity: 1;
  }
  .page:hover .look {
    opacity: 0;
  }
  .label {
    position: absolute;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    height: 20px;
  }
  .dot {
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--accent);
  }
  .line {
    position: absolute;
    z-index: 3;
    width: 3px;
    border-radius: 2px;
    background: var(--accent);
    pointer-events: none;
  }
  .ghost {
    position: absolute;
    z-index: 2;
    outline: 2px solid var(--accent);
    background: #fff;
    box-shadow: var(--shadow-3);
    opacity: 0.85;
    pointer-events: none;
  }
  .ghost canvas {
    top: 0;
    right: auto;
    bottom: auto;
  }
</style>
