/**
 * What a project keeps of how it was looked at, from one opening to the next
 * (ADR 0064): where each diagram was looked at, what is folded away in its
 * text, where the text of each element was read, how wide its outline
 * stands, where it was left, the element and the way it was shown, and what
 * stood beside it then where that was its own: its tabs, or itself the other
 * way (ADR 0073), the element marked as the document (record 0081), the
 * message of the chat that was read last (record 0092), and what is written
 * in a field and not yet sent, with the comment that is being begun (record
 * 0094).
 * What the window shows, its sides and its panes, is the
 * window's, kept with the settings (`sides.svelte.ts`).
 */

import { readMark, type ReadMark } from '$lib/chat/reading';
import {
  keptBeginning,
  readBeginning,
  type Beginning,
  type StoredBeginning,
} from '$lib/comments/unsent';
import type { MapMode } from '$lib/state/router.svelte';
import type { Camera } from '$lib/ui/camera';
import { PROJECT } from './model/types';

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
 * What stood beside a project when it was left, where it was its own: its
 * tabs, or the project itself at another element or the other way. A
 * project opened again brings it, where the other side is free (ADR 0073).
 */
export type Beside = { kind: 'tabs' } | { kind: 'map'; at: string; mode: MapMode };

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
  /** The element marked as the document, where one is (record 0081). */
  document?: string;
  /** The message of the chat read last, where one was (record 0092). */
  chat?: ReadMark;
  /** What is written in a field and not yet sent, by the field (record 0094). */
  drafts?: Record<string, string>;
  /** The comment that is being begun, where one is (record 0094). */
  commenting?: StoredBeginning;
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
  /** The element marked as the document, or none. */
  document: string | null;
  /** The message of the chat read last, or none. */
  chat: ReadMark | null;
  /** What is written in a field and not yet sent, by the field. */
  drafts: Record<string, string>;
  /** The comment that is being begun, or none. */
  commenting: Beginning | null;
}

export const OUTLINE_WIDTH = 240;
const MODES: readonly MapMode[] = ['diagram', 'text', 'timeline', 'surface'];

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
  const mode = MODES.includes(s.mode as MapMode) ? s.mode : s.panes?.[0]?.mode;
  return {
    cameras,
    tops,
    outlineWidth:
      typeof s.outlineWidth === 'number' && s.outlineWidth >= 160 && s.outlineWidth <= 520
        ? s.outlineWidth
        : OUTLINE_WIDTH,
    left: at ? { at, mode: MODES.includes(mode as MapMode) ? (mode as MapMode) : 'diagram' } : null,
    beside: readBeside(s.beside),
    document: typeof s.document === 'string' && s.document ? s.document : null,
    chat: readMark(s.chat),
    drafts: readDrafts(s.drafts),
    commenting: readBeginning(s.commenting),
  };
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
  const b = (kept && typeof kept === 'object' ? kept : {}) as Partial<{
    kind: string;
    at: string;
    mode: string;
  }>;
  if (b.kind === 'tabs') return { kind: 'tabs' };
  if (b.kind !== 'map') return null;
  return {
    kind: 'map',
    at: typeof b.at === 'string' && b.at ? b.at : PROJECT,
    mode: MODES.includes(b.mode as MapMode) ? (b.mode as MapMode) : 'diagram',
  };
}

/** Whether two of what stood beside are the same. */
export const sameBeside = (a: Beside | null, b: Beside | null): boolean =>
  a === b ||
  (!!a &&
    !!b &&
    a.kind === b.kind &&
    (a.kind === 'tabs' || (b.kind === 'map' && a.at === b.at && a.mode === b.mode)));

/** Where the project is to be shown, of what was kept: the element it was left at, where it is still there. */
export function leftAt(memory: Memory, elements: Elements): Left {
  const left = memory.left;
  return left && inView(elements, left.at) ? left : { at: PROJECT, mode: left?.mode ?? 'diagram' };
}

/**
 * The document of a side: the element marked as the document where the
 * project has one and it is there, else the element in view (record 0081).
 * The mark is tested against the elements, not against the way down to the
 * element in view: it holds wherever one is in the project.
 */
export function documentOf(marked: string | null, elements: Elements, at: string): string {
  return marked && inView(elements, marked) ? marked : at;
}

/**
 * What is kept: the cameras and the tops of elements that are there, the
 * folds given, the mark where its element is there, the message read last,
 * the fields in which something is written and not yet sent, and the comment
 * being begun where its element is there.
 */
export function toStore(memory: Memory, elements: Elements, folded: string[]): StoredView {
  const cameras: Record<string, Camera> = {};
  for (const [id, c] of Object.entries(memory.cameras)) if (inView(elements, id)) cameras[id] = c;
  const tops: Record<string, string> = {};
  for (const [at, top] of Object.entries(memory.tops))
    if (inView(elements, at) && inView(elements, top)) tops[at] = top;
  const drafts = readDrafts(memory.drafts);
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
    ...(inView(elements, memory.document ?? undefined) ? { document: memory.document! } : {}),
    ...(memory.chat ? { chat: memory.chat } : {}),
    ...(Object.keys(drafts).length ? { drafts } : {}),
    ...(memory.commenting && inView(elements, memory.commenting.element)
      ? { commenting: keptBeginning(memory.commenting) }
      : {}),
  };
}

export const clamp = (value: number, least: number, most: number) =>
  Math.min(Math.max(value, least), most);

/** The width of a pane beside the sides, dragged by so much, within what the room of the window allows. */
export function sideWidth(
  which: 'preview' | 'references',
  width: number,
  dx: number,
  room: number,
) {
  const least = which === 'preview' ? 320 : 240;
  const most = Math.max(least, which === 'preview' ? room * 0.7 : Math.min(640, room * 0.5));
  return clamp(width - dx, least, most);
}
