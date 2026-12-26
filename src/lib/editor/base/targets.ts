/**
 * Words that are made a target, which a cross-reference elsewhere says the
 * page of: the mark `target` (`project/model/schema.ts`). The words carry it
 * themselves, so it follows them through every change, and where they are cut
 * and put in elsewhere. A field among them is of the target as they are.
 */

import type { Fragment, Mark, Node } from 'prosemirror-model';
import { Plugin, type Command, type EditorState, type Transaction } from 'prosemirror-state';
import { Mapping, ReplaceAroundStep, ReplaceStep } from 'prosemirror-transform';
import { ySyncPluginKey } from 'y-prosemirror';
import { TARGET } from '$lib/project/model/schema';
import { newId } from '$lib/util/id';
import { FIELD } from './field-marks';

/** The target some marks say, by its id; nothing where they say none. */
const targetIn = (marks: readonly Mark[] | undefined): string | null =>
  (marks?.find((mark) => mark.type.name === TARGET)?.attrs.id as string | undefined) || null;

const carries = (node: Node) => node.isText || node.type.name === FIELD;

/** The targets where the cursor stands, or that some of what is selected is of. */
export function targetsAt(state: EditorState): Set<string> {
  const out = new Set<string>();
  const put = (marks: readonly Mark[]) => {
    const id = targetIn(marks);
    if (id) out.add(id);
  };
  const { selection, doc } = state;
  if (selection.empty) put(selection.$from.marks());
  else
    for (const { $from, $to } of selection.ranges)
      doc.nodesBetween($from.pos, $to.pos, (node) => {
        // A note in the midst of it is a text by itself.
        if (node.type.name === 'footnote') return false;
        if (carries(node)) put(node.marks);
      });
  return out;
}

/** The words that are selected, without the spaces about them: each piece with where it stands, and nothing where there are no letters. */
function wordsSelected({ selection, doc }: EditorState, mark: Mark): [number, number][] {
  const out: [number, number][] = [];
  let letters = false;
  let [first, last] = [-1, -1];
  for (const { $from, $to } of selection.ranges)
    doc.nodesBetween($from.pos, $to.pos, (node, pos, parent) => {
      if (node.type.name === 'footnote') return false;
      if (!carries(node) || !parent?.type.allowsMarkType(mark.type)) return;
      const from = Math.max(pos, $from.pos);
      const words = node.text?.slice(from - pos, $to.pos - pos);
      const to = from + (words?.length ?? node.nodeSize);
      const begins = words === undefined ? 0 : words.search(/\S/);
      out.push([from, to]);
      if (begins < 0) return;
      if (first < 0) first = from + begins;
      last = words === undefined ? to : from + words.trimEnd().length;
      letters ||= words !== undefined;
    });
  if (!letters) return [];
  return out
    .map(([from, to]): [number, number] => [Math.max(from, first), Math.min(to, last)])
    .filter(([from, to]) => from < to);
}

/** Makes the words that are selected a target; or takes the target away, all of it, where the cursor or some of them are in one. */
export const toggleTarget: Command = (state, dispatch) => {
  const type = state.schema.marks[TARGET];
  if (!type) return false;
  const there = targetsAt(state);
  if (there.size) {
    if (dispatch) {
      const { tr } = state;
      state.doc.descendants((node, pos) => {
        const id = carries(node) ? targetIn(node.marks) : null;
        if (id && there.has(id)) unmark(tr, pos, pos + node.nodeSize);
      });
      dispatch(tr);
    }
    return true;
  }
  const mark = type.create({ id: newId() });
  const pieces = wordsSelected(state, mark);
  if (!pieces.length) return false;
  if (dispatch) {
    const { tr } = state;
    for (const [from, to] of pieces) tr.addMark(from, to, mark);
    dispatch(tr);
  }
  return true;
};

const unmark = (tr: Transaction, from: number, to: number) =>
  tr.removeMark(from, to, tr.doc.type.schema.marks[TARGET]);

function holdsTarget(content: Fragment): boolean {
  let holds = false;
  content.descendants((node) => {
    holds ||= targetIn(node.marks) !== null;
    return !holds;
  });
  return holds;
}

/** What is made a target between two places, the notes among it. */
function targetsBetween(
  doc: Node,
  from: number,
  to: number,
  show: (id: string, from: number, to: number) => void,
) {
  if (from >= to) return;
  doc.nodesBetween(from, to, (node, pos) => {
    const id = carries(node) ? targetIn(node.marks) : null;
    if (id) show(id, Math.max(pos, from), Math.min(pos + node.nodeSize, to));
  });
}

/**
 * Words that are copied are no target where those they were copied from still
 * are one, in this text or in another (`elsewhere`). Those that were
 * cut, or dragged, are the target where they are put. What is written within
 * a target is of it, and so is what a change of the words themselves puts back.
 * What others have written is left to them.
 */
export function targetCopies(elsewhere: (id: string) => boolean): Plugin {
  return new Plugin({
    appendTransaction(transactions, _before, state) {
      const maps = transactions.flatMap((tr) => tr.mapping.maps);
      const put = new Map<string, [number, number][]>();
      let nth = 0;
      for (const tr of transactions) {
        const shared = !!tr.getMeta(ySyncPluginKey);
        const pasted = !!tr.getMeta('paste') || tr.getMeta('uiEvent') === 'drop';
        tr.steps.forEach((step, i) => {
          const after = nth++;
          if (shared || !(step instanceof ReplaceStep || step instanceof ReplaceAroundStep)) return;
          if (!holdsTarget(step.slice.content)) return;
          const [had, has] = [tr.docs[i], tr.docs[i + 1] ?? tr.doc];
          const rest = new Mapping(maps.slice(after + 1));
          step.getMap().forEach((oldStart, oldEnd, start, end) => {
            const were = new Set<string>();
            targetsBetween(had, oldStart, oldEnd, (id) => were.add(id));
            const before = targetIn(has.resolve(start).nodeBefore?.marks);
            const behind = targetIn(has.resolve(end).nodeAfter?.marks);
            targetsBetween(has, start, end, (id, from, to) => {
              const within = pasted
                ? before === id && behind === id
                : before === id || behind === id;
              if (were.has(id) || within) return;
              const [now, upto] = [rest.map(from, 1), rest.map(to, -1)];
              if (now < upto) put.set(id, [...(put.get(id) ?? []), [now, upto]]);
            });
          });
        });
      }
      if (!put.size) return null;
      // How much of each stands in the text, beside what was put in.
      const others = new Map<string, number>();
      targetsBetween(state.doc, 0, state.doc.content.size, (id, from, to) => {
        if (put.has(id)) others.set(id, (others.get(id) ?? 0) + to - from);
      });
      const tr = state.tr;
      for (const [id, pieces] of put) {
        const own = pieces.reduce((sum, [from, to]) => sum + to - from, 0);
        if ((others.get(id) ?? 0) > own || elsewhere(id))
          for (const [from, to] of pieces) unmark(tr, from, to);
      }
      return tr.docChanged ? tr : null;
    },
  });
}
