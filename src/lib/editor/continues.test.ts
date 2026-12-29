import type { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cursorLine } from './base/keys';
import { endBefore } from './continued';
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

  it('the line before is the last with words in a paragraph of its own kind, whatever stands between them', () => {
    const v = at([
      ...[
        'line: Is it you, / ',
        'speaker: Ismene',
        'direction: Aside.',
        'quote: A note',
        'pagebreak',
      ],
      'line: my sister?|',
    ]);
    // "Is it you," ends at 11, before the line break.
    expect(before(v)).toBe(11);
    expect(before(at(['line: Sing / goddess|']))).toBe(5);
    // Of any kind: a speaker's after the speaker before it, and text after text.
    expect(before(at(['speaker: Ismene', 'line: a', 'speaker: Nurse|']))).toBe(7);
    expect(before(at(['text: a', 'quote: b', 'text: ', 'text: c|']))).toBe(2);
    expect(before(at(['line: Alone|']))).toBeNull();
    expect(before(at(['text: a', 'line: Alone|']))).toBeNull();
  });

  it('in a text that is only drawn it is the same one', () => {
    // Nothing is laid out here: where a line ends is told by how many letters it has.
    const rects = vi.fn(function (this: Range) {
      return [{ width: 1, right: this.toString().length }] as unknown as DOMRectList;
    });
    Range.prototype.getClientRects = rects;
    const end = (html: string) => {
      document.body.innerHTML = html.replace('^', '<span class="linemark" data-continues></span>');
      return endBefore(document.querySelector('.linemark')!);
    };
    const line = (words: string) => `<p data-kind="line">${words}</p>`;
    const speaker = '<p data-kind="speaker">Ismene, the sister</p>';
    const image = '<figure>An image</figure>';
    const parted = '<span class="hard-break"><br></span>';
    expect(end(line(`Is it you,${parted}`) + speaker + image + line('^my sister?'))).toBe(10);
    expect(end(line(`Sing${parted}^goddess`))).toBe(4);
    expect(end(`<p>a</p>${speaker}<p>^b</p>`)).toBe(1);
    expect(end(`<p>a</p>${speaker}${line('^Alone')}`)).toBeNull();
    Reflect.deleteProperty(Range.prototype, 'getClientRects');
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
