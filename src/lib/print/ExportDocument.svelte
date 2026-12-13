<!--
  The dialog of the kinds of file a document is exported as, for the
  document of a side (record 0091): the document made anew when it is asked
  for, its name, and the kinds of file that its template makes. It is shown once those are known, so that the
  kinds do not change under the eye.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import type { OutputTarget } from '$lib/api/templates';
  import { t } from '$lib/i18n';
  import { documents, templateUsed } from '$lib/document/documents.svelte';
  import type { Project } from '$lib/project/model/project.svelte';
  import { exportDocument } from './document';
  import ExportDialog from './ExportDialog.svelte';

  interface Props {
    project: Project;
    projectId: string;
    /** The element whose branch is the document. */
    at: string;
    onclose: () => void;
  }

  let { project, projectId, at, onclose }: Props = $props();

  /** The kinds of file the template of the document makes; every kind where it cannot be read. */
  let targets = $state.raw<OutputTarget[] | undefined>();
  let ready = $state(false);

  onMount(() => {
    let gone = false;
    void (async () => {
      await documents.load();
      try {
        const template = await templateUsed(project, at);
        targets = template.outputs.find((o) => o.id === 'document')?.targets;
      } catch {
        // The dialog says what failed when the file is asked for.
      }
      if (!gone) ready = true;
    })();
    return () => (gone = true);
  });
</script>

{#if ready}
  <ExportDialog
    make={(target, path, asked) => exportDocument(project, projectId, at, target, path, asked)}
    {targets}
    name={project.node(at)?.title || t('export-file-name')}
    {onclose}
  />
{/if}
