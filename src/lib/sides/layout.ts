/**
 * What a project keeps of how it was looked at, from one opening to the next:
 * where each diagram was looked at, what is folded away in its
 * text, where the text of each element was read, how wide its outline
 * stands, where it was left, the element and the way it was shown, and what
 * stood beside it then where that was its own: its tabs, or itself the other
 * way, the message of the chat that was read last, what is written
 * in a field and not yet sent, with the comment that is being begun,
 * and where the pages of each document were read, and how.
 * What the window shows, its sides and its panes, is the
 * window's, kept with the settings (`sides.svelte.ts`).
 */

import { readMark, type ReadMark } from '$lib/project/model/chat-read';
import { keptBeginning, readBeginning, type Beginning, type StoredBeginning } from './unsent';
import type { FileKind } from '$lib/api/files';
import { FILE_TYPES, modeOf } from '$lib/state/router.svelte';
import type { MapMode } from '$lib/api/arrangement';
import type { Camera } from '$lib/ui/camera';
import { keptZoom } from '$lib/ui/zoom';
import { PROJECT } from '$lib/project/model/types';
import type { PagesLeft } from '$lib/api/pages';

/** The elements there are, by id: `project.nodes` will do. */
export interface Elements {
  has(id: string): boolean;
}

/** Where a project was left: the element in view of the side that showed it last, and how. */
export interface Left {
  at: string;
  mode: MapMode;
}

/**
 * What stood beside a project when it was left: its tabs, the project itself
 * at another element or the other way, or the references or the files, at the
 * collection, the folder or the type they showed. A project opened again
 * brings it, where the other side is free. Another project is not remembered.
 */
export type Beside =
  | { kind: 'tabs' }
  | { kind: 'map'; at: string; mode: MapMode }
  | { kind: 'references'; collection: string | null }
  | { kind: 'files'; folder: string | null; type: FileKind | null };

/** What a project keeps of how it was looked at, as it is written with it. */
export interface StoredView {
  /** By the element in view. */
  cameras?: Record<string, Camera>;
  /** The elements under which the text is folded away. */
  folded?: string[];
  /**
   * The element at the top of the text of each element in view, by that
   * element. An element, not a pixel: a pixel does not hold across sizes of
   * the window, fonts and edits. Kept by the place of a pane before
   * 2026-10-23: such a list is passed over.
   */
  tops?: Record<string, string> | unknown[];
  outlineWidth?: number;
  /** What stood beside it, where that was its own. */
  beside?: unknown;
  /** Where the project was left. */
  at?: string;
  mode?: MapMode;
  /** The message of the chat read last, where one was. */
  chat?: ReadMark;
  /** What is written in a field and not yet sent, by the field. */
  drafts?: Record<string, string>;
  /** The comment that is being begun, where one is. */
  commenting?: StoredBeginning;
  /** Where the pages of each document were left, by the element that is the document. */
  pages?: Record<string, PagesLeft>;
  /** As the view was kept before the sides were the window's: the first pane says where it was left. */
  panes?: { at?: string; mode?: MapMode }[];
}

/** What a project keeps of how it was looked at, as it is held while it is open. */
export interface Memory {
  cameras: Record<string, Camera>;
  tops: Record<string, string>;
  outlineWidth: number;
  left: Left | null;
  beside: Beside | null;
  /** The message of the chat read last, or none. */
  chat: ReadMark | null;
  /** What is written in a field and not yet sent, by the field. */
  drafts: Record<string, string>;
  /** The comment that is being begun, or none. */
  commenting: Beginning | null;
  /** Where the pages of each document were left, by the element that is the document. */
  pages: Record<string, PagesLeft>;
}

export const OUTLINE_WIDTH = 240;

/** Whether an element can be in view: the project itself always can, before its element has arrived. */
const inView = (elements: Elements, id: string | undefined): id is string =>
  !!id && (id === PROJECT || elements.has(id));

/** What was kept, read with care: what cannot be read is as a project first met. */
export function readMemory(stored: unknown): Memory {
  const s = (stored && typeof stored === 'object' ? stored : {}) as StoredView;
  const cameras: Record<string, Camera> = {};
  if (s.cameras && typeof s.cameras === 'object')
    for (const [id, c] of Object.entries(s.cameras))
      if (c && Number.isFinite(c.cx) && Number.isFinite(c.cy) && Number.isFinite(c.k))
        cameras[id] = c;
  const tops: Record<string, string> = {};
  if (s.tops && typeof s.tops === 'object' && !Array.isArray(s.tops))
    for (const [at, top] of Object.entries(s.tops)) if (typeof top === 'string') tops[at] = top;
  const at = typeof s.at === 'string' ? s.at : s.panes?.[0]?.at;
  const mode = modeOf(s.mode) ?? modeOf(s.panes?.[0]?.mode);
  return {
    cameras,
    tops,
    outlineWidth:
      typeof s.outlineWidth === 'number' && s.outlineWidth >= 160 && s.outlineWidth <= 520
        ? s.outlineWidth
        : OUTLINE_WIDTH,
    left: at ? { at, mode: mode ?? 'diagram' } : null,
    beside: readBeside(s.beside),
    chat: readMark(s.chat),
    drafts: readDrafts(s.drafts),
    commenting: readBeginning(s.commenting),
    pages: readPages(s.pages),
  };
}

/** Where pages were left, read with care: a place that is none is passed over, and a zoom or a choice that is none is not chosen. */
export function readPages(kept: unknown): Record<string, PagesLeft> {
  const pages: Record<string, PagesLeft> = {};
  if (!kept || typeof kept !== 'object' || Array.isArray(kept)) return pages;
  const part = (n: unknown) => (typeof n === 'number' && n >= 0 && n <= 1 ? n : 0);
  for (const [id, left] of Object.entries(kept as Record<string, Partial<PagesLeft> | null>)) {
    const place = left?.place;
    if (!left || !place || !Number.isInteger(place.page) || place.page < 1) continue;
    pages[id] = {
      place: { page: place.page, x: part(place.x), y: part(place.y) },
      zoom: left.zoom === 'width' || left.zoom === 'page' ? left.zoom : keptZoom(left.zoom),
      two: typeof left.two === 'boolean' ? left.two : null,
    };
  }
  return pages;
}

/** What was written and not sent, read with care: the fields that hold words. */
export function readDrafts(kept: unknown): Record<string, string> {
  const drafts: Record<string, string> = {};
  if (kept && typeof kept === 'object' && !Array.isArray(kept))
    for (const [field, text] of Object.entries(kept))
      if (typeof text === 'string' && text) drafts[field] = text;
  return drafts;
}

/** What stood beside, read with care: what is neither is none. */
export function readBeside(kept: unknown): Beside | null {
  const b = (kept && typeof kept === 'object' ? kept : {}) as Partial<
    Record<'kind' | 'at' | 'mode' | 'collection' | 'folder' | 'type', unknown>
  >;
  const id = (kept: unknown) => (typeof kept === 'string' && kept ? kept : null);
  if (b.kind === 'tabs') return { kind: 'tabs' };
  if (b.kind === 'references') return { kind: 'references', collection: id(b.collection) };
  if (b.kind === 'files') {
    const type = FILE_TYPES.find((t) => t === b.type) ?? null;
    return { kind: 'files', folder: type ? null : id(b.folder), type };
  }
  if (b.kind !== 'map') return null;
  return {
    kind: 'map',
    at: typeof b.at === 'string' && b.at ? b.at : PROJECT,
    mode: modeOf(b.mode) ?? 'diagram',
  };
}

/** Whether two of what stood beside are the same: they are made of words alone, each in one order. */
export const sameBeside = (a: Beside | null, b: Beside | null): boolean =>
  JSON.stringify(a) === JSON.stringify(b);

/** Where the project is to be shown, of what was kept: the element it was left at, where it is still there. */
export function leftAt(memory: Memory, elements: Elements): Left {
  const left = memory.left;
  return left && inView(elements, left.at) ? left : { at: PROJECT, mode: left?.mode ?? 'diagram' };
}

/**
 * What is kept: the cameras and the tops of elements that are there, the
 * folds given, the message read last,
 * the fields in which something is written and not yet sent, the comment
 * being begun where its element is there, and where the pages of documents
 * that are there were left.
 */
export function toStore(memory: Memory, elements: Elements, folded: string[]): StoredView {
  const cameras: Record<string, Camera> = {};
  for (const [id, c] of Object.entries(memory.cameras)) if (inView(elements, id)) cameras[id] = c;
  const tops: Record<string, string> = {};
  for (const [at, top] of Object.entries(memory.tops))
    if (inView(elements, at) && inView(elements, top)) tops[at] = top;
  const drafts = readDrafts(memory.drafts);
  const pages = Object.entries(memory.pages).filter(([id]) => inView(elements, id));
  return {
    cameras,
    folded,
    tops,
    outlineWidth: memory.outlineWidth,
    ...(memory.left && inView(elements, memory.left.at) ? memory.left : {}),
    ...(memory.beside
      ? {
          beside:
            memory.beside.kind === 'map' && !inView(elements, memory.beside.at)
              ? { ...memory.beside, at: PROJECT }
              : memory.beside,
        }
      : {}),
    ...(memory.chat ? { chat: memory.chat } : {}),
    ...(Object.keys(drafts).length ? { drafts } : {}),
    ...(memory.commenting && inView(elements, memory.commenting.element)
      ? { commenting: keptBeginning(memory.commenting) }
      : {}),
    ...(pages.length ? { pages: Object.fromEntries(pages) } : {}),
  };
}

export const clamp = (value: number, least: number, most: number) =>
  Math.min(Math.max(value, least), most);

/** The width of the pane beside the sides, dragged by so much, within what the room of the window allows. */
export function sideWidth(width: number, dx: number, room: number) {
  const least = 240;
  return clamp(width - dx, least, Math.max(least, Math.min(640, room * 0.5)));
}
