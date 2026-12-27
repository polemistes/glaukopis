import { EditorState } from 'prosemirror-state';
import { describe, expect, it } from 'vitest';
import { bodySchema } from '$lib/project/model/schema';
import { pointNumbers } from './point-numbers';

const { paragraph, linemark, pagebreak } = bodySchema.nodes;
const p = (kind: string, words: string, indent = 0, number = '') =>
  paragraph.create({ kind, indent }, [
    ...(number ? [linemark.create({ number })] : []),
    bodySchema.text(words),
  ]);

/** What is drawn before each point, by its words. */
function drawn(plugin: ReturnType<typeof pointNumbers>, state: EditorState) {
  const all = plugin.getState(state)!.find();
  return Object.fromEntries(
    all.map((one) => [
      state.doc.textBetween(one.from, one.to),
      (one as unknown as { type: { attrs: Record<string, string> } }).type.attrs['data-sign'],
    ]),
  );
}

describe('the points of a numbered list in an editor', () => {
  it('have the numbers that the document gives them', () => {
    const plugin = pointNumbers();
    let state = EditorState.create({
      doc: bodySchema.node('doc', null, [
        p('numbered', 'one'),
        p('numbered', 'within it', 1),
        p('item', 'with a dot', 1),
        p('numbered', 'two'),
        pagebreak.create(),
        p('numbered', 'after a break'),
        p('text', 'a line', 0, '7'),
        p('numbered', 'by hand', 0, '7'),
        p('numbered', 'and on'),
      ]),
      plugins: [plugin],
    });
    const signs = { one: '1.', 'within it': 'a.', two: '2.', 'after a break': '1.' };
    const all = { ...signs, 'with a dot': '–', 'by hand': '7.', 'and on': '8.' };
    expect(drawn(plugin, state)).toEqual(all);
    // Written in, each keeps its own.
    state = state.apply(state.tr.insertText('x', 1));
    expect(drawn(plugin, state)).toMatchObject({ xone: '1.', two: '2.', 'and on': '8.' });
    // Set in, the next is a point of the list within the first.
    let at = 0;
    state.doc.forEach((node, offset) => {
      if (node.textContent === 'two') at = offset;
    });
    state = state.apply(state.tr.setNodeAttribute(at, 'indent', 1));
    expect(drawn(plugin, state)).toMatchObject({ two: 'a.', 'after a break': '1.' });
  });
});
