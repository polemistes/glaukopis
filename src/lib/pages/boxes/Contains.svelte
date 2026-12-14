<script lang="ts">
  /**
   * What a box that is taken contains, in its bar, and the list it is chosen
   * from (sketch 18b): a field to find an element by its name, the elements of
   * the document in the order of the tree, each with the page where it has a
   * box; where the box holds for more pages than this, the parts of the
   * writer's own by their names; and last the text that runs from page to
   * page and the number of the page. Only the elements in view are drawn, and
   * they are found by their names alone, however long the document is.
   */
  import Check from '@lucide/svelte/icons/check';
  import FileText from '@lucide/svelte/icons/file-text';
  import Hash from '@lucide/svelte/icons/hash';
  import Search from '@lucide/svelte/icons/search';
  import { tick, untrack } from 'svelte';
  import type { CarriesSaid, MapBox } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import FixedRows from '$lib/ui/FixedRows.svelte';
  import type { Adjusting } from '../adjusting.svelte';
  import Opened from '../fields/Opened.svelte';
  import {
    containsNow,
    containsTold,
    ELEMENT,
    elementsOf,
    found,
    PAGE_NUMBER,
    PART,
    partsOf,
    pagesTold,
    RUNNING,
    type ElementRow,
    type PartRow,
  } from './contained';

  interface Props {
    adjusting: Adjusting;
    box: MapBox;
    /** Gives the pages the keys, when something has been chosen. */
    onkeys: () => void;
  }

  let { adjusting, box, onkeys }: Props = $props();

  const about = $derived(adjusting.about);
  const now = $derived(containsNow(box));
  const label = $derived(t('pages-carries'));

  let open = $state(false);
  let sought = $state('');
  let active = $state(0);
  let rows = $state<{ reveal(index: number): void; pageSize(): number }>();
  const uid = $props.id();

  /** Read only while the list is open: a long document has thousands. */
  const elements = $derived(open ? elementsOf(about) : []);
  const shown = $derived(found(elements, sought));
  /** A part holds for the pages of every element that has one, and so not for one page alone. */
  const parts = $derived.by((): PartRow[] => {
    if (!open || !adjusting.place || adjusting.place.at === 'here') return [];
    const words = sought.trim().toLocaleLowerCase();
    return partsOf(about.project, about.at).filter((part) =>
      part.name.toLocaleLowerCase().includes(words),
    );
  });
  type Besides = { said: CarriesSaid; is: 'text' | 'page'; name: string };
  const besides = $derived<Besides[]>([
    { said: RUNNING, is: 'text', name: t('pages-contains-text') },
    { said: PAGE_NUMBER, is: 'page', name: t('pages-carries-number') },
  ]);
  /** All that can be gone through by the keys: the elements, then the parts, then the rest. */
  const count = $derived(shown.length + parts.length + besides.length);

  const isElement = (row: ElementRow) =>
    !!now && typeof now === 'object' && 'element' in now && now.element === row.id;
  const isPart = (part: PartRow) =>
    !!now &&
    typeof now === 'object' &&
    'part' in now &&
    now.part.toLocaleLowerCase() === part.name.toLocaleLowerCase();

  $effect(() => {
    if (open) untrack(() => (sought = ''));
  });
  // The one it contains now is in view as the list is opened.
  $effect(() => {
    if (!open) return;
    untrack(() => {
      const at = shown.findIndex(isElement);
      go(at < 0 ? 0 : at);
    });
  });

  function go(to: number) {
    active = Math.max(0, Math.min(count - 1, to));
    void tick().then(() => {
      if (active < shown.length) rows?.reveal(active);
      else
        document
          .getElementById(`${uid}-${active}`)
          ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  }

  function choose(said: CarriesSaid) {
    open = false;
    adjusting.sayOfBox({ carries: said });
    void tick().then(onkeys);
  }

  function chooseAt(i: number) {
    if (i < shown.length) return choose(ELEMENT(shown[i].id));
    const part = parts[i - shown.length];
    if (part) return choose(PART(part.name));
    const other = besides[i - shown.length - parts.length];
    if (other) choose(other.said);
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.isComposing) return;
    const page = rows?.pageSize() ?? 1;
    const by = { ArrowDown: 1, ArrowUp: -1, PageDown: page, PageUp: -page }[event.key];
    if (by) go(active + by);
    else if (event.key === 'Enter') chooseAt(active);
    else {
      if (event.key !== 'Escape' && event.key !== 'Tab' && !event.ctrlKey && !event.metaKey)
        event.stopPropagation();
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  const ROW = 30;
</script>

{#snippet face()}
  <span class="told serif" data-contains-now>{containsTold(box, about)}</span>
{/snippet}

<!-- Told as what it contains is, where it is only told (`data-fact`). -->
<div class="contains" data-contains data-fact="carries">
  <span class="name">{label}</span>
  <Opened {label} {face} width={330} bind:open>
    <div class="find">
      <Search size={14} aria-hidden="true" />
      <input
        type="text"
        role="combobox"
        autocomplete="off"
        spellcheck="false"
        data-first
        data-contains-find
        aria-label={t('pages-contains-find')}
        placeholder={t('pages-contains-find')}
        aria-expanded="true"
        aria-controls="{uid}-list"
        aria-activedescendant="{uid}-{active}"
        value={sought}
        oninput={(event) => {
          sought = event.currentTarget.value;
          go(0);
        }}
        {onkeydown}
      />
    </div>
    <div class="list" id="{uid}-list" role="listbox" aria-label={label}>
      <div class="elements" style:height="{Math.min(8, Math.max(1, shown.length)) * ROW}px">
        <FixedRows
          bind:this={rows}
          items={shown}
          rowHeight={ROW}
          key={(row) => row.id}
          role="presentation"
        >
          {#snippet row(of: ElementRow, i: number)}
            {@const pages = pagesTold(about.boxed ?? {}, about.pages, of.id)}
            <!-- svelte-ignore a11y_click_events_have_key_events: the keys are those of the field over it -->
            <!-- svelte-ignore a11y_interactive_supports_focus -->
            <div
              class="row"
              class:active={i === active}
              class:now={isElement(of)}
              role="option"
              id="{uid}-{i}"
              aria-selected={isElement(of)}
              data-contains-element={of.id}
              style:padding-left="{8 + of.depth * 12}px"
              onpointermove={() => (active = i)}
              onclick={() => choose(ELEMENT(of.id))}
            >
              <span class="what serif">{of.name}</span>
              {#if isElement(of)}<Check size={14} aria-hidden="true" />{/if}
              {#if pages}<span class="on" data-contains-on>{pages}</span>{/if}
            </div>
          {/snippet}
        </FixedRows>
        {#if !shown.length}<p>{t('pages-contains-none-found')}</p>{/if}
      </div>
      {#if parts.length}
        <div class="rule" role="separator"></div>
        {#each parts as part, n (part.name)}
          {@const i = shown.length + n}
          <!-- svelte-ignore a11y_click_events_have_key_events: the keys are those of the field over it -->
          <!-- svelte-ignore a11y_interactive_supports_focus -->
          <div
            class="row"
            class:active={i === active}
            class:now={isPart(part)}
            role="option"
            id="{uid}-{i}"
            aria-selected={isPart(part)}
            data-contains-part={part.name}
            onpointermove={() => (active = i)}
            onclick={() => choose(PART(part.name))}
          >
            <span class="dot" style:background={part.colour} aria-hidden="true"></span>
            <span class="what">{part.name}</span>
            {#if isPart(part)}<Check size={14} aria-hidden="true" />{/if}
          </div>
        {/each}
      {/if}
      <div class="rule" role="separator"></div>
      {#each besides as other, n (other.is)}
        {@const i = shown.length + parts.length + n}
        <!-- svelte-ignore a11y_click_events_have_key_events: the keys are those of the field over it -->
        <!-- svelte-ignore a11y_interactive_supports_focus -->
        <div
          class="row"
          class:active={i === active}
          class:now={now === other.is}
          role="option"
          id="{uid}-{i}"
          aria-selected={now === other.is}
          data-contains-besides={other.is}
          onpointermove={() => (active = i)}
          onclick={() => choose(other.said)}
        >
          {#if other.is === 'text'}<FileText size={14} aria-hidden="true" />{:else}<Hash
              size={14}
              aria-hidden="true"
            />{/if}
          <span class="what">{other.name}</span>
          {#if now === other.is}<Check size={14} aria-hidden="true" />{/if}
        </div>
      {/each}
    </div>
  </Opened>
</div>

<style>
  .contains {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .name {
    font-weight: 600;
    white-space: nowrap;
  }
  .contains :global(.face) {
    max-width: 24ch;
  }
  .told {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .find {
    display: flex;
    align-items: center;
    gap: 7px;
    height: 36px;
    padding: 0 12px;
    border-bottom: 1px solid var(--line);
    color: var(--ink-3);
  }
  .find input {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0;
    border: none;
    background: none;
    color: var(--ink);
    font: inherit;
    outline: none;
  }
  .find input::placeholder {
    color: var(--ink-4);
  }
  .list {
    padding: 4px 0;
  }
  .elements {
    position: relative;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 8px;
    box-sizing: border-box;
    height: 30px;
    margin: 0 4px;
    padding: 0 8px;
    border-radius: var(--radius-s);
    cursor: pointer;
  }
  .row > :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
  .row.now > :global(svg) {
    color: var(--accent);
  }
  .what {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .now .what {
    color: var(--accent-strong);
  }
  .active {
    background: var(--paper-hover);
  }
  .now {
    background: var(--accent-soft);
  }
  .on {
    flex: none;
    color: var(--ink-3);
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
  }
  .dot {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: 2px;
  }
  .rule {
    height: 1px;
    margin: 4px 12px;
    background: var(--line);
  }
  .elements p {
    position: absolute;
    inset: 0;
    margin: 0;
    padding: 0 12px;
    color: var(--ink-3);
    line-height: 30px;
  }
</style>
