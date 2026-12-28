<script lang="ts">
  /**
   * What is taken of a page and what a click would take, marked out over
   * its picture: one thing, or several boxes. A line, a small sign or a word that is taken has
   * its paragraph about it in dots, and a cell its table, so that one sees what
   * it is of. A text that shares a line with another, as a note that stands after one, is
   * marked along its lines, from where it begins to where it ends.
   */
  import type { PageMap } from '$lib/api/pages';
  import {
    stepOf,
    thereOn,
    type Area,
    type PageSize,
    type Room,
    type Step,
    type Way,
  } from './ways';

  interface Props {
    map: PageMap;
    size: PageSize;
    /** So many pixels a point is shown as. */
    scale: number;
    taken: readonly Way[];
    next: readonly Way[];
    /** The box that is written in: the cursor and the marked words are drawn by themselves (`writing/Written.svelte`). */
    written?: Way | null;
  }

  let { map, size, scale, taken, next, written = null }: Props = $props();

  /** Where some ways lead to on this page, each place with its way. */
  const areas = (ways: readonly Way[]) =>
    ways.flatMap((way) => thereOn(way, map, size).map(({ area }) => ({ way, area })));
  const within = $derived([
    ...(written ? [written] : []),
    ...taken.flatMap((way): Way[] =>
      way.line || way.sign
        ? [{ ...way, line: undefined, word: undefined, space: undefined, sign: undefined }]
        : way.cell && !way.thing
          ? [{ ...way, cell: undefined }]
          : [],
    ),
  ]);

  /** A little room about words and what else stands free; what is as large as the page, or a cell between its lines, has none. */
  const ROOM: Partial<Record<Step, number>> = {
    word: 1,
    space: 1,
    sign: 1,
    line: 2,
    thing: 4,
    table: 4,
  };
  const room = (way: Way) => ROOM[stepOf(way)] ?? 0;

  /** What is as large as a page is only outlined, taken or pointed at: its colours are to be seen while they are chosen, and its words while they are read. */
  const WHOLE: ReadonlySet<Step> = new Set(['page', 'element', 'document', 'box']);

  function style(area: Area, about: number): string {
    const [x, y] = [area.x * scale - about, area.y * scale - about];
    const [width, height] = [area.width * scale + 2 * about, area.height * scale + 2 * about];
    // What is turned stands as it is told of, and is then turned, the outermost first.
    const turns = (area.turns ?? []).map((turn) => {
      const [cx, cy] = [turn.x * scale - x, turn.y * scale - y];
      return `translate(${cx}px, ${cy}px) rotate(${turn.by}deg) translate(${-cx}px, ${-cy}px)`;
    });
    return (
      `left: ${x}px; top: ${y}px; width: ${width}px; height: ${height}px;` +
      (turns.length ? ` transform: ${turns.join(' ')};` : '')
    );
  }

  /** As round as the corners of the others. */
  const ROUND = 3;
  type Corner = [x: number, y: number];

  /**
   * One frame about lines that stand under each other, each as wide as it is; where the next is all to one side of a
   * line, as where a text begins at the end of one and ends early in the next, one about each. It meets between two
   * lines, and goes no further over the first and under the last, where a line of another text may be.
   */
  function along(lines: readonly Room[], about: number): string {
    const rows = lines.map(({ x, y, width, height }) => ({
      left: Math.round(x * scale - about) + 0.5,
      right: Math.round((x + width) * scale + about) - 0.5,
      top: y * scale,
      foot: (y + height) * scale,
    }));
    const between = rows.slice(1).map(({ top }, n) => (rows[n].foot + top) / 2);
    const over = Math.max(0, Math.min(about, between[0] - rows[0].foot));
    const heights = [rows[0].top - over, ...between, rows[rows.length - 1].foot + over].map(
      (y) => Math.round(y) + 0.5,
    );
    const frames: { right: Corner[]; left: Corner[] }[] = [];
    rows.forEach(({ left, right }, n) => {
      const before = rows[n - 1];
      if (!before || left >= before.right || right <= before.left)
        frames.push({ right: [], left: [] });
      const frame = frames[frames.length - 1];
      frame.right.push([right, heights[n]], [right, heights[n + 1]]);
      frame.left.push([left, heights[n]], [left, heights[n + 1]]);
    });
    return frames.map(({ right, left }) => closed([...right, ...left.reverse()])).join('');
  }

  /** A line through some corners and back to the first, round at each. */
  function closed(corners: readonly Corner[]): string {
    const towards = ([x, y]: Corner, [toX, toY]: Corner) => {
      const far = Math.hypot(toX - x, toY - y);
      const by = far ? Math.min(ROUND, far / 2) / far : 0;
      return `${x + (toX - x) * by} ${y + (toY - y) * by}`;
    };
    const parts = corners.map((at, n) => {
      const [before, after] = [corners.at(n - 1)!, corners[(n + 1) % corners.length]];
      return `${n ? 'L' : 'M'}${towards(at, before)}Q${at[0]} ${at[1]} ${towards(at, after)}`;
    });
    return `${parts.join('')}Z`;
  }

  const turned = ({ turns }: Area) =>
    turns?.map(({ x, y, by }) => `rotate(${by} ${x * scale} ${y * scale})`).join(' ');
</script>

{#snippet frame(kind: 'within' | 'next' | 'taken', area: Area, about: number, whole = false)}
  {@const said = { [`data-${kind}`]: kind === 'within' ? undefined : '' }}
  {#if area.lines}
    <svg aria-hidden="true">
      <path class={kind} {...said} d={along(area.lines, about)} transform={turned(area)} />
    </svg>
  {:else}
    <div class={kind} class:whole {...said} style={style(area, about)}></div>
  {/if}
{/snippet}

{#each areas(within) as { area }, i (i)}
  {@render frame('within', area, 4)}
{/each}
{#each areas(next) as { way, area }, i (i)}
  {@render frame('next', area, room(way), WHOLE.has(stepOf(way)))}
{/each}
{#each areas(taken) as { way, area }, i (i)}
  {@render frame('taken', area, room(way), WHOLE.has(stepOf(way)))}
{/each}

<style>
  /* The page is white in every colour of the window, and what is marked on it is seen against that. */
  div,
  svg {
    --mark: #3f7174;
  }
  div {
    box-sizing: border-box;
    position: absolute;
    border-radius: 3px;
    transform-origin: 0 0;
    pointer-events: none;
  }
  svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
  }
  path {
    stroke: var(--edge);
    fill: var(--ground);
  }
  .taken {
    --edge: var(--mark);
    --ground: color-mix(in srgb, var(--mark) 13%, transparent);
    border: 1px solid var(--edge);
    background: var(--ground);
  }
  .taken.whole {
    background: none;
    box-shadow: inset 0 0 0 1px var(--mark);
  }
  .next {
    --edge: color-mix(in srgb, var(--mark) 45%, transparent);
    --ground: color-mix(in srgb, var(--mark) 5%, transparent);
    border: 1px solid var(--edge);
    background: var(--ground);
  }
  .next.whole {
    background: none;
  }
  .within {
    --edge: color-mix(in srgb, var(--mark) 60%, transparent);
    --ground: none;
    border: 1px dotted var(--edge);
  }
  path.within {
    stroke-dasharray: 1 2;
  }
</style>
