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
import { menuState } from '$lib/ui/menu.svelte';
import { runsIn } from './base/shape';
import { editorOf, shapeOf, text } from './testing';

// `styles` has the style sheet read, which vitest leaves empty by itself (vite.config.ts).
const { '/src/app.css': sheet } = import.meta.glob<string>('/src/app.css', {
  query: '?raw&styles',
  import: 'default',
  eager: true,
});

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

/** The names in the margin, each with the words of the paragraphs that it is of: it stands at the first of them. */
function names(v: EditorView): string[] {
  const out: string[] = [];
  for (const p of v.dom.querySelectorAll(':scope > p')) {
    const name = p.querySelector<HTMLElement>('.run-label');
    if (name) out.push(`${name.dataset.name}:`);
    if (p.hasAttribute('data-run')) out[out.length - 1] += ` ${p.textContent}`;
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

describe('the name of a run', () => {
  it('stands at the first of the paragraphs of a kind, and at none of text, unless it is numbered', () => {
    const v = at(
      ['text: a', 'speaker: Nurse', 'line: b', 'line: c', 'text #L: d', 'text #L: e', 'k1: f'],
      [{ id: 'k1', basedOn: 'text', name: 'Letter' }],
      [{ id: 'L', numbers: 'lines', chosen: true }],
    );
    expect(names(v)).toEqual(['Verse: Nurse b c', 'Text · numbered: d e', 'Letter: f']);
    const first = v.dom.querySelectorAll(':scope > p')[1];
    expect(first.getAttribute('data-run')).toBe('line');
    expect(first.hasAttribute('data-run-first')).toBe(true);
  });

  it('is seen, and pressed, only while the marks of formatting are shown, and there is no line; it is told to who hears the text all the same', () => {
    const v = at(['text: a', 'quote: b|', 'line: c', 'line: d']);
    v.dom.classList.add('prose');
    const style = document.head.appendChild(document.createElement('style'));
    style.textContent = [...sheet.matchAll(/^[^{}]*\.run-l[^{}]*\{[^{}]*\}/gm)].join('\n');
    const all = [...v.dom.querySelectorAll<HTMLElement>('.run-label')];
    const seen = () =>
      all.map((el) => {
        const { opacity, pointerEvents } = getComputedStyle(el);
        return `${opacity} ${pointerEvents}`;
      });
    const { marks } = document.documentElement.dataset;
    document.documentElement.dataset.marks = 'off';
    expect(seen()).toEqual(['0 none', '0 none']);
    // All of them at once, wherever the cursor is.
    document.documentElement.dataset.marks = 'on';
    expect(seen()).toEqual(['1 auto', '1 auto']);
    if (marks === undefined) delete document.documentElement.dataset.marks;
    else document.documentElement.dataset.marks = marks;
    style.remove();
    // One element for each, with no words in it that would be of the text.
    expect(v.dom.querySelectorAll('[class*="run-l"]')).toHaveLength(2);
    expect(v.dom.textContent).toBe('abcd');
    expect(all.map((el) => [el.getAttribute('role'), el.getAttribute('aria-label')])).toEqual([
      ['button', 'Quotation'],
      ['button', 'Verse'],
    ]);
  });

  it('is said whole where one points at it only if it is cut', () => {
    const v = at(['quote: a']);
    const name = v.dom.querySelector<HTMLElement>('.run-label')!;
    const point = (wide: number) => {
      Object.defineProperty(name, 'scrollWidth', { configurable: true, value: wide });
      Object.defineProperty(name, 'clientWidth', { configurable: true, value: 40 });
      name.dispatchEvent(new Event('pointerenter'));
      return name.title;
    };
    expect([point(60), point(40)]).toEqual(['Quotation', '']);
  });

  it('opens the menu of the run where it is pressed, the cursor staying where it is', () => {
    const v = at(['quote: a', 'text: b|']);
    const { from } = v.state.selection;
    const name = v.dom.querySelector<HTMLElement>('.run-label')!;
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
    name.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);
    name.click();
    const labels = menuState.current!.items.flatMap((one) => ('label' in one ? [one.label] : []));
    expect(labels).toEqual([
      'Language',
      'Select these paragraphs',
      'Make it text',
      'Begin a new passage here',
      'Join with the passage before',
    ]);
    expect(v.state.selection.from).toBe(from);
    menuState.close();
  });
});

describe('the name of numbered paragraphs', () => {
  const L: Numbering = { id: 'L', numbers: 'lines', chosen: true };
  const S: Numbering = { id: 'S', numbers: 'paragraphs', chosen: true };

  it('that are text stands at what a numbering is turned on for alone, and not at all the text standing together', () => {
    const v = at(['text: a', 'text: b', 'text #L: c', 'text #L: d', 'text #-L: e'], [], [L]);
    expect(names(v)).toEqual(['Text · numbered: c d']);
    expect(v.dom.querySelectorAll(':scope > p')[2].hasAttribute('data-run-first')).toBe(true);
    // One that holds for all text gives it none, and neither does one that reaches it no more.
    expect(names(at(['text: a', 'text #S: b'], [], [{ ...L, chosen: undefined }]))).toEqual([]);
  });

  it('that are text is one for each that has the same turned on', () => {
    const v = at(['text #L: a', 'text #L: b', 'text #L,S: c', 'text: d', 'text #S: e'], [], [L, S]);
    expect(names(v)).toEqual(['Text · numbered: a b', 'Text · numbered: c', 'Text · numbered: e']);
  });

  it('says so where any of them is, also where that is known on the pages alone', () => {
    const v = at(['line: a', 'speaker: Chorus', 'line #L: b', 'text: d'], [], [L]);
    expect(names(v)).toEqual(['Verse · numbered: a Chorus b']);
    const ofPages = at(['line #L: a'], [], [{ ...L, numbers: 'page-lines' }]);
    expect(names(ofPages)).toEqual(['Verse · numbered: a']);
    // A numbering of places is no numbering of the lines.
    expect(names(at(['line: a'], [], [{ id: 'P', numbers: 'places' }]))).toEqual(['Verse: a']);
  });

  it('has the menu of what it stands at: selecting it selects those paragraphs alone', () => {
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
    expect(names(v)).toEqual(['Verse: a', 'Verse: b c']);
    expect(joinRunBefore(3)(v.state, v.dispatch)).toBe(true);
    expect(shapeOf(v)).toEqual(['line: a', 'line: |b', 'line: c']);
    expect(joinRunBefore(0)(v.state)).toBe(false);
  });
});
