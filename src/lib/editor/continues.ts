/**
 * Lines that begin where the line before ended, as the second
 * part of a line of verse shared by two speakers is set: the mark at the
 * start of such a line (`continues` in `project/model/schema.ts`) is given the width of
 * the line before, as it is drawn, and an em, so that the line's words
 * begin past where those of the line before end.
 *
 * The line before is the last one before it, with words in it, that stands in
 * a paragraph of its own kind, whatever stands between them (`lineBefore`): so
 * the second part of a shared line begins where the first ended, though the
 * name of who speaks it is a paragraph between the two. Where nothing can be
 * measured, the mark keeps the width app.css gives it.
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
import { changedRanges } from './base/changes';
import { cursorLine, lineAtPos } from './base/keys';
import { kindOfNode, linesOfNode, markLine } from './base/shape';

/**
 * Where the line before the one that begins at `linePos` ends: the last before
 * it that has words in it and stands in a paragraph of its own kind, in the
 * same text. That is in the same paragraph, else in those before, passing over
 * blank lines, paragraphs of other kinds and what is not a paragraph. Nothing
 * where there is none: the line is the first of its kind.
 */
export function lineBefore(doc: Node, linePos: number): number | null {
  const found = lineAtPos(doc, linePos);
  if (!found) return null;
  for (let i = found.line.index - 1; i >= 0; i--)
    if (!found.lines[i].blank) return found.lines[i].end;
  const $p = doc.resolve(found.pos);
  const parent = $p.parent;
  const kind = kindOfNode(found.paragraph);
  let pos = found.pos;
  for (let i = $p.index() - 1; i >= 0; i--) {
    const node = parent.child(i);
    pos -= node.nodeSize;
    if (node.type.name !== 'paragraph' || kindOfNode(node) !== kind) continue;
    const lines = linesOfNode(node, pos);
    for (let j = lines.length - 1; j >= 0; j--) if (!lines[j].blank) return lines[j].end;
  }
  return null;
}

/** Whether the line the cursor is in begins where the line before ended, and whether it can: whether there is a line before. */
export function continuesAt(state: EditorState): { on: boolean; can: boolean } | null {
  const found = cursorLine(state);
  if (!found) return null;
  return {
    on: found.line.mark?.attrs.continues === true,
    can: lineBefore(state.doc, found.line.start) !== null,
  };
}

/**
 * Has the line the cursor is in begin where the line before ended, or no
 * more: nothing else of the line changes, and its count is what its
 * numberings say. Not the first line of its kind in a text, which has no line before.
 */
export function continueLine(on: boolean): Command {
  return (state, dispatch) => {
    const found = cursorLine(state);
    if (!found) return false;
    if (on && lineBefore(state.doc, found.line.start) === null) return false;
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
function measure(view: EditorView, at: readonly number[]) {
  const { doc } = view.state;
  for (const pos of at) {
    const dom = view.nodeDOM(pos);
    if (!(dom instanceof HTMLElement)) continue;
    const before = lineBefore(doc, pos);
    let end: number | null = null;
    try {
      if (before !== null) end = view.coordsAtPos(before, -1).left;
    } catch {
      end = null;
    }
    widen(dom, end);
  }
}

/** Sets in the lines that begin where the line before ended. */
export function continuesPlugin(): Plugin<number[]> {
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
          if (!view.isDestroyed) measure(view, key.getState(view.state) ?? []);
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
