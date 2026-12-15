<!--
  A document printed as a booklet on one's own printer: how it is made one
  (`BookletAsk.svelte`), and whether the printer prints on both sides of a
  sheet or on one. On both, every side through the system's dialog, which is
  told to turn on the short edge; on one, the fronts first, and the backs when
  the pile has been turned over and put in again. The pages are made under the
  key of printing as the dialog opens, as Print makes them, and let go of when
  the printing is over or has failed, or the dialog is closed.
-->
<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
  import { pagesBooklet } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import type { Project } from '$lib/project/model/project.svelte';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import Segmented from '$lib/ui/Segmented.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { notifyError } from '$lib/ui/toast.svelte';
  import BookletAsk from './BookletAsk.svelte';
  import {
    bookletAskedOf,
    bookletKept,
    bookletOf,
    type BookletAsked,
    type Printing,
  } from './booklet';
  import { bookletTo, bookletUi } from './booklet.svelte';
  import { claimPrinting, printBookletSides, printKey, releasePrinting } from './document';
  import { PagesForPrint } from './for-print.svelte';

  interface Props {
    project: Project;
    projectId: string;
    /** The element whose branch is the document. */
    at: string;
    onclose: () => void;
  }

  let { project, projectId, at, onclose }: Props = $props();

  /** What the document said the last time. */
  const said = () => project.documentOf(at).settings.print;
  // svelte-ignore state_referenced_locally
  let asked = $state<BookletAsked>(bookletAskedOf(said()?.booklet));

  // Never two printings of documents at once: they are made under the same key.
  const claimed = claimPrinting();
  // svelte-ignore state_referenced_locally
  const forPrint = new PagesForPrint(project, at, printKey(projectId));
  onMount(() => {
    if (!claimed) onclose();
  });
  onDestroy(() => {
    if (!claimed) return;
    void forPrint.letGo().finally(releasePrinting);
  });

  const printerOptions = $derived([
    { value: 'both' as const, label: t('export-booklet-printer-both') },
    { value: 'fronts' as const, label: t('export-booklet-printer-one') },
  ]);

  /** Asking; printing; or waiting for the pile to be turned over, between the fronts and the backs. */
  let phase = $state<'asking' | 'printing' | 'turn'>('asking');

  /** Keeps what is asked with the document, where it is other than it was. */
  function keep() {
    const before = said();
    const booklet = bookletKept($state.snapshot(asked));
    if (JSON.stringify(bookletAskedOf(before?.booklet)) === JSON.stringify(asked)) return;
    project.setDocument(at, { print: { ...before, booklet } });
  }

  async function print(printing: Printing) {
    phase = 'printing';
    const last = printing !== 'fronts';
    try {
      keep();
      const booklet = bookletOf(asked);
      const told = await pagesBooklet(forPrint.key, booklet);
      const toFile = bookletTo.path ?? undefined;
      bookletTo.path = null;
      await printBookletSides(
        forPrint.key,
        booklet,
        told,
        printing,
        project.node(at)?.title || t('export-file-name'),
        // The pages are let go of once the last sides are fetched; the fronts keep them for the backs.
        { toFile, fetched: last ? () => forPrint.letGo() : undefined },
      );
      if (last) onclose();
      else phase = 'turn';
    } catch (error) {
      notifyError(t('export-print-failed'), error);
      onclose();
    }
  }
</script>

{#if claimed}
  <Dialog
    open
    title={t('export-booklet-title')}
    width={460}
    dismissable={phase !== 'printing'}
    {onclose}
  >
    {#if phase === 'turn'}
      <p class="turn" data-booklet-turn>{t('export-booklet-turn')}</p>
    {:else}
      <BookletAsk
        {asked}
        onchange={(next) => (asked = next)}
        {forPrint}
        disabled={phase === 'printing'}
      />
      <div class="printer">
        <Segmented
          label={t('export-booklet-printer')}
          options={printerOptions}
          value={bookletUi.printer}
          onchange={(printer) => (bookletUi.printer = printer)}
        />
      </div>
      <p class="how" data-booklet-how>
        {bookletUi.printer === 'both'
          ? t('export-booklet-both-sides')
          : t('export-booklet-fronts-first')}
      </p>
    {/if}

    {#snippet footer()}
      {#if phase === 'printing'}<div class="left working"><Spinner /></div>{/if}
      <Button variant="ghost" disabled={phase === 'printing'} onclick={onclose}>
        {t('common-cancel')}
      </Button>
      {#if phase === 'turn'}
        <Button variant="primary" onclick={() => print('backs')}>
          {t('export-booklet-print-backs')}
        </Button>
      {:else}
        <Button
          variant="primary"
          disabled={phase === 'printing' || !forPrint.pages}
          onclick={() => print(bookletUi.printer)}
        >
          {t('export-booklet-print')}
        </Button>
      {/if}
    {/snippet}
  </Dialog>
{/if}

<style>
  .printer {
    margin-top: 16px;
  }
  .how,
  .turn {
    margin: 8px 0 0;
    color: var(--ink-3);
    font-size: var(--text-sm);
    line-height: 1.45;
  }
  .turn {
    margin: 0;
    color: var(--ink);
    font-size: inherit;
  }
  .left {
    margin-right: auto;
  }
  .working {
    display: flex;
    align-items: center;
  }
</style>
