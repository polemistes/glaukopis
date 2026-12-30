<script lang="ts">
  /**
   * What could not be converted of what earlier versions wrote, by name,
   * after the rest was: with the choice of trying it again or going on. For
   * the documents (`home/ShapingFirst.svelte`) and for Snippets
   * (`ConvertingFirst.svelte`). Closed by its two buttons only.
   */
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';

  interface Props {
    title: string;
    message: string;
    names: string[];
    answer: (again: boolean) => void;
  }
  let { title, message, names, answer }: Props = $props();
</script>

<Dialog open {title} width={460} dismissable={false} movable={false} onclose={() => {}}>
  <p>{message}</p>
  <ul data-not-converted>
    {#each names as name, i (i)}
      <li>{name}</li>
    {/each}
  </ul>
  {#snippet footer()}
    <Button variant="ghost" data-not-converted-again onclick={() => answer(true)}
      >{t('common-try-again')}</Button
    >
    <Button variant="primary" data-not-converted-go-on onclick={() => answer(false)}
      >{t('project-shaping-go-on')}</Button
    >
  {/snippet}
</Dialog>

<style>
  p {
    margin: 0;
    color: var(--ink-2);
    line-height: 1.55;
  }
  ul {
    max-height: 240px;
    margin: 10px 0 0;
    padding: 0 0 0 18px;
    overflow-y: auto;
    line-height: 1.55;
  }
  li {
    overflow-wrap: anywhere;
  }
</style>
