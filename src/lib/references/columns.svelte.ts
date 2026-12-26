/**
 * How wide the pane of what is selected is, at the right of the references and of the files. Kept in
 * the settings, and the same for both, so that it does not move where one is shown after the other.
 */
import { settings } from '$lib/state/settings.svelte';

export interface Limits {
  width: number;
  min: number;
  max: number;
}

export const DETAIL: Limits = { width: 400, min: 280, max: 820 };
/** The side of the files while a file is viewed in it: wider, and kept apart. */
export const VIEWER: Limits = { width: 640, min: 320, max: 1600 };

/** A width after a drag of `dx` pixels, within its limits; a width not known is the given one. */
export function within(width: number, dx: number, limits: Limits): number {
  const from = Number.isFinite(width) && width > 0 ? width : limits.width;
  return Math.round(Math.min(limits.max, Math.max(limits.min, from + dx)));
}

export const columns = {
  get detail(): number {
    return within(settings.value.libraryDetailWidth, 0, DETAIL);
  },
  get viewer(): number {
    return within(settings.value.libraryViewerWidth, 0, VIEWER);
  },
  /** The pane after a drag: leftwards widens it. */
  moveDetail(dx: number) {
    settings.set('libraryDetailWidth', within(this.detail, -dx, DETAIL));
  },
  /** The side of a file viewed after a drag: leftwards widens it. */
  moveViewer(dx: number) {
    settings.set('libraryViewerWidth', within(this.viewer, -dx, VIEWER));
  },
  resetViewer() {
    settings.set('libraryViewerWidth', VIEWER.width);
  },
  resetDetail() {
    settings.set('libraryDetailWidth', DETAIL.width);
  },
};
