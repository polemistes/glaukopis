<script lang="ts">
  /**
   * A font: one of the document's by its name, or any of the computer's. They
   * are chosen from a list, each in its own letters, in which one can be found
   * by writing a part of its name.
   */
  import Check from '@lucide/svelte/icons/check';
  import Search from '@lucide/svelte/icons/search';
  import { tick, untrack } from 'svelte';
  import { fonts as known } from '$lib/editor/fonts.svelte';
  import { t } from '$lib/i18n';
  import FixedRows from '$lib/ui/FixedRows.svelte';
  import { nameTold } from './names';
  import Opened from './Opened.svelte';

  interface Props {
    label: string;
    /** The family, or a name of the document's, `@heading`; nothing where none is said. */
    value: string | null;
    /** As it was said, where that is by a name. */
    named?: string | null;
    onchange: (value: string | null) => void;
    /** The document's fonts by their names. */
    fonts: Readonly<Record<string, string>>;
    /** The word for no font of its own; without it there is always one. */
    none?: string;
  }

  let { label, value, named, onchange, fonts, none }: Props = $props();

  interface Row {
    /** What is said when it is chosen. */
    said: string | null;
    family: string;
    /** The name the document has it by. */
    name?: string;
  }

  let now = $derived((named ?? value) || null);
  const familyOf = (said: string) => fonts[said.slice(1)] ?? said;
  const family = $derived(now === null ? '' : now.startsWith('@') ? familyOf(now) : now);

  let open = $state(false);
  let sought = $state('');
  let active = $state(0);
  let rows = $state<{ reveal(index: number): void; pageSize(): number }>();
  const uid = $props.id();

  const all = $derived.by((): Row[] => [
    ...(none === undefined ? [] : [{ said: null, family: none }]),
    ...Object.entries(fonts).map(([name, of]) => ({ said: `@${name}`, family: of, name })),
    ...[...known.ofComputer]
      .sort((a, b) => a.localeCompare(b))
      .map((of) => ({ said: of, family: of })),
  ]);
  const found = $derived.by(() => {
    const words = sought.trim().toLocaleLowerCase().split(/\s+/);
    return all.filter(({ family: of, name }) => {
      const text = `${of} ${name === undefined ? '' : nameTold(name)}`.toLocaleLowerCase();
      return words.every((word) => text.includes(word));
    });
  });

  $effect(() => {
    if (!open) return;
    untrack(() => {
      known.ask();
      sought = '';
    });
  });
  // The one there is now is in view as the list is opened, and when the computer has told its fonts.
  $effect(() => {
    if (!open) return;
    void known.ofComputer;
    untrack(() => {
      if (!sought)
        go(
          Math.max(
            0,
            all.findIndex((row) => row.said === now),
          ),
        );
    });
  });

  function go(to: number) {
    active = Math.max(0, Math.min(found.length - 1, to));
    void tick().then(() => rows?.reveal(active));
  }

  function choose(row: Row | undefined) {
    if (!row) return;
    open = false;
    if (row.said === now) return;
    now = row.said;
    onchange(row.said);
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.isComposing) return;
    const page = rows?.pageSize() ?? 1;
    const by = { ArrowDown: 1, ArrowUp: -1, PageDown: page, PageUp: -page }[event.key];
    if (by) go(active + by);
    else if (event.key === 'Enter') choose(found[active]);
    else {
      if (event.key !== 'Escape' && event.key !== 'Tab' && !event.ctrlKey && !event.metaKey)
        event.stopPropagation();
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  const quoted = (of: string) => `"${of.replace(/["\\]/g, '\\$&')}"`;
  const ROW = 30;
</script>

{#snippet face()}
  {#if now === null}
    <span class="family">{none ?? '–'}</span>
  {:else}
    <span class="family" style:font-family="{quoted(family)}, var(--font-ui)">{family}</span>
  {/if}
{/snippet}

<Opened {label} {face} width={290} bind:open>
  <div class="find">
    <Search size={14} aria-hidden="true" />
    <input
      type="text"
      role="combobox"
      autocomplete="off"
      spellcheck="false"
      data-first
      aria-label={t('dials-font-find')}
      placeholder={t('dials-font-find')}
      aria-expanded="true"
      aria-controls="{uid}-fonts"
      aria-activedescendant={found.length ? `${uid}-${active}` : undefined}
      value={sought}
      oninput={(event) => {
        sought = event.currentTarget.value;
        go(0);
      }}
      {onkeydown}
    />
  </div>
  <div class="fonts" style:height="{Math.min(9.5, Math.max(1, found.length)) * ROW}px">
    <FixedRows
      bind:this={rows}
      items={found}
      rowHeight={ROW}
      key={(row) => `${row.said}`}
      role="listbox"
      id="{uid}-fonts"
      aria-label={label}
    >
      {#snippet row(of: Row, i: number)}
        <!-- svelte-ignore a11y_click_events_have_key_events: the keys are those of the field over it -->
        <!-- svelte-ignore a11y_interactive_supports_focus -->
        <div
          class="font"
          class:active={i === active}
          role="option"
          id="{uid}-{i}"
          aria-selected={of.said === now}
          data-font={of.said ?? ''}
          onpointermove={() => (active = i)}
          onclick={() => choose(of)}
        >
          <span
            class="family"
            style:font-family={of.said === null ? null : `${quoted(of.family)}, var(--font-ui)`}
            >{of.family}</span
          >
          {#if of.name !== undefined}<span class="name">{nameTold(of.name)}</span>{/if}
          <span class="check">
            {#if of.said === now}<Check size={14} aria-hidden="true" />{/if}
          </span>
        </div>
      {/snippet}
    </FixedRows>
    {#if !found.length}<p>{t('dials-font-not-found')}</p>{/if}
  </div>
</Opened>

<style>
  .family {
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
  .fonts {
    position: relative;
    margin: 4px 0;
  }
  .font {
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
  .font .family {
    flex: 1;
    /* Letters that are higher than others do not move what stands beside them. */
    line-height: 30px;
    font-size: var(--text-lg);
  }
  .active {
    background: var(--paper-hover);
  }
  .name {
    flex: none;
    color: var(--ink-3);
    font-size: var(--text-xs);
  }
  .check {
    display: inline-flex;
    flex: none;
    width: 14px;
    color: var(--accent);
  }
  p {
    position: absolute;
    inset: 0;
    margin: 0;
    padding: 0 12px;
    color: var(--ink-3);
    line-height: 30px;
  }
</style>
