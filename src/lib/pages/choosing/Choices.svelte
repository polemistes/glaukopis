<script lang="ts">
  /**
   * *Choices* in the panel beside the pages, of what is typeset: a row for each choice, with the option that
   * the document has; none, where something of that was changed since. The pencil at a choice opens it, to be
   * called something else, to have more options, and to have one changed: that of an option begins to change
   * it (`changing.svelte.ts`).
   */
  import Pencil from '@lucide/svelte/icons/pencil';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import { choiceName, optionName } from '$lib/document/choices';
  import { t } from '$lib/i18n';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Select from '$lib/ui/Select.svelte';
  import Add from '../fields/Add.svelte';
  import Written from '../fields/Written.svelte';
  import Field from '../panel/Field.svelte';
  import type { Changing } from './changing.svelte';

  interface Props {
    changing: Changing;
  }

  let { changing }: Props = $props();

  function open(id: string) {
    if (!changing.opened.delete(id)) changing.opened.add(id);
  }
</script>

{#each changing.all as choice (choice.id)}
  {@const name = choiceName(choice)}
  {@const now = changing.optionOf(choice)}
  {@const isOpen = changing.opened.has(choice.id)}
  <div data-choice-of={choice.id}>
    <Field {name}>
      <Select
        ariaLabel={name}
        size="sm"
        value={now?.id ?? ''}
        options={[
          ...(now ? [] : [{ value: '', label: '' }]),
          ...choice.options.map((one) => ({ value: one.id, label: optionName(choice, one) })),
        ]}
        onchange={(option) => option && changing.choose(choice.id, option)}
      />
      <IconButton
        label={t('choice-edit', { name })}
        size="sm"
        active={isOpen}
        aria-expanded={isOpen}
        data-choice-open
        onclick={() => open(choice.id)}><Pencil size={13} /></IconButton
      >
    </Field>
    {#if isOpen}
      <div class="open">
        <Field name={t('choice-name')} under>
          <Written
            label={t('choice-name')}
            told={name}
            align="start"
            wide
            onsay={(written) => changing.call(choice.id, written)}
          />
        </Field>
        {#each choice.options as option, i (option.id)}
          {@const called = optionName(choice, option)}
          <div data-option={option.id}>
            <Field name={t('choice-option-unnamed', { number: i + 1 })} under>
              <Written
                label={t('choice-option-unnamed', { number: i + 1 })}
                told={called}
                align="start"
                wide
                onsay={(written) => changing.callOption(choice.id, option.id, written)}
              />
              <IconButton
                label={t('choice-edit', { name: called })}
                size="sm"
                active={changing.now?.option.id === option.id}
                data-option-change
                onclick={() => changing.begin(choice.id, option.id)}
                ><Pencil size={13} /></IconButton
              >
              <IconButton
                label={t('choice-remove', { name: called })}
                size="sm"
                disabled={choice.options.length < 2}
                data-option-remove
                onclick={() => changing.removeOption(choice.id, option.id)}
                ><Trash2 size={13} /></IconButton
              >
            </Field>
          </div>
        {/each}
        <div class="more">
          <Add label={t('choice-option-new')} onclick={() => changing.makeOption(choice.id)} />
          <button type="button" data-choice-remove onclick={() => changing.remove(choice.id)}
            ><Trash2 size={13} aria-hidden="true" />{t('choice-delete')}</button
          >
        </div>
      </div>
    {/if}
  </div>
{/each}
<Add label={t('choice-new')} onclick={() => changing.make()} />

<style>
  .open {
    margin: 0 0 8px 14px;
  }
  .more {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .more button {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 0;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: inherit;
    cursor: pointer;
  }
  .more button:hover {
    color: var(--danger);
  }
</style>
