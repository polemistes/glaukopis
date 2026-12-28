<!-- Asks for the name of saved numberings: as they are saved, and when they are called something else. -->
<script lang="ts">
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import TextField from '$lib/ui/TextField.svelte';

  interface Props {
    title: string;
    /** The words of the button that does it. */
    action: string;
    /** The name the field begins with. */
    name?: string;
    /** Does it with the name: what is said where it cannot be, else nothing, and the dialog closes. */
    ondone: (name: string) => Promise<string | null> | string | null;
    onclose: () => void;
  }

  let { title, action, name = '', ondone, onclose }: Props = $props();

  // svelte-ignore state_referenced_locally
  let value = $state(name);
  let error = $state<string | null>(null);

  async function done() {
    if (!value.trim()) return;
    error = await ondone(value);
    if (error === null) onclose();
  }
</script>

<Dialog open {title} width={440} {onclose}>
  <form
    data-numberings-naming
    onsubmit={(event) => {
      event.preventDefault();
      void done();
    }}
  >
    <TextField
      bind:value
      label={t('numberings-name')}
      size="lg"
      {error}
      data-autofocus
      oninput={() => (error = null)}
    />
  </form>
  {#snippet footer()}
    <Button variant="ghost" onclick={onclose}>{t('common-cancel')}</Button>
    <Button variant="primary" disabled={!value.trim()} onclick={() => void done()}>{action}</Button>
  {/snippet}
</Dialog>
