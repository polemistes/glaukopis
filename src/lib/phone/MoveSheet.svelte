<script lang="ts">
  /**
   * *Move to…* on the phone: the Inbox and its folders as a tree, the
   * folders the documents chosen are in marked; a folder pressed is where
   * they go, and the sheet closes. Only within the Inbox.
   */
  import Check from '@lucide/svelte/icons/check';
  import Folder from '@lucide/svelte/icons/folder';
  import InboxIcon from '@lucide/svelte/icons/inbox';
  import { INBOX } from '$lib/api/projects';
  import { t } from '$lib/i18n';
  import { projects } from '$lib/state/projects.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import { inboxTree } from './inbox.svelte';

  let {
    documents,
    onmove,
    onclose,
  }: {
    /** The documents to be moved, by id. */
    documents: string[];
    onmove: (folder: string) => void;
    onclose: () => void;
  } = $props();

  const tree = $derived(inboxTree(projects.folders));
  /** The folders the documents are in. */
  const holding = $derived(
    new Set(projects.list.filter((p) => documents.includes(p.id)).map((p) => p.folder ?? INBOX)),
  );
</script>

<Dialog open title={t('phone-move-title')} width={400} onclose={() => onclose()}>
  <ul class="tree" data-phone-move-sheet>
    {#each tree as { folder, depth } (folder.id)}
      <li>
        <button
          type="button"
          class="folder"
          style:padding-left="calc({depth} * 20px + 12px)"
          data-phone-move-to={folder.id}
          data-here={holding.has(folder.id) || undefined}
          onclick={() => onmove(folder.id)}
        >
          {#if folder.id === INBOX}<InboxIcon size={20} />{:else}<Folder size={20} />{/if}
          <span class="name truncate">{folder.name}</span>
          {#if holding.has(folder.id)}<Check size={18} />{/if}
        </button>
      </li>
    {/each}
  </ul>
</Dialog>

<style>
  .tree {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .folder {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    width: 100%;
    min-height: 48px;
    padding: var(--space-1) var(--space-2);
    border: none;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: left;
  }
  .folder[data-here] {
    color: var(--accent-ink);
  }
  .name {
    flex: 1;
    min-width: 0;
  }
</style>
