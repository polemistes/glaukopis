<script lang="ts">
  /**
   * The small bar at what is taken of a page (the plan of the new
   * typesetting, steps 9 and 10): over, the path to it from outside in,
   * whose steps lead out again; under that what can be adjusted of it. Each
   * dial is there by its name and how it is now, and the one that is chosen
   * has what turns it: a field to write in, less and more, the pin, and what
   * lets go of what was said. Last is where it holds. What can be adjusted is
   * in `adjusting.ts`; what is not is only told. Words that lead somewhere
   * have a button that goes there (`leading.ts`). Of the number of an element
   * that stands by itself, *Back to the name* sets it with its name again.
   *
   * It stands where `bar-place.ts` says, in what is scrolled, and goes with
   * it. While the pointer is on it and presses, it stays where it is, though
   * what is taken grows or moves: so one can press again and again.
   */
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import ExternalLink from '@lucide/svelte/icons/external-link';
  import Minus from '@lucide/svelte/icons/minus';
  import Pin from '@lucide/svelte/icons/pin';
  import Plus from '@lucide/svelte/icons/plus';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import Undo2 from '@lucide/svelte/icons/undo-2';
  import { tick, untrack } from 'svelte';
  import type { Leads } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import { openMenu } from '$lib/ui/menu.svelte';
  import Select from '$lib/ui/Select.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import { isChosen, keyOf, lookOf, type Dial } from './adjusting';
  import type { Adjusting } from './adjusting.svelte';
  import { backItems } from './boxes/back';
  import BoxContains from './boxes/BoxContains.svelte';
  import { offersContains } from './boxes/contained';
  import { barPlace, type Frame } from './bar-place';
  import ColourField from './fields/ColourField.svelte';
  import FontField from './fields/FontField.svelte';
  import InStep from './in-step/InStep.svelte';
  import type { Laid } from './laid';
  import Placed from './moving/Placed.svelte';
  import PageEnds from './ending/PageEnds.svelte';
  import TieWord from './ties/TieWord.svelte';
  import PageDesign from './designs/PageDesign.svelte';
  import PageNumbersBar from './numbers/PageNumbersBar.svelte';
  import { leadsOf, leadTold } from './leading';
  import LengthField from './LengthField.svelte';
  import type { Taking } from './taking.svelte';
  import BoxOf from './through/BoxOf.svelte';
  import { ALWAYS_TOLD, factsOf, lengthTold, nameOf, SPACES_TOLD, spacesTold } from './told';
  import { isNumberBox, pathOf, stepOf, type Area } from './ways';

  interface Props {
    taking: Taking;
    adjusting: Adjusting;
    laid: Laid;
    scale: number;
    /** What is seen of what is scrolled, in pixels. */
    view: Frame;
    /** Gives the pages the keys, when something in the bar is done with them. */
    onkeys: () => void;
    /** Goes where words lead. */
    onfollow: (leads: Leads) => void;
    /** Shows everything about what is taken (`everything/`). */
    oneverything: () => void;
  }

  let { taking, adjusting, laid, scale, view, onkeys, onfollow, oneverything }: Props = $props();

  const taken = $derived(taking.taken!);
  const about = $derived(adjusting.about);
  const there = $derived(adjusting.there);
  const path = $derived(pathOf(taken, about.pages[taken.page - 1]?.on));
  const dials = $derived(adjusting.dials);
  const facts = $derived(
    factsOf(taken, about, there, adjusting.now && lookOf(adjusting.now)).filter(
      (fact) => !dials.length || ALWAYS_TOLD.includes(fact.id),
    ),
  );
  // What a box contains is chosen in the bar where it can be, and not told besides.
  const factsShown = $derived(facts.filter((fact) => fact.id !== 'carries' || !contains));
  /** The box that is taken, where what it contains is chosen in the bar. */
  const contains = $derived(
    stepOf(taken) === 'box' && offersContains(there?.box) ? there!.box! : null,
  );

  const leads = $derived(leadsOf(taken, taking.look));

  /** The box that prints the number of the page is taken: what is said there is the numbers of pages (`numbers/`). */
  const numbered = $derived(stepOf(taken) === 'box' && isNumberBox(there?.box));

  // ---- turning a dial ----

  const told = ({ of, value, unit, choices }: Dial) =>
    of === 'length'
      ? lengthTold(value as number, unit)
      : of === 'spaces'
        ? t(spacesTold(value as number))
        : of === 'number'
          ? String(value) || t('pages-number-none')
          : of === 'choice'
            ? (choices?.find((one) => one.value === value)?.label ?? String(value ?? ''))
            : of === 'share'
              ? `${Math.round(Number(value) * 100)} %`
              : of === 'switch'
                ? t(value === true ? 'adjust-on' : 'adjust-off')
                : String(value ?? '');

  /** What a dial is chosen from: its choices, as the label of an image; the number of a heading from its forms, and none. */
  const forms = (dial: Dial) =>
    dial.choices
      ? [...dial.choices]
      : [
          { value: '', label: t('pages-number-none') },
          ...(dial.options ?? []).map((form) => ({ value: form, label: form })),
        ];

  /** Where what is asked of the dial holds. */
  const holds = $derived(adjusting.dial && adjusting.stands(adjusting.dial).place);

  function whereMenu(event: MouseEvent) {
    const now = holds;
    openMenu(event.currentTarget as HTMLElement, [
      ...adjusting.places.map((place) => ({
        label: place.name,
        checked: !!now && keyOf(place) === keyOf(now),
        action: () => adjusting.choose(place),
      })),
      ...backItems(adjusting),
    ]);
  }

  /** A press on a button leaves the keys with the pages. */
  function onmousedown(event: MouseEvent) {
    if (!(event.target as Element).closest('input, select')) event.preventDefault();
  }

  // ---- where the bar stands ----

  let size = $state({ width: 0, height: 0 });

  /** What a part of a page takes in what is scrolled; of what is turned, what it is seen to take. */
  function frameOf(area: Area): Frame {
    let points = [
      [area.x, area.y],
      [area.x + area.width, area.y],
      [area.x, area.y + area.height],
      [area.x + area.width, area.y + area.height],
    ];
    for (const { x, y, by } of [...(area.turns ?? [])].reverse()) {
      const a = (by * Math.PI) / 180;
      points = points.map(([px, py]) => [
        x + (px - x) * Math.cos(a) - (py - y) * Math.sin(a),
        y + (px - x) * Math.sin(a) + (py - y) * Math.cos(a),
      ]);
    }
    const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
    const [x, y] = [Math.min(...xs), Math.min(...ys)];
    const i = taken.page - 1;
    return {
      left: laid.lefts[i] + x * scale,
      top: laid.tops[i] + y * scale,
      width: (Math.max(...xs) - x) * scale,
      height: (Math.max(...ys) - y) * scale,
    };
  }
  const usual = $derived.by(() => {
    if (!there) return null;
    const { point } = taking;
    const clicked = point && {
      x: laid.lefts[point.page - 1] + point.x * scale,
      y: laid.tops[point.page - 1] + point.y * scale,
    };
    return barPlace(frameOf(there.area), size, view, clicked);
  });

  /** Where in the view it stays, while something is turned by the pointer. */
  let stays = $state.raw<{ left: number; top: number } | null>(null);
  function stay() {
    if (place) stays = { left: place.left - view.left, top: place.top - view.top };
  }
  const leave = () => (stays = null);
  const place = $derived.by(() => {
    if (!stays) return usual;
    const [left, top] = [view.left + stays.left, view.top + stays.top];
    // Its point is there only while it is at what it belongs to.
    const at = usual && Math.abs(usual.left - left) < 1 && Math.abs(usual.top - top) < 1;
    return { left, top, side: at ? usual.side : null, point: at ? usual.point : 0 };
  });
  $effect(() => {
    void taking.takes;
    untrack(leave);
  });
  $effect(() => {
    if (!adjusting.dragging) return;
    untrack(stay);
    return leave;
  });
</script>

<!-- Several words in one place, of which one is seen: what stands after it does not move when that is another. -->
{#snippet steady(words: readonly string[], shown: string)}
  <span class="steady">
    {#each words as word (word)}
      <span class:unseen={word !== shown} aria-hidden={word !== shown}>{word}</span>
    {/each}
  </span>
{/snippet}

{#snippet turned(dial: Dial)}
  <div class="dial" data-dial={dial.id} data-told={told(dial)} data-on>
    <span class="name">{dial.name}</span>
    {#if dial.of === 'length'}
      {#key `${taking.takes} ${dial.id}`}
        <LengthField
          label={dial.name}
          told={told(dial)}
          unit={dial.unit}
          onfix={(points) => adjusting.fix(points)}
          ondone={onkeys}
        />
      {/key}
    {:else if dial.of === 'font'}
      <span class="chosen" data-dial-value>
        <FontField
          label={dial.name}
          value={String(dial.value ?? '')}
          carried={adjusting.carried}
          instead={adjusting.instead}
          onchange={(chosen) => {
            adjusting.fix(chosen);
            // The chooser gives the keys back to its button as it closes.
            void tick().then(onkeys);
          }}
        />
      </span>
    {:else if dial.of === 'colour'}
      <span class="chosen" data-dial-value>
        <ColourField
          label={dial.name}
          colours={(adjusting.now?.whole?.look?.colours as Record<string, string>) ?? {}}
          value={dial.value as string | null}
          named={dial.named}
          onchange={(chosen) => {
            adjusting.fix(chosen);
            void tick().then(onkeys);
          }}
        />
      </span>
    {:else if dial.of === 'switch'}
      <button
        type="button"
        class="switch"
        role="switch"
        aria-checked={dial.value === true}
        aria-label={dial.name}
        data-dial-value
        onclick={() => {
          adjusting.fix(dial.value !== true);
          onkeys();
        }}
      >
        <span class="knob"></span>
      </button>
    {:else if isChosen(dial)}
      <span class="chosen" data-dial-value>
        <Select
          value={String(dial.value)}
          options={forms(dial)}
          size="sm"
          ariaLabel={dial.name}
          onchange={(chosen) => {
            adjusting.fix(chosen);
            onkeys();
          }}
        />
      </span>
    {:else if dial.of === 'spaces'}
      <span class="value" data-dial-value>
        {@render steady(
          SPACES_TOLD.map((id) => t(id)),
          told(dial),
        )}
      </span>
    {:else}
      <span class="value" data-dial-value>{told(dial)}</span>
    {/if}
    {#if !isChosen(dial)}
      <button
        type="button"
        class="tool"
        disabled={!adjusting.canLess}
        data-less
        onclick={() => adjusting.ask(-1)}
      >
        <Minus size={13} />{dial.less}
      </button>
      <button type="button" class="tool" data-more onclick={() => adjusting.ask(1)}>
        <Plus size={13} />{dial.more}
      </button>
    {/if}
    {#if adjusting.canFix}
      <button
        type="button"
        class="tool"
        class:on={adjusting.fixed}
        aria-pressed={adjusting.fixed}
        data-pin
        onclick={() => adjusting.pin()}
      >
        <Pin size={13} />
        {@render steady(
          [t('pages-fix'), t('pages-fixed')],
          t(adjusting.fixed ? 'pages-fixed' : 'pages-fix'),
        )}
      </button>
    {/if}
    <button
      type="button"
      class="tool"
      class:unseen={!adjusting.said}
      aria-label={t('pages-let-go')}
      disabled={!adjusting.said}
      data-let-go
      use:tooltip={{ text: t('pages-let-go'), side: 'bottom' }}
      onclick={() => adjusting.letGo()}
    >
      <RotateCcw size={13} />
    </button>
  </div>
{/snippet}

{#if place}
  <!-- Shown once it has a size, by which it is placed. -->
  <!-- svelte-ignore a11y_interactive_supports_focus -->
  <div
    class="bar"
    class:unseen={!size.width}
    role="toolbar"
    aria-label={t('pages-taken')}
    data-taken-bar={stepOf(taken)}
    style:left="{place.left}px"
    style:top="{place.top}px"
    style:max-width="{Math.max(160, view.width - 16)}px"
    bind:offsetWidth={size.width}
    bind:offsetHeight={size.height}
    {onmousedown}
    onpointerdown={stay}
    onpointerleave={() => !adjusting.dragging && leave()}
    onwheel={leave}
  >
    <div class="path">
      {#each path as way, i (i)}
        {#if i}<ChevronRight size={11} aria-hidden="true" />{/if}
        {#if i === path.length - 1}
          <span class="step here" data-step={stepOf(way)}>{nameOf(way, about, there)}</span>
        {:else}
          <button
            type="button"
            class="step"
            data-step={stepOf(way)}
            onclick={() => taking.take(way)}
          >
            {nameOf(way, about, adjusting.on(way))}
          </button>
        {/if}
      {/each}
    </div>
    <PageDesign {taking} {adjusting} {onkeys} />
    {#if factsShown.length}
      <dl>
        {#each factsShown as fact (fact.id)}
          <div data-fact={fact.id}>
            <dt>{fact.name}</dt>
            <dd>{fact.value}</dd>
          </div>
        {/each}
      </dl>
    {/if}
    {#if numbered}
      <div class="dials">
        <PageNumbersBar {adjusting} page={taken.page} {onkeys} />
        <button
          type="button"
          class="tool everything"
          aria-label={t('adjust-everything')}
          data-everything-open
          use:tooltip={{ text: t('adjust-everything'), side: 'bottom' }}
          onclick={oneverything}
        >
          <Ellipsis size={15} />
        </button>
      </div>
    {:else if dials.length || adjusting.places.length}
      <div class="dials">
        {#if contains}<BoxContains {adjusting} box={contains} {onkeys} />{/if}
        {#if contains}<InStep {adjusting} box={contains} {onkeys} />{/if}
        {#each dials as dial (dial.id)}
          {#if dial.id === adjusting.dial?.id}
            {@render turned(dial)}
          {:else}
            <button
              type="button"
              class="dial tool"
              data-dial={dial.id}
              data-told={told(dial)}
              onclick={() => adjusting.chooseDial(dial.id)}
            >
              <span class="name">{dial.name}</span>
              {#if dial.of === 'colour'}
                <span
                  class="swatch"
                  data-dial-value={told(dial)}
                  style:background={String(dial.value ?? 'transparent')}
                ></span>
              {:else}
                <span class="value" data-dial-value>{told(dial)}</span>
              {/if}
            </button>
          {/if}
        {/each}
        {#if adjusting.through}<BoxOf through={adjusting.through} />{/if}
        {#if holds}
          <span class="rule" role="separator"></span>
          <button
            type="button"
            class="tool where"
            aria-haspopup="menu"
            aria-label={t('pages-holds', { place: holds.name })}
            data-holds={keyOf(holds)}
            onclick={whereMenu}
          >
            <span class="place">{holds.name}</span>
            <ChevronDown size={12} />
          </button>
        {/if}
        {#if adjusting.places.length}
          <button
            type="button"
            class="tool everything"
            aria-label={t('adjust-everything')}
            data-everything-open
            use:tooltip={{ text: t('adjust-everything'), side: 'bottom' }}
            onclick={oneverything}
          >
            <Ellipsis size={15} />
          </button>
        {/if}
      </div>
    {/if}
    <Placed {taking} {adjusting} {onkeys} />
    <TieWord {taking} {onkeys} />
    <PageEnds {adjusting} {onkeys} />
    {#if adjusting.numberApart}
      <button
        type="button"
        class="tool"
        data-back-to-name
        onclick={() => {
          adjusting.backToTheName();
          onkeys();
        }}
      >
        <Undo2 size={13} />{t('pages-back-to-name')}
      </button>
    {/if}
    {#if leads}
      {@const where = leadTold(leads, about.pages, taken.page)}
      <button type="button" class="tool leads" data-leads onclick={() => onfollow(leads)}>
        {#if 'address' in leads}<ExternalLink size={13} />{:else}<ArrowRight size={13} />{/if}
        <span class="place">{where}</span>
      </button>
    {/if}
    {#if place.side}
      <span class="point {place.side}" style:left="{place.point}px" aria-hidden="true"></span>
    {/if}
  </div>
{/if}

<style>
  /* A switch that is on or off, as Make smaller to fit. */
  .switch {
    position: relative;
    width: 28px;
    height: 16px;
    border: none;
    border-radius: 8px;
    padding: 0;
    background: var(--line-strong);
    cursor: pointer;
  }
  .switch[aria-checked='true'] {
    background: var(--accent-strong);
  }
  .switch .knob {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: white;
    transition: left 0.1s;
  }
  .switch[aria-checked='true'] .knob {
    left: 14px;
  }
  /* The colour of what is taken, as it is printed. */
  .swatch {
    display: inline-block;
    width: 14px;
    height: 14px;
    border: 1px solid var(--line-strong);
    border-radius: 3px;
    vertical-align: middle;
  }
  .bar {
    position: absolute;
    z-index: 2;
    width: max-content;
    padding: 7px 12px 8px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    box-shadow: var(--shadow-2);
    color: var(--ink);
    font-size: var(--text-sm);
    cursor: default;
  }
  .unseen {
    visibility: hidden;
  }
  .path {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1px 3px;
    color: var(--ink-4);
    font-size: var(--text-xs);
  }
  .path :global(svg) {
    flex: none;
  }
  .step {
    max-width: 22ch;
    margin: 0;
    padding: 1px 3px;
    overflow: hidden;
    border: 0;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink-3);
    font: inherit;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .step:first-child {
    margin-left: -3px;
  }
  button.step:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .here {
    color: var(--accent-strong);
    font-weight: 600;
  }
  dl {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 16px;
    margin: 3px 0 0;
  }
  dl > div {
    display: flex;
    gap: 6px;
    min-width: 0;
  }
  dt {
    color: var(--ink-3);
  }
  dd {
    margin: 0;
    overflow: hidden;
    font-weight: 500;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .dials,
  .dial {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 4px;
  }
  /* As high with a chooser of fonts in it as without. */
  .dials {
    gap: 4px 10px;
    min-height: 26px;
    margin-top: 4px;
  }
  .dial {
    flex-wrap: nowrap;
  }
  .name {
    margin-right: 2px;
    font-weight: 600;
    white-space: nowrap;
  }
  .value {
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .chosen {
    display: inline-flex;
    width: 170px;
  }
  .chosen > :global(*) {
    flex: 1;
  }
  .steady {
    display: inline-grid;
    text-align: start;
  }
  .steady > span {
    grid-area: 1 / 1;
  }
  .tool {
    display: inline-flex;
    align-items: center;
    gap: 4px;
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
  .tool:hover:not(:disabled) {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .tool:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .tool.on {
    background: var(--accent-soft);
    color: var(--accent-strong);
  }
  .dial.tool {
    margin: 0 -6px;
  }
  .dial.tool .name {
    color: var(--ink-3);
    font-weight: 400;
  }
  .rule {
    flex: none;
    width: 1px;
    height: 16px;
    background: var(--line);
  }
  .everything {
    margin: 0 -6px 0 auto;
    padding: 0 5px;
  }
  .where {
    margin: 0 -6px;
    color: var(--ink);
    font-weight: 500;
  }
  .leads {
    max-width: calc(100% + 12px);
    margin: 2px -6px 0;
  }
  .leads .place {
    min-width: 0;
    max-width: 44ch;
  }
  .place {
    max-width: 26ch;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .point {
    position: absolute;
    width: 10px;
    height: 10px;
    margin-left: -5px;
    border: solid var(--line-strong);
    border-width: 0 1px 1px 0;
    background: var(--paper-raised);
    transform: rotate(45deg);
  }
  .point.foot {
    bottom: -6px;
  }
  .point.top {
    top: -6px;
    transform: rotate(225deg);
  }
</style>
