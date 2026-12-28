<script lang="ts">
  /**
   * The settings of one numbering, as rows of a form (`settings.css`): those that are seen at once, and the others under
   * *More*. What has nothing to say is not there (`settings.ts`). Each change is told as it is made, and whoever shows
   * them writes it.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import { NUMBERS, type Numbering } from '$lib/api/numberings';
  import { t } from '$lib/i18n';
  import { everyOf, formOf, positionOf, stepOf } from '$lib/project/model/numberings';
  import type { Project } from '$lib/project/model/project.svelte';
  import Select from '$lib/ui/Select.svelte';
  import type { Named } from './changing';
  import KindsField from './KindsField.svelte';
  import { mmTold, numberRead, pointsOf } from './lengths';
  import LookRows from './LookRows.svelte';
  import { namesOf, numbersName } from './names';
  import PatternField from './PatternField.svelte';
  import SaidField from './SaidField.svelte';
  import {
    againChoices,
    againKey,
    againOf,
    beginChanged,
    canBeNamed,
    everyChanged,
    firstOf,
    formChanged,
    formChoices,
    isMargin,
    isOfParagraphs,
    numbersChanged,
    positionChanged,
    positionsFor,
    type Change,
  } from './settings';

  interface Props {
    project: Project;
    /** The document that it is of. */
    at: string;
    of: Numbering;
    /** All that reach where it is, itself among them or not. */
    reaching: readonly Numbering[];
    change: (change: Change) => void;
    /** The element it belongs to, among those that it can belong to; nothing of one of the document type. */
    belongs?: { value: string; options: readonly Named[]; onchange: (element: string) => void };
    /** Whether *Holds* is among those that are seen at once, with *Belongs to* where that is needed to tell how far it reaches. */
    holdsAtOnce?: boolean;
    /** Whether the other settings are seen. */
    more?: boolean;
  }

  let {
    project,
    at,
    of,
    reaching,
    change,
    belongs,
    holdsAtOnce = false,
    more = $bindable(false),
  }: Props = $props();

  const others = $derived(canBeNamed(reaching, of.id));
  const names = $derived(namesOf(reaching));
  const position = $derived(positionOf(of));
  const holdsOver = $derived(holdsAtOnce && isOfParagraphs(of));
  /** One that holds everywhere does so in the element that it belongs to and under it: that is told beside it. */
  const belongsOver = $derived(holdsOver && !of.chosen);

  /** A whole number that was written; with nothing written it is said no more. */
  function whole(written: string, isFit: (n: number) => boolean, say: (n?: number) => void) {
    const read = written.trim() ? numberRead(written) : undefined;
    if (read === null || (read !== undefined && !(Number.isInteger(read) && isFit(read))))
      return false;
    say(read);
    return true;
  }
  function begin(written: string): boolean {
    const said = beginChanged(of, written);
    if (said) change(said);
    return !!said;
  }
  function distance(written: string): boolean {
    const read = written.trim() ? numberRead(written) : undefined;
    if (read === null || (read !== undefined && read < 0)) return false;
    change({ distance: read === undefined ? undefined : pointsOf(read) });
    return true;
  }
</script>

{#snippet holdsRow()}
  <label class="row" data-numbering-setting="chosen">
    <span class="what">{t('numberings-holds')}</span>
    <Select
      value={of.chosen ? 'chosen' : 'everywhere'}
      options={[
        { value: 'everywhere', label: t('numberings-holds-everywhere') },
        { value: 'chosen', label: t('numberings-holds-chosen') },
      ]}
      onchange={(holds) => change({ chosen: holds === 'chosen' ? true : undefined })}
    />
  </label>
{/snippet}
{#snippet belongsRow()}
  {#if belongs && belongs.options.length > 1}
    <label class="row" data-numbering-setting="belongs">
      <span class="what">{t('numberings-belongs')}</span>
      <Select
        value={belongs.value}
        options={[...belongs.options]}
        onchange={(element) => belongs.onchange(element)}
      />
    </label>
  {/if}
{/snippet}

<div class="settings numbering-settings">
  <label class="row" data-numbering-setting="numbers">
    <span class="what">{t('numberings-number')}</span>
    <Select
      value={of.numbers}
      options={NUMBERS.map((one) => ({ value: one, label: numbersName(one) }))}
      onchange={(numbers) => change(numbersChanged(of, numbers, project.passageKinds))}
    />
  </label>
  <label class="row" data-numbering-setting="every">
    <span class="what">{t('numberings-every')}</span>
    <SaidField
      value={String(everyOf(of))}
      inputmode="numeric"
      onsay={(written) =>
        whole(
          written,
          (n) => n > 0,
          (n) => change(everyChanged(of, n)),
        )}
      short
    />
  </label>
  <label class="row" data-numbering-setting="position">
    <span class="what">{t('numberings-position')}</span>
    <Select
      value={position}
      options={positionsFor(of.numbers).map((one) => ({
        value: one,
        label: t(`numberings-position-${one}`),
      }))}
      onchange={(next) => change(positionChanged(of, next))}
    />
  </label>
  {#if holdsOver}{@render holdsRow()}{/if}
  {#if belongsOver}{@render belongsRow()}{/if}

  <button
    type="button"
    class="more"
    aria-expanded={more}
    data-numbering-more
    onclick={() => (more = !more)}
  >
    {#if more}<ChevronDown size={14} />{:else}<ChevronRight size={14} />{/if}
    {t('numberings-more')}
  </button>

  {#if more}
    <label class="row" data-numbering-setting="name">
      <span class="what">{t('numberings-name')}</span>
      <SaidField
        value={of.name ?? ''}
        placeholder={numbersName(of.numbers)}
        onsay={(written) => change({ name: written.trim() || undefined })}
      />
    </label>
    {#if !belongsOver}{@render belongsRow()}{/if}
    {#if isOfParagraphs(of)}
      {#if !holdsOver}{@render holdsRow()}{/if}
      <!-- What is opened within a label would be pressed with every press on that. -->
      <div class="row" data-numbering-setting="kinds">
        <span class="what">{t('numberings-kinds')}</span>
        <KindsField {project} {of} {change} />
      </div>
      <label class="row check" data-numbering-setting="empty">
        <span class="what">{t('numberings-empty')}</span>
        <input
          type="checkbox"
          checked={!!of.empty}
          onchange={(event) => change({ empty: event.currentTarget.checked || undefined })}
        />
      </label>
    {/if}
    <label class="row" data-numbering-setting="form">
      <span class="what">{t('numberings-form')}</span>
      <Select
        value={formOf(of)}
        options={formChoices(of)}
        onchange={(form) => change(formChanged(of, form))}
      />
    </label>
    <div class="row" data-numbering-setting="text">
      <span class="what">{t('numberings-text')}</span>
      <PatternField
        label={t('numberings-text')}
        pattern={of.text}
        {others}
        called={names}
        onsay={(text) => change({ text })}
      />
    </div>
    <div class="row" data-numbering-setting="refers">
      <span class="what">{t('numberings-refers')}</span>
      <PatternField
        label={t('numberings-refers')}
        pattern={of.refers}
        {others}
        called={names}
        onsay={(refers) => change({ refers })}
      />
    </div>
    <label class="row" data-numbering-setting="begin">
      <span class="what">{t('numberings-begin')}</span>
      <SaidField value={of.begin ?? firstOf(of)} placeholder={firstOf(of)} onsay={begin} short />
    </label>
    <label class="row" data-numbering-setting="step">
      <span class="what">{t('numberings-step')}</span>
      <SaidField
        value={String(stepOf(of))}
        placeholder="1"
        onsay={(written) =>
          whole(
            written,
            (n) => n !== 0,
            (n) => change({ step: n === 1 ? undefined : n }),
          )}
        short
      />
    </label>
    <label class="row" data-numbering-setting="again">
      <span class="what">{t('numberings-again')}</span>
      <Select
        value={againKey(of.again)}
        options={againChoices(of, others, names)}
        onchange={(key) => change({ again: againOf(key) })}
      />
    </label>
    <label class="row" data-numbering-setting="first">
      <span class="what">{t('numberings-first')}</span>
      <Select
        value={of.first ?? 'others'}
        options={(['others', 'always', 'never'] as const).map((one) => ({
          value: one,
          label: t(`numberings-first-${one}`),
        }))}
        onchange={(first) => change({ first: first === 'others' ? undefined : first })}
      />
    </label>
    <!-- One that stands above has the room under it among its format. -->
    {#if position !== 'above'}
      <div class="row" class:both={isMargin(position)} data-numbering-setting="distance">
        <span class="what">{t('numberings-distance')}</span>
        <span class="with-unit">
          <SaidField
            value={of.distance === undefined ? '' : mmTold(of.distance)}
            aria-label={t('numberings-distance')}
            placeholder={t('numberings-distance-none')}
            inputmode="decimal"
            onsay={distance}
            short
          />
          <em>mm</em>
          {#if isMargin(position)}
            <Select
              value={of.fromParagraph ? 'paragraph' : 'column'}
              ariaLabel={t('numberings-distance')}
              options={(['column', 'paragraph'] as const).map((one) => ({
                value: one,
                label: t(`numberings-from-${one}`),
              }))}
              onchange={(from) =>
                change({ fromParagraph: from === 'paragraph' ? true : undefined })}
            />
          {/if}
        </span>
      </div>
    {/if}
    <LookRows {project} {at} {of} {change} />
  {/if}
</div>

<style>
  .more {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin: 6px 0 0 -4px;
    padding: 4px 8px 4px 4px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-3);
    font-size: var(--text-sm);
    cursor: pointer;
  }
  .more:hover {
    background: var(--paper-hover);
    color: var(--accent-strong);
  }
  /* A length and what it is measured from, beside one another. */
  .row.both {
    grid-template-columns: minmax(0, 1fr) auto;
  }
</style>
