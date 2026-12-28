<script lang="ts">
  /**
   * All that is typed like a number that was selected (`typed.ts`), in the order it stands in, each with some words about it
   * and the number that it becomes. Those that do not follow the others are marked, and not ticked; and one that nothing
   * can have cannot be. What is ticked is made numbers of a numbering that is there, or of a new one, in one step.
   */
  import { untrack } from 'svelte';
  import { t } from '$lib/i18n';
  import { keyOf } from '$lib/project/model/numberings-reach';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import FixedRows from '$lib/ui/FixedRows.svelte';
  import Select from '$lib/ui/Select.svelte';
  import { truncate } from '$lib/references/format';
  import { namesAt } from './changing';
  import type { LikeAsked } from './like.svelte';
  import { becomes, makeNumbers, typedLike, type ToBe } from './making';
  import { nameOf } from './names';
  import { numberingsAt } from './putting.svelte';
  import { followingOf, numberingFor, type Typed } from './typed';

  interface Props {
    asked: LikeAsked;
    onclose: () => void;
  }

  let { asked, onclose }: Props = $props();
  const { project, at, element, like, typed: selected } = untrack(() => asked);

  /** So high is a row, and so many of them are seen at once. */
  const [ROW, SEEN] = [30, 12];
  /** What stands for a new numbering among those that are there. */
  const NEW = 'new';

  const there = $derived(numberingsAt(project, at, element));
  const names = $derived(namesAt(project, at, element));
  let chosen = $state(
    untrack(() => {
      // The nearest of places, since what is typed in the midst of a text is mostly that.
      const nearest = there.findLast(({ of }) => of.numbers === 'places');
      return nearest ? keyOf(nearest) : NEW;
    }),
  );
  const over = $derived(project.pathTo(element));
  let belongs = $state(element);

  const reached = $derived(there.find((one) => keyOf(one) === chosen) ?? null);
  /** A new one takes how its numbers are written from those that it is made for. */
  const toBe = (all: readonly Typed[]): ToBe => ({
    element: belongs,
    draft: numberingFor(like, all.length ? all.map((one) => one.number) : [selected.number]),
  });
  const found = $derived(typedLike(project, at, like, reached ?? toBe([])));
  const by = $derived(reached ?? toBe(found));
  const follows = $derived.by(() => {
    const does = followingOf(
      found.map(({ number }) => number),
      reached?.of,
    );
    return new Set(found.filter((_, n) => does[n]));
  });

  const isSelected = (one: Typed) =>
    one.element === selected.element &&
    one.at === selected.at &&
    JSON.stringify(one.steps) === JSON.stringify(selected.steps);
  const placeOf = (one: Typed) => `${one.element} ${JSON.stringify(one.steps)} ${one.at}`;
  /** What the writer ticked and unticked otherwise than it is at first, by where it stands: with another numbering, all are found anew. */
  let turned = $state.raw<ReadonlyMap<string, boolean>>(new Map());
  const isWanted = (one: Typed) =>
    turned.get(placeOf(one)) ?? (follows.has(one) || isSelected(one));
  /** Those of all that something can have the number of: in a numbering of lines nothing may stand after one that is alone in its line. */
  const possible = $derived(becomes(project, at, found, by));
  const wanted = $derived(found.filter((one) => possible.has(one) && isWanted(one)));
  /** What each that is ticked becomes. One may be left without where another that stands after it stays in the text. */
  const numbers = $derived(becomes(project, at, wanted, by));
  const ticked = $derived(wanted.filter((one) => numbers.has(one)));
  const canBe = (one: Typed) => possible.has(one) && (numbers.has(one) || !isWanted(one));

  const turn = (some: readonly Typed[], on: boolean) =>
    (turned = new Map([...turned, ...some.map((one) => [placeOf(one), on] as const)]));

  function make() {
    makeNumbers(project, at, ticked, by);
    onclose();
  }
</script>

{#snippet row(one: Typed)}
  {@const becoming = numbers.get(one)?.label}
  <label
    class="row"
    class:off={!numbers.has(one)}
    class:astray={!follows.has(one)}
    style:height="{ROW}px"
    data-like-row
    data-in-order={follows.has(one)}
  >
    <input
      type="checkbox"
      checked={numbers.has(one)}
      disabled={!canBe(one)}
      onchange={(event) => turn([one], event.currentTarget.checked)}
    />
    <!-- The end of the words before it is what is seen of them. -->
    <span class="before"><bdi>{one.before}</bdi></span>
    <span class="typed">{one.words}</span>
    <span class="after truncate">{one.after}</span>
    <span class="note">{follows.has(one) ? '' : t('editor-like-not-in-order')}</span>
    <span class="becomes" data-like-becomes>{becoming ?? ''}</span>
  </label>
{/snippet}

<Dialog open title={t('editor-like-title')} width={720} written={false} {onclose}>
  <div class="body" data-like-this>
    <div class="fields">
      <Select
        label={t('editor-like-numbering')}
        bind:value={chosen}
        options={[
          ...there.map((one) => ({
            value: keyOf(one),
            label: names.get(one.of.id) ?? nameOf(one.of),
          })),
          { value: NEW, label: t('editor-like-new') },
        ]}
        data-like-numbering
      />
      {#if !reached && over.length > 1}
        <Select
          label={t('editor-like-belongs')}
          bind:value={belongs}
          options={over.map((id) => ({
            value: id,
            label: truncate(project.node(id)?.title || t('project-untitled'), 40),
          }))}
          data-like-belongs
        />
      {/if}
    </div>
    <div class="over">
      <span class="count">{t('editor-like-found', { count: found.length })}</span>
      <Button size="sm" variant="ghost" onclick={() => turn(found, true)} data-like-all>
        {t('editor-like-all')}
      </Button>
      <Button size="sm" variant="ghost" onclick={() => turn(found, false)} data-like-none>
        {t('editor-like-none')}
      </Button>
    </div>
    <div class="list" style:height="{Math.min(Math.max(found.length, 3), SEEN) * ROW}px">
      <FixedRows items={found} rowHeight={ROW} key={placeOf} {row} />
    </div>
  </div>

  {#snippet footer()}
    <Button variant="ghost" onclick={onclose}>{t('common-cancel')}</Button>
    <Button variant="primary" disabled={!ticked.length} onclick={make} data-like-make>
      {t('editor-like-make', { count: ticked.length })}
    </Button>
  {/snippet}
</Dialog>

<style>
  .body {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .fields {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  .over {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .count {
    flex: 1;
    color: var(--ink-2);
    font-size: var(--text-sm);
    font-variant-numeric: tabular-nums;
  }
  .list {
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--paper);
  }
  .row {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto minmax(0, 1fr) auto 4.5em;
    align-items: center;
    gap: 8px;
    padding: 0 10px;
    font-size: var(--text-sm);
    cursor: pointer;
  }
  .row:hover {
    background: var(--paper-hover);
  }
  .row:has(input:disabled) {
    cursor: default;
  }
  .before,
  .after {
    overflow: hidden;
    font-family: var(--font-text);
    color: var(--ink-2);
    white-space: nowrap;
  }
  .before {
    display: flex;
    justify-content: flex-end;
  }
  .typed {
    font-family: var(--font-text);
    font-weight: 600;
  }
  .note {
    color: var(--ink-3);
    font-size: var(--text-xs);
  }
  .astray .typed {
    color: var(--danger);
  }
  .becomes {
    font-variant-numeric: lining-nums tabular-nums;
    text-align: end;
  }
  .off :is(.before, .typed, .after) {
    opacity: 0.55;
  }
</style>
