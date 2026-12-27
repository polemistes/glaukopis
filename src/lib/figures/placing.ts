/**
 * Where what stands by itself stands: a figure, a table, an equation. To
 * the left, in the middle, to the right; with the text flowing around it;
 * beside others, in a row.
 */

import { Slice, type Node } from 'prosemirror-model';
import { NodeSelection, Plugin, type Command, type EditorState } from 'prosemirror-state';
import { ReplaceAroundStep } from 'prosemirror-transform';
import { ySyncPluginKey } from 'y-prosemirror';
import type { DesignShown } from '$lib/api/design';
import { groupAt, type Group } from '$lib/editor/base/captions';
import { flow, stand, type Flow, type Stand } from '$lib/project/model/schema';
import { t } from '$lib/i18n';

/** The most that stand beside each other. */
export const MOST_BESIDE = 4;

const STANDS_ALONE = ['figure', 'equation', 'tabular'];

export type Side = 'left' | 'center' | 'right';

/** Where things of a kind stand when nothing is said of one: what the design says. */
export interface Usual {
  align: Side;
  wrap: boolean;
}

export function usualOf(
  shown: DesignShown | undefined,
  kind: 'figure' | 'table' | 'equation',
): Usual {
  if (kind === 'equation') return { align: shown?.equations ?? 'center', wrap: false };
  const of = kind === 'figure' ? shown?.figures : shown?.tables;
  return { align: of?.stand ?? 'center', wrap: !!of?.around };
}

/** Where something stands, and whether the text flows around it: what is said of it, or what is usual. */
export function placed(
  attrs: { align?: unknown; flow?: unknown },
  usual: Usual,
): { stand: Side; around: boolean } {
  const to = stand(attrs.align) || usual.align;
  const said = flow(attrs.flow);
  const around = (said ? said === 'around' : usual.wrap) && to !== 'center';
  return { stand: to, around };
}

/** Where something can be said to stand, with what each is called in the interface. */
export function sides(): { value: Stand; label: string }[] {
  return [
    { value: '', label: t('figures-side-format') },
    { value: 'left', label: t('figures-side-left') },
    { value: 'center', label: t('figures-side-middle') },
    { value: 'right', label: t('figures-side-right') },
  ];
}

/** Whether the text can be said to flow around it, with what each is called in the interface. */
export function flows(): { value: Flow; label: string }[] {
  return [
    { value: '', label: t('figures-flow-format') },
    { value: 'around', label: t('figures-flow-around') },
    { value: 'apart', label: t('figures-flow-apart') },
  ];
}

/** What stands at a position, if it is something that stands by itself. */
function standing(state: EditorState, pos: number): Node | null {
  const node = state.doc.nodeAt(pos);
  return node && STANDS_ALONE.includes(node.type.name) ? node : null;
}

/** Whether what stands at a position stands in a row. */
export function inRow(state: EditorState, pos: number): boolean {
  if (!standing(state, pos)) return false;
  return state.doc.resolve(pos).parent.type.name === 'row';
}

/** What stands right before a thing and its captions, with those it has: another thing, or a row. */
function groupBefore(state: EditorState, group: Group): Group | null {
  const $at = state.doc.resolve(group.from);
  let pos = group.from;
  for (let n = $at.index() - 1; n >= 0; n--) {
    const node = $at.parent.child(n);
    pos -= node.nodeSize;
    if (node.isTextblock) continue;
    const before = groupAt(state, pos);
    return before?.to === group.from ? before : null;
  }
  return null;
}

/** How many things stand in a row, or are one. */
const things = (nodes: readonly Node[]): number => nodes.filter((node) => !node.isTextblock).length;
const childrenOf = (node: Node): Node[] =>
  Array.from({ length: node.childCount }, (_, n) => node.child(n));
const sizeOf = (nodes: readonly Node[]): number =>
  nodes.reduce((sum, node) => sum + node.nodeSize, 0);

/** What is said of a whole row, over it and under it: it stays so where the row becomes another. */
function captionsAbout({ nodes, thing }: Group): [Node[], Node[]] {
  const at = nodes.indexOf(thing);
  return [nodes.slice(0, at), nodes.slice(at + 1)];
}

/** Whether what stands at a position could stand beside what is before it. */
export function canStandBeside(state: EditorState, pos: number): boolean {
  const { row } = state.schema.nodes;
  if (!standing(state, pos) || !row) return false;
  const $at = state.doc.resolve(pos);
  // Nor in the cell of a table, which holds no rows.
  if ($at.parent.type === row || !$at.parent.canReplaceWith($at.index(), $at.index(), row))
    return false;
  const group = groupAt(state, pos);
  const before = group && groupBefore(state, group);
  if (!before) return false;
  return before.thing.type.name !== 'row' || things(childrenOf(before.thing)) < MOST_BESIDE;
}

/**
 * Puts what stands at a position beside what stands before it, each with its
 * captions: into the row that is there, or into a row that is made of the
 * two. It is left selected where it then stands.
 */
export function standBeside(pos: number): Command {
  return (state, dispatch) => {
    const group = groupAt(state, pos);
    const before = group && canStandBeside(state, pos) ? groupBefore(state, group) : null;
    if (!group || !before) return false;
    if (dispatch) {
      const tr = state.tr;
      const { row } = state.schema.nodes;
      const isRow = before.thing.type.name === 'row';
      const inRow = isRow ? childrenOf(before.thing) : before.nodes;
      const [over, under] = isRow ? captionsAbout(before) : [[], []];
      const made = row.create(null, [...inRow, ...group.nodes]);
      tr.replaceWith(before.from, group.to, [...over, made, ...under]);
      const within = sizeOf([...over, ...inRow]) + (group.pos - group.from);
      tr.setSelection(NodeSelection.create(tr.doc, before.from + 1 + within));
      dispatch(tr.scrollIntoView());
    }
    return true;
  };
}

/** Takes what stands at a position out of its row with its captions, to stand by itself after it. */
export function standAlone(pos: number): Command {
  return (state, dispatch) => {
    const group = inRow(state, pos) ? groupAt(state, pos) : null;
    if (!group) return false;
    const $at = state.doc.resolve(pos);
    const row = groupAt(state, $at.before());
    if (!row) return false;
    if (dispatch) {
      const tr = state.tr;
      const others: Node[] = [];
      let at = $at.start();
      for (const node of childrenOf($at.parent)) {
        if (at < group.from || at >= group.to) others.push(node);
        at += node.nodeSize;
      }
      const [over, under] = captionsAbout(row);
      // A row of one is no row: the other stands by itself as well.
      const left = things(others) > 1 ? [state.schema.nodes.row.create(null, others)] : others;
      const before = [...over, ...left, ...under];
      tr.replaceWith(row.from, row.to, [...before, ...group.nodes]);
      const now = row.from + sizeOf(before);
      tr.setSelection(NodeSelection.create(tr.doc, now + (group.pos - group.from)));
      dispatch(tr.scrollIntoView());
    }
    return true;
  };
}

/**
 * A row of one is no row, and one of none is nothing: what is left of a
 * row when the others have been taken away stands by itself again, with its
 * captions.
 */
export function rows(): Plugin {
  return new Plugin({
    appendTransaction(transactions, _before, state) {
      if (!transactions.some((tr) => tr.docChanged && !tr.getMeta(ySyncPluginKey))) return null;
      const found: { pos: number; node: Node }[] = [];
      state.doc.descendants((node, pos) => {
        if (node.type.name === 'row') {
          if (things(childrenOf(node)) < 2) found.push({ pos, node });
          return false;
        }
        return !node.isTextblock;
      });
      if (!found.length) return null;
      const { tr } = state;
      // From the end, so that what is before stays where it is. What is left is taken out of the row and is not
      // put in anew, so that it is known where each of it stands then, as the caption of what was cut.
      for (const { pos, node } of found.reverse()) {
        const end = pos + node.nodeSize;
        tr.step(new ReplaceAroundStep(pos, end, pos + 1, end - 1, Slice.empty, 0, true));
      }
      return tr;
    },
  });
}
