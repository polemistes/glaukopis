/**
 * The surfaces on disk (the plan `docs/plans/the-inbox-and-surfaces.md`,
 * stage 2): each a document of a project's shape, kept as a project's is,
 * and no project. Mirrors `src-tauri/src/commands/surfaces.rs`.
 */

import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow';
import { fromBase64 } from '$lib/util/base64';
import { call, inTauri, withHead } from './backend';

/** What is said of a surface beside its document. */
export interface SurfaceInfo {
  id: string;
  name: string;
  created: string;
  modified: string;
}

export interface LoadedSurface {
  info: SurfaceInfo;
  state: Uint8Array | null;
  updates: Uint8Array[];
}

/** A surface in the trash: its name there, which begins with the time it was deleted, and what is said of it. */
export interface TrashedSurface {
  entry: string;
  info: SurfaceInfo;
}

/** All surfaces, by name. */
export const surfaceList = () => call<SurfaceInfo[]>('surface_list');
/** Makes a surface, which holds nothing until it is first opened. */
export const surfaceCreate = (name: string) => call<SurfaceInfo>('surface_create', { name });
/** Names a surface as the list shows it; its top element is named by whoever asks. */
export const surfaceRename = (id: string, name: string) =>
  call<SurfaceInfo>('surface_rename', { id, name });
export const surfaceDelete = (id: string) => call<void>('surface_delete', { id });
export const surfaceTrash = () => call<TrashedSurface[]>('surface_trash');
export const surfaceRestore = (entry: string) => call<SurfaceInfo>('surface_restore', { entry });
export const surfacePurge = (entry: string) => call<void>('surface_purge', { entry });

/**
 * A surface as it is on disk. It comes as bytes, as a project does
 * (`projectLoad`): parts each with its length before it (four bytes, least
 * first), what is said of it in JSON, its state, which is empty where there
 * is none, and the number of changes and the changes.
 */
export async function surfaceLoad(id: string): Promise<LoadedSurface> {
  const bytes = new Uint8Array(await call<ArrayBuffer>('surface_load', { id }));
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let at = 0;
  const number = () => {
    const n = view.getUint32(at, true);
    at += 4;
    return n;
  };
  const part = () => {
    const n = number();
    at += n;
    return bytes.subarray(at - n, at);
  };
  const info = JSON.parse(new TextDecoder().decode(part())) as SurfaceInfo;
  const state = part();
  const updates = Array.from({ length: number() }, part);
  return { info, state: state.length ? state : null, updates };
}

/** A batch of changes made here, and when, in milliseconds since 1970. */
export const surfaceAppend = (id: string, update: Uint8Array, time?: number) =>
  call<void>('surface_append', withHead({ id, time: time ?? null }, update));

/** Saves the whole document, with the name of its top element, which is the surface's. */
export const surfaceSaveState = (id: string, document: Uint8Array, name: string | null) =>
  call<SurfaceInfo>('surface_save_state', withHead({ id, name }, document));

/** A change to a surface as another window wrote it, or another computer: the update of its document, in base64. */
export interface SurfaceUpdate {
  id: string;
  update: string;
}

/**
 * Listens for what another window of this program writes into a surface,
 * and what a round of the synchronization brought into one. The shell
 * passes it to every window but the one that wrote it, so this window
 * listens as itself. Gives what ends the listening.
 */
export async function onSurfaceUpdate(
  heard: (id: string, update: Uint8Array) => void,
): Promise<() => void> {
  if (!inTauri) return () => {};
  return getCurrentWebviewWindow().listen<SurfaceUpdate>('surface-update', (e) =>
    heard(e.payload.id, fromBase64(e.payload.update)),
  );
}
