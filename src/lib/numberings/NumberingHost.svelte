<!-- Shows the settings of a numbering where they are asked for (`asking.svelte.ts`). Once in a window. -->
<script lang="ts">
  import { numberingUi } from './asking.svelte';
  import NewNumbering from './NewNumbering.svelte';
  import NumberingDialog from './NumberingDialog.svelte';
</script>

{#if numberingUi.asked}
  {#key numberingUi.asked}
    <NumberingDialog {...numberingUi.asked} onclose={() => (numberingUi.asked = null)} />
  {/key}
{/if}
{#if numberingUi.made}
  {#key numberingUi.made}
    <NewNumbering {...numberingUi.made} onclose={() => (numberingUi.made = null)} />
  {/key}
{/if}
