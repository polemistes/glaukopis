import type { EditorView } from 'prosemirror-view';
import { afterEach, expect, it } from 'vitest';
import { annotateLine, annotationAsked } from './annotations';
import { editorOf, shapeOf, type } from './testing';

let view: EditorView | undefined;
afterEach(() => {
  view?.destroy();
  document.body.innerHTML = '';
});

it('words are put beside a line, seen there, and taken away again', () => {
  const v = (view = editorOf(['line: Sing, / {L=7}god|dess', 'line: the wrath']));
  const seen = () => [...v.dom.querySelectorAll('.line-margin')].map((el) => el.textContent);
  expect(annotationAsked(v.state)).toEqual({ said: '', words: 'goddess' });
  annotateLine(' ia. trim. ')(v.state, v.dispatch);
  expect(shapeOf(v)[0]).toBe('line: Sing, / {m=ia. trim.,L=7}god|dess');
  expect(seen()).toEqual(['ia. trim.']);
  expect([...v.dom.querySelectorAll('p')].map((p) => p.hasAttribute('data-margins'))).toEqual([
    true,
    false,
  ]);
  type(v, 's');
  expect(seen()).toEqual(['ia. trim.']);
  expect(annotationAsked(v.state)?.said).toBe('ia. trim.');
  annotateLine('')(v.state, v.dispatch);
  expect(shapeOf(v)[0]).toBe('line: Sing, / {L=7}gods|dess');
  expect(seen()).toEqual([]);
});
