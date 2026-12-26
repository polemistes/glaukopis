<script lang="ts">
  /**
   * The windows that belong to the files, once in the window, so that they can be asked for from
   * anywhere: files gone through, the reference of one found, and files exported.
   */
  import { filesUi } from '../tools/doing.svelte';
  import ExportDialog from './ExportDialog.svelte';
  import FindReferenceDialog from './FindReferenceDialog.svelte';
  import GoThroughDialog from './GoThroughDialog.svelte';
</script>

{#if filesUi.finding}
  {#key filesUi.finding}
    <FindReferenceDialog hash={filesUi.finding} onclose={() => (filesUi.finding = null)} />
  {/key}
{/if}

{#if filesUi.going}
  {#key filesUi.going}
    <GoThroughDialog hashes={filesUi.going} onclose={() => (filesUi.going = null)} />
  {/key}
{/if}

{#if filesUi.exporting}
  {#key filesUi.exporting}
    <ExportDialog request={filesUi.exporting} onclose={() => (filesUi.exporting = null)} />
  {/key}
{/if}
