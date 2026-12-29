<script lang="ts">
  /**
   * A PDF or an image of the library read into a project (an
   * image as a PDF of one page): the file is read where it is
   * stored, as a file brought in is (`ocr/ReadStep.svelte`), and what is read
   * becomes a tree of elements in a project that is chosen: under the
   * element in view of the one the pane stands in, or at the top of
   * another, or of a new one named after the file. The title is the one the
   * PDF gives itself, or the file's name without its ending.
   */
  import { onDestroy, onMount } from 'svelte';
  import CircleAlert from '@lucide/svelte/icons/circle-alert';
  import type { Imported } from '$lib/api/imported';
  import type { StoredFile } from '$lib/api/library';
  import { ocrForget, type Making } from '$lib/api/ocr';
  import { t } from '$lib/i18n';
  import { SvelteMap } from 'svelte/reactivity';
  import { takeImported } from '$lib/document/imported';
  import { bringKindsOf } from '$lib/document/kinds-of-types';
  import { depthsIn, makeImported, titleOf, type StyleChoice } from '$lib/project/model/import';
  import type { Project } from '$lib/project/model/project.svelte';
  import { PROJECT } from '$lib/project/model/types';
  import { projectMade } from '$lib/projects/changes/changes';
  import { writeElsewhere } from '$lib/projects/elsewhere';
  import { projects } from '$lib/projects/projects.svelte';
  import { router } from '$lib/state/router.svelte';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import Select from '$lib/ui/Select.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { describeError } from '$lib/ui/toast.svelte';
  import Headings from './Headings.svelte';
  import Numbers from './Numbers.svelte';
  import { mayBeNamelessAt, withoutNumbers } from './numbers';
  import { TypeOfFile } from './type-of-file.svelte';
  import TypeField from './TypeField.svelte';
  import MadeOf from '$lib/ocr/MadeOf.svelte';
  import ReadStep from '$lib/ocr/ReadStep.svelte';
  import Outline from '$lib/ocr/Outline.svelte';
  import StylesFound from '$lib/ocr/StylesFound.svelte';

  interface Props {
    file: StoredFile;
    /** The project the pane stands in, where it does, with its id, and the element in view in it. */
    project?: Project | null;
    projectId?: string | null;
    at?: string | null;
    /** Asks for the element made in that project to be entered. */
    onenter?: (id: string) => void;
    onclose: () => void;
  }

  let { file, project = null, projectId = null, at = null, onenter, onclose }: Props = $props();
  /** Whether the reading step shows the workbench of a reading: the dialog is wide and tall for it. */
  let showing = $state(false);
  /** Whether its pages are open, to be looked at and tried. */
  let pagesOpen = $state(false);
  /** Whether its pages are being read. */
  let reading = $state(false);
  /** What the main button does while the workbench is shown. */
  let action = $state<{ label: string; enabled: boolean; run: () => void } | null>(null);

  /** The file's name without its ending, a title where the file gives none. */
  const bare = $derived(file.name.replace(/\.[^./\\]+$/, ''));

  /** A new project, named after the file. Ids of projects are not words. */
  const NEW = 'new';

  // svelte-ignore state_referenced_locally
  let into = $state<string>(project && projectId ? projectId : NEW);
  let making = $state(false);
  let failure = $state<string | null>(null);
  /** What was read, where styles were found in it for the writer to name before the elements are made. */
  let read = $state.raw<Imported | null>(null);
  /** What each style found was said to be, by its number; text where nothing is said. */
  const styles = new SvelteMap<number, StyleChoice>();
  /** The type that a new document is to have. */
  const type = new TypeOfFile();
  /** Whether the numbers written into names and before captions are left out: not until the writer says so. */
  let numbersOut = $state(false);
  /**
   * Whether a name that is nothing but its number goes, since what the document is divided into may be without one. Of
   * a document that is not open it is not known, and such a name stays.
   */
  const nameless = $derived(
    into === NEW
      ? type.mayBeNameless
      : !!project && into === projectId && mayBeNamelessAt(project, at ?? PROJECT),
  );
  /** What was read, as it is made: with the numbers written into names, or without. */
  const shown = $derived(read && numbersOut ? withoutNumbers(read, nameless) : read);
  /** Whether the workbench takes the dialog's room. */
  const bench = $derived(showing && !making && !read);

  /** The reading kept, so that what is made of it can be made anew, and how many pages it has. */
  let kept = $state<string | null>(null);
  let pages = $state(0);
  let madeOf = $state<Making>({ shape: true, structure: 'headings', pageMarks: true });

  onMount(() => {
    if (!projects.loaded) void projects.load();
  });
  onDestroy(() => type.stop());
  onDestroy(() => {
    if (kept)
      ocrForget(kept).catch((error) =>
        console.error('the reading kept could not be let go', error),
      );
  });

  const options = $derived([
    { value: NEW, label: t('ocr-map-new-project') },
    ...projects.list.map((p) => ({ value: p.id, label: p.name })),
  ]);

  /**
   * What was read is made into elements at once, or once the type of a new
   * document and what is made of it is chosen, and the styles found in it are named.
   */
  function readDone(imported: Imported, token?: string | null, count?: number) {
    kept = token ?? null;
    pages = count ?? 0;
    // Where there is something to see or choose first: the type, what is made of it, the outline, or the styles found.
    const chooses = into === NEW || (kept && pages > 1) || imported.styles.length;
    if (chooses || imported.structured) read = imported;
    else void made(imported);
  }

  async function made(imported: Imported) {
    if (making) return;
    making = true;
    failure = null;
    const title = titleOf(imported) || bare;
    try {
      if (project && into === projectId) {
        const made = takeImported(project, at ?? PROJECT, imported, title, styles);
        if (!made) throw new Error(t('ocr-map-failed'));
        onclose();
        onenter?.(made.top);
        return;
      }
      const fresh = into === NEW;
      const info = fresh ? await projects.create(title) : null;
      const id = info?.id ?? into;
      let made: ReturnType<typeof makeImported> = null;
      try {
        made = await writeElsewhere(id, async (project) => {
          const depths = fresh ? type.depthsMade(depthsIn(imported)) : [];
          const made = makeImported(project, PROJECT, imported, title, styles, fresh, depths);
          if (made && fresh) await type.give(project);
          if (made) bringKindsOf(project, made.elements);
          return made;
        });
      } finally {
        // A project made for the elements is not left empty in the list
        // when they could not be made: it goes into the trash.
        if (!made && fresh)
          await projects
            .remove(id)
            .catch((error) =>
              console.error('the project made for the elements could not be taken away', error),
            );
      }
      if (!made) throw new Error(t('ocr-map-failed'));
      if (info) projectMade(info);
      onclose();
      router.go({ view: 'project', project: id, at: made.top, mode: 'text' });
    } catch (error) {
      failure = describeError(error) ?? t('ocr-map-failed');
      making = false;
    }
  }
</script>

<Dialog
  open
  title={t('ocr-map-title')}
  subtitle={file.name}
  width={bench ? (pagesOpen ? 1240 : 640) : 520}
  tall={bench && pagesOpen}
  inline={bench && pagesOpen}
  padded={!bench}
  dismissable={!making}
  {onclose}
  written={false}
  onbeside={reading || read ? null : undefined}
>
  <div class="body" class:bench>
    <div data-ocr-into>
      <Select bind:value={into} label={t('ocr-map-into')} {options} disabled={making} />
      {#if into === NEW && shown}
        <TypeField
          {type}
          onchoose={() => void type.chooseFor(shown, titleOf(shown) || bare, styles)}
          disabled={making}
        />
        <Headings {type} imported={shown} disabled={making} />
      {/if}
    </div>
    {#if making}
      <div class="working" aria-live="polite">
        <Spinner size={18} />
        <div class="doing">{t('ocr-map-making')}</div>
      </div>
    {:else if read}
      {#if kept && pages > 1}
        <MadeOf
          {kept}
          {pages}
          imported={read}
          bind:making={madeOf}
          onmade={(next) => (read = next)}
        />
      {/if}
      <Numbers imported={read} {nameless} bind:out={numbersOut} />
      {#if shown?.structured}
        <Outline imported={shown} title={titleOf(shown) || bare} />
      {/if}
      {#if read.styles.length}
        <StylesFound styles={read.styles} choices={styles} />
      {/if}
    {:else}
      <div class="step">
        <ReadStep
          path={file.path}
          stored
          name={file.name}
          onread={readDone}
          bind:showing
          bind:pages={pagesOpen}
          bind:reading
          bind:action
        />
      </div>
    {/if}
    {#if failure}
      <p class="failure selectable" role="alert">
        <CircleAlert size={15} /> <span>{failure}</span>
      </p>
    {/if}
  </div>

  {#snippet footer()}
    <Button variant="ghost" disabled={making} onclick={onclose}>{t('common-cancel')}</Button>
    {#if read}
      <Button variant="primary" disabled={making} onclick={() => shown && made(shown)}>
        {t('ocr-map-make')}
      </Button>
    {:else if action && !making}
      <Button variant="primary" disabled={!action.enabled} onclick={action.run} data-ocr-read>
        {action.label}
      </Button>
    {/if}
  {/snippet}
</Dialog>

<style>
  .body {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
  [data-ocr-into] {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
  /* The workbench takes the room under the choice of project. */
  .body.bench {
    height: 100%;
    min-height: 0;
    gap: 0;
  }
  .body.bench [data-ocr-into] {
    padding: var(--space-2) var(--space-5) 0;
    max-width: 440px;
  }
  .step {
    flex: 1 1 auto;
    min-height: 0;
  }
  .working {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 40px;
  }
  .doing {
    font-weight: 550;
  }
  .failure {
    display: flex;
    gap: 8px;
    margin: 0;
    padding: 10px 12px;
    border-radius: var(--radius-m);
    background: var(--danger-soft);
    color: var(--danger);
    line-height: 1.45;
  }
  .failure :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .failure span {
    min-width: 0;
    overflow-wrap: anywhere;
  }
</style>
