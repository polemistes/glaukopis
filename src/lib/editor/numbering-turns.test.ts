import { TextSelection } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';
import { afterEach, expect, it } from 'vitest';
import type { Numbering } from '$lib/api/numberings';
import { redrawShape } from './lines-shown';
import { editorOf, type } from './testing';

const L: Numbering = { id: 'L', name: 'Lines', numbers: 'lines', chosen: true };
const S: Numbering = { id: 'S', numbers: 'paragraphs' };

let views: EditorView[] = [];
afterEach(() => {
  for (const v of views) v.destroy();
  views = [];
  document.body.innerHTML = '';
});

/** An editor in a text that some numberings reach. */
function at(blocks: string[], numberings: () => Numbering[]) {
  const reaching = () => numberings().map((of, n) => ({ n, of }));
  const v = editorOf(blocks, { numbered: () => ({ reaching: reaching(), numbers: [] }) });
  views.push(v);
  return v;
}

/** What is seen at each paragraph: `+` before the name of a numbering that is started and `-` before one that is stopped, those of its last line after a `/`. */
const seen = (v: EditorView): string[] =>
  [...v.dom.querySelectorAll(':scope > p')].map((p) =>
    ['first', 'last']
      .map((line) =>
        [...p.querySelectorAll<HTMLElement>(`[data-line="${line}"] > [data-numbering-turn]`)]
          .map(({ dataset }) => (dataset.numberingTurn === 'start' ? '+' : '-') + dataset.name)
          .join(' '),
      )
      .join('/'),
  );

it('stand at the paragraphs that they are said at, by the names of the numberings that reach the text', () => {
  const v = at(['text #L: a', 'text: b', 'line #-L,S: c', 'text #S,-L>,X: d', 'text #X: e'], () => [
    L,
    S,
  ]);
  expect(seen(v)).toEqual(['+Lines/', '/', '-Lines +Paragraphs/', '+Paragraphs/-Lines', '/']);
  // They are no part of the text, and are read aloud.
  expect(v.dom.textContent).toBe('abcde');
  const labels = [...v.dom.querySelectorAll('[data-numbering-turn]')].map((el) =>
    el.getAttribute('aria-label'),
  );
  expect(labels.slice(0, 2)).toEqual(['Start of Lines', 'Stop of Lines']);
});

it('move with the text where one writes, and are drawn anew where they or the numberings are others', () => {
  let all = [L];
  const v = at(['text: a|', 'text #L: b'], () => all);
  const el = v.dom.querySelector('.numbering-turns');
  type(v, 'more');
  expect(v.dom.querySelector('.numbering-turns')).toBe(el);
  // Taken away, and said at the other.
  v.dispatch(v.state.tr.setNodeAttribute(0, 'numberings', { L: { from: true, after: false } }));
  v.dispatch(v.state.tr.setNodeAttribute(v.state.doc.child(0).nodeSize, 'numberings', null));
  expect(seen(v)).toEqual(['+Lines/-Lines', '/']);
  all = [{ ...L, name: 'Verses' }];
  v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 2)));
  expect(seen(v)[0]).toBe('+Lines/-Lines');
  redrawShape(v);
  expect(seen(v)[0]).toBe('+Verses/-Verses');
  all = [];
  redrawShape(v);
  expect(seen(v)).toEqual(['/', '/']);
});
