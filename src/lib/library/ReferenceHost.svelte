<script lang="ts">
  import { onMount } from 'svelte';
  import { getCurrentWebview } from '@tauri-apps/api/webview';
  import { inTauri } from '$lib/api/backend';
  import { t } from '$lib/i18n';
  import {
    outsideDrop,
    outsideLeave,
    outsideOver,
    outsidePoint,
    type DragPayload,
  } from '$lib/ui/drag.svelte';
  import { settings } from '$lib/state/settings.svelte';
  import Button from '$lib/ui/Button.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import ImportDialog from './ImportDialog.svelte';
  import PasteDialog from './PasteDialog.svelte';
  import ReferenceDialog from './ReferenceDialog.svelte';
  import { notesUi } from '$lib/references/shown/notes.svelte';
  import NotesPanel from '$lib/references/shown/NotesPanel.svelte';
  import { dialogs, importDropped } from '$lib/references/references.svelte';
  import SourceDialog from './SourceDialog.svelte';
  import ZoteroDialog from './ZoteroDialog.svelte';
  import SmallerDialog from '$lib/files/tools/SmallerDialog.svelte';
  import { smallerPdf } from '$lib/files/tools/smaller.svelte';
  import CopyWithoutDialog from '$lib/files/tools/CopyWithoutDialog.svelte';
  import { copyWithout } from '$lib/files/tools/copy-without.svelte';
  import SmallerManyDialog from '$lib/files/tools/SmallerManyDialog.svelte';
  import { smallerMany } from '$lib/files/tools/smaller-many.svelte';
  import CopyManyDialog from '$lib/files/tools/CopyManyDialog.svelte';
  import { copyMany } from '$lib/files/tools/copy-many.svelte';
  import PdfPagesDialog from '$lib/notebook/PdfPagesDialog.svelte';
  import { pdfPages } from '$lib/notebook/pdf-pages.svelte';

  // Files dragged in from the desktop. Where they are dropped decides what
  // becomes of them: on a reference they are attached to it, on an element of
  // a map their references are cited in it; anywhere else they are taken
  // into the library.
  onMount(() => {
    if (!inTauri) return;
    let files: DragPayload | null = null;
    // The window's own zoom is the size of the interface.
    const at = (p: { x: number; y: number }) =>
      outsidePoint(p, settings.value.interfaceSize > 0 ? settings.value.interfaceSize : 1);
    const stop = getCurrentWebview().onDragDropEvent((event) => {
      const e = event.payload;
      if (e.type === 'enter') {
        files = {
          kind: 'files',
          data: e.paths,
          label: t('library-files', { count: e.paths.length }),
        };
        const { x, y } = at(e.position);
        outsideOver(files, x, y);
      } else if (e.type === 'over') {
        const { x, y } = at(e.position);
        if (files) outsideOver(files, x, y);
      } else if (e.type === 'drop') {
        const { x, y } = at(e.position);
        const dropped: DragPayload = {
          kind: 'files',
          data: e.paths,
          label: t('library-files', { count: e.paths.length }),
        };
        files = null;
        // Not over a dialog: what is open there is in the middle of something else.
        if (document.querySelector('dialog[open]')) outsideLeave();
        else if (!outsideDrop(dropped, x, y)) void importDropped(e.paths);
      } else {
        files = null;
        outsideLeave();
      }
    });
    return () => void stop.then((off) => off());
  });
</script>

{#if dialogs.form}
  {#key dialogs.form}
    <ReferenceDialog request={dialogs.form} onclose={() => (dialogs.form = null)} />
  {/key}
{/if}

{#if dialogs.pasting}
  {#key dialogs.pasting}
    <PasteDialog request={dialogs.pasting} onclose={() => (dialogs.pasting = null)} />
  {/key}
{/if}

{#if dialogs.zotero}
  {#key dialogs.zotero}
    <ZoteroDialog request={dialogs.zotero} onclose={() => (dialogs.zotero = null)} />
  {/key}
{/if}

{#if dialogs.source}
  {#key dialogs.source}
    <SourceDialog request={dialogs.source} onclose={() => (dialogs.source = null)} />
  {/key}
{/if}

{#if dialogs.importing}
  {#key dialogs.importing}
    <ImportDialog request={dialogs.importing} onclose={() => (dialogs.importing = null)} />
  {/key}
{/if}

{#if notesUi.open}
  {#key notesUi.open}
    <NotesPanel request={notesUi.open} onclose={() => (notesUi.open = null)} />
  {/key}
{/if}

{#if smallerPdf.asking}
  {#key smallerPdf.asking.hash}
    <SmallerDialog name={smallerPdf.asking.name} />
  {/key}
{/if}

{#if copyWithout.asking}
  {#key copyWithout.asking.hash}
    <CopyWithoutDialog name={copyWithout.asking.name} />
  {/key}
{/if}

{#if smallerMany.asking}
  <SmallerManyDialog />
{/if}

{#if copyMany.asking}
  <CopyManyDialog />
{/if}

{#if pdfPages.asking}
  {#key pdfPages.asking.hash}
    <PdfPagesDialog name={pdfPages.asking.name} />
  {/key}
{/if}

{#if dialogs.working}
  <div class="working" role="status">
    <Spinner size={14} />
    <span class="doing">{dialogs.working}</span>
    {#if dialogs.stop}
      <Button variant="ghost" size="sm" onclick={() => dialogs.stop?.()}>{t('library-stop')}</Button
      >
    {/if}
  </div>
{/if}

<style>
  .working {
    position: fixed;
    left: 50%;
    bottom: 28px;
    z-index: 900;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 16px;
    border: 1px solid var(--line);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    box-shadow: var(--shadow-2);
    transform: translateX(-50%);
  }
  .doing {
    max-width: 60ch;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
