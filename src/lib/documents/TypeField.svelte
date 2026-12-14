<script lang="ts">
  /**
   * The type that a document made of a file is to have: the usual one until
   * another is chosen. What each type brings is told in Document properties,
   * where it can be chosen again.
   */
  import { documents } from '$lib/document/documents.svelte';
  import { t } from '$lib/i18n';
  import Select from '$lib/ui/Select.svelte';
  import { typesOffered } from './type';

  let { value = $bindable(), disabled = false }: { value: string; disabled?: boolean } = $props();

  $effect(() => {
    void documents.load();
  });
</script>

<!-- A document is made without it where the types could not be read. -->
{#if documents.templates.length}
  <div data-type>
    <Select bind:value label={t('documents-type')} options={typesOffered()} {disabled} />
  </div>
{/if}
