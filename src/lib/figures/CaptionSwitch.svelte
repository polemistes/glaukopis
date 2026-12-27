<script lang="ts">
  /**
   * The switch in the panel of an image or a table that gives it a caption, and takes it away; and, where it
   * has one, what a list of figures or of tables is to have for it instead of what it says.
   */
  import { t } from '$lib/i18n';

  interface Props {
    on: boolean;
    /** What a list has for the caption, where that is said. */
    short: string;
    onchange: (on: boolean) => void;
    onshort: (words: string) => void;
  }

  let { on, short, onchange, onshort }: Props = $props();

  let written = $derived(short);
  /** What was said last, here or before the panel was opened. */
  let said = $derived(short);
  function say() {
    if (written.trim() === said) return;
    said = written.trim();
    onshort(said);
  }
  const uid = $props.id();
</script>

<label class="row">
  <span>{t('figures-caption')}</span>
  <input
    type="checkbox"
    data-caption-switch
    checked={on}
    onchange={(event) => onchange(event.currentTarget.checked)}
  />
</label>
{#if on}
  <div class="row short">
    <label for="{uid}-short">{t('figures-short-caption')}</label>
    <!-- What closes the panel takes the field with it: what was written is said first. -->
    <input
      id="{uid}-short"
      type="text"
      data-short-caption
      bind:value={written}
      onblur={say}
      onkeydown={(event) => ['Enter', 'Escape'].includes(event.key) && say()}
    />
  </div>
{/if}

<style>
  .row {
    display: grid;
    grid-template-columns: 56px minmax(0, 1fr);
    align-items: center;
    gap: 8px;
    min-height: 28px;
    margin-top: 6px;
  }
  label.row {
    cursor: pointer;
  }
  .row.short {
    grid-template-columns: auto minmax(0, 1fr);
  }
  .row > span,
  .short > label {
    color: var(--ink-3);
  }
  input {
    accent-color: var(--accent);
  }
  input[type='checkbox'] {
    justify-self: start;
  }
  input[type='text'] {
    width: 100%;
    min-width: 0;
    height: 28px;
    padding: 0 8px;
    border: 1px solid var(--line);
    border-radius: var(--radius-s);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
  }
  input[type='text']:focus {
    outline: none;
    border-color: var(--accent);
    box-shadow: 0 0 0 2px var(--accent-soft);
  }
</style>
