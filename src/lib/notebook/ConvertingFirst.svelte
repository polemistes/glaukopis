<script lang="ts">
  /**
   * What the first window shows of Snippets converted into the Inbox before
   * it shows anything else (`converting.ts`), as it shows the documents of an
   * earlier version (`home/ShapingFirst.svelte`): that Snippets is read,
   * where that takes a while; that the writer's other computers are waited
   * for, with the choice of going on without them; how many things there
   * are and what is not kept of them, with the choice of converting or
   * leaving the program; the converting as it goes; and which could not be
   * converted. The question is closed by its two buttons only.
   */
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import type { ConvertingNow } from './converting';
  import NotConverted from './NotConverted.svelte';

  let { now }: { now: ConvertingNow } = $props();
</script>

<div class="first" data-converting={now.kind}>
  {#if now.kind === 'asking'}
    <Dialog
      open
      title={t('notebook-converting-title')}
      width={480}
      dismissable={false}
      movable={false}
      onclose={() => {}}
    >
      <p class="message">{t('notebook-converting-message', { count: now.count })}</p>
      <p class="message">{t('notebook-converting-not-kept')}</p>
      {#snippet footer()}
        <Button variant="ghost" data-converting-quit onclick={() => now.answer(false)}
          >{t('project-shaping-quit')}</Button
        >
        <Button variant="primary" data-converting-convert onclick={() => now.answer(true)}
          >{t('project-shaping-convert')}</Button
        >
      {/snippet}
    </Dialog>
  {:else if now.kind === 'failed'}
    <NotConverted
      title={t('notebook-converting-failed-title', { count: now.names.length })}
      message={t('notebook-converting-failed-message')}
      names={now.names}
      answer={now.answer}
    />
  {:else}
    <div class="going" role="status">
      <p>
        <Spinner size={14} />
        {now.kind === 'looking'
          ? t('notebook-converting-looking')
          : now.kind === 'waiting'
            ? t('notebook-converting-waiting')
            : t('notebook-converting-going', { done: now.done, count: now.count })}
      </p>
      {#if now.kind === 'waiting'}
        <Button variant="ghost" data-converting-go-on onclick={() => now.goOn()}
          >{t('notebook-converting-go-on')}</Button
        >
      {/if}
    </div>
  {/if}
</div>

<style>
  .first {
    display: flex;
    height: 100%;
    align-items: center;
    justify-content: center;
    background: var(--paper);
  }
  .message {
    margin: 0;
    color: var(--ink-2);
    line-height: 1.55;
  }
  .message + .message {
    margin-top: 10px;
  }
  .going {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    color: var(--ink-3);
    font-size: var(--text-md);
    font-variant-numeric: tabular-nums;
  }
  .going p {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
  }
</style>
