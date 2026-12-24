<script lang="ts">
  /**
   * An element chosen from a list, in the panel beside the pages: a field to
   * find one by its name, what can be chosen besides over and under them, and
   * the elements of the document in the order of the tree, each with the page
   * where it has a box. One that cannot be chosen is grey. Only the elements in
   * view are drawn, and they are found by their names alone, however long the
   * document is.
   */
  import Check from '@lucide/svelte/icons/check';
  import Search from '@lucide/svelte/icons/search';
  import { tick, untrack, type Component } from 'svelte';
  import { t } from '$lib/i18n';
  import FixedRows from '$lib/ui/FixedRows.svelte';
  import Opened from '$lib/ui/Opened.svelte';
  import { found, type ElementRow } from './contained';

  /** Something that can be chosen and is no element. */
  interface Other {
    id: string;
    name: string;
    icon: Component<{ size?: number | string }>;
    now?: boolean;
    choose: () => void;
  }

  interface Props {
    label: string;
    /** What is chosen now, in words. */
    told: string;
    /** The elements, read only while the list is open: a long document has thousands. */
    elements: () => readonly ElementRow[];
    /** The one that is chosen now. */
    now?: string | null;
    /** What stands over the elements, and under them. */
    over?: readonly Other[];
    under?: readonly Other[];
    /** On which pages an element is, in words. */
    pages?: (id: string) => string | null;
    onchoose: (id: string) => void;
  }

  let {
    label,
    told,
    elements,
    now = null,
    over = [],
    under = [],
    pages = () => null,
    onchoose,
  }: Props = $props();

  let open = $state(false);
  let sought = $state('');
  let active = $state(0);
  let rows = $state<{ reveal(index: number): void; pageSize(): number }>();
  const uid = $props.id();

  const all = $derived(open ? elements() : []);
  const first = $derived(found(over, sought));
  const shown = $derived(found(all, sought));
  const last = $derived(found(under, sought));
  /** All that can be gone through by the keys, in the order it stands in. */
  const count = $derived(first.length + shown.length + last.length);

  $effect(() => {
    if (open) untrack(() => (sought = ''));
  });
  // The one that is chosen now is in view as the list is opened.
  $effect(() => {
    if (!open) return;
    untrack(() => {
      const at = shown.findIndex((row) => row.id === now);
      go(at < 0 ? 0 : first.length + at);
    });
  });

  function go(to: number) {
    active = Math.max(0, Math.min(count - 1, to));
    void tick().then(() => {
      const row = active - first.length;
      if (row >= 0 && row < shown.length) rows?.reveal(row);
      else
        document
          .getElementById(`${uid}-${active}`)
          ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    });
  }

  function chooseAt(i: number) {
    const row = shown[i - first.length];
    if (row) {
      if (!row.free) return;
      open = false;
      return onchoose(row.id);
    }
    const other = first[i] ?? last[i - first.length - shown.length];
    if (!other) return;
    open = false;
    other.choose();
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
  <span class="told serif" data-contains-now>{told}</span>
{/snippet}

{#snippet besides(other: Other, i: number)}
  <!-- svelte-ignore a11y_click_events_have_key_events: the keys are those of the field over it -->
  <!-- svelte-ignore a11y_interactive_supports_focus -->
  <div
    class="row"
    class:active={i === active}
    class:now={other.now}
    role="option"
    id="{uid}-{i}"
    aria-selected={!!other.now}
    data-contains-besides={other.id}
    onpointermove={() => (active = i)}
    onclick={() => chooseAt(i)}
  >
    <other.icon size={14} />
    <span class="what">{other.name}</span>
    {#if other.now}<Check size={14} aria-hidden="true" />{/if}
  </div>
{/snippet}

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
        // What was sought is an element, where one is found.
        go(sought.trim() && shown.length ? first.length : 0);
      }}
      {onkeydown}
    />
  </div>
  <div class="list" id="{uid}-list" role="listbox" aria-label={label}>
    {#each first as other, i (other.id)}{@render besides(other, i)}{/each}
    {#if first.length}<div class="rule" role="separator"></div>{/if}
    <div class="elements" style:height="{Math.min(8, Math.max(1, shown.length)) * ROW}px">
      <FixedRows
        bind:this={rows}
        items={shown}
        rowHeight={ROW}
        key={(row) => row.id}
        role="presentation"
      >
        {#snippet row(of: ElementRow, n: number)}
          {@const i = first.length + n}
          {@const on = pages(of.id)}
          <!-- svelte-ignore a11y_click_events_have_key_events: the keys are those of the field over it -->
          <!-- svelte-ignore a11y_interactive_supports_focus -->
          <div
            class="row"
            class:active={i === active}
            class:now={of.id === now}
            class:off={!of.free}
            role="option"
            id="{uid}-{i}"
            aria-selected={of.id === now}
            aria-disabled={!of.free}
            data-contains-element={of.id}
            style:padding-left="{8 + of.depth * 12}px"
            onpointermove={() => (active = i)}
            onclick={() => chooseAt(i)}
          >
            <span class="what serif">{of.name}</span>
            {#if of.id === now}<Check size={14} aria-hidden="true" />{/if}
            {#if on}<span class="on" data-contains-on>{on}</span>{/if}
          </div>
        {/snippet}
      </FixedRows>
      {#if !shown.length}<p>{t('pages-contains-none-found')}</p>{/if}
    </div>
    {#if last.length}<div class="rule" role="separator"></div>{/if}
    {#each last as other, n (other.id)}
      {@render besides(other, first.length + shown.length + n)}
    {/each}
  </div>
</Opened>

<style>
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
  .off {
    color: var(--ink-4);
    cursor: default;
  }
  .on {
    flex: none;
    color: var(--ink-3);
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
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
