<script lang="ts">
  /**
   * The parts of a document, a section of Look (ADR 0118): the kinds of part
   * that stand in the document, each with its elements, which go to them,
   * and one way to add a part, from a list of every part there is. Nothing
   * is turned on here and nothing is placed: a part is an element, printed
   * where it stands in the tree, and what Glaukopis makes itself, a title
   * page, a table of contents, a bibliography, is there where an element of
   * its kind is. A document with no part lists none. Then what the type
   * requires. Only the body of the section: its heading and its place are
   * Look's.
   *
   * What is required is changed for the document, as a change to its look
   * is: written as the element's own changes over the type
   * (`DocumentSettings.composition`), which the elements under it inherit,
   * each a step of undo of its own.
   *
   * While a type of the writer's own is edited, the list is the parts the
   * type suggests: each can be taken out of it, and Put into… puts one into
   * it (`type-parts.ts`), saved to the type at once. Add a part still adds
   * an element to the document.
   */
  import type { Snippet } from 'svelte';
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import Plus from '@lucide/svelte/icons/plus';
  import X from '@lucide/svelte/icons/x';
  import type { Template } from '$lib/api/templates';
  import {
    LIMITS,
    suggestedParts,
    type CompositionPath,
    type Limit,
  } from '$lib/document/composition';
  import { partsInDocument } from '$lib/document/stands';
  import { documentWord, t } from '$lib/i18n';
  import { documents } from '$lib/preview/documents.svelte';
  import type { Project } from '$lib/project/model/project.svelte';
  import {
    PARTS,
    isDoubled,
    partOf,
    partsMenu,
    placeWords,
    type PartSpec as PartKind,
  } from '$lib/project/parts';
  import Button from '$lib/ui/Button.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import type { Provenance } from '$lib/ui/settings/rows';
  import { notifyError } from '$lib/ui/toast.svelte';
  import { Composition } from './composition.svelte';
  import { changeOwnType } from './to-type';
  import { withoutPart, withPart } from './type-parts';
  import { requiresAny } from './has';

  interface Props {
    project: Project;
    /** The element whose document it is. */
    at: string;
    /** Shows an element in the text: one of a kind, from its line here. */
    ongo: (element: string) => void;
    /** The type of the writer's own being edited, whose parts are listed and changed; nothing otherwise. */
    editing?: Template | null;
    /** Whether Look shows every part: the requirements are shown though nothing is required (record 0140). */
    everything?: boolean;
    /** How a kind of part looks, in the one form: shown under each kind the document has. */
    look?: Snippet<[string]>;
  }

  let { project, at, ongo, editing = null, everything = false, look }: Props = $props();

  $effect(() => {
    documents.load();
  });

  // What the document requires, read and changed over what its type requires.
  const c = new Composition(
    () => project,
    () => at,
  );
  const used = $derived(c.used);
  const set = (path: CompositionPath, value: unknown, left: unknown) => c.set(path, value, left);
  const from = (path: CompositionPath): Provenance | null => c.from(path);
  const given = $derived(c.given);
  /** The name of an element. */
  const nameOf = (id: string) => project.node(id)?.title || t('project-untitled');

  // ---- the parts ----

  /**
   * The elements that stand in the document, of each kind, wherever they
   * stand under this element: the kind itself, or a kind of the project
   * based on it. The tree is walked once for all the kinds, and again only
   * when its shape, a kind or what is printed changes: never for a word
   * typed (`partsInDocument`). The names are read row by row.
   */
  const partsOf = $derived(partsInDocument(project, at));
  /**
   * The kinds listed: those that stand in the document, in the order their
   * first element stands in the tree. While the type is edited, what it
   * suggests instead: the list is the type's.
   */
  const listed = $derived.by<PartKind[]>(() => {
    if (!used) return [];
    const ids = editing ? suggestedParts(editing) : [...partsOf.keys()];
    return ids.flatMap((id) => {
      const kind = partOf(project, id);
      return kind ? [kind] : [];
    });
  });
  /** The kinds of the catalogue that the type being edited does not suggest: offered under Put into. */
  const others = $derived(PARTS.filter((k) => !listed.some((l) => l.id === k.id)));
  /** The element an element stands under, where that is not the one in view. */
  const underName = (element: string) => {
    const parent = project.tree().parent.get(element);
    return parent && parent !== at ? nameOf(parent) : null;
  };

  /**
   * What an element of a kind is first named. Where its name is printed over
   * what Glaukopis makes, the word the document would have had there, in
   * the language of the document; else the name of the kind.
   */
  function firstName(kind: PartKind): string {
    const language = project.documentOf(at).settings.language;
    const layout = documents.formatForCached(project, at);
    if (kind.id === 'contents') return documentWord(language, 'Contents');
    if (kind.id === 'bibliography' && layout?.bibliography.title.trim())
      return documentWord(language, layout.bibliography.title.trim());
    if (kind.id === 'list-of-figures' && layout?.figures.endTitle.trim())
      return documentWord(language, layout.figures.endTitle.trim());
    if (kind.id === 'list-of-tables' && layout?.tables.endTitle.trim())
      return documentWord(language, layout.tables.endTitle.trim());
    return kind.label();
  }

  /**
   * Adds an element of a kind under this one, last among its children: it
   * is printed where it stands, and it is the writer who moves it.
   */
  function addPart(kind: PartKind) {
    project.checkpoint();
    const id = project.addChild(at, { title: firstName(kind) });
    if (id) project.setKind([id], kind.id);
    project.checkpoint();
  }

  /** Saves the type being edited with a part taken out of what it suggests, or put in. */
  async function changeParts(parts: Pick<Template, 'contents' | 'kinds'>) {
    if (!editing) return;
    try {
      await changeOwnType(project, at, editing.id, parts);
    } catch (e) {
      notifyError(t('template-save-failed'), e);
    }
  }

  /** Every part there is, the type's first: none leaves the list by standing in the document. */
  function addAPart(event: MouseEvent) {
    if (!used) return;
    const items = partsMenu(suggestedParts(editing ?? used), (kind) => ({
      label: kind.label(),
      action: () => addPart(kind),
    }));
    openMenu(event.currentTarget as HTMLElement, items, { align: 'start' });
  }

  /** The parts the type being edited does not suggest: one chosen is put into the type. */
  function putInto(event: MouseEvent) {
    const type = editing;
    if (!type) return;
    const items: MenuItem[] = others.map((kind) => ({
      label: kind.label(),
      action: () => void changeParts(withPart(type, kind.id)),
    }));
    openMenu(event.currentTarget as HTMLElement, items, { align: 'start' });
  }

  // ---- what is required ----

  const limitWords: Record<Limit, () => string> = {
    words: () => t('look-contents-limit-words'),
    abstractWords: () => t('look-contents-limit-abstract-words'),
    keywords: () => t('look-contents-limit-keywords'),
  };
  /** How far a limit goes, and by what step, as the template editor has them. */
  const limitRange: Record<Limit, { max: number; step: number }> = {
    words: { max: 1000000, step: 500 },
    abstractWords: { max: 5000, step: 10 },
    keywords: { max: 50, step: 1 },
  };

  /**
   * Sets a limit from its field: a whole number, empty or nought for none.
   * What cannot be a limit is not written, and the field shows what is; what
   * is written, the field shows as it is written.
   */
  function setLimit(limit: Limit, field: HTMLInputElement) {
    const typed = field.value.trim();
    const count = typed === '' ? 0 : Number(typed);
    if (!Number.isFinite(count) || count < 0) {
      field.value = String(used?.requirements[limit] ?? '');
      return;
    }
    const most = Math.round(count) || null;
    field.value = most === null ? '' : String(most);
    set(`requirements.${limit}`, most, given?.requirements[limit] ?? null);
  }

  function setAnonymous(on: boolean) {
    set('requirements.anonymous', on, given?.requirements.anonymous ?? false);
  }
</script>

{#snippet fromLine(path: CompositionPath)}
  {@const said = from(path)}
  {#if said}
    <p class="from" data-from>
      {said.words}{#if said.again}{' · '}<button
          type="button"
          class="again"
          onclick={said.again.take}>{said.again.label}</button
        >{/if}
    </p>
  {/if}
{/snippet}

{#if used}
  {@const u = used}
  {#each listed as kind (kind.id)}
    {@const elements = partsOf.get(kind.id) ?? []}
    {@const where =
      kind.place === 'cover' || kind.place === 'none' ? placeWords(kind.place, true) : null}
    <div class="place" data-kind={kind.id}>
      <div class="place-head">
        <strong>{kind.label()}</strong>
        <span class="where">{where ?? ''}</span>
        {#if editing}
          {@const type = editing}
          <IconButton
            size="sm"
            data-take-out={kind.id}
            label={t('look-parts-take-out', { name: type.name })}
            onclick={() => void changeParts(withoutPart(type, kind.id))}><X size={14} /></IconButton
          >
        {/if}
      </div>
      {#each elements as element (element)}
        {@const stands = underName(element)}
        <button type="button" class="element" data-element={element} onclick={() => ongo(element)}>
          <span class="truncate">{nameOf(element)}</span>
          {#if stands}
            <span class="under" data-under>{stands}</span>
          {/if}
          {#if kind.one && isDoubled(project, element)}
            <span class="doubled">{t('look-contents-kinds-doubled')}</span>
          {/if}
          <ArrowRight size={13} />
        </button>
      {/each}
      <!-- How a part looks, where an element of its kind stands: the title page as the others (record 0181). -->
      {#if look && elements.length}
        <details class="look" data-part-look={kind.id}>
          <summary>{t('look-parts-look')}</summary>
          {@render look(kind.id)}
        </details>
      {/if}
    </div>
  {/each}
  <div class="adding">
    <Button size="sm" data-add-part onclick={addAPart}>
      {#snippet icon()}<Plus size={13} />{/snippet}
      {t('look-parts-add-a-part')}
    </Button>
    {#if editing && others.length}
      <Button size="sm" data-make-another onclick={putInto}>
        {#snippet icon()}<Plus size={13} />{/snippet}
        {t('look-parts-put-into', { name: editing.name })}
      </Button>
    {/if}
  </div>

  {#if everything || requiresAny(u.requirements) || requiresAny(given?.requirements)}
    <h4>{t('look-type-requirements')}</h4>
    {#each LIMITS as limit (limit)}
      {@const count = u.requirements[limit]}
      <label class="row">
        <span class="what">{limitWords[limit]()}</span>
        <span class="with-unit">
          <input
            class="short"
            type="number"
            min="0"
            max={limitRange[limit].max}
            step={limitRange[limit].step}
            data-requirement={limit}
            value={count ?? ''}
            onchange={(e) => setLimit(limit, e.currentTarget)}
          />
          <em>{count ? '' : t('template-no-limit')}</em>
        </span>
      </label>
      {@render fromLine(`requirements.${limit}`)}
    {/each}
    <label class="row check">
      <span class="what">{t('template-requirement-anonymity')}</span>
      <input
        type="checkbox"
        data-requirement="anonymous"
        checked={u.requirements.anonymous}
        onchange={(e) => setAnonymous(e.currentTarget.checked)}
      />
    </label>
    {@render fromLine('requirements.anonymous')}
    {#if u.requirements.note.trim()}
      <p class="hint note">
        {t('look-contents-requirements-note', { note: u.requirements.note.trim() })}
      </p>
    {/if}
  {/if}
{/if}

<style>
  /* Each kind of part that stands in the document, with its elements. */
  .place {
    padding: 8px 0;
    border-bottom: 1px solid var(--line);
  }
  .place-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 10px;
    min-height: 30px;
  }
  .place-head strong {
    font-weight: 600;
  }
  /* How the kind looks: the one form, folded until it is asked for. */
  .look {
    margin-top: 4px;
  }
  .look summary {
    cursor: pointer;
    font-size: var(--text-sm);
    color: var(--ink-3);
    padding: 2px 8px;
  }
  .place-head .where {
    flex: 1;
    font-size: var(--text-xs);
    color: var(--ink-4);
  }
  .element {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    margin-top: 2px;
    padding: 4px 8px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink);
    font-family: var(--font-text);
    font-size: 14.5px;
    text-align: left;
    cursor: pointer;
  }
  .element:hover {
    background: var(--paper-hover);
    color: var(--accent-strong);
  }
  .element .truncate {
    flex: 1;
  }
  /* The element a part stands under, where that is not the one in view: small, after its name. */
  .under {
    font-family: var(--font-ui);
    font-size: var(--text-xs);
    color: var(--ink-4);
  }
  .doubled {
    font-family: var(--font-ui);
    font-size: var(--text-xs);
    color: var(--warn);
  }
  .adding {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: 10px 0 2px;
  }
</style>
