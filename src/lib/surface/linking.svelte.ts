/**
 * The associations of a surface as they are worked with (`SurfaceView.svelte`):
 * one drawn from the handle of the card chosen to the card it is let go over,
 * one chosen, its words written, its menu, and it deleted. Drawn from card to
 * card as those of a map are (`links.ts`).
 */

import { associationMenu } from '$lib/project/associations';
import type { Project } from '$lib/project/model/project.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { followPointer } from '$lib/ui/pan-zoom.svelte';
import { cardAt, type CardBox } from './geometry';
import type { Point } from './layout';
import { linkBeingDrawn } from './links';

export interface LinkingOptions {
  project: () => Project;
  toWorld: (x: number, y: number) => Point;
  /** The boxes of what an association is drawn to, and of all that is drawn. */
  targets: () => CardBox[];
  boxOf: (id: string) => CardBox | undefined;
  focus: () => void;
  /** Lets go of what is chosen on the surface, as an association is chosen. */
  unchoose: () => void;
}

export class SurfaceLinking {
  /** One being drawn: from a card to where the pointer is, and the card it is over. */
  drawing = $state<{ from: string; x: number; y: number; over: string | null } | null>(null);
  selected = $state<string | null>(null);
  /** The one whose words are being written. */
  writing = $state<string | null>(null);

  readonly #o: LinkingOptions;
  constructor(options: LinkingOptions) {
    this.#o = options;
  }

  /** The path of the one being drawn; none where none is. */
  get pending(): string | null {
    const d = this.drawing;
    if (!d) return null;
    const from = this.#o.boxOf(d.from);
    if (!from) return null;
    return linkBeingDrawn(
      from,
      { x: d.x, y: d.y },
      d.over ? (this.#o.boxOf(d.over) ?? null) : null,
    );
  }

  /** The handle of a card dragged: an association is drawn to the card it is let go over. */
  start(event: PointerEvent, from: string) {
    if (event.button !== 0) return;
    event.preventDefault();
    this.#o.focus();
    const w = this.#o.toWorld(event.clientX, event.clientY);
    this.drawing = { from, x: w.x, y: w.y, over: null };
    followPointer(
      event,
      (e) => {
        const p = this.#o.toWorld(e.clientX, e.clientY);
        this.drawing = { from, x: p.x, y: p.y, over: cardAt(p, this.#o.targets(), from) };
      },
      () => {
        const d = this.drawing;
        this.drawing = null;
        if (!d?.over) return;
        const project = this.#o.project();
        project.checkpoint();
        const id = project.addLink(from, d.over);
        project.checkpoint();
        if (id) {
          this.#o.unchoose();
          this.selected = id;
        }
      },
    );
  }

  select = (id: string) => {
    this.#o.focus();
    this.#o.unchoose();
    this.selected = id;
  };

  write = (id: string) => {
    this.selected = id;
    this.writing = id;
  };

  written = (value: string) => {
    if (!this.writing) return;
    const project = this.#o.project();
    project.checkpoint();
    project.setLinkLabel(this.writing, value);
    project.checkpoint();
    this.writing = null;
    this.#o.focus();
  };

  cancel = () => {
    this.writing = null;
    this.#o.focus();
  };

  menu(id: string): MenuItem[] {
    const project = this.#o.project();
    const link = project.links.find((l) => l.id === id);
    if (!link) return [];
    this.select(id);
    return associationMenu(project, link, { write: () => this.write(id) });
  }

  /** Deletes the one chosen; gives whether there was one. */
  remove(): boolean {
    const id = this.selected;
    if (!id) return false;
    this.selected = null;
    const project = this.#o.project();
    project.checkpoint();
    project.removeLink(id);
    project.checkpoint();
    return true;
  }

  /** None chosen, none written. */
  reset() {
    this.selected = null;
    this.writing = null;
  }
}
