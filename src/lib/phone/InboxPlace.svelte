<script lang="ts">
  /**
   * The Inbox, the first place of the app
   * (`docs/plans/the-inbox-on-the-phone.md`, part B): the same Inbox as on
   * the writer's computers. In the row at the top *New folder* (in its menu)
   * and the settings; under it, in a folder of the Inbox, the path from the
   * Inbox, each step of which goes there. Then the folders of the folder
   * shown, by name, the one that receives marked, and its documents, the
   * newest first, each with its first picture small where it has one, how
   * many pictures a document of pictures holds, and coloured where it holds
   * something the server was not sent. At the foot the ways to collect,
   * each making a document in the folder that receives.
   *
   * A long press chooses a folder or a document, and then each tap chooses
   * or lets go; the row at the top then says how many are chosen, with
   * *Move to…*, *Delete* and, in its menu, *Rename* and *Receive here*. ✕ or
   * Back ends the choosing.
   */
  import Camera from '@lucide/svelte/icons/camera';
  import ArrowDownToLine from '@lucide/svelte/icons/arrow-down-to-line';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import EllipsisVertical from '@lucide/svelte/icons/ellipsis-vertical';
  import FileText from '@lucide/svelte/icons/file-text';
  import FileUp from '@lucide/svelte/icons/file-up';
  import Folder from '@lucide/svelte/icons/folder';
  import FolderInput from '@lucide/svelte/icons/folder-input';
  import PenLine from '@lucide/svelte/icons/pen-line';
  import Settings from '@lucide/svelte/icons/settings';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import X from '@lucide/svelte/icons/x';
  import { INBOX } from '$lib/api/projects';
  import Thumb from '$lib/files/Thumb.svelte';
  import {
    deleteThings,
    makeFolder,
    moveThings,
    renameFolder,
    renameProject,
  } from '$lib/projects/changes/changes';
  import { receiveIn, receiving } from '$lib/projects/changes/inbox';
  import { t } from '$lib/i18n';
  import { projects } from '$lib/projects/projects.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openMenu } from '$lib/ui/menu.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { notifyError } from '$lib/ui/toast.svelte';
  import { chosenOf, documentKey, folderKey, offered, toggled } from './choosing';
  import {
    firstPicture,
    inbox,
    pathTo,
    picturesOf,
    rowKey,
    rowsIn,
    type InboxRow,
  } from './inbox.svelte';
  import { collect } from './making';
  import MoveSheet from './MoveSheet.svelte';
  import { askName } from './naming.svelte';
  import { INBOX_PLACE, places } from './places.svelte';
  import { longPress } from './press';
  import TopBar from './TopBar.svelte';

  let { folder }: { folder: string } = $props();

  const rows = $derived(rowsIn(projects.folders, projects.list, folder));
  const path = $derived(pathTo(projects.folders, folder));
  const receives = $derived(receiving());

  // A folder that is gone, deleted here or on another device, gives way to the Inbox.
  $effect(() => {
    if (projects.loaded && folder !== INBOX && !projects.folder(folder)) places.upTo(INBOX_PLACE);
  });

  // ---- choosing ----

  /** What is chosen, by key, in the order it was chosen; empty while nothing is. */
  let chosen = $state.raw<ReadonlySet<string>>(new Set());
  /** Ends the step that Back takes back to end the choosing. */
  let endStep: (() => void) | null = null;
  const choosing = $derived(chosen.size > 0);
  const what = $derived(chosenOf(chosen));
  const offers = $derived(offered(what));

  function choose(key: string) {
    const next = toggled(chosen, key);
    if (!chosen.size && next.size) endStep = places.step(() => endChoosing(false));
    chosen = next;
    if (!next.size) endChoosing();
  }

  /** Ends the choosing; `step` where its step is still to be taken away. */
  function endChoosing(step = true) {
    chosen = new Set();
    if (step) endStep?.();
    endStep = null;
  }

  // What is chosen that is no longer there is let go.
  $effect(() => {
    if (!chosen.size) return;
    const there = new Set(rows.map(rowKey));
    const left = [...chosen].filter((key) => there.has(key));
    if (left.length !== chosen.size) {
      if (left.length) chosen = new Set(left);
      else endChoosing();
    }
  });

  function keyOf(row: InboxRow): string {
    return row.kind === 'folder' ? folderKey(row.folder.id) : documentKey(row.document.id);
  }

  function tapped(row: InboxRow) {
    if (choosing) {
      choose(keyOf(row));
      return;
    }
    if (row.kind === 'folder') places.go({ at: 'inbox', folder: row.folder.id });
    else places.go({ at: 'document', id: row.document.id });
  }

  // ---- what is done with what is chosen ----

  let moving = $state<string[] | null>(null);

  async function moveTo(into: string) {
    const documents = moving ?? [];
    moving = null;
    if (await moveThings({ projects: documents, folders: [] }, into)) endChoosing();
  }

  async function remove() {
    if (await deleteThings({ projects: what.documents, folders: what.folders })) endChoosing();
  }

  async function rename() {
    const [document] = what.documents;
    const [folderId] = what.folders;
    if (document) {
      const p = projects.list.find((x) => x.id === document);
      if (!p) return;
      const given = await askName({
        title: t('home-rename-title'),
        value: p.name,
        confirm: t('common-rename'),
        give: (name) => renameProject(p, name),
      });
      if (given) endChoosing();
    } else if (folderId) {
      const f = projects.folder(folderId);
      if (!f) return;
      const given = await askName({
        title: t('home-folder-rename-title'),
        value: f.name,
        confirm: t('common-rename'),
        give: (name) => renameFolder(f, name),
      });
      if (given) endChoosing();
    }
  }

  function receiveHere() {
    const [id] = what.folders;
    if (id) receiveIn(id);
    endChoosing();
  }

  function moreChosen(e: MouseEvent) {
    openMenu(e.currentTarget as HTMLElement, [
      { label: t('common-rename'), disabled: !offers.rename, action: () => void rename() },
      { label: t('home-receive-here'), disabled: !offers.receive, action: receiveHere },
    ]);
  }

  // ---- the folder shown ----

  async function newFolder() {
    await askName({
      title: t('home-new-folder'),
      value: '',
      confirm: t('phone-make'),
      give: (name) => makeFolder(name, folder),
    });
  }

  function more(e: MouseEvent) {
    openMenu(e.currentTarget as HTMLElement, [
      { label: t('home-new-folder'), action: () => void newFolder() },
    ]);
  }

  // ---- collecting ----

  /** The field of files the system's picker answers. */
  let field = $state<HTMLInputElement>();
  let taking = $state(false);

  /** Pictures or files chosen: one document of them all, in the folder that receives. */
  async function chosenFiles(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const files = [...(input.files ?? [])];
    input.value = '';
    if (!files.length) return;
    taking = true;
    try {
      const { failed } = await collect(files);
      for (const why of failed) notifyError(t('phone-file-not-collected'), why);
    } catch (error) {
      notifyError(t('phone-file-not-collected'), error);
    } finally {
      taking = false;
    }
  }
</script>

<section class="place" data-phone-inbox data-folder={folder}>
  {#if choosing}
    <header class="bar chosen" data-phone-choosing>
      <IconButton label={t('common-cancel')} data-phone-choosing-end onclick={() => endChoosing()}>
        <X size={22} />
      </IconButton>
      <span class="count" data-phone-chosen-count>{t('phone-chosen', { count: chosen.size })}</span>
      {#if offers.move}
        <IconButton
          label={t('phone-move')}
          data-phone-move
          onclick={() => (moving = [...what.documents])}
        >
          <FolderInput size={22} />
        </IconButton>
      {/if}
      <IconButton label={t('common-delete')} data-phone-delete onclick={() => void remove()}>
        <Trash2 size={22} />
      </IconButton>
      <IconButton label={t('phone-more')} data-phone-chosen-more onclick={moreChosen}>
        <EllipsisVertical size={22} />
      </IconButton>
    </header>
  {:else}
    <TopBar title={projects.folder(INBOX)?.name ?? t('home-inbox')}>
      <IconButton label={t('phone-more')} data-phone-inbox-more onclick={more}>
        <EllipsisVertical size={22} />
      </IconButton>
      <IconButton
        label={t('settings-title')}
        data-phone-settings-open
        onclick={() => places.go({ at: 'settings' })}
      >
        <Settings size={22} />
      </IconButton>
    </TopBar>
  {/if}

  {#if path.length > 1}
    <nav class="path" data-phone-path>
      {#each path as step, i (step.id)}
        {#if i > 0}<ChevronRight size={16} />{/if}
        {#if i < path.length - 1}
          <button
            type="button"
            class="step"
            data-phone-path-step={step.id}
            onclick={() => places.upTo({ at: 'inbox', folder: step.id })}>{step.name}</button
          >
        {:else}
          <span class="step here truncate">{step.name}</span>
        {/if}
      {/each}
    </nav>
  {/if}

  <div class="list">
    {#if rows.length}
      <ul>
        {#each rows as row (rowKey(row))}
          {@const key = keyOf(row)}
          <li>
            <button
              type="button"
              class="row"
              class:picked={chosen.has(key)}
              data-phone-row={key}
              data-chosen={chosen.has(key) || undefined}
              {@attach (node: HTMLElement) => longPress(node, () => choose(key))}
              onclick={() => tapped(row)}
            >
              {#if row.kind === 'folder'}
                <span class="icon"><Folder size={22} /></span>
                <span class="name truncate" data-phone-folder-name>{row.folder.name}</span>
                {#if row.folder.id === receives}
                  <span class="receives" title={t('home-receives')} data-phone-receives>
                    <ArrowDownToLine size={18} />
                  </span>
                {/if}
              {:else}
                {@const p = row.document}
                {@const picture = firstPicture(p)}
                {@const count = picturesOf(p)}
                <span class="icon">
                  {#if picture}
                    <Thumb hash={picture.hash} extension={picture.extension} small fill />
                  {:else}
                    <FileText size={22} />
                  {/if}
                </span>
                <span
                  class="name truncate"
                  class:unsent={inbox.unsent.has(p.id)}
                  data-phone-document-name
                  data-unsent={inbox.unsent.has(p.id) || undefined}>{p.name}</span
                >
                {#if count > 1}<span class="pictures" data-phone-pictures>{count}</span>{/if}
              {/if}
            </button>
          </li>
        {/each}
      </ul>
    {:else if projects.loaded}
      <p class="none" data-phone-inbox-none>{t('phone-inbox-none')}</p>
    {/if}
  </div>

  {#if !choosing}
    <div class="ways">
      <button type="button" class="way" data-phone-write onclick={() => places.go({ at: 'write' })}>
        <PenLine size={22} />
        <span>{t('phone-new-snippet')}</span>
      </button>
      <button
        type="button"
        class="way"
        data-phone-camera
        onclick={() => places.go({ at: 'camera' })}
      >
        <Camera size={22} />
        <span>{t('phone-photograph')}</span>
      </button>
      <button
        type="button"
        class="way"
        data-phone-files
        disabled={taking}
        onclick={() => field?.click()}
      >
        {#if taking}<Spinner size={20} />{:else}<FileUp size={22} />{/if}
        <span>{t('phone-collect-files')}</span>
      </button>
      <input
        bind:this={field}
        type="file"
        multiple
        hidden
        data-phone-files-field
        onchange={chosenFiles}
      />
    </div>
  {/if}
</section>

{#if moving}
  <MoveSheet
    documents={moving}
    onmove={(into) => void moveTo(into)}
    onclose={() => (moving = null)}
  />
{/if}

<style>
  .place {
    display: flex;
    flex-direction: column;
    min-height: 0;
  }
  .bar.chosen {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    flex: none;
    min-height: var(--phone-row, 56px);
    padding: var(--space-1) var(--space-2) var(--space-1) var(--space-1);
    border-bottom: 1px solid var(--line);
    background: var(--accent-softer);
  }
  .count {
    flex: 1;
    min-width: 0;
    margin: 0 var(--space-2);
    font-size: var(--text-lg);
    font-weight: 600;
  }
  .path {
    display: flex;
    align-items: center;
    gap: 2px;
    flex: none;
    min-width: 0;
    padding: 0 var(--space-2) 0 var(--space-1);
    border-bottom: 1px solid var(--line);
    color: var(--ink-3);
    overflow-x: auto;
  }
  .step {
    flex: none;
    min-height: 44px;
    padding: 0 var(--space-2);
    border: none;
    background: none;
    color: var(--accent);
    font: inherit;
  }
  .step.here {
    flex: 0 1 auto;
    min-width: 0;
    display: flex;
    align-items: center;
    color: var(--ink);
  }
  .list {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .row {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    width: 100%;
    min-height: var(--phone-row, 56px);
    padding: var(--space-1) var(--phone-gutter, 16px);
    border: none;
    border-bottom: 1px solid var(--line);
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: left;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }
  .row.picked {
    background: var(--accent-soft);
  }
  .icon {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    color: var(--ink-3);
    border-radius: var(--radius-s);
    overflow: hidden;
  }
  .name {
    flex: 1;
    min-width: 0;
  }
  /* A document that holds something the server was not sent: one colour, told apart in light and dark. */
  .name.unsent {
    color: var(--warn);
  }
  .receives {
    flex: none;
    display: flex;
    color: var(--accent);
  }
  .pictures {
    flex: none;
    color: var(--ink-3);
    font-size: var(--text-sm);
  }
  .none {
    padding: var(--space-5) var(--space-3);
    color: var(--ink-3);
    text-align: center;
  }
  .ways {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-2);
    flex: none;
    padding: var(--space-2) var(--space-3);
    border-top: 1px solid var(--line);
    background: var(--paper);
  }
  .way {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-1);
    padding: var(--space-2) var(--space-1);
    border: 1px solid var(--line);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    color: var(--ink);
    font: inherit;
    font-size: var(--text-sm);
    text-align: center;
  }
  .way:disabled {
    opacity: 0.6;
  }
</style>
