<script lang="ts">
  /**
   * The style that the text in a box is of: as in the document, one of the
   * styles that the document has for paragraphs, or a new one, which is made
   * in the design of the document as the text is, by the name that is written,
   * and chosen, in the panel of a box.
   */
  import Check from '@lucide/svelte/icons/check';
  import Plus from '@lucide/svelte/icons/plus';
  import { tick } from 'svelte';
  import { t } from '$lib/i18n';
  import type { Project } from '$lib/project/model/project.svelte';
  import Opened from '$lib/ui/Opened.svelte';
  import { toldAgain } from '../fields/again';
  import { styleName, textStylesOf } from './contained';

  interface Props {
    label: string;
    /** The name of the style; nothing where the text is as in the document. */
    value: string | null;
    project: Project;
    /** The element whose document it is. */
    at: string;
    /** What the button says where nothing is chosen. */
    none?: string;
    /** It is not the same of all that it is of: nothing is told. */
    mixed?: boolean;
    onchange: (name: string | null) => void;
    /** A new style, by the name that was written. */
    onnew: (written: string) => void;
  }

  let { label, value, project, at, none, mixed = false, onchange, onnew }: Props = $props();

  let open = $state(false);
  let naming = $state(false);
  let written = $state('');
  let field = $state<HTMLInputElement>();

  const styles = $derived(open ? textStylesOf(project, at, value) : []);
  const told = $derived(value ? styleName(project, at, value) : null);

  $effect(() => {
    if (!open) naming = false;
  });

  const again = toldAgain();
  function choose(name: string | null) {
    open = false;
    if (name !== value || again()) onchange(name);
  }

  async function name() {
    written = '';
    naming = true;
    await tick();
    field?.focus();
  }

  function make() {
    const name = written.trim();
    if (!name) return;
    open = false;
    onnew(name);
  }
</script>

{#snippet face()}
  {#if told}
    <span class="told" data-text-style={value}>{told}</span>
  {:else}
    <span class="told quiet" data-text-style=""
      >{mixed ? '' : (none ?? t('adjust-text-style-as-document'))}</span
    >
  {/if}
{/snippet}

<Opened {label} {face} width={240} bind:open>
  <div class="list" role="listbox" aria-label={label}>
    <div class="head">{label}</div>
    <button
      type="button"
      class="row"
      class:now={!value && !mixed}
      role="option"
      aria-selected={!value && !mixed}
      data-style-choice=""
      onclick={() => choose(null)}
    >
      <span class="what">{t('adjust-text-style-as-document')}</span>
      {#if !value && !mixed}<Check size={14} aria-hidden="true" />{/if}
    </button>
    {#each styles as style, i (style.name)}
      {#if style.ofType && !styles[i - 1]?.ofType}
        <div class="head" data-styles-of-type>{t('pages-style-of-type')}</div>
      {/if}
      <button
        type="button"
        class="row"
        class:now={style.name === value}
        role="option"
        aria-selected={style.name === value}
        data-style-choice={style.name}
        onclick={() => choose(style.name)}
      >
        <span class="what">{style.label}</span>
        {#if style.name === value}<Check size={14} aria-hidden="true" />{/if}
      </button>
    {/each}
    <div class="rule" role="separator"></div>
    {#if naming}
      <form
        class="naming"
        onsubmit={(event) => {
          event.preventDefault();
          make();
        }}
      >
        <input
          type="text"
          data-style-new-name
          bind:this={field}
          aria-label={t('pages-style-new-name')}
          placeholder={t('pages-style-new-name')}
          bind:value={written}
          onkeydown={(event) => {
            if (event.key !== 'Escape') event.stopPropagation();
          }}
        />
      </form>
    {:else}
      <button type="button" class="row" data-style-new onclick={name}>
        <Plus size={14} aria-hidden="true" />
        <span class="what">{t('pages-style-new')}</span>
      </button>
    {/if}
  </div>
</Opened>

<style>
  .told {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .quiet {
    color: var(--ink-3);
  }
  .list {
    display: flex;
    flex-direction: column;
    max-height: min(60vh, 480px);
    overflow-y: auto;
    padding: 4px 0;
  }
  .head {
    padding: 6px 12px 4px;
    color: var(--ink-3);
    font-size: var(--text-xs);
    font-weight: 600;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 30px;
    margin: 0 4px;
    padding: 0 8px;
    border: none;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .row:hover,
  .row:focus-visible {
    background: var(--paper-hover);
    outline: none;
  }
  .row.now {
    background: var(--accent-soft);
    color: var(--accent-strong);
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
  .rule {
    height: 1px;
    margin: 4px 12px;
    background: var(--line);
  }
  .naming {
    display: flex;
    margin: 0 4px;
    padding: 2px 4px;
  }
  .naming input {
    flex: 1;
    min-width: 0;
    height: 28px;
    padding: 0 8px;
    border: 1px solid var(--accent);
    border-radius: var(--radius-s);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    outline: none;
  }
</style>
