<script lang="ts">
  /**
   * *Page numbers…* of an element (sketch 32a): what is said of them from the
   * page where it begins, whether they are shown, whether its pages are
   * counted, the number of its first page and how they are written, and where
   * that holds; and under it every place in the document where something is
   * said of them, which pressed leads there. What a type says of them is among
   * them, and is changed or taken away here as anything else. Each change is
   * one step of undo.
   */
  import type { NumbersTold, PageNumbers } from '$lib/api/pages';
  import { numbering } from '$lib/figures/numbering.svelte';
  import { t } from '$lib/i18n';
  import { levelsAt } from '$lib/project/levels';
  import Popover from '$lib/ui/Popover.svelte';
  import type { RectLike } from '$lib/ui/floating';
  import Select from '$lib/ui/Select.svelte';
  import { elementName, pageName } from '../told';
  import type { NumbersShown } from './asked.svelte';
  import {
    adjustmentAt,
    moveTo,
    saidAt,
    sayAt,
    toldOf,
    type Hold,
    type NumbersPlace,
  } from './numbers';

  interface Props {
    shown: NumbersShown;
    element: string;
    anchor: RectLike;
    onclose: () => void;
  }

  let { shown, element, anchor, onclose }: Props = $props();

  const project = $derived(shown.project);
  const at = $derived(shown.at);
  const about = $derived({ project, called: {} as Record<string, string> });
  const name = $derived(elementName(about, element));
  const levels = $derived(levelsAt(project, at));
  /** What the element is, a level or an other part, by its id, where the pages say so. */
  const is = $derived(numbering.of(project, at).is?.[element]);

  const places = $derived.by((): (NumbersPlace & { name: string })[] => [
    { hold: 'on', element, name: t('pages-numbers-hold-on') },
    { hold: 'in', element, name: t('pages-numbers-hold-in', { name }) },
    ...(is
      ? [
          {
            hold: 'every' as Hold,
            key: is,
            name: t('pages-numbers-hold-every', { part: levels.called(is) }),
          },
        ]
      : []),
    { hold: 'levels', name: t('pages-numbers-hold-levels') },
    { hold: 'all', name: t('pages-numbers-hold-all') },
  ]);

  let chosen = $state<Hold | null>(null);
  const place = $derived.by((): NumbersPlace => {
    const hold =
      chosen ?? (adjustmentAt(project, { hold: 'in', element })?.said.holds === 'in' ? 'in' : 'on');
    return places.find((one) => one.hold === hold) ?? places[0];
  });
  const said = $derived(saidAt(project, at, place));

  function say(more: PageNumbers) {
    sayAt(project, at, place, { ...said, ...more });
  }

  function hold(to: Hold) {
    const next = places.find((one) => one.hold === to);
    if (!next) return;
    if (Object.keys(said).length) moveTo(project, at, place, next, said);
    chosen = to;
  }

  /** What a place in the list is called: its element, or a page, or what the design says it of. */
  function nameOf(told: NumbersTold): string {
    if (told.by.by === 'design') {
      if (told.by.key === 'all') return t('pages-numbers-hold-all');
      if (told.element) return elementName(about, told.element);
      return told.by.key === 'levels' ? t('pages-numbers-hold-levels') : levels.called(told.by.key);
    }
    if (told.element) return elementName(about, told.element);
    return t('pages-numbers-page', { page: pageName(shown.pages, told.page) });
  }

  function numberOf(event: Event): number | undefined {
    const value = Number((event.currentTarget as HTMLInputElement).value);
    return Number.isInteger(value) && value > 0 ? value : undefined;
  }
</script>

<Popover open {anchor} side="right" width={340} {onclose} label={t('pages-numbers')}>
  <div class="numbers" data-page-numbers-of={element}>
    <h3>{t('pages-numbers-from-element', { name })}</h3>
    <div class="row">
      <span>{t('pages-numbers-shown')}</span>
      <button
        type="button"
        class="switch"
        role="switch"
        aria-checked={said.shown !== false}
        aria-label={t('pages-numbers-shown')}
        data-numbers-shown
        onclick={() => say({ shown: said.shown === false })}
      >
        <span class="knob"></span>
      </button>
    </div>
    <div class="row">
      <span>{t('pages-numbers-counted')}</span>
      <button
        type="button"
        class="switch"
        role="switch"
        aria-checked={said.counted !== false}
        aria-label={t('pages-numbers-counted')}
        data-numbers-counted
        onclick={() => say({ counted: said.counted === false })}
      >
        <span class="knob"></span>
      </button>
    </div>
    <label class="row">
      <span>{t('pages-numbers-first-page')}</span>
      {#key said.from}
        <input
          type="number"
          min="1"
          value={said.from ?? ''}
          data-numbers-from
          onchange={(event) => say({ from: numberOf(event) })}
        />
      {/key}
    </label>
    <label class="row">
      <span>{t('pages-numbers-written')}</span>
      {#key said.written}
        <input
          value={said.written ?? ''}
          placeholder="1"
          data-numbers-written
          onchange={(event) => {
            const value = (event.currentTarget as HTMLInputElement).value.trim();
            say({ written: value || undefined });
          }}
        />
      {/key}
    </label>
    <div class="row" data-numbers-holds={place.hold}>
      <span>{t('pages-numbers-holds')}</span>
      <Select
        value={place.hold}
        options={places.map((one) => ({ value: one.hold, label: one.name }))}
        size="sm"
        ariaLabel={t('pages-numbers-holds')}
        onchange={(value) => hold(value as Hold)}
      />
    </div>
    {#if shown.numbering.length}
      <div class="heading">{t('pages-numbers-in-document')}</div>
      <ul>
        {#each shown.numbering as told, n (n)}
          <li>
            <button
              type="button"
              data-numbers-place={n}
              onclick={() => {
                shown.go(told.page);
                onclose();
              }}
            >
              <span class="what">{nameOf(told)}</span>
              <span class="told">{toldOf(told)}</span>
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</Popover>

<style>
  .numbers {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 14px 16px;
  }
  h3 {
    margin: 0 0 4px;
    font-size: var(--text-m, 14px);
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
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
  .heading {
    margin-top: 6px;
    padding-top: 10px;
    border-top: 1px solid var(--line);
    color: var(--ink-soft);
    font-size: 0.9em;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li button {
    display: flex;
    width: 100%;
    justify-content: space-between;
    gap: 12px;
    padding: 6px 0;
    border: none;
    border-bottom: 1px solid var(--line);
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  li button:hover {
    color: var(--accent-strong);
  }
  .told {
    color: var(--ink-soft);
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
</style>
