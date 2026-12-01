/**
 * A part of the screen cut (record 0164): the windows that mark, in the
 * role `glaukopis --cut`, and the starting of that role from the
 * application. Mirrors `src-tauri/src/commands/cut.rs`.
 */

import { call } from './backend';

/** What a window that marks shows (the shell's `View`). */
export interface CutView {
  /** The size of its part of the picture of the screen, in the picture's pixels. */
  width: number;
  height: number;
  /** Whether it shows that part fitted into itself, rather than one pixel to one. */
  fitted: boolean;
  /** Whether the picture is what the user chose in the desktop's own window: Enter then takes it whole. */
  chosen: boolean;
}

/** A rectangle of the part a window shows, in the picture's pixels. */
export interface CutRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** What this window shows. */
export const cutView = () => call<CutView>('cut_view');

/** The pixels this window shows: four bytes each (red, green, blue, opaque), row after row. */
export const cutPixels = async () => new Uint8ClampedArray(await call<ArrayBuffer>('cut_pixels'));

/** This window shows the still screen. */
export const cutShown = () => call<void>('cut_shown');

/** Cuts the rectangle marked in this window into the notebook's inbox; the role then ends. */
export const cutMake = (rect: CutRect) => call<void>('cut_make', { rect });

/** Gives the cut up; the role ends. */
export const cutGiveUp = () => call<void>('cut_give_up');

/**
 * Cuts a part of the screen from the application: its window is put away,
 * the role is started and waited for, and the window brought back.
 */
export const cutFromWindow = () => call<void>('cut_from_window');
