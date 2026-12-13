<script lang="ts">
  /**
   * What is taken of a page and what a click would take, marked out over
   * its picture. A line or a word that is taken has its paragraph about it
   * in dots, and a cell its table, so that one sees what it is of.
   */
  import type { PageMap } from '$lib/api/pages';
  import { stepOf, thereOn, type Area, type PageSize, type Step, type Way } from './ways';

  interface Props {
    map: PageMap;
    size: PageSize;
    /** So many pixels a point is shown as. */
    scale: number;
    taken: Way | null;
    next: Way | null;
  }

  let { map, size, scale, taken, next }: Props = $props();

  const areas = (way: Way | null) =>
    way ? thereOn(way, map, size).map((there) => there.area) : [];
  const within = $derived(
    taken?.line
      ? { ...taken, line: undefined, word: undefined, space: undefined }
      : taken?.cell && !taken.thing
        ? { ...taken, cell: undefined }
        : null,
  );

  /** A little room about words and what else stands free; what is as large as the page, or a cell between its lines, has none. */
  const ROOM: Partial<Record<Step, number>> = { word: 1, space: 1, line: 2, thing: 4, table: 4 };
  const room = (way: Way | null) => (way && ROOM[stepOf(way)]) ?? 0;

  /** What is as large as a page is only outlined: its colours are to be seen while they are chosen. */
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

{#each areas(within) as area, i (i)}
  <div class="within" style={style(area, 4)}></div>
{/each}
{#each areas(next) as area, i (i)}
  <div class="next" data-next style={style(area, room(next))}></div>
{/each}
{#each areas(taken) as area, i (i)}
  <div
    class="taken"
    class:whole={WHOLE.has(stepOf(taken!))}
    data-taken
    style={style(area, room(taken))}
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
  .within {
    border: 1px dotted color-mix(in srgb, var(--mark) 60%, transparent);
  }
</style>
