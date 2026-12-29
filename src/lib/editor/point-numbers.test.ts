import { EditorState } from 'prosemirror-state';
import { describe, expect, it } from 'vitest';
import { bodySchema } from '$lib/project/model/schema';
import { pagebreak as breaks, paragraph as block } from '$lib/project/model/text';
import { beginListAgain, beginsAgainAt, beginsAgainIn, pointNumbers } from './point-numbers';
import { editorOf, shapeOf } from './testing';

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

describe('a numbered list that begins again', () => {
  /** What is told of the point that the cursor is in, and the text after it was ticked, or unticked. */
  function pressed(on: boolean, ...blocks: string[]) {
    const own = [{ id: 'k1', basedOn: 'numbered' }];
    const v = editorOf(blocks, { passageKinds: () => own });
    const told = beginsAgainAt(v.state, own);
    const isDone = beginListAgain(on, own)(v.state, v.dispatch);
    const [text, signs] = [
      shapeOf(v),
      [...v.dom.querySelectorAll('p')].map((el) => el.getAttribute('data-sign')),
    ];
    v.destroy();
    return { told, isDone, text, signs };
  }

  it('is counted from 1 at the point that the cursor is in, and goes on again', () => {
    expect(pressed(true, 'numbered: a', 'numbered>1: b', 'numbered: c|', 'numbered: d')).toEqual({
      told: { on: false, can: true },
      isDone: true,
      text: ['numbered: a', 'numbered>1: b', 'numbered new: c|', 'numbered: d'],
      signs: ['1.', 'a.', '1.', '2.'],
    });
    expect(pressed(false, 'k1: a', 'k1 new: b|')).toMatchObject({
      told: { on: true, can: true },
      text: ['k1: a', 'k1: b|'],
    });
  });

  it('has nothing to begin again at its first point, and is no other kind of list', () => {
    const first = { told: { on: false, can: false }, isDone: false };
    expect(pressed(true, 'numbered: a|', 'numbered: b')).toMatchObject(first);
    expect(pressed(true, 'numbered: a', 'text: b', 'numbered: c|')).toMatchObject(first);
    expect(pressed(true, 'numbered: a', 'numbered>1: b|')).toMatchObject(first);
    // One that is no longer after another is said to go on all the same.
    expect(pressed(false, 'numbered new: a|')).toMatchObject({ text: ['numbered: a|'] });
    for (const kind of ['text', 'item', 'todo'])
      expect(pressed(true, `${kind}: a`, `${kind}: b|`)).toMatchObject({
        told: null,
        isDone: false,
      });
  });

  it('is told of a text without an editor too', () => {
    const point = (isNew?: true) => block([], 'numbered', { indent: 0, new: isNew });
    const parallel = { kind: 'parallel' as const, left: [point(), point(true)], right: [] };
    const blocks = [point(), point(), breaks(), point(), parallel];
    const told = (...steps: Parameters<typeof beginsAgainIn>[1]) => beginsAgainIn(blocks, steps);
    expect(told({ block: 0 })).toEqual({ on: false, can: false });
    expect(told({ block: 1 })).toEqual({ on: false, can: true });
    expect(told({ block: 3 })).toEqual({ on: false, can: false });
    expect(told({ block: 4 }, { side: 0 }, { block: 1 })).toEqual({ on: true, can: true });
  });
});
