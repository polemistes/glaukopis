<!--
  Asks for the name of a type of the writer's own, as other names are asked
  for: when one is renamed (a document is saved as one by `OwnTypeSaving.svelte`). What the
  name is for is done by the caller, which says where it cannot be.
-->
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
    ondone: (name: string) => Promise<string | null>;
    onclose: () => void;
  }

  let { title, action, name = '', ondone, onclose }: Props = $props();

  // The name it begins with, and from then on the writer's.
  // svelte-ignore state_referenced_locally
  let value = $state(name);
  let error = $state<string | null>(null);
  let busy = $state(false);

  async function done() {
    if (busy || !value.trim()) return;
    busy = true;
    try {
      error = await ondone(value);
      if (error === null) onclose();
    } finally {
      busy = false;
    }
  }
</script>

<Dialog open {title} width={440} {onclose}>
  <form
    data-type-naming
    onsubmit={(e) => {
      e.preventDefault();
      void done();
    }}
  >
    <TextField
      bind:value
      label={t('template-own-name')}
      size="lg"
      {error}
      data-autofocus
      oninput={() => (error = null)}
    />
  </form>
  {#snippet footer()}
    <Button variant="ghost" onclick={onclose}>{t('common-cancel')}</Button>
    <Button variant="primary" disabled={busy || !value.trim()} onclick={() => void done()}>
      {action}
    </Button>
  {/snippet}
</Dialog>
