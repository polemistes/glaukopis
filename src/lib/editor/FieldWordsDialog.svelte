<script lang="ts">
  /** The words that go with a field, before it and after it, which are printed only where it says something. */
  import { untrack } from 'svelte';
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import TextField from '$lib/ui/TextField.svelte';
  import type { FieldWordsRequest } from './base/ui.svelte';

  interface Props {
    request: FieldWordsRequest;
    onclose: (cancelled: boolean) => void;
  }

  let { request, onclose }: Props = $props();

  let before = $state(untrack(() => request.before));
  let after = $state(untrack(() => request.after));

  function keep() {
    // The spaces at their ends are of them: a comma has one after it.
    request.onset({ before, after });
    onclose(false);
  }
</script>

<Dialog
  open
  title={t('figures-field-words-of', { field: request.name })}
  width={360}
  onclose={() => onclose(true)}
>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="form"
    data-field-words
    onkeydown={(e) => e.key === 'Enter' && !e.isComposing && (e.preventDefault(), keep())}
  >
    <TextField bind:value={before} label={t('figures-field-before')} />
    <TextField bind:value={after} label={t('figures-field-after')} />
  </div>
  {#snippet footer()}
    <Button variant="ghost" onclick={() => onclose(true)}>{t('common-cancel')}</Button>
    <Button variant="primary" onclick={keep}>{t('common-apply')}</Button>
  {/snippet}
</Dialog>

<style>
  .form {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
</style>
