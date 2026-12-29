<script lang="ts">
  /**
   * Of an image, a table or an equation of a text, in the panel beside the pages: *Position*, in line or
   * on the page, where across it stands there, and whether that is the page of the text before it or
   * after it (`position.ts`). Whether text goes round it is a setting of it in all cases (*Text wrap*),
   * but of an equation in line, which has the text above and below it.
   */
  import type { BoxSaid } from '$lib/api/pages';
  import { sayDesignIn } from '$lib/document/designs';
  import { asStep } from '$lib/project/model/design-paths';
  import { t } from '$lib/i18n';
  import Segmented from '$lib/ui/Segmented.svelte';
  import Select from '$lib/ui/Select.svelte';
  import type { Adjusting } from '../adjusting.svelte';
  import { drawBox, drawnOf, letBoxGo, letDrawnGo, sayOfDrawn } from '../drawn-boxes';
  import Field from '../panel/Field.svelte';
  import { settingsSaid } from '../boxes/in-design';
  import type { Taking } from '../taking.svelte';
  import { stepOf, type Way } from '../ways';
  import { textBeside } from './beside';
  import { areaWithCaptions, isPlacedSaid, placeableOf, placedSaid } from './placing';
  import { acrossOf, positionOf, saidAcross, saidAt, type Across, type Position } from './position';

  interface Props {
    adjusting: Adjusting;
    taking: Taking;
    /** Gives the pages the keys, when something has been chosen. */
    onkeys: () => void;
  }

  let { adjusting, taking, onkeys }: Props = $props();

  const now = $derived(adjusting.now);
  const { project, at } = $derived(adjusting.about);
  const there = $derived(now?.there);

  /** What stands in its text, in line. */
  const inLine = $derived(now && there ? placeableOf(project, now.way, there) : null);
  /** The box that such a thing is in, on this page alone, with what is said of it. */
  const placed = $derived.by(() => {
    const box = there?.box;
    if (!now?.map || box?.carries !== 'figure') return null;
    const drawn = drawnOf(project, box);
    if (drawn) return isPlacedSaid(drawn.said) ? { box, drawn, said: drawn.said } : null;
    const { own, design } = now.map;
    const isOwn = own && design && box.path?.startsWith(`pages/${asStep(design)}/`);
    const look = stepOf(now.way) === 'box' ? now.told?.look : undefined;
    return isOwn ? { box, drawn: undefined, said: look ?? {} } : null;
  });
  const position = $derived<Position>(placed ? positionOf(placed.said) : 'line');
  const area = $derived(placed ? placed.box : null);
  const across = $derived(area && now?.map && now.page ? acrossOf(now.map, now.page, area) : null);
  /** Where it was written. */
  const home = $derived.by(() => {
    if (inLine) return inLine.home;
    const place = placed?.box.things[0]?.place;
    return place?.element ? { element: place.element, steps: place.steps } : null;
  });
  const beside = $derived(
    home?.steps ? textBeside(project, home.element, home.steps) : { before: null, after: null },
  );
  const side = $derived(placed?.said.with === 'after' ? 'after' : 'before');

  /** Says something of its box: what is undefined is said no more. */
  function say(more: Record<string, unknown>) {
    if (!placed) return;
    const { box, drawn } = placed;
    adjusting.change(() => {
      if (drawn) return sayOfDrawn(project, at, drawn, more as BoxSaid);
      // In a design a box may be said whole: what it is to say no more is nothing there.
      const all = Object.entries(more).map(([name, value]) => [name, value ?? null]);
      sayDesignIn(project, at, settingsSaid(project, at, box.path!, Object.fromEntries(all), true));
    });
  }

  /** It is given a place on the page that it is on: as wide as it is, and the box that it then is, is taken. */
  function place(to: Exclude<Position, 'line'>) {
    const [map, page, thing] = [now?.map, now?.page, there?.thing];
    if (!map || !page || !thing || !there?.box || !inLine) return;
    const { y, height } = areaWithCaptions(project, there.box, thing);
    const own = { x: thing.x, y, width: thing.width, height };
    const away = now?.told?.look.away;
    const said = { ...placedSaid(map, page, own, inLine, away), ...saidAt(to, map, page, own) };
    const all = Object.fromEntries(Object.entries(said).filter(([, value]) => value !== undefined));
    let name: string | null = null;
    adjusting.change(() => (name = drawBox(project, at, map, all as BoxSaid, inLine.home)));
    if (name) void taking.take({ page: now!.way.page, box: { name, nth: 0 } });
  }

  /** It stands in its text again, and is taken there. */
  function backInLine() {
    if (!placed || !now) return;
    const { box, drawn } = placed;
    const thing = box.things[0];
    adjusting.change(() => (drawn ? letDrawnGo(project, drawn) : letBoxGo(project, at, box.path!)));
    if (!thing) return;
    const { kind, style, place } = thing;
    const it = { kind, style, place };
    const way: Way = { page: now.way.page, box: { name: 'text', nth: 0 } };
    void taking.take(kind === 'table' ? { ...way, table: it } : { ...way, thing: it });
  }

  function choose(to: Position) {
    if (to === 'line') backInLine();
    else if (!placed) place(to);
    else if (now?.map && now.page) say(saidAt(to, now.map, now.page, placed.box));
    onkeys();
  }

  const positions = (['line', 'top', 'foot', 'free'] as const).map((value) => ({
    value,
    label: t(`pages-position-${value}`),
  }));
  const acrosses = (['start', 'middle', 'end'] as const).map((value) => ({
    value,
    label: t(`adjust-${value}`),
  }));
  const sides = $derived(
    (['before', 'after'] as const).map((value) => ({
      value,
      label: t(`pages-text-${value}`),
      disabled: beside[value] === null,
    })),
  );
</script>

{#if inLine || placed}
  <div data-position={position}>
    <Field name={t('pages-position')}>
      <Select
        ariaLabel={t('pages-position')}
        size="sm"
        value={position}
        options={positions}
        onchange={choose}
      />
    </Field>
  </div>
  {#if placed}
    <div data-position-across={across ?? ''}>
      <Field name={t('adjust-stands')}>
        <Segmented
          size="sm"
          label={t('adjust-stands')}
          value={across ?? ''}
          options={acrosses}
          onchange={(value) => {
            if (now?.map && now.page)
              say(saidAcross(value as Across, now.map, now.page, placed.box));
            onkeys();
          }}
        />
      </Field>
    </div>
  {/if}
  <div data-position-page={side}>
    <Field name={t('pages-page-of')}>
      <Select
        ariaLabel={t('pages-page-of')}
        size="sm"
        value={side}
        options={sides}
        disabled={!placed?.drawn}
        onchange={(value) => {
          say({ with: value === 'after' ? 'after' : undefined });
          onkeys();
        }}
      />
    </Field>
  </div>
  {#if inLine?.kind === 'formula'}
    <Field name={t('adjust-around')}>
      <Select
        ariaLabel={t('adjust-around')}
        size="sm"
        value="none"
        options={[{ value: 'none', label: t('adjust-around-none') }]}
        disabled
      />
    </Field>
  {/if}
{/if}
