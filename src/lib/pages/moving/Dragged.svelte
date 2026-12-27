<script lang="ts">
  /**
   * What is taken of a page, dragged by what stands about it: a box by its sides and corners to
   * another size (`sizing.ts`), also one that stands turned; the dashed line that is how near text may
   * come to a picture or a box, out and in (`around.ts`); and the number of a name off it. Each shows
   * what it comes to while it is dragged, and is one step of undo when it is let go of; the box and the
   * number take hold of the edges of what is there, with the lines that they stand at, but with Alt of nothing. Escape leaves it as it was. A press that moves nothing is a click on
   * the page, as it is anywhere else on it.
   *
   * By its inside a thing is moved, which is begun by a press on the page and not here
   * (`moving.svelte.ts`): what lies over it here only has the pointer say so.
   *
   * The number of a name that is taken is dragged off it: let go of, the number
   * and the name stand each by itself, each in a box of its own, the number
   * where it was let go of (`Adjusting.apart`).
   */
  import { onDestroy } from 'svelte';
  import { t } from '$lib/i18n';
  import type { Dial } from '../adjusting';
  import type { Adjusting } from '../adjusting.svelte';
  import { draggedTo, edgeAt, type Edge } from '../dragging';
  import type { Rect } from '../drawn-boxes';
  import HeldLines from '../HeldLines.svelte';
  import { aroundOf, bounds, edgesOn, linesAt, type Edges } from '../snapping';
  import { isOpen } from '../shapes/runs';
  import type { Taking } from '../taking.svelte';
  import { lengthTold, mmBoth } from '../told';
  import { isPictureBox, stepOf } from '../ways';
  import { awayEdges, awayLine, goingOfBox, goingOfPicture } from './around';
  import { canMove, NEAR, placeTold, STILL, type Moving, type Thing } from './moving.svelte';
  import { areaWithCaptions } from './placing';
  import { dragged, handlesOf, type Handle } from './sizing';

  interface Props {
    adjusting: Adjusting;
    taking: Taking;
    /** So many pixels a point is shown as. */
    scale: number;
    moving: Moving;
  }

  let { adjusting, taking, scale, moving }: Props = $props();

  const now = $derived(adjusting.now);
  const look = $derived((now?.told?.look ?? {}) as Readonly<Record<string, unknown>>);

  /** The box that is taken, where it can be moved and made larger, and what it is turned by. */
  const box = $derived.by(() => {
    const there = now?.there;
    return now && stepOf(now.way) === 'box' && canMove(there?.box) ? there.box : null;
  });
  const turn = $derived(box?.turn ?? 0);

  /** An image, a table or a formula in the text that is taken, which can be moved out of it. */
  const placeable = $derived(now && !box && now.map ? moving.thingOf(now.way) : null);

  /** The dashed line about what is taken that is how near text may come, with the dial it turns. */
  const away = $derived.by(() => {
    const there = now?.there;
    if (!now?.page || !now.map || !there?.box || !now.told) return null;
    if (box) {
      // About a line that was drawn it would be no such line: how near text comes is said in the panel.
      if (turn || isOpen(box.shape)) return null;
      const going = goingOfBox(look, now.map, box.name);
      const dial = adjusting.dialOf('boxAway');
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
    const dial = adjusting.dialOf('away');
    if (going === 'none' || !dial || typeof look.away !== 'number' || !there.thing) return null;
    const area = areaWithCaptions(adjusting.about.project, there.box, there.thing);
    const line = awayLine(area, look.away, going, look);
    return line && { line, going, dial, value: look.away };
  });

  // ---- held ----

  /** The number of the name that is taken, which can be dragged off it. */
  const number = $derived(adjusting.numberOfName);

  type Held =
    | { what: 'box'; handle: Handle; rect: Rect }
    | { what: 'number'; rect: Rect }
    | { what: 'away'; edge: Edge; dial: Dial; value: number };
  let held = $state.raw<
    | (Held & {
        from: { x: number; y: number };
        moves: boolean;
        to: Rect | number;
        /** The edges that it stands at now. */
        lines?: Edges;
      })
    | null
  >(null);
  /** What was let go of, shown until the pages have been made with it. */
  let left = $state.raw<{ to: Rect | number; of: unknown } | null>(null);
  /** The click that comes of a drag when the button is let go of is none. */
  let didDrag = false;

  function begin(event: PointerEvent, what: Held) {
    if (event.button !== 0) return;
    event.stopPropagation();
    didDrag = false;
    const to = what.what === 'away' ? what.value : what.rect;
    held = { ...what, from: { x: event.clientX, y: event.clientY }, moves: false, to };
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
    window.addEventListener('keydown', onkeydown, true);
    window.addEventListener('keyup', onkeydown, true);
  }

  /** Where the pointer was last, and the keys that were held. */
  let last = { clientX: 0, clientY: 0, shiftKey: false, altKey: false };
  function move(event: PointerEvent) {
    if (!held) return;
    event.stopPropagation();
    const { clientX, clientY, shiftKey, altKey } = event;
    last = { clientX, clientY, shiftKey, altKey };
    follow(last);
  }
  function follow(event: typeof last) {
    if (!held || !now?.map || !now.page) return;
    const [x, y] = [event.clientX - held.from.x, event.clientY - held.from.y];
    if (!held.moves && Math.hypot(x, y) < STILL) return;
    didDrag = true;
    const by = [x / scale, y / scale] as const;
    let to: Rect | number;
    let lines: Edges | undefined;
    if (held.what === 'away') {
      const along = held.edge.side === 'left' || held.edge.side === 'right' ? by[0] : by[1];
      to = draggedTo(held.edge, held.dial, along);
    } else {
      const page = moving.paper(now.way.page) ?? now.page;
      const free = event.altKey;
      const edges = free
        ? { xs: [], ys: [] }
        : edgesOn(now.map, page, held.what === 'box' ? box?.name : undefined);
      const drag = { edges, within: NEAR / scale, free };
      // An image keeps its form, unless Shift is held.
      const form = isPictureBox(box ?? undefined) && !event.shiftKey;
      if (held.what === 'box') {
        to = dragged(held.rect, held.handle, by, { ...drag, turn, form });
        // It takes hold by its sides alone, and what stands turned by nothing.
        if (!turn) lines = linesAt(to, { xs: edges.xs, ys: edges.ys });
      } else {
        to = dragged(held.rect, 'whole', by, drag);
        lines = linesAt(to, edges);
      }
    }
    held = { ...held, moves: true, to, lines };
  }

  function end(given: boolean, event?: PointerEvent) {
    const was = held;
    held = null;
    window.removeEventListener('keydown', onkeydown, true);
    window.removeEventListener('keyup', onkeydown, true);
    if (event && (event.currentTarget as Element).hasPointerCapture?.(event.pointerId))
      (event.currentTarget as Element).releasePointerCapture(event.pointerId);
    if (!was?.moves || !given || !now?.map || !now.page) return;
    const thing = moving.thingOf(now.way);
    left = { to: was.to, of: now.map };
    if (was.what === 'away') adjusting.fix(was.to as number, was.dial);
    else if (was.what === 'number') void apart(was.to as Rect);
    else if (thing) void stand(thing, was.to as Rect);
  }

  /** The box is made as large as it was dragged; where nothing could be said, no other pages come that show it. */
  async function stand(thing: Thing, to: Rect) {
    const { project } = adjusting.about;
    const said = project.pagesChanged;
    await moving.stand([{ thing, to }]);
    if (project.pagesChanged === said) left = null;
  }

  function onkeydown(event: KeyboardEvent) {
    // Alt holds at once, also where the pointer rests.
    if (event.key === 'Alt' && held?.moves) {
      event.preventDefault();
      return follow({ ...last, altKey: event.type === 'keydown' });
    }
    if (event.key !== 'Escape' || event.type === 'keyup') return;
    event.preventDefault();
    event.stopPropagation();
    end(false);
  }

  function onclick(event: MouseEvent) {
    if (didDrag) event.stopPropagation();
    didDrag = false;
  }

  onDestroy(() => end(false));

  /** The number stands by itself where it was let go of, and its box is taken once the pages have it. */
  async function apart(rect: Rect) {
    const page = now?.way.page;
    const name = page && (await adjusting.apart(rect));
    if (name) taking.take({ page, box: { name, nth: 0 } });
  }

  // ---- shown ----

  /** What a drag comes to now: while it is dragged, and after until the pages have it. */
  const shown = $derived.by(() => {
    if (held?.moves) return { what: held.what, to: held.to };
    if (left && left.of === now?.map) return { what: null, to: left.to };
    return null;
  });

  /** How a part of the page is placed, in pixels. */
  const placing = ({ x, y, width, height }: Rect) =>
    `left: ${x * scale}px; top: ${y * scale}px; width: ${width * scale}px; height: ${height * scale}px;`;

  const turned = $derived(turn ? ` transform: rotate(${turn}deg);` : '');

  /** What is told beside it while it is dragged: its size where it is made larger, else where it stands. */
  const told = $derived.by(() => {
    if (!held?.moves || !now?.map || !now.page) return '';
    if (held.what === 'away') return lengthTold(held.to as number, 'mm');
    const to = held.to as Rect;
    return held.what === 'box' ? mmBoth(to.width, to.height) : placeTold(now.map, now.page, to);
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

  /** Where a handle of a box is, in pixels from its corner. */
  function handleAt(rect: Rect, handle: Handle): string {
    const [w, h] = [rect.width * scale, rect.height * scale];
    const half = GRIP / 2;
    const left = handle.endsWith('left') ? -half : handle.endsWith('right') ? w - half : half;
    const top = handle.startsWith('top') ? -half : handle.startsWith('foot') ? h - half : half;
    const wide = handle === 'top' || handle === 'foot' ? w - GRIP : GRIP;
    const high = handle === 'left' || handle === 'right' ? h - GRIP : GRIP;
    return `left: ${left}px; top: ${top}px; width: ${Math.max(0, wide)}px; height: ${Math.max(0, high)}px; cursor: ${cursorOf(handle)};`;
  }
  /** The pointer says which way a handle goes, also of what stands turned: in eighths of a round. */
  function cursorOf(handle: Handle): string {
    const ways = [
      'right',
      'foot-right',
      'foot',
      'foot-left',
      'left',
      'top-left',
      'top',
      'top-right',
    ];
    const at = ways.indexOf(handle);
    const way = ways[(((at + Math.round(turn / 45)) % 8) + 8) % 8] as Handle;
    return CURSORS[at < 0 ? handle : way];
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
    <!-- The same is done in the panel beside the pages, by its distance. -->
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
  {@const { x, y, width, height } = box}
  {@const rect = { x, y, width, height }}
  <div class="about" style="{placing(rect)}{turned}">
    <div class="inside" data-box-inside></div>
    <!-- The same is done in the panel beside the pages, by its sizes and where it applies. -->
    {#each handlesOf(box) as handle (handle)}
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
  </div>
{/if}

{#if placeable}
  <div class="about" style={placing(placeable.rect)}>
    <div class="inside" data-placing></div>
  </div>
{/if}

{#if number}
  <!-- The same is done by choosing that the number and the name stand each by itself. -->
  <!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
  <div
    class="number"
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

{#if held?.moves && held.lines && now?.page}
  {@const { width, height } = now.page}
  {@const page = { left: 0, top: 0, width: width * scale, height: height * scale }}
  <HeldLines lines={held.lines} {page} {scale} />
{/if}

{#if shown && typeof shown.to !== 'number'}
  <div class="ghost" data-dragged-to style="{placing(shown.to)}{turned}"></div>
  <!-- What stands turned is told of upright. -->
  <div class="ghost bare" style={placing(aroundOf(shown.to, turn))}>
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
  /* What stands about a box, turned as it is: only its handles take the pointer, and its inside is pressed as the page is. */
  .about {
    pointer-events: none;
  }
  .inside {
    inset: 4.5px;
    pointer-events: auto;
    cursor: move;
    touch-action: none;
  }
  .number {
    cursor: move;
    touch-action: none;
  }
  .number:hover {
    outline: 1px dashed var(--mark);
  }
  .handle {
    pointer-events: auto;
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
  /* Under it, where the pointer does not hide it. */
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
