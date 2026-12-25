<script lang="ts">
  /**
   * *Add pages*, in the panel of a box with a text: whether the program adds pages like its own for as long as that has
   * more to come, alone or together with those that face them (`add-pages.ts`). What cannot be chosen is grey.
   */
  import { t } from '$lib/i18n';
  import Select from '$lib/ui/Select.svelte';
  import type { Adjusting } from '../adjusting.svelte';
  import Field from '../panel/Field.svelte';
  import { hasPages } from '../through/text-of';
  import { addsNow, type Adds } from './add-pages';

  interface Props {
    adjusting: Adjusting;
    /** Gives the pages the keys, when something has been chosen. */
    onkeys: () => void;
  }

  let { adjusting, onkeys }: Props = $props();

  const now = $derived(adjusting.now);
  const box = $derived(now?.there?.box);
  const laid = $derived(now?.page?.laid);
  const all = $derived([
    { value: 'not' as const, label: t('pages-add-pages-off') },
    { value: 'one' as const, label: t('pages-add-pages-one') },
    {
      value: 'two' as const,
      label: t('pages-add-pages-two'),
      disabled: !laid?.faces && laid?.repeats !== 'two',
    },
  ]);
</script>

{#if hasPages(box)}
  <div data-add-pages>
    <Field name={t('pages-add-pages')} off={!laid || !!laid.follows}>
      <Select
        ariaLabel={t('pages-add-pages')}
        size="sm"
        value={addsNow(now?.page, box)}
        options={all}
        disabled={!laid || !!laid.follows}
        onchange={(value: Adds) => {
          void adjusting.addPages(value);
          onkeys();
        }}
      />
    </Field>
  </div>
{/if}
