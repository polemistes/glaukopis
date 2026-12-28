<script lang="ts">
  /**
   * A font: one of the document's by its name, or any that there is. They are
   * chosen from a list, each in its own letters, under whose they are: those
   * that come with Glaukopis, those that the document carries, those of this
   * computer. One can be found by writing a part of its name. One that is
   * chosen and is not there is marked, with what is used in its place.
   */
  import Check from '@lucide/svelte/icons/check';
  import Search from '@lucide/svelte/icons/search';
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
  import { tick, untrack } from 'svelte';
  import type { Whose } from '$lib/api/pages';
  import { nameTold, scriptOf } from '$lib/fonts/design-names';
  import { familyKey, fonts as known, grouped, type Carried } from '$lib/fonts/fonts.svelte';
  import { bringLetters, inLetters } from '$lib/fonts/letters';
  import { languages, t } from '$lib/i18n';
  import FixedRows from '$lib/ui/FixedRows.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import Opened from './Opened.svelte';

  interface Props {
    label: string;
    /** The family, or a name of the document's, `@heading`; nothing where none is said. */
    value: string | null;
    /** As it was said, where that is by a name. */
    named?: string | null;
    onchange: (value: string | null) => void;
    /** The document's fonts by their names. */
    fonts?: Readonly<Record<string, string>>;
    /** The files of fonts that the document carries. */
    carried?: readonly Carried[];
    /** What the pages have in the place of a family that is not there, by its `familyKey`. */
    instead?: Readonly<Record<string, string>>;
    /** Which of the families there are can be chosen; all of them where nothing is said. */
    offered?: (family: string) => boolean;
    /** The word for no font of its own; without it there is always one. */
    none?: string;
    size?: 'sm' | 'md';
  }

  let {
    label,
    value,
    named,
    onchange,
    fonts = {},
    carried = [],
    instead = {},
    offered = () => true,
    none,
    size,
  }: Props = $props();

  interface Row {
    /** What is said when it is chosen. */
    said: string | null;
    family: string;
    /** The name the document has it by. */
    name?: string;
  }
  /** Whose the fonts under it are: it is read, and not chosen. */
  interface Heading {
    heading: Whose;
  }
  const isRow = (one: Row | Heading | undefined): one is Row => !!one && 'said' in one;

  const HEADINGS: Record<Whose, () => string> = {
    glaukopis: () => t('dials-fonts-glaukopis'),
    document: () => t('dials-fonts-document'),
    computer: () => t('dials-fonts-computer'),
  };

  let now = $derived((named ?? value) || null);
  const familyOf = (said: string) => fonts[said.slice(1)] ?? said;
  const family = $derived(now === null ? '' : now.startsWith('@') ? familyOf(now) : now);

  let open = $state(false);
  let sought = $state('');
  let active = $state(0);
  let rows = $state<{ reveal(index: number): void; pageSize(): number }>();
  const uid = $props.id();

  /** A family that is not there; the pages may know of one whose file was not found. */
  const isGone = (of: string) =>
    !!of && (known.whose(of, carried) === null || familyKey(of) in instead);
  const goneTold = (of: string) =>
    familyKey(of) in instead
      ? t('dials-font-instead', { font: instead[familyKey(of)] })
      : t('dials-font-gone');
  const gone = $derived(isGone(family));

  const groups = $derived(
    grouped(known.list ?? [], carried, languages.current).map(({ whose, families }) => ({
      whose,
      families: families.filter(offered),
    })),
  );
  const isNow = (row: Row) =>
    row.said === now ||
    (row.said !== null && now !== null && familyKey(row.said) === familyKey(now));
  /** What is not of a group: no font, the document's by their names, and the one there is now where that is in no group. */
  const first = $derived.by((): Row[] => [
    ...(none === undefined ? [] : [{ said: null, family: none }]),
    ...Object.entries(fonts)
      // Those for a script are set in whatever is chosen here, and are not chosen themselves.
      .filter(([name]) => scriptOf(name) === null)
      .map(([name, of]) => ({ said: `@${name}`, family: of, name })),
    ...(now && !now.startsWith('@') && known.whose(now, carried) === null
      ? [{ said: now, family: now }]
      : []),
  ]);
  const found = $derived.by((): (Row | Heading)[] => {
    const words = sought.trim().toLocaleLowerCase().split(/\s+/);
    const has = ({ family: of, name }: Row) => {
      const text = `${of} ${name === undefined ? '' : nameTold(name)}`.toLocaleLowerCase();
      return words.every((word) => text.includes(word));
    };
    return [
      ...first.filter(has),
      ...groups.flatMap(({ whose, families }) => {
        const those = families.map((of): Row => ({ said: of, family: of })).filter(has);
        return those.length ? [{ heading: whose }, ...those] : [];
      }),
    ];
  });

  // Whether the one there is now is there is shown before the list is opened.
  $effect(() => untrack(() => known.ask()));
  $effect(() => {
    if (open) untrack(() => (sought = ''));
  });
  // The one there is now is in view as the list is opened, and when the fonts have been told.
  $effect(() => {
    if (!open) return;
    void known.list;
    untrack(() => {
      if (!sought) go(found.findIndex((row) => isRow(row) && isNow(row)));
    });
  });

  /** Goes to a row, or past a heading to the one after it in the way that is gone. */
  function go(to: number, way: 1 | -1 = 1) {
    const at = Math.max(0, Math.min(found.length - 1, to));
    let row = at;
    while (found[row] && !isRow(found[row])) row += way;
    if (!found[row]) for (row = at; found[row] && !isRow(found[row]);) row -= way;
    active = found[row] ? row : 0;
    void tick().then(() => {
      // The heading over the first of a group is seen with it.
      if (active && !isRow(found[active - 1])) rows?.reveal(active - 1);
      rows?.reveal(active);
    });
  }

  function choose(row: Row | Heading | undefined) {
    if (!isRow(row)) return;
    open = false;
    if (isNow(row)) return;
    now = row.said;
    onchange(row.said);
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.isComposing) return;
    const page = rows?.pageSize() ?? 1;
    const by = { ArrowDown: 1, ArrowUp: -1, PageDown: page, PageUp: -page }[event.key];
    if (by) go(active + by, by > 0 ? 1 : -1);
    else if (event.key === 'Enter') choose(found[active]);
    else {
      if (event.key !== 'Escape' && event.key !== 'Tab' && !event.ctrlKey && !event.metaKey)
        event.stopPropagation();
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  /** What is drawn in its own letters has them brought, once it is known whose it is. */
  function letters(_: HTMLElement, family: () => string) {
    $effect(() => void bringLetters(family(), carried));
  }
  const ROW = 30;
</script>

{#snippet sign(of: string)}
  <span class="gone" role="img" aria-label={goneTold(of)} use:tooltip={goneTold(of)}>
    <TriangleAlert size={13} aria-hidden="true" />
  </span>
{/snippet}

{#snippet face()}
  {#if now === null}
    <span class="family">{none ?? '–'}</span>
  {:else}
    <span class="family" style:font-family={inLetters(family, carried)} use:letters={() => family}
      >{family}</span
    >
    {#if gone}{@render sign(family)}{/if}
  {/if}
{/snippet}

<Opened {label} {face} {size} width={290} bind:open>
  <div class="find">
    <Search size={14} aria-hidden="true" />
    <input
      type="text"
      role="combobox"
      autocomplete="off"
      spellcheck="false"
      data-first
      data-font-find
      aria-label={t('dials-font-find')}
      placeholder={t('dials-font-find')}
      aria-expanded="true"
      aria-controls="{uid}-fonts"
      aria-activedescendant={isRow(found[active]) ? `${uid}-${active}` : undefined}
      value={sought}
      oninput={(event) => {
        sought = event.currentTarget.value;
        go(0);
      }}
      {onkeydown}
    />
  </div>
  {#if gone}<p class="not-there" data-font-gone>{goneTold(family)}</p>{/if}
  <div class="fonts" style:height="{Math.min(9.5, Math.max(1, found.length)) * ROW}px">
    <FixedRows
      bind:this={rows}
      items={found}
      rowHeight={ROW}
      key={(one) => (isRow(one) ? `${one.said}` : `\n${one.heading}`)}
      role="listbox"
      id="{uid}-fonts"
      aria-label={label}
    >
      {#snippet row(of: Row | Heading, i: number)}
        {#if isRow(of)}
          <!-- svelte-ignore a11y_click_events_have_key_events: the keys are those of the field over it -->
          <!-- svelte-ignore a11y_interactive_supports_focus -->
          <div
            class="font"
            class:active={i === active}
            role="option"
            id="{uid}-{i}"
            aria-selected={isNow(of)}
            data-font={of.said ?? ''}
            onpointermove={() => (active = i)}
            onclick={() => choose(of)}
          >
            {#if of.said === null}
              <span class="family">{of.family}</span>
            {:else}
              <span
                class="family"
                style:font-family={inLetters(of.family, carried)}
                use:letters={() => of.family}>{of.family}</span
              >
              {#if isGone(of.family)}{@render sign(of.family)}{/if}
            {/if}
            {#if of.name !== undefined}<span class="name">{nameTold(of.name)}</span>{/if}
            <span class="check">
              {#if isNow(of)}<Check size={14} aria-hidden="true" />{/if}
            </span>
          </div>
        {:else}
          <div class="heading" role="presentation" data-fonts-of={of.heading}>
            {HEADINGS[of.heading]()}
          </div>
        {/if}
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
  .heading {
    box-sizing: border-box;
    height: 30px;
    padding: 11px 12px 0;
    overflow: hidden;
    color: var(--ink-3);
    font-size: var(--text-xs);
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .gone {
    display: inline-flex;
    flex: none;
    color: var(--ink-3);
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
  .not-there {
    margin: 0;
    padding: 7px 12px;
    border-bottom: 1px solid var(--line);
    color: var(--ink-2);
    font-size: var(--text-sm);
    line-height: 1.35;
  }
  .fonts p {
    position: absolute;
    inset: 0;
    margin: 0;
    padding: 0 12px;
    color: var(--ink-3);
    line-height: 30px;
  }
</style>
