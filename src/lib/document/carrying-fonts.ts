/**
 * When a document comes to carry a font, and when it lets it go: looked at
 * when its pages have been made, and never while it is written in.
 *
 * The core tells, with the pages, which files of fonts of the computer they
 * were set in (`FontUsed.files`): these are taken among the files of the
 * library, and the document says that it carries them. Its pages are then
 * asked for with them, and are the same; and nothing is lacking any more, so
 * that it ends there. A font is let go where no design of the document names
 * it, nor an option of its choices, but rather late than early: while something can be undone, or others
 * have the document open, it may be wanted back, and a computer that has only
 * the document's own files of it could not give it again.
 *
 * Some are carried only as the writer says: one whose maker
 * does not let it be handed on, not before a yes; one that is large, or larger
 * than the server the document is shared through takes, until the writer
 * leaves it out. The writer is asked once, by a message that stays until it
 * is answered or put away, and can say otherwise afterwards at its line in
 * what there is to know of the pages (`pages/remarks.ts`).
 */

import { untrack } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';
import { fontsCarry, type FontUsed } from '$lib/api/pages';
import { sharingServer, type ServerInfo } from '$lib/api/sharing';
import { files } from '$lib/files/store.svelte';
import { typeHolders } from '$lib/document/held-types.svelte';
import { isPagesWindow } from '$lib/shell/windows/pages';
import { isOfPages } from '$lib/project/model/changing/designs';
import { called, chosenOf, isNamed, textsIn } from '$lib/project/model/changing/fonts';
import { HELD_TYPE, type HeldType } from '$lib/project/model/changing/held-types';
import { isOfNumbering } from '$lib/project/model/numberings-kept';
import { hasBoxes } from '$lib/project/model/changing/in-boxes';
import type { Project } from '$lib/project/model/project.svelte';
import { letGoProfiles } from './profiles';
import { sharedThrough } from '$lib/project/model/shared-through';
import { t } from '$lib/i18n';
import { toasts } from '$lib/ui/toast.svelte';
import { optionDesigns } from './choices';
import { heldBy } from './documents.svelte';

/**
 * What may name a font in the documents of a project: all that their designs
 * say, what is said otherwise, and what was adjusted. Nothing where that is not known,
 * since a type that a document is to hold is not there yet.
 */
function named(project: Project): Set<string> | null {
  if (typeHolders(project).some((at) => !heldBy(project, at)?.design)) return null;
  const out = new Set<string>();
  for (const node of project.yNodes.values()) {
    const held = node.get(HELD_TYPE) as HeldType | undefined;
    // An option of a choice that is not taken now may be so again.
    textsIn([held?.design, optionDesigns(held?.type.choices)], out);
    for (const [key, value] of node) if (isOfPages(key) || isOfNumbering(key)) textsIn(value, out);
  }
  return out;
}

/**
 * Lets go of the fonts that nothing in the project names any more, where
 * nobody could want them back. The window of the pages leaves it to the one
 * it belongs to, where the undo is.
 */
function letGo(project: Project, used: readonly FontUsed[]) {
  if (!project.fonts.length || project.canUndo || project.canRedo || project.others.length) return;
  if (isPagesWindow()) return;
  const names = named(project);
  if (!names) return;
  // What pages are set in is never let go, whatever named it: it would be taken in again at once.
  textsIn(used, names);
  const gone = project.fonts.filter((font) => !isNamed(font, names));
  project.dropFonts(gone.map((font) => font.hash));
}

/** The files that could not be taken in: not asked for again by this window. */
const refused = new Set<string>();

/**
 * Above so many bytes the writer is told that a font is large, and may leave
 * it out: the most Glaukopis takes of a picture (`figures::MAX_BYTES` of the
 * core), which a font may be larger than.
 */
export const LARGE = 50 * 1024 * 1024;

/** What the writer is told of a font that a document carries, or would. */
export interface FontTold {
  family: string;
  /** Its maker does not let it be handed on: it is carried only after a yes. */
  restricted: boolean;
  /** The size of its largest file, in bytes. */
  size: number;
  /** It is larger than `LARGE`. */
  large: boolean;
  /** The server the document is shared through, where that takes no file so large: by its name, and the most it takes, in bytes. */
  server?: { host: string; most: number };
  /** What the writer said: carried, left out, or nothing yet. */
  chosen: boolean | undefined;
}

/** Whether a document is to carry a font: one whose maker does not let it be handed on, only after a yes; none that was left out. */
function isCarried(project: Project, font: FontUsed): boolean {
  const chosen = chosenOf(project, font.family);
  return chosen ?? !font.restricted;
}

/** The most one file of a shared document may be on each server, as far as it says: nothing where it does not. */
const limits = new SvelteMap<string, number | null>();

/**
 * The most one file of a shared document may be on a server, as it says
 * (`maxFileBytes` of `ServerInfo`); nothing of a server of an earlier version,
 * which does not say.
 */
const fileLimitOf = (info: ServerInfo): number | null => info.maxFileBytes ?? null;

/** Asks a server once what the most is that it takes of one file. */
async function knowLimit(server: string): Promise<void> {
  if (limits.has(server)) return;
  limits.set(server, null);
  try {
    limits.set(server, fileLimitOf(await sharingServer(server)));
  } catch {
    // Asked again when the pages are next made.
    limits.delete(server);
  }
}

/** A server by its name, as the writer knows it. */
function hostOf(server: string): string {
  try {
    return new URL(server).host || server;
  } catch {
    return server;
  }
}

/**
 * What the writer is told of the fonts that pages were set in: those that
 * are carried only as the writer says, and those that were left out. Reactive.
 */
export function fontsTold(project: Project, used: readonly FontUsed[]): FontTold[] {
  const server = sharedThrough(project);
  const most = server ? limits.get(server) : null;
  const out: FontTold[] = [];
  for (const font of used) {
    if (font.whose === 'glaukopis') continue;
    const size = font.largest ?? 0;
    const told: FontTold = {
      family: font.family,
      restricted: !!font.restricted,
      size,
      large: size > LARGE,
      ...(server && most != null && size > most ? { server: { host: hostOf(server), most } } : {}),
      chosen: chosenOf(project, font.family),
    };
    if (told.restricted || told.large || told.server || told.chosen === false) out.push(told);
  }
  return out;
}

/** Bytes in megabytes, as the writer reads them: whole, and never nought for something. */
const megabytes = (bytes: number) => Math.max(1, Math.round(bytes / (1024 * 1024)));

/**
 * What the writer is told of a font that a document carries only as the
 * writer says: why, and whether it does. A sentence or two: the first is what
 * a message that asks says, the second its detail.
 */
export function fontWords(told: FontTold): string[] {
  const font = told.family;
  if (told.chosen === false) return [t('pages-font-left-out', { font })];
  const out: string[] = [];
  if (told.restricted) {
    out.push(t(told.chosen ? 'pages-font-restricted-kept' : 'pages-font-restricted', { font }));
    // Not carried until the writer says so: of no size to tell.
    if (!told.chosen) return out;
  }
  const size = megabytes(told.size);
  if (told.server)
    out.push(
      t('pages-font-server', {
        font,
        size,
        host: told.server.host,
        most: megabytes(told.server.most),
      }),
    );
  else if (told.large) out.push(t('pages-font-large', { font, size }));
  return out;
}

/** The fonts that pages were set in last, by the document: what a yes takes in. */
const lastUsed = new WeakMap<Project, readonly FontUsed[]>();

/** Says whether a document is to carry a font, and has it carry the font where it is. */
export function chooseFont(project: Project, family: string, carried: boolean) {
  project.chooseFont(family, carried);
  if (carried) void carryFonts(project, lastUsed.get(project) ?? []);
}

/** What the writer was asked of in this window, of each document: by the name of the font and why. */
const asked = new WeakMap<Project, Set<string>>();

/**
 * Asks the writer of each font that is carried only as the writer says and
 * of which nothing is said yet: once in this window for each document and
 * each reason, by a message that stays until it is answered or put away, or
 * the document is closed.
 */
function ask(project: Project, used: readonly FontUsed[]) {
  const seen = asked.get(project) ?? new Set<string>();
  asked.set(project, seen);
  for (const told of fontsTold(project, used)) {
    if (told.chosen !== undefined) continue;
    const why = told.restricted ? 'restricted' : told.server ? 'server' : 'large';
    const key = `${called(told.family)}\n${why}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const [message, detail] = fontWords(told);
    const id = toasts.show(
      {
        kind: 'info',
        message,
        ...(detail ? { detail } : {}),
        action: { label: t('pages-font-keep'), run: () => chooseFont(project, told.family, true) },
        also: {
          label: t('pages-font-leave-out'),
          run: () => {
            chooseFont(project, told.family, false);
            toasts.dismiss(id);
          },
        },
      },
      0,
    );
    // Closed, the document can be given no answer; opened again, it asks again, and once.
    project.doc.on('destroy', () => toasts.dismiss(id));
  }
}

/**
 * After pages of a document were made: the document comes to carry the fonts
 * of this computer that they are set in, and lets go of those it no longer
 * needs. Never fails: without it the pages are as they are.
 */
export async function carryFonts(project: Project, used: readonly FontUsed[] = []): Promise<void> {
  try {
    if (project.closed) return;
    lastUsed.set(project, used);
    const server = sharedThrough(project);
    if (server) await knowLimit(server);
    const lacking = used
      .filter((font) => isCarried(project, font))
      .flatMap((font) => font.files ?? [])
      .filter((file) => !refused.has(file));
    if (lacking.length) {
      const taken = await fontsCarry(lacking);
      const had = new Set(taken.map((file) => file.from));
      for (const file of lacking) if (!had.has(file)) refused.add(file);
      // Known to be here before the document says them, so that the pages are made again but once.
      if (files.loaded) await files.reload();
      if (project.closed) return;
      project.keepFonts(taken);
    }
    // What was left out, which came to the document all the same: from another computer, or with elements carried in.
    const left = project.fonts.filter((font) =>
      font.families.some((family) => chosenOf(project, family) === false),
    );
    if (left.length) project.dropFonts(left.map((font) => font.hash));
    letGo(project, used);
    // And the profiles of presses the project carries, as late as its fonts.
    letGoProfiles(project);
    ask(project, used);
  } catch (error) {
    console.warn('the fonts of a document could not be taken in', error);
  }
}

/**
 * The files that pages are made with beside the text: the fonts a project carries, the images in what the boxes on
 * them show, as a mark that is on every page, and those behind the pages and the boxes. Follows what is said of the pages, and not the texts.
 */
function madeWith(project: Project): string[] {
  const fonts = project.fonts.map((font) => font.hash);
  void project.documentsSaid;
  const images = untrack(() =>
    project
      .documentElements()
      .filter((id) => hasBoxes(project, id))
      .flatMap((id) => project.elementsOnPages(id))
      .flatMap((id) => project.node(id)?.set ?? [])
      .flatMap((one) => (one.kind === 'figure' && one.file ? [one.file] : [])),
  );
  const behind = untrack(() => project.groundImages().map((image) => image.file));
  return [...new Set([...fonts, ...images, ...behind])];
}

/**
 * Those of them that are on this computer, in few signs: another where one has
 * arrived, from another computer or with those the project is shared with, and
 * pages made without it are then made again. Nothing is known before the files
 * of the library are read, which this asks for.
 */
export function carriedHere(project: Project): string {
  const all = madeWith(project);
  if (!all.length) return '';
  if (!files.loaded) void files.load();
  const here = new Set(all.filter((hash) => files.get(hash)?.exists));
  return [...here].sort().join(' ');
}

/** The same is known when this is over. */
export async function carriedLooked(project: Project): Promise<void> {
  if (madeWith(project).length) await files.load();
}
