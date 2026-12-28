import type { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it } from 'vitest';
import { cursorLine } from './base/keys';
import { continueLine, continuesAt, lineBefore } from './continues';
import { editorOf, shapeOf } from './testing';

const views: EditorView[] = [];

function at(blocks: string[]): EditorView {
  const v = editorOf(blocks);
  views.push(v);
  return v;
}

afterEach(() => {
  for (const v of views.splice(0)) v.destroy();
  document.body.innerHTML = '';
});

describe('where a line begins', () => {
  const before = (v: EditorView) => lineBefore(v.state.doc, cursorLine(v.state)!.line.start);

  it('the line before is the nearest above with words, blank lines, speakers and directions passed over', () => {
    const v = at([
      'line: Is it you, / ',
      'speaker: Ismene',
      'direction: Aside.',
      'line: my sister?|',
    ]);
    // "Is it you," ends at 11, before the line break.
    expect(before(v)).toBe(11);
    expect(before(at(['line: Sing / goddess|']))).toBe(5);
    expect(before(at(['line: Alone|']))).toBeNull();
  });

  it('a line is said to begin where the line before ended, and no more, and the first line of a text cannot', () => {
    const v = at(['line: Is it you,', 'speaker: Ismene', 'line: {n=5,L=7}my sister?|']);
    expect(continuesAt(v.state)).toEqual({ on: false, can: true });
    expect(continueLine(true)(v.state, v.dispatch)).toBe(true);
    // What else is said of the line stays.
    expect(shapeOf(v)[2]).toBe('line: {n=5,^,L=7}my sister?|');
    expect(continuesAt(v.state)).toEqual({ on: true, can: true });
    continueLine(false)(v.state, v.dispatch);
    expect(shapeOf(v)[2]).toBe('line: {n=5,L=7}my sister?|');
    const alone = at(['line: Alone|']);
    expect(continuesAt(alone.state)).toEqual({ on: false, can: false });
    expect(continueLine(true)(alone.state)).toBe(false);
  });
});
