/**
 * Texts for the tests of the editor, written out in one line a block:
 *
 *     line>1 #L,-S new: {n=12,i=1,L=7}Sing, goddess / {-L}the wrath|
 *
 * The kind of the paragraph, its indent after `>`, after `#` the numberings that are started at it, `L` from it on and
 * `L>` after it, and those that are stopped, `-L` and `-L>`,
 * `new` where a list begins again, and `done` for a point to tick that is ticked; after the colon its content, where ` / ` is a line break,
 * `{…}` a line mark (`n=` its number, `m=` its margin words, `i=` its
 * indent, `^` begins where the line before ended, `L=` the number typed there in the numbering `L`, and
 * `-L` that it is not counted by that) and `|` the cursor. The numberings have a capital letter for an id. `pagebreak` and `pagebreak
 * column` are breaks. The same
 * form is read and written, so that a text can be compared with what is
 * expected.
 */

import type { Node } from 'prosemirror-model';
import { EditorState, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import type { NumberingsTurned, NumbersSaid } from '$lib/api/numberings';
import { bodyPlugins } from './plugins';
import type { EditorHooks } from './base/ui.svelte';
import { bodySchema } from '$lib/project/model/schema';

const { doc, paragraph, hard_break, linemark, pagebreak } = bodySchema.nodes;

/** The attributes of a line mark, as written between braces. */
function readMark(said: string): Record<string, unknown> {
  const attrs: Record<string, unknown> = {};
  const numbers: NumbersSaid = {};
  for (const part of said.split(',').map((p) => p.trim())) {
    if (/^-[A-Z]$/.test(part)) numbers[part[1]] = { counted: false };
    else if (/^[A-Z]=/.test(part)) numbers[part[0]] = { number: part.slice(2) };
    else if (part === '^') attrs.continues = true;
    else if (part.startsWith('n=')) attrs.number = part.slice(2);
    else if (part.startsWith('m=')) attrs.margin = part.slice(2);
    else if (part.startsWith('i=')) attrs.indent = Number(part.slice(2));
  }
  if (Object.keys(numbers).length) attrs.numbers = numbers;
  return attrs;
}

/** A line mark written between braces. */
function writeMark(node: Node): string {
  const a = node.attrs;
  const out: string[] = [];
  if (a.number) out.push(`n=${a.number}`);
  if (a.continues === true) out.push('^');
  if (a.margin) out.push(`m=${a.margin}`);
  if (a.indent) out.push(`i=${a.indent}`);
  for (const [id, said] of Object.entries((a.numbers ?? {}) as NumbersSaid))
    out.push(said.counted === false ? `-${id}` : `${id}=${said.number}`);
  return `{${out.join(',')}}`;
}

/** What is said of numberings at a paragraph, as written after `#`. */
function readTurned(said: string): NumberingsTurned {
  const out: NumberingsTurned = {};
  for (const one of said.split(',')) {
    const [, stops, id, after] = /^(-?)([A-Z])(>?)$/.exec(one)!;
    out[id] = { ...out[id], [after ? 'after' : 'from']: !stops };
  }
  return out;
}

/** The same written. */
const writeTurned = (said: NumberingsTurned): string =>
  Object.entries(said)
    .flatMap(([id, { from, after }]) => [
      ...(from === undefined ? [] : [`${from ? '' : '-'}${id}`]),
      ...(after === undefined ? [] : [`${after ? '' : '-'}${id}>`]),
    ])
    .join();

const HEAD = /^([\w-]+)(?:>(\d))?(?: #([A-Z,>-]+))?( new)?( done)?: ?(.*)$/;

/** A text read from its blocks written out, with where the cursor is, if it is said. */
export function text(...blocks: string[]): { doc: Node; cursor: number | null } {
  const nodes: Node[] = [];
  let cursor: number | null = null;
  let pos = 0;
  for (const block of blocks) {
    if (block.startsWith('pagebreak')) {
      const node = pagebreak.create({ what: block.includes('column') ? 'column' : 'page' });
      nodes.push(node);
      pos += node.nodeSize;
      continue;
    }
    const m = HEAD.exec(block);
    if (!m) throw new Error(`Not a block: ${block}`);
    const [, kind, indent, turned, isNew, done, content] = m;
    const inline: Node[] = [];
    let at = pos + 1;
    for (const piece of content.split(/( \/ |\{[^}]*\}|\|)/)) {
      if (!piece) continue;
      if (piece === ' / ') inline.push(hard_break.create());
      else if (piece === '|') {
        cursor = at;
        continue;
      } else if (piece.startsWith('{')) inline.push(linemark.create(readMark(piece.slice(1, -1))));
      else inline.push(bodySchema.text(piece));
      at += inline[inline.length - 1].nodeSize;
    }
    const node = paragraph.create(
      {
        kind,
        indent: Number(indent ?? 0),
        numberings: turned ? readTurned(turned) : null,
        new: isNew ? true : null,
        done: done ? true : null,
      },
      inline,
    );
    nodes.push(node);
    pos += node.nodeSize;
  }
  return { doc: doc.create(null, nodes), cursor };
}

/** A block written out, with the cursor where it is, if it is in it. */
function writeBlock(node: Node, pos: number, cursor: number | null): string {
  if (node.type === pagebreak)
    return node.attrs.what === 'column' ? 'pagebreak column' : 'pagebreak';
  if (node.type !== paragraph) return node.type.name;
  const a = node.attrs;
  let head = String(a.kind);
  if (a.indent) head += `>${a.indent}`;
  if (a.numberings) head += ` #${writeTurned(a.numberings)}`;
  if (a.new) head += ' new';
  if (a.done) head += ' done';
  if (a.short) head += ` short=${a.short}`;
  let out = '';
  node.forEach((child, offset) => {
    const at = pos + 1 + offset;
    if (cursor === at) out += '|';
    if (child.isText) {
      const words = child.text ?? '';
      if (cursor !== null && cursor > at && cursor < at + words.length)
        out += words.slice(0, cursor - at) + '|' + words.slice(cursor - at);
      else out += words;
    } else if (child.type === hard_break) out += ' / ';
    else if (child.type === linemark) out += writeMark(child);
    else out += `[${child.type.name}]`;
  });
  if (cursor === pos + node.nodeSize - 1) out += '|';
  return `${head}: ${out}`;
}

/** The blocks of a text written out, with the cursor where it is, if it is given. */
export function written(docNode: Node, cursor: number | null = null): string[] {
  const out: string[] = [];
  docNode.forEach((node, offset) => out.push(writeBlock(node, offset, cursor)));
  return out;
}

/** The blocks of an editor's text written out, with its cursor where nothing is selected. */
export function shapeOf(view: EditorView): string[] {
  const { selection } = view.state;
  return written(view.state.doc, selection.empty ? selection.head : null);
}

/** Where some words begin in the text of an editor: after the mark of their line, where they begin that, as the cursor does. */
export function whereIs(view: EditorView, words: string): number {
  let at = -1;
  view.state.doc.descendants((node, pos) => {
    if (at < 0 && node.text?.includes(words)) at = pos + node.text.indexOf(words);
  });
  if (at < 0) throw new Error(`Not in the text: ${words}`);
  return at;
}

/** An editor with the plugins of a text, holding the text given, with the cursor where it says. */
export function editorOf(blocks: string[], hooks: Partial<EditorHooks> = {}): EditorView {
  const place = document.body.appendChild(document.createElement('div'));
  const made = text(...blocks);
  let state = EditorState.create({
    doc: made.doc,
    plugins: bodyPlugins(bodySchema, { undo: () => {}, redo: () => {}, ...hooks }),
  });
  if (made.cursor !== null)
    state = state.apply(state.tr.setSelection(TextSelection.create(state.doc, made.cursor)));
  return new EditorView(place, { state });
}

/** A key pressed in an editor, as the keymaps take it; whether one of them took it. */
export function press(
  view: EditorView,
  key: string,
  mods: { shiftKey?: boolean; ctrlKey?: boolean; altKey?: boolean } = {},
): boolean {
  const event = new KeyboardEvent('keydown', { key, ...mods, bubbles: true, cancelable: true });
  return !!view.someProp('handleKeyDown', (f) => f(view, event));
}

/** Types words at the cursor, as a person does, each offered to the rules first. */
export function type(view: EditorView, words: string) {
  for (const sign of words) {
    const { from, to } = view.state.selection;
    const taken = view.someProp('handleTextInput', (f) =>
      f(view, from, to, sign, () => view.state.tr.insertText(sign, from, to)),
    );
    if (!taken) view.dispatch(view.state.tr.insertText(sign, from, to));
  }
}

/** Drags what is selected in a text, or a thing in it, to a place in the same or another, as the web view tells the editors. */
export function dragOver(
  a: EditorView,
  thing: HTMLElement,
  b: EditorView,
  to: number,
  ctrlKey = false,
) {
  const held = new Map<string, string>();
  const dataTransfer = {
    files: [],
    clearData: () => held.clear(),
    setData: (type: string, data: string) => held.set(type, data),
    getData: (type: string) => held.get(type) ?? '',
  };
  const tell = (on: HTMLElement, type: string) => {
    const more = { clientX: 0, clientY: 0, ctrlKey, dataTransfer };
    on.dispatchEvent(Object.assign(new Event(type, { bubbles: true, cancelable: true }), more));
  };
  // The text that is dropped in would have the focus, for which a table shows its bar.
  b.focus = () => {};
  let pressed = a.state.selection.from;
  a.state.doc.descendants((_node, pos) => {
    if (a.nodeDOM(pos) === thing && thing.tagName !== 'P') pressed = pos;
  });
  a.posAtCoords = () => ({ pos: pressed, inside: -1 });
  tell(thing, 'dragstart');
  b.posAtCoords = () => ({ pos: to, inside: -1 });
  tell(b.dom, 'drop');
  tell(thing, 'dragend');
}
