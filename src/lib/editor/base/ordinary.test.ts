import type { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it } from 'vitest';
import { KINDS } from '$lib/document/typed';
import { kindOf, setKind } from './commands';
import { enterKey } from './keys';
import { editorOf, press, shapeOf, type } from '../testing';

const own = () => [...KINDS, { id: 'speech', name: 'Speech', ordinary: true }];

let view: EditorView;
afterEach(() => view.destroy());

describe('the ordinary kind of a document', () => {
  it('is that of the first paragraph of a text that is begun, and of an empty one that Enter is pressed in', () => {
    view = editorOf(['text: |'], { passageKinds: own });
    type(view, 'S');
    expect(shapeOf(view)).toEqual(['speech: S|']);
    view.destroy();
    view = editorOf(['quote: |'], { passageKinds: own });
    enterKey(view.state, view.dispatch, view);
    expect(shapeOf(view)).toEqual(['speech: |']);
    expect(kindOf(view.state)).toBe('speech');
  });

  it('is given by its key, and is made a point by a sign; a paragraph of the kind Text stays that', () => {
    view = editorOf(['quote: Sing|'], { passageKinds: own });
    press(view, '0', { ctrlKey: true, altKey: true });
    expect(shapeOf(view)).toEqual(['speech: Sing|']);
    setKind('text', own())(view.state, view.dispatch, view);
    expect(shapeOf(view)).toEqual(['text: Sing|']);
    view.destroy();
    view = editorOf(['speech: -|'], { passageKinds: own });
    type(view, ' ');
    expect(shapeOf(view)).toEqual(['item: |']);
  });
});
