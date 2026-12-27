<script lang="ts">
  /**
   * The reference of one file, shown as one file: what was
   * read of it, the works proposed for it with why, and the words searched,
   * which can be changed and searched again. Choosing gives the file to the
   * reference, a new one made where it came from the services, and closes,
   * with Undo in the message after, as the going-through has it.
   */
  import { onMount } from 'svelte';
  import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
  import { fileFindReference, filesAssign, filesStop, type Proposal } from '$lib/api/files';
  import { isBackendError } from '$lib/api/backend';
  import { importApply } from '$lib/api/library';
  import { t } from '$lib/i18n';
  import { shortLabel } from '$lib/references/format';
  import { newReference } from '$lib/references/references.svelte';
  import { library } from '$lib/references/library.svelte';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import TextField from '$lib/ui/TextField.svelte';
  import { notifyError, notifyOk } from '$lib/ui/toast.svelte';
  import { newId } from '$lib/util/id';
  import ProposedWork from './ProposedWork.svelte';
  import ReferenceChooser from './ReferenceChooser.svelte';
  import { draftFor, lite, proposedOf, type Proposed } from './proposed';
  import { files } from '../store.svelte';
  import { newlyGiven, rememberGoing, type Done } from '../tools/doing.svelte';

  let { hash, onclose }: { hash: string; onclose: () => void } = $props();

  const name = $derived(files.get(hash)?.name ?? '');
  let proposal = $state.raw<Proposal | null>(null);
  /** The words in the field: those searched, until they are changed. */
  let words = $state('');
  let ticket = $state<string | null>(null);
  let giving = $state(false);
  let choosing = $state(false);
  let gone = false;

  const options = $derived(proposal ? proposedOf(proposal) : []);
  const read = $derived(proposal?.read ?? null);

  onMount(() => {
    void find(null);
    return () => {
      gone = true;
      stop();
    };
  });

  /** Finds it: by the file's own words, or by those typed. */
  async function find(typed: string | null) {
    stop();
    const mine = newId();
    ticket = mine;
    try {
      const found = await fileFindReference(hash, typed, mine);
      if (gone || ticket !== mine) return;
      proposal = found;
      if (found.searched !== null) words = found.searched;
    } catch (error) {
      if (!gone && !(isBackendError(error) && error.kind === 'stopped'))
        notifyError(t('files-find-failed'), error);
    } finally {
      if (ticket === mine) ticket = null;
    }
  }

  function stop() {
    if (ticket) filesStop(ticket).catch(() => {});
    ticket = null;
  }

  function search() {
    const typed = words.trim();
    if (typed) void find(typed);
  }

  /** Says that the file was given to the reference, with Undo where that changed anything; then closes. */
  async function give(done: Done, reference: { authors: string; year: string; title: string }) {
    await Promise.all([files.reload(), library.reload()]);
    const words = t('files-find-given', { reference: shortLabel(reference) });
    if (done.assigned.length || done.made.length) rememberGoing(done, words);
    else notifyOk(words);
    onclose();
  }

  async function choose(o: Proposed) {
    giving = true;
    try {
      if (o.kind === 'library') {
        const assigned = newlyGiven([{ hash, id: o.match.id }]);
        const failed = await filesAssign([{ hash, id: o.match.id }]);
        if (failed.length) throw new Error(failed.join('\n'));
        await give({ assigned, made: [] }, o.match.summary);
      } else {
        // The candidate names the file in the store already: the import links it.
        const outcome = await importApply({
          source: t('files-going-source'),
          items: [
            {
              candidate: JSON.parse(JSON.stringify(o.candidate)),
              summary: lite(o.candidate.draft),
              matches: [],
              repeats: null,
              action: { kind: 'add' },
            },
          ],
          warnings: [],
        });
        if (!outcome.added.length) throw new Error(outcome.problems.join('\n'));
        await give({ assigned: [{ hash, id: '' }], made: outcome.added }, o.summary);
      }
    } catch (error) {
      notifyError(t('files-find-give-failed'), error);
    } finally {
      giving = false;
    }
  }

  /** Gives it to a reference of the library chosen by hand. */
  async function chosen(id: string) {
    const entry = library.get(id);
    if (!entry) return;
    giving = true;
    try {
      const assigned = newlyGiven([{ hash, id }]);
      const failed = await filesAssign([{ hash, id }]);
      if (failed.length) throw new Error(failed.join('\n'));
      await give({ assigned, made: [] }, entry);
    } catch (error) {
      notifyError(t('files-find-give-failed'), error);
    } finally {
      giving = false;
    }
  }

  /** Gives it to a new reference, made in the form. */
  async function made() {
    const reference = await newReference({ draft: proposal ? draftFor(proposal) : undefined });
    if (!reference) return;
    giving = true;
    try {
      const id = reference.summary.id;
      const failed = await filesAssign([{ hash, id }]);
      if (failed.length) throw new Error(failed.join('\n'));
      await give({ assigned: [{ hash, id }], made: [id] }, reference.summary);
    } catch (error) {
      notifyError(t('files-find-give-failed'), error);
    } finally {
      giving = false;
    }
  }
</script>

<Dialog
  open
  title={t('files-find-title', { name })}
  width={680}
  dismissable={!giving}
  onclose={() => !giving && onclose()}
  written={false}
>
  <div class="content" data-find-reference data-finding={ticket ? 'yes' : 'no'}>
    {#if !proposal && ticket}
      <div class="finding" aria-live="polite">
        <Spinner size={18} />
        <span>{t('files-find-finding')}</span>
      </div>
    {/if}

    {#if proposal}
      <section class="read" data-read>
        <h3 class="overline">{t('files-find-read')}</h3>
        {#if read}
          <dl>
            {#if read.title}<dt>{t('files-find-read-title')}</dt>
              <dd class="serif selectable">{read.title}</dd>{/if}
            {#if read.people.length}<dt>{t('files-find-read-people')}</dt>
              <dd class="selectable">{read.people.join('; ')}</dd>{/if}
            {#if read.year}<dt>{t('files-find-read-year')}</dt>
              <dd>{read.year}</dd>{/if}
            {#if read.number}<dt>{t('files-find-read-number')}</dt>
              <dd class="selectable">{read.number}</dd>{/if}
          </dl>
        {:else}
          <p class="none">{t('files-find-read-nothing')}</p>
        {/if}
      </section>

      <section class="proposals" data-proposals>
        <h3 class="overline">{t('files-find-proposals')}</h3>
        {#each options as o, i (i)}
          <div class="option" data-option={o.kind}>
            <div class="about"><ProposedWork proposed={o} /></div>
            <Button size="sm" disabled={giving} onclick={() => void choose(o)} data-this-one>
              {t('files-find-this')}
            </Button>
          </div>
        {:else}
          <p class="none" data-nothing>{t('files-going-nothing')}</p>
        {/each}
        {#each proposal.notes as note}
          <p class="note"><TriangleAlert size={12} /> {note}</p>
        {/each}
      </section>
    {/if}

    <form
      class="search"
      onsubmit={(e) => {
        e.preventDefault();
        search();
      }}
    >
      <div class="field">
        <TextField label={t('files-find-words')} bind:value={words} data-find-words />
      </div>
      {#if ticket}
        <Spinner size={16} />
        <Button variant="ghost" onclick={stop} data-find-stop>{t('files-find-stop')}</Button>
      {:else}
        <Button type="submit" disabled={!words.trim() || giving} data-find-search
          >{t('files-find-search')}</Button
        >
      {/if}
    </form>
  </div>

  {#snippet footer()}
    <Button variant="ghost" disabled={giving} onclick={() => (choosing = true)} data-find-other>
      {t('files-find-other')}
    </Button>
    <Button variant="ghost" disabled={giving} onclick={() => void made()} data-find-new>
      {t('files-find-new')}
    </Button>
    <span class="gap"></span>
    <Button variant="ghost" disabled={giving} onclick={onclose}>{t('common-cancel')}</Button>
  {/snippet}
</Dialog>

{#if choosing}
  <ReferenceChooser
    title={t('files-assign-title', { name })}
    onpick={(id) => void chosen(id)}
    onclose={() => (choosing = false)}
  />
{/if}

<style>
  .content {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    min-height: 160px;
  }
  .finding {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 48px;
    font-weight: 550;
  }
  dl {
    display: grid;
    grid-template-columns: max-content minmax(0, 1fr);
    gap: 4px 14px;
    margin: 6px 0 0;
  }
  dt {
    color: var(--ink-3);
  }
  dd {
    margin: 0;
    overflow-wrap: anywhere;
  }
  .proposals {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .option {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 10px;
    border: 1px solid var(--line);
    border-radius: var(--radius-m);
    background: var(--paper);
  }
  .about {
    flex: 1;
    min-width: 0;
  }
  .none {
    color: var(--ink-3);
    font-style: italic;
  }
  .note {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: var(--text-sm);
    color: var(--warn);
  }
  .search {
    display: flex;
    align-items: flex-end;
    gap: 8px;
  }
  .field {
    flex: 1;
    min-width: 0;
  }
  .gap {
    margin-right: auto;
  }
</style>
