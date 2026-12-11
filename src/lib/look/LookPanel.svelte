<script lang="ts">
  /**
   * The look of a document, in one place (ADR 0042), in the order of the
   * page (2026-10-19), a column of the typesetting pane beside the pages
   * (2026-10-23): at the top what the document is, with the button that
   * opens Document properties at its type, and the layout in a line; then the
   * search; then the few rows most writers reach for; then every part, from
   * the page inwards, each with its heading, the chips above them going to
   * each; and at the foot the layout itself, with the document's changes to
   * it. The reference style is a row under the notes, and among the first
   * rows only where the document cites. What is changed here is kept as the
   * document's own changes over its layout, never in the layout: every row
   * that is changed says where, and offers the layout's value again. A
   * layout of the writer's own is made on purpose, from the changes.
   *
   * The rows set a copy of the layout as the document uses it; a moment
   * after each change, what differs from what the elements above give is
   * written as the element's changes, each a step of undo of its own.
   */
  import { tick, untrack } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import Minus from '@lucide/svelte/icons/minus';
  import Plus from '@lucide/svelte/icons/plus';
  import Search from '@lucide/svelte/icons/search';
  import X from '@lucide/svelte/icons/x';
  import {
    formatLooks,
    type DocumentFormat,
    type Look,
    type HeadingLevel,
    type KindFamily,
    type Margin,
    type MarginItem,
    type Sides,
    type KindLooks,
    type ResolvedLook,
    type OwnKind,
  } from '$lib/api/documents';
  import { templatesSave, type Template } from '$lib/api/templates';
  import { asOwn } from '$lib/document/templates';
  import { kindKeys as keysOfDigit, keyLabel } from '$lib/shell/keys.svelte';
  import { aboutDocumentUi } from '$lib/document/about-document.svelte';
  import {
    CATALOGUE,
    digitOfKind,
    GROUPS,
    KEY_DIGITS,
    kindKeysOf,
    points,
    specOf,
    withKindKey,
  } from '$lib/editor/kinds';
  import { languages, t } from '$lib/i18n';
  import {
    documents,
    heldAt,
    PLAIN_TEMPLATE,
    templateName,
    typeAtCached,
  } from '$lib/preview/documents.svelte';
  import { styleChosen } from '$lib/preview/held-styles.svelte';
  import NewStyleDialog from '$lib/preview/NewStyleDialog.svelte';
  import StyleBrowser from '$lib/preview/StyleBrowser.svelte';
  import StyleEditor from '$lib/preview/StyleEditor.svelte';
  import type { Project } from '$lib/project/model/project.svelte';
  import type { DocumentSettings, PassageKindRecord } from '$lib/project/model/types';
  import Button from '$lib/ui/Button.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Settings from '$lib/ui/settings/Settings.svelte';
  import { rowsOf, type Choices, type Provenance, type Row } from '$lib/ui/settings/rows';
  import { annotationsGap, numbersGap } from '$lib/document/line-gaps';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { describeError, notifyOk } from '$lib/ui/toast.svelte';
  import {
    changesBetween,
    countOf,
    laidOver,
    pathsOf,
    withoutPath,
    type LookChanges,
    type LookPath,
  } from './changes';
  import { styleGroups } from './choosing.svelte';
  import { kindOf } from '$lib/editor/commands';
  import { editorUi } from '$lib/editor/ui.svelte';
  import { readWhat } from '$lib/preview/spots';
  import { whatWords } from '$lib/preview/what';
  import { pointedByCursor } from './pointed';
  import { fonts } from './fonts.svelte';
  import { LOOK_SECTIONS, lookUi, type LookRequest, type LookSection } from './look.svelte';
  import { documentHas } from './has';
  import { LookShown } from './shown.svelte';
  import { PAPERS } from './papers';
  import ArrangementSection from './ArrangementSection.svelte';
  import ContentsSection from './ContentsSection.svelte';
  import { partSpec } from '$lib/project/parts';
  import LookHead from './LookHead.svelte';
  import { changesOf, resetDocument, saveToType } from './to-type';
  import { holdAnew } from '$lib/preview/held-types.svelte';
  import TypeSection from './TypeSection.svelte';
  import {
    colourWords,
    lookRows,
    lookWords,
    resolvedWords,
    setKindLook,
    unsaid,
  } from './rows.svelte';

  interface Props {
    project: Project;
    /** The element whose document's look is set. */
    at: string;
    /** The kinds of paragraph and of words of the writer's own. */
    passageKinds: PassageKindRecord[];
    /** Shows an element in the text: one that fills a place of its own in the document. */
    ongo: (element: string) => void;
    /** Closes the Look column. */
    onclose: () => void;
    /** The element the text is at, where the text is open on this document. */
    current?: () => string | null;
  }

  let { project, at, passageKinds, ongo, onclose, current }: Props = $props();

  // ---- where the changes hold (ADR 0059) ----

  /** The element under the document's that the changes are written on; nothing for the document's own. */
  let scope = $state<string | null>(null);
  /** Whether an element is under the document's, and not it. */
  const within = (id: string | null | undefined): id is string =>
    !!id && id !== at && project.tree(at).sequence.includes(id);
  /** The element whose look the rows show and set: the one chosen in the line of where they hold, or the document's. */
  const target = $derived(within(scope) ? scope : at);
  /** The element the text is at, as it was when Look was last asked for or the line was opened. */
  let here = $state<string | null>(null);
  function lookHere() {
    here = current?.() ?? null;
  }
  /** The elements the changes may be written on in place of the document's: where the chip pressed last stood, and where the text is. */
  const candidates = $derived(
    [...new Set([scope, lookUi.request.element ?? lookUi.request.of, here])].filter((id) =>
      within(id),
    ) as string[],
  );
  /** Writes what waits to be written where it was meant for, then sets the changes on another element. */
  function chooseScope(id: string | null) {
    if (pending) write();
    scope = within(id) ? id : null;
  }

  // ---- what the document uses ----

  const node = $derived(project.node(target));
  /** What the element says of its own. */
  const own = $derived<DocumentSettings>(node?.document ?? {});
  /** What is said of the element with what it inherits, and which element says each thing. */
  const inherited = $derived(project.documentOf(target));
  const choice = $derived(documents.choice(project, target));
  /** What the type the document holds comes to, before the changes (records 0149, 0184). */
  const layout = $derived(documents.typeFormatAtCached(project, target));
  /** The changes of the document, with the element that makes each. */
  const changes = $derived(project.lookOf(target));

  $effect(() => {
    documents.load();
  });

  /** The name of an element, as the rows say a change was made in it. */
  const nameOf = (id: string) => project.node(id)?.title || t('project-untitled');

  /** The changes of the elements over this one: what its own are laid over. */
  function changesAbove(): LookChanges {
    const way = project.pathTo(target);
    return way.length > 1 ? project.lookOf(way[way.length - 2]).changes : {};
  }

  /** Whether the lines of the page are numbered, where the elements over this one say. */
  function lineNumbersAbove(): boolean | undefined {
    const way = project.pathTo(target);
    return way.length > 1
      ? project.documentOf(way[way.length - 2]).settings.lineNumbers
      : undefined;
  }

  /** The layout as the document uses it: what the rows show, made anew from what is written. */
  const wanted = $derived.by<DocumentFormat | null>(() => {
    if (!layout) return null;
    const f = laidOver($state.snapshot(layout) as DocumentFormat, changes.changes);
    f.lineNumbers = inherited.settings.lineNumbers ?? layout.lineNumbers;
    return f;
  });

  /** JSON with the keys in order, so that the same is said the same way. */
  function stable(value: unknown): string {
    return JSON.stringify(value, (_, v) =>
      v && typeof v === 'object' && !Array.isArray(v)
        ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)))
        : v,
    );
  }

  /** What the rows set. */
  let effective = $state<DocumentFormat | null>(null);
  /** The rows as last laid from what is written, to tell a change of the writer's from one that came. */
  let laid = '';
  /** A change of the writer's, about to be written. */
  let pending: ReturnType<typeof setTimeout> | undefined;

  // What is written comes into the rows: from another element, by undo, by
  // another writer. Not while a change of the writer's is on its way: it
  // will be written, and come back as it was made.
  $effect(() => {
    const w = wanted;
    if (!w) return;
    const json = stable(w);
    untrack(() => {
      if (pending) return;
      laid = json;
      if (effective && stable($state.snapshot(effective)) === json) return;
      effective = w;
    });
  });

  // What the writer changes is written a moment after.
  $effect(() => {
    if (!effective) return;
    const json = stable($state.snapshot(effective));
    if (json === untrack(() => laid)) return;
    clearTimeout(pending);
    pending = setTimeout(write, 250);
  });

  $effect(() => () => {
    if (pending) write();
  });

  /**
   * Writes what the rows say otherwise than the layout with the changes of
   * the elements above: the element's own changes, one step of undo.
   */
  function write() {
    clearTimeout(pending);
    pending = undefined;
    const to = target;
    if (!effective || !layout || !project.node(to)) return;
    const now = $state.snapshot(effective) as DocumentFormat;
    const base = laidOver($state.snapshot(layout) as DocumentFormat, changesAbove());
    const mine = changesBetween(base, now);
    const patch: Partial<DocumentSettings> = {};
    if (stable(mine) !== stable(own.look ?? {})) patch.look = countOf(mine) ? mine : undefined;
    const numbered = lineNumbersAbove() ?? layout.lineNumbers;
    const lineNumbers = now.lineNumbers === numbered ? undefined : now.lineNumbers;
    if (lineNumbers !== own.lineNumbers) patch.lineNumbers = lineNumbers;
    if (Object.keys(patch).length) {
      project.checkpoint();
      project.setDocument(to, patch);
      project.checkpoint();
    }
    // What is written may say it otherwise than the rows: they take it.
    const w = wanted;
    if (!w) return;
    laid = stable(w);
    if (stable($state.snapshot(effective)) !== laid) effective = w;
  }

  /** Writes a setting of the document itself, as its own step of undo. */
  function setOwn(patch: Partial<DocumentSettings>) {
    if (pending) write();
    project.checkpoint();
    project.setDocument(target, patch);
    project.checkpoint();
  }

  /** Takes the layout's value again: the change at a path goes from the element that makes it. */
  function takeAgain(who: string, path: LookPath) {
    if (pending) write();
    project.checkpoint();
    if (path === 'lineNumbers') project.setDocument(who, { lineNumbers: undefined });
    else {
      const look = project.node(who)?.document.look;
      const left = withoutPath(look, path);
      project.setDocument(who, { look: countOf(left) ? left : undefined });
    }
    project.checkpoint();
    if (path === 'style') void styleChosen(project);
  }

  /** Where the value at a path comes from: nothing where it is the layout's. */
  function from(path: string): Provenance | null {
    const who = path === 'lineNumbers' ? inherited.from.get('lineNumbers') : changes.from.get(path);
    if (!who) return null;
    return {
      words: who === at ? t('look-changed-here') : t('look-changed-in', { name: nameOf(who) }),
      again: {
        label: t('look-reset'),
        take: () => takeAgain(who, path),
      },
    };
  }

  // ---- the template, the layout, the style ----

  /** The type in use, whole, as the document holds it (record 0184): for what it brings. */
  const template = $derived<Template | null>(typeAtCached(project, target) ?? null);

  // ---- the keys of the kinds (ADR 0066) ----

  /** The kinds Ctrl+Alt with a digit gives in the document type, by the digit, text for 0. */
  const kindKeys = $derived(kindKeysOf(template));

  /**
   * Gives a kind of paragraph a key in the document type, or none with
   * `''`: a digit taken from another kind leaves that kind without. A type
   * of the writer's own is changed; one that comes with Glaukopis is kept
   * as one of the writer's own with the keys, as any change to it is, and
   * the document takes it where it took the other. The type changed is the
   * type as this computer has it, and the document holds it as it is then
   * (record 0184).
   */
  async function setKindKey(kind: string, digit: string) {
    if (!template) return;
    const held = template;
    error = null;
    try {
      // The type as this computer has it, where it has it; else as the document holds it.
      const was = documents.templateSummary(held.id)
        ? await documents.templateOf(held.id)
        : ($state.snapshot(held) as Template);
      const changedType = {
        ...($state.snapshot(was) as Template),
        kindKeys: withKindKey(held.kindKeys, kind, digit),
      };
      const taken = documents.templates.map((s) => s.id);
      const saved = await templatesSave(
        asOwn(
          changedType,
          was.group === 'own' ? was.name : t('template-name-changed', { name: was.name }),
          taken,
        ),
      );
      documents.forgetTemplate(saved.id);
      await documents.reload();
      await holdAnew(project, target, saved.id);
    } catch (e) {
      error = describeError(e) ?? t('template-save-failed');
    }
  }

  /** The name of the type; of one this computer does not have, said to be kept in the document (record 0184). */
  const typeName = $derived(
    documents.templates.length &&
      !documents.templateSummary(choice.template) &&
      heldAt(project, target)
      ? t('look-type-held', { name: templateName(project, choice.template) })
      : templateName(project, choice.template),
  );

  /**
   * Sets the reference style in the rows, written at once as a change of
   * the document, as every row is; and the document takes the style as
   * this computer has it now, the same style chosen again too (record 0183).
   */
  function chooseStyle(id: string) {
    if (!effective || !id) return;
    effective.style = id;
    write();
    void styleChosen(project, id);
  }

  /** The style of the rows as the document holds it, where it does. */
  const heldStyle = $derived(project.styleCopy(effective?.style));

  /**
   * Takes what another type comes to into the rows, *Look as in…*: what it
   * has otherwise than the document's own type with the changes over this
   * element becomes this element's changes, at once, in one step of undo.
   */
  async function lookAs(id: string) {
    if (pending) write();
    try {
      const other = $state.snapshot(await documents.typeFormat(id)) as DocumentFormat;
      if (!effective || !layout) return;
      effective = {
        ...other,
        id: layout.id,
        name: layout.name,
        lineNumbers: effective.lineNumbers,
      };
      write();
      // The style it comes to is the document's, and one no longer named goes.
      void styleChosen(project);
    } catch (e) {
      error = describeError(e) ?? t('template-save-failed');
    }
  }

  let browsing = $state(false);
  let editingStyle = $state<string | null>(null);
  /** New style… is open. */
  let makingStyle = $state(false);
  let error = $state<string | null>(null);

  // ---- the changes of the document, and its type ----

  /**
   * What the document sets otherwise than its type, where the changes hold:
   * the count at the top of the panel. A type made of the document takes in
   * the document's own, those of its element and those over it.
   */
  const documentChanges = $derived(changesOf(project, target));

  /** Takes every change of the document away, of the look and of what is required. */
  function reset() {
    if (pending) write();
    resetDocument(project, target);
    void styleChosen(project);
  }

  /** Whether the type is the writer's own, and the application has it: what is set can go into it. */
  const ownType = $derived(
    template?.group === 'own' && !!documents.templateSummary(choice.template)?.own,
  );
  /**
   * Whether the type of the document is being edited: what is set goes into
   * it at once. The plain document is the writer's to change, and is edited
   * as their own types are (record 0149).
   */
  const editingType = $derived(
    (ownType || choice.template === PLAIN_TEMPLATE) && lookUi.editing === choice.template,
  );

  let saving = $state(false);
  /** A change written while a type was being saved: saved after it, with the parts of the document where one asked for them. */
  let again: { parts: boolean } | null = null;

  /**
   * Puts what the document sets otherwise into its type, or, with a name,
   * into a new type of the writer's own made of it (`saveToType`). `parts`
   * says whether the parts the document has go into the type too: they do
   * where the writer says where the document goes, and not while a type is
   * edited, when it is the look that is written.
   */
  async function saveType(name: string | null, parts = true) {
    if (pending) write();
    if (saving) {
      if (name === null) again = { parts: parts || !!again?.parts };
      return;
    }
    saving = true;
    error = null;
    try {
      const saved = await saveToType(project, at, name, parts);
      if (name !== null) notifyOk(t('template-saved', { name: saved.name }));
    } catch (e) {
      error = describeError(e) ?? t('template-save-failed');
    } finally {
      saving = false;
    }
    if (again) {
      const next = again;
      again = null;
      void saveType(null, next.parts);
    }
  }

  // While the type is edited, what is written goes into it at once: the
  // document carries no changes of its own.
  $effect(() => {
    if (!editingType) return;
    const c = changesOf(project, at);
    if (!c.look && (!c.requirements || choice.template === PLAIN_TEMPLATE)) return;
    const timer = setTimeout(() => void saveType(null, false), 250);
    return () => clearTimeout(timer);
  });

  // The type stops being edited when the document's type becomes another,
  // and when Look closes.
  let typeWas: string | null = null;
  $effect(() => {
    const now = choice.template;
    untrack(() => {
      if (typeWas !== null && typeWas !== now && lookUi.editing === typeWas) lookUi.editing = null;
      typeWas = now;
    });
  });
  $effect(() => () => {
    lookUi.editing = null;
  });

  // ---- what is pointed at (stage 12 of the plan of a general writing program) ----

  /**
   * What is pointed at, in the words a line of the pages is named with
   * (`preview/spots.ts`): what a chip pressed on the pages named, or where
   * the cursor is in the text of the document, whichever came last; nothing
   * until either.
   */
  let pointed = $state<string | null>(null);
  /** Where the cursor is in the text of the document, read as what it points at. */
  const cursorAt = $derived.by(() => {
    const s = editorUi.selection;
    if (!s) return null;
    return pointedByCursor(project, at, {
      kind: s.kind,
      element: s.element,
      paragraph: s.kind === 'body' ? kindOf(s.view.state) : 'text',
    });
  });
  /** What the cursor pointed at last; nothing said before the panel has looked. */
  let cursorWas: string | null | undefined;
  // The cursor moved to another thing: that stands at the top. Where the
  // panel was opened from a chip, what the cursor was in already does not
  // take its place; and the cursor that leaves the text for Look leaves it.
  $effect(() => {
    const w = cursorAt;
    untrack(() => {
      const first = cursorWas === undefined;
      if (w === cursorWas) return;
      cursorWas = w;
      if (!w || (first && pointed)) return;
      pointed = w;
    });
  });

  // ---- the parts, and finding a setting ----

  /** The parts the panel shows, in their order. */
  const SHOWN: readonly LookSection[] = LOOK_SECTIONS;
  /** The part at the top of the panel as it is scrolled: its chip is marked. */
  let section = $state<LookSection | null>(null);
  /**
   * The kinds whose boxes are open, kept by kind for the life of the panel,
   * so that a change, which may build the boxes anew, does not close one.
   */
  const openKinds = new SvelteSet<string>();
  let form = $state<HTMLDivElement>();
  let query = $state('');
  const searching = $derived(query.trim().length > 0);
  /** What the panel was last asked to bring into view, until the rows are there to bring it. */
  let aim = $state.raw<LookRequest | null>(null);

  // Asked for at a part, a kind, a level of heading or a heading within a part: the search is left, and it is brought into view.
  $effect(() => {
    void lookUi.asked;
    const asked = untrack(() => lookUi.request);
    untrack(() => {
      if (asked.section || asked.kind || asked.level || asked.at) query = '';
      if (asked.kind) openKinds.add(asked.kind);
      // What a chip named stands at the top, with its rows (stage 12).
      if (asked.what) pointed = asked.what;
      aim = asked;
      lookHere();
      // Asked for from a chip on a line of an element under the document's: the changes hold for it.
      if (asked.element) chooseScope(asked.element);
      // Asked for from the part of an element: they hold for the document.
      else if (asked.of) chooseScope(null);
      shown.bring(asked);
    });
  });
  $effect(() => {
    const wanted = aim;
    const f = form;
    if (!effective || !wanted || !f) return;
    untrack(() => {
      aim = null;
      void tick().then(() => bring(f, wanted));
    });
  });

  /** Brings what is asked for into view at the top of the panel, under the chips: a kind, a level, a heading, a part. */
  function bring(f: HTMLElement, wanted: LookRequest) {
    // What a chip named stands at the top: the panel is shown from there.
    if (wanted.what) {
      f.scrollTo({ top: 0 });
      return;
    }
    const safe = (id: string | undefined) => !!id && /^[\w-]+$/.test(id);
    let target: HTMLElement | null = null;
    if (safe(wanted.kind)) {
      const d = f.querySelector<HTMLDetailsElement>(`.part details[data-kind="${wanted.kind}"]`);
      if (d) d.open = true;
      target = d;
    }
    if (!target && wanted.level) {
      const d = f.querySelector<HTMLDetailsElement>(`details.level[data-level="${wanted.level}"]`);
      if (d) d.open = true;
      target = d;
    }
    if (!target && safe(wanted.part)) {
      const d = f.querySelector<HTMLDetailsElement>(`details[data-part-look="${wanted.part}"]`);
      if (d) d.open = true;
      target = d;
    }
    if (!target && safe(wanted.at)) target = f.querySelector(`[data-at="${wanted.at}"]`);
    if (!target && wanted.section) target = f.querySelector(`.part[data-part="${wanted.section}"]`);
    if (!target) return;
    scrollTo(f, target, 'auto');
    const part = target.closest<HTMLElement>('.part[data-part]')?.dataset.part as LookSection;
    if (part) section = part;
  }

  /** Scrolls the panel so that an element stands at its top, under the chips. */
  function scrollTo(f: HTMLElement, target: HTMLElement, behavior: ScrollBehavior) {
    const chips = f.querySelector<HTMLElement>('.chips');
    const by =
      target.getBoundingClientRect().top -
      f.getBoundingClientRect().top -
      (chips?.offsetHeight ?? 0) -
      6;
    f.scrollTo({ top: f.scrollTop + by, behavior });
  }

  /** Goes to a part, from its chip. */
  function go(key: LookSection) {
    const f = form;
    const part = f?.querySelector<HTMLElement>(`.part[data-part="${key}"]`);
    if (!f || !part) return;
    section = key;
    scrollTo(f, part, 'smooth');
  }

  /** Marks the chip of the part at the top of the panel, as the panel is scrolled. */
  function follow() {
    const f = form;
    if (!f || searching) return;
    const chips = f.querySelector<HTMLElement>('.chips');
    const line = f.getBoundingClientRect().top + (chips?.offsetHeight ?? 0) + 12;
    const parts = Array.from(f.querySelectorAll<HTMLElement>('.part[data-part]'));
    let at: LookSection | null = null;
    for (const part of parts) {
      if (part.getBoundingClientRect().top > line) break;
      at = part.dataset.part as LookSection;
    }
    // At the very foot the last part is the one in view, though it never reaches the top.
    if (at && f.scrollTop + f.clientHeight >= f.scrollHeight - 2)
      at = (parts[parts.length - 1]?.dataset.part as LookSection) ?? at;
    if (at !== section) section = at;
  }

  // The marked chip is kept within the bar of chips, which is moved and not the panel.
  $effect(() => {
    const key = section;
    const f = form;
    if (!key || !f) return;
    const chip = f.querySelector<HTMLElement>(`.chips [data-section="${key}"]`);
    const bar = chip?.parentElement;
    if (!chip || !bar) return;
    const c = chip.getBoundingClientRect();
    const b = bar.getBoundingClientRect();
    if (c.left < b.left) bar.scrollLeft -= b.left - c.left + 12;
    else if (c.right > b.right) bar.scrollLeft += c.right - b.right + 12;
  });

  const sectionWords = $derived<Record<LookSection, string>>({
    page: t('look-section-page'),
    type: t('look-section-type'),
    paragraphs: t('look-section-paragraphs'),
    headings: t('look-section-headings'),
    numbers: t('look-section-line-numbers'),
    notes: t('look-section-notes'),
    figures: t('look-section-figures'),
    contents: t('look-section-type-parts'),
    'document-type': t('look-section-document-type'),
  });

  // ---- the rows ----

  // The fonts to choose among are listed once for every chooser of them: see `fonts.svelte.ts`.
  $effect(() => fonts.ask());
  /**
   * The fonts to choose from, in groups: those this document uses, its
   * layout's and those its elements and the elements over it set; those set
   * elsewhere in the project, in a look or by a layout chosen there; then
   * every other one, by name. The font in use is always among them.
   */
  const fontGroups = $derived.by(() => {
    const named = (family: unknown) =>
      typeof family === 'string' && family.trim() ? family.trim() : null;
    const here = new Set<string>();
    const add = (set: Set<string>, family: unknown) => {
      const n = named(family);
      if (n) set.add(n);
    };
    add(here, effective?.font.family);
    add(here, layout?.font.family);
    add(here, changes.changes.font?.family);
    for (const id of project.tree(at).sequence)
      add(here, project.node(id)?.document.look?.font?.family);
    const elsewhere = new Set<string>();
    for (const node of project.nodes.values()) {
      add(elsewhere, node.document.look?.font?.family);
    }
    for (const n of here) elsewhere.delete(n);
    const by = (a: string, b: string) => a.localeCompare(b, languages.current);
    const rest = fonts.all.filter((n) => !here.has(n) && !elsewhere.has(n));
    return [
      { label: t('look-fonts-document'), fonts: [...here].sort(by) },
      { label: t('look-fonts-project'), fonts: [...elsewhere].sort(by) },
      { label: t('look-fonts-all'), fonts: rest.sort(by) },
    ].filter((g) => g.fonts.length);
  });

  const aligns: Choices = $derived([
    ['left', t('format-align-left')],
    ['center', t('format-align-center')],
    ['right', t('format-align-right')],
  ]);
  const cases: Choices = $derived([
    ['none', t('format-case-none')],
    ['upper', t('format-case-upper')],
    ['smallcaps', t('format-case-smallcaps')],
  ]);
  const spacings: Choices = $derived([
    [1, t('format-spacing-single')],
    [1.15, (1.15).toLocaleString(languages.current)],
    [1.5, t('format-spacing-one-and-a-half')],
    [2, t('format-spacing-double')],
  ]);
  /** Line spacing, where nought is that of the text. */
  const spacingsOrText: Choices = $derived([[0, t('format-as-the-text')], ...spacings]);
  const stands: Choices = $derived([
    ['left', t('format-stands-left')],
    ['center', t('format-stands-center')],
    ['right', t('format-stands-right')],
  ]);

  // What stands between the number of a figure and its caption: the usual
  // ones are chosen by name, anything else is written out.
  type Between = 'stop' | 'colon' | 'line' | 'other';
  const usualBetween: [Between, string][] = [
    ['stop', '. '],
    ['colon', ': '],
    ['line', '\n'],
  ];
  // Holds the field open while something is written in it that happens to
  // be one of the usual ones.
  let betweenOther = $state<Record<string, boolean>>({});

  /** What figures and tables are both told: how what is said of them is set, and where they stand. */
  type Captioned = DocumentFormat['figures'] | DocumentFormat['tables'];
  type CaptionedKind = 'figure' | 'table';

  function between(separator: string, kind: CaptionedKind): Between {
    if (betweenOther[kind]) return 'other';
    return usualBetween.find(([, s]) => s === separator)?.[0] ?? 'other';
  }

  function setBetween(c: Captioned, v: Between, kind: CaptionedKind) {
    betweenOther[kind] = v === 'other';
    const found = usualBetween.find(([k]) => k === v);
    if (found) c.separator = found[1];
  }

  /** The separator as the words of it and whether a line break follows them. */
  function setSeparator(c: Captioned, words: string, ownLine: boolean, kind: CaptionedKind) {
    betweenOther[kind] = true;
    c.separator = words.replaceAll('\n', '') + (ownLine ? '\n' : '');
  }

  /** How a figure or a table is called, as it will stand: "Figure 1". */
  function called(c: Captioned): string {
    return c.label.trim() ? `${c.label.trim()} 1` : '1';
  }

  function addLevel() {
    if (!effective || effective.headings.levels.length >= 6) return;
    const last = effective.headings.levels[effective.headings.levels.length - 1];
    effective.headings.levels.push({ ...last, bold: false, italic: true });
  }

  /** What each thing printed comes to, by name: `heading-1` and on. */
  let things = $state.raw<Record<string, ResolvedLook>>({});

  /** A level of heading in a few words: how it is numbered and counted, how it looks as it comes to be, where it begins. */
  function levelWords(l: HeadingLevel, i: number): string {
    const numbering =
      !effective?.headings.numbered || !l.numbering || l.numbering === 'as-above'
        ? ''
        : l.numbering === 'none'
          ? t('format-level-not-numbered')
          : t('format-level-numbered-as', { style: t(`format-level-numbering-${l.numbering}`) });
    const counted =
      effective?.headings.numbered && l.numbering !== 'none' && l.counted === 'through'
        ? t('format-level-counted-through-said')
        : '';
    // As it comes to be where that is known, else as the level says it.
    const look: Partial<ResolvedLook> = things[`heading-${i + 1}`] ?? l;
    const text = resolved.text?.look;
    return [
      numbering,
      counted,
      look.font && look.font !== text?.font ? look.font : '',
      look.colour && look.colour !== (text?.colour ?? '') ? colourWords(look.colour) : '',
      look.size ? t('format-level-size', { size: look.size }) : '',
      look.bold ? t('format-level-bold') : '',
      look.italic ? t('format-level-italic') : '',
      look.case === 'upper'
        ? t('format-level-capitals')
        : look.case === 'smallcaps'
          ? t('format-level-small-caps')
          : '',
      look.align === 'center'
        ? t('format-level-centred')
        : look.align === 'right'
          ? t('format-level-right')
          : '',
      l.runIn ? t('format-level-run-in') : '',
      l.begins === 'page'
        ? t('format-level-new-page-said')
        : l.begins === 'right-page'
          ? t('format-level-right-page-said')
          : '',
    ]
      .filter(Boolean)
      .join(', ');
  }

  type F = DocumentFormat;
  const { toggle, text, length, number, choice: chosen } = rowsOf<F>();
  const level = rowsOf<HeadingLevel>();
  const captions = rowsOf<Captioned>();

  const pt = (least = 6, most = 72) => ({ min: least, max: most, unit: 'pt' });
  /** A size where nought is that of the text. */
  const ptOrText = () => ({
    max: 36,
    unit: 'pt',
    zero: t('format-as-the-text-zero'),
  });
  const custom = (f: F) => f.page.size === 'custom';
  /** Whether the first line of a paragraph is indented at all. */
  const indented = (f: F) => (points(f.text.indent) ?? 0) !== 0;
  const named = (f: F) => !f.title.anonymous;
  const withAbstract = (f: F) => f.title.showAbstract;

  // ---- the header and the footer (ADR 0057) ----

  type Which = 'header' | 'footer';
  type Side = keyof Sides;
  const SIDES: Side[] = ['left', 'center', 'right'];
  const ITEMS: MarginItem['kind'][] = [
    'page-number',
    'title',
    'subtitle',
    'author',
    'editor',
    'translator',
    'chapter',
    'date',
    'text',
  ];

  function itemWords(kind: MarginItem['kind']): string {
    return t(`format-item-${kind}`);
  }

  /** The margin that holds the page number, the footer first; none where neither shows it. */
  function numberedMargin(f: F): Which | null {
    const holds = (m: Margin) =>
      [
        m.left,
        m.center,
        m.right,
        ...(m.alternate && m.even ? [m.even.left, m.even.center, m.even.right] : []),
      ]
        .flat()
        .some((i) => i.kind === 'page-number');
    if (holds(f.footer)) return 'footer';
    if (holds(f.header)) return 'header';
    return null;
  }

  /**
   * Whether the pages are numbered, as the first rows say it: the margin
   * that holds the number is shown. Turned on where none holds it, the
   * number goes in the middle of the footer.
   */
  const pagesNumbered = {
    get: (f: F) => {
      const which = numberedMargin(f);
      return which !== null && f[which].shown;
    },
    set: (f: F, on: boolean) => {
      const which = numberedMargin(f);
      if (which) f[which].shown = on;
      else if (on) {
        f.footer.center = [...f.footer.center, { kind: 'page-number' }];
        f.footer.shown = true;
      }
    },
  };

  /** The places of a margin as they are set: a list taken whole. */
  function setPlace(sides: Sides, side: Side, items: MarginItem[]) {
    sides[side] = items;
  }
  function addItem(sides: Sides, side: Side, kind: string) {
    if (!ITEMS.includes(kind as MarginItem['kind'])) return;
    const item = (kind === 'text' ? { kind, text: '' } : { kind }) as MarginItem;
    setPlace(sides, side, [...sides[side], item]);
  }
  function removeItem(sides: Sides, side: Side, i: number) {
    setPlace(
      sides,
      side,
      sides[side].filter((_, j) => j !== i),
    );
  }
  function setWords(sides: Sides, side: Side, i: number, text: string) {
    setPlace(
      sides,
      side,
      sides[side].map((item, j) => (j === i ? { kind: 'text', text } : item)),
    );
  }

  const sideWords: Record<Side, string> = $derived({
    left: t('format-margin-place-left'),
    center: t('format-margin-place-center'),
    right: t('format-margin-place-right'),
  });

  /** Whether a margin is shown, and where: first whether, then how (ADR 0056). */
  function marginSwitches(which: Which): Row<F>[] {
    const shown = (f: F) => f[which].shown;
    return [
      toggle(
        t('format-margin-shown'),
        { get: (f) => f[which].shown, set: (f, v) => (f[which].shown = v) },
        { path: `${which}.shown` },
      ),
      toggle(
        t('format-margin-first-page'),
        { get: (f) => f[which].firstPage, set: (f, v) => (f[which].firstPage = v) },
        { path: `${which}.firstPage`, when: shown },
      ),
      toggle(
        t('format-margin-openers'),
        { get: (f) => f[which].openers, set: (f, v) => (f[which].openers = v) },
        { path: `${which}.openers`, when: shown },
      ),
      toggle(
        t('format-margin-alternate'),
        {
          get: (f) => f[which].alternate,
          set: (f, v) => {
            const m = f[which];
            m.alternate = v;
            // Left pages begin as the right ones are, to be changed from there.
            if (v && !m.even)
              m.even = JSON.parse(
                JSON.stringify({ left: m.left, center: m.center, right: m.right }),
              );
          },
        },
        { path: `${which}.alternate`, when: shown },
      ),
    ];
  }

  /** The measures of the one form what stands in the header and the footer has: its letters. */
  const MARGIN_MEASURES = ['font', 'colour', 'size', 'bold', 'italic', 'case'] as const;

  /** How a margin is set: what stands between its items, and the one form of what stands in it. */
  function marginLook(which: Which): Row<F>[] {
    return [
      text(
        t('format-margin-separator'),
        { get: (f) => f[which].separator, set: (f, v) => (f[which].separator = v) },
        { path: `${which}.separator`, literal: true },
      ),
      ...lookRows<F>(
        'paragraph',
        { get: (f) => f[which], set: (f, key, value) => setLook(f[which], key, value) },
        {
          only: MARGIN_MEASURES,
          base: 'text',
          hints: false,
          resolved: things[which],
          fonts: fontGroups,
          path: (key) => `${which}.${key}`,
        },
      ),
    ];
  }

  const headerSwitches = $derived(marginSwitches('header'));
  const footerSwitches = $derived(marginSwitches('footer'));
  const headerLook = $derived(marginLook('header'));
  const footerLook = $derived(marginLook('footer'));
  const marginWords: Record<Which, string> = $derived({
    header: t('format-margin-header'),
    footer: t('format-margin-footer'),
  });

  const { colour } = rowsOf<F>();
  const typeRows: Row<F>[] = $derived([
    number(t('format-size'), 'font.size', pt(6, 36)),
    colour(
      t('format-colour'),
      {
        get: (f) => f.font.colour ?? '',
        set: (f, value) => {
          if (value) f.font.colour = value;
          else delete f.font.colour;
        },
      },
      { blank: t('format-colour-automatic'), path: 'font.colour' },
    ),
    chosen(t('format-line-spacing'), 'text.lineSpacing', spacings),
    chosen(t('format-alignment'), 'text.align', [
      ['left', t('format-align-ragged')],
      ['justified', t('format-align-justified')],
    ]),
    toggle(t('format-hyphenate'), 'text.hyphenate'),
    chosen(t('format-italics'), 'text.italics', [
      ['italic', t('format-italics-italic')],
      ['underline', t('format-italics-underline')],
    ]),
    chosen(t('format-refmarks'), 'text.refmarks', [
      ['raised', t('format-refmarks-raised')],
      ['margin', t('format-refmarks-margin')],
    ]),
  ]);

  const pageSizes: Choices = $derived([
    ...PAPERS,
    ['screen-16-9', t('format-page-screen-16-9')],
    ['screen-4-3', t('format-page-screen-4-3')],
    ['custom', t('format-page-custom')],
  ]);

  /**
   * The first rows: the few most writers reach for, each also in its part
   * below, where it says the same and sets the same.
   */
  const firstRows: Row<F>[] = $derived([
    number(t('look-first-type-size'), 'font.size', pt(6, 36)),
    chosen(t('format-line-spacing'), 'text.lineSpacing', spacings),
    chosen(t('look-first-page-size'), 'page.size', pageSizes),
    toggle(t('format-page-numbers-show'), pagesNumbered, { path: 'footer.shown' }),
    toggle(t('look-first-headings-numbered'), 'headings.numbered'),
  ]);

  const pageRows: Row<F>[] = $derived([
    chosen(t('format-size'), 'page.size', pageSizes),
    length(t('format-page-width'), 'page.width', { when: custom }),
    length(t('format-page-height'), 'page.height', { when: custom }),
    { subheading: t('format-margins') },
    length(t('format-margin-top'), 'page.marginTop'),
    length(t('format-margin-bottom'), 'page.marginBottom'),
    length(t('format-margin-left'), 'page.marginLeft'),
    length(t('format-margin-right'), 'page.marginRight'),
    // Every element a page, as a presentation has it (ADR 0153).
    toggle(
      t('format-page-each-element'),
      {
        get: (f) => f.page.eachElement === true,
        set: (f, v) => (f.page.eachElement = v),
      },
      { path: 'page.eachElement' },
    ),
  ]);

  /** The numbers of the pages: their style. Whether they are shown is the header's or the footer's. */
  const numberingRows: Row<F>[] = $derived([
    { subheading: t('format-page-numbers'), at: 'page-numbers' },
    chosen(t('format-page-numbering'), 'page.numbering', [
      ['arabic', t('format-number-arabic')],
      ['roman', t('format-number-roman')],
      ['roman-lower', t('format-number-roman-lower')],
      ['letters', t('format-number-letters')],
      ['letters-lower', t('format-number-letters-lower')],
    ]),
    // Where the changes hold for an element under the document's: its pages may be counted anew.
    toggle(t('format-page-restart'), 'page.restart', { when: () => target !== at }),
  ]);

  const paragraphRows: Row<F>[] = $derived([
    length(t('format-indent-first-line'), 'text.indent'),
    // The step of Tab, in verse and in any paragraph set in (ADR 0067).
    length(t('format-indent-step'), 'text.indentStep'),
    toggle(t('format-indent-first'), 'text.indentFirst', { when: indented }),
    length(t('format-space-between'), 'text.spaceBetween'),
  ]);

  const headingRows: Row<F>[] = $derived([toggle(t('format-numbered'), 'headings.numbered')]);

  /** The measures of the one form a level of heading has: its letters, where it stands across the line, and the space about it. */
  const HEADING_MEASURES = [
    'font',
    'colour',
    'size',
    'bold',
    'italic',
    'underline',
    'case',
    'align',
    'spaceBefore',
    'spaceAfter',
  ] as const;

  /** Sets a measure of a thing's look, or leaves it as the text has it. */
  const setLook = (look: Look, key: keyof Look, value: unknown) => {
    if (unsaid(value)) delete look[key];
    else (look as Record<string, unknown>)[key] = value;
  };
  const setLevelLook = setLook;

  /** The measures of the one form what is said of a figure or a table has: its letters, where it stands across the line, the spacing of its lines. */
  const CAPTION_MEASURES = [
    'font',
    'colour',
    'size',
    'bold',
    'italic',
    'underline',
    'case',
    'align',
    'lineSpacing',
  ] as const;

  /** The measures of the one form the title has: its letters and where it stands across the line. */
  const TITLE_MEASURES = [
    'font',
    'colour',
    'size',
    'bold',
    'italic',
    'underline',
    'case',
    'align',
  ] as const;

  /** The rows of each level of heading, by its place: how it is numbered and counted, then the one form, then where it begins. */
  const levelRows: Row<HeadingLevel>[][] = $derived(
    (effective?.headings.levels ?? []).map((_, i) => [
      // First whether the names of the level are printed at all (ADR 0153).
      level.toggle(t('format-level-printed'), {
        get: (l) => l.printed !== false,
        set: (l, v) => (l.printed = v),
      }),
      // Then how it is numbered (ADR 0058), where the headings are: then its look.
      level.choice(
        t('format-level-numbering'),
        {
          get: (l) => l.numbering ?? 'as-above',
          set: (l, v) => (l.numbering = v as HeadingLevel['numbering']),
        },
        [
          ['as-above', t('format-level-numbering-as-above')],
          ['none', t('format-level-numbering-none')],
          ['arabic', t('format-level-numbering-arabic')],
          ['alpha', t('format-level-numbering-alpha')],
          ['alpha-lower', t('format-level-numbering-alpha-lower')],
          ['roman', t('format-level-numbering-roman')],
          ['roman-lower', t('format-level-numbering-roman-lower')],
        ],
        { when: () => !!effective?.headings.numbered },
      ),
      // Then how it is counted (ADR 0078): begun anew under the level above, or
      // on through the document. Not the first level, which nothing begins anew.
      level.choice(
        t('format-level-counted'),
        {
          get: (l) => l.counted ?? 'under',
          set: (l, v) => (l.counted = v as HeadingLevel['counted']),
        },
        [
          ['under', t('format-level-counted-under')],
          ['through', t('format-level-counted-through')],
        ],
        { when: (l) => !!effective?.headings.numbered && l.numbering !== 'none' && i > 0 },
      ),
      ...lookRows<HeadingLevel>(
        'paragraph',
        { get: (l) => l, set: setLevelLook },
        {
          only: HEADING_MEASURES,
          base: 'text',
          hints: false,
          resolved: things[`heading-${i + 1}`],
          fonts: fontGroups,
          when: { spaceBefore: (l) => !l.runIn, spaceAfter: (l) => !l.runIn },
        },
      ),
      level.toggle(t('format-level-indent'), 'indent'),
      level.toggle(t('format-level-begins-paragraph'), 'runIn'),
      level.choice(t('format-level-placement'), 'begins', [
        ['text', t('format-level-begins-text')],
        ['page', t('format-level-begins-page')],
        ['right-page', t('format-level-begins-right-page')],
      ]),
    ]),
  );

  // First whether, then how (ADR 0056): the switch of the title page stands
  // over these rows; then what the title page shows; then how it is set.
  const titleRows: Row<F>[] = $derived([
    { subheading: t('format-title-include'), at: 'title-shown' },
    toggle(t('format-title-anonymize'), 'title.anonymous'),
    toggle(t('format-title-authors'), 'title.showAuthors', { when: named }),
    toggle(t('format-title-affiliations'), 'title.showAffiliations', { when: named }),
    toggle(t('format-title-roles'), 'title.showRoles', { when: named }),
    toggle(t('format-title-date'), 'title.showDate'),
    toggle(t('format-title-abstract'), 'title.showAbstract'),
    text(t('format-title-abstract-label'), 'title.abstractLabel', { when: withAbstract }),
    text(t('format-title-keywords-label'), 'title.keywordsLabel', { when: withAbstract }),
    { subheading: t('format-title-formatting'), at: 'title-how' },
    ...lookRows<F>(
      'paragraph',
      { get: (f) => f.title, set: (f, key, value) => setLook(f.title, key, value) },
      {
        only: TITLE_MEASURES,
        base: 'text',
        hints: false,
        resolved: things.title,
        fonts: fontGroups,
        path: (key) => `title.${key}`,
      },
    ),
  ]);

  /**
   * Quotations in the text that the layout would have set off by their
   * length: a warning of the checklist, from this many words or lines. The
   * look of a quotation is that of the kind Quotation, under Paragraph kinds.
   */
  const warns = (f: F) => f.quote.fromWords != null || f.quote.fromLines != null;
  /** A limit of the warning: empty for none. */
  const limit = (most: number, path: string) => ({
    max: most,
    step: 1,
    nullable: true,
    blank: '',
    path,
    when: warns,
  });
  const quotationRows: Row<F>[] = $derived([
    toggle(t('format-quote-warn'), {
      get: warns,
      set: (f, on) => {
        if (on && !warns(f)) f.quote.fromWords = 40;
        else if (!on) {
          f.quote.fromWords = null;
          f.quote.fromLines = null;
        }
      },
    }),
    number(t('format-quote-from-words'), 'quote.fromWords', limit(500, 'quote.fromWords')),
    number(t('format-quote-from-lines'), 'quote.fromLines', limit(50, 'quote.fromLines')),
  ]);

  // Numbers belong to what they number (ADR 0041): the lines of a numbered
  // stretch are shown as the layout says where the stretch does not, and
  // their annotations on the side it says (ADR 0067); the lines of the page
  // are the document's to number.
  const numbersRows: Row<F>[] = $derived([
    number(t('format-verse-every'), 'verse.every', { min: 1, max: 1000, step: 1 }),
    chosen(t('format-verse-side'), 'verse.side', [
      ['left', t('format-side-left')],
      ['right', t('format-side-right')],
    ]),
    chosen(
      t('format-verse-annotations'),
      {
        get: (f) => f.verse.annotations ?? '',
        set: (f, v) => (f.verse.annotations = v === 'left' || v === 'right' ? v : null),
      },
      [
        ['', t('format-verse-annotations-other')],
        ['left', t('format-side-left')],
        ['right', t('format-side-right')],
      ],
      { path: 'verse.annotations' },
    ),
    // How far they stand from the text (ADR 0076): the length in force, the layout's or the default.
    length(
      t('format-verse-numbers-gap'),
      {
        get: (f) => numbersGap(f.verse),
        set: (f, value) => (f.verse.numbersGap = value),
      },
      { path: 'verse.numbersGap' },
    ),
    length(
      t('format-verse-annotations-gap'),
      {
        get: (f) => annotationsGap(f.verse, f.verse.side),
        set: (f, value) => (f.verse.annotationsGap = value),
      },
      { path: 'verse.annotationsGap' },
    ),
    { subheading: t('format-numbers-page') },
    toggle(t('format-line-numbers'), 'lineNumbers'),
  ]);

  /** The measures of the one form a part has: its letters and where it stands across the line. */
  const PART_MEASURES = ['font', 'colour', 'size', 'bold', 'italic', 'align'] as const;

  /** Sets a measure of how a kind of part looks, as a kind of paragraph's is set: the format says nothing of a part of which nothing is left. */
  function setPartLook(f: F, id: string, key: keyof Look, value: unknown) {
    const parts = (f.parts ??= {});
    const look = (parts[id] ??= {});
    setLook(look, key, value);
    if (!Object.keys(look).length) delete parts[id];
    if (!Object.keys(parts).length) delete f.parts;
  }

  /** Whether a kind of part has a page of its own where nothing is said: as the kinds it is based on have it. */
  function ownPageOf(id: string): boolean {
    for (let at: string | null | undefined = id, n = 0; at && n < 8; n++) {
      if (at === 'own-page') return true;
      at = partSpec(at)?.basedOn;
    }
    return false;
  }

  /**
   * The rows of a kind of part: whether it has a page of its own, then the
   * one form; of the title page first what it shows and whether the title
   * is printed, which were Look's part *Front page* (record 0154).
   */
  function partRows(id: string): Row<F>[] {
    const ownPage = toggle(
      t('format-part-own-page'),
      {
        get: (f) => f.parts?.[id]?.ownPage ?? ownPageOf(id),
        set: (f, on) => {
          const parts = (f.parts ??= {});
          (parts[id] ??= {}).ownPage = on;
        },
      },
      { path: `parts.${id}.ownPage` },
    );
    const form = lookRows<F>(
      'paragraph',
      { get: (f) => f.parts?.[id], set: (f, key, value) => setPartLook(f, id, key, value) },
      {
        only: PART_MEASURES,
        hints: false,
        resolved: things[`part-${id}`],
        fonts: fontGroups,
        path: (key) => `parts.${id}.${key}`,
      },
    );
    return id === 'title-page' ? [...titleRows, ownPage] : [ownPage, ...form];
  }

  /** The measures of the one form the notes and the entries of the bibliography have: their letters and the spacing of their lines. */
  const SET_MEASURES = ['font', 'colour', 'size', 'lineSpacing'] as const;

  /** The rows of the one form of a thing that the format holds whole: the notes, the bibliography. */
  function formOf(at: 'notes' | 'bibliography'): Row<F>[] {
    return lookRows<F>(
      'paragraph',
      { get: (f) => f[at], set: (f, key, value) => setLook(f[at], key, value) },
      {
        only: SET_MEASURES,
        base: 'text',
        hints: false,
        resolved: things[at],
        fonts: fontGroups,
        path: (key) => `${at}.${key}`,
      },
    );
  }

  const noteRows: Row<F>[] = $derived([
    chosen(t('format-notes-kind'), 'notes.kind', [
      ['footnotes', t('format-notes-footnotes')],
      ['endnotes', t('format-notes-endnotes')],
    ]),
    ...formOf('notes'),
    text(t('format-notes-title'), 'notes.title', { when: (f) => f.notes.kind === 'endnotes' }),
  ]);

  const bibliographyRows: Row<F>[] = $derived([
    text(t('format-bibliography-title'), 'bibliography.title'),
    toggle(
      t('format-bibliography-new-page'),
      {
        get: (f) => f.bibliography.newPage === true,
        set: (f, on) => (f.bibliography.newPage = on),
      },
      { path: 'bibliography.newPage' },
    ),
    length(t('format-bibliography-hanging-indent'), 'bibliography.hangingIndent'),
    length(t('format-bibliography-entry-spacing'), 'bibliography.entrySpacing'),
    ...formOf('bibliography'),
  ]);

  /** How figures or tables are called and told apart from what is said of them. */
  function namingRows(kind: CaptionedKind, c: Captioned | undefined): Row<Captioned>[] {
    const number = c ? called(c) : '1';
    const at = kind === 'figure' ? 'figures' : 'tables';
    // What a figure or a table is called is asked only where they are numbered (records 0133, 0140).
    const named = (c: Captioned) => !!c.numbered;
    const other = (c: Captioned) => named(c) && between(c.separator, kind) === 'other';
    const numbering: Row<Captioned>[] = [
      captions.toggle(
        kind === 'figure' ? t('format-figures-numbered') : t('format-tables-numbered'),
        {
          get: (c) => !!c.numbered,
          set: (c, v) => {
            c.numbered = v;
          },
        },
        { path: `${at}.numbered` },
      ),
    ];
    return [
      ...numbering,
      captions.text(t('format-captioned-called', { kind }), 'label', { when: named }),
      captions.text(t('format-captioned-reference'), 'reference', { when: named }),
      captions.toggle(t('format-captioned-label-bold'), 'labelBold', { when: named }),
      captions.toggle(t('format-captioned-label-italic'), 'labelItalic', { when: named }),
      captions.choice(
        t('format-captioned-between', { kind }),
        {
          get: (c) => between(c.separator, kind),
          set: (c, v) => setBetween(c, v as Between, kind),
        },
        [
          ['stop', t('format-between-stop', { called: number, kind })],
          ['colon', t('format-between-colon', { called: number, kind })],
          ['line', t('format-between-line', { kind })],
          ['other', t('format-between-other')],
        ],
        { path: `${at}.separator`, when: named },
      ),
      captions.text(
        t('format-captioned-separator'),
        {
          get: (c) => c.separator.replaceAll('\n', ''),
          set: (c, v) => setSeparator(c, v, c.separator.includes('\n'), kind),
        },
        { when: other },
      ),
      captions.toggle(
        t('format-captioned-own-line', { kind }),
        {
          get: (c) => c.separator.includes('\n'),
          set: (c, v) => setSeparator(c, c.separator, v, kind),
        },
        { when: other },
      ),
      { subheading: t('format-caption', { kind }) },
      captions.choice(t('format-caption-stands', { kind }), 'captionPosition', [
        ['below', t('format-caption-below', { kind })],
        ['above', t('format-caption-above', { kind })],
      ]),
      ...lookRows<Captioned>(
        'paragraph',
        {
          get: (c) => c.caption,
          set: (c, key, value) => setLook((c.caption ??= {}), key, value),
        },
        {
          only: CAPTION_MEASURES,
          base: 'text',
          hints: false,
          resolved: things[`${kind}-caption`],
          fonts: fontGroups,
          path: (key) => `${at}.caption.${key}`,
        },
      ),
    ];
  }

  /** Where figures or tables stand. */
  function placingRows(kind: CaptionedKind): Row<Captioned>[] {
    return [
      { subheading: t('format-captioned-where', { kind }) },
      captions.choice(t('format-captioned-stand', { kind }), 'align', stands),
      captions.toggle(t('format-captioned-wrap'), 'wrap', { when: (c) => c.align !== 'center' }),
      captions.choice(t('format-captioned-placement'), 'placement', [
        ['in-text', t('format-captioned-in-text')],
        ['at-end', t('format-captioned-at-end')],
      ]),
      captions.text(t('format-captioned-end-title', { kind }), 'endTitle', {
        when: (c) => c.placement === 'at-end',
      }),
    ];
  }

  const figureNaming = $derived(namingRows('figure', effective?.figures));
  const figurePlacing = $derived(placingRows('figure'));
  const tableNaming = $derived(namingRows('table', effective?.tables));
  const tablePlacing = $derived(placingRows('table'));

  const tableRows: Row<F>[] = $derived([
    { subheading: t('format-table-inside') },
    chosen(t('format-table-rules'), 'tables.rules', [
      ['horizontal', t('format-table-rules-horizontal')],
      ['grid', t('format-table-rules-grid')],
      ['none', t('format-table-rules-none')],
    ]),
    toggle(t('format-table-header-bold'), 'tables.headerBold'),
    number(t('format-size'), 'tables.size', ptOrText()),
    chosen(t('format-line-spacing'), 'tables.lineSpacing', spacingsOrText),
  ]);

  /** Equations, under a heading of the rank of Figures and Tables. */
  const equationRows: Row<F>[] = $derived([
    chosen(t('format-equations-stand'), 'equations.align', stands),
    text(t('format-equations-before'), 'equations.beforeNumber'),
    text(t('format-equations-after'), 'equations.afterNumber'),
  ]);

  /**
   * The rows of what is pointed at, the one form of it, and what they set:
   * the text's font with its rows, where it is text.
   */
  const pointedForm = $derived.by(
    (): {
      target: unknown;
      rows: Row<never>[];
      prefix?: string;
      text?: boolean;
    } | null => {
      const f = effective;
      if (!f || !pointed) return null;
      const read = readWhat(pointed);
      const as = <T,>(target: T, rows: Row<T>[], prefix?: string) => ({
        target,
        rows: rows as Row<never>[],
        ...(prefix ? { prefix } : {}),
      });
      switch (read.sort) {
        case 'text':
          return { ...as(f, typeRows), text: true };
        case 'kind':
          return read.id === 'text'
            ? { ...as(f, typeRows), text: true }
            : as(f, kindRows.get(read.id) ?? []);
        case 'heading': {
          const i = Math.min(read.level, f.headings.levels.length) - 1;
          const level = f.headings.levels[i];
          return level ? as(level, levelRows[i] ?? []) : null;
        }
        case 'note':
          return as(f, noteRows);
        case 'bibliography':
          return as(f, bibliographyRows);
        case 'front':
          return as(f, titleRows);
        case 'header':
          return as(f, headerLook);
        case 'footer':
          return as(f, footerLook);
        case 'page':
          return as(f, pageRows);
        case 'figure':
          return as(f.figures, figureNaming, 'figures.');
        case 'table':
          return as(f.tables, tableNaming, 'tables.');
        case 'part':
          return as(f, partRows(read.id));
      }
    },
  );

  // ---- the kinds of paragraph and of words ----

  /** A kind as the part of the kinds lists it: its name, and what it is based on, by name. */
  interface Listed {
    id: string;
    family: KindFamily;
    label: string;
    /** What it is based on, by name; nothing for text itself. */
    base: string;
  }

  /** The name of a kind, of the catalogue or the writer's own. */
  function kindName(id: string): string {
    return specOf(id)?.label() ?? passageKinds.find((k) => k.id === id)?.name ?? id;
  }

  /** What a kind is based on, by name: text, or plain words, where it says nothing; nothing for text itself. */
  function baseOf(id: string, family: KindFamily, basedOn: string | undefined): string {
    if (id === 'text') return '';
    if (basedOn) return kindName(basedOn);
    return family === 'words' ? t('editor-plain-words') : t('editor-text');
  }

  // The kinds of paragraph this document uses, and whether it cites a work,
  // gathered a moment after the text changes, not at every key.
  let inUse = $state.raw<string[]>([]);
  let cites = $state(false);
  function gatherKinds() {
    const found = new Set<string>();
    for (const id of project.tree(at).sequence)
      for (const b of project.blocksOf(id)) if (b.kind === 'paragraph') found.add(b.name);
    const list = [...found];
    if (list.join('\n') !== inUse.join('\n')) inUse = list;
    const now = project.usedReferences(at).length > 0;
    if (now !== cites) cites = now;
    shown.read(documentHas(project, at));
  }

  /**
   * Whether the reference style stands among the first rows: where the
   * document cites a work, where the style is changed for it, or where what
   * it is names a style of its own otherwise than the plain document. A
   * document that does not cite has the style under the notes only, where
   * it is there for whoever looks.
   */
  const citing = $derived(
    cites ||
      changes.from.has('style') ||
      (choice.template !== PLAIN_TEMPLATE && !!template?.look?.style),
  );
  $effect(() => {
    void at;
    untrack(() => shown.forget());
    untrack(gatherKinds);
    return project.onChange(gatherKinds, 1000);
  });

  // ---- what is shown (record 0140) ----

  /**
   * The parts of Look the document has what they set for: line numbers
   * where lines are numbered, the warning of quotations where it is on in
   * the type or the document, the reference style where the document
   * cites or chose one itself; the rest by what stands in it.
   */
  const shown = new LookShown(
    () => ({
      pageLines: !!(layout?.lineNumbers || effective?.lineNumbers),
      citing: cites || changes.from.has('style'),
      quotations: !!((layout && warns(layout)) || (effective && warns(effective))),
    }),
    () => editingType,
  );
  // What is shown stays shown while Look is on this document.
  $effect(() => shown.keep());

  /**
   * Every kind, with its look as resolved: those this document uses first,
   * then the catalogue's in their groups, then the writer's own. The layout
   * says of each only what differs; the base look of the kind, and the
   * kinds it is based on, give the rest (ADR 0040).
   */
  /** The two families of kinds, each under a heading of its own, named as the bar's menus name them. */
  const FAMILIES: readonly KindFamily[] = ['paragraph', 'words'];
  const familyWords = $derived<Record<KindFamily, string>>({
    paragraph: t('look-at-paragraph-kinds'),
    words: t('look-at-words-kinds'),
  });

  const kindGroups = $derived.by<{ id: string; label: string; kinds: Listed[] }[]>(() => {
    const all: Listed[] = [
      ...CATALOGUE.map((k): Listed => ({
        id: k.id,
        family: k.family,
        label: k.label(),
        base: baseOf(k.id, k.family, k.basedOn),
      })),
      ...passageKinds.map((k): Listed => ({
        id: k.id,
        family: k.family,
        label: k.name,
        base: baseOf(k.id, k.family, k.basedOn || undefined),
      })),
    ];
    const used = new Set(inUse.filter((id) => all.some((k) => k.id === id)));
    return [
      {
        id: 'in-use',
        label: t('look-kinds-in-use'),
        kinds: all.filter((k) => used.has(k.id)),
      },
      ...GROUPS.map((g) => ({
        id: g.id,
        label: g.label(),
        kinds: all.filter(
          (k) => g.kinds.includes(k.id) && !used.has(k.id) && CATALOGUE.some((c) => c.id === k.id),
        ),
      })),
      {
        id: 'own',
        label: t('editor-kinds-own'),
        kinds: all.filter((k) => passageKinds.some((p) => p.id === k.id) && !used.has(k.id)),
      },
    ].filter((g) => g.kinds.length);
  });

  // The look of every kind as it will stand, resolved by the core against
  // the base looks, the kinds each is based on and what the layout says;
  // again a moment after each change (ADR 0040).
  let resolved = $state.raw<KindLooks>({});
  /** Why the looks could not be resolved, the last time they were asked for. */
  let resolvedProblem = $state<string | null>(null);
  const ownKinds = $derived<OwnKind[]>(
    passageKinds.map(({ id, name, family, basedOn, look }) => ({
      id,
      name,
      family,
      basedOn,
      look,
    })),
  );
  $effect(() => {
    if (!effective) return;
    const snapshot = JSON.stringify($state.snapshot(effective));
    const kinds = ownKinds;
    const timer = setTimeout(() => {
      formatLooks(JSON.parse(snapshot), kinds).then(
        (looks) => {
          resolved = looks.kinds;
          things = looks.things;
          resolvedProblem = null;
        },
        (error) => {
          // Not the looks of the layout before: each kind says it could not be worked out.
          console.error('the looks of the kinds could not be resolved', error);
          resolved = {};
          things = {};
          resolvedProblem = describeError(error) ?? String(error);
        },
      );
    }, 150);
    return () => clearTimeout(timer);
  });

  /** The rows of each kind's look, which write into the layout's table of kinds, by the id of the kind. */
  const kindRows = $derived(
    new Map(
      kindGroups
        .flatMap((g) => g.kinds)
        .map((k) => [
          k.id,
          lookRows<F>(
            k.family,
            {
              get: (f) => f.kinds?.[k.id],
              set: (f, key, value) => setKindLook(f, k.id, key, value),
            },
            {
              sign: k.id === 'break',
              hints: false,
              resolved: resolved[k.id]?.look,
              path: (key) => `kinds.${k.id}.${key}`,
              fonts: fontGroups,
            },
          ),
        ]),
    ),
  );

  /** Whether the layout as used says anything of a kind. */
  const says = (f: F, id: string) => Object.keys(f.kinds?.[id] ?? {}).length > 0;
  /** Whether the document changes anything of a kind. */
  const changesKind = (id: string) =>
    pathsOf(changes.changes).some((p) => p.startsWith(`kinds.${id}.`));

  // ---- finding ----

  /** Whether words of the search are in a row's label. */
  function fits(words: string | undefined): boolean {
    const q = query.trim().toLocaleLowerCase(languages.current);
    return !!words && words.toLocaleLowerCase(languages.current).includes(q);
  }
  /** The rows of a part that the search finds, without its headings and notes. */
  function found<T>(rows: Row<T>[]): Row<T>[] {
    return rows.filter((r) => 'kind' in r && fits(r.label));
  }
  /** What the search finds, part by part: rows that set the layout as used. */
  const foundRows = $derived.by(() => {
    if (!searching) return [];
    const parts: [LookSection, Row<F>[]][] = [
      [
        'page',
        [
          ...pageRows,
          ...headerSwitches,
          ...headerLook,
          ...footerSwitches,
          ...footerLook,
          ...numberingRows,
        ],
      ],
      ['type', typeRows],
      ['paragraphs', [...paragraphRows, ...quotationRows]],
      ['headings', headingRows],
      ['numbers', numbersRows],
      ['notes', [...noteRows, ...bibliographyRows]],
      ['figures', [...tableRows, ...equationRows]],
      ['contents', titleRows],
    ];
    return parts.map(([key, rows]) => ({ key, rows: found(rows) })).filter((p) => p.rows.length);
  });
  /** What the search finds of the rows of figures and of tables, which set what is said of each (records 0133, 0140). */
  const foundCaptioned = $derived(
    searching
      ? [
          { kind: 'figure' as const, rows: found([...figureNaming, ...figurePlacing]) },
          { kind: 'table' as const, rows: found([...tableNaming, ...tablePlacing]) },
        ].filter((c) => c.rows.length)
      : [],
  );
  const foundFont = $derived(searching && fits(t('format-typeface')));
  const foundKinds = $derived(
    searching ? kindGroups.flatMap((g) => g.kinds).filter((k) => fits(k.label)) : [],
  );
  const foundStyle = $derived(searching && fits(t('look-style')));
  const foundNothing = $derived(
    searching &&
      !foundRows.length &&
      !foundCaptioned.length &&
      !foundFont &&
      !foundKinds.length &&
      !foundStyle,
  );

  // ---- what is changed, in words ----

  /** A change by the words of its row: "Font", "Quotation: italic". */
  function changeWords(path: string): string {
    if (path === 'font.family') return t('format-typeface');
    const kind = /^kinds\.([\w-]+)\.(\w+)$/.exec(path);
    if (kind) {
      const row = (kindRows.get(kind[1]) ?? []).find((r) => 'path' in r && r.path === path);
      return `${kindName(kind[1])}: ${row && 'label' in row ? row.label : kind[2]}`;
    }
    if (path === 'headings.levels') return t('look-heading-levels');
    const place = /^(header|footer)\.(even\.)?(left|center|right)$/.exec(path);
    if (place) {
      const which = marginWords[place[1] as Which];
      const where = place[2] ? `${t('format-margin-left-pages')}, ` : '';
      return `${which}: ${where}${sideWords[place[3] as Side]}`;
    }
    const margin = /^(header|footer)\./.exec(path);
    for (const rows of [
      typeRows,
      pageRows,
      numberingRows,
      paragraphRows,
      headingRows,
      quotationRows,
      numbersRows,
      noteRows,
      bibliographyRows,
      tableRows,
      equationRows,
      titleRows,
    ] as Row<F>[][]) {
      const row = rows.find((r) => 'kind' in r && (r.path ?? r.at) === path);
      if (row && 'label' in row) return row.label;
    }
    if (margin) {
      const which = margin[1] as Which;
      const rows =
        which === 'header'
          ? [...headerSwitches, ...headerLook]
          : [...footerSwitches, ...footerLook];
      const row = rows.find((r) => 'kind' in r && r.path === path);
      if (row && 'label' in row) return `${marginWords[which]}: ${row.label}`;
    }
    for (const [prefix, rows] of [
      ['figures.', [...figureNaming, ...figurePlacing]],
      ['tables.', [...tableNaming, ...tablePlacing]],
    ] as [string, Row<Captioned>[]][]) {
      if (!path.startsWith(prefix)) continue;
      const row = rows.find((r) => 'kind' in r && (r.path ?? prefix + r.at) === path);
      if (row && 'label' in row)
        return `${prefix === 'figures.' ? t('format-figures') : t('format-tables')}: ${row.label}`;
    }
    return path;
  }
  const changeList = $derived(
    pathsOf(changes.changes).map((path) => ({
      path,
      words: changeWords(path),
      who: changes.from.get(path)!,
    })),
  );
</script>

{#snippet fromLine(path: string)}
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

<!-- The header or the footer (ADR 0057): first whether it is shown, then
     its three places, each a list of items, then how it is set. -->
{#snippet marginRows(f: F, which: Which, switches: Row<F>[], look: Row<F>[])}
  {@const m = f[which]}
  <h4 data-at={which}>{marginWords[which]}</h4>
  <Settings target={f} rows={switches} {from} />
  {#if m.shown}
    {#if m.alternate}<h5>{t('format-margin-right-pages')}</h5>{/if}
    {@render placeRows(m, which, '')}
    {#if m.alternate && m.even}
      <h5>{t('format-margin-left-pages')}</h5>
      {@render placeRows(m.even, which, 'even.')}
    {/if}
    <Settings target={f} rows={look} {from} />
  {/if}
{/snippet}

{#snippet placeRows(sides: Sides, which: Which, even: string)}
  {#each SIDES as side (side)}
    <div class="row margin-place" data-place="{which}.{even}{side}">
      <span class="what">{sideWords[side]}</span>
      <span class="items">
        {#each sides[side] as item, i (i)}
          <span class="item" data-item={item.kind}>
            {#if item.kind === 'text'}
              <input
                class="words"
                value={item.text}
                placeholder={t('format-margin-text-placeholder')}
                aria-label={itemWords('text')}
                oninput={(e) => setWords(sides, side, i, e.currentTarget.value)}
              />
            {:else}{itemWords(item.kind)}{/if}
            <button
              type="button"
              class="remove"
              aria-label={t('format-margin-remove', { item: itemWords(item.kind) })}
              onclick={() => removeItem(sides, side, i)}>×</button
            >
          </span>
        {/each}
        <select
          class="add"
          aria-label="{sideWords[side]}: {t('format-margin-add')}"
          value=""
          onchange={(e) => {
            addItem(sides, side, e.currentTarget.value);
            e.currentTarget.value = '';
          }}
        >
          <option value="">{t('format-margin-add')}</option>
          {#each ITEMS as kind (kind)}<option value={kind}>{itemWords(kind)}</option>{/each}
        </select>
      </span>
    </div>
    {@render fromLine(`${which}.${even}${side}`)}
  {/each}
{/snippet}

{#snippet fontRow(f: F)}
  <label class="row">
    <span class="what">{t('format-typeface')}</span>
    <select
      value={f.font.family}
      onchange={(e) => (f.font.family = e.currentTarget.value)}
      data-font
    >
      {#each fontGroups as group (group.label)}
        <optgroup label={group.label}>
          {#each group.fonts as family (family)}<option value={family}>{family}</option>{/each}
        </optgroup>
      {/each}
    </select>
  </label>
  {@render fromLine('font.family')}
{/snippet}

{#snippet kindLook(f: F, k: Listed)}
  {@const said = says(f, k.id)}
  {@const look = resolved[k.id]?.look}
  <details
    open={openKinds.has(k.id)}
    ontoggle={(e) => (e.currentTarget.open ? openKinds.add(k.id) : openKinds.delete(k.id))}
    data-kind={k.id}
    data-said={said ? '' : null}
    data-changed={changesKind(k.id) ? '' : null}
  >
    <summary>
      <strong>{k.label}</strong>
      <span class="said" class:quiet={!said}
        >{said ? lookWords(f.kinds?.[k.id], k.family) : t('format-kind-as-base')}</span
      >
    </summary>
    <p class="base">
      {k.base ? t('format-kind-based-on', { base: k.base }) : t('format-kind-text-note')}
    </p>
    {#if look}
      {@const words = resolvedWords(look, k.family, resolved.text?.look)}
      <p class="resolved" data-resolved>
        {words ? t('format-kind-resolved', { look: words }) : t('format-kind-resolved-nothing')}
      </p>
    {:else if resolvedProblem}
      <p class="resolved problem" data-resolved>
        {t('format-kind-resolved-failed', { reason: resolvedProblem })}
      </p>
    {/if}
    <Settings target={f} rows={kindRows.get(k.id) ?? []} {from} />
    {#if k.family === 'paragraph'}
      {@const digit = digitOfKind(kindKeys, k.id) ?? ''}
      <label class="row" data-kind-key>
        <span class="what">{t('look-kind-key')}</span>
        <!-- Text has Ctrl+Alt+0 in every document type, and no other. -->
        <select
          value={digit}
          disabled={k.id === 'text' || !template}
          onchange={(e) => setKindKey(k.id, e.currentTarget.value)}
        >
          {#if k.id !== 'text'}<option value="">{t('look-kind-key-none')}</option>{/if}
          {#each KEY_DIGITS.filter((d) => (k.id === 'text') === (d === '0')) as d (d)}
            {@const other = kindKeys[d] && kindKeys[d] !== k.id ? kindKeys[d] : null}
            <option value={d}
              >{other
                ? t('look-kind-key-taken', {
                    keys: keyLabel(keysOfDigit(d)),
                    kind: kindName(other),
                  })
                : keyLabel(keysOfDigit(d))}</option
            >
          {/each}
        </select>
      </label>
    {/if}
  </details>
{/snippet}

{#snippet captioned(
  c: Captioned,
  kind: CaptionedKind,
  naming: Row<Captioned>[],
  placing: Row<Captioned>[],
)}
  {@const prefix = kind === 'figure' ? 'figures.' : 'tables.'}
  <Settings target={c} rows={naming} {from} {prefix} />
  <Settings target={c} rows={placing} {from} {prefix} />
  {#if c.placement === 'at-end'}
    <label class="row">
      <span class="what"
        >{t('format-captioned-placeholder')}{#if !c.placeholder.includes('{}')}<small class="bad"
            >{t('format-captioned-placeholder-missing')}</small
          >{/if}</span
      >
      <input
        class:invalid={!c.placeholder.includes('{}')}
        bind:value={c.placeholder}
        spellcheck="false"
      />
    </label>
    {@render fromLine(`${prefix}placeholder`)}
  {/if}
{/snippet}

{#snippet styleRow(f: F)}
  <label class="row" data-style-row>
    <span class="what">{t('look-style')}</span>
    <select
      value={f.style ?? ''}
      onchange={(e) => {
        const v = e.currentTarget.value;
        if (v === '…') {
          e.currentTarget.value = f.style ?? '';
          browsing = true;
        } else if (v) chooseStyle(v);
      }}
    >
      {#each styleGroups() as [name, styles] (name)}
        <optgroup label={name}>
          {#each styles as s (s.id)}
            <!-- The style of the document by the name its copy has (record 0183). -->
            <option value={s.id}
              >{s.id === heldStyle?.id && heldStyle.title ? heldStyle.title : s.title}</option
            >
          {/each}
        </optgroup>
      {/each}
      {#if f.style && !documents.style(f.style)}
        <option value={f.style} data-held={heldStyle ? '' : undefined}
          >{heldStyle
            ? t('style-held', { name: heldStyle.title || heldStyle.id })
            : f.style}</option
        >
      {/if}
      <option value="…">{t('preview-style-more')}</option>
    </select>
  </label>
  {@render fromLine('style')}
{/snippet}

<aside class="panel look" aria-label={t('look-title')}>
  <header>
    <h2>{t('look-title')}</h2>
    <IconButton label={t('look-hide')} size="sm" onclick={onclose}><X size={15} /></IconButton>
  </header>
  {#if editingType}
    <!-- Over all the parts, so that Done is in view wherever the panel is scrolled. -->
    <div class="editing" data-editing>
      <span>{t('look-editing', { name: typeName })}</span>
      <Button size="sm" variant="primary" onclick={() => (lookUi.editing = null)}
        >{t('look-done')}</Button
      >
    </div>
  {/if}

  <div class="through settings" bind:this={form} onscroll={follow}>
    <!-- What the document is, and what it sets otherwise than its type. -->
    <LookHead
      type={choice.template}
      {typeName}
      count={documentChanges.look + documentChanges.requirements}
      differs={documentChanges.look + documentChanges.requirements > 0}
      own={ownType}
      editing={editingType}
      {saving}
      ondocumenttype={() => aboutDocumentUi.open({ project, at, section: 'type' })}
      onsaveto={() => void saveType(null)}
      onsaveas={(name) => void saveType(name)}
      onreset={reset}
    >
      <!-- Where the changes hold: the whole document, or only an element under it (ADR 0059). -->
      {#if candidates.length}
        <label class="scope-line">
          <span>{t('look-scope')}</span>
          <select
            class="scope"
            data-scope={target === at ? '' : target}
            value={target === at ? '' : target}
            onfocus={lookHere}
            onchange={(e) => chooseScope(e.currentTarget.value || null)}
          >
            <option value="">{t('look-scope-document', { name: nameOf(at) })}</option>
            {#each candidates as id (id)}
              <option value={id}>{t('look-scope-only', { name: nameOf(id) })}</option>
            {/each}
          </select>
        </label>
      {/if}
    </LookHead>

    <label class="search">
      <Search size={14} />
      <input
        type="search"
        bind:value={query}
        placeholder={t('look-search')}
        aria-label={t('look-search')}
        spellcheck="false"
      />
    </label>

    {#if !effective}
      <div class="centre">
        {#if error}<p class="error">{error}</p>{:else}<Spinner size={20} />{/if}
      </div>
    {:else}
      {@const f = effective}
      {#if error}<p class="error selectable" role="alert">{error}</p>{/if}

      {#if searching}
        <div class="finds" data-found>
          {#if foundFont}
            <h4>{sectionWords.type}</h4>
            {@render fontRow(f)}
          {/if}
          {#each foundRows as part (part.key)}
            {#if !(foundFont && part.key === 'type')}<h4>{sectionWords[part.key]}</h4>{/if}
            <Settings target={f} rows={part.rows} {from} />
          {/each}
          {#each foundCaptioned as c (c.kind)}
            <h4>{c.kind === 'figure' ? t('format-figures') : t('format-tables')}</h4>
            <Settings
              target={c.kind === 'figure' ? f.figures : f.tables}
              rows={c.rows}
              {from}
              prefix={c.kind === 'figure' ? 'figures.' : 'tables.'}
            />
          {/each}
          {#each FAMILIES as family (family)}
            {@const kinds = foundKinds.filter((k) => k.family === family)}
            {#if kinds.length}
              <h4>{familyWords[family]}</h4>
              {#each kinds as k (k.id)}{@render kindLook(f, k)}{/each}
            {/if}
          {/each}
          {#if foundStyle}
            <h4>{t('look-at-citations')}</h4>
            {@render styleRow(f)}
          {/if}
          {#if foundNothing}<p class="hint">{t('look-search-nothing')}</p>{/if}
        </div>
      {:else}
        <!-- What is pointed at, on the pages or by the cursor in the text, with its rows (stage 12). -->
        {#if pointed && pointedForm}
          {@const form = pointedForm}
          <section class="pointed" data-pointed={pointed}>
            <h3>{whatWords(pointed, project)}</h3>
            <p class="hint" data-pointed-where>
              {target === at
                ? t('look-pointed-whole')
                : t('look-pointed-only', { name: nameOf(target) })}
            </p>
            {#if form.text}{@render fontRow(f)}{/if}
            <Settings
              target={form.target as never}
              rows={form.rows}
              {from}
              prefix={form.prefix ?? ''}
            />
          </section>
        {/if}

        <!-- The rows most writers reach for, each also in its part below. -->
        <section class="first" data-first>
          {@render fontRow(f)}
          <Settings target={f} rows={firstRows} {from} />
          {#if citing}{@render styleRow(f)}{/if}
        </section>

        <nav class="chips" aria-label={t('look-sections')}>
          {#each SHOWN.filter((key) => shown.part(key)) as key (key)}
            <button
              type="button"
              class:current={section === key}
              data-section={key}
              onclick={() => go(key)}>{sectionWords[key]}</button
            >
          {/each}
        </nav>

        <section class="part" data-part="page">
          <h3>{sectionWords.page}</h3>
          <Settings target={f} rows={pageRows} {from} />
          <ArrangementSection
            {f}
            ongo={(which) => {
              const at = form?.querySelector<HTMLElement>(`h4[data-at="${which}"]`);
              if (form && at) scrollTo(form, at, 'smooth');
            }}
          />
          {@render marginRows(f, 'header', headerSwitches, headerLook)}
          {@render marginRows(f, 'footer', footerSwitches, footerLook)}
          <Settings target={f} rows={numberingRows} {from} />
        </section>

        <section class="part" data-part="type">
          <h3>{sectionWords.type}</h3>
          {@render fontRow(f)}
          <Settings target={f} rows={typeRows} {from} />
        </section>

        <section class="part" data-part="paragraphs">
          <h3>{sectionWords.paragraphs}</h3>
          <Settings target={f} rows={paragraphRows} {from} />
          {#if shown.piece('paragraphs:quotations')}
            <h4 data-at="quotations">{t('look-at-quotations-warning')}</h4>
            <Settings target={f} rows={quotationRows} {from} />
          {/if}
          <!-- The kinds of paragraph, then the kinds of words, each in the groups of the catalogue. -->
          {#each FAMILIES as family (family)}
            <h4 data-at={family === 'paragraph' ? 'kinds' : 'words-kinds'}>
              {familyWords[family]}
            </h4>
            {#each kindGroups as group (group.id)}
              {@const kinds = group.kinds.filter((k) => k.family === family)}
              {#if kinds.length}
                <h5>{group.label}</h5>
                {#each kinds as k (k.id)}{@render kindLook(f, k)}{/each}
              {/if}
            {/each}
          {/each}
        </section>

        <section class="part" data-part="headings">
          <h3>{sectionWords.headings}</h3>
          <Settings target={f} rows={headingRows} {from} />
          <h4>{t('look-heading-levels')}</h4>
          {@render fromLine('headings.levels')}
          {#each f.headings.levels as level, i (i)}
            <details class="level" data-level={i + 1} open={i === 0}>
              <summary>
                <strong>{t('format-level', { number: i + 1 })}</strong>
                <span class="said">{levelWords(level, i)}</span>
              </summary>
              <Settings target={level} rows={levelRows[i] ?? []} />
            </details>
          {/each}
          <div class="actions">
            <Button size="sm" disabled={f.headings.levels.length >= 6} onclick={addLevel}>
              {#snippet icon()}<Plus size={13} />{/snippet}
              {t('format-level-add')}
            </Button>
            <Button
              size="sm"
              disabled={f.headings.levels.length <= 1}
              onclick={() => f.headings.levels.pop()}
            >
              {#snippet icon()}<Minus size={13} />{/snippet}
              {t('format-level-remove')}
            </Button>
          </div>
        </section>

        {#if shown.part('numbers')}
          <section class="part" data-part="numbers">
            <h3>{sectionWords.numbers}</h3>
            <Settings target={f} rows={numbersRows} {from} />
          </section>
        {/if}

        {#if shown.part('notes')}
          <section class="part" data-part="notes">
            <h3>{sectionWords.notes}</h3>
            {#if shown.piece('notes:notes')}
              <Settings target={f} rows={noteRows} {from} />
            {/if}
            {#if shown.piece('notes:citations')}
              <h4 data-at="citations">{t('look-at-citations')}</h4>
              {@render styleRow(f)}
              <div class="actions">
                <Button size="sm" onclick={() => (editingStyle = effective?.style ?? choice.style)}
                  >{t('look-style-change')}</Button
                >
                <Button size="sm" data-new-style onclick={() => (makingStyle = true)}
                  >{t('style-new')}</Button
                >
              </div>
            {/if}
            {#if shown.piece('notes:bibliography')}
              <h4 data-at="bibliography">{t('look-at-bibliography')}</h4>
              <Settings target={f} rows={bibliographyRows} {from} />
            {/if}
          </section>
        {/if}

        {#if shown.part('figures')}
          <section class="part" data-part="figures">
            <h3>{sectionWords.figures}</h3>
            {#if shown.piece('figures:figures')}
              <h4 data-at="figures">{t('format-figures')}</h4>
              {@render captioned(f.figures, 'figure', figureNaming, figurePlacing)}
            {/if}
            {#if shown.piece('figures:tables')}
              <h4 data-at="tables">{t('format-tables')}</h4>
              {@render captioned(f.tables, 'table', tableNaming, tablePlacing)}
              <Settings target={f} rows={tableRows} {from} />
            {/if}
            {#if shown.piece('figures:equations')}
              <h4 data-at="equations">{t('format-equations')}</h4>
              <Settings target={f} rows={equationRows} {from} />
            {/if}
          </section>
        {/if}

        <section class="part" data-part="contents">
          <h3>{sectionWords.contents}</h3>
          <ContentsSection
            {project}
            {at}
            {ongo}
            editing={editingType ? template : null}
            everything={shown.all}
          >
            {#snippet look(kind: string)}
              <Settings target={f} rows={partRows(kind)} {from} />
            {/snippet}
          </ContentsSection>
        </section>

        <!-- The document type: where the look is taken from, and what this document changes. -->
        <section class="part" data-part="document-type">
          <h3>{sectionWords['document-type']}</h3>
          <TypeSection
            {project}
            {at}
            {target}
            {template}
            changes={changeList}
            onreset={takeAgain}
            onlookas={(id) => void lookAs(id)}
          />
        </section>

        <!-- Every part, so that a look is set up before the thing is there (record 0140). -->
        <label class="everything">
          <input
            type="checkbox"
            data-everything
            checked={shown.all}
            disabled={editingType}
            onchange={(e) => (shown.everything = e.currentTarget.checked)}
          />
          {t('look-show-everything')}
        </label>
      {/if}
    {/if}
  </div>
</aside>

{#if browsing}
  <StyleBrowser
    onchoose={(id) => {
      browsing = false;
      chooseStyle(id);
    }}
    onnew={() => {
      browsing = false;
      makingStyle = true;
    }}
    onclose={() => (browsing = false)}
  />
{/if}
{#if makingStyle}
  <NewStyleDialog
    oncreated={(id) => {
      makingStyle = false;
      // The document takes the new style, and it opens in the editor.
      chooseStyle(id);
      editingStyle = id;
    }}
    onclose={() => (makingStyle = false)}
  />
{/if}
{#if editingStyle}
  <StyleEditor
    id={editingStyle}
    xml={documents.style(editingStyle) ? undefined : project.styleCopy(editingStyle)?.xml}
    references={project.usedReferences(at)}
    language={inherited.settings.language}
    onsaved={(id) => {
      editingStyle = null;
      // What the style holds may have changed under the same name: the pages are made anew.
      documents.changed++;
      if (id) chooseStyle(id);
    }}
    onclose={() => (editingStyle = null)}
  />
{/if}

<style>
  .panel {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-width: 0;
    background: var(--paper-raised);
  }
  header {
    display: flex;
    align-items: center;
    gap: 2px;
    height: 40px;
    flex: none;
    padding: 0 8px 0 16px;
  }
  h2 {
    flex: 1;
    font-size: var(--text-md);
    font-weight: 600;
  }
  /* That a document type is being edited, with Done: it stays over the parts as they are scrolled. */
  .editing {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 8px;
    flex: none;
    padding: 6px 16px 8px;
    border-bottom: 1px solid var(--line);
    background: var(--accent-softer);
    color: var(--accent-strong);
    font-size: var(--text-sm);
  }
  .editing span {
    flex: 1 1 10em;
  }
  .through {
    flex: 1;
    min-height: 0;
    overflow-x: hidden;
    overflow-y: auto;
    padding: 4px 16px 20px;
  }
  /* The panel is narrow: the values take less room than in a window. */
  .through :global(.row) {
    grid-template-columns: minmax(0, 1fr) minmax(0, 140px);
    gap: 10px;
  }
  /* A place of the header or the footer: its items as chips, and a menu to add one. */
  .margin-place {
    align-items: start;
  }
  .items {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    min-width: 0;
  }
  .item {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 1px 2px 1px 8px;
    border: 1px solid var(--line);
    border-radius: 999px;
    font-size: var(--text-sm);
    background: var(--paper);
  }
  .item .words {
    width: 9em;
    padding: 0 4px;
    border: none;
    background: transparent;
  }
  .item .remove {
    width: 18px;
    height: 18px;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: var(--ink-3);
    cursor: pointer;
  }
  .item .remove:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .items .add {
    flex: 1 0 100%;
  }
  .through :global(.row.check) {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  /* Where the changes hold: a line of its own under the layout. */
  .scope-line {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    margin-top: 8px;
    font-size: var(--text-sm);
    color: var(--ink-2);
  }
  .scope-line select {
    flex: 1 1 12em;
    min-width: 0;
  }
  .again {
    padding: 0;
    border: none;
    background: transparent;
    color: var(--ink-3);
    font: inherit;
    font-size: var(--text-xs);
    text-decoration: underline;
    cursor: pointer;
  }
  .again:hover {
    color: var(--ink);
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 8px 0 4px;
  }
  .search {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 2px 0 10px;
    color: var(--ink-3);
  }
  .search input {
    flex: 1;
  }
  /* The first rows, before the parts. */
  .first {
    margin: 0 0 6px;
  }
  /* What is pointed at, over everything: its name, where its rows hold, and its rows. */
  .pointed {
    margin: 0 0 10px;
    padding: 4px 0 10px;
    border-bottom: 1px solid var(--line);
  }
  .pointed h3 {
    margin: 0;
  }
  .pointed .hint {
    margin: 2px 0 4px;
    font-size: var(--text-sm);
    color: var(--ink-3);
  }
  /* The chips that go to each part: one line, which stays at the top of the
     panel as it is scrolled and is moved sideways where it is too long. */
  .chips {
    position: sticky;
    top: -4px;
    z-index: 2;
    display: flex;
    flex-wrap: nowrap;
    gap: 4px;
    margin: 0 -16px 4px;
    padding: 8px 16px;
    overflow-x: auto;
    scrollbar-width: none;
    border-bottom: 1px solid var(--line);
    background: var(--paper-raised);
  }
  /* The chips that do not fit fade at the right edge of the bar, which is moved sideways. */
  .chips::after {
    content: '';
    position: sticky;
    right: -16px;
    flex: none;
    width: 32px;
    margin-left: -32px;
    background: linear-gradient(to right, transparent, var(--paper-raised));
    pointer-events: none;
  }
  .chips button {
    flex: none;
    white-space: nowrap;
    padding: 3px 9px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: transparent;
    color: var(--ink-2);
    font-size: var(--text-sm);
    cursor: pointer;
  }
  .chips button:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .chips button.current {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent-strong);
    font-weight: 500;
  }
  .finds h4:first-child {
    margin-top: 4px;
  }
  /* Each part under its heading, one after another. */
  .part {
    padding: 4px 0 10px;
  }
  .part + .part {
    border-top: 1px solid var(--line);
  }
  .part h3 {
    margin: 12px 0 6px;
    font-size: var(--text-lg);
  }
  .part h5 {
    margin: 14px 0 2px;
    font-size: var(--text-xs);
    font-weight: 500;
    color: var(--ink-3);
  }
  /* Show everything, at the foot, under the last part. */
  .everything {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 4px 0 16px;
    padding-top: 10px;
    border-top: 1px solid var(--line);
    color: var(--ink-3);
    cursor: pointer;
  }
  .everything input {
    accent-color: var(--accent);
  }
  .centre {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 120px;
  }
  details {
    margin-top: 6px;
    border: 1px solid var(--line);
    border-radius: var(--radius-m);
    padding: 0 10px;
  }
  details[open] {
    padding-bottom: 6px;
  }
  details[data-changed] {
    border-color: var(--accent);
  }
  summary {
    display: flex;
    align-items: baseline;
    gap: 8px;
    min-height: 34px;
    line-height: 34px;
    cursor: pointer;
    list-style-position: inside;
  }
  /* What the layout as used says of a kind, at the right of its line; quieter where it says nothing. */
  summary .said {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    text-align: right;
    font-size: var(--text-sm);
    color: var(--ink-2);
  }
  summary .said.quiet {
    color: var(--ink-4);
    font-style: italic;
  }
  .base,
  .resolved {
    margin: 0 0 6px;
    font-size: var(--text-sm);
    color: var(--ink-3);
    line-height: 1.5;
  }
  .resolved.problem {
    color: var(--danger);
  }
  /* A fault to mend, under the label of its row. */
  .what small.bad {
    color: var(--danger);
  }
  details :global(.row:last-child) {
    border-bottom: none;
  }
  .error {
    padding: 8px 12px;
    margin-bottom: 12px;
    border-radius: var(--radius-m);
    background: var(--danger-soft);
    color: var(--danger);
    white-space: pre-wrap;
  }
</style>
