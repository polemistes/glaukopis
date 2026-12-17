<script lang="ts">
  /**
   * What is taken of a page, dragged on it (the plan of the new typesetting,
   * step 19): a box by its sides and corners to another size and by its
   * inside to another place (`sizing.ts`); a picture, a table or a formula
   * out of its text to a place of its own (`placing.ts`); and the dashed line
   * that is how near text may come to a picture or a box, out and in
   * (`around.ts`). Each takes hold of the edges of what is there, shows what
   * it comes to while it is dragged, and is one step of undo when it is let
   * go of; Escape leaves it as it was. A press that moves nothing is a click
   * on the page, as it is anywhere else on it.
   *
   * A box that was drawn, or that a page laid by hand has of its own, can be
   * dragged by its inside past its page to another (`across.ts`, step 27b):
   * the pages scroll where the pointer comes to the top or the foot of the
   * view, what it comes to is shown on the page it is over, and let go of
   * there it stands there (`Adjusting.carryBox`).
   *
   * The number of a name that is taken is dragged off it (step 29, sketch
   * 29c): let go of, the number and the name stand each by itself, each in a
   * box of its own, the number where it was let go of (`Adjusting.apart`).
   */
  import { onDestroy } from 'svelte';
  import type { PageMap } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import type { Dial } from '../adjusting';
  import type { Adjusting } from '../adjusting.svelte';
  import { draggedTo, edgeAt, type Edge } from '../dragging';
  import { drawBox, type Rect } from '../drawn-boxes';
  import { edgeBy, standsAt, type Across } from './across';
  import { edgesOn } from '../snapping';
  import type { Taking } from '../taking.svelte';
  import { lengthTold, mmBoth } from '../told';
  import { isPictureBox, stepOf } from '../ways';
  import { awayEdges, awayLine, goingOfBox, goingOfPicture } from './around';
  import { areaWithCaption, bounds, placeableOf, placedSaid } from './placing';
  import { dragged, HANDLES, placeOf, sidesOf, type Handle } from './sizing';

  interface Props {
    adjusting: Adjusting;
    taking: Taking;
    /** So many pixels a point is shown as. */
    scale: number;
    /** What the view of the pages tells of itself, for a box that is dragged past its page. */
    across?: Across;
  }

  let { adjusting, taking, scale, across }: Props = $props();

  /** How far the pointer is moved before it drags, in pixels: a hand that clicks is never quite still. */
  const STILL = 3;
  /** How near an edge, in pixels, what is dragged takes hold of it. */
  const NEAR = 6;

  const now = $derived(adjusting.now);
  const look = $derived((now?.told?.look ?? {}) as Readonly<Record<string, unknown>>);
  const dialOf = (id: string): Dial | undefined =>
    adjusting.groups.flatMap((group) => group.dials).find((dial) => dial.id === id);

  /** The box that is taken, where it can be moved and made larger: not that of the running text, nor one of many beside their lines, nor one that is turned. */
  const box = $derived.by(() => {
    const there = now?.there;
    if (!now || stepOf(now.way) !== 'box' || !there?.box || there.area.turns?.length) return null;
    const { carries, byLine } = there.box;
    return carries === 'text' || byLine ? null : there.box;
  });

  /** A picture, a table or a formula in the text that is taken, which can be dragged out of it. */
  const placeable = $derived.by(() => {
    const there = now?.there;
    if (!now || !there?.thing || !there.box || there.area.turns?.length) return null;
    const placed = placeableOf(adjusting.about.project, now.way, there);
    return placed && { placed, thing: there.thing, area: areaWithCaption(there.box, there.thing) };
  });

  /** The dashed line about what is taken that is how near text may come, with the dial it turns. */
  const away = $derived.by(() => {
    const there = now?.there;
    if (!now?.page || !now.map || !there?.box || !now.told) return null;
    if (box) {
      const going = goingOfBox(look, now.map, box.name);
      const dial = dialOf('boxAway');
      if (typeof look.away !== 'number' || !dial) return null;
      // Round a picture that has no ground of its own the text goes along the picture and what is said of it.
      const area =
        isPictureBox(box) && !look.ground && !look.border && box.things.length
          ? bounds(box.things)
          : box;
      const line = awayLine(area, look.away, going, look);
      return line && { line, going, dial, value: look.away };
    }
    const thing = now.way.thing;
    if (stepOf(now.way) !== 'thing' || thing?.kind !== 'picture' || isPictureBox(there.box))
      return null;
    const going = goingOfPicture(look);
    const dial = dialOf('away');
    if (going === 'none' || !dial || typeof look.away !== 'number' || !there.thing) return null;
    const line = awayLine(areaWithCaption(there.box, there.thing), look.away, going, look);
    return line && { line, going, dial, value: look.away };
  });

  // ---- held ----

  /** The number of the name that is taken, which can be dragged off it. */
  const number = $derived(adjusting.numberOfName);

  type Held =
    | { what: 'box'; handle: Handle; rect: Rect }
    | { what: 'placing'; rect: Rect }
    | { what: 'number'; rect: Rect }
    | { what: 'away'; edge: Edge; dial: Dial; value: number };
  let held = $state.raw<
    | (Held & {
        from: { x: number; y: number };
        moves: boolean;
        to: Rect | number;
        /** Where a box that can be carried to another page is held, from its top left corner, in points. */
        grab?: { x: number; y: number };
        /** The other page it is over now, where it is. */
        onto?: number;
      })
    | null
  >(null);
  /** Where the pointer was last, in the window. */
  let last = { x: 0, y: 0 };
  let scrolling = 0;
  /** What was let go of, shown until the pages have been made with it. */
  let left = $state.raw<{ to: Rect | number; of: unknown } | null>(null);
  /** The click that comes of a drag when the button is let go of is none. */
  let didDrag = false;

  function begin(event: PointerEvent, what: Held) {
    if (event.button !== 0) return;
    event.stopPropagation();
    didDrag = false;
    const to = what.what === 'away' ? what.value : what.rect;
    last = { x: event.clientX, y: event.clientY };
    held = { ...what, from: last, moves: false, to, ...grabbed(what) };
    // Its page stays drawn while it is held, though the pages are scrolled far from it.
    if (held.grab && now) across?.hold(now.way.page);
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    window.addEventListener('keydown', onkeydown, true);
  }

  /** A box held by its inside that can be carried to another page: where it is held, from its corner. */
  function grabbed(what: Held): { grab?: { x: number; y: number } } {
    if (what.what !== 'box' || what.handle !== 'whole' || !across || !adjusting.boxCarried)
      return {};
    const at = across.at(last.x, last.y);
    if (!at || at.page !== now?.way.page) return {};
    return { grab: { x: at.x - what.rect.x, y: at.y - what.rect.y } };
  }

  function move(event: PointerEvent) {
    if (!held) return;
    event.stopPropagation();
    last = { x: event.clientX, y: event.clientY };
    follow();
    if (held?.grab && held.moves) scroll();
  }

  /** What is held follows the pointer, where it is now. */
  function follow() {
    if (!held || !now?.map || !now.page) return;
    const [x, y] = [last.x - held.from.x, last.y - held.from.y];
    if (!held.moves && Math.hypot(x, y) < STILL) return;
    didDrag = true;
    const by = [x / scale, y / scale] as const;
    const within = NEAR / scale;
    const at = held.grab && held.what === 'box' && across?.at(last.x, last.y);
    if (at && held.grab && held.what === 'box') {
      // Wherever it is over, as the pages are scrolled too: on its own page or another.
      const map = at.page === now.way.page ? now.map : across!.map(at.page);
      const size = at.page === now.way.page ? now.page : across!.size(at.page);
      const to = standsAt(at, held.grab, held.rect, map, size, within, box?.name);
      const onto = at.page === now.way.page ? undefined : at.page;
      held = { ...held, moves: true, to, onto };
      across!.show(onto ? { page: onto, rect: to, told: placeTold(map, size, to) } : null);
      return;
    }
    let to: Rect | number;
    if (held.what === 'away') {
      const along = held.edge.side === 'left' || held.edge.side === 'right' ? by[0] : by[1];
      to = draggedTo(held.edge, held.dial, along);
    } else {
      const edges = edgesOn(now.map, now.page, held.what === 'box' ? box?.name : undefined);
      to = dragged(held.rect, held.what === 'box' ? held.handle : 'whole', by, edges, within);
    }
    held = { ...held, moves: true, to };
  }

  /** Near the top or the foot of the view, the pages are scrolled while the pointer stays there. */
  function scroll() {
    if (scrolling) return;
    const step = () => {
      scrolling = 0;
      const el = across?.scroller();
      if (!el || !held?.moves || !held.grab) return;
      const by = edgeBy(last.y, el.getBoundingClientRect());
      if (!by) return;
      const was = el.scrollTop;
      el.scrollTop += by;
      if (el.scrollTop === was) return;
      follow();
      scrolling = requestAnimationFrame(step);
    };
    scrolling = requestAnimationFrame(step);
  }

  function end(given: boolean, event?: PointerEvent) {
    const was = held;
    held = null;
    cancelAnimationFrame(scrolling);
    scrolling = 0;
    window.removeEventListener('keydown', onkeydown, true);
    if (event && (event.currentTarget as Element).hasPointerCapture?.(event.pointerId))
      (event.currentTarget as Element).releasePointerCapture(event.pointerId);
    if (was?.grab) across?.hold(null);
    const carried = given && was?.moves && was.onto;
    // What is shown on another page stays until the pages have the box there.
    if (was?.onto && !carried) across?.show(null);
    if (carried) {
      void carry(was.onto!, was.to as Rect);
      return;
    }
    if (!was?.moves || !given || !now?.map || !now.page) return;
    left = { to: was.to, of: now.map };
    if (was.what === 'away') adjusting.fix(was.to as number, was.dial);
    else if (was.what === 'box') sized(was.to as Rect, was.handle !== 'whole');
    else if (was.what === 'number') void apart(was.to as Rect);
    else placed(was.to as Rect);
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    end(false);
  }

  function onclick(event: MouseEvent) {
    if (didDrag) event.stopPropagation();
    didDrag = false;
  }

  onDestroy(() => end(false));

  /** The box that is taken is carried to another page, to stand there, and is taken there. */
  async function carry(page: number, rect: Rect) {
    const name = await adjusting.carryBox(page, rect);
    if (name) taking.take({ page, box: { name, nth: 0 } });
    else across?.show(null);
  }

  /** Where a box stands on a page, said from its margins; nothing where its map is not there yet. */
  function placeTold(
    map: PageMap | undefined,
    page: { width: number; height: number } | undefined,
    to: Rect,
  ): string {
    if (!map || !page) return '';
    const sides = sidesOf(map, page, to);
    return t('pages-moving-place', {
      across: lengthTold(sides[map.left ? 'outer' : 'inner'], 'mm'),
      down: lengthTold(sides.top, 'mm'),
    });
  }

  /** The box that is taken is said to stand there, as large as that: from the sides it is said from. */
  function sized(rect: Rect, resized: boolean) {
    if (!now?.map || !now.page) return;
    const said = now.drawn?.said ?? look;
    adjusting.sayOfBox(placeOf(now.map, now.page, rect, said, resized));
  }

  /** What is taken is given a place of its own there, and the box that it then is, is taken. */
  function placed(rect: Rect) {
    const map = now?.map;
    if (!map || !now?.page || !placeable) return;
    const { project, at } = adjusting.about;
    // As wide as the thing itself, which what is said of it may not be.
    const { area, thing } = placeable;
    const own = { ...rect, x: thing.x + rect.x - area.x, width: thing.width };
    const said = placedSaid(map, now.page, own, placeable.placed, look.away);
    let name: string | null = null;
    adjusting.change(() => (name = drawBox(project, at, map, said, placeable.placed.home)));
    if (name) taking.take({ page: now.way.page, box: { name, nth: 0 } });
  }

  /** The number stands by itself where it was let go of, and its box is taken once the pages have it. */
  async function apart(rect: Rect) {
    const page = now?.way.page;
    const name = page && (await adjusting.apart(rect));
    if (name) taking.take({ page, box: { name, nth: 0 } });
  }

  // ---- shown ----

  /** What a drag comes to now: while it is dragged, and after until the pages have it. */
  const shown = $derived.by(() => {
    if (held?.moves && held.onto) return null;
    if (held?.moves) return { what: held.what, to: held.to };
    if (left && left.of === now?.map) return { what: null, to: left.to };
    return null;
  });

  /** How a part of the page is placed, in pixels. */
  const placing = ({ x, y, width, height }: Rect) =>
    `left: ${x * scale}px; top: ${y * scale}px; width: ${width * scale}px; height: ${height * scale}px;`;

  /** What is told beside it while it is dragged: its size where it is made larger, else where it stands. */
  const told = $derived.by(() => {
    if (!held?.moves || !now?.map || !now.page) return '';
    if (held.what === 'away') return lengthTold(held.to as number, 'mm');
    const to = held.to as Rect;
    if (held.what === 'box' && held.handle !== 'whole') return mmBoth(to.width, to.height);
    return placeTold(now.map, now.page, to);
  });

  /** The side of a handle that is dragged, as a cursor says it. */
  const CURSORS: Record<Handle, string> = {
    whole: 'move',
    left: 'ew-resize',
    right: 'ew-resize',
    top: 'ns-resize',
    foot: 'ns-resize',
    'top-left': 'nwse-resize',
    'foot-right': 'nwse-resize',
    'top-right': 'nesw-resize',
    'foot-left': 'nesw-resize',
  };
  /** So many pixels wide a handle is to be taken hold of by. */
  const GRIP = 9;

  /** Where a handle of a box is, in pixels. */
  function handleAt(rect: Rect, handle: Handle): string {
    const [x, y, w, h] = [rect.x * scale, rect.y * scale, rect.width * scale, rect.height * scale];
    const half = GRIP / 2;
    const left = handle.endsWith('left')
      ? x - half
      : handle.endsWith('right')
        ? x + w - half
        : x + half;
    const top = handle.startsWith('top')
      ? y - half
      : handle.startsWith('foot')
        ? y + h - half
        : y + half;
    const wide = handle === 'top' || handle === 'foot' ? w - GRIP : GRIP;
    const high = handle === 'left' || handle === 'right' ? h - GRIP : GRIP;
    return `left: ${left}px; top: ${top}px; width: ${Math.max(0, wide)}px; height: ${Math.max(0, high)}px; cursor: ${CURSORS[handle]};`;
  }

  const awayEdgesNow = $derived(
    away && now?.page
      ? awayEdges(away.line, away.going, away.dial.id, Math.max(now.page.width, now.page.height))
      : [],
  );

  /** Where an edge of the dashed line is taken hold of, in pixels: along all of a side, and of what is round about the middle of it, where it is. */
  function gripAt(edge: Edge, round: boolean): string {
    const at =
      held?.what === 'away' && held.moves ? edgeAt(edge, away!.value, held.to as number) : edge.at;
    const long = edge.to - edge.from;
    const [from, length] = round ? [edge.from + long * 0.3, long * 0.4] : [edge.from, long];
    const across = edge.side === 'left' || edge.side === 'right';
    const side = at * scale - GRIP / 2;
    return across
      ? `left: ${side}px; top: ${from * scale}px; width: ${GRIP}px; height: ${length * scale}px;`
      : `left: ${from * scale}px; top: ${side}px; width: ${length * scale}px; height: ${GRIP}px;`;
  }

  /** The dashed line where it is now, or where it is dragged. */
  const awayShown = $derived.by(() => {
    if (!away) return null;
    const value = shown && typeof shown.to === 'number' ? shown.to : away.value;
    const grown = value - away.value;
    const { x, y, width, height } = away.line.rect;
    return {
      rect: { x: x - grown, y: y - grown, width: width + 2 * grown, height: height + 2 * grown },
      round: away.line.round,
    };
  });
</script>

{#if awayShown && away}
  {@const r = awayShown.rect}
  <svg
    class="away"
    style="left: 0; top: 0; width: {(r.x + r.width) * scale + 8}px; height: {(r.y + r.height) *
      scale +
      8}px;"
    aria-hidden="true"
  >
    {#each ['line'] as kind (kind)}
      {#if awayShown.round}
        <ellipse
          class={kind}
          cx={(r.x + r.width / 2) * scale}
          cy={(r.y + r.height / 2) * scale}
          rx={(r.width / 2) * scale}
          ry={(r.height / 2) * scale}
        />
      {:else if away.going === 'none'}
        {#each [r.y, r.y + r.height] as at (at)}
          <line
            class={kind}
            x1={r.x * scale}
            x2={(r.x + r.width) * scale}
            y1={at * scale}
            y2={at * scale}
          />
        {/each}
      {:else}
        <rect
          class={kind}
          x={r.x * scale}
          y={r.y * scale}
          width={r.width * scale}
          height={r.height * scale}
        />
      {/if}
    {/each}
  </svg>
  {#each awayEdgesNow as edge (edge.side)}
    <!-- The same is done in the bar, by Nearer and Farther. -->
    <!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
    <div
      class="away-grip"
      class:across={edge.side === 'left' || edge.side === 'right'}
      data-away-edge={edge.side}
      style={gripAt(edge, awayShown.round)}
      onpointerdown={(event) =>
        begin(event, { what: 'away', edge, dial: away.dial, value: away.value })}
      onpointermove={move}
      onpointerup={(event) => end(true, event)}
      onpointercancel={(event) => end(false, event)}
      {onclick}
    ></div>
  {/each}
{/if}

{#if box && now?.there}
  {@const rect = now.there.area}
  <!-- The same is done in the bar, by its sizes and where it holds. -->
  <!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
  <div
    class="inside"
    data-box-inside
    style={placing({
      x: rect.x + GRIP / 2 / scale,
      y: rect.y + GRIP / 2 / scale,
      width: Math.max(0, rect.width - GRIP / scale),
      height: Math.max(0, rect.height - GRIP / scale),
    })}
    onpointerdown={(event) => begin(event, { what: 'box', handle: 'whole', rect })}
    onpointermove={move}
    onpointerup={(event) => end(true, event)}
    onpointercancel={(event) => end(false, event)}
    {onclick}
  ></div>
  {#each HANDLES as handle (handle)}
    <!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
    <div
      class="handle"
      class:corner={handle.includes('-')}
      data-box-handle={handle}
      style={handleAt(rect, handle)}
      onpointerdown={(event) => begin(event, { what: 'box', handle, rect })}
      onpointermove={move}
      onpointerup={(event) => end(true, event)}
      onpointercancel={(event) => end(false, event)}
      {onclick}
    ></div>
  {/each}
{/if}

{#if placeable}
  {@const area = placeable.area}
  <!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
  <div
    class="inside"
    data-placing
    style={placing({
      x: area.x + GRIP / 2 / scale,
      y: area.y + GRIP / 2 / scale,
      width: Math.max(0, area.width - GRIP / scale),
      height: Math.max(0, area.height - GRIP / scale),
    })}
    onpointerdown={(event) => begin(event, { what: 'placing', rect: area })}
    onpointermove={move}
    onpointerup={(event) => end(true, event)}
    onpointercancel={(event) => end(false, event)}
    {onclick}
  ></div>
{/if}

{#if number}
  <!-- The same is done by choosing that the number and the name stand each by itself. -->
  <!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
  <div
    class="inside number"
    data-number-off
    title={t('pages-number-off')}
    style={placing(number)}
    onpointerdown={(event) => begin(event, { what: 'number', rect: number })}
    onpointermove={move}
    onpointerup={(event) => end(true, event)}
    onpointercancel={(event) => end(false, event)}
    {onclick}
  ></div>
{/if}

{#if shown && typeof shown.to !== 'number'}
  <div class="ghost" data-dragged-to style={placing(shown.to)}>
    {#if told}<span class="told" data-dragged-told>{told}</span>{/if}
  </div>
{:else if held?.moves && awayShown}
  {@const r = awayShown.rect}
  <div class="ghost bare" style={placing(r)}>
    <span class="told" data-dragged-told>{told}</span>
  </div>
{/if}

<style>
  /* The page is white in every colour of the window, as in `Marked.svelte`. */
  div,
  svg {
    --mark: #3f7174;
    position: absolute;
    box-sizing: border-box;
  }
  .inside {
    cursor: move;
    touch-action: none;
  }
  .inside.number:hover {
    outline: 1px dashed var(--mark);
  }
  .handle {
    touch-action: none;
  }
  .handle::after {
    content: '';
    position: absolute;
    inset: 3px 0;
    background: var(--mark);
    opacity: 0;
  }
  .handle:hover::after {
    opacity: 0.7;
  }
  .handle.corner::after {
    inset: 1px;
    border: 1px solid var(--mark);
    background: #fff;
    opacity: 1;
  }
  .away {
    overflow: visible;
    pointer-events: none;
  }
  .away .line {
    fill: none;
    stroke: var(--mark);
    stroke-width: 1;
    stroke-dasharray: 4 3;
  }
  /* Only its edges are taken hold of: what is within it is clicked as anything on the page. */
  .away-grip {
    cursor: ns-resize;
    touch-action: none;
  }
  .away-grip.across {
    cursor: ew-resize;
  }
  .away-grip:hover {
    background: color-mix(in srgb, var(--mark) 35%, transparent);
  }
  .ghost {
    border: 1px dashed var(--mark);
    background: color-mix(in srgb, var(--mark) 10%, transparent);
    pointer-events: none;
  }
  .ghost.bare {
    border: 0;
    background: none;
  }
  /* Under it: the bar stands over what is taken. */
  .told {
    position: absolute;
    top: calc(100% + 4px);
    left: 0;
    padding: 1px 6px;
    border-radius: 3px;
    background: var(--mark);
    color: #fff;
    font-size: 11px;
    white-space: nowrap;
  }
</style>
