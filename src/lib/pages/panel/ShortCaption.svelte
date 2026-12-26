<script lang="ts">
  /**
   * *Short caption*, of a caption that is taken and of the image or the table that has one: what a list of
   * figures or of tables has for it instead of what it says. It is said in the text, where the caption is.
   */
  import { t } from '$lib/i18n';
  import type { Adjusting } from '../adjusting.svelte';
  import { shortOf } from '../adjusting';
  import Written from '../fields/Written.svelte';
  import Field from './Field.svelte';

  interface Props {
    adjusting: Adjusting;
  }

  let { adjusting }: Props = $props();

  const project = $derived(adjusting.about.project);
  const now = $derived(adjusting.now && shortOf(project, adjusting.now));

  function onsay(words: string): boolean {
    const there = now;
    if (there) adjusting.change(() => project.setShortCaption(there.element, there.steps, words));
    return true;
  }
</script>

{#if now}
  <div data-short-caption>
    <Field name={t('figures-short-caption')}>
      <Written label={t('figures-short-caption')} told={now.short} align="start" {onsay} />
    </Field>
  </div>
{/if}
