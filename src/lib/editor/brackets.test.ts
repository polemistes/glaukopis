import type { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it } from 'vitest';
import { languageOverRun, runFrom, runLanguage, runToText, selectRun } from './brackets';
import { menuState } from '$lib/ui/menu.svelte';
import { isOfSign } from './base/dragged';
import { runsIn } from './base/shape';
import { editorOf, shapeOf, text } from './testing';
import { KINDS } from '$lib/document/typed';

// `styles` has the style sheet read, which vitest leaves empty by itself (vite.config.ts).
const { '/src/app.css': sheet } = import.meta.glob<string>('/src/app.css', {
  query: '?raw&styles',
  import: 'default',
  eager: true,
});

const views: EditorView[] = [];

function at(blocks: string[], own: { id: string; basedOn: string; name?: string }[] = []) {
  const v = editorOf(blocks, { passageKinds: () => [...KINDS, ...own] });
  views.push(v);
  return v;
}

/** The runs of a text: each its kind and the words of its paragraphs. */
function runs(...blocks: string[]): string[] {
  const { doc } = text(...blocks);
  return runsIn(doc, 0).map(
    (r) => `${r.kind}[${r.paragraphs.map((p) => p.node.textContent).join(',')}]`,
  );
}

/** The names in the margin, each with the words of the paragraph that it stands at. */
function names(v: EditorView): string[] {
  return [...v.dom.querySelectorAll<HTMLElement>('.run-label')].map(
    (name) => `${name.dataset.name}: ${name.closest('p')!.textContent}`,
  );
}

afterEach(() => {
  for (const v of views.splice(0)) v.destroy();
  document.body.innerHTML = '';
});

describe('runs', () => {
  it('are the paragraphs of one kind that stand together, and one of any other kind ends them', () => {
    expect(
      runs(
        ...['text: a', 'text: b', 'speaker: Nurse', 'line: c', 'line: d', 'direction: She weeps.'],
        ...['line: e', 'speaker: Chorus', 'speaker: Nurse', 'text: f', 'quote: g', 'quote: h'],
      ),
    ).toEqual([
      ...['text[a,b]', 'speaker[Nurse]', 'line[c,d]', 'direction[She weeps.]', 'line[e]'],
      ...['speaker[Chorus,Nurse]', 'text[f]', 'quote[g,h]'],
    ]);
  });

  it('a paragraph that begins a new run begins one, though the one before is of its kind', () => {
    expect(runs('line: a', 'line: b', 'line new: c', 'line: d')).toEqual([
      'line[a,b]',
      'line[c,d]',
    ]);
    // Anything that is not a paragraph ends a run.
    expect(runs('quote: a', 'pagebreak', 'quote: b')).toEqual(['quote[a]', 'quote[b]']);
  });
});

describe('the name of a run', () => {
  it('stands at the first of the paragraphs of a kind, whichever that is: of text, and of a speaker among verses', () => {
    const v = at(
      [
        ...['text: a', 'text: b', 'speaker: Nurse', 'line: c', 'line: d', 'speaker: Chorus'],
        ...['line: e', 'text: f', 'text #L: g', 'k1: h'],
      ],
      [{ id: 'k1', basedOn: 'text', name: 'Letter' }],
    );
    expect(names(v)).toEqual([
      ...['Text: a', 'Speaker: Nurse', 'Verse: c', 'Speaker: Chorus', 'Verse: e'],
      // A numbering that is started at a paragraph parts nothing.
      ...['Text: f', 'Letter: h'],
    ]);
  });

  it('is seen, and pressed, only while the marks of formatting are shown, and there is no line; it is told to who hears the text all the same', () => {
    const v = at(['quote: b|', 'line: c', 'line: d']);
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
    expect(v.dom.textContent).toBe('bcd');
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
    expect(labels).toEqual(['Language', 'Select these paragraphs', 'Make it text']);
    expect(v.state.selection.from).toBe(from);
    menuState.close();
  });

  it('takes no drop to itself: what is dragged over it is the text’s, and a press on it is its own', () => {
    const v = at(['text: a']);
    const name = v.dom.querySelector('.run-label')!;
    const taken = (type: string) => {
      const event = new Event(type, { bubbles: true, cancelable: true });
      name.dispatchEvent(event);
      return event.defaultPrevented;
    };
    // The editor says so that something can be dropped there.
    expect(taken('dragenter')).toBe(true);
    expect(isOfSign(new Event('drop'))).toBe(false);
    expect(isOfSign(new Event('click'))).toBe(true);
  });

  it('has a menu at text as at the others, in which it cannot be made text', () => {
    const v = at(['quote: a', 'text: b|']);
    const isOff = (nth: number) => {
      v.dom.querySelectorAll<HTMLElement>('.run-label')[nth].click();
      const make = menuState.current!.items.at(-1) as { label: string; disabled?: boolean };
      menuState.close();
      return [make.label, make.disabled];
    };
    expect([0, 1].map(isOff)).toEqual([
      ['Make it text', false],
      ['Make it text', true],
    ]);
  });
});

describe('the menu of a run', () => {
  it('makes it text: the kind and nothing else, its lines and indents as they were', () => {
    const v = at(['line>1 #L: {n=1}a / {i=2}b', 'line: c|', 'speaker: Nurse', 'line: d']);
    expect(runToText(0)(v.state, v.dispatch)).toBe(true);
    expect(shapeOf(v)).toEqual([
      ...['text>1 #L: {n=1}a / {i=2}b', 'text: c|', 'speaker: Nurse', 'line: d'],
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
    expect(runFrom(v.state, 3)?.paragraphs).toHaveLength(2);
  });
});
