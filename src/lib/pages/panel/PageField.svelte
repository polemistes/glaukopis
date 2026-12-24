<script lang="ts">
  /**
   * *Page*, of a box that one page alone has and of a page itself: it follows the text, and so comes to
   * the page that this comes to, or is always this page. What it cannot be now is grey.
   */
  import { t } from '$lib/i18n';
  import Select from '$lib/ui/Select.svelte';
  import Field from './Field.svelte';

  interface Props {
    /** It follows the text; else it is always this page. */
    follows: boolean;
    /** It can be the other. */
    can: boolean;
    onchoose: (follows: boolean) => void;
  }

  let { follows, can, onchoose }: Props = $props();

  const stands = [
    { value: 'text' as const, label: t('pages-page-follows') },
    { value: 'page' as const, label: t('pages-page-stays') },
  ];
</script>

<div data-page-follows>
  <Field name={t('pages-page-is')}>
    <Select
      ariaLabel={t('pages-page-is')}
      size="sm"
      value={follows ? 'text' : 'page'}
      options={stands}
      disabled={!can}
      onchange={(value) => onchoose(value === 'text')}
    />
  </Field>
</div>
