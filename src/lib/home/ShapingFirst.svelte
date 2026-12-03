<script lang="ts">
  /**
   * What the first window shows of the projects of an earlier version before
   * it shows anything else (`shaping.ts`): that they are looked through,
   * where that takes a while; how many there are, with the choice of
   * converting them or leaving the program; and the converting as it goes.
   * The question is closed by its two buttons only: Escape and a press
   * beside it leave no program by mistake.
   */
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import type { ShapingNow } from './shaping';

  let { now }: { now: ShapingNow } = $props();
</script>

<div class="first" data-shaping={now.kind}>
  {#if now.kind === 'asking'}
    <Dialog
      open
      title={t('project-shaping-title')}
      width={460}
      dismissable={false}
      movable={false}
      onclose={() => {}}
    >
      <p class="message">{t('project-shaping-message', { count: now.count })}</p>
      {#snippet footer()}
        <Button variant="ghost" data-shaping-quit onclick={() => now.answer(false)}
          >{t('project-shaping-quit')}</Button
        >
        <Button variant="primary" data-shaping-convert onclick={() => now.answer(true)}
          >{t('project-shaping-convert')}</Button
        >
      {/snippet}
    </Dialog>
  {:else}
    <p class="going" role="status">
      <Spinner size={14} />
      {now.kind === 'looking'
        ? t('project-shaping-looking')
        : t('project-shaping-converting', { done: now.done, count: now.count })}
    </p>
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
  .going {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    color: var(--ink-3);
    font-size: var(--text-md);
    font-variant-numeric: tabular-nums;
  }
</style>
