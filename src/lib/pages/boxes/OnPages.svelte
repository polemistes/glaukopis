<script lang="ts">
  /**
   * On which of its pages a box is that is taken, in the panel beside the pages: of one that a design has,
   * whether it begins on this page, and whether this is the last that has it (`on-pages.ts`); and of one
   * that this page alone has, whether it follows the text or is always here (`following.ts`).
   */
  import { t } from '$lib/i18n';
  import type { Adjusting } from '../adjusting.svelte';
  import Field from '../panel/Field.svelte';
  import PageField from '../panel/PageField.svelte';
  import { beginHere, besidesOf, endHere } from './on-pages';

  interface Props {
    adjusting: Adjusting;
    /** Gives the pages the keys, when something has been chosen. */
    onkeys: () => void;
  }

  let { adjusting, onkeys }: Props = $props();

  const now = $derived(adjusting.now);
  const on = $derived(now?.on);
  const follows = $derived(adjusting.follows);

  function begin(is: boolean) {
    const [map, box] = [now?.map, now?.there?.box];
    const { project, at } = adjusting.about;
    if (map && box) adjusting.change(() => beginHere(project, at, map, box, is));
  }
  function end(is: boolean) {
    const [map, box] = [now?.map, now?.there?.box];
    const { project, at, pages } = adjusting.about;
    if (!map || !box) return;
    const besides = besidesOf(adjusting.through?.boxes ?? [], pages, map, box);
    adjusting.change(() => endHere(project, at, map, box, is, besides));
  }
</script>

{#if on}
  <Field name={t('pages-begins-here')} row="begins" off={on.first && !on.begins}>
    <input
      type="checkbox"
      aria-label={t('pages-begins-here')}
      checked={on.begins}
      disabled={on.first && !on.begins}
      data-begins-here
      onchange={(event) => begin(event.currentTarget.checked)}
    />
  </Field>
  <Field name={t('pages-ends-here')} row="ends">
    <input
      type="checkbox"
      aria-label={t('pages-ends-here')}
      checked={on.ends}
      data-ends-here
      onchange={(event) => end(event.currentTarget.checked)}
    />
  </Field>
{/if}
{#if follows}
  <PageField
    follows={follows.is}
    can={follows.can}
    onchoose={(text) => {
      void adjusting.follow(text);
      onkeys();
    }}
  />
{/if}
