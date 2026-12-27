<script lang="ts">
  /**
   * The numbers of the pages, in the panel of the box that prints them on the page that is taken:
   * whether it is shown, whether the page is counted, what this page is, how
   * the numbers are written, and where that holds. What is shown is what the
   * page comes to; what is changed is said at the place chosen, which is where
   * something is said that decides this page and begins on it, else from here
   * on. Each change is one step of undo.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
  import type { NumbersOf, PageNumbers } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import { levelsAt } from '$lib/document/levels';
  import { openMenu } from '$lib/ui/menu.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Select from '$lib/ui/Select.svelte';
  import type { Adjusting } from '../adjusting.svelte';
  import Field from '../panel/Field.svelte';
  import { elementName } from '../told';
  import {
    adjustmentAt,
    FORMS,
    isUsual,
    keptOnPage,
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
  /** What keeps what is said of the page alone, or from it on. */
  const kept = $derived(keptOnPage(adjusting.now?.map?.from));

  /** Every place it can hold, in the order of the menu. */
  const places = $derived.by((): (NumbersPlace & { name: string })[] => {
    const out: (NumbersPlace & { name: string })[] = [];
    if (kept) {
      out.push({ hold: 'page', ...kept, name: t('pages-numbers-hold-page') });
      out.push({ hold: 'on', ...kept, name: t('pages-numbers-hold-on') });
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
      } else if (told.element) out.push({ hold: told.holds ?? 'on', element: told.element });
    }
    return out;
  });

  /** The place chosen, by the writer or as it stands. */
  let chosen = $state<NumbersPlace | null>(null);
  // Until another page is taken, and not only until the pages are made anew, when all that is told of this one is.
  const of = $derived(page);
  $effect(() => {
    void of;
    chosen = null;
  });
  const place = $derived.by((): NumbersPlace => {
    if (chosen) return chosen;
    const isOfPage = (one: NumbersPlace) => one.hold === 'page' || one.hold === 'on';
    const ofLetter = places.filter(
      (one) => one.from && isOfPage(one) && adjustmentAt(project, one),
    );
    const first = ofLetter[0] ?? begun[0];
    return first ?? places.find((one) => one.hold === 'on') ?? places.at(-1)!;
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
  <h3>{t('pages-numbers')}</h3>
  <Field name={t('pages-numbers-holds')}>
    <button
      type="button"
      class="where"
      aria-haspopup="menu"
      aria-label={t('pages-numbers-holds')}
      data-numbers-holds={place.hold}
      onclick={holdsMenu}
    >
      <span>{named}</span>
      <ChevronDown size={12} />
    </button>
    {#if has}
      <IconButton
        label={t('pages-let-go')}
        size="sm"
        data-numbers-let-go
        onclick={() => {
          sayAt(project, at, place, {});
          onkeys();
        }}><RotateCcw size={12} /></IconButton
      >
    {/if}
  </Field>
  <Field name={t('pages-numbers-shown')}>
    <input
      type="checkbox"
      aria-label={t('pages-numbers-shown')}
      checked={numbers.shown}
      data-numbers-shown
      onchange={() => say({ shown: !numbers.shown })}
    />
  </Field>
  <Field name={t('pages-numbers-counted')}>
    <input
      type="checkbox"
      aria-label={t('pages-numbers-counted')}
      checked={numbers.counted}
      data-numbers-counted
      onchange={() => say({ counted: !numbers.counted })}
    />
  </Field>
  <Field name={t('pages-numbers-this-page')}>
    {#key `${page} ${numbers.number}`}
      <input
        type="number"
        min="1"
        value={numbers.number}
        disabled={!numbers.counted}
        aria-label={t('pages-numbers-this-page')}
        data-numbers-from
        onchange={(event) => say({ from: numberOf(event) })}
      />
    {/key}
  </Field>
  <Field name={t('pages-numbers-written')}>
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
          aria-label={t('pages-numbers-written')}
          data-numbers-own
          onchange={(event) => {
            const value = (event.currentTarget as HTMLInputElement).value.trim();
            say({ written: value || undefined });
          }}
        />
      {/key}
    {/if}
  </Field>
</div>

<style>
  .numbers {
    margin: 6px 0 14px;
  }
  h3 {
    margin: 0;
    font-size: var(--text-sm);
    font-weight: 600;
  }
  input {
    width: 4.5em;
    padding: 2px 6px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
  }
  input[type='checkbox'] {
    width: 16px;
    height: 16px;
    margin: 0;
    padding: 0;
    accent-color: var(--accent);
  }
  .chosen {
    display: inline-flex;
    min-width: 0;
  }
  .where {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
    height: 26px;
    padding: 0 8px;
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .where:hover {
    border-color: var(--line-strong);
  }
  .where span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
