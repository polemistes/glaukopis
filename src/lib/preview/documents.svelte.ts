/**
 * Reference styles and document types, as the interface holds them (record
 * 0149), and what a document reads of the type it holds (record 0184).
 *
 * A document holds its type as it was when it was chosen: the nearest
 * element at or over the one typeset that says a type holds it, or the top,
 * which holds the type a new document was given (`holderOf`, `heldAt`).
 * Everything about a document reads that (`typeFormatAt`, `typeAt`,
 * `formatFor`, `templateUsed`, `choice`), and never the type as this
 * computer has it, which is read only where it is the type itself that is
 * meant (`typeFormat`, `templateOf`): the chooser's list, a type being
 * edited, *Look as in…*, a type taken to be held.
 */

import {
  stylesList,
  toolsInfo,
  type DocumentFormat,
  type DocumentRequest,
  type ElementLook,
  type StyleSummary,
  type ToolsInfo,
} from '$lib/api/documents';
import {
  templatesComeTo,
  templatesGet,
  templatesList,
  templatesPlainChanges,
  templatesResetPlain,
  templatesSavePlain,
  type Template,
  type TemplateSummary,
} from '$lib/api/templates';
import { composed, type CompositionChanges } from '$lib/document/composition';
import { has, t } from '$lib/i18n';
import { countOf, laidOver, pathsOf, type LookChanges } from '$lib/look/changes';
import type { HeldType } from '$lib/project/model/changing/held-types';
import type { HeldStyle } from '$lib/project/model/changing/styles';
import { buildDocument } from '$lib/project/model/document';
import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { settings } from '$lib/state/settings.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { SvelteMap } from 'svelte/reactivity';

/** The template every document has when none is chosen: title page, body, notes, bibliography. */
export const PLAIN_TEMPLATE = 'plain';

/** The reference style where nothing says one: the plain document's, as it comes with the application. */
export const FIRST_STYLE = 'harvard-cite-them-right';

/** What a document uses: its type, and the reference style its look says. */
export interface Choice {
  /** The id of the document type. */
  template: string;
  /** The id of the reference style. */
  style: string;
}

/**
 * Where the type of a document is said and held (record 0184): the nearest
 * element at or over the one typeset that says a type, with the type it
 * says; else the top, which says none and holds the type it was given.
 */
export interface TypeHolder {
  holder: string;
  /** The id of the type the holder says; nothing where the top says none. */
  said?: string;
}

/** Where the type of the document typeset from `at` is said and held. */
export function holderOf(project: Project, at: string = PROJECT): TypeHolder {
  const way = project.pathTo(at);
  for (let i = way.length - 1; i >= 0; i--) {
    const said = project.node(way[i])?.document.template;
    if (said) return { holder: way[i], said };
  }
  return { holder: PROJECT };
}

/** What a holder holds, where it is the type it says. */
export function heldBy(project: Project, { holder, said }: TypeHolder): HeldType | undefined {
  const held = project.node(holder)?.heldType;
  return held && (!said || held.type.id === said) ? held : undefined;
}

/**
 * The type the document typeset from `at` holds: what its holder holds,
 * where that is the type it says; nothing where it holds none, or another
 * than it says, until it is given the type to hold (`holdTypes`).
 */
export function heldAt(project: Project, at: string = PROJECT): HeldType | undefined {
  return heldBy(project, holderOf(project, at));
}

/** The type a document is given that says none: the writer's usual, else the plain document. */
export const usualType = (): string => settings.value.defaultTemplate || PLAIN_TEMPLATE;

/**
 * The id of the type of the document typeset from `at`: the type its
 * holder says, else the one the top holds, else the writer's usual.
 */
export function typeIdAt(project: Project, at: string = PROJECT): string {
  const holder = holderOf(project, at);
  return holder.said || heldBy(project, holder)?.type.id || usualType();
}

class Documents {
  styles = $state.raw<StyleSummary[]>([]);
  templates = $state.raw<TemplateSummary[]>([]);
  tools = $state.raw<ToolsInfo | null>(null);
  loaded = $state(false);
  /** Rises when a type has been changed: what was made of it is made anew. */
  changed = $state(0);
  /** Rises when what a type comes to has been worked out: what waits for one follows it. */
  workedOut = $state(0);
  /** The writer's changes of the plain document; nothing where there are none. */
  plainChanges = $state.raw<LookChanges | null>(null);
  /** What each type the application has comes to, by its id; null for one that could not be worked out. */
  #comeTo = new SvelteMap<string, DocumentFormat | null>();
  #working = new Map<string, Promise<DocumentFormat>>();
  /**
   * The templates that have been read, by their ids; null for one that
   * could not be. Reactive, so that what chose by a template not yet read
   * chooses again when it arrives.
   */
  #templates = new SvelteMap<string, Template | null>();
  #reading = new Map<string, Promise<Template>>();
  #loading: Promise<void> | null = null;

  load(): Promise<void> {
    if (this.loaded) return Promise.resolve();
    this.#loading ??= this.reload();
    return this.#loading;
  }

  async reload() {
    try {
      const [styles, tools] = await Promise.all([stylesList(), toolsInfo()]);
      this.styles = styles;
      this.tools = tools;
      this.#comeTo.clear();
      this.#templates.clear();
      this.loaded = true;
    } catch (error) {
      notifyError(t('preview-reading-failed'), error);
    } finally {
      this.#loading = null;
    }
    // The templates apart: a document is made without them where they cannot be read.
    try {
      const [templates, plain] = await Promise.all([templatesList(), templatesPlainChanges()]);
      this.templates = templates;
      this.plainChanges = plain && countOf(plain) ? plain : null;
    } catch (error) {
      notifyError(t('preview-reading-failed'), error);
    }
  }

  /**
   * Keeps the writer's changes of the plain document, in place of those
   * before, and works every type out anew: they follow it. The documents
   * that hold a type do not (record 0184).
   */
  async savePlain(look: LookChanges) {
    await templatesSavePlain(look);
    this.changed++;
    await this.reload();
  }

  /** Takes the writer's changes of the plain document away. */
  async resetPlain() {
    await templatesResetPlain();
    this.changed++;
    await this.reload();
  }

  /**
   * A type as a document is to hold it (record 0184): as this computer has
   * it now, the type and what it comes to; where this computer lacks it, as
   * an element of the project holds it. Fails where neither has it.
   */
  async typeToHold(id: string, project?: Project | null): Promise<HeldType> {
    await this.load();
    if (this.templateSummary(id)) {
      const [type, format] = await Promise.all([this.templateOf(id), this.comeTo(id)]);
      return JSON.parse(JSON.stringify({ type, format })) as HeldType;
    }
    const held = project?.heldType(id);
    if (held) return JSON.parse(JSON.stringify(held)) as HeldType;
    throw new Error(`the document type “${id}” is not on this computer`);
  }

  async lookAgain() {
    try {
      this.tools = await toolsInfo(true);
    } catch (error) {
      notifyError(t('preview-looking-failed'), error);
    }
  }

  style(id: string | undefined): StyleSummary | undefined {
    return this.styles.find((s) => s.id === id);
  }

  /**
   * A style as a document of a project uses it (record 0183): as the
   * project holds it, where it does, else as this computer has it.
   */
  styleOf(project: Project | null | undefined, id: string | undefined): StyleSummary | undefined {
    const held = project?.styleCopy(id);
    return held ? heldSummary(held) : this.style(id);
  }

  /** What a type the application has comes to, worked out by the core once and kept. */
  comeTo(id: string): Promise<DocumentFormat> {
    const known = this.#comeTo.get(id);
    if (known) return Promise.resolve(known);
    let working = this.#working.get(id);
    if (!working) {
      working = templatesComeTo(id).then(
        (format) => {
          this.#comeTo.set(id, format);
          this.#working.delete(id);
          this.workedOut++;
          return format;
        },
        (error) => {
          this.#comeTo.set(id, null);
          this.#working.delete(id);
          this.workedOut++;
          throw error;
        },
      );
      this.#working.set(id, working);
    }
    return working;
  }

  /** The same, as worked out already, reactive; asked for where it has not been, and nothing until then. */
  comeToCached(id: string): DocumentFormat | undefined {
    const known = this.#comeTo.get(id);
    if (known === undefined) queueMicrotask(() => this.comeTo(id).catch(() => {}));
    return known ?? undefined;
  }

  /**
   * What a type comes to as this computer has it: the type itself, and no
   * document's. For the chooser's list, *Look as in…*, a type taken to be
   * held. A type the core does not have is the plain document.
   */
  async typeFormat(id: string): Promise<DocumentFormat> {
    await this.load();
    return this.comeTo(id).catch(() => this.comeTo(PLAIN_TEMPLATE));
  }

  /** The same, as worked out already: reactive; nothing until it has arrived. */
  typeFormatCached(id: string): DocumentFormat | undefined {
    return this.#comeTo.get(id) === null
      ? this.comeToCached(PLAIN_TEMPLATE)
      : this.comeToCached(id);
  }

  /**
   * What the type of the document typeset from `at` comes to (record 0184):
   * as the document holds it; where it holds none yet, as this computer has
   * the type it names, which the document is given to hold a moment after.
   */
  async typeFormatAt(project: Project, at: string = PROJECT): Promise<DocumentFormat> {
    const held = heldAt(project, at);
    return held ? held.format : this.typeFormat(typeIdAt(project, at));
  }

  /** The same, as read already: reactive; the same object while the document holds the same. */
  typeFormatAtCached(project: Project, at: string = PROJECT): DocumentFormat | undefined {
    const held = heldAt(project, at);
    return held ? held.format : this.typeFormatCached(typeIdAt(project, at));
  }

  /** Forgets what every type came to: one was changed, and those based on it with it. */
  forgetLooks() {
    this.changed++;
    this.#comeTo.clear();
  }

  /**
   * The look of an element's document as it is to be used (ADR 0042): what
   * the type it holds comes to, with the document's changes laid over it,
   * and whether the lines of the page are numbered where the document says so.
   */
  async formatFor(project: Project, at: string): Promise<DocumentFormat> {
    const { settings } = project.documentOf(at);
    const type = await this.typeFormatAt(project, at);
    return this.#laid($state.snapshot(type) as DocumentFormat, project, at, settings.lineNumbers);
  }

  /**
   * The look of the stretch of an element within what is typeset from
   * `start` (record 0181): what the type `start` holds comes to, with the
   * changes of the elements down to the element laid over it in order, its
   * own last. The type the element holds, and any of those between, are not
   * read: a type holds where the typesetting starts at its element, and not
   * where it starts higher up.
   */
  async formatWithin(project: Project, start: string, at: string): Promise<DocumentFormat> {
    const type = await this.typeFormatAt(project, start);
    return this.#laid(
      $state.snapshot(type) as DocumentFormat,
      project,
      at,
      project.documentOf(at).settings.lineNumbers,
    );
  }

  /** The same, as read already: reactive in the changes; nothing until the type has been worked out. */
  formatForCached(project: Project, at: string): DocumentFormat | undefined {
    const { settings } = project.documentOf(at);
    const type = this.typeFormatAtCached(project, at);
    if (!type) return undefined;
    const key = `${type.id}\n${this.changed}\n${settings.lineNumbers}\n${JSON.stringify(project.lookOf(at).changes)}`;
    const kept = this.#laidOut.get(key);
    if (kept && kept.type === type) return kept.format;
    const format = this.#laid(
      $state.snapshot(type) as DocumentFormat,
      project,
      at,
      settings.lineNumbers,
    );
    if (this.#laidOut.size > 32) this.#laidOut.clear();
    this.#laidOut.set(key, { type, format });
    return format;
  }

  /** What `formatForCached` has made, by what it was made of, so that the same is the same object. */
  #laidOut = new Map<string, { type: DocumentFormat; format: DocumentFormat }>();

  /** What the type comes to with the document's own changes over it. */
  #laid(type: DocumentFormat, project: Project, at: string, lineNumbers: boolean | undefined) {
    const format = laidOver(type, project.lookOf(at).changes);
    if (lineNumbers !== undefined) format.lineNumbers = lineNumbers;
    return format;
  }

  templateSummary(id: string | undefined): TemplateSummary | undefined {
    return this.templates.find((f) => f.id === id);
  }

  /** A template as this computer has it, whole, read once and kept: the type itself, and no document's. */
  templateOf(id: string): Promise<Template> {
    const known = this.#templates.get(id);
    if (known) return Promise.resolve(known);
    let reading = this.#reading.get(id);
    if (!reading) {
      reading = templatesGet(id).then(
        (template) => {
          this.#templates.set(id, template);
          this.#reading.delete(id);
          return template;
        },
        (error) => {
          this.#templates.set(id, null);
          this.#reading.delete(id);
          throw error;
        },
      );
      this.#reading.set(id, reading);
    }
    return reading;
  }

  /**
   * A template as it has been read, for what cannot wait; it is asked for
   * when it has not been, and what asked is told when it arrives, where it
   * asked within an effect or a derivation. Nothing until then, or where it
   * could not be read.
   */
  templateCached(id: string): Template | undefined {
    const known = this.#templates.get(id);
    if (known === undefined) queueMicrotask(() => this.templateOf(id).catch(() => {}));
    return known ?? undefined;
  }

  forgetTemplate(id: string) {
    this.#templates.delete(id);
    this.forgetLooks();
  }

  /**
   * The type and the reference style the document typeset from `at` uses:
   * the type it holds or names (`typeIdAt`); the style its look says at
   * `at`, the document's changes over what the type it holds comes to. The
   * type is worked out where the document holds none, and the choice made
   * again when it arrives. Without a project, the writer's usual.
   */
  choice(project: Project | null | undefined, at: string = PROJECT): Choice {
    if (!project) {
      const template = usualType();
      return { template, style: this.typeFormatCached(template)?.style || FIRST_STYLE };
    }
    const changed = project.lookOf(at).changes.style;
    const style =
      (typeof changed === 'string' && changed) ||
      this.typeFormatAtCached(project, at)?.style ||
      FIRST_STYLE;
    return { template: typeIdAt(project, at), style };
  }

  /**
   * The reference style the look of a document comes to at `at`, as
   * `choice` has it, where that is known: nothing while the type it comes
   * from has not been worked out, where `choice` would say the first style.
   */
  styleKnown(project: Project, at: string): string | undefined {
    const changed = project.lookOf(at).changes.style;
    if (typeof changed === 'string' && changed) return changed;
    const type = this.typeFormatAtCached(project, at);
    return type ? type.style || FIRST_STYLE : undefined;
  }

  /**
   * The same choice, made once the type has been worked out: for what is
   * done once, as a copy is, and cannot be done again when it arrives.
   */
  async choiceRead(project: Project | null | undefined, at: string = PROJECT): Promise<Choice> {
    await this.load();
    if (project) await this.typeFormatAt(project, at).catch(() => {});
    else await this.typeFormat(usualType()).catch(() => {});
    return this.choice(project, at);
  }

  /** The reference style of the plain document, with the writer's changes of it: what references are copied in. */
  async plainStyle(): Promise<string> {
    await this.load();
    return (await this.comeTo(PLAIN_TEMPLATE).catch(() => null))?.style || FIRST_STYLE;
  }
}

export const documents = new Documents();

/**
 * The type of the document typeset from `at`, whole, as it holds it
 * (record 0184): what it suggests, offers and requires.
 * Where it holds none yet, the type it names as this computer has it, else
 * the plain document.
 */
export async function typeAt(project: Project, at: string = PROJECT): Promise<Template> {
  const held = heldAt(project, at);
  if (held) return held.type;
  return documents
    .templateOf(typeIdAt(project, at))
    .catch(() => documents.templateOf(PLAIN_TEMPLATE));
}

/** The same, as read already: reactive; nothing until it has arrived where the document holds none. */
export function typeAtCached(project: Project, at: string = PROJECT): Template | undefined {
  const held = heldAt(project, at);
  return held ? held.type : documents.templateCached(typeIdAt(project, at));
}

/**
 * The template of an element's document as it is to be used (ADR 0054): the
 * type it holds, with the document's changes laid over it, those of the
 * elements over it and its own (`Project.compositionOf`). What the preview,
 * every export and the checklist are made with; the core knows nothing of
 * changes.
 */
export async function templateUsed(project: Project, at: string): Promise<Template> {
  const template = await typeAt(project, at);
  return composed(template, project.compositionOf(at).changes);
}

/**
 * The same, as read already: reactive in the changes; nothing until the
 * type has arrived where the document holds none. With `changes`, those
 * are laid over the type in place of the document's: what an element has
 * without a change of its own, for one. The same changes over the same
 * type give the same object.
 */
export function templateUsedCached(
  project: Project,
  at: string,
  changes?: CompositionChanges,
): Template | undefined {
  const template = typeAtCached(project, at);
  if (!template) return undefined;
  const over = changes ?? project.compositionOf(at).changes;
  const key = `${template.id}\n${JSON.stringify(over)}`;
  const kept = madeUsed.get(key);
  if (kept && kept.template === template) return kept.used;
  const used = composed(template, over);
  if (madeUsed.size > 32) madeUsed.clear();
  madeUsed.set(key, { template, used });
  return used;
}

/** What `templateUsedCached` has made, by what it was made of, so that the same is the same object. */
const madeUsed = new Map<string, { template: Template; used: Template }>();

/**
 * The name of a template, for a document of a project: for one that comes
 * with the application, in the words of the interface where they name it
 * (`template-called-<id>`: the kinds of text, not the journals, publishers
 * and style guides, whose names are their own); else as the application
 * lists it, else as an element of the project holds it, else its id.
 */
export function templateName(project: Project | null | undefined, id: string): string {
  const summary = documents.templateSummary(id);
  if (summary) return calledName(summary);
  return project?.heldType(id)?.type.name || id;
}

/** The name of a template as listed: in the words of the interface where they name one that comes with the application, else its own. */
export function calledName(summary: { id: string; name: string; own?: boolean }): string {
  return !summary.own && has(`template-called-${summary.id}`)
    ? t(`template-called-${summary.id}`)
    : summary.name || summary.id;
}

/**
 * The document of an element whole, with the template, the style and the
 * format it uses, for what is made of all of it: an export, the sample
 * pages of a format. The key is that of the project, by which the core
 * knows one making from another.
 */
/**
 * The looks of the elements under `at` that have changes, a layout or line
 * numbers of their own (ADR 0059): what holds for each one's stretch of what
 * is typeset. Each is the look of `at`'s type with the changes of the
 * elements down to it laid over it; its own type is not read (record 0181).
 */
export async function looksWithin(project: Project, at: string): Promise<ElementLook[]> {
  const out: ElementLook[] = [];
  for (const id of project.tree(at).sequence) {
    if (id === at) continue;
    const own = project.nodes.get(id)?.document;
    if (!own) continue;
    if (!pathsOf(own.look).length && own.lineNumbers === undefined) continue;
    out.push({ element: id, format: await documents.formatWithin(project, at, id) });
  }
  return out;
}

export async function documentRequest(
  project: Project,
  projectId: string,
  at: string,
): Promise<DocumentRequest> {
  const { settings } = project.documentOf(at);
  // As it is to be used, with the document's changes: a copy of its own, made of plain data.
  const template = await templateUsed(project, at);
  const format = await documents.formatFor(project, at);
  const looks = await looksWithin(project, at);
  const style = format.style || FIRST_STYLE;
  return {
    document: { ...buildDocument(project, at), ...(looks.length ? { looks } : {}) },
    ...styleAsked(project, style),
    format,
    template,
    output: 'document',
    key: projectId,
  };
}

/**
 * The reference style of a request for a document of a project: its id,
 * and the style as the project holds it, where it does (record 0183), which
 * the core then uses and never the computer's style of the id.
 */
export function styleAsked(project: Project, style: string): { style: string; styleXml?: string } {
  const held = project.styleCopy(style);
  return held ? { style, styleXml: held.xml } : { style };
}

/**
 * A style's text in few signs, by which what was made with it is told from
 * what was made with another text under the same id: its length and a
 * number made of all its signs; empty for none.
 */
export function styleMark(xml: string | undefined): string {
  if (!xml) return '';
  let a = 0x811c9dc5;
  for (let i = 0; i < xml.length; i++) a = Math.imul(a ^ xml.charCodeAt(i), 0x01000193);
  return `${xml.length}.${(a >>> 0).toString(36)}`;
}

/** What a style a project holds says of itself, read from its beginning as the core reads one. */
export function heldSummary(held: HeldStyle): StyleSummary {
  const head = held.xml.slice(0, 8000);
  return {
    id: held.id,
    title: held.title || held.id,
    kind: /citation-format="([^"]*)"/.exec(head)?.[1] ?? '',
    own: false,
    bibliography: held.xml.includes('<bibliography'),
  };
}

const styleKinds: Record<string, () => string> = {
  note: () => t('style-kind-note'),
  'author-date': () => t('style-kind-author-date'),
  numeric: () => t('style-kind-numeric'),
  label: () => t('style-kind-label'),
  author: () => t('style-kind-author'),
  '': () => '',
};

/** A kind of reference style in words, in the language of the interface; nothing for one not known. */
export const kindWords = (kind: string): string | undefined => styleKinds[kind]?.();
