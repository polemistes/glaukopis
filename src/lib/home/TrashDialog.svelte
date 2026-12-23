<script lang="ts">
  /**
   * What was deleted, each to be brought back or removed for good: the
   * documents, where nothing else is said, or what else is deleted as a
   * document is, as the surfaces, whose rows say what they are and how
   * they are brought back and removed (`of`).
   */
  import { projectPurge } from '$lib/api/projects';
  import { t } from '$lib/i18n';
  import { projects } from '$lib/projects/projects.svelte';
  import Button from '$lib/ui/Button.svelte';
  import { confirm } from '$lib/ui/confirm.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import { notifyError, notifyOk } from '$lib/ui/toast.svelte';
  import { ago } from '$lib/util/time';

  /** A thing in the trash: its name there, which begins with the time it was deleted, and its own name. */
  interface Gone {
    entry: string;
    info: { name: string };
  }

  /** What the trash is of: its words, and what brings one back and removes one for good. */
  interface Of {
    title: string;
    restore: (entry: string) => Promise<unknown>;
    restored: (name: string) => string;
    restoreFailed: string;
    purge: (entry: string) => Promise<unknown>;
    purgeMessage: string;
    purgeFailed: string;
  }

  interface Props {
    trash: Gone[];
    /** What the trash is of; the documents, where it is not said. */
    of?: Of;
    onchange: () => void;
    onclose: () => void;
  }

  let { trash, of, onchange, onclose }: Props = $props();

  /** The trash of the documents. */
  const documents = $derived<Of>({
    title: t('home-trash-title'),
    restore: (entry) => projects.restore(entry),
    restored: (name) => t('home-restored', { name }),
    restoreFailed: t('home-restore-failed'),
    purge: projectPurge,
    purgeMessage: t('home-purge-message'),
    purgeFailed: t('home-purge-failed'),
  });
  const what = $derived(of ?? documents);

  /** The name of an entry begins with the time it was deleted: 20260927T101500Z_<id>. */
  function deleted(entry: string): string {
    const m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z/.exec(entry);
    return m ? ago(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z`) : '';
  }

  async function restore(gone: Gone) {
    try {
      await what.restore(gone.entry);
      notifyOk(what.restored(gone.info.name));
      onchange();
    } catch (error) {
      notifyError(what.restoreFailed, error);
    }
  }

  async function purge(gone: Gone) {
    const ok = await confirm({
      title: t('home-purge-title', { name: gone.info.name }),
      message: what.purgeMessage,
      confirm: t('home-purge'),
      danger: true,
    });
    if (!ok) return;
    try {
      await what.purge(gone.entry);
      onchange();
    } catch (error) {
      notifyError(what.purgeFailed, error);
    }
  }
</script>

<Dialog open title={what.title} width={520} {onclose}>
  {#if !trash.length}
    <p class="none">{t('home-trash-none')}</p>
  {:else}
    <ul>
      {#each trash as gone (gone.entry)}
        <li>
          <div class="what">
            <div class="name serif truncate">{gone.info.name}</div>
            <div class="when">{t('home-deleted-ago', { ago: deleted(gone.entry) })}</div>
          </div>
          <Button size="sm" variant="ghost" onclick={() => purge(gone)}>{t('home-purge')}</Button>
          <Button size="sm" onclick={() => restore(gone)}>{t('home-restore')}</Button>
        </li>
      {/each}
    </ul>
  {/if}
  {#snippet footer()}
    <Button variant="ghost" onclick={onclose}>{t('common-close')}</Button>
  {/snippet}
</Dialog>

<style>
  .none {
    color: var(--ink-2);
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
    max-height: 52vh;
    overflow-y: auto;
  }
  li {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 2px;
  }
  li + li {
    border-top: 1px solid var(--line);
  }
  .what {
    flex: 1;
    min-width: 0;
  }
  .name {
    font-size: var(--text-lg);
    font-weight: 600;
  }
  .when {
    color: var(--ink-3);
    font-size: var(--text-sm);
  }
</style>
