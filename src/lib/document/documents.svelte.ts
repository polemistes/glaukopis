/**
 * Reference styles and document types, as the interface holds them,
 * and what a document reads of the type it holds.
 *
 * What is typeset is saved in the project: an element that says a document
 * type is, and the top always (`isTypeset`). Any other element is in the
 * document of the nearest typeset one over it (`typesetAt`), and a view that
 * shows the element shows that document: its pages, its properties, what its
 * texts have of it, what is printed and exported.
 *
 * A document holds its type as it was when it was chosen: the typeset element
 * holds the type it says, and the top, which may say none, the type a new
 * document was given (`holderOf`, `heldAt`).
 * Everything about a document reads that (`typeAt`, `templateUsed`,
 * `choice`), and never the type as this computer has it, which is read only
 * where it is the type itself that is meant (`templateOf`): the chooser's
 * list, a type taken to be held.
 *
 * How a document looks is its design (`designs.ts`), which its pages and the
 * files it is exported as are made by. A text shows a few things of it, how
 * tables and figures stand, what numbers its lines have: the core tells them
 * of a design (`shownAt`).
 */

import { stylesList, type DocumentRequest, type StyleSummary } from '$lib/api/documents';
import { designShown, type DesignSaid, type DesignShown } from '$lib/api/design';
import type { Design } from '$lib/api/pages';
import {
  templatesDesign,
  templatesDesignWith,
  templatesGet,
  templatesKinds,
  templatesList,
  type KindsOfType,
  type Template,
  type TemplateSummary,
} from '$lib/api/templates';
import { composed, type CompositionChanges } from '$lib/project/model/composition';
import { wholeChoices } from './choices';
import { designAt, designOf } from './designs';
import { isOffered } from './publication-types.svelte';
import { has, t } from '$lib/i18n';
import type { HeldType } from '$lib/project/model/changing/held-types';
import type { HeldStyle } from '$lib/project/model/changing/styles';
import { buildDocument } from '$lib/project/model/document';
import { kindsAt } from '$lib/project/model/document-kinds';
import type { Project } from '$lib/project/model/project.svelte';
import { kindsCarried } from '$lib/project/model/changing/passage-kinds';
import { PROJECT } from '$lib/project/model/types';
import { settings } from '$lib/state/settings.svelte';
import { notifyError } from '$lib/ui/toast.svelte';
import { SvelteMap } from 'svelte/reactivity';

/** The template every document has when none is chosen: title page, body, notes, bibliography. */
export const PLAIN_TEMPLATE = 'plain';

/** The reference style where nothing says one: the plain document's, as it comes with the application. */
export const FIRST_STYLE = 'harvard-cite-them-right';

/** What a document uses: its type, and its reference style. */
export interface Choice {
  /** The id of the document type. */
  template: string;
  /** The id of the reference style. */
  style: string;
}

/**
 * Where the type of a document is said and held: the nearest typeset
 * element at or over one, with the type it says; the top may say none, and
 * holds the type it was given.
 */
export interface TypeHolder {
  holder: string;
  /** The id of the type the holder says; nothing where the top says none. */
  said?: string;
}

/** Whether an element is typeset, and so has pages of its own: the top always is, any other where it says a document type. */
export const isTypeset = (project: Project, id: string): boolean =>
  id === PROJECT || !!project.node(id)?.document.template;

/**
 * The element whose document an element is in: the nearest typeset one at or
 * over it, which there always is. It is what a side shows that is at the
 * element.
 */
export const typesetAt = (project: Project, at: string): string => holderOf(project, at).holder;

/** The element whose document another is a part of: the nearest typeset one over it. The top is a part of none, and is given itself. */
export const typesetOver = (project: Project, id: string): string =>
  typesetAt(project, project.pathTo(id).at(-2) ?? PROJECT);

/** Where the type of the document that `at` is in is said and held. */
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

/**
 * The type a document is given that says none: the writer's usual, where it
 * is one the application has and offers, else the plain document.
 */
export function usualType(): string {
  const usual = settings.value.defaultTemplate;
  const listed = documents.templateSummary(usual);
  const known = !documents.templates.length || (!!listed && isOffered(listed));
  return (known && usual) || PLAIN_TEMPLATE;
}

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
  /** The kinds of paragraph and of words that each of them brings (`kinds-of-types.ts`). */
  kindsOfTypes = $state.raw<readonly KindsOfType[]>([]);
  loaded = $state(false);
  /** Whether the types of this computer have been listed, or could not be: there are none to wait for. */
  listed = $state(false);
  /** What a text shows of each design asked about, by `#keyOf`; null for one that could not be told of. */
  #shown = new SvelteMap<string, DesignShown | null>();
  /** Every design asked about has a name here, so that the same design is asked about once. */
  #designs = new WeakMap<Design, string>();
  /** What was told last of the document of each element: shown until what it has now has been told. */
  #shownLast = new WeakMap<Project, Map<string, DesignShown>>();
  /**
   * The templates that have been read, by their ids; null for one that
   * could not be. Reactive, so that what chose by a template not yet read
   * chooses again when it arrives.
   */
  #templates = new SvelteMap<string, Template | null>();
  #reading = new Map<string, Promise<Template>>();
  #loading: Promise<void> | null = null;

  /** Rises when a type has been read: what reads many at once without following each follows this. */
  get typesRead(): number {
    return this.#templates.size;
  }

  load(): Promise<void> {
    if (this.loaded) return Promise.resolve();
    this.#loading ??= this.reload();
    return this.#loading;
  }

  async reload() {
    try {
      this.styles = await stylesList();
      this.#templates.clear();
      this.loaded = true;
    } catch (error) {
      notifyError(t('chooser-reading-failed'), error);
    } finally {
      this.#loading = null;
    }
    // The templates apart: a document is made without them where they cannot be read.
    await this.loadTypes();
  }

  /** Reads the types alone, with the kinds that they bring: for a text in no document, which asks for nothing else of all this. */
  async loadTypes() {
    try {
      const [templates, kinds] = await Promise.all([templatesList(), this.#readKinds()]);
      this.kindsOfTypes = kinds;
      this.templates = templates;
    } catch (error) {
      notifyError(t('chooser-reading-failed'), error);
    }
    this.listed = true;
  }

  /** The kinds that the types bring. Where they cannot be told, a document has those of its own type all the same. */
  async #readKinds(): Promise<readonly KindsOfType[]> {
    try {
      return await templatesKinds();
    } catch (error) {
      console.warn('The kinds that the document types bring could not be told', error);
      return [];
    }
  }

  /**
   * A type as a document is to hold it: as this computer has
   * it now, the type and the design of its pages, with the options of the few
   * choices it names that are taken, by the ids of the choices, laid over
   * that, and with choices whose options all say the same, so that another can
   * be taken later (`choices.ts`); where this computer lacks it, as an element
   * of the project holds it. Fails where neither has it.
   */
  async typeToHold(
    id: string,
    project?: Project | null,
    options: Record<string, string> = {},
  ): Promise<HeldType> {
    await this.load();
    if (this.templateSummary(id)) {
      const own = templatesDesign(id);
      const designed = Object.keys(options).length ? templatesDesignWith(id, options) : own;
      const [type, design, base] = await Promise.all([this.templateOf(id), designed, own]);
      const { choices } = type;
      const whole = choices?.length ? { choices: wholeChoices(choices, base ?? {}) } : {};
      return JSON.parse(JSON.stringify({ type: { ...type, ...whole }, design })) as HeldType;
    }
    const held = project?.heldType(id);
    if (held) return JSON.parse(JSON.stringify(held)) as HeldType;
    throw new Error(`the document type “${id}” is not on this computer`);
  }

  style(id: string | undefined): StyleSummary | undefined {
    return this.styles.find((s) => s.id === id);
  }

  /**
   * A style as a document of a project uses it: as the
   * project holds it, where it does, else as this computer has it.
   */
  styleOf(project: Project | null | undefined, id: string | undefined): StyleSummary | undefined {
    const held = project?.styleCopy(id);
    return held ? heldSummary(held) : this.style(id);
  }

  /** A design as it is asked about told from others: by itself, which is the same object while it is the same, and what is said otherwise. */
  #keyOf({ design, changes, kinds }: DesignSaid): string {
    let name = design ? this.#designs.get(design) : 'plain';
    if (!name) this.#designs.set(design!, (name = crypto.randomUUID()));
    const more = [changes?.length ? changes : null, kinds?.length ? kinds : null];
    return more.some(Boolean) ? `${name}\n${JSON.stringify(more)}` : name;
  }

  /** What a text shows of a design: reactive; asked for where it has not been told, and nothing until then. */
  shownOf(said: DesignSaid): DesignShown | undefined {
    const key = this.#keyOf(said);
    const known = this.#shown.get(key);
    if (known === undefined) queueMicrotask(() => void this.#ask(key, said));
    return known ?? undefined;
  }

  #asking = new Map<string, Promise<void>>();

  /** Asks what a text shows of a design, once; done when that has been told, or could not be. */
  #ask(key: string, said: DesignSaid): Promise<void> {
    if (this.#shown.has(key)) return Promise.resolve();
    let asking = this.#asking.get(key);
    if (!asking) {
      asking = designShown(said).then(
        (shown) => {
          this.#asking.delete(key);
          if (this.#shown.size > 64) this.#shown.clear();
          this.#shown.set(key, shown);
        },
        (error) => {
          console.warn('What a text shows of a design could not be told', error);
          this.#asking.delete(key);
          this.#shown.set(key, null);
        },
      );
      this.#asking.set(key, asking);
    }
    return asking;
  }

  /**
   * What the texts of the document of an element show of its design: reactive;
   * nothing until it has been told. Where the design has been changed, what
   * was told before, until the new is there, so that nothing in the text
   * moves away and back.
   */
  shownAt(project: Project, at: string): DesignShown | undefined {
    let last = this.#shownLast.get(project);
    if (!last) this.#shownLast.set(project, (last = new Map()));
    const shown = this.shownOf(this.#saidAt(project, at)) ?? last.get(at);
    if (shown) last.set(at, shown);
    return shown;
  }

  /** The same, waited for: for what is made of it once, and not again when it has been told. */
  async shownFor(project: Project, at: string): Promise<DesignShown | undefined> {
    const said = this.#saidAt(project, at);
    await this.#ask(this.#keyOf(said), said);
    return this.shownAt(project, at);
  }

  /** The design of the document of an element as it is asked about, with the kinds that the document has, and what is said of each. */
  #saidAt(project: Project, at: string): DesignSaid {
    const kinds = kindsCarried(kindsAt(project, at));
    return { ...designOf(project, at), ...(kinds.length ? { kinds } : {}) };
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

  /**
   * The type and the reference style the document typeset from `at` uses:
   * the type it holds or names (`typeIdAt`); the style it says itself, or
   * an element over it, else that of the type it holds. The type is read
   * where the document holds none, and the choice made again when it arrives. Without a project, the writer's usual.
   */
  choice(project: Project | null | undefined, at: string = PROJECT): Choice {
    if (!project) {
      const template = usualType();
      return { template, style: this.templateCached(template)?.style || FIRST_STYLE };
    }
    const style =
      project.documentOf(at).settings.style || typeAtCached(project, at)?.style || FIRST_STYLE;
    return { template: typeIdAt(project, at), style };
  }

  /**
   * The reference style of the document of `at`, as
   * `choice` has it, where that is known: nothing while the type it comes
   * from has not been read, where `choice` would say the first style.
   */
  styleKnown(project: Project, at: string): string | undefined {
    const said = project.documentOf(at).settings.style;
    if (said) return said;
    const type = typeAtCached(project, at);
    return type ? type.style || FIRST_STYLE : undefined;
  }

  /**
   * The same choice, made once the type has been read: for what is
   * done once, as a copy is, and cannot be done again when it arrives.
   */
  async choiceRead(project: Project | null | undefined, at: string = PROJECT): Promise<Choice> {
    await this.load();
    if (project) await typeAt(project, at).catch(() => {});
    else await this.templateOf(usualType()).catch(() => {});
    return this.choice(project, at);
  }

  /** The reference style of the plain document: what references are copied in. */
  async plainStyle(): Promise<string> {
    await this.load();
    return (await this.templateOf(PLAIN_TEMPLATE).catch(() => null))?.style || FIRST_STYLE;
  }
}

export const documents = new Documents();

/**
 * The type of the document typeset from `at`, whole, as it holds it:
 * what it suggests, offers and requires.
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
 * The template of an element's document as it is to be used: the
 * type it holds, with what the document requires otherwise laid over it, as the
 * elements over it and its own say (`Project.compositionOf`). What every file
 * and the checklist are made with; the core knows nothing of changes.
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
export function calledName(summary: { id: string; name: string }): string {
  return has(`template-called-${summary.id}`)
    ? t(`template-called-${summary.id}`)
    : summary.name || summary.id;
}

/**
 * The document of an element whole, with the template, the style and the
 * design it uses, for what is made of all of it: an export, its pages
 * printed. The key is that of the project, by which the core knows one
 * making from another.
 */
export async function documentRequest(
  project: Project,
  projectId: string,
  at: string,
): Promise<DocumentRequest> {
  // As it is to be used, with the document's changes: a copy of its own, made of plain data.
  const template = await templateUsed(project, at);
  const { style } = await documents.choiceRead(project, at);
  const document = buildDocument(project, at);
  return {
    document,
    ...styleAsked(project, style),
    ...designAt(project, at, document),
    template,
    output: 'document',
    key: projectId,
  };
}

/**
 * The reference style of a request for a document of a project: its id,
 * and the style as the project holds it, where it does, which
 * the core then uses and never the computer's style of the id.
 */
export function styleAsked(project: Project, style: string): { style: string; styleXml?: string } {
  const held = project.styleCopy(style);
  return held ? { style, styleXml: held.xml } : { style };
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
