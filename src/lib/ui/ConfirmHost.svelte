<script lang="ts">
  import { t } from '$lib/i18n';
  import Button from './Button.svelte';
  import Dialog from './Dialog.svelte';
  import { confirmations } from './confirm.svelte';

  const q = $derived(confirmations.current);
  let confirmButton = $state<HTMLButtonElement>();

  $effect(() => {
    if (q && confirmButton) confirmButton.focus();
  });
</script>

{#if q}
  <Dialog
    open
    title={q.title}
    width={440}
    onclose={() => confirmations.answer('cancel')}
    written={false}
  >
    {#if q.message}<p class="message selectable">{q.message}</p>{/if}
    {#if q.more}<q.more.of {...q.more.props} />{/if}
    {#if q.tick}
      <label class="tick">
        <input type="checkbox" bind:checked={confirmations.ticked} />
        <span>{q.tick}</span>
      </label>
    {/if}
    {#snippet footer()}
      <!-- Answers that are longer than the window is wide take another line. -->
      <div class="answers">
        {#if q.cancel !== ''}
          <Button variant="ghost" onclick={() => confirmations.answer('cancel')}
            >{q.cancel ?? t('common-cancel')}</Button
          >
        {/if}
        {#if q.alternative}
          <Button onclick={() => confirmations.answer('alternative')}>{q.alternative}</Button>
        {/if}
        <Button
          bind:el={confirmButton}
          variant={q.danger ? 'danger' : 'primary'}
          onclick={() => confirmations.answer('confirm')}>{q.confirm ?? t('ui-ok')}</Button
        >
      </div>
    {/snippet}
  </Dialog>
{/if}

<style>
  .answers {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--space-2);
  }
  .tick {
    display: flex;
    align-items: baseline;
    gap: 8px;
    font-size: var(--text-sm);
    color: var(--ink-2);
    cursor: pointer;
  }
  .tick input {
    accent-color: var(--accent);
    margin: 0;
  }
  .message {
    color: var(--ink-2);
    line-height: 1.55;
    white-space: pre-line;
  }
</style>
