<script lang="ts">
  /**
   * The question of a name on the phone (`naming.svelte.ts`): a field with
   * the name, and the button that gives it. A name that is empty, or the
   * same as before, closes the question with nothing done; one refused is
   * said under the field, which stays.
   */
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import TextField from '$lib/ui/TextField.svelte';
  import { describeError } from '$lib/ui/toast.svelte';
  import { naming } from './naming.svelte';

  const q = $derived(naming.current);
  let value = $state('');
  let error = $state<string | null>(null);
  let giving = $state(false);
  let field = $state<HTMLInputElement>();

  $effect.pre(() => {
    // A new question begins with its own name, and nothing wrong.
    value = q?.value ?? '';
    error = null;
  });

  $effect(() => {
    if (q && field) {
      field.focus();
      field.select();
    }
  });

  async function give() {
    if (!q || giving) return;
    const name = value.trim();
    if (!name || name === q.value.trim()) {
      naming.done(false);
      return;
    }
    giving = true;
    try {
      await q.give(name);
      naming.done(true);
    } catch (e) {
      error = describeError(e) ?? String(e);
    } finally {
      giving = false;
    }
  }
</script>

{#if q}
  <Dialog open title={q.title} width={400} onclose={() => naming.done(false)}>
    <form
      onsubmit={(e) => {
        e.preventDefault();
        void give();
      }}
    >
      <TextField bind:value bind:el={field} {error} data-phone-name-field />
    </form>
    {#snippet footer()}
      <Button variant="ghost" onclick={() => naming.done(false)}>{t('common-cancel')}</Button>
      <Button variant="primary" disabled={giving} data-phone-name-give onclick={() => void give()}
        >{q.confirm}</Button
      >
    {/snippet}
  </Dialog>
{/if}
