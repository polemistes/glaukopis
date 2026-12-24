<script lang="ts">
  /** A part of the writer's own, made from *Set as*: what it is called. */
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import TextField from '$lib/ui/TextField.svelte';
  import type { Project } from './model/project.svelte';
  import { makeOwnPart } from './own-part.svelte';

  interface Props {
    project: Project;
    /** The elements that are set as it. */
    ids: string[];
    /** The document whose part it is to be. */
    at: string;
    onclose: () => void;
  }

  let { project, ids, at, onclose }: Props = $props();

  let called = $state('');
  let field = $state<HTMLInputElement>();

  $effect(() => {
    field?.focus();
  });

  function keep() {
    if (!called.trim()) return;
    makeOwnPart(project, ids, called, at);
    onclose();
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault();
      keep();
    }
  }
</script>

<Dialog open title={t('project-set-as-own-title')} width={380} {onclose}>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div {onkeydown} data-own-part>
    <TextField
      bind:value={called}
      bind:el={field}
      label={t('project-set-as-own-called')}
      placeholder={t('project-set-as-own-placeholder')}
      autocomplete="off"
    />
  </div>

  {#snippet footer()}
    <Button variant="ghost" onclick={onclose}>{t('common-cancel')}</Button>
    <Button variant="primary" disabled={!called.trim()} onclick={keep}>
      {t('project-set-as-own-create')}
    </Button>
  {/snippet}
</Dialog>
