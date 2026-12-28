<!-- The settings of a numbering, over what is shown. Each change holds at once, and is a step of undo of its own. -->
<script lang="ts">
  import { typesetAt } from '$lib/document/documents.svelte';
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import type { NumberingAsked } from './asking.svelte';
  import { belongsOf, changeReached, reachingAt, step } from './changing';
  import { nameOf } from './names';
  import NumberingSettings from './NumberingSettings.svelte';
  import { asInType, isOtherwise } from './of-type';

  interface Props extends NumberingAsked {
    onclose: () => void;
  }

  let { project, at, element, id, onclose }: Props = $props();

  const reached = $derived(reachingAt(project, at, element).find((one) => one.of.id === id));
  /** Those that it can lean on: what reaches all that it does. */
  const reaching = $derived(
    reachingAt(project, at, reached?.at ?? typesetAt(project, at)).map(({ of }) => of),
  );
  // It is gone: taken away here, or by an undo.
  $effect(() => {
    if (!reached) onclose();
  });

  function remove() {
    const owner = reached?.at;
    if (owner) step(project, () => project.removeNumbering(owner, id));
  }
</script>

{#if reached}
  <Dialog
    open
    title={t('numberings-title')}
    subtitle={nameOf(reached.of)}
    width={540}
    written={false}
    {onclose}
  >
    <NumberingSettings
      {project}
      {at}
      of={reached.of}
      {reaching}
      belongs={belongsOf(project, element, reached)}
      change={(change) => changeReached(project, at, reached, change)}
    />
    {#snippet footer()}
      {#if reached.at}
        <Button variant="ghost" data-numbering-remove onclick={remove}>{t('common-remove')}</Button>
      {:else if isOtherwise(project, at, id)}
        <Button
          variant="ghost"
          data-numbering-as-type
          onclick={() => step(project, () => asInType(project, at, id))}
          >{t('numberings-as-type')}</Button
        >
      {/if}
      <Button variant="primary" onclick={onclose}>{t('common-done')}</Button>
    {/snippet}
  </Dialog>
{/if}
