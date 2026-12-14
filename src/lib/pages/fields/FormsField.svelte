<script lang="ts">
  /** The other forms that a font has of its letters, each turned on and off by itself. */
  import { untrack } from 'svelte';
  import { filesOf, type Carried } from '$lib/editor/fonts.svelte';
  import { t } from '$lib/i18n';
  import { fontHas } from './font-has.svelte';
  import { formsOf, formTold } from './forms';

  interface Props {
    label: string;
    /** Those that are on, each by its four letters. */
    value: readonly string[];
    onchange: (value: string[]) => void;
    /** The family of the letters, which is asked for what it has. */
    family: string;
    /** The files of fonts that the document carries. */
    carried?: readonly Carried[];
  }

  let { label, value, onchange, family, carried = [] }: Props = $props();

  let now = $derived(value);
  $effect(() => {
    const [of, files] = [family, filesOf(family, carried)];
    untrack(() => fontHas.ask(of, files));
  });
  const has = $derived(fontHas.of(family));
  const forms = $derived(formsOf(has?.features ?? [], now));

  function turn(form: string, on: boolean) {
    now = on ? [...now, form] : now.filter((of) => of !== form);
    onchange([...now]);
  }
</script>

<div class="forms" role="group" aria-label={label}>
  {#each forms as form (form)}
    <label>
      <span>{formTold(form, has?.names ?? {})}</span>
      <input
        type="checkbox"
        checked={now.includes(form)}
        data-form={form}
        onchange={(event) => turn(form, event.currentTarget.checked)}
      />
    </label>
  {/each}
  {#if has === null}
    <p>{t('dials-font-gone')}</p>
  {:else if has && !forms.length}
    <p>{t('dials-forms-none')}</p>
  {/if}
</div>

<style>
  label {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 30px;
    border-bottom: 1px solid var(--line);
    cursor: pointer;
  }
  label:last-child {
    border-bottom: none;
  }
  span {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  input {
    flex: none;
    width: 16px;
    height: 16px;
    margin: 0 1px 0 0;
    accent-color: var(--accent);
  }
  p {
    margin: 0;
    padding: 4px 0;
    color: var(--ink-3);
  }
</style>
