<!--
  The reference style of a document, a tab of Document properties: chosen
  among those there are, by how they cite; more of them searched for, and
  one made or changed, each in a window of its own. What is chosen is
  written at once, a step of undo of its own, and the document takes the
  style as this computer has it now, the same style chosen again too
  (record 0183). Where the element says none, its style is that of the
  element over it that says one, else that of its document type.
-->
<script lang="ts">
  import { documents } from '$lib/document/documents.svelte';
  import { t } from '$lib/i18n';
  import type { Project } from '$lib/project/model/project.svelte';
  import Button from '$lib/ui/Button.svelte';
  import { styleChosen } from './held-styles.svelte';
  import NewStyleDialog from './NewStyleDialog.svelte';
  import StyleBrowser from './StyleBrowser.svelte';
  import StyleEditor from './StyleEditor.svelte';
  import { styleGroups } from './choosing';

  interface Props {
    project: Project;
    /** The element whose document it is of. */
    at: string;
  }

  let { project, at }: Props = $props();

  /** What the element says itself; empty where it says nothing. */
  const own = $derived(project.node(at)?.document.style ?? '');
  const inherited = $derived(project.documentOf(at));
  /** The style in use. */
  const style = $derived(documents.choice(project, at).style);
  /** The element over this one that says the style in use, by its name; nothing where none does. */
  const from = $derived.by(() => {
    const who = inherited.from.get('style');
    return who && who !== at ? project.node(who)?.title || t('project-untitled') : null;
  });
  /** The style of the type of the document, which holds where no element says one. */
  const ofType = $derived(documents.typeFormatAtCached(project, at)?.style ?? '');
  /** Whether an element over this one says a style. */
  const overIt = $derived(
    project.pathTo(at).some((id) => id !== at && !!project.node(id)?.document.style),
  );

  let browsing = $state(false);
  let making = $state(false);
  /** The style in the editor, by its id. */
  let editing = $state<string | null>(null);

  /** A style by its name: as the document holds it (record 0183), else as this computer has it. */
  const nameOf = (id: string) => project.styleCopy(id)?.title || documents.style(id)?.title || id;

  function choose(id: string) {
    project.checkpoint();
    project.setDocument(at, { style: id || undefined });
    project.checkpoint();
    void styleChosen(project, id || undefined);
  }
</script>

<label class="row">
  <span class="what">{t('about-section-style')}</span>
  <select
    data-style
    value={own}
    onchange={(e) => {
      const id = e.currentTarget.value;
      if (id !== '…') return choose(id);
      e.currentTarget.value = own;
      browsing = true;
    }}
  >
    <option value=""
      >{overIt
        ? t('languages-map-none')
        : t('about-style-of-type', { name: ofType ? nameOf(ofType) : '' })}</option
    >
    {#each styleGroups() as [name, styles] (name)}
      <optgroup label={name}>
        {#each styles as s (s.id)}<option value={s.id}>{nameOf(s.id)}</option>{/each}
      </optgroup>
    {/each}
    {#if own && !documents.style(own)}
      <option value={own} data-held={project.styleCopy(own) ? '' : undefined}
        >{project.styleCopy(own) ? t('style-held', { name: nameOf(own) }) : own}</option
      >
    {/if}
    <option value="…">{t('about-style-more')}</option>
  </select>
</label>
{#if from}
  <p class="from" data-from>{t('documents-inherited-from', { name: from })} · {nameOf(style)}</p>
{/if}
<div class="actions">
  <Button size="sm" data-edit-style onclick={() => (editing = style)}
    >{t('about-style-change')}</Button
  >
  <Button size="sm" data-new-style onclick={() => (making = true)}>{t('style-new')}</Button>
</div>

{#if browsing}
  <StyleBrowser
    onchoose={(id) => {
      browsing = false;
      choose(id);
    }}
    onnew={() => {
      browsing = false;
      making = true;
    }}
    onclose={() => (browsing = false)}
  />
{/if}
{#if making}
  <NewStyleDialog
    oncreated={(id) => {
      making = false;
      // The document takes the new style, and it opens in the editor.
      choose(id);
      editing = id;
    }}
    onclose={() => (making = false)}
  />
{/if}
{#if editing}
  <StyleEditor
    id={editing}
    xml={documents.style(editing) ? undefined : project.styleCopy(editing)?.xml}
    references={project.usedReferences(at)}
    language={inherited.settings.language}
    onsaved={(id) => {
      editing = null;
      if (id) choose(id);
    }}
    onclose={() => (editing = null)}
  />
{/if}

<style>
  .from {
    margin: 0 0 10px;
    font-size: var(--text-sm);
    color: var(--ink-3);
  }
  .actions {
    display: flex;
    gap: 8px;
    margin-top: 10px;
  }
</style>
