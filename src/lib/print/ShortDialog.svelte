<!--
  Asked before a document is printed through the system's dialog, where
  boxes of its pages do not show all that is in them: each said, leading to
  its box, which closes the dialog and prints nothing; or printed all the
  same.
-->
<script lang="ts">
  import type { Found } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import { showPagePart } from '$lib/pages/going.svelte';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import ShortBoxes from './ShortBoxes.svelte';
  import { shortUi } from './short.svelte';

  const asked = $derived(shortUi.asked);
  let printButton = $state<HTMLButtonElement>();

  $effect(() => {
    if (asked && printButton) printButton.focus();
  });

  /** Shows a box on its page in the pages of the side, and prints nothing. */
  function goTo(side: string, found: Found) {
    shortUi.answer(false);
    showPagePart(side, found);
  }
</script>

{#if asked}
  <Dialog open title={t('export-short-title')} width={480} onclose={() => shortUi.answer(false)}>
    <div data-short-asked>
      <ShortBoxes
        project={asked.project}
        pages={asked.pages}
        called={asked.called}
        short={asked.short}
        ongo={asked.side ? (found) => goTo(asked.side!, found) : undefined}
      />
    </div>
    {#snippet footer()}
      <Button variant="ghost" onclick={() => shortUi.answer(false)}>{t('common-cancel')}</Button>
      <Button bind:el={printButton} variant="primary" onclick={() => shortUi.answer(true)}>
        {t('export-short-print')}
      </Button>
    {/snippet}
  </Dialog>
{/if}
