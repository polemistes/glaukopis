/** Reference styles and document types, as the interface holds them (record 0149). */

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
import type { HeldStyle } from '$lib/project/model/changing/styles';
import { buildDocument } from '$lib/project/model/document';
import type { Project } from '$lib/project/model/project.svelte';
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

class Documents {
  styles = $state.raw<StyleSummary[]>([]);
  templates = $state.raw<TemplateSummary[]>([]);
  tools = $state.raw<ToolsInfo | null>(null);
  loaded = $state(false);
  /** Rises when a type has been changed: what was made of it is made anew. */
  changed = $state(0);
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
      this.#copies.clear();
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
   * before, and works every type out anew: they follow it.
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
   * Keeps a copy of a type of the writer's own in the project, with those
   * of their own it is based on, so that a shared project and a file carry
   * the whole chain (record 0149). One that came with the application is
   * on every computer already.
   */
  async keepType(project: Project, id: string) {
    let at: string | undefined = id;
    for (let depth = 0; at && depth < 8 && this.templateSummary(at)?.own; depth++) {
      const type: Template = $state.snapshot(await this.templateOf(at)) as Template;
      project.keepTemplate(type);
      at = type.basedOn;
    }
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
          return format;
        },
        (error) => {
          this.#comeTo.set(id, null);
          this.#working.delete(id);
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

  /** Whether what a type comes to is the core's to work out: the application has it, or nothing else has. */
  #theCores(project: Project | null | undefined, id: string, depth: number): boolean {
    return !this.loaded || !!this.templateSummary(id) || !project?.templateCopy(id) || depth > 8;
  }

  /**
   * What a type comes to for a document of a project: the application's
   * where it has the type, else the project's copy laid over what its base
   * comes to, down the chain; a type found nowhere is the plain document.
   */
  async typeFormat(
    project: Project | null | undefined,
    id: string,
    depth = 0,
  ): Promise<DocumentFormat> {
    await this.load();
    if (this.#theCores(project, id, depth)) {
      // A type the core does not have is the plain document.
      return this.comeTo(id).catch(() => this.comeTo(PLAIN_TEMPLATE));
    }
    const copy = project!.templateCopy(id)!;
    const base = await this.typeFormat(project, copy.basedOn || PLAIN_TEMPLATE, depth + 1);
    return { ...laidOver(base, copy.look), id: copy.id, name: copy.name };
  }

  /** The same, as worked out already: reactive; nothing until what it is made of has arrived. */
  typeFormatCached(
    project: Project | null | undefined,
    id: string,
    depth = 0,
  ): DocumentFormat | undefined {
    if (this.#theCores(project, id, depth)) {
      // A type the core does not have is the plain document.
      return this.#comeTo.get(id) === null
        ? this.comeToCached(PLAIN_TEMPLATE)
        : this.comeToCached(id);
    }
    const copy = project!.templateCopy(id)!;
    const base = this.typeFormatCached(project, copy.basedOn || PLAIN_TEMPLATE, depth + 1);
    if (!base) return undefined;
    const key = `${id}\n${JSON.stringify(copy.look ?? null)}`;
    const kept = this.#copies.get(key);
    if (kept && kept.base === base) return kept.format;
    const format = { ...laidOver(base, copy.look), id: copy.id, name: copy.name };
    this.#copies.set(key, { base, format });
    return format;
  }

  /** What `typeFormatCached` made of a project's copy, so that the same is the same object. */
  #copies = new Map<string, { base: DocumentFormat; format: DocumentFormat }>();

  /** Forgets what every type came to: one was changed, and those based on it with it. */
  forgetLooks() {
    this.changed++;
    this.#comeTo.clear();
    this.#copies.clear();
  }

  /**
   * The look of an element's document as it is to be used (ADR 0042): what
   * its type comes to, with the document's changes laid over it, and
   * whether the lines of the page are numbered where the document says so.
   */
  async formatFor(project: Project, at: string): Promise<DocumentFormat> {
    const { settings } = project.documentOf(at);
    const type = await this.typeFormat(project, this.choice(settings, project).template);
    return this.#laid($state.snapshot(type) as DocumentFormat, project, at, settings.lineNumbers);
  }

  /**
   * The look of the stretch of an element within what is typeset from
   * `start` (record 0181): what the type of `start` comes to, with the
   * changes of the elements down to the element laid over it in order, its
   * own last. The element's own document type, and any of those between,
   * are not read: a type holds where the typesetting starts at its element,
   * and not where it starts higher up.
   */
  async formatWithin(project: Project, start: string, at: string): Promise<DocumentFormat> {
    const { settings } = project.documentOf(start);
    const type = await this.typeFormat(project, this.choice(settings, project).template);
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
    const type = this.typeFormatCached(project, this.choice(settings, project).template);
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

  /** A template whole, read once and kept. */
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
   * The type and the reference style a document uses: the type its element
   * says, or the writer's usual, or the plain document; the style its look
   * says at `at`, the document's changes over what the type comes to, or
   * where no element is given what the type comes to. The type is worked
   * out if it has not been, and the choice made again when it arrives.
   */
  choice(document: { template?: string }, project?: Project | null, at?: string): Choice {
    const template = document.template || settings.value.defaultTemplate || PLAIN_TEMPLATE;
    const changed = project && at ? project.lookOf(at).changes.style : undefined;
    const style =
      (typeof changed === 'string' && changed) ||
      this.typeFormatCached(project, template)?.style ||
      FIRST_STYLE;
    return { template, style };
  }

  /**
   * The reference style the look of a document comes to at `at`, as
   * `choice` has it, where that is known: nothing while the type it comes
   * from has not been worked out, where `choice` would say the first style.
   */
  styleKnown(document: { template?: string }, project: Project, at: string): string | undefined {
    const changed = project.lookOf(at).changes.style;
    if (typeof changed === 'string' && changed) return changed;
    const template = document.template || settings.value.defaultTemplate || PLAIN_TEMPLATE;
    const type = this.typeFormatCached(project, template);
    return type ? type.style || FIRST_STYLE : undefined;
  }

  /**
   * The same choice, made once the type has been worked out: for what is
   * done once, as a copy is, and cannot be done again when it arrives.
   */
  async choiceRead(
    document: { template?: string },
    project?: Project | null,
    at?: string,
  ): Promise<Choice> {
    await this.load();
    const { template } = this.choice(document, project, at);
    await this.typeFormat(project, template).catch(() => {});
    return this.choice(document, project, at);
  }

  /** The reference style of the plain document, with the writer's changes of it: what references are copied in. */
  async plainStyle(): Promise<string> {
    await this.load();
    return (await this.comeTo(PLAIN_TEMPLATE).catch(() => null))?.style || FIRST_STYLE;
  }
}

export const documents = new Documents();

/**
 * A template whole, for a document of a project: the application's, or
 * the project's copy where the application lacks it (ADR 0038). The
 * application's is the newer where both have it: the project's copy is
 * made from it. Without a copy, the application's or its error.
 */
export async function templateFor(
  project: Project | null | undefined,
  id: string,
): Promise<Template> {
  const copy = project?.templateCopy(id);
  if (!copy) return documents.templateOf(id);
  await documents.load();
  if (!documents.templateSummary(id)) return copy;
  return documents.templateOf(id).catch(() => copy);
}

/**
 * The template of an element's document as it is to be used (ADR 0054): the
 * template, with the document's changes laid over it, those of the elements
 * over it and its own (`Project.compositionOf`). What the preview, every
 * export and the checklist are made with; the core knows nothing of changes.
 */
export async function templateUsed(project: Project, at: string): Promise<Template> {
  const { settings } = project.documentOf(at);
  const template = await templateFor(project, documents.choice(settings, project).template);
  return composed(template, project.compositionOf(at).changes);
}

/**
 * The same, as read already: reactive in the changes; nothing until the
 * template has arrived. The template is the application's, or the
 * project's copy where the application lacks it, as `templateFor` has it.
 * With `changes`, those are laid over the template in place of the
 * document's: what an element has without a change of its own, for one.
 * The same changes over the same template give the same object.
 */
export function templateUsedCached(
  project: Project,
  at: string,
  changes?: CompositionChanges,
): Template | undefined {
  const id = documents.choice(project.documentOf(at).settings, project).template;
  const copy = project.templateCopy(id);
  const template =
    copy && !documents.templateSummary(id) ? copy : (documents.templateCached(id) ?? copy);
  if (!template) return undefined;
  const over = changes ?? project.compositionOf(at).changes;
  const key = `${id}\n${JSON.stringify(over)}`;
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
 * lists it, else as the project's copy has it, else its id.
 */
export function templateName(project: Project | null | undefined, id: string): string {
  const summary = documents.templateSummary(id);
  if (summary) return calledName(summary);
  return project?.templateCopy(id)?.name || id;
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
