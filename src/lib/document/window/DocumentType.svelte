<!--
  The type of a document, a tab of Document properties: what you are
  writing, the template of its element. The plain document first, alone, as
  what every document is until something else is chosen; then the types in
  their groups; then, as a second step, those of journals, publishers and
  style guides, narrowed to those made for the type in use: not for now
  (`document/publication-types.svelte.ts`), and where one of them is in use it
  stands alone, over all the others. The search finds
  every one that is offered. Under each name stands what the type brings, worked out from
  the type itself (`document/brings.ts`), and nothing that explains; and under the one
  in use the way to what each of its levels and other parts does, which opens
  beside the pages (`pages/levels/`). That one is in
  view as the tab is opened and when it is chosen. Choosing writes at once, as
  a step of undo of its own. Over the list, the types are shown on the pages
  of the document instead, each as a page of it (`pages/choosing/`).
-->
<script lang="ts">
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import BookOpen from '@lucide/svelte/icons/book-open';
  import ExternalLink from '@lucide/svelte/icons/external-link';
  import Search from '@lucide/svelte/icons/search';
  import { tick, untrack } from 'svelte';
  import { openPath } from '$lib/api/documents';
  import type {
    ContentsItem,
    Requirements,
    Template,
    TemplateGroup,
    TemplatePages,
  } from '$lib/api/templates';
  import { t } from '$lib/i18n';
  import { styleName } from '$lib/styles/choosing';
  import { styleChosen } from '$lib/styles/held-styles.svelte';
  import type { Project } from '$lib/project/model/project.svelte';
  import { notifyError } from '$lib/ui/toast.svelte';
  import { limitsBrought, pagesBrought, partsBrought } from '../brings';
  import {
    documents,
    PLAIN_TEMPLATE,
    templateName,
    typeAtCached,
    typesetAt,
  } from '../documents.svelte';
  import { confirm } from '$lib/ui/confirm.svelte';
  import Button from '$lib/ui/Button.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openContextMenu, openMenu } from '$lib/ui/menu.svelte';
  import { ownTypeMenu, type OwnTypeListed } from './own-type-menu';
  import {
    ownTypeNamed,
    renameOwnType,
    saveOwnType,
    typeName,
    type PartsOfType,
  } from '../own-types';
  import OwnTypeNaming from './OwnTypeNaming.svelte';
  import OwnTypeSaving from './OwnTypeSaving.svelte';
  import { chooseOnPages, chooseTypeTold, levelsOnPages } from '$lib/pages';
  import { isOffered, PUBLICATION_GROUPS } from '../publication-types.svelte';
  import { confidenceWords, templateGroupWords, typeDescribed } from '../templates';
  import { takeInType } from '../type-file';

  interface Props {
    project: Project;
    /** The element that a type is chosen for: it is typeset with it from then on. */
    at: string;
    /** Closes Document properties, which keeps its details: a template chosen by a double click is done with. */
    ondone: () => void;
  }

  let { project, at, ondone }: Props = $props();

  /** The groups of what is written, in the order they are offered. */
  const KINDS: readonly TemplateGroup[] = [
    'article',
    'book',
    'fiction',
    'poetry',
    'stage',
    'other',
  ];

  const node = $derived(project.node(at));
  /** What the element says of its own. */
  const own = $derived(node?.document ?? {});
  const inherited = $derived(project.documentOf(at));
  const choice = $derived(documents.choice(project, at));
  /** The element whose document it is in, which is itself where it is typeset: the type in use, its levels and what is saved as a type are of that. */
  const holder = $derived(typesetAt(project, at));

  $effect(() => {
    documents.load();
  });

  /** The type in use, whole, as the document holds it: for where its requirements were found. */
  const template = $derived<Template | null>(typeAtCached(project, at) ?? null);

  /**
   * Where the requirements of the type in use were found, where that is a
   * page one can go to. What a type with no such page says of where it is
   * from is how it was thought out, and is not shown.
   */
  const source = $derived(template?.source?.url ? template.source : undefined);

  // ---- what is offered ----

  /** A template as the chooser lists it: as the application lists it, or as the document holds one the application lacks. */
  interface Listed {
    id: string;
    name: string;
    description: string;
    group: TemplateGroup;
    basedOn?: string;
    /** What a list says of its pages; nothing until it has been told. */
    pages?: TemplatePages;
    contents: ContentsItem[];
    requirements: Requirements;
    ofProject?: boolean;
  }
  /**
   * The types elements of the document hold that this computer lacks:
   * brought by a shared document or a file from a computer
   * that has them, or one of the writer's own from before. They stand first.
   */
  const ofProject = $derived<Listed[]>(
    project
      .heldTypes()
      .filter((held) => !documents.templateSummary(held.type.id))
      .map(({ type, design }) => ({
        id: type.id,
        name: type.name,
        description: type.description,
        group: 'own',
        basedOn: type.basedOn,
        pages: pagesOf(type, documents.shownOf(design ? { design } : {})?.pages),
        contents: type.contents,
        requirements: type.requirements,
        ofProject: true,
      })),
  );
  const pagesOf = ({ style }: Template, pages?: TemplatePages) => pages && { ...pages, style };
  const all = $derived<Listed[]>([...documents.templates, ...ofProject]);

  let query = $state('');
  const q = $derived(query.trim().toLocaleLowerCase());
  const nameOfTemplate = (s: Listed) => templateName(project, s.id) || s.name;
  /** The reference style of the plain document, which a type that names no other of its own follows. */
  const plainStyle = $derived(documents.templateSummary(PLAIN_TEMPLATE)?.pages.style);
  /**
   * What a type brings, a line for each: its parts; how its pages are set,
   * by its design, and how it cites, where it has a style of its own
   * otherwise than the plain document, or is it; and what it requires.
   */
  function brought(s: Listed): string[] {
    const style =
      s.id === PLAIN_TEMPLATE || s.pages?.style !== plainStyle ? s.pages?.style : undefined;
    return [
      partsBrought(s.contents),
      pagesBrought(s.pages, style && documents.style(style) ? styleName(style) : ''),
      limitsBrought(s.requirements),
    ].filter(Boolean);
  }
  /** Whether a template is found by what is searched for: by its name, what is said of it or its group. */
  function fits(s: Listed): boolean {
    if (!q) return true;
    return `${nameOfTemplate(s)}\n${s.name}\n${typeDescribed(s)}\n${templateGroupWords(s.group)}`
      .toLocaleLowerCase()
      .includes(q);
  }

  /** Whether a template is the one named, or made from it: its chain of bases reaches it. */
  function reaches(id: string, base: string): boolean {
    const seen = new Set<string>();
    let at: string | undefined = id;
    while (at && !seen.has(at)) {
      if (at === base) return true;
      seen.add(at);
      at = all.find((s) => s.id === at)?.basedOn;
    }
    return false;
  }

  const inUse = $derived(all.find((s) => s.id === choice.template));
  /** The type in use, where it is none that is offered: the document keeps it, and it is named. */
  const kept = $derived(inUse && !isOffered(inUse) ? inUse : undefined);
  const plain = $derived(all.find((s) => s.id === PLAIN_TEMPLATE));
  const ownTemplates = $derived(all.filter((s) => s.group === 'own' && fits(s)));
  const kindGroups = $derived(
    KINDS.map((group) => ({
      group,
      label: templateGroupWords(group),
      templates: all.filter((s) => s.group === group && fits(s)),
    })).filter((g) => g.templates.length),
  );

  /** The type the second step is narrowed to: the one in use, where it is of those groups; nothing for all. */
  const narrowedTo = $derived(inUse && KINDS.includes(inUse.group) ? inUse.id : null);
  const submissions = $derived(
    all.filter((s) => PUBLICATION_GROUPS.includes(s.group) && isOffered(s)),
  );
  /** Those made for the type in use; while something is searched for, every one that is found. */
  const offered = $derived.by(() => {
    if (q) return submissions.filter(fits);
    if (!narrowedTo) return submissions;
    const made = submissions.filter((s) => reaches(s.id, narrowedTo));
    // Where none is made for it, every one is offered.
    return made.length ? made : submissions;
  });
  const submissionGroups = $derived(
    PUBLICATION_GROUPS.map((group) => ({
      group,
      label: templateGroupWords(group),
      templates: offered.filter((s) => s.group === group),
    })).filter((g) => g.templates.length),
  );
  /** The second step is open where a template of it is in use, while something is searched for, and where the writer opened it. */
  let stepOpened = $state(false);
  const stepOpen = $derived(
    stepOpened || !!q || (!!inUse && PUBLICATION_GROUPS.includes(inUse.group)),
  );
  const nothingFound = $derived(
    !!q &&
      !(kept && fits(kept)) &&
      !ownTemplates.length &&
      !(plain && fits(plain)) &&
      !kindGroups.length &&
      !submissionGroups.length,
  );

  // ---- where it comes from ----

  /** The name of the element over this one that the template is taken from; nothing where it is this element's own, or nobody's. */
  const templateFrom = $derived.by(() => {
    if (own.template) return null;
    const who = inherited.from.get('template');
    if (!who || who === at) return null;
    return nameOf(who);
  });
  const nameOf = (id: string) => project.node(id)?.title || t('project-untitled');

  // ---- choosing ----

  /**
   * Chooses a template for the element, which is then typeset with it and
   * holds it as this computer has it now, in one step of undo; the type it
   * has already is taken anew. What goes with the type it had is told first
   * (`chooseTypeTold`).
   */
  const setTemplate = (id: string) => chooseTypeTold(project, at, id);

  // ---- what is in view ----

  let chooser = $state<HTMLElement>();
  const entryOf = (id: string) =>
    chooser?.querySelector<HTMLElement>(`[data-template="${CSS.escape(id)}"]`);

  // The type in use is in view as the tab is opened: once the types are there.
  let shown = false;
  $effect(() => {
    if (shown || !inUse) return;
    const entry = entryOf(inUse.id);
    if (!entry) return;
    shown = true;
    untrack(() => entry.scrollIntoView({ block: 'nearest' }));
  });

  /**
   * Chooses a type by its row, which stays where it is on the screen, though
   * what the type before it had under it is gone from over it; and what is
   * under it now is in view.
   */
  async function choose(id: string) {
    const top = entryOf(id)?.getBoundingClientRect().top;
    await setTemplate(id);
    await tick();
    const entry = entryOf(id);
    if (!entry || top === undefined || choice.template !== id) return;
    let pane = entry.parentElement;
    while (pane && !/auto|scroll/.test(getComputedStyle(pane).overflowY)) pane = pane.parentElement;
    if (pane) pane.scrollTop += entry.getBoundingClientRect().top - top;
    entry.scrollIntoView({ block: 'nearest' });
  }

  /** Whether the first of two clicks was on a type: the second is then on whatever has come to stand there. */
  let onType = false;

  // ---- types of the writer's own ----

  /** The name asked for: of a type the document is saved as, or of one of the writer's own that is renamed. */
  let naming = $state<{ rename?: OwnTypeListed } | null>(null);

  /**
   * Saves the document as a type of the writer's own by a name, which it then
   * holds; a name one of theirs has asks whether that is replaced. What is
   * said where it cannot be, else nothing; nothing said keeps the name asked.
   */
  async function saveAs(
    name: string,
    parts: PartsOfType,
    description: string,
    numberings: readonly string[],
    elements: readonly string[],
  ): Promise<string | null> {
    const other = ownTypeNamed(name);
    if (other) {
      const replace = await confirm({
        title: t('template-own-replace-title', { name: typeName(name) }),
        message: t('template-own-replace-message'),
        confirm: t('template-own-replace'),
      });
      if (!replace) return '';
    }
    let id: string;
    try {
      const with_ = [parts, description, numberings, elements] as const;
      id = await saveOwnType(project, holder, name, other?.id, ...with_);
    } catch (error) {
      notifyError(t('template-save-failed'), error);
      return '';
    }
    void styleChosen(project);
    // The type it now is stands among the writer's own, at the top: it is brought into view.
    await tick();
    entryOf(id)?.scrollIntoView({ block: 'nearest' });
    return null;
  }

  async function rename(type: OwnTypeListed, name: string): Promise<string | null> {
    try {
      return (await renameOwnType(type.id, name)) ? null : t('template-own-name-taken');
    } catch (error) {
      notifyError(t('template-own-rename-failed'), error);
      return '';
    }
  }

  const menuOf = (s: Listed) =>
    ownTypeMenu({ id: s.id, name: s.name }, { rename: (type) => (naming = { rename: type }) });
</script>

<div class="chooser" bind:this={chooser}>
  <div class="top">
    <div class="search">
      <Search size={14} />
      <input bind:value={query} aria-label={t('chooser-search')} spellcheck="false" />
    </div>
    {#if templateFrom}
      <p class="from" data-from>{t('documents-inherited-from', { name: templateFrom })}</p>
    {/if}
    <div class="save">
      <Button variant="ghost" size="sm" data-save-type onclick={() => (naming = {})}
        >{t('template-own-save')}</Button
      >
    </div>
    <button
      type="button"
      class="link on-pages"
      data-on-pages
      onclick={() => {
        if (chooseOnPages(project, at)) ondone();
      }}><BookOpen size={13} />{t('chooser-on-pages')}</button
    >
  </div>

  <!-- svelte-ignore a11y_interactive_supports_focus -->
  <div
    class="templates"
    role="radiogroup"
    aria-label={t('chooser-title')}
    onclickcapture={(e) => {
      if (e.detail > 1) return;
      onType = !!(e.target as Element).closest('.choose');
    }}
    ondblclick={() => {
      if (onType) ondone();
    }}
  >
    {#if kept && fits(kept)}
      <div class="alone">{@render entry(kept)}</div>
    {/if}
    {#if ownTemplates.length}
      <h4>{templateGroupWords('own')}</h4>
      {#each ownTemplates as s (s.id)}{@render entry(s)}{/each}
    {/if}
    {#if plain && fits(plain)}
      <div class="alone">{@render entry(plain)}</div>
    {/if}
    {#each kindGroups as group (group.group)}
      <h4>{group.label}</h4>
      {#each group.templates as s (s.id)}{@render entry(s)}{/each}
    {/each}

    {#if submissionGroups.length}
      <details
        class="step"
        data-step
        open={stepOpen}
        ontoggle={(e) => (stepOpened = e.currentTarget.open)}
      >
        <summary>{t('chooser-submission')}</summary>
        {#each submissionGroups as group (group.group)}
          <h4>{group.label}</h4>
          {#each group.templates as s (s.id)}{@render entry(s)}{/each}
        {/each}
      </details>
    {/if}

    {#if nothingFound}
      <p class="hint">{t('chooser-none-found')}</p>
    {/if}
    <!-- A type given as a file, which is then among the writer's own, first in the list. -->
    <button type="button" class="link take-in" data-take-in onclick={() => void takeInType()}
      >{t('type-file-take-in')}</button
    >
  </div>
</div>

{#snippet entry(s: Listed)}
  {@const chosen = s.id === choice.template}
  {@const mine = s.group === 'own' && !s.ofProject}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="template"
    class:chosen
    class:mine
    data-template={s.id}
    oncontextmenu={mine ? (e) => openContextMenu(e, menuOf(s)) : undefined}
  >
    {#if mine}
      <span class="more">
        <IconButton
          label={t('template-own-menu')}
          size="sm"
          data-type-menu
          onclick={(e) => openMenu(e.currentTarget, menuOf(s))}><Ellipsis size={14} /></IconButton
        >
      </span>
    {/if}
    <button
      type="button"
      class="choose"
      role="radio"
      aria-checked={chosen}
      onclick={(e) => {
        if (e.detail < 2) void choose(s.id);
      }}
    >
      <span class="name">{nameOfTemplate(s)}</span>
      {#if typeDescribed(s)}<span class="description" data-described>{typeDescribed(s)}</span>{/if}
      {#each brought(s) as line, i (i)}<span class="description" data-brings>{line}</span>{/each}
      {#if s.ofProject}<span class="description">{t('chooser-of-project')}</span>{/if}
    </button>
    {#if chosen}
      <button
        type="button"
        class="link levels"
        data-levels-and-parts
        onclick={() => {
          if (levelsOnPages(project, holder)) ondone();
        }}>{t('chooser-levels')}</button
      >
    {/if}
    {#if chosen && template && template.id === s.id && source}
      <div class="about">
        <p class="selectable" data-source>
          <button
            type="button"
            class="link"
            onclick={() =>
              openPath(source.url).catch((e) => notifyError(t('common-link-open-failed'), e))}
            >{t('about-layout-source', { name: source.name })}
            <ExternalLink size={11} /></button
          >
        </p>
        <p class="read">
          {#if source.checked}{t('format-source-read', { date: source.checked })}{/if}
          {confidenceWords(source.confidence)}
        </p>
      </div>
    {/if}
  </div>
{/snippet}

{#if naming?.rename}
  {@const renamed = naming.rename}
  <OwnTypeNaming
    title={t('template-own-rename-title')}
    action={t('common-rename')}
    name={renamed.name}
    ondone={(name) => rename(renamed, name)}
    onclose={() => (naming = null)}
  />
{:else if naming}
  <OwnTypeSaving
    {project}
    at={holder}
    name={template?.group === 'own' ? template.name : ''}
    description={template?.group === 'own' ? template.description : ''}
    ondone={saveAs}
    onclose={() => (naming = null)}
  />
{/if}

<style>
  .chooser {
    display: flex;
    flex-direction: column;
  }
  /* The search stays at the top of the window while the types pass under it: over what the window has of its own above them, 18 px. */
  .top {
    position: sticky;
    top: -18px;
    z-index: 1;
    margin-top: -8px;
    padding: 8px 0 6px;
    background: var(--paper-raised);
  }
  .templates {
    padding: 4px 0 12px;
  }
  .from {
    margin: 8px 0 0;
    font-size: var(--text-sm);
    color: var(--ink-3);
  }
  .search {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 32px;
    padding: 0 10px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    color: var(--ink-3);
  }
  .search:focus-within {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--focus-ring);
  }
  .chooser .search input {
    flex: 1;
    min-width: 0;
    height: auto;
    padding: 0;
    border: none;
    background: transparent;
    box-shadow: none;
  }
  h4 {
    margin: 16px 0 4px 10px;
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--ink-4);
  }
  .alone {
    margin-top: 8px;
  }
  .template {
    position: relative;
    scroll-margin: 56px 0 16px;
    border-radius: var(--radius-m);
  }
  .mine .choose {
    padding-right: 36px;
  }
  .more {
    position: absolute;
    top: 4px;
    right: 4px;
    z-index: 1;
  }
  .save {
    display: flex;
    justify-content: flex-end;
    margin-top: 6px;
  }
  .template.chosen {
    background: var(--accent-soft);
  }
  .choose {
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: 100%;
    padding: 7px 10px;
    border: none;
    border-radius: var(--radius-m);
    background: transparent;
    text-align: left;
    cursor: pointer;
  }
  .choose:hover {
    background: var(--paper-hover);
  }
  .chosen .choose {
    color: var(--accent-strong);
  }
  .choose .name {
    font-weight: 500;
  }
  .choose .description {
    font-size: var(--text-sm);
    color: var(--ink-3);
    line-height: 1.4;
  }
  .about {
    padding: 2px 10px 10px;
    font-size: var(--text-sm);
    color: var(--ink-2);
    line-height: 1.5;
  }
  .about p {
    margin: 0 0 2px;
  }
  .about .read {
    color: var(--ink-3);
  }
  .step {
    margin-top: 18px;
    border-top: 1px solid var(--line);
    padding-top: 10px;
  }
  .step summary {
    padding: 6px 10px;
    border-radius: var(--radius-s);
    font-weight: 500;
    color: var(--ink-2);
    cursor: pointer;
  }
  .step summary:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .hint {
    margin: 4px 10px 0;
    font-size: var(--text-sm);
    color: var(--ink-3);
    line-height: 1.45;
  }
  .link {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    max-width: 100%;
    padding: 0;
    border: none;
    background: transparent;
    color: var(--accent-strong);
    font-size: var(--text-sm);
    text-align: left;
    overflow-wrap: anywhere;
    cursor: pointer;
  }
  .link:hover {
    text-decoration: underline;
  }
  .on-pages {
    margin-top: 8px;
  }
  .levels {
    margin: 0 10px 10px;
  }
  .take-in {
    margin: 14px 10px 0;
  }
</style>
