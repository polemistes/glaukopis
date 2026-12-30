<script lang="ts">
  /**
   * Of a box that is taken, where the text it has runs through several, or its image comes
   * on several pages, which of them it is, *Box 2 of 3*, in the panel beside the pages, with
   * the way to the one before and the one after; and of a text, whether a line is shown from each to the next, on this
   * computer; and *Order*: the boxes are then pressed in the order the text is to run
   * (`all-through.svelte.ts`).
   */
  import ArrowLeft from '@lucide/svelte/icons/arrow-left';
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import ListOrdered from '@lucide/svelte/icons/list-ordered';
  import { t } from '$lib/i18n';
  import { settings } from '$lib/state/settings.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Field from '../panel/Field.svelte';
  import type { BoxesOfText } from './all-boxes';

  interface Props {
    through: BoxesOfText;
  }

  let { through }: Props = $props();
</script>

{#if through.of}
  {@const { number, count } = through.of}
  {@const told = t('pages-box-of', { number, count })}
  <Field name={told}>
    <IconButton
      label={t('pages-box-previous')}
      size="sm"
      disabled={number <= 1}
      data-box-go="previous"
      onclick={() => through.go(-1)}><ArrowLeft size={14} /></IconButton
    >
    <IconButton
      label={t('pages-box-next')}
      size="sm"
      disabled={number >= count}
      data-box-go="next"
      onclick={() => through.go(1)}><ArrowRight size={14} /></IconButton
    >
    {#if !through.ofImage}
      <button
        type="button"
        class="tool"
        aria-label="{told}: {t('pages-order')}"
        data-box-of={number}
        onclick={() => through.order()}
      >
        <ListOrdered size={13} />{t('pages-order')}
      </button>
    {/if}
  </Field>
  {#if !through.ofImage}
    <Field name={t('pages-between')} row="between">
      <input
        type="checkbox"
        aria-label={t('pages-between')}
        checked={settings.value.pagesBetween}
        data-between-boxes
        onchange={(event) => settings.set('pagesBetween', event.currentTarget.checked)}
      />
    </Field>
  {/if}
{/if}

<style>
  .tool {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 26px;
    padding: 0 8px;
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    color: var(--ink-2);
    font: inherit;
    white-space: nowrap;
    cursor: pointer;
  }
  .tool:hover {
    border-color: var(--line-strong);
    color: var(--ink);
  }
</style>
