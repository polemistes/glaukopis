<!--
  What a document requires: its limits, from how many words or lines a
  quotation is to be set off, whether it is to be anonymous, and a note on
  all that, as its type has them, or as the document says otherwise, which is written
  at once, a step of undo of its own. What is set to what holds without a
  word of the element's own is not said: the element then follows it.
-->
<script lang="ts">
  import { t } from '$lib/i18n';
  import type { Project } from '$lib/project/model/project.svelte';
  import {
    LIMITS,
    QUOTED,
    withRequired,
    type Limit,
    type Quoted,
    type Required,
    type RequirementChanges,
  } from '$lib/project/model/composition';
  import { templateUsedCached } from '../documents.svelte';

  interface Props {
    project: Project;
    /** The element whose document it is. */
    at: string;
  }

  let { project, at }: Props = $props();

  /** What is required as the document is used. */
  const used = $derived(templateUsedCached(project, at)?.requirements);
  /** What would be where the element said nothing: what the elements over it say, over the type. */
  const unsaid = $derived.by(() => {
    const over = project.pathTo(at).at(-2);
    return templateUsedCached(project, at, over ? project.compositionOf(over).changes : {})
      ?.requirements;
  });

  const words: Record<Limit, () => string> = {
    words: () => t('about-limit-words'),
    abstractWords: () => t('about-limit-abstract-words'),
    keywords: () => t('about-limit-keywords'),
  };
  /** How far a limit goes, and by what step. */
  const range: Record<Limit, { max: number; step: number }> = {
    words: { max: 1000000, step: 500 },
    abstractWords: { max: 5000, step: 10 },
    keywords: { max: 50, step: 1 },
  };

  function set<K extends Required>(which: K, value: RequirementChanges[K]) {
    // A note that is not there is said as nothing written, and notes that are not counted as not.
    const none = which === 'note' ? '' : which === 'withNotes' ? false : null;
    const said = value === (unsaid?.[which] ?? none) ? undefined : value;
    const composition = withRequired(project.node(at)?.document.composition, which, said);
    project.checkpoint();
    project.setDocument(at, { composition });
    project.checkpoint();
  }

  /** A limit from its field: a whole number, empty or nought for none; what can be no limit is not written. */
  function setLimit(limit: Limit | Quoted, field: HTMLInputElement) {
    const count = Number(field.value.trim());
    if (!Number.isFinite(count) || count < 0) {
      field.value = String(used?.[limit] ?? '');
      return;
    }
    const most = Math.round(count) || null;
    field.value = most === null ? '' : String(most);
    set(limit, most);
  }
</script>

{#if used}
  {#each LIMITS as limit (limit)}
    <label class="row">
      <span class="what">{words[limit]()}</span>
      <span class="with-unit">
        <input
          class="short"
          type="number"
          min="0"
          max={range[limit].max}
          step={range[limit].step}
          data-limit={limit}
          value={used[limit] ?? ''}
          onchange={(e) => setLimit(limit, e.currentTarget)}
        />
        <em>{used[limit] ? '' : t('template-no-limit')}</em>
      </span>
    </label>
    {#if limit === 'words'}
      <label class="row check" class:waits={!used.words}>
        <span class="what">{t('about-limit-with-notes')}</span>
        <input
          type="checkbox"
          data-limit="withNotes"
          disabled={!used.words}
          checked={!!used.words && !!used.withNotes}
          onchange={(e) => set('withNotes', e.currentTarget.checked)}
        />
      </label>
    {/if}
  {/each}
  <div class="row two">
    <span class="what">{t('about-quoted-from')}</span>
    <span class="both">
      {#each QUOTED as quoted (quoted)}
        <label class="with-unit">
          <input
            class="short"
            type="number"
            min="0"
            max="1000"
            step="1"
            data-limit={quoted}
            value={used[quoted] ?? ''}
            onchange={(e) => setLimit(quoted, e.currentTarget)}
          />
          <em>{t(quoted === 'quoteWords' ? 'about-quoted-words' : 'about-quoted-lines')}</em>
        </label>
      {/each}
    </span>
  </div>
  <label class="row check">
    <span class="what">{t('template-requirement-anonymity')}</span>
    <input
      type="checkbox"
      data-limit="anonymous"
      checked={used.anonymous}
      onchange={(e) => set('anonymous', e.currentTarget.checked)}
    />
  </label>
  <label class="note">
    <span>{t('about-requirement-note')}</span>
    <textarea
      rows="3"
      data-limit="note"
      value={used.note}
      onchange={(e) => set('note', e.currentTarget.value.trim())}></textarea>
  </label>
{/if}

<style>
  /* A number and its unit twice, beside one another. */
  .row.two {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .both {
    display: flex;
    gap: 14px;
  }
  .note {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: 6px;
  }
  textarea {
    resize: vertical;
  }
  em {
    font-style: normal;
    color: var(--ink-4);
  }
</style>
