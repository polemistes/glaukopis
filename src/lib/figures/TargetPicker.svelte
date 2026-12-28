<script lang="ts">
  /**
   * Where what the text is to point to is chosen: a figure, an equation, a
   * count, a part of the document of the element in view, or words in it that are made a target. The counts stand
   * under what they count, as the writer calls that. Words can be pointed to by their page, or by the number that a
   * numbering of the text gives them.
   */
  import Brackets from '@lucide/svelte/icons/brackets';
  import Heading from '@lucide/svelte/icons/heading';
  import Image from '@lucide/svelte/icons/image';
  import Search from '@lucide/svelte/icons/search';
  import Sigma from '@lucide/svelte/icons/sigma';
  import Table from '@lucide/svelte/icons/table';
  import Target from '@lucide/svelte/icons/target';
  import type { TargetRequest } from '$lib/editor/base/ui.svelte';
  import { t } from '$lib/i18n';
  import { keyLabel } from '$lib/shell/keys.svelte';
  import type { Project } from '$lib/project/model/project.svelte';
  import type { Pointing } from '$lib/project/model/schema';
  import Popover from '$lib/ui/Popover.svelte';
  import Select from '$lib/ui/Select.svelte';
  import { comesTo } from '$lib/ui/rows';
  import { showWords, type Shown } from './counted';
  import { numbering, pointerShown } from './numbering.svelte';
  import { waysTo } from './pointing';
  import type { Pointed } from '$lib/project/model/labels';
  import { pictures } from '$lib/files/pictures.svelte';

  interface Props {
    project: Project;
    request: TargetRequest;
    onclose: (cancelled: boolean) => void;
  }

  let { project, request, onclose }: Props = $props();

  let query = $state('');
  // svelte-ignore state_referenced_locally
  let byPage = $state(request.by?.form === 'page');
  /** The numbering whose number words are pointed to by, where they have one of it; else they are by their page. */
  // svelte-ignore state_referenced_locally
  let byNumbering = $state(request.by?.numbering ?? '');
  let active = $state(0);
  let input = $state<HTMLInputElement>();
  let box = $state<HTMLInputElement>();
  let list = $state<HTMLDivElement>();

  const numbers = $derived(numbering.of(project, request.at));

  const ORDER: Pointed['kind'][] = ['figure', 'table', 'equation', 'count', 'part', 'words'];
  /** What stands over one in the list: what it is, or of a count what it counts, where that is a word. */
  const headingOf = (p: Pointed): string => {
    switch (p.kind) {
      case 'figure':
        return t('figures-targets-figures');
      case 'table':
        return t('figures-targets-tables');
      case 'equation':
        return t('figures-targets-equations');
      case 'count':
        return /\p{L}/u.test(p.label ?? '') ? p.label! : t('figures-field-count');
      case 'part':
        return t('figures-targets-parts');
      case 'words':
        return t('figures-targets-words');
    }
  };
  /** By what it is known here: a count that nothing points to yet has no id. */
  const keyOf = (p: Pointed) => p.id || (p.kind === 'count' ? `${p.element} ${p.nth}` : '');

  /** What is called what: "Figure 2", "(1)", "2.1". Words in a text are called nothing. */
  const called = (p: Pointed): Shown => {
    if (p.kind === 'words') return { text: '' };
    return p.kind === 'part' ? { text: p.number ?? '' } : pointerShown(p, 'full');
  };

  const rows = $derived.by(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const seen = new Set<string>();
    const found = numbers.all.filter((p) => {
      // What has nothing to be pointed by is not offered, and of two that have the same id the first alone.
      const key = keyOf(p);
      // A count in the caption of something is that thing, which stands here itself.
      if (!key || p.inCaption || seen.has(key)) return false;
      seen.add(key);
      if ((p.kind === 'equation' || p.kind === 'count') && p.number === null) return false;
      if (p.kind === 'words' && !p.words.trim()) return false;
      const hay = `${called(p).text} ${p.words}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
    return ORDER.flatMap((kind) => {
      const those = found.filter((p) => p.kind === kind);
      // Under each heading those that it is of, in the order in which the first of each stands.
      return [...new Set(those.map(headingOf))].flatMap((heading) =>
        those.filter((p) => headingOf(p) === heading),
      );
    });
  });

  /** Of words in a text, their page and the numbers that they have there. */
  const waysOf = (one: Pointed | undefined) =>
    one?.kind === 'words' ? waysTo({ project, at: request.at }, one) : [];
  const ways = $derived(waysOf(rows[active]));
  /** Which of those is chosen: nothing for the page. */
  const chosen = $derived(ways.find(({ by }) => by.numbering === byNumbering)?.by.numbering ?? '');
  /** Words have nothing but their page to be known by, where no numbering numbers them. */
  const pageAlone = $derived(ways.length === 1);

  $effect(() => {
    input?.focus();
  });
  $effect.pre(() => {
    // The box is not to be ticked then, and the keys go on in the field.
    if (pageAlone && box && document.activeElement === box) input?.focus();
  });
  $effect(() => {
    void query;
    active = 0;
  });
  $effect(() => {
    list
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  });

  function howTo(target: Pointed): Pointing {
    if (target.kind !== 'words') return { form: byPage ? 'page' : 'full' };
    const way = waysOf(target).find(({ by }) => by.numbering === byNumbering && byNumbering);
    return way?.by ?? { form: 'page' };
  }

  function pick(target: Pointed) {
    // The first time that something points to a count, it is given what it is pointed to by.
    const id = target.id || project.countId(target.element, target.nth ?? 0);
    if (id) request.onpick({ ...target, id }, howTo(target));
  }

  function onkeydown(event: KeyboardEvent) {
    const n = rows.length;
    switch (event.key) {
      case 'ArrowDown':
        active = n ? (active + 1) % n : 0;
        break;
      case 'ArrowUp':
        active = n ? (active - 1 + n) % n : 0;
        break;
      case 'Enter':
        if (rows[active]) pick(rows[active]);
        break;
      default:
        return;
    }
    event.preventDefault();
  }
</script>

<Popover
  open
  anchor={request.anchor}
  side="bottom"
  align="start"
  gap={8}
  width={440}
  label={t('figures-targets')}
  onclose={() => onclose(true)}
>
  <div class="picker targets">
    <div class="field">
      <Search size={15} />
      <input
        bind:this={input}
        bind:value={query}
        placeholder={t('figures-targets-placeholder')}
        aria-label={t('figures-targets-search')}
        spellcheck="false"
        autocomplete="off"
        {onkeydown}
        {@attach comesTo(
          () => list,
          () => rows[active],
        )}
      />
    </div>

    <div class="results" bind:this={list} role="listbox" aria-label={t('figures-targets-results')}>
      {#each rows as row, i (keyOf(row))}
        {#if i === 0 || headingOf(rows[i - 1]) !== headingOf(row)}
          <div class="heading">{headingOf(row)}</div>
        {/if}
        {@const shown =
          row.kind === 'figure' && row.file
            ? pictures.of(row.file, row.extension ?? '', true)
            : null}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div
          class="row"
          class:active={i === active}
          role="option"
          tabindex="-1"
          aria-selected={i === active}
          data-index={i}
          data-kind={row.kind}
          onpointerenter={() => (active = i)}
          onclick={() => pick(row)}
        >
          <span class="mark">
            {#if shown?.url}
              <img src={shown.url} alt="" draggable="false" />
            {:else if row.kind === 'figure'}
              <Image size={15} />
            {:else if row.kind === 'table'}
              <Table size={15} />
            {:else if row.kind === 'equation'}
              <Sigma size={15} />
            {:else if row.kind === 'count'}
              <Brackets size={15} />
            {:else if row.kind === 'words'}
              <Target size={15} />
            {:else}
              <Heading size={15} />
            {/if}
          </span>
          <span class="called" {@attach (el) => showWords(el, called(row))}></span>
          <span class="words truncate" class:formula={row.kind === 'equation'}>
            {row.words ||
              (row.kind === 'figure'
                ? t('figures-targets-figure-unsaid')
                : row.kind === 'table'
                  ? t('figures-targets-table-unsaid')
                  : '')}
          </span>
        </div>
      {:else}
        <p class="none">
          {#if query.trim()}
            {t('figures-targets-no-match')}
          {:else}
            {t('figures-targets-none')}
          {/if}
        </p>
      {/each}
    </div>

    {#if ways.length > 1}
      <div class="by">
        <Select
          size="sm"
          label={t('figures-points-by')}
          value={chosen}
          options={ways.map(({ by, label, shown }) => ({
            value: by.numbering ?? '',
            label: by.numbering ? `${label}: ${shown.text}` : label,
          }))}
          onchange={(id) => (byNumbering = id)}
          onkeydown={(event) => event.key === 'Enter' && onkeydown(event)}
          data-by-numbering
        />
      </div>
    {:else}
      <label class="by">
        <input
          type="checkbox"
          bind:this={box}
          bind:checked={() => byPage || pageAlone, (ticked) => (byPage = ticked)}
          disabled={pageAlone}
          {onkeydown}
          data-by-page
        />
        {t('figures-targets-by-page')}
      </label>
    {/if}

    <div class="actions">
      <span class="keys"><kbd>↑</kbd><kbd>↓</kbd> <kbd>{keyLabel('Enter')}</kbd></span>
    </div>
  </div>
</Popover>

<style>
  .picker {
    display: flex;
    flex-direction: column;
    max-height: min(440px, calc(100vh - 40px));
  }
  .field {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 0 14px;
    height: 44px;
    flex: none;
    border-bottom: 1px solid var(--line);
    color: var(--ink-3);
  }
  .field input {
    flex: 1;
    min-width: 0;
    border: none;
    background: transparent;
    outline: none;
    font-size: var(--text-lg);
    color: var(--ink);
  }
  .field input::placeholder {
    color: var(--ink-4);
  }
  .results {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 4px;
  }
  .heading {
    padding: 8px 10px 4px;
    font-size: var(--text-xs);
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--ink-3);
  }
  .row {
    display: flex;
    align-items: center;
    gap: 9px;
    min-height: 34px;
    padding: 4px 10px;
    border-radius: var(--radius-s);
    cursor: pointer;
  }
  .row.active {
    background: var(--accent-soft);
  }
  .mark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 34px;
    height: 26px;
    color: var(--ink-3);
  }
  .mark img {
    max-width: 34px;
    max-height: 26px;
    border-radius: 3px;
    object-fit: contain;
  }
  .called {
    flex: none;
    min-width: 2.2em;
    font-weight: 550;
    font-variant-numeric: lining-nums;
  }
  .words {
    flex: 1;
    min-width: 0;
    font-family: var(--font-text);
    color: var(--ink-2);
  }
  .words.formula {
    font-family: var(--font-mono);
    font-size: var(--text-sm);
  }
  .none {
    padding: 18px 12px;
    color: var(--ink-3);
    text-align: center;
  }
  .by {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: none;
    padding: 7px 14px;
    border-top: 1px solid var(--line);
    font-size: var(--text-sm);
    cursor: pointer;
  }
  .by :global(.field) {
    flex: 1;
  }
  .actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    padding: 7px 12px;
    flex: none;
    border-top: 1px solid var(--line);
    background: var(--paper);
  }
  .keys {
    display: inline-flex;
    gap: 3px;
    opacity: 0.8;
  }
</style>
