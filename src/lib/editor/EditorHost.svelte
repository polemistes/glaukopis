<script lang="ts">
  import type { Project } from '$lib/project/model/project.svelte';
  import TargetPicker from '$lib/figures/TargetPicker.svelte';
  import CitationEditor from './CitationEditor.svelte';
  import FieldWordsDialog from './FieldWordsDialog.svelte';
  import ReferencePicker from './ReferencePicker.svelte';
  import { keepReference, setProject } from './base/references.svelte';
  import { editorUi } from './base/ui.svelte';
  import { t } from '$lib/i18n';
  import LikeThisDialog from '$lib/numberings/LikeThisDialog.svelte';
  import { likeThis } from '$lib/numberings/like.svelte';
  import { nameOf } from '$lib/numberings/names';
  import { putting } from '$lib/numberings/putting.svelte';
  import Asked from '$lib/ui/Asked.svelte';

  /** The project whose texts are written; none, where they are in no project: the snippets of the notebook. */
  let { project }: { project: Project | null } = $props();

  $effect(() => {
    setProject(project);
    return () => {
      setProject(null);
      editorUi.closeAll();
      likeThis.asked = null;
      putting.end();
    };
  });

  const used = $derived(project?.usedReferences() ?? []);

  /** The project keeps a copy of every reference it uses; where there is no project, the library has it. */
  export function keep(id: string) {
    return project ? keepReference(project, id) : Promise.resolve();
  }
</script>

{#if editorUi.picking}
  {#key editorUi.picking}
    <ReferencePicker
      request={{
        ...editorUi.picking,
        onpick: (id) => {
          keep(id);
          editorUi.picking?.onpick(id);
        },
      }}
      {used}
      onclose={(back) => editorUi.closePicker(true, back)}
    />
  {/key}
{/if}

{#if editorUi.pointing && project}
  {#key editorUi.pointing}
    <TargetPicker
      {project}
      request={editorUi.pointing}
      onclose={(cancelled) => editorUi.closeTargets(cancelled)}
    />
  {/key}
{/if}

{#if editorUi.citation}
  {#key editorUi.citation}
    <CitationEditor
      request={editorUi.citation}
      oncite={keep}
      onclose={() => editorUi.closeCitation()}
    />
  {/key}
{/if}

{#if editorUi.wording}
  {#key editorUi.wording}
    <FieldWordsDialog
      request={editorUi.wording}
      onclose={(cancelled) => editorUi.closeWording(cancelled)}
    />
  {/key}
{/if}

{#if likeThis.asked}
  {#key likeThis.asked}
    <LikeThisDialog asked={likeThis.asked} onclose={() => (likeThis.asked = null)} />
  {/key}
{/if}

{#if putting.on}
  <!-- Over all that is in view: numbers are put in the text and on the pages alike. -->
  <div class="placing">
    <Asked
      id="place-numbers"
      words={t('editor-placing', { name: nameOf(putting.on.of), number: putting.next })}
      out={t('common-done')}
      onout={() => putting.end()}
    />
  </div>
{/if}

<style>
  .placing {
    position: fixed;
    inset: 0 0 16px;
    z-index: 40;
    pointer-events: none;
  }
  .placing :global(.asked) {
    pointer-events: auto;
  }
</style>
