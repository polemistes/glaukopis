<script lang="ts">
  /**
   * What each level of a document does, and its other parts (sketches 29 and
   * 31), beside the pages as everything about a thing is, and in its place.
   * A level is how deep an element stands, and nothing else; each is a row with
   * its place among them, what the writer calls it and an example of its
   * number, and opened has its lines (`Lines.svelte`). Under the levels stand
   * the other parts the document may have, each with how many it has, or Add.
   * What each is called and what each element is are the design's and the
   * core's (`project/levels.ts`, `DesignNumbers.is`); nothing is worked out here.
   */
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import Plus from '@lucide/svelte/icons/plus';
  import X from '@lucide/svelte/icons/x';
  import { numbering } from '$lib/figures/numbering.svelte';
  import { t } from '$lib/i18n';
  import { levelsAt } from '$lib/project/levels';
  import type { Project } from '$lib/project/model/project.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openContextMenu, openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { signTold } from '../fields/signs';
  import type { LevelOf } from '../ways';
  import Lines from './Lines.svelte';
  import {
    addLevel,
    addOther,
    asInTheType,
    countsOf,
    LinesOf,
    takeLevelAway,
    wordsOf,
  } from './lines';

  interface Props {
    project: Project;
    /** The document. */
    at: string;
    onclose: () => void;
    /** Shows everything about the look of the number, the name or the first paragraph of one. */
    onlook: (level: LevelOf) => void;
    /** Says *Set together* of one, by its id: see `Lines.svelte`. */
    ontogether?: (id: string, value: string) => void;
    /** Shows everything about what every name has, the style `heading`, which each says over where it says something of its own. */
    onlookall?: () => void;
  }

  let { project, at, onclose, onlook, ontogether, onlookall }: Props = $props();

  const lines = $derived(new LinesOf(project, at));
  const named = $derived(levelsAt(project, at));
  const called = (id: string) => named.called(id);
  const counts = $derived(countsOf(numbering.of(project, at).is));
  const language = $derived(project.documentOf(at).settings.language);

  /** The one that is open, by its id; and the one being renamed. */
  let opened = $state<string | null>(null);
  let renaming = $state<string | null>(null);
  let othersOpen = $state(false);

  function toggle(id: string) {
    renaming = null;
    opened = opened === id ? null : id;
  }
  function rename(id: string) {
    opened = id;
    renaming = id;
  }

  /** An example of the number of a level, as it is printed; or that it has none. */
  function example(id: string): string {
    if (lines.value(id, 'numbered') === 'never') return t('levels-no-number');
    const sign = String(lines.value(id, 'number') ?? '');
    return signTold(sign, wordsOf(sign, language)).trim() || t('levels-no-number');
  }

  /** Those other parts that the document has, by what they are called. */
  const had = $derived(
    lines.others
      .filter((id) => (counts.get(id) ?? 0) > 0)
      .map(called)
      .join(', '),
  );

  function add(beside?: { id: string; under: boolean }) {
    const id = addLevel(project, at, t('levels-new'), beside);
    rename(id);
  }

  function menuOf(id: string): MenuItem[] {
    const level = lines.isLevel(id);
    return [
      ...(level
        ? [
            {
              kind: 'submenu' as const,
              label: t('levels-add'),
              items: [
                { label: t('levels-over'), action: () => add({ id, under: false }) },
                { label: t('levels-under'), action: () => add({ id, under: true }) },
              ],
            },
          ]
        : []),
      { label: t('levels-rename'), action: () => rename(id) },
      ...(level
        ? [{ label: t('levels-take-away'), action: () => takeLevelAway(project, at, id) }]
        : []),
      {
        label: t('levels-as-in-type'),
        disabled: !lines.saidOf(id).length,
        action: () => asInTheType(project, at, id),
      },
    ];
  }
</script>

<section class="levels" aria-label={t('levels-title')} data-levels-panel>
  <header>
    <h2>{t('levels-title')}</h2>
    <IconButton label={t('common-close')} size="sm" data-levels-close onclick={onclose}>
      <X size={15} />
    </IconButton>
  </header>

  <div class="body">
    {#if onlookall}
      <div class="entry all" data-all-names>
        <span class="called">{t('levels-all-names')}</span>
        <button type="button" class="look-all" data-look="all" onclick={onlookall}
          >{t('levels-line-look')}</button
        >
      </div>
    {/if}
    {#if !lines.levels.length}<p class="none">{t('levels-none')}</p>{/if}
    {#each lines.levels as id, n (id)}
      {@render row(id, String(n + 1), example(id))}
    {/each}
    <button type="button" class="add" data-level-add onclick={() => add()}>
      <Plus size={14} />{t('levels-add')}
    </button>

    <button
      type="button"
      class="others"
      class:open={othersOpen}
      aria-expanded={othersOpen}
      data-others
      onclick={() => (othersOpen = !othersOpen)}
    >
      <ChevronRight size={14} aria-hidden="true" />
      <span class="what">{t('levels-others')}</span>
      {#if !othersOpen}<span class="had">{had}</span>{/if}
    </button>
    {#if othersOpen}
      {#each lines.others as id (id)}
        {@render row(id, '', '')}
      {/each}
    {/if}
  </div>
</section>

{#snippet row(id: string, place: string, aside: string)}
  {@const open = opened === id}
  {@const count = counts.get(id) ?? 0}
  {@const level = lines.isLevel(id)}
  <div
    class="entry"
    data-level={level ? id : undefined}
    data-other={level ? undefined : id}
    role="group"
    aria-label={called(id)}
    oncontextmenu={(e) => openContextMenu(e, menuOf(id))}
  >
    <button type="button" class="head" class:open aria-expanded={open} onclick={() => toggle(id)}>
      <ChevronRight size={14} aria-hidden="true" />
      {#if place}<span class="place">{place}</span>{/if}
      <span class="called">{called(id)}</span>
      {#if level}<span class="aside">{aside}</span>{:else if count}<span class="aside">{count}</span
        >{/if}
    </button>
    {#if !level && !count}
      <button
        type="button"
        class="other-add"
        aria-label={t('levels-other-add.label', { part: called(id) })}
        data-other-add={id}
        onclick={() => addOther(project, at, id)}>{t('levels-other-add')}</button
      >
    {/if}
    <span class="more">
      <IconButton
        label={t('levels-menu')}
        size="sm"
        data-level-menu={id}
        onclick={(e) => openMenu(e.currentTarget, menuOf(id))}><Ellipsis size={14} /></IconButton
      >
    </span>
  </div>
  {#if open}
    <Lines {project} {at} {lines} {id} {called} {onlook} {ontogether} renaming={renaming === id} />
  {/if}
{/snippet}

<style>
  .levels {
    display: flex;
    flex-direction: column;
    height: 100%;
    border-left: 1px solid var(--line);
    background: var(--paper);
    color: var(--ink);
    font-size: var(--text-sm);
  }
  header {
    display: flex;
    flex: none;
    align-items: center;
    gap: 6px;
    padding: 10px 16px 8px;
  }
  h2 {
    flex: 1;
    min-width: 0;
    margin: 0;
    font-size: var(--text-lg);
    font-weight: 650;
  }
  .body {
    flex: 1;
    min-height: 0;
    padding: 0 16px 24px;
    overflow-x: hidden;
    overflow-y: auto;
  }
  .none {
    margin: 8px 0;
    color: var(--ink-3);
  }
  .entry {
    display: flex;
    align-items: center;
    gap: 4px;
    border-bottom: 1px solid var(--line);
  }
  .head,
  .others {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 6px;
    min-width: 0;
    min-height: 32px;
    padding: 4px 0;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .head:hover,
  .others:hover {
    color: var(--accent-strong);
  }
  .head > :global(svg),
  .others > :global(svg) {
    flex: none;
    color: var(--ink-3);
    transition: transform var(--fast) var(--ease);
  }
  .head.open > :global(svg),
  .others.open > :global(svg) {
    transform: rotate(90deg);
  }
  .head.open {
    color: var(--accent-strong);
  }
  .place {
    flex: none;
    min-width: 1.2em;
    color: var(--ink-3);
    font-variant-numeric: tabular-nums;
  }
  .called {
    flex: none;
    max-width: 55%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .aside,
  .had {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    color: var(--ink-3);
    text-align: end;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .all {
    justify-content: space-between;
    min-height: 32px;
  }
  .look-all {
    flex: none;
    padding: 1px 6px;
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--paper);
    color: var(--accent-strong);
    font: inherit;
    cursor: pointer;
  }
  .look-all:hover {
    border-color: var(--line-strong);
    background: var(--paper-hover);
  }
  .more {
    flex: none;
    opacity: 0;
  }
  .entry:hover .more,
  .entry:focus-within .more {
    opacity: 1;
  }
  .other-add {
    flex: none;
    padding: 1px 8px;
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .other-add:hover {
    border-color: var(--line-strong);
  }
  .add {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    margin: 6px 0 4px;
    padding: 3px 0;
    border: 0;
    background: none;
    color: var(--accent-strong);
    font: inherit;
    cursor: pointer;
  }
  .add:hover {
    text-decoration: underline;
  }
  .others {
    margin-top: 8px;
    border-bottom: 1px solid var(--line);
  }
  .what {
    flex: none;
    font-weight: 600;
  }
</style>
