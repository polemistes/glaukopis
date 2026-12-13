<script lang="ts">
  /**
   * What the document is divided into, from the outermost in. Each is opened to
   * say more of it, and tells what is said while it is closed.
   */
  import ArrowDown from '@lucide/svelte/icons/arrow-down';
  import ArrowUp from '@lucide/svelte/icons/arrow-up';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import X from '@lucide/svelte/icons/x';
  import { tick } from 'svelte';
  import { t } from '$lib/i18n';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openMenu } from '$lib/ui/menu.svelte';
  import Add from './Add.svelte';
  import {
    DIVISION_SAYS,
    divisionRead,
    divisionWritten,
    type Division,
    type DivisionSaid,
    type DivisionSays,
  } from './divisions';
  import Written from './Written.svelte';

  interface Props {
    label: string;
    value: readonly DivisionSaid[];
    onchange: (value: DivisionSaid[]) => void;
    /** The parts that can be added, by their names in the design and what they are called. */
    names: readonly { name: string; label: string }[];
  }

  let { label, value, onchange, names }: Props = $props();

  let now = $derived(value.map(divisionRead));
  /** The one that is open, by its name. */
  let opened = $state<string | null>(null);
  let adding = $state(false);
  let el = $state<HTMLInputElement>();
  let button = $state<HTMLButtonElement>();

  const told = (name: string) => names.find((of) => of.name === name)?.label ?? name;
  const SAYS: Record<DivisionSays, () => string> = {
    said: () => t('dials-division-said'),
    through: () => t('dials-division-through'),
    nameless: () => t('dials-division-nameless'),
  };
  const SHORT: Record<DivisionSays, () => string> = {
    said: () => t('dials-division-said-short'),
    through: () => t('dials-division-through-short'),
    nameless: () => t('dials-division-nameless-short'),
  };
  const left = $derived(names.filter((of) => !now.some((there) => there.name === of.name)));

  function say(next: Division[]) {
    now = next;
    onchange(next.map(divisionWritten));
  }
  function move(i: number, way: -1 | 1) {
    const next = [...now];
    [next[i], next[i + way]] = [next[i + way], next[i]];
    say(next);
  }
  function add(name: string) {
    end();
    say([...now, divisionRead(name)]);
  }
  /** No name is written any more. The keys stay at the list, where they have not gone elsewhere. */
  function end() {
    const here = adding && document.activeElement === el;
    adding = false;
    if (here) void tick().then(() => button?.focus());
  }
  function choose(event: MouseEvent) {
    const own = () => {
      adding = true;
      void tick().then(() => el?.focus());
    };
    if (!left.length) return own();
    openMenu(event.currentTarget as HTMLElement, [
      ...left.map((of) => ({ label: of.label, action: () => add(of.name) })),
      { kind: 'separator' },
      { label: t('dials-name-own'), action: own },
    ]);
  }
  function onsay(written: string): boolean {
    if (!adding) return true;
    const text = written.trim();
    const same = (a: string, b: string) => a.toLocaleLowerCase() === b.toLocaleLowerCase();
    if (!text || now.some((of) => same(of.name, text) || same(told(of.name), text))) return false;
    // One that is written by the name of a part that there is, is that part.
    add(left.find((of) => same(of.label, text))?.name ?? text);
    return true;
  }
</script>

<div class="divisions" role="group" aria-label={label}>
  {#each now as division, i (division.name)}
    {@const name = told(division.name)}
    {@const open = opened === division.name}
    <div class="division" data-division={division.name}>
      <div class="row">
        <button
          type="button"
          class="name"
          aria-expanded={open}
          onclick={() => (opened = open ? null : division.name)}
        >
          <span class="turn" class:open><ChevronRight size={13} aria-hidden="true" /></span>
          <span class="called">{name}</span>
          {#if !open}
            <span class="says">
              {DIVISION_SAYS.filter((of) => division[of])
                .map((of) => SHORT[of]())
                .join(', ')}
            </span>
          {/if}
        </button>
        <IconButton
          label={t('dials-division-out', { name })}
          size="sm"
          disabled={i === 0}
          onclick={() => move(i, -1)}
        >
          <ArrowUp size={14} />
        </IconButton>
        <IconButton
          label={t('dials-division-in', { name })}
          size="sm"
          disabled={i === now.length - 1}
          onclick={() => move(i, 1)}
        >
          <ArrowDown size={14} />
        </IconButton>
        <IconButton
          label={t('dials-remove', { name })}
          size="sm"
          onclick={() => say(now.filter((_, n) => n !== i))}
        >
          <X size={14} />
        </IconButton>
      </div>
      {#if open}
        <div class="more">
          {#each DIVISION_SAYS as of (of)}
            <label>
              <input
                type="checkbox"
                checked={division[of]}
                data-says={of}
                onchange={(event) => {
                  const on = event.currentTarget.checked;
                  say(now.map((there, n) => (n === i ? { ...there, [of]: on } : there)));
                }}
              />
              {SAYS[of]()}
            </label>
          {/each}
        </div>
      {/if}
    </div>
  {/each}
  {#if adding}
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="new"
      onkeydowncapture={(event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        end();
      }}
      onfocusout={end}
    >
      <Written
        bind:el
        label={t('dials-name')}
        told=""
        placeholder={t('dials-name')}
        align="start"
        wide
        {onsay}
      />
    </div>
  {:else}
    <Add bind:el={button} label={t('dials-division-add')} onclick={choose} />
  {/if}
</div>

<style>
  .division {
    border-bottom: 1px solid var(--line);
  }
  .row {
    display: flex;
    align-items: center;
    gap: 2px;
    min-height: 32px;
  }
  .name {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 5px;
    min-width: 0;
    height: 28px;
    margin-left: -4px;
    padding: 0 4px;
    border: none;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  @media (hover: hover) {
    .name:hover {
      background: var(--paper-hover);
    }
  }
  .turn {
    display: inline-flex;
    flex: none;
    color: var(--ink-3);
    transition: transform var(--fast) var(--ease);
  }
  .turn.open {
    transform: rotate(90deg);
  }
  .called {
    flex: none;
    max-width: 60%;
    font-weight: 500;
  }
  .called,
  .says {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .says {
    flex: 1;
    min-width: 0;
    color: var(--ink-3);
    font-size: var(--text-sm);
    text-align: end;
  }
  .more {
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding: 2px 0 9px 19px;
  }
  label {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
  }
  label input {
    flex: none;
    width: 15px;
    height: 15px;
    margin: 0;
    accent-color: var(--accent);
  }
  .new {
    padding: 5px 0;
  }
</style>
