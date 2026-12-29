<!--
  The dialog of the kinds of file a document is exported as, for the
  document of a side: the document made anew when it is asked
  for, its name, and the kinds of file that its template makes. It is shown once those are known, so that the
  kinds do not change under the eye.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { documentOffered, type Target } from '$lib/api/documents';
  import type { OutputTarget } from '$lib/api/templates';
  import { t } from '$lib/i18n';
  import { documents, templateUsed } from '$lib/document/documents.svelte';
  import type { Project } from '$lib/project/model/project.svelte';
  import { exportDocument, requestOf } from './document';
  import { showPagePart } from '$lib/pages';
  import ExportDialog from './ExportDialog.svelte';
  import type { Found } from '$lib/api/pages';

  interface Props {
    project: Project;
    projectId: string;
    /** The element whose branch is the document. */
    at: string;
    /** The side that asked, whose pages a page of the document is shown in. */
    side?: string;
    /** The kind of file that is chosen as the dialog opens. */
    kind?: Target;
    onclose: () => void;
  }

  let { project, projectId, at, side, kind, onclose }: Props = $props();

  /** Shows a place on a page, where something lacks for a press or a box is full, in the pages of the side, and closes. */
  function goTo(side: string, found: Found) {
    showPagePart(side, found);
    onclose();
  }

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
    begin={kind}
    offered={() => requestOf(project, projectId, at).then(documentOffered)}
    pdf={{ project, at, ongo: side ? (found) => goTo(side, found) : undefined }}
    name={project.node(at)?.title || t('export-file-name')}
    {onclose}
  />
{/if}
