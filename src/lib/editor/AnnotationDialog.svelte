<script lang="ts">
  /** Annotation: the words beside one line, in the margin across from the numbers. */
  import { untrack } from 'svelte';
  import type { Side } from '$lib/api/text';
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import TextField from '$lib/ui/TextField.svelte';
  import type { AnnotationAsked } from './annotations';

  interface Props {
    asked: AnnotationAsked;
    /** The margin that it stands in. */
    side: Side;
    onclose: () => void;
    onset: (words: string) => void;
  }

  let { asked, side, onclose, onset }: Props = $props();

  let words = $state(untrack(() => asked.said));

  function keep() {
    onset(words);
    onclose();
  }
</script>

<Dialog open title={t('editor-annotation')} width={420} {onclose}>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="form" onkeydown={(e) => e.key === 'Enter' && (e.preventDefault(), keep())}>
    {#if asked.words.trim()}<p class="words">{asked.words}</p>{/if}
    <TextField
      bind:value={words}
      label={t(side === 'left' ? 'editor-annotation-left' : 'editor-annotation-right')}
      data-annotation
    />
  </div>
  {#snippet footer()}
    <Button variant="ghost" onclick={onclose}>{t('common-cancel')}</Button>
    <Button variant="primary" onclick={keep}>{t('common-apply')}</Button>
  {/snippet}
</Dialog>

<style>
  .form {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .words {
    margin: 0;
    font-family: var(--font-text);
    font-size: var(--text-lg);
    font-style: italic;
    color: var(--ink-3);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
