<script lang="ts">
  /** A sign before something, or how it is numbered, by an example: one that is offered, or any that is written (`signs.ts`). */
  import { t } from '$lib/i18n';
  import Opened from '$lib/ui/Opened.svelte';
  import { signSaid, signsOffered, signTold, type Words } from './signs';
  import Written from './Written.svelte';

  interface Props {
    label: string;
    /** `•`, `a)`, `@chapter I`; empty for none. */
    value: string;
    onchange: (value: string) => void;
    /** What the names after `@` come to in the document, each offered before a number too. */
    words?: Words;
    /** What is offered, where that is other than the usual signs and numbers. */
    offered?: readonly string[];
    /** The word for no sign. Where it is given, there can be none. */
    none?: string;
    /** The spaces at its ends are of it. */
    exact?: boolean;
  }

  let { label, value, onchange, words = {}, offered, none, exact = false }: Props = $props();

  let now = $derived(value);
  let open = $state(false);

  const signs = $derived(offered ?? signsOffered(words));

  function say(next: string) {
    if (next === now) return;
    now = next;
    onchange(next);
  }
  function choose(next: string) {
    open = false;
    say(next);
  }
  function onsay(written: string): boolean {
    const said = signSaid(written, now, words, exact);
    if (!said && none === undefined) return false;
    say(said);
    return true;
  }
</script>

{#snippet face()}<span class="sign">{signTold(now, words) || (none ?? '–')}</span>{/snippet}

<Opened {label} {face} width={252} bind:open>
  <div class="signs">
    <div class="offered">
      {#if none !== undefined}
        <button type="button" aria-pressed={!now} data-sign="" onclick={() => choose('')}>
          {none}
        </button>
      {/if}
      {#each signs as sign (sign)}
        <button
          type="button"
          aria-pressed={now === sign}
          data-sign={sign}
          onclick={() => choose(sign)}>{signTold(sign, words)}</button
        >
      {/each}
    </div>
    <div class="row">
      <span>{t('dials-sign-own')}</span>
      <Written
        label={t('dials-sign-own')}
        told={signTold(now, words)}
        align="start"
        wide
        {exact}
        {onsay}
      />
    </div>
  </div>
</Opened>

<style>
  .sign {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: pre;
  }
  .signs {
    padding: 8px;
    font-size: var(--text-sm);
  }
  .offered {
    display: flex;
    flex-wrap: wrap;
    gap: 3px;
  }
  button {
    min-width: 32px;
    height: 28px;
    padding: 0 8px;
    border: none;
    border-radius: var(--radius-s);
    background: var(--paper-sunken);
    color: var(--ink);
    font: inherit;
    font-size: var(--text-md);
    cursor: pointer;
  }
  @media (hover: hover) {
    button:hover {
      background: var(--paper-hover);
    }
  }
  button[aria-pressed='true'] {
    background: var(--accent-soft);
    color: var(--accent-strong);
  }
  button:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -1px;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid var(--line);
  }
  .row > span {
    flex: none;
    color: var(--ink-2);
  }
</style>
