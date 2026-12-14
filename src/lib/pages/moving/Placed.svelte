<script lang="ts">
  /**
   * What the bar at what is taken of a page says of where it stands and how
   * text goes about it (the plan of the new typesetting, step 19, sketches 9,
   * 16 and 23). Of a thing placed fixed, a picture that was dragged out of its
   * text: where it stands, in a word, the pin that is on, and the arrow that
   * lets it go, after which it stands in its text again. Of a picture in the
   * text, and of a box: how the text goes about it and how far it keeps, with
   * Nearer and Farther (`around.ts`). The rest of the bar is `TakenBar.svelte`.
   */
  import Minus from '@lucide/svelte/icons/minus';
  import Pin from '@lucide/svelte/icons/pin';
  import Plus from '@lucide/svelte/icons/plus';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import { t } from '$lib/i18n';
  import Select from '$lib/ui/Select.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import type { Dial } from '../adjusting';
  import type { Adjusting } from '../adjusting.svelte';
  import LengthField from '../LengthField.svelte';
  import type { Taking } from '../taking.svelte';
  import { lengthTold } from '../told';
  import { isPictureBox, stepOf } from '../ways';
  import { goingOfBox, goingOfPicture, isShaped, saidOfBox, type Going } from './around';
  import { isPlacedSaid, standsAt } from './placing';

  interface Props {
    taking: Taking;
    adjusting: Adjusting;
    /** Gives the pages the keys, when something here is done with them. */
    onkeys: () => void;
  }

  let { taking, adjusting, onkeys }: Props = $props();

  const now = $derived(adjusting.now);
  const look = $derived((now?.told?.look ?? {}) as Readonly<Record<string, unknown>>);
  const dialOf = (id: string): Dial | undefined =>
    adjusting.groups.flatMap((group) => group.dials).find((dial) => dial.id === id);

  /** Of a thing placed fixed, where it stands, in a word. */
  const placed = $derived.by(() => {
    const [drawn, there] = [adjusting.drawn, now?.there];
    if (!drawn || !isPlacedSaid(drawn.said) || !there || !now?.map || !now.page) return null;
    return t(`pages-placed-${standsAt(now.map, now.page, there.area)}`);
  });

  /** How text goes about what is taken, and by what that is said; nothing where it is of nothing that text goes about. */
  const around = $derived.by(() => {
    const there = now?.there;
    if (!now?.map || !there?.box || !now.told) return null;
    const step = stepOf(now.way);
    if (step === 'box') {
      const away = dialOf('boxAway');
      if (!away || !dialOf('around')) return null;
      const box = there.box;
      const going = goingOfBox(look, now.map, box.name);
      const shaped = isShaped(look, isPictureBox(box));
      return { box: true, away, going: !shaped && going === 'square' ? 'shape' : going, shaped };
    }
    if (step !== 'thing' || now.way.thing?.kind !== 'picture' || isPictureBox(there.box))
      return null;
    const [away, chosen] = [dialOf('away'), dialOf('around')];
    if (!away || !chosen) return null;
    return { box: false, away, chosen, going: goingOfPicture(look), shaped: true };
  });

  /** What text can do about it: round it, above and below it, and of a box over or under it. */
  const options = $derived.by(() => {
    if (!around) return [];
    const round = t('pages-text-round');
    const ways: { value: Going; label: string; group?: string }[] = around.shaped
      ? [
          { value: 'shape', label: t('pages-text-round-shape'), group: round },
          { value: 'square', label: t('pages-text-round-square'), group: round },
        ]
      : [{ value: 'shape', label: round }];
    ways.push({ value: 'none', label: t('pages-text-above-below') });
    if (around.box)
      ways.push(
        { value: 'over', label: t('pages-text-over') },
        { value: 'under', label: t('pages-text-under') },
      );
    return ways;
  });

  function go(going: Going) {
    if (!around || going === around.going) return;
    if (around.box) adjusting.sayOfBox(saidOfBox(going, look));
    else adjusting.fix(going, around.chosen);
    onkeys();
  }

  /** How far it keeps, where text goes about it so that it keeps any distance. */
  const keeps = $derived.by(() => {
    if (!around || around.going === 'over' || around.going === 'under') return null;
    if (!around.box && around.going === 'none') return null;
    const dial = around.away;
    if (typeof dial.value !== 'number') return null;
    return { dial, stands: adjusting.stands(dial) };
  });

  /** A press on a button leaves the keys with the pages. */
  function onmousedown(event: MouseEvent) {
    if (!(event.target as Element).closest('input, select')) event.preventDefault();
  }
</script>

{#if placed || around}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="rows" {onmousedown}>
    {#if placed}
      <div class="row" data-placed-row>
        <span class="name">{t('pages-place')}</span>
        <span class="value" data-placed>{placed}</span>
        <button
          type="button"
          class="tool on"
          aria-pressed="true"
          data-placed-pin
          onclick={() => adjusting.letBoxGo()}
        >
          <Pin size={13} />{t('pages-fixed')}
        </button>
        <button
          type="button"
          class="tool"
          aria-label={t('pages-let-go')}
          data-placed-let-go
          use:tooltip={{ text: t('pages-let-go'), side: 'bottom' }}
          onclick={() => adjusting.letBoxGo()}
        >
          <RotateCcw size={13} />
        </button>
      </div>
    {/if}
    {#if around}
      <div class="row" data-text-around={around.going}>
        <span class="name">{t('pages-text')}</span>
        <span class="chosen">
          {#key `${taking.takes} ${around.going}`}
            <Select
              value={around.going}
              {options}
              size="sm"
              ariaLabel={t('pages-text')}
              onchange={(value) => go(value as Going)}
            />
          {/key}
        </span>
        {#if keeps}
          {@const dial = keeps.dial}
          <span class="length" data-text-away={lengthTold(dial.value as number, 'mm')}>
            {#key `${taking.takes} ${dial.value}`}
              <LengthField
                label={t('pages-text')}
                told={lengthTold(dial.value as number, 'mm')}
                unit="mm"
                onfix={(points) => adjusting.fix(points, dial)}
                ondone={onkeys}
              />
            {/key}
          </span>
          <button
            type="button"
            class="tool"
            disabled={!keeps.stands.canLess}
            data-text-nearer
            onclick={() => adjusting.ask(-1, dial)}
          >
            <Minus size={13} />{t('pages-nearer')}
          </button>
          <button
            type="button"
            class="tool"
            data-text-farther
            onclick={() => adjusting.ask(1, dial)}
          >
            <Plus size={13} />{t('pages-farther')}
          </button>
          <button
            type="button"
            class="tool"
            class:unseen={!keeps.stands.said}
            aria-label={t('pages-let-go')}
            disabled={!keeps.stands.said}
            data-text-let-go
            use:tooltip={{ text: t('pages-let-go'), side: 'bottom' }}
            onclick={() => adjusting.letGo(dial)}
          >
            <RotateCcw size={13} />
          </button>
        {/if}
      </div>
    {/if}
  </div>
{/if}

<style>
  .row {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    gap: 2px 4px;
    min-height: 26px;
    margin-top: 4px;
  }
  .name {
    margin-right: 2px;
    font-weight: 600;
    white-space: nowrap;
  }
  .value {
    padding: 1px 6px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    font-weight: 500;
    white-space: nowrap;
  }
  .chosen {
    display: inline-flex;
    width: 190px;
  }
  .chosen > :global(*) {
    flex: 1;
  }
  .length {
    display: inline-flex;
  }
  .unseen {
    visibility: hidden;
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
</style>
