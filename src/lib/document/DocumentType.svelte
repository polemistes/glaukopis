<!--
  The type of a document, a tab of Document properties: what you are
  writing, the template of its element. The plain document first, alone, as
  what every document is until something else is chosen; then the types in
  their groups; then, as a second step, those of journals, publishers and
  style guides, narrowed to those made for the type in use. The search finds
  every one. Under each name stands what the type brings, worked out from
  the type itself (`brings.ts`), and nothing that explains; and under the one
  in use what the document has of it (`InDocument.svelte`). That one is in
  view as the tab is opened and when it is chosen. Choosing writes at once, as
  a step of undo of its own.
-->
<script lang="ts">
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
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
  import { has, t } from '$lib/i18n';
  import { styleName } from '$lib/styles/choosing';
  import { styleChosen } from '$lib/styles/held-styles.svelte';
  import type { Project } from '$lib/project/model/project.svelte';
  import { PROJECT } from '$lib/project/model/types';
  import { notifyError } from '$lib/ui/toast.svelte';
  import { limitsBrought, pagesBrought, partsBrought } from './brings';
  import {
    documents,
    holderOf,
    PLAIN_TEMPLATE,
    templateName,
    typeAtCached,
    usualType,
  } from './documents.svelte';
  import { changesTold } from '$lib/pages/changes-told';
  import { confirm } from '$lib/ui/confirm.svelte';
  import Button from '$lib/ui/Button.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openContextMenu, openMenu } from '$lib/ui/menu.svelte';
  import { ownTypeMenu, type OwnTypeListed } from './own-type-menu';
  import { ownTypeNamed, renameOwnType, saveOwnType, typeName } from './own-types';
  import OwnTypeNaming from './OwnTypeNaming.svelte';
  import { chooseType, goesWith } from './held-types.svelte';
  import { idleWith } from './idle';
  import InDocument from './InDocument.svelte';
  import { partsOfType } from './stands';
  import { confidenceWords, templateGroupWords, typeSaid } from './templates';

  interface Props {
    project: Project;
    /** The element whose document is chosen for: it and what is under it. */
    at: string;
    /** Closes Document properties: a template chosen by a double click is done with. */
    onclose: () => void;
  }

  let { project, at, onclose }: Props = $props();

  /** The groups of what is written, in the order they are offered. */
  const KINDS: readonly TemplateGroup[] = [
    'article',
    'book',
    'fiction',
    'poetry',
    'stage',
    'other',
  ];
  /** Whom a document is written for: the second step. */
  const SUBMISSION: readonly TemplateGroup[] = ['journal', 'publisher', 'style-guide'];

  const node = $derived(project.node(at));
  /** What the element says of its own. */
  const own = $derived(node?.document ?? {});
  const inherited = $derived(project.documentOf(at));
  const choice = $derived(documents.choice(project, at));

  $effect(() => {
    documents.load();
  });

  /** The type in use, whole, as the document holds it: for where its requirements were found. */
  const template = $derived<Template | null>(typeAtCached(project, at) ?? null);

  /**
   * Whether the type is the element's own: one that is taken from an element
   * over it is of that document, which has the parts of it.
   */
  const ofItsOwn = $derived(holderOf(project, at).holder === at);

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
   * The types elements of the document hold that this computer lacks
   * (record 0184): brought by a shared document or a file from a computer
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
  /**
   * What is said of a type in words: of one that came with the application,
   * what the interface says of it, which is little (`template-described-<id>`);
   * of another, what it says itself.
   */
  function described(s: Listed): string {
    if (s.ofProject) return s.description;
    return has(`template-described-${s.id}`) ? t(`template-described-${s.id}`) : '';
  }
  /** The reference style of the plain document, which a type that names no other of its own follows. */
  const plainStyle = $derived(documents.templateSummary(PLAIN_TEMPLATE)?.pages.style);
  /**
   * What a type brings, a line for each: its parts; how its pages are set,
   * by its design, and how it cites, where it has a style of its own
   * otherwise than the plain document, or is it; and what it requires. The
   * parts of the one in use stand under it, with what the document has.
   */
  function brought(s: Listed, listed: boolean): string[] {
    const style =
      s.id === PLAIN_TEMPLATE || s.pages?.style !== plainStyle ? s.pages?.style : undefined;
    return [
      listed ? '' : partsBrought(s.contents),
      pagesBrought(s.pages, style && documents.style(style) ? styleName(style) : ''),
      limitsBrought(s.requirements),
    ].filter(Boolean);
  }
  /** Whether a template is found by what is searched for: by its name, what is said of it or its group. */
  function fits(s: Listed): boolean {
    if (!q) return true;
    return `${nameOfTemplate(s)}\n${s.name}\n${described(s)}\n${templateGroupWords(s.group)}`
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
  const submissions = $derived(all.filter((s) => SUBMISSION.includes(s.group)));
  /** Those made for the type in use; while something is searched for, every one that is found. */
  const offered = $derived.by(() => {
    if (q) return submissions.filter(fits);
    if (!narrowedTo) return submissions;
    const made = submissions.filter((s) => reaches(s.id, narrowedTo));
    // Where none is made for it, every one is offered.
    return made.length ? made : submissions;
  });
  const submissionGroups = $derived(
    SUBMISSION.map((group) => ({
      group,
      label: templateGroupWords(group),
      templates: offered.filter((s) => s.group === group),
    })).filter((g) => g.templates.length),
  );
  /** The second step is open where a template of it is in use, while something is searched for, and where the writer opened it. */
  let stepOpened = $state(false);
  const stepOpen = $derived(stepOpened || !!q || (!!inUse && SUBMISSION.includes(inUse.group)));
  const nothingFound = $derived(
    !!q &&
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
  /** The nearest element over this one that chooses a template itself, whatever this one says; nothing where none does. */
  function over(): string | null {
    const way = project.pathTo(at).filter((id) => id !== at);
    return (
      [...way].reverse().find((id) => project.node(id)?.document.template !== undefined) ?? null
    );
  }
  const nameOf = (id: string) => project.node(id)?.title || t('project-untitled');
  /**
   * What the document is where its element says nothing of its own: what
   * the nearest element over it chooses, else what the top holds, else the
   * usual.
   */
  function unsaid(): string {
    const setter = over();
    return (
      (setter && project.node(setter)?.document.template) ||
      project.node(PROJECT)?.heldType?.type.id ||
      usualType()
    );
  }

  // ---- choosing ----

  /**
   * Chooses a template for the element, which the document then holds as
   * this computer has it now (record 0184), in one step of undo; the type it
   * has already is taken anew. Choosing what the document is without a
   * choice of the element's own, the type of the element over it, leaves the
   * element saying nothing: it is that type, and follows it. Where what was
   * adjusted for the whole document goes with the type it had, or something
   * that was adjusted in an element is of nothing that the new one has, the
   * writer is told what that is, and asked.
   */
  async function setTemplate(id: string) {
    const said = typeSaid(id, own.template, unsaid());
    const goes = changesTold(project, goesWith(project, at, id, said));
    const idle = [...(await idleWith(project, at, id, said))].map(([element, changes]) =>
      t('pages-type-idle-in', {
        name: nameOf(element),
        what: changesTold(project, changes).join('; '),
      }),
    );
    if (goes.length || idle.length) {
      const name = templateName(project, id) || (all.find((s) => s.id === id)?.name ?? id);
      const message = [
        ...(goes.length ? [t('pages-type-goes'), goes.join('\n')] : []),
        ...(idle.length ? [t('pages-type-idle'), idle.join('\n')] : []),
        t(idle.length ? 'pages-type-rest-stays' : 'pages-type-stays'),
      ].join('\n\n');
      const title = t('pages-type-title', { name });
      if (!(await confirm({ title, message, confirm: t('pages-type-choose') }))) return;
    }
    try {
      await chooseType(project, at, id, said);
    } catch (error) {
      notifyError(t('template-save-failed'), error);
      return;
    }
    // The style of the type is the document's, and one no longer named goes (record 0183).
    void styleChosen(project);
  }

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
  async function saveAs(name: string): Promise<string | null> {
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
      id = await saveOwnType(project, at, name, other?.id);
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
      if (onType) onclose();
    }}
  >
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
  </div>
</div>

{#snippet entry(s: Listed)}
  {@const chosen = s.id === choice.template}
  {@const held = chosen && ofItsOwn && template?.id === s.id ? template : null}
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
      {#if described(s)}<span class="description">{described(s)}</span>{/if}
      {#each brought(s, !!held && partsOfType(project, at, held).length > 0) as line, i (i)}<span
          class="description"
          data-brings>{line}</span
        >{/each}
      {#if s.ofProject}<span class="description">{t('chooser-of-project')}</span>{/if}
    </button>
    {#if held}
      <InDocument {project} {at} type={held} />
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

{#if naming}
  {@const renamed = naming.rename}
  <OwnTypeNaming
    title={renamed ? t('template-own-rename-title') : t('template-own-save-title')}
    action={renamed ? t('common-rename') : t('template-own-save-action')}
    name={renamed ? renamed.name : template?.group === 'own' ? template.name : ''}
    ondone={(name) => (renamed ? rename(renamed, name) : saveAs(name))}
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
</style>
