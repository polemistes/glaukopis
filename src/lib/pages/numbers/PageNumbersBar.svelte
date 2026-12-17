<script lang="ts">
  /**
   * The bar of the number of a page that is taken, the box that prints it
   * (sketch 32): whether it is shown, whether the page is counted, what this
   * page is, how the numbers are written, and where that holds. What is shown
   * is what the page comes to; what is changed is said at the place chosen,
   * which is where something is said that decides this page and begins on it,
   * else from here on. Each change is one step of undo.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import type { NumbersOf, PageNumbers } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import { levelsAt } from '$lib/project/levels';
  import { openMenu } from '$lib/ui/menu.svelte';
  import Select from '$lib/ui/Select.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import type { Adjusting } from '../adjusting.svelte';
  import { elementName } from '../told';
  import {
    adjustmentAt,
    FORMS,
    isUsual,
    moveTo,
    saidAt,
    samePlace,
    sayAt,
    type NumbersPlace,
  } from './numbers';

  interface Props {
    adjusting: Adjusting;
    /** The page, counted from 1. */
    page: number;
    onkeys: () => void;
  }

  let { adjusting, page, onkeys }: Props = $props();

  const OWN = '\u0000own';

  const about = $derived(adjusting.about);
  const project = $derived(about.project);
  const at = $derived(about.at);
  const numbers = $derived<NumbersOf>(
    about.pages[page - 1]?.numbers ?? { shown: true, counted: true, number: page, written: '1' },
  );
  /** The first letter of the page, which what is said of it alone, or from it on, goes with. */
  const letter = $derived(adjusting.now?.map?.from);

  /** Every place it can hold, in the order of the menu. */
  const places = $derived.by((): (NumbersPlace & { name: string })[] => {
    const out: (NumbersPlace & { name: string })[] = [];
    if (letter?.element) {
      const { element, ...from } = letter;
      out.push({ hold: 'page', element, from, name: t('pages-numbers-hold-page') });
      out.push({ hold: 'on', element, from, name: t('pages-numbers-hold-on') });
    }
    if (numbers.within)
      out.push({
        hold: 'in',
        element: numbers.within,
        name: t('pages-numbers-hold-in', { name: elementName(about, numbers.within) }),
      });
    if (numbers.is)
      out.push({
        hold: 'every',
        key: numbers.is,
        name: t('pages-numbers-hold-every', { part: levelsAt(project, at).called(numbers.is) }),
      });
    out.push({ hold: 'levels', name: t('pages-numbers-hold-levels') });
    out.push({ hold: 'all', name: t('pages-numbers-hold-all') });
    return out;
  });

  /** Where something is said that begins on this page: what of it decides the page, the last said first. */
  const begun = $derived.by((): NumbersPlace[] => {
    const here = (adjusting.numbering ?? []).filter((told) => told.page === page);
    const out: NumbersPlace[] = [];
    for (const told of [...here].reverse()) {
      if (told.by.by === 'design') {
        const key = told.by.key;
        out.push(key === 'all' || key === 'levels' ? { hold: key } : { hold: 'every', key });
      } else if (told.element && told.holds !== 'page')
        out.push({ hold: told.holds === 'in' ? 'in' : 'on', element: told.element });
    }
    return out;
  });

  /** The place chosen, by the writer or as it stands. */
  let chosen = $state<NumbersPlace | null>(null);
  $effect(() => {
    void page;
    chosen = null;
  });
  const place = $derived.by((): NumbersPlace => {
    if (chosen) return chosen;
    const ofLetter = places.filter((one) => one.from && adjustmentAt(project, one));
    const first = ofLetter[0] ?? begun[0];
    return first ?? places.find((one) => one.hold === 'on' && one.from) ?? places.at(-1)!;
  });
  const named = $derived(places.find((one) => samePlace(one, place))?.name ?? '');
  const said = $derived(saidAt(project, at, place));
  const has = $derived(Object.keys(said).length > 0);

  let own = $state(false);
  const written = $derived(own || !isUsual(numbers.written) ? OWN : numbers.written);
  const forms = $derived([
    ...FORMS.map(([value, label]) => ({ value, label: t(label) })),
    { value: OWN, label: t('pages-numbers-own') },
  ]);

  function say(more: PageNumbers) {
    sayAt(project, at, place, { ...said, ...more });
    onkeys();
  }

  function holdsMenu(event: MouseEvent) {
    const now = place;
    openMenu(
      event.currentTarget as HTMLElement,
      places.map((one) => ({
        label: one.name,
        checked: samePlace(one, now),
        action: () => {
          if (has) moveTo(project, at, now, one, said);
          chosen = one;
          onkeys();
        },
      })),
    );
  }

  function numberOf(event: Event): number | undefined {
    const value = Number((event.currentTarget as HTMLInputElement).value);
    return Number.isInteger(value) && value > 0 ? value : undefined;
  }
</script>

<div class="numbers" data-page-numbers={place.hold}>
  <span class="switched">
    <span class="name">{t('pages-numbers-shown')}</span>
    <button
      type="button"
      class="switch"
      role="switch"
      aria-checked={numbers.shown}
      aria-label={t('pages-numbers-shown')}
      data-numbers-shown
      onclick={() => say({ shown: !numbers.shown })}
    >
      <span class="knob"></span>
    </button>
  </span>
  <span class="switched">
    <span class="name">{t('pages-numbers-counted')}</span>
    <button
      type="button"
      class="switch"
      role="switch"
      aria-checked={numbers.counted}
      aria-label={t('pages-numbers-counted')}
      data-numbers-counted
      onclick={() => say({ counted: !numbers.counted })}
    >
      <span class="knob"></span>
    </button>
  </span>
  <span class="rule" role="separator"></span>
  <label class="field">
    <span class="name">{t('pages-numbers-this-page')}</span>
    {#key `${page} ${numbers.number}`}
      <input
        type="number"
        min="1"
        value={numbers.number}
        disabled={!numbers.counted}
        data-numbers-from
        onchange={(event) => say({ from: numberOf(event) })}
      />
    {/key}
  </label>
  <span class="chosen" data-numbers-written>
    <Select
      value={written}
      options={forms}
      size="sm"
      ariaLabel={t('pages-numbers-written')}
      onchange={(value) => {
        own = value === OWN;
        if (!own) say({ written: value });
      }}
    />
  </span>
  {#if written === OWN}
    {#key numbers.written}
      <input
        class="own"
        value={isUsual(numbers.written) ? '' : numbers.written}
        placeholder="A-1"
        aria-label={t('pages-numbers-written')}
        data-numbers-own
        onchange={(event) => {
          const value = (event.currentTarget as HTMLInputElement).value.trim();
          say({ written: value || undefined });
        }}
      />
    {/key}
  {/if}
  <button
    type="button"
    class="tool where"
    aria-haspopup="menu"
    aria-label={t('pages-numbers-holds')}
    data-numbers-holds={place.hold}
    onclick={holdsMenu}
  >
    <span class="place">{named}</span>
    <ChevronDown size={12} />
  </button>
  <button
    type="button"
    class="tool"
    class:unseen={!has}
    disabled={!has}
    aria-label={t('pages-let-go')}
    data-numbers-let-go
    use:tooltip={{ text: t('pages-let-go'), side: 'bottom' }}
    onclick={() => {
      sayAt(project, at, place, {});
      onkeys();
    }}
  >
    <RotateCcw size={13} />
  </button>
</div>

<style>
  .numbers {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .switched,
  .field {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .name {
    color: var(--ink-soft);
  }
  .rule {
    width: 1px;
    align-self: stretch;
    background: var(--line);
  }
  input {
    width: 4.5em;
    font: inherit;
    padding: 2px 6px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    background: var(--paper);
    color: var(--ink);
  }
  input.own {
    width: 6em;
  }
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
  .unseen {
    visibility: hidden;
  }
</style>
