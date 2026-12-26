import type { Node } from 'prosemirror-model';
import { EditorState, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it } from 'vitest';
import { bodySchema } from '$lib/project/model/schema';
import { bodyPlugins } from '../plugins';
import { targetsAt, toggleTarget } from './targets';

/** Words that are made a target, in an editor with all that one of a text has. */

let view: EditorView | undefined;
/** The targets that stand in the texts of other elements. */
let others: string[] = [];
afterEach(() => {
  view?.destroy();
  view = undefined;
  others = [];
  document.body.innerHTML = '';
});

const p = (text: string) => bodySchema.nodes.paragraph.create(null, bodySchema.text(text));

function editor(...blocks: Node[]): EditorView {
  const plugins = bodyPlugins(bodySchema, {
    undo: () => {},
    redo: () => {},
    targetElsewhere: (id) => others.includes(id),
  });
  view = new EditorView(document.body.appendChild(document.createElement('div')), {
    state: EditorState.create({ doc: bodySchema.node('doc', null, blocks), plugins }),
  });
  return view;
}

/** Selects some words, or with nothing after them puts the cursor so far into them. */
function select(v: EditorView, words: string, cursor?: number) {
  let at = -1;
  v.state.doc.descendants((node, pos) => {
    const found = node.isTextblock ? node.textContent.indexOf(words) : -1;
    if (at < 0 && found >= 0) at = pos + 1 + found;
  });
  const [from, to] = cursor === undefined ? [at, at + words.length] : [at + cursor, at + cursor];
  v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, from, to)));
}

const toggle = (v: EditorView) => toggleTarget(v.state, v.dispatch);
const paste = (v: EditorView, slice: ReturnType<Node['slice']>) =>
  v.dispatch(v.state.tr.replaceSelection(slice).setMeta('paste', true));

/** The text with its targets in brackets, a paragraph on each line. */
function shown(v: EditorView): string {
  const lines: string[] = [];
  v.state.doc.forEach((block) => {
    let line = '';
    block.forEach((node) => {
      const isTarget = node.marks.some((mark) => mark.type.name === 'target');
      line += isTarget ? `[${node.text}]` : node.text;
    });
    lines.push(line.replaceAll('][', ''));
  });
  return lines.join('\n');
}

describe('words that are made a target', () => {
  it('are those that are selected, without the spaces about them, and are none when it is chosen again', () => {
    const v = editor(p('Sing the wrath of Achilles.'));
    expect(toggleTarget(v.state)).toBe(false);
    select(v, ' the wrath ');
    toggle(v);
    expect(shown(v)).toBe('Sing [the wrath] of Achilles.');
    // From anywhere in them, all of them.
    select(v, 'the wrath', 5);
    expect(targetsAt(v.state).size).toBe(1);
    toggle(v);
    expect(shown(v)).toBe('Sing the wrath of Achilles.');
    select(v, ' ');
    expect(toggleTarget(v.state)).toBe(false);
  });

  it('go on over paragraphs as one, and what is written within them is of them', () => {
    const v = editor(p('Sing the wrath'), p('of Achilles.'));
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 6, 28)));
    toggle(v);
    expect(shown(v)).toBe('Sing [the wrath]\n[of Achilles].');
    const id = [...targetsAt(v.state)];
    expect(id).toHaveLength(1);
    select(v, 'wrath', 2);
    v.dispatch(v.state.tr.insertText('ea'));
    // Beside them it is not.
    select(v, 'Achilles', 8);
    v.dispatch(v.state.tr.insertText(', son'));
    expect(shown(v)).toBe('Sing [the wreaath]\n[of Achilles], son.');
  });

  it('are the target where they are put when they are cut, and stay where they are when they are copied', () => {
    const v = editor(p('Sing the wrath of Achilles.'), p('And more'));
    select(v, 'the wrath');
    toggle(v);
    const held = v.state.doc.slice(v.state.selection.from, v.state.selection.to);
    select(v, 'And more', 8);
    paste(v, held);
    expect(shown(v)).toBe('Sing [the wrath] of Achilles.\nAnd morethe wrath');
    select(v, 'the wrath');
    v.dispatch(v.state.tr.deleteSelection());
    select(v, 'And', 3);
    paste(v, held);
    expect(shown(v)).toBe('Sing  of Achilles.\nAnd[the wrath] morethe wrath');
  });

  it('are none where they came from the text of another element that has them still', () => {
    const v = editor(p('Sing the wrath.'));
    select(v, 'the wrath');
    toggle(v);
    others = [...targetsAt(v.state)];
    const held = v.state.doc.slice(v.state.selection.from, v.state.selection.to);
    v.dispatch(v.state.tr.deleteSelection());
    paste(v, held);
    expect(shown(v)).toBe('Sing the wrath.');
  });
});
