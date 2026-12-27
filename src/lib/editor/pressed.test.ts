import { describe, expect, it } from 'vitest';
import { EditorState } from 'prosemirror-state';
import { bodySchema } from '$lib/project/model/schema';
import { pressedNow, pressedOn, takenAt } from './pressed';

describe('where a text was pressed', () => {
  it('is the same place in the text when that has come higher in the window meanwhile', () => {
    const text = document.createElement('div');
    let top = 300;
    text.getBoundingClientRect = () => new DOMRect(40, top, 600, 200);
    const pressed = pressedOn(text, { left: 120, top: 345 });
    // An empty line over it was closed.
    top = 270;
    expect(pressedNow(pressed)).toEqual({ left: 120, top: 315 });
    expect(pressedNow({ left: 120, top: 345 })).toEqual({ left: 120, top: 345 });
  });
});

describe('what is taken by more presses than one', () => {
  const doc = bodySchema.node('doc', null, [
    bodySchema.node('paragraph', null, [bodySchema.text('Before it.')]),
    bodySchema.node('paragraph', null, [bodySchema.text('The owl’s eyes, wide.')]),
  ]);
  const start = 13;
  const taken = (offset: number, presses: number) => {
    const { from, to } = takenAt(doc.resolve(start + offset), presses);
    return EditorState.create({ doc }).doc.textBetween(from, to);
  };

  it('is by two the word that was pressed, also at its beginning and its end', () => {
    expect([6, 4, 9].map((offset) => taken(offset, 2))).toEqual(['owl’s', 'owl’s', 'owl’s']);
    expect(taken(20, 2)).toBe('wide');
    // Between a comma and a space there is none.
    expect(taken(15, 2)).toBe('');
  });

  it('is by three the paragraph', () => {
    expect(taken(6, 3)).toBe('The owl’s eyes, wide.');
  });
});
