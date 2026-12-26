<script lang="ts">
  /**
   * What is taken of a page and what a click would take, marked out over
   * its picture: one thing, or several boxes. A line, a small sign or a word that is taken has
   * its paragraph about it in dots, and a cell its table, so that one sees what
   * it is of.
   */
  import type { PageMap } from '$lib/api/pages';
  import { stepOf, thereOn, type Area, type PageSize, type Step, type Way } from './ways';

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
</script>

{#each areas(within) as { area }, i (i)}
  <div class="within" style={style(area, 4)}></div>
{/each}
{#each areas(next) as { way, area }, i (i)}
  <div
    class="next"
    class:whole={WHOLE.has(stepOf(way))}
    data-next
    style={style(area, room(way))}
  ></div>
{/each}
{#each areas(taken) as { way, area }, i (i)}
  <div
    class="taken"
    class:whole={WHOLE.has(stepOf(way))}
    data-taken
    style={style(area, room(way))}
  ></div>
{/each}

<style>
  /* The page is white in every colour of the window, and what is marked on it is seen against that. */
  div {
    --mark: #3f7174;
    box-sizing: border-box;
    position: absolute;
    border-radius: 3px;
    transform-origin: 0 0;
    pointer-events: none;
  }
  .taken {
    border: 1px solid var(--mark);
    background: color-mix(in srgb, var(--mark) 13%, transparent);
  }
  .taken.whole {
    background: none;
    box-shadow: inset 0 0 0 1px var(--mark);
  }
  .next {
    border: 1px solid color-mix(in srgb, var(--mark) 45%, transparent);
    background: color-mix(in srgb, var(--mark) 5%, transparent);
  }
  .next.whole {
    background: none;
  }
  .within {
    border: 1px dotted color-mix(in srgb, var(--mark) 60%, transparent);
  }
</style>
