/**
 * Lines that begin where the line before ended, as the second
 * part of a line of verse shared by two speakers is set: the mark at the
 * start of such a line (`continues` in `project/model/schema.ts`) is given the width of
 * the line before, as it is drawn, and an em, so that the line's words
 * begin past where those of the line before end. The line before is the
 * nearest above with words in it, speakers and directions passed over
 * (`lineBefore`). Where nothing can be measured, the mark
 * keeps the width app.css gives it.
 *
 * A text that is shown and not written in, as the elements that the cursor is not in, has the same
 * marks as HTML (`figures/html.ts`), and they are measured there too (`continued.ts`).
 *
 * Only the marks that say so are measured, after the view has been drawn:
 * where they stand is kept, mapped through each change, and only the
 * places a change touched are looked at for new ones, so that a keystroke
 * does no work in proportion to the whole text.
 */

import type { Node } from 'prosemirror-model';
import { Plugin, PluginKey, type Command, type EditorState } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';
import type { BasedKind } from '$lib/project/model/families';
import { changedRanges } from './base/changes';
import { cursorLine, lineAtPos } from './base/keys';
import { amongOthers } from './base/kinds';
import { kindOfNode, linesOfNode, markLine } from './base/shape';

/**
 * Where the nearest line above the line that begins at `linePos` ends, of
 * those that have words in them, in the same text: in the same paragraph,
 * else in the paragraphs before, passing over blank lines, paragraphs of
 * speakers and of stage directions, and what is not a paragraph. Nothing
 * where there is none: the line is the first of its text.
 */
export function lineBefore(
  doc: Node,
  linePos: number,
  own: readonly BasedKind[] = [],
): number | null {
  const found = lineAtPos(doc, linePos);
  if (!found) return null;
  for (let i = found.line.index - 1; i >= 0; i--)
    if (!found.lines[i].blank) return found.lines[i].end;
  const $p = doc.resolve(found.pos);
  const parent = $p.parent;
  let pos = found.pos;
  for (let i = $p.index() - 1; i >= 0; i--) {
    const node = parent.child(i);
    pos -= node.nodeSize;
    if (node.type.name !== 'paragraph' || amongOthers(kindOfNode(node), own)) continue;
    const lines = linesOfNode(node, pos);
    for (let j = lines.length - 1; j >= 0; j--) if (!lines[j].blank) return lines[j].end;
  }
  return null;
}

/** Whether the line the cursor is in begins where the line before ended, and whether it can: whether there is a line before. */
export function continuesAt(
  state: EditorState,
  own: readonly BasedKind[] = [],
): { on: boolean; can: boolean } | null {
  const found = cursorLine(state);
  if (!found) return null;
  return {
    on: found.line.mark?.attrs.continues === true,
    can: lineBefore(state.doc, found.line.start, own) !== null,
  };
}

/**
 * Has the line the cursor is in begin where the line before ended, or no
 * more: nothing else of the line changes, and its count is what its
 * numberings say. Not the first line of a text, which has no line before.
 */
export function continueLine(on: boolean, own: readonly BasedKind[] = []): Command {
  return (state, dispatch) => {
    const found = cursorLine(state);
    if (!found) return false;
    if (on && lineBefore(state.doc, found.line.start, own) === null) return false;
    if (dispatch) {
      const tr = state.tr;
      markLine(tr, found.line, { continues: on ? true : null });
      if (tr.docChanged) dispatch(tr);
    }
    return true;
  };
}

const key = new PluginKey<number[]>('continues');

/** Whether a node is a line mark that says its line begins where the line before ended. */
const continuing = (node: Node | null | undefined): boolean =>
  node?.type.name === 'linemark' && node.attrs.continues === true;

/** Where the marks that say so stand in the whole text. */
function all(doc: Node): number[] {
  const out: number[] = [];
  doc.descendants((node, pos) => {
    if (continuing(node)) out.push(pos);
    return !node.isLeaf;
  });
  return out;
}

/** Gives a mark its width, from where the line before it ends in the window; none where there is no such line. */
export function widen(mark: HTMLElement, end: number | null) {
  if (end === null) return void mark.style.removeProperty('--continues');
  const em = parseFloat(getComputedStyle(mark).fontSize) || 16;
  const width = `${Math.max(0, end - mark.getBoundingClientRect().left) + em}px`;
  if (mark.style.getPropertyValue('--continues') !== width)
    mark.style.setProperty('--continues', width);
}

/** Gives each mark that says so its width, from where the line before it ends as it is drawn. */
function measure(view: EditorView, at: readonly number[], own: readonly BasedKind[]) {
  const { doc } = view.state;
  for (const pos of at) {
    const dom = view.nodeDOM(pos);
    if (!(dom instanceof HTMLElement)) continue;
    const before = lineBefore(doc, pos, own);
    let end: number | null = null;
    try {
      if (before !== null) end = view.coordsAtPos(before, -1).left;
    } catch {
      end = null;
    }
    widen(dom, end);
  }
}

/**
 * Sets in the lines that begin where the line before ended. `own` gives
 * the kinds of the writer's own, by which speakers and directions are
 * known.
 */
export function continuesPlugin(own: () => readonly BasedKind[] = () => []): Plugin<number[]> {
  return new Plugin<number[]>({
    key,
    state: {
      init: (_config, state) => all(state.doc),
      apply: (tr, at) => {
        if (!tr.docChanged) return at;
        const kept = at
          .map((pos) => tr.mapping.mapResult(pos, 1))
          .filter((r) => !r.deleted)
          .map((r) => r.pos);
        // New marks, or marks that say so now, stand only where the change was.
        for (const [from, to] of changedRanges([tr]))
          tr.doc.nodesBetween(
            Math.max(0, from - 1),
            Math.min(tr.doc.content.size, to + 1),
            (node, pos) => {
              if (continuing(node)) kept.push(pos);
              return !node.isLeaf;
            },
          );
        return [...new Set(kept)]
          .filter((pos) => pos < tr.doc.content.size && continuing(tr.doc.nodeAt(pos)))
          .sort((a, b) => a - b);
      },
    },
    view(view) {
      let frame = 0;
      const later = () => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          if (!view.isDestroyed) measure(view, key.getState(view.state) ?? [], own());
        });
      };
      // The width of the text, and so where its lines end, changes with the window and the fonts.
      const resized = typeof ResizeObserver === 'function' ? new ResizeObserver(later) : null;
      resized?.observe(view.dom);
      later();
      return {
        update(view, before) {
          if (view.state.doc !== before.doc || (key.getState(view.state) ?? []).length) later();
        },
        destroy() {
          if (frame) cancelAnimationFrame(frame);
          resized?.disconnect();
        },
      };
    },
  });
}
