import { TextSelection } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it } from 'vitest';
import type { Numbering } from '$lib/api/numberings';
import {
  beginRun,
  canBeginRun,
  joinRunBefore,
  languageOverRun,
  runAt,
  runFrom,
  runLanguage,
  runToText,
  selectRun,
} from './brackets';
import { runsIn } from './base/shape';
import { editorOf, shapeOf, text } from './testing';

const views: EditorView[] = [];

/** An editor in a text that these numberings reach. */
function at(
  blocks: string[],
  own: { id: string; basedOn: string; name?: string }[] = [],
  numberings: Numbering[] = [],
) {
  const reaching = numberings.map((of, n) => ({ n, of }));
  const v = editorOf(blocks, {
    passageKinds: () => own,
    numbered: () => ({ reaching, numbers: [] }),
  });
  views.push(v);
  return v;
}

/** The runs of a text: each its kind and its paragraphs' words, `*` for one of speakers and directions alone. */
function runs(...blocks: string[]): string[] {
  const { doc } = text(...blocks);
  return runsIn(doc, 0).map(
    (r) =>
      `${r.among ? '*' : ''}${r.kind}[${r.paragraphs.map((p) => p.node.textContent).join(',')}]`,
  );
}

/** The words of a paragraph as drawn, without the bracket and the numbers beside it. */
function words(p: Element): string {
  const copy = p.cloneNode(true) as Element;
  for (const widget of copy.querySelectorAll('.run-line, .line-number')) widget.remove();
  return copy.textContent ?? '';
}

/** The brackets drawn: the label of each, and the words of the paragraphs it is beside. */
function brackets(v: EditorView): string[] {
  const out: string[] = [];
  for (const p of v.dom.querySelectorAll(':scope > p')) {
    const label = p.querySelector('.run-label');
    if (label) out.push(`${label.textContent}:`);
    if (p.hasAttribute('data-run')) out[out.length - 1] += ` ${words(p)}`;
  }
  return out;
}

afterEach(() => {
  for (const v of views.splice(0)) v.destroy();
  document.body.innerHTML = '';
});

describe('runs', () => {
  it('are paragraphs of one kind standing together, speakers and directions among them not parting them', () => {
    expect(
      runs(
        'text: a',
        'text: b',
        'speaker: Nurse',
        'line: c',
        'direction: She weeps.',
        'line: d',
        'quote: e',
        'quote: f',
      ),
    ).toEqual(['text[a,b]', 'line[Nurse,c,She weeps.,d]', 'quote[e,f]']);
  });

  it('a direction after a verse is the verse`s, before text; speakers alone are a run of their own', () => {
    expect(runs('line: a', 'direction: Exit.', 'text: b')).toEqual(['line[a,Exit.]', 'text[b]']);
    expect(runs('speaker: Nurse', 'pagebreak', 'speaker: Chorus', 'text: b')).toEqual([
      '*speaker[Nurse]',
      '*speaker[Chorus]',
      'text[b]',
    ]);
  });

  it('a paragraph that begins a new run begins one, though the one before is of its kind', () => {
    expect(runs('line: a', 'line: b', 'line new: c', 'line: d')).toEqual([
      'line[a,b]',
      'line[c,d]',
    ]);
    expect(runs('line: a', 'speaker new: Nurse', 'line: c')).toEqual(['line[a]', 'line[Nurse,c]']);
    // Anything that is not a paragraph ends a run.
    expect(runs('quote: a', 'pagebreak', 'quote: b')).toEqual(['quote[a]', 'quote[b]']);
  });

  it('the cursor is in one, at one of its paragraphs', () => {
    const v = at(['speaker: Nurse', 'line: a', 'line: b|']);
    const found = runAt(v.state)!;
    expect(found.run.kind).toBe('line');
    expect(found.index).toBe(2);
  });
});

describe('the bracket of a run', () => {
  it('is drawn beside the paragraphs of a kind, named by it, and not beside text, unless it is numbered', () => {
    const v = at(
      ['text: a', 'speaker: Nurse', 'line: b', 'line: c', 'text #L: d', 'text #L: e', 'k1: f'],
      [{ id: 'k1', basedOn: 'text', name: 'Letter' }],
      [{ id: 'L', numbers: 'lines', chosen: true }],
    );
    expect(brackets(v)).toEqual(['Verse: Nurse b c', 'Text · numbered: d e', 'Letter: f']);
    const first = v.dom.querySelectorAll(':scope > p')[1];
    expect(first.getAttribute('data-run')).toBe('line');
    expect(first.hasAttribute('data-run-first')).toBe(true);
    expect(first.querySelector('.run-line > .run-label')).not.toBeNull();
    // A line beside each paragraph of the run.
    expect(v.dom.querySelectorAll('.run-line')).toHaveLength(6);
  });

  it('is marked current while the cursor is in its run', () => {
    const v = at(['quote: a|', 'quote: b', 'text: c', 'line: d']);
    const current = () =>
      [...v.dom.querySelectorAll('p[data-current]')].map((p) => words(p)).join(',');
    expect(current()).toBe('a,b');
    v.dispatch(v.state.tr.setSelection(TextSelection.atEnd(v.state.doc)));
    expect(current()).toBe('d');
  });
});

describe('the bracket beside numbered lines', () => {
  const L: Numbering = { id: 'L', numbers: 'lines', chosen: true };
  const S: Numbering = { id: 'S', numbers: 'paragraphs', chosen: true };
  /** Of each paragraph as drawn: `<` where its bracket keeps clear of numbers at the left, and `|` where it has a segment of one. */
  const sides = (v: EditorView) =>
    [...v.dom.querySelectorAll(':scope > p')]
      .map(
        (p) =>
          `${p.hasAttribute('data-run-numbers') ? '<' : '-'}${p.querySelector(':scope > .run-line') ? '|' : ''}`,
      )
      .join(' ');

  it('of text is beside what a numbering is turned on for alone, and not beside all the text standing together', () => {
    const v = at(['text: a', 'text: b', 'text #L: c', 'text #L: d', 'text #-L: e'], [], [L]);
    expect(brackets(v)).toEqual(['Text · numbered: c d']);
    expect(sides(v)).toBe('- - <| <| -');
    expect(v.dom.querySelectorAll(':scope > p')[2].hasAttribute('data-run-first')).toBe(true);
    // One that holds for all text gives it none, and neither does one that reaches it no more.
    expect(brackets(at(['text: a', 'text #S: b'], [], [{ ...L, chosen: undefined }]))).toEqual([]);
  });

  it('of text is one for each that has the same turned on', () => {
    const v = at(['text #L: a', 'text #L: b', 'text #L,S: c', 'text: d', 'text #S: e'], [], [L, S]);
    expect(brackets(v)).toEqual([
      'Text · numbered: a b',
      'Text · numbered: c',
      'Text · numbered: e',
    ]);
  });

  it('of a kind stands outside the numbers along the whole run, beside what is not numbered too', () => {
    const v = at(['line: a', 'speaker: Chorus', 'line #L: b', 'text: d'], [], [L]);
    expect(brackets(v)).toEqual(['Verse · numbered: a Chorus b']);
    expect(sides(v)).toBe('<| <| <| -');
  });

  it('stays in where the numbers stand at the right, or are known on the pages alone', () => {
    const verse = ['line #L: a'];
    expect(sides(at(verse, [], [{ ...L, position: 'right' }]))).toBe('-|');
    const ofPages = at(verse, [], [{ ...L, numbers: 'page-lines' }]);
    expect(brackets(ofPages)).toEqual(['Verse · numbered: a']);
    expect(sides(ofPages)).toBe('-|');
    // A numbering of places is no numbering of the lines.
    expect(brackets(at(['line: a'], [], [{ id: 'P', numbers: 'places' }]))).toEqual(['Verse: a']);
  });

  it('of numbered text has the menu of what it is beside: selecting it selects those paragraphs alone', () => {
    const v = at(['text: x', 'text #L: Arma virumque', 'text #L: cano|', 'text: y'], [], [L]);
    const first = v.state.doc.child(0).nodeSize;
    expect(runFrom(v.state, first)?.paragraphs.map((p) => p.node.textContent)).toEqual([
      'Arma virumque',
      'cano',
    ]);
    expect(selectRun(first)(v.state, v.dispatch)).toBe(true);
    expect(v.state.doc.textBetween(v.state.selection.from, v.state.selection.to)).toBe(
      'Arma virumquecano',
    );
    // All the text standing together is a run still, where it begins.
    expect(runFrom(v.state, 0)?.paragraphs).toHaveLength(4);
  });
});

describe('the menu of a run', () => {
  it('makes it text: the kind and nothing else, its lines, indents and speakers as they were', () => {
    const v = at(['speaker: Nurse', 'line>1 #L: {n=1}a / {i=2}b', 'line: c|', 'quote: q']);
    expect(runToText(0)(v.state, v.dispatch)).toBe(true);
    expect(shapeOf(v)).toEqual([
      'speaker: Nurse',
      'text>1 #L: {n=1}a / {i=2}b',
      'text: c|',
      'quote: q',
    ]);
  });

  it('selects the run, and gives it a language', () => {
    const v = at(['text: x', 'quote: Arma virumque', 'quote: cano|']);
    expect(selectRun(3)(v.state, v.dispatch)).toBe(true);
    expect(v.state.doc.textBetween(v.state.selection.from, v.state.selection.to)).toBe(
      'Arma virumquecano',
    );
    languageOverRun(3, 'la')(v.state, v.dispatch);
    expect(runLanguage(v.state, 3)).toBe('la');
    languageOverRun(3, null)(v.state, v.dispatch);
    expect(runLanguage(v.state, 3)).toBeNull();
    // Only where a run begins.
    expect(selectRun(4)(v.state)).toBe(false);
  });

  it('begins a new run at the cursor`s paragraph, not at the first, and joins it with the one before again', () => {
    const v = at(['line: a|', 'line: b', 'line: c']);
    expect(canBeginRun(v.state)).toBe(false);
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 4)));
    expect(canBeginRun(v.state)).toBe(true);
    beginRun()(v.state, v.dispatch);
    expect(shapeOf(v)).toEqual(['line: a', 'line new: |b', 'line: c']);
    expect(brackets(v)).toEqual(['Verse: a', 'Verse: b c']);
    expect(joinRunBefore(3)(v.state, v.dispatch)).toBe(true);
    expect(shapeOf(v)).toEqual(['line: a', 'line: |b', 'line: c']);
    expect(joinRunBefore(0)(v.state)).toBe(false);
  });
});
