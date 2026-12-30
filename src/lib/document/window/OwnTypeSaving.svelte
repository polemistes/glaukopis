<!--
  Saves the document as a type of the writer's own: its name, a few words about
  it, which stand where types are chosen, the levels it has, the other parts
  that come with it, each with a check, those the document has checked and in
  the order they stand, those its type has and it has not unchecked, the
  numberings of its text, those that hold checked, the elements that its boxes show and that are not
  the type's yet, those that are there for boxes checked, and what its pages are.
  Whoever chooses the type has these parts under Other parts with Add. Nothing
  is asked of requirements.
-->
<script lang="ts">
  import { numbering } from '$lib/figures/numbering.svelte';
  import { t } from '$lib/i18n';
  import { namesOf } from '$lib/numberings/names';
  import { levelsAt } from '../levels';
  import type { Project } from '$lib/project/model/project.svelte';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import TextField from '$lib/ui/TextField.svelte';
  import { pagesBrought } from '../brings';
  import { documents } from '../documents.svelte';
  import { elementsOffered, numberingsForType, partsForType, type PartsOfType } from '../own-types';

  interface Props {
    project: Project;
    /** The element whose document is saved. */
    at: string;
    /** The name the field begins with. */
    name?: string;
    /** What is written about it to begin with. */
    description?: string;
    /** Saves it: what is said where it cannot be, else nothing, and the dialog closes. */
    ondone: (
      name: string,
      parts: PartsOfType,
      description: string,
      numberings: readonly string[],
      elements: readonly string[],
    ) => Promise<string | null>;
    onclose: () => void;
  }

  let { project, at, name = '', description = '', ondone, onclose }: Props = $props();

  // svelte-ignore state_referenced_locally
  let value = $state(name);
  // svelte-ignore state_referenced_locally
  let about = $state(description);
  let error = $state<string | null>(null);
  let busy = $state(false);

  const levels = $derived(levelsAt(project, at).levels.map((level) => level.called));
  // What the document has as the dialog opens: the checks are the writer's from then on.
  // svelte-ignore state_referenced_locally
  const offered = partsForType(project, at, numbering.of(project, at).is);
  let checked = $state<Record<string, boolean>>(
    Object.fromEntries(offered.parts.map((part) => [part.id, part.has])),
  );
  // svelte-ignore state_referenced_locally
  const numberings = numberingsForType(project, at);
  const called = namesOf(numberings.map(({ of }) => of));
  let taken = $state<Record<string, boolean>>(
    Object.fromEntries(numberings.map(({ of, holds }) => [of.id, holds])),
  );
  // svelte-ignore state_referenced_locally
  const elements = elementsOffered(project, at);
  let boxed = $state<Record<string, boolean>>(
    Object.fromEntries(elements.map(({ id, isForBoxes }) => [id, isForBoxes])),
  );
  const pages = $derived(pagesBrought(documents.shownAt(project, at)?.pages));

  async function done() {
    if (busy || !value.trim()) return;
    busy = true;
    try {
      const parts = offered.order.filter((id) => id === 'body' || checked[id]);
      const numbered = numberings.flatMap(({ of }) => (taken[of.id] ? [of.id] : []));
      const kept = elements.flatMap(({ id }) => (boxed[id] ? [id] : []));
      error = await ondone(value, parts, about, numbered, kept);
      if (error === null) onclose();
    } finally {
      busy = false;
    }
  }
</script>

<Dialog open title={t('template-own-save-title')} width={500} {onclose}>
  <form
    class="saving"
    data-type-naming
    onsubmit={(e) => {
      e.preventDefault();
      void done();
    }}
  >
    <TextField
      bind:value
      label={t('template-own-name')}
      size="lg"
      {error}
      data-autofocus
      oninput={() => (error = null)}
    />
    <TextField bind:value={about} label={t('template-own-description')} data-type-description />
    {#if levels.length}
      <section data-type-levels>
        <h3>{t('template-own-levels')}</h3>
        <p>{levels.join(', ')}</p>
      </section>
    {/if}
    {#if offered.parts.length}
      <section>
        <h3>{t('template-own-parts')}</h3>
        <div class="parts">
          {#each offered.parts as part (part.id)}
            <label data-type-part={part.id}>
              <input type="checkbox" bind:checked={checked[part.id]} />
              {part.called}
            </label>
          {/each}
        </div>
      </section>
    {/if}
    {#if numberings.length}
      <section>
        <h3>{t('numberings-title')}</h3>
        <div class="parts">
          {#each numberings as { of } (of.id)}
            <label data-type-numbering={of.id}>
              <input type="checkbox" bind:checked={taken[of.id]} />
              {called.get(of.id)}
            </label>
          {/each}
        </div>
      </section>
    {/if}
    {#if elements.length}
      <section>
        <h3>{t('template-own-elements')}</h3>
        <div class="parts">
          {#each elements as { id } (id)}
            <label data-type-element={id}>
              <input type="checkbox" bind:checked={boxed[id]} />
              <span class="truncate">{project.node(id)?.title || t('project-untitled')}</span>
            </label>
          {/each}
        </div>
      </section>
    {/if}
    {#if pages}
      <section>
        <h3>{t('template-own-pages-head')}</h3>
        <p>{t('template-own-pages', { pages })}</p>
      </section>
    {/if}
  </form>
  {#snippet footer()}
    <Button variant="ghost" onclick={onclose}>{t('common-cancel')}</Button>
    <Button
      variant="primary"
      disabled={busy || !value.trim()}
      data-type-save
      onclick={() => void done()}
    >
      {t('template-own-save-action')}
    </Button>
  {/snippet}
</Dialog>

<style>
  .saving {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  h3 {
    margin: 0 0 4px;
    color: var(--ink-3);
    font-size: var(--text-sm);
    font-weight: 600;
  }
  p {
    margin: 0;
    color: var(--ink-2);
  }
  /* In two columns, read down: the order is that of the document. */
  .parts {
    columns: 2;
    column-gap: 28px;
  }
  label {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 26px;
    break-inside: avoid;
    cursor: pointer;
  }
  input {
    width: 15px;
    height: 15px;
    margin: 0;
    accent-color: var(--accent);
  }
</style>
