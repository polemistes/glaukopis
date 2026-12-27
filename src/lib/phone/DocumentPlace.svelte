<script module lang="ts">
  import type { Project } from '$lib/project/model/project.svelte';

  /** The document that is shown now: one that was left stays open until it is on disk, and may be shown again before. */
  let shown: Project | null = null;
</script>

<script lang="ts">
  /**
   * A document of the Inbox opened on the phone
   * (`docs/plans/the-inbox-on-the-phone.md`, part B, item 4), with the
   * computer's model of a document and the holder of its texts, so that what
   * is written is kept as on a computer and goes at the next round. Its name
   * at the head, pressed, is renamed there.
   *
   * A document of pictures (`pictures.ts`) shows its pictures in a grid; one
   * pressed is shown whole, with *Delete*; *Photograph* and *Picture from the
   * phone* add pictures at its end. Deleting the last deletes the document,
   * asked first. Any other document shows its texts as a computer's text
   * view does, the top's first and then each part under its name, each
   * written in with the editor and the row of tools of a new snippet; a
   * picture goes where the cursor is.
   *
   * While it is open, it is the copy other writing goes into
   * (`projects/elsewhere.ts`): a rename, the pictures added after the camera
   * screen. Where it is deleted, by its last picture, the place gives way to
   * the folder it was in.
   */
  import { onMount } from 'svelte';
  import Camera from '@lucide/svelte/icons/camera';
  import ImagePlus from '@lucide/svelte/icons/image-plus';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import { INBOX, type ProjectInfo } from '$lib/api/projects';
  import { insertFigure } from '$lib/editor/base/commands';
  import RichText from '$lib/editor/RichText.svelte';
  import Thumb from '$lib/files/Thumb.svelte';
  import { deleteThings, renameProject } from '$lib/projects/changes/changes';
  import { t } from '$lib/i18n';
  import { closedHere, closesHere, mayGo, openedHere, openHere } from '$lib/projects/elsewhere';
  import { holderOf } from '$lib/editor/project-holder';
  import { PROJECT } from '$lib/project/model/types';
  import { openProject, projects } from '$lib/projects/projects.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { describeError, notifyError } from '$lib/ui/toast.svelte';
  import { collect } from './making';
  import { askName } from './naming.svelte';
  import { deletePicture, picturesIn, type DocumentPicture } from './pictures';
  import { places } from './places.svelte';
  import ToolRow from './ToolRow.svelte';
  import TopBar from './TopBar.svelte';

  let { id }: { id: string } = $props();

  let project = $state.raw<Project | null>(null);
  let failed = $state<string | null>(null);
  /** Rises with every change of the document: what is read of it is read again. */
  let changed = $state(0);
  let canUndo = $state(false);
  let canRedo = $state(false);

  const info = $derived<ProjectInfo | undefined>(projects.list.find((p) => p.id === id));
  const name = $derived(info?.name ?? '');
  const pictures = $derived.by<DocumentPicture[] | null>(() => {
    void changed;
    return project ? picturesIn(project) : null;
  });
  /** The texts, in the order of the tree, the top's first, each with its depth and its name. */
  const texts = $derived.by(() => {
    void changed;
    if (!project) return [];
    const tree = project.tree();
    const out: { element: string; depth: number; name: string }[] = [];
    const walk = (element: string, depth: number) => {
      out.push({ element, depth, name: project!.node(element)?.title ?? '' });
      for (const child of tree.children.get(element) ?? []) walk(child, depth + 1);
    };
    walk(PROJECT, 0);
    return out;
  });

  /** The folder the document is in: where the place gives way to, where it is deleted. */
  function folderOfIt(): string {
    return info?.folder ?? INBOX;
  }

  onMount(() => {
    // The place it is given by is gone by the time it is on disk and let go of, and the prop with it.
    const itsId = id;
    let opened: Project | null = null;
    let stopped = false;
    let unlisten: (() => void) | null = null;
    const undoable = () => {
      canUndo = (opened?.undoManager.undoStack.length ?? 0) > 0;
      canRedo = (opened?.undoManager.redoStack.length ?? 0) > 0;
    };
    // Closed by what deletes it: the place gives way to the folder it was in.
    closesHere((closing) => {
      if (closing === itsId) places.replace({ at: 'inbox', folder: folderOfIt() });
    });
    const show = (p: Project) => {
      opened = shown = p;
      project = p;
      openHere(itsId, p);
      unlisten = p.onChange(() => changed++);
      p.undoManager.on('stack-item-added', undoable);
      p.undoManager.on('stack-item-popped', undoable);
      undoable();
    };
    const there = openedHere(itsId);
    if (there) show(there);
    else
      // A copy being closed, as by the place left a moment ago, is on disk first.
      void projects.turn(itsId).then(async (done) => {
        try {
          const { project: p } = await openProject(itsId);
          if (stopped) await p.close(true);
          else show(p);
        } catch (error) {
          failed = describeError(error) ?? '';
          notifyError(t('phone-document-not-opened'), error);
        } finally {
          done();
        }
      });
    return () => {
      stopped = true;
      closesHere(null);
      unlisten?.();
      if (opened) {
        const p = opened;
        shown = null;
        void mayGo(p, () => shown === p || p.closed).then((may) => {
          if (!may) return;
          closedHere(itsId, p);
          projects.closing(
            itsId,
            p
              .close()
              .catch((error) => console.warn('the document was not closed as it should', error)),
          );
        });
      }
    };
  });

  // ---- the name ----

  async function rename() {
    const now = info;
    if (!now) return;
    await askName({
      title: t('home-rename-title'),
      value: now.name,
      confirm: t('common-rename'),
      give: (given) => renameProject(now, given),
    });
  }

  // ---- a document of pictures ----

  /** The picture shown whole, over the grid. */
  let looking = $state<DocumentPicture | null>(null);
  let unstep: (() => void) | null = null;
  let adding = $state(false);
  let field = $state<HTMLInputElement>();

  function look(picture: DocumentPicture) {
    looking = picture;
    unstep = places.step(() => (looking = null));
  }

  function unlook() {
    looking = null;
    unstep?.();
    unstep = null;
  }

  /** Deletes the picture looked at; the last, with the document, asked first. */
  async function removePicture() {
    const p = project;
    const picture = looking;
    if (!p || !picture) return;
    if ((pictures?.length ?? 0) <= 1) {
      unlook();
      await deleteThings({ projects: [id], folders: [] });
      return;
    }
    p.checkpoint();
    deletePicture(p, picture.element);
    p.checkpoint();
    unlook();
  }

  /** Pictures chosen in the phone's picker: added at the end of the document. */
  async function chosen(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const files = [...(input.files ?? [])];
    input.value = '';
    if (!files.length) return;
    adding = true;
    try {
      const { failed: notSent } = await collect(files, false, id);
      for (const why of notSent) notifyError(t('phone-file-not-collected'), why);
    } catch (error) {
      notifyError(t('phone-pictures-not-added'), error);
    } finally {
      adding = false;
    }
  }

  // ---- a document of texts ----

  /** The editors of the texts, by element; the one written in last takes what the row of tools does. */
  const editors: Record<string, RichText | undefined> = $state({});
  let writing = $state<string | null>(null);
  let taking = $state(false);

  /** Pictures chosen or photographed, put where the cursor is in the text written in last, one after another. */
  async function take(files: File[]) {
    const p = project;
    if (!p) return;
    const holder = holderOf(p);
    taking = true;
    try {
      for (const file of files) {
        const figure = await holder.pictureFromBlob(file, file.name || 'photograph.jpg');
        const view = editors[writing ?? PROJECT]?.getView();
        if (figure && view) insertFigure(figure)(view.state, view.dispatch);
      }
    } catch (error) {
      notifyError(t('figures-picture-not-taken'), error);
    } finally {
      taking = false;
    }
  }
</script>

<section class="place" data-phone-document={id}>
  <TopBar back>
    <button type="button" class="name truncate" data-phone-document-rename onclick={rename}
      >{name}</button
    >
  </TopBar>

  {#if !project}
    <div class="middle">
      {#if failed}<p class="failed">{failed}</p>{:else}<Spinner size={28} />{/if}
    </div>
  {:else if pictures}
    <div class="grid" data-phone-pictures-grid>
      {#each pictures as picture (picture.element)}
        <button
          type="button"
          class="picture"
          data-phone-picture={picture.element}
          onclick={() => look(picture)}
        >
          <Thumb hash={picture.figure.file} extension={picture.figure.extension} small fill />
        </button>
      {/each}
    </div>
    <div class="ways">
      <button
        type="button"
        class="way"
        data-phone-document-camera
        onclick={() => places.go({ at: 'camera', into: id })}
      >
        <Camera size={22} />
        <span>{t('phone-photograph')}</span>
      </button>
      <button
        type="button"
        class="way"
        data-phone-document-pictures
        disabled={adding}
        onclick={() => field?.click()}
      >
        {#if adding}<Spinner size={20} />{:else}<ImagePlus size={22} />{/if}
        <span>{t('phone-picture-from-phone')}</span>
      </button>
      <input
        bind:this={field}
        type="file"
        accept="image/*"
        multiple
        hidden
        data-phone-document-pictures-field
        onchange={chosen}
      />
    </div>
  {:else}
    {@const holder = holderOf(project)}
    <div class="texts" data-phone-texts>
      {#each texts as text (text.element)}
        {@const fragment = project.fragment(text.element, 'body')}
        {#if text.element !== PROJECT}
          <h2 class="part" style:margin-left="{(text.depth - 1) * 12}px" data-phone-part-name>
            {text.name}
          </h2>
        {/if}
        {#if fragment}
          <div class="text" data-phone-text={text.element}>
            <RichText
              bind:this={editors[text.element]}
              {holder}
              {fragment}
              kind="body"
              element={text.element}
              placeholder={text.element === PROJECT ? t('notebook-write') : ''}
              onfocus={() => (writing = text.element)}
            />
          </div>
        {/if}
      {/each}
    </div>
    <ToolRow
      {canUndo}
      {canRedo}
      {taking}
      onundo={() => holder.undo()}
      onredo={() => holder.redo()}
      ontake={(files) => void take(files)}
    />
  {/if}

  {#if looking}
    <div class="looking" data-phone-picture-looking>
      <TopBar back>
        <span class="fill"></span>
        <button type="button" class="close" onclick={unlook}>{t('common-close')}</button>
      </TopBar>
      <div class="whole">
        <Thumb hash={looking.figure.file} extension={looking.figure.extension} fill />
      </div>
      <div class="looking-row">
        <button
          type="button"
          class="delete"
          data-phone-picture-delete
          onclick={() => void removePicture()}
        >
          <Trash2 size={20} />
          <span>{t('common-delete')}</span>
        </button>
      </div>
    </div>
  {/if}
</section>

<style>
  .place {
    position: relative;
    display: flex;
    flex-direction: column;
    min-height: 0;
  }
  .name {
    flex: 1;
    min-width: 0;
    min-height: 44px;
    padding: 0 var(--space-2);
    border: none;
    background: none;
    color: var(--ink);
    font: inherit;
    font-size: var(--text-lg);
    font-weight: 600;
    text-align: left;
  }
  .middle {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--ink-3);
  }
  .failed {
    padding: var(--space-4);
    text-align: center;
  }
  .grid {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
    grid-auto-rows: 1fr;
    gap: 4px;
    padding: 4px;
    align-content: start;
  }
  .picture {
    aspect-ratio: 1;
    padding: 0;
    border: none;
    border-radius: var(--radius-s);
    overflow: hidden;
    background: var(--picture-ground);
  }
  .ways {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-2);
    flex: none;
    padding: var(--space-2) var(--space-3);
    border-top: 1px solid var(--line);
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
  }
  .way:disabled {
    opacity: 0.6;
  }
  .texts {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: var(--space-3);
  }
  .part {
    margin: var(--space-4) 0 var(--space-1);
    font-size: var(--text-md);
    font-weight: 600;
    color: var(--ink-2);
  }
  .text {
    min-height: 1.5em;
  }
  .looking {
    position: absolute;
    inset: 0;
    z-index: 20;
    display: flex;
    flex-direction: column;
    background: var(--paper);
  }
  .fill {
    flex: 1;
  }
  .close {
    min-height: 44px;
    padding: 0 14px;
    border: none;
    background: none;
    color: var(--accent);
    font: inherit;
    font-weight: 600;
  }
  .whole {
    flex: 1 1 auto;
    min-height: 0;
    display: flex;
    background: var(--picture-ground);
  }
  .looking-row {
    display: flex;
    justify-content: center;
    padding: var(--space-2);
  }
  .delete {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 48px;
    padding: 0 18px;
    border: none;
    background: none;
    color: var(--danger);
    font: inherit;
  }
</style>
