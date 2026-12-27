<!--
  The dialogs of the view of a project, mounted with it because it is the one
  place that lasts while the project is open: what is asked from the menu of
  an element (a copy compared, a kind, a kind of one's own, when it is, the
  kinds managed) is done in the project of the pane that has the focus;
  Document properties, and the name of a part of the writer's own, in the
  project they were asked for; the export of the document of a side, and its
  printing as a booklet; and what is asked before it is printed, where boxes
  of its pages do not show all that is in them.
-->
<script lang="ts">
  import { onDestroy } from 'svelte';
  import AboutDocumentWindow from '$lib/document/window/AboutDocumentWindow.svelte';
  import { aboutDocumentUi } from '$lib/sides/about-document.svelte';
  import { ownKindsUi } from '$lib/editor/own-kinds.svelte';
  import BookletDialog from '$lib/print/BookletDialog.svelte';
  import { bookletUi } from '$lib/print/booklet.svelte';
  import ExportDocument from '$lib/print/ExportDocument.svelte';
  import { exportUi } from '$lib/print/export.svelte';
  import ShortDialog from '$lib/print/ShortDialog.svelte';
  import { shortUi } from '$lib/print/short.svelte';
  import WhenDialog from '$lib/timeline/WhenDialog.svelte';
  import { whenUi } from '$lib/project/when.svelte';
  import { comparing } from '$lib/project/copies.svelte';
  import CopyDialog from '$lib/project/CopyDialog.svelte';
  import KindDialog from '$lib/project/KindDialog.svelte';
  import KindsDialog from '$lib/project/KindsDialog.svelte';
  import { kindsUi } from '$lib/project/kinds.svelte';
  import type { Project } from '$lib/project/model/project.svelte';
  import { ownPartUi } from '$lib/project/own-part.svelte';
  import OwnPartDialog from '$lib/project/OwnPartDialog.svelte';
  import PassageKindDialog from '$lib/project/PassageKindDialog.svelte';

  interface Props {
    /** The project of the pane that has the focus, once it is open: what the dialogs act on. */
    focused: Project | null;
    /** The element in view of the pane that has the focus. */
    at: string | undefined;
    /** Goes to an element from a dialog, in the pane that has the focus. */
    ongo: (element: string) => void;
  }

  let { focused, at, ongo }: Props = $props();

  // The dialog is of the project that is open: it goes with the view.
  ownKindsUi.has = true;
  onDestroy(() => {
    ownKindsUi.has = false;
    exportUi.close();
    bookletUi.close();
    shortUi.answer(false);
    ownPartUi.asked = null;
  });
</script>

<!-- What is asked from the menu of an element is done in the project of the pane that has the focus. -->
{#if comparing.copy && focused}
  <CopyDialog
    project={focused}
    id={comparing.copy}
    onclose={() => (comparing.copy = null)}
    {ongo}
  />
{/if}

{#if kindsUi.editing && focused}
  {#key kindsUi.editing.id}
    <KindDialog
      project={focused}
      id={kindsUi.editing.id}
      assign={kindsUi.editing.assign}
      onclose={() => (kindsUi.editing = null)}
    />
  {/key}
{/if}

{#if ownKindsUi.editing && focused}
  {#key ownKindsUi.editing.id}
    <PassageKindDialog
      project={focused}
      id={ownKindsUi.editing.id}
      family={ownKindsUi.editing.family}
      apply={ownKindsUi.editing.apply}
      onclose={() => (ownKindsUi.editing = null)}
    />
  {/key}
{/if}

{#if aboutDocumentUi.request}
  {@const asked = aboutDocumentUi.request}
  {#key asked}
    <AboutDocumentWindow
      project={asked.project}
      at={asked.at}
      section={asked.section}
      {ongo}
      onclose={() => aboutDocumentUi.close()}
    />
  {/key}
{/if}

{#if ownPartUi.asked}
  {@const asked = ownPartUi.asked}
  {#key asked}
    <OwnPartDialog
      project={asked.project}
      ids={asked.ids}
      at={asked.at}
      onclose={() => (ownPartUi.asked = null)}
    />
  {/key}
{/if}

{#if exportUi.request}
  {@const asked = exportUi.request}
  {#key asked}
    <ExportDocument
      project={asked.project}
      projectId={asked.projectId}
      at={asked.at}
      side={asked.side}
      kind={asked.kind}
      onclose={() => exportUi.close()}
    />
  {/key}
{/if}

{#if bookletUi.request}
  {@const asked = bookletUi.request}
  {#key asked}
    <BookletDialog
      project={asked.project}
      projectId={asked.projectId}
      at={asked.at}
      side={asked.side}
      onclose={() => bookletUi.close()}
    />
  {/key}
{/if}

<ShortDialog />

{#if whenUi.element && focused}
  {#key whenUi.element}
    <WhenDialog
      project={focused}
      id={whenUi.element}
      {at}
      onclose={() => (whenUi.element = null)}
    />
  {/key}
{/if}

{#if kindsUi.managing && focused}
  <KindsDialog project={focused} onclose={() => (kindsUi.managing = false)} />
{/if}
