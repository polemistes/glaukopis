<script lang="ts">
  /**
   * Everything that can be said of what is taken of the pages (the plan of the
   * new typesetting, stage 5), at the right of them: the path to it, what it is
   * called, where what is said holds, and then what is asked for most, open, and
   * the rest in groups that each say what they are set to. What has which is in
   * `groups.ts`, and a row of it in `Row.svelte`. With nothing taken it is of the
   * document.
   *
   * What is written over them finds a setting by its name or by what the trade
   * calls it: of what is taken, to be turned at once; and after those of what
   * that stands in, the page, the document, which are gone to when they are
   * pressed.
   */
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import ExternalLink from '@lucide/svelte/icons/external-link';
  import Search from '@lucide/svelte/icons/search';
  import X from '@lucide/svelte/icons/x';
  import { tick } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import type { Leads } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openMenu } from '$lib/ui/menu.svelte';
  import { keyOf } from '../adjusting';
  import type { Adjusting } from '../adjusting.svelte';
  import { leadsOf, leadTold } from '../leading';
  import type { Taking } from '../taking.svelte';
  import { ALWAYS_TOLD, factsOf, nameOf } from '../told';
  import { pathOf, same, stepOf, type Way } from '../ways';
  import { found, kindOf, settingName, type Found } from './groups';
  import Row from './Row.svelte';
  import { UNDER } from './rows';
  import AdjustedHere from '../told/AdjustedHere.svelte';
  import { tellingOf } from '../told/telling.svelte';

  interface Props {
    taking: Taking;
    adjusting: Adjusting;
    onclose: () => void;
    /** Goes where words lead. */
    onfollow: (leads: Leads) => void;
  }

  let { taking, adjusting, onclose, onfollow }: Props = $props();
  /** What is told of the pages: of a page, what was adjusted on it by hand comes first. */
  const telling = tellingOf();

  const now = $derived(adjusting.now!);
  const about = $derived(adjusting.about);
  const on = $derived(about.pages[now.way.page - 1]?.on);
  const path = $derived(pathOf(now.way, on));
  const name = $derived(nameOf(now.way, about, now.there));
  const groups = $derived(adjusting.groups);
  const first = $derived(groups.filter((group) => !group.id));
  const rest = $derived(groups.filter((group) => group.id));
  /** What is told of it and cannot be turned: what a box has in it, which pages are an element's, how sharp an image is. */
  const facts = $derived(
    factsOf(now.way, about, now.there).filter((fact) => ALWAYS_TOLD.includes(fact.id)),
  );
  const dots = $derived(now.told?.dots ?? null);
  const leads = $derived(taking.taken ? leadsOf(taking.taken, taking.look) : null);

  /** The groups that are open, whatever is taken: who works with the indents of one text does so with those of the next. */
  const opened = new SvelteSet<string>();
  function toggle(id: string) {
    if (opened.has(id)) opened.delete(id);
    else opened.add(id);
  }

  function whereMenu(event: MouseEvent) {
    const place = adjusting.place;
    openMenu(
      event.currentTarget as HTMLElement,
      adjusting.places.map((one) => ({
        label: one.name,
        checked: !!place && keyOf(one) === keyOf(place),
        action: () => adjusting.choose(one),
      })),
    );
  }

  // ---- finding one ----

  let sought = $state('');
  let body = $state<HTMLDivElement>();
  const hits = $derived(sought.trim() ? found(kindOf(now), sought) : []);
  /** Those of what is taken, in the groups they stand in, with what each is now. */
  const here = $derived(
    groups.flatMap((group) => {
      const dials = group.dials.filter((dial) =>
        hits.some((hit) => hit.group === group.id && hit.setting === dial.id),
      );
      return dials.length ? [{ ...group, dials }] : [];
    }),
  );
  /** What it stands in, the nearest first, and at last the document. */
  const outwards = $derived.by((): Way[] => {
    const { page } = now.way;
    // A kind stands in no page, only in the document.
    if (now.way.over === 'kind') return path.slice(0, -1);
    const all = [...path.slice(0, -1).reverse(), ...pathOf({ page }, on).reverse()];
    const once = all.filter((way, i) => all.findIndex((other) => same(other, way)) === i);
    return once.filter((way) => !same(way, now.way));
  });
  const beyond = $derived(
    sought.trim()
      ? outwards.flatMap((way) => {
          const kind = kindOf({ way, there: adjusting.on(way) });
          const all = found(kind, sought);
          return all.length ? [{ way, name: nameOf(way, about, adjusting.on(way)), all }] : [];
        })
      : [],
  );

  /** Takes what a setting is of, and shows it there. */
  async function goTo(way: Way, { group, setting }: Found) {
    sought = '';
    if (group) opened.add(group);
    taking.take(way);
    // What is told of it comes a moment after it is taken.
    for (let turn = 0; turn < 40; turn++) {
      await tick();
      const row = body?.querySelector<HTMLElement>(
        `[data-group="${group}"] [data-setting="${setting}"]`,
      );
      if (row) {
        row.scrollIntoView?.({ block: 'center' });
        row.querySelector<HTMLElement>('input, button, select, [tabindex="0"]')?.focus();
        return;
      }
      await new Promise((done) => setTimeout(done, 25));
    }
  }

  /**
   * Undo and redo are those of the pages also where a field has the cursor, as it keeps it when
   * what was written in it is said; but while something is written there they are of that.
   */
  function undoes(event: KeyboardEvent): boolean {
    const { key, ctrlKey, metaKey, altKey, shiftKey, target } = event;
    const letter = key.toLowerCase();
    if (!(ctrlKey || metaKey) || altKey || !['z', 'y'].includes(letter)) return false;
    if (event.defaultPrevented) return false;
    if (!(target as Element).matches('input, select, [contenteditable]')) return false;
    if ((target as HTMLElement).matches('[data-being-written], [data-find-setting]')) return false;
    const { project } = about;
    if (letter === 'y' || shiftKey) project.redo();
    else project.undo();
    return true;
  }

  function onkeydown(event: KeyboardEvent) {
    if (undoes(event)) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (event.key !== 'Escape' || event.defaultPrevented || !sought) return;
    event.preventDefault();
    event.stopPropagation();
    sought = '';
  }
</script>

<!-- What is written here is no key of the pages. -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<section class="everything" aria-label={name} data-everything={stepOf(now.way)} {onkeydown}>
  <header>
    {#if path.length > 1}
      <div class="path">
        {#each path.slice(0, -1) as way, i (i)}
          {#if i}<ChevronRight size={11} aria-hidden="true" />{/if}
          <button
            type="button"
            class="step"
            data-step={stepOf(way)}
            onclick={() => taking.take(way)}
          >
            {nameOf(way, about, adjusting.on(way))}
          </button>
        {/each}
      </div>
    {/if}
    <div class="head">
      <h2 data-taken-name>{name}</h2>
      {#if adjusting.place}
        <button
          type="button"
          class="where"
          aria-haspopup="menu"
          aria-label={t('pages-holds', { place: adjusting.place.name })}
          disabled={adjusting.places.length < 2}
          data-holds={keyOf(adjusting.place)}
          onclick={whereMenu}
        >
          <span>{adjusting.place.name}</span>
          <ChevronDown size={12} />
        </button>
      {/if}
      <IconButton label={t('common-close')} size="sm" data-everything-close onclick={onclose}>
        <X size={15} />
      </IconButton>
    </div>
    {#if facts.length || dots !== null}
      <p class="facts">
        {#each facts as fact (fact.id)}<span data-fact={fact.id}>{fact.name} {fact.value}</span
          >{/each}
        {#if dots !== null}<span data-fact="dots"
            >{t('adjust-dots', { count: Math.round(dots) })}</span
          >{/if}
      </p>
    {/if}
    {#if leads}
      <button type="button" class="leads" data-leads onclick={() => onfollow(leads)}>
        {#if 'address' in leads}<ExternalLink size={13} />{:else}<ArrowRight size={13} />{/if}
        <span>{leadTold(leads, about.pages, now.way.page)}</span>
      </button>
    {/if}
    <label class="find">
      <Search size={14} aria-hidden="true" />
      <input
        type="text"
        autocomplete="off"
        spellcheck="false"
        placeholder={t('adjust-find')}
        aria-label={t('adjust-find')}
        bind:value={sought}
        data-find-setting
      />
      {#if sought}
        <button type="button" aria-label={t('adjust-find-clear')} onclick={() => (sought = '')}
          ><X size={13} /></button
        >
      {/if}
    </label>
  </header>

  <div class="body" bind:this={body}>
    {#if sought.trim()}
      {#each here as group (group.id)}
        {#if group.name}<h3>{group.name}</h3>{/if}
        <div data-group={group.id}>
          {#each group.dials as dial (dial.id)}<Row {adjusting} {dial} />{/each}
        </div>
      {/each}
      {#each beyond as { way, name, all } (name + stepOf(way))}
        <h3>{name}</h3>
        {#each all as hit (hit.setting)}
          <button
            type="button"
            class="beyond"
            data-beyond={hit.setting}
            onclick={() => void goTo(way, hit)}
          >
            <span>{settingName(hit.setting, hit.kind)}</span>
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        {/each}
      {/each}
      {#if !here.length && !beyond.length}<p class="none">{t('adjust-find-none')}</p>{/if}
    {:else}
      {#if telling && stepOf(now.way) === 'page'}<AdjustedHere page={now.way.page} {about} />{/if}
      {#each first as group (group.id)}
        <div data-group="">
          {#each group.dials as dial (dial.id)}<Row {adjusting} {dial} />{/each}
        </div>
      {/each}
      <div class="groups">
        {#each rest as group (group.id)}
          {@const open = opened.has(group.id)}
          <button
            type="button"
            class="group"
            class:open
            aria-expanded={open}
            data-group-head={group.id}
            onclick={() => toggle(group.id)}
          >
            <ChevronRight size={14} aria-hidden="true" />
            <span class="what">
              {group.name}
              {#if group.dials.some((dial) => adjusting.stands(dial).said)}
                <span class="mark" title={t('adjust-said-here')}></span>
              {/if}
            </span>
            {#if !open}<span class="now">{group.told}</span>{/if}
          </button>
          {#if open}
            <div class="in" data-group={group.id}>
              {#each group.dials as dial (dial.id)}
                <Row {adjusting} {dial} alone={group.dials.length === 1 && UNDER.has(dial.of)} />
              {/each}
            </div>
          {/if}
        {/each}
      </div>
    {/if}
  </div>
</section>

<style>
  .everything {
    display: flex;
    flex-direction: column;
    height: 100%;
    border-left: 1px solid var(--line);
    background: var(--paper);
    color: var(--ink);
    font-size: var(--text-sm);
  }
  header {
    flex: none;
    padding: 10px 16px 8px;
  }
  .path {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1px 3px;
    margin: 0 0 2px -3px;
    color: var(--ink-4);
    font-size: var(--text-xs);
  }
  .step {
    max-width: 22ch;
    padding: 1px 3px;
    overflow: hidden;
    border: 0;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink-3);
    font: inherit;
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;
  }
  .step:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .head {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  h2 {
    flex: 1;
    min-width: 0;
    margin: 0;
    overflow: hidden;
    font-size: var(--text-lg);
    font-weight: 650;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .where {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    max-width: 62%;
    height: 26px;
    padding: 0 8px;
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .where:hover:not(:disabled) {
    border-color: var(--line-strong);
  }
  .where:disabled {
    cursor: default;
  }
  .where:disabled :global(svg) {
    display: none;
  }
  .where span,
  .leads span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .where :global(svg),
  .leads :global(svg) {
    flex: none;
  }
  .facts {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 14px;
    margin: 4px 0 0;
    color: var(--ink-3);
  }
  .leads {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    max-width: 100%;
    margin: 4px 0 0 -6px;
    padding: 3px 6px;
    border: 0;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink-2);
    font: inherit;
    cursor: pointer;
  }
  .leads:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .find {
    display: flex;
    align-items: center;
    gap: 7px;
    height: 32px;
    margin-top: 8px;
    padding: 0 9px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    color: var(--ink-3);
  }
  .find:focus-within {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--focus-ring);
  }
  .find input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: none;
    background: none;
    color: var(--ink);
    font: inherit;
  }
  .find button {
    display: inline-flex;
    padding: 2px;
    border: 0;
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  .body {
    flex: 1;
    min-height: 0;
    padding: 0 16px 24px;
    overflow-x: hidden;
    overflow-y: auto;
  }
  .groups {
    margin-top: 10px;
  }
  .group {
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    min-height: 34px;
    padding: 4px 0;
    border: 0;
    border-bottom: 1px solid var(--line);
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .group:hover {
    color: var(--accent-strong);
  }
  .group > :global(svg) {
    flex: none;
    color: var(--ink-3);
    transition: transform var(--fast) var(--ease);
  }
  .group.open > :global(svg) {
    transform: rotate(90deg);
  }
  .group.open {
    border-bottom-color: transparent;
    color: var(--accent-strong);
  }
  .what {
    flex: none;
    font-weight: 600;
  }
  .mark {
    display: inline-block;
    width: 6px;
    height: 6px;
    margin-left: 4px;
    border-radius: 50%;
    background: var(--accent);
    vertical-align: middle;
  }
  .now {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    color: var(--ink-3);
    text-align: end;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .in {
    margin: 0 0 8px 20px;
  }
  h3 {
    margin: 14px 0 2px;
    color: var(--ink-3);
    font-size: var(--text-xs);
    font-weight: 650;
  }
  .beyond {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    min-height: 32px;
    padding: 4px 0;
    border: 0;
    border-bottom: 1px solid var(--line);
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .beyond:hover {
    color: var(--accent-strong);
  }
  .beyond :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
  .none {
    margin: 18px 0;
    color: var(--ink-3);
    text-align: center;
  }
</style>
