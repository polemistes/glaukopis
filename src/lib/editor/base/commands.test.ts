import { EditorState, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it } from 'vitest';
import {
  insertBreak,
  insertFootnote,
  kindMarkOf,
  kindOf,
  kindsIn,
  languageOf,
  setKind,
  setLanguage,
  splitCitation,
  toggleKind,
} from './commands';
import { settings } from '$lib/state/settings.svelte';
import { bodyPlugins } from '../plugins';
import { bodySchema } from '$lib/project/model/schema';
import { editorOf, press, shapeOf, type, whereIs } from '../testing';

let view: EditorView | undefined;
const views: EditorView[] = [];

function editor(text = '', own: { id: string; basedOn: string }[] = []): EditorView {
  const place = document.body.appendChild(document.createElement('div'));
  view = new EditorView(place, {
    state: EditorState.create({
      schema: bodySchema,
      plugins: bodyPlugins(bodySchema, { undo: () => {}, redo: () => {}, passageKinds: () => own }),
    }),
  });
  views.push(view);
  if (text) view.dispatch(view.state.tr.insertText(text));
  return view;
}

/** An editor holding a text written out as `editor/testing.ts` writes it. */
function at(blocks: string[], own: { id: string; basedOn: string }[] = []): EditorView {
  const v = editorOf(blocks, { passageKinds: () => own });
  views.push(v);
  return v;
}

/** The kinds of the paragraphs, in order. */
function kinds(v: EditorView): string {
  const out: string[] = [];
  v.state.doc.forEach((node) =>
    out.push(node.type.name === 'paragraph' ? (node.attrs.kind as string) : node.type.name),
  );
  return out.join(' ');
}

/** Types words, then Enter, so that the text has paragraphs. */
function paragraphs(v: EditorView, ...words: string[]) {
  words.forEach((w, i) => {
    if (i) v.dispatch(v.state.tr.split(v.state.selection.from));
    v.dispatch(v.state.tr.insertText(w));
  });
}

afterEach(() => {
  for (const v of views.splice(0)) v.destroy();
  view = undefined;
  document.body.innerHTML = '';
});

describe('the kind of a paragraph', () => {
  it('is a label: made of every kind from every kind, nothing but the kind changes', () => {
    const v = at(['text: {n=12,m=ia.}Sing, goddess / the wrath', 'text #L: of Achilles']);
    v.dispatch(
      v.state.tr.setSelection(TextSelection.create(v.state.doc, 2, v.state.doc.content.size - 1)),
    );
    const content = () => {
      const out: unknown[] = [];
      v.state.doc.forEach((p) => out.push(p.content.toJSON()));
      return JSON.stringify(out);
    };
    const before = content();
    for (const kind of [
      'epigraph',
      'quote',
      'attribution',
      'item',
      'headword',
      'scene',
      'line',
      'dialogue',
      'speaker',
      'draft',
      'numbered',
      'code',
      'break',
      'k1',
      'text',
    ]) {
      expect(setKind(kind)(v.state, v.dispatch, v), kind).toBe(true);
      expect(kindsIn(v.state), kind).toEqual([kind]);
      expect(content(), kind).toBe(before);
      // What is started at the second stays as it was.
      expect(v.state.doc.child(1).attrs.numberings, kind).toEqual({ L: { from: true } });
    }
    expect(v.state.doc.childCount).toBe(2);
    // The old ids are understood.
    setKind('verse')(v.state, v.dispatch, v);
    expect(kindOf(v.state)).toBe('line');
    setKind('list')(v.state, v.dispatch, v);
    expect(kindOf(v.state)).toBe('item');
  });

  it('is changed for the paragraphs that are selected, and no other', () => {
    const v = editor();
    paragraphs(v, 'One', 'Two', 'Three');
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 1, 7)));
    setKind('headword')(v.state, v.dispatch, v);
    expect(kinds(v)).toBe('headword headword text');
    expect(kindsIn(v.state)).toEqual(['headword']);
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 8, 15)));
    expect(kindsIn(v.state)).toEqual(['headword', 'text']);
    setKind('line')(v.state, v.dispatch, v);
    expect(kinds(v)).toBe('headword line line');
    expect(v.state.doc.textContent).toBe('OneTwoThree');
  });

  it('keeps the indent of an item and a line, and of a kind based on one, and takes it away otherwise', () => {
    const own = [
      { id: 'k1', basedOn: 'line' },
      { id: 'k2', basedOn: 'k1' },
    ];
    const v = at(['item>2: Point|'], own);
    const indent = () => v.state.doc.firstChild!.attrs.indent;
    setKind('numbered', own)(v.state, v.dispatch, v);
    expect(indent()).toBe(2);
    setKind('line', own)(v.state, v.dispatch, v);
    expect(indent()).toBe(2);
    setKind('k2', own)(v.state, v.dispatch, v);
    expect(indent()).toBe(2);
    setKind('quote', own)(v.state, v.dispatch, v);
    expect(indent()).toBe(0);
  });

  it('is drawn as a paragraph with its kind and its settings, and read back', () => {
    const v = at(['speaker>1 #L,-S new: {n=5,m=ia.,i=2,L=7}Nurse']);
    const p = v.dom.querySelector('p')!;
    expect(p.getAttribute('data-kind')).toBe('speaker');
    expect(p.getAttribute('data-indent')).toBe('1');
    expect(p.getAttribute('style')).toContain('--indent: 1');
    expect(p.getAttribute('data-numberings')).toBe('{"L":{"from":true},"S":{"from":false}}');
    expect(p.hasAttribute('data-new')).toBe(true);
    const mark = p.querySelector<HTMLElement>('span.linemark')!;
    expect(mark.getAttribute('data-number')).toBe('5');
    expect(mark.getAttribute('data-numbers')).toBe('{"L":{"number":"7"}}');
    expect(mark.getAttribute('data-margin')).toBe('ia.');
    expect(mark.getAttribute('data-indent')).toBe('2');
    expect(mark.textContent).toBe('');
    // Read back from what is drawn, as when it is pasted.
    const parsed = bodySchema.nodes.paragraph.spec.parseDOM![0].getAttrs!(p) as Record<
      string,
      unknown
    >;
    expect(parsed).toEqual({
      kind: 'speaker',
      indent: 1,
      numberings: { L: { from: true }, S: { from: false } },
      new: true,
      done: null,
      short: null,
    });
    // A point to tick that is ticked says so, and is read back so; one that is not says nothing.
    const ticked = at(['todo>1 done: Buy bread']).dom.querySelector('p')!;
    expect(ticked.getAttribute('data-kind')).toBe('todo');
    expect(ticked.hasAttribute('data-done')).toBe(true);
    const back = bodySchema.nodes.paragraph.spec.parseDOM![0].getAttrs!(ticked) as Record<
      string,
      unknown
    >;
    expect(back.kind).toBe('todo');
    expect(back.done).toBe(true);
    expect(at(['todo: Open']).dom.querySelector('p')!.hasAttribute('data-done')).toBe(false);
    const markAttrs = bodySchema.nodes.linemark.spec.parseDOM![0].getAttrs!(mark);
    expect(markAttrs).toEqual({
      number: '5',
      margin: 'ia.',
      indent: 2,
      continues: null,
      numbers: { L: { number: '7' } },
    });
    // Text says nothing of what it does not have.
    const w = at(['text: Plain']);
    const plain = w.dom.querySelector('p')!;
    expect([...plain.attributes].map((a) => a.name)).toEqual([]);
  });
});

describe('the keys, the same in every kind', () => {
  it('Enter parts a paragraph of prose; Shift+Enter breaks the line; Backspace joins them again', () => {
    const v = at(['text: Sing, |goddess']);
    expect(press(v, 'Enter')).toBe(true);
    expect(shapeOf(v)).toEqual(['text: Sing, ', 'text: |goddess']);
    press(v, 'Backspace');
    expect(shapeOf(v)).toEqual(['text: Sing, |goddess']);
    press(v, 'Enter', { shiftKey: true });
    expect(shapeOf(v)).toEqual(['text: Sing,  / |goddess']);
    press(v, 'Backspace');
    expect(shapeOf(v)).toEqual(['text: Sing, |goddess']);
  });

  it('where Enter makes the line break, a second Enter makes the paragraph break of the two, and Shift+Enter makes the other', () => {
    settings.value.enterBreaks = 'line';
    try {
      const v = at(['text: Sing, |goddess']);
      expect(press(v, 'Enter')).toBe(true);
      expect(shapeOf(v)).toEqual(['text: Sing,  / |goddess']);
      // Again, where the line break stands: the paragraph is parted there, and no empty line is left.
      press(v, 'Enter');
      expect(shapeOf(v)).toEqual(['text: Sing, ', 'text: |goddess']);
      // At the end of a paragraph: a new line, and then a new paragraph.
      v.dispatch(v.state.tr.setSelection(TextSelection.atEnd(v.state.doc)));
      press(v, 'Enter');
      expect(shapeOf(v)).toEqual(['text: Sing, ', 'text: goddess / |']);
      press(v, 'Enter');
      expect(shapeOf(v)).toEqual(['text: Sing, ', 'text: goddess', 'text: |']);
      // In an empty paragraph Enter is what it always is: a paragraph after it.
      press(v, 'Enter');
      expect(shapeOf(v)).toEqual(['text: Sing, ', 'text: goddess', 'text: ', 'text: |']);
      // Shift+Enter is the paragraph break at once.
      const w = at(['text: Sing, |goddess']);
      press(w, 'Enter', { shiftKey: true });
      expect(shapeOf(w)).toEqual(['text: Sing, ', 'text: |goddess']);
      // Before a line break that is there, Enter makes it the paragraph break too.
      const x = at(['text: Sing,| / goddess']);
      press(x, 'Enter');
      expect(shapeOf(x)).toEqual(['text: Sing,', 'text: |goddess']);
    } finally {
      settings.value.enterBreaks = 'paragraph';
    }
  });

  it('where Enter makes the line break, verse is written with it, and an empty line of a kind is still left by it', () => {
    settings.value.enterBreaks = 'line';
    try {
      const v = at(['line: Sing, goddess|']);
      press(v, 'Enter');
      type(v, 'the wrath');
      expect(shapeOf(v)).toEqual(['line: Sing, goddess / the wrath|']);
      // Twice: a new stanza, of the same kind.
      press(v, 'Enter');
      press(v, 'Enter');
      expect(shapeOf(v)).toEqual(['line: Sing, goddess / the wrath', 'line: |']);
      // On the empty stanza, the verse is left, as ever.
      press(v, 'Enter');
      expect(shapeOf(v)).toEqual(['line: Sing, goddess / the wrath', 'text: |']);
    } finally {
      settings.value.enterBreaks = 'paragraph';
    }
  });

  it('Enter in verse makes a new stanza of the same kind and indent, the mark staying with its line', () => {
    const v = at(['line>1 #L new: {n=1}Sing, goddess / |{n=2,i=1}the wrath']);
    // The cursor is put after the mark of its line.
    expect(shapeOf(v)).toEqual(['line>1 #L new: {n=1}Sing, goddess / {n=2,i=1}|the wrath']);
    press(v, 'Enter');
    // The line break became the break between the stanzas; the second is no new run, and the numbering is on in it from the first.
    expect(shapeOf(v)).toEqual([
      'line>1 #L new: {n=1}Sing, goddess',
      'line>1: {n=2,i=1}|the wrath',
    ]);
    // At the end of the last line, a new stanza, empty.
    v.dispatch(v.state.tr.setSelection(TextSelection.atEnd(v.state.doc)));
    press(v, 'Enter');
    expect(shapeOf(v)[2]).toBe('line>1: |');
    // Enter on it again: the paragraph is text, which is how one leaves the verse.
    press(v, 'Enter');
    expect(shapeOf(v)[2]).toBe('text: |');
    // And on an empty paragraph of text, Enter parts it as ever.
    press(v, 'Enter');
    expect(shapeOf(v)).toHaveLength(4);
  });

  it('Enter leaves where a numbering is started with the first letter of the paragraph, and where it is stopped after it with the last', () => {
    /** The text after Enter at the cursor. */
    const entered = (block: string) => {
      const v = at([block]);
      press(v, 'Enter');
      return shapeOf(v);
    };
    expect(entered('text #L,-L>: on|e')).toEqual(['text #L: on', 'text #-L>: |e']);
    expect(entered('text #L,-L>: |one')).toEqual(['text: ', 'text #L,-L>: |one']);
    expect(entered('text #L,-L>: one|')).toEqual(['text #L,-L>: one', 'text: |']);
    // What is left of a line break at the cursor is an empty paragraph too.
    expect(entered('line #L,-L>:  / |one')).toEqual(['line: ', 'line #L,-L>: |one']);
    expect(entered('line #L,-L>: one / |')).toEqual(['line #L,-L>: one', 'line: |']);
    expect(entered('todo #-L done: |one')).toEqual(['todo: ', 'todo #-L done: |one']);
    // One of a kind that is made text ends nothing.
    expect(entered('line #L,-L>: |')).toEqual(['text #L,-L>: |']);
  });

  it('Shift+Enter at the start of a line leaves its mark with it', () => {
    const v = at(['line: Sing / {n=5}|goddess']);
    press(v, 'Enter', { shiftKey: true });
    expect(shapeOf(v)).toEqual(['line: Sing /  / {n=5}|goddess']);
  });

  it('Backspace at the start of a line takes the break and the line`s mark; at the start of a paragraph joins it, the first`s kind holding', () => {
    const v = at(['line: Sing / {n=5}|goddess', 'quote: the wrath']);
    press(v, 'Backspace');
    expect(shapeOf(v)).toEqual(['line: Sing|goddess', 'quote: the wrath']);
    const w = at(['quote: Sing', 'line #L: {n=5}|goddess']);
    press(w, 'Backspace');
    expect(shapeOf(w)).toEqual(['quote: Sing|goddess']);
    const x = at(['item>1: One', 'text: |Two']);
    press(x, 'Backspace');
    expect(shapeOf(x)).toEqual(['item>1: One|Two']);
  });

  it('Enter in a list makes an item with its indent, and on an empty item leaves the list', () => {
    const v = at(['item>2: Point|']);
    press(v, 'Enter');
    expect(shapeOf(v)).toEqual(['item>2: Point', 'item>2: |']);
    press(v, 'Enter');
    expect(shapeOf(v)).toEqual(['item>2: Point', 'text: |']);
  });

  it('Enter on an empty paragraph of any kind makes it text, keeping its line marks', () => {
    for (const kind of ['quote', 'speaker', 'scene', 'code', 'k1']) {
      const v = at([`${kind}: {n=4}|`], [{ id: 'k1', basedOn: 'dialogue' }]);
      press(v, 'Enter');
      expect(shapeOf(v), kind).toEqual(['text: {n=4}|']);
    }
  });

  it('Tab indents a line of verse by its mark, and any other paragraph as a whole', () => {
    const v = at(['line: Sing / |goddess / the wrath']);
    press(v, 'Tab');
    expect(shapeOf(v)).toEqual(['line: Sing / {i=1}|goddess / the wrath']);
    press(v, 'Tab');
    expect(shapeOf(v)).toEqual(['line: Sing / {i=2}|goddess / the wrath']);
    press(v, 'Tab', { shiftKey: true });
    press(v, 'Tab', { shiftKey: true });
    // The mark goes when it says nothing more.
    expect(shapeOf(v)).toEqual(['line: Sing / |goddess / the wrath']);
    // A mark that says more stays.
    const w = at(['line: {n=7}|Sing']);
    press(w, 'Tab');
    press(w, 'Tab', { shiftKey: true });
    expect(shapeOf(w)).toEqual(['line: {n=7}|Sing']);
    // A kind based on a line does the same.
    const k = at(['k1: |Sing'], [{ id: 'k1', basedOn: 'line' }]);
    press(k, 'Tab');
    expect(shapeOf(k)).toEqual(['k1: {i=1}|Sing']);
    // Prose and a list: the paragraph.
    const x = at(['text: |Sing', 'item: Point']);
    press(x, 'Tab');
    expect(shapeOf(x)).toEqual(['text>1: |Sing', 'item: Point']);
    x.dispatch(x.state.tr.setSelection(TextSelection.atEnd(x.state.doc)));
    for (let i = 0; i < 10; i++) press(x, 'Tab');
    expect(shapeOf(x)[1]).toBe('item>8: Point|');
    // Shift+Tab with no indent to take away does nothing.
    const y = at(['text: |Sing']);
    press(y, 'Tab', { shiftKey: true });
    expect(shapeOf(y)).toEqual(['text: |Sing']);
  });

  it('Tab over lines of verse selected indents each of them', () => {
    const v = at(['line: Sing / goddess / the wrath']);
    const start = 1;
    const end = v.state.doc.content.size - 1;
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, start, end)));
    press(v, 'Tab');
    expect(shapeOf(v)).toEqual(['line: {i=1}Sing / {i=1}goddess / {i=1}the wrath']);
  });

  it('keeps line marks at the start of their lines: what is typed goes after, and a mark that is joined into a line goes', () => {
    const v = at(['line: {n=5}|']);
    type(v, 'Sing');
    expect(shapeOf(v)).toEqual(['line: {n=5}Sing|']);
    // Delete at the end of a paragraph joins the next to it: the mark of its first line no longer begins one.
    const w = at(['line: Sing|', 'line: {n=5}goddess']);
    press(w, 'Delete');
    expect(shapeOf(w)).toEqual(['line: Sing|goddess']);
  });

  /** What a text is after what stands from one place in it to another is deleted, and after it is written over: selected from either end. */
  function without(blocks: string[], from: string, to: string | null): string[][] {
    const done = (change: (v: EditorView) => void) => {
      const [on, back] = [false, true].map((isBack) => {
        const v = at(blocks);
        const start = whereIs(v, from);
        const ends = to ? whereIs(v, to) : v.state.doc.resolve(start).end();
        const [anchor, head] = isBack ? [ends, start] : [start, ends];
        v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, anchor, head)));
        change(v);
        return shapeOf(v);
      });
      expect(back).toEqual(on);
      return on;
    };
    return [done((v) => press(v, 'Delete')), done((v) => type(v, 'x'))];
  }

  it('takes lines away with their marks, and leaves the line after them its own, whether they are deleted or written over', () => {
    const three = ['line: {L=7}one / {L=9,i=2}two / three'];
    expect(without(three, 'one', 'two')).toEqual([
      ['line: {i=2,L=9}|two / three'],
      ['line: {i=2,L=9}x|two / three'],
    ]);
    expect(without(three, 'one', 'three')).toEqual([['line: |three'], ['line: x|three']]);
    expect(without(three, 'two', 'three')[0]).toEqual(['line: {L=7}one / |three']);
    // Of the last some words are taken too, and what is left of it is the same line still.
    expect(without(three, 'one', 'wo')[0]).toEqual(['line: {i=2,L=9}|wo / three']);
    // The first has no mark.
    expect(without(['line: one / {L=9}two'], 'one', 'two')[0]).toEqual(['line: {L=9}|two']);
    // From within a line: the two are one line, which begins as the first did.
    expect(without(three, 'ne', 'two')[0]).toEqual(['line: {L=7}o|two / three']);
  });

  it('takes lines away with their marks over several paragraphs, and leaves the paragraph after them what it was', () => {
    const blocks = ['line>1 #L: {L=7}one', 'line: two', 'quote: {L=9}three'];
    expect(without(blocks, 'one', 'three')[0]).toEqual(['quote: {L=9}|three']);
    expect(without(blocks, 'one', 'hree')[0]).toEqual(['quote: {L=9}|hree']);
    // From a line within the first, which the last is then joined to.
    const joined = ['line: {L=6}one / {L=7}two', 'line: {L=8}three / {L=9}four'];
    expect(without(joined, 'two', 'four')).toEqual([
      ['line: {L=6}one / {L=9}|four'],
      ['line: {L=6}one / {L=9}x|four'],
    ]);
  });

  it('leaves the mark of a line where only what stands in the line is deleted or written over, also all of it', () => {
    expect(without(['line: {L=7}one'], 'one', null)).toEqual([['line: {L=7}|'], ['line: {L=7}x|']]);
    expect(without(['line: {L=7}one'], 'one', 'e')).toEqual([
      ['line: {L=7}|e'],
      ['line: {L=7}x|e'],
    ]);
    // Three presses select the paragraph with the mark.
    const v = at(['line: {L=7}one', 'line: two']);
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 1, 5)));
    type(v, 'x');
    expect(shapeOf(v)).toEqual(['line: {L=7}x|', 'line: two']);
  });

  it('turns "> ", "- " and "1. " at the start of a paragraph of text into its kind, and "7. " gives the number', () => {
    const v = at(['text: |']);
    type(v, '7. Seventh');
    expect(shapeOf(v)).toEqual(['numbered: {n=7}Seventh|']);
    const w = at(['text: |']);
    type(w, '> Sing');
    expect(shapeOf(w)).toEqual(['quote: Sing|']);
  });
});

describe('a break of the page or of the column', () => {
  it('stands after the paragraph, or in place of an empty one, and the writing goes on after it', () => {
    const v = at(['text: Sing|']);
    expect(insertBreak('page')(v.state, v.dispatch)).toBe(true);
    expect(shapeOf(v)).toEqual(['text: Sing', 'pagebreak', 'text: |']);
    insertBreak('column')(v.state, v.dispatch);
    expect(shapeOf(v)).toEqual(['text: Sing', 'pagebreak', 'pagebreak column', 'text: |']);
    const div = v.dom.querySelectorAll('div.pagebreak')[1];
    expect(div.getAttribute('data-what')).toBe('column');
  });
});

describe('the kind of words', () => {
  it('is set on the words, replaced by another, and taken off by the same', () => {
    const v = editor('mênis of Achilles');
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 1, 6)));
    expect(kindMarkOf(v.state)).toBeNull();
    expect(toggleKind('foreign', 'el')(v.state, v.dispatch, v)).toBe(true);
    expect(kindMarkOf(v.state)).toEqual({ name: 'foreign', lang: 'el' });
    // Another kind takes its place: a run of words has one kind.
    toggleKind('term')(v.state, v.dispatch, v);
    expect(kindMarkOf(v.state)).toEqual({ name: 'term', lang: '' });
    expect(v.state.doc.firstChild!.firstChild!.marks).toHaveLength(1);
    // The same language is the same kind; another language is not.
    toggleKind('foreign', 'el')(v.state, v.dispatch, v);
    toggleKind('foreign', 'grc')(v.state, v.dispatch, v);
    expect(kindMarkOf(v.state)).toEqual({ name: 'foreign', lang: 'grc' });
    toggleKind('foreign', 'grc')(v.state, v.dispatch, v);
    expect(kindMarkOf(v.state)).toBeNull();
    expect(v.state.doc.firstChild!.firstChild!.marks).toHaveLength(0);
  });

  it('with nothing selected is what is typed next, and is told by setKind as well', () => {
    const v = editor();
    setKind('highlight')(v.state, v.dispatch, v);
    expect(kindMarkOf(v.state)).toEqual({ name: 'highlight', lang: '' });
    v.dispatch(v.state.tr.insertText('bright'));
    expect(v.state.doc.firstChild!.firstChild!.marks[0].attrs).toEqual({
      name: 'highlight',
      lang: '',
    });
    expect(kinds(v)).toBe('text');
  });

  it('is drawn as a span with the kind, and the language of foreign words', () => {
    const v = editor('ἄνδρα');
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 1, 6)));
    toggleKind('foreign', 'grc')(v.state, v.dispatch, v);
    const span = v.dom.querySelector('span.kind')!;
    expect(span.getAttribute('data-kind')).toBe('foreign');
    expect(span.getAttribute('lang')).toBe('grc');
    toggleKind('term')(v.state, v.dispatch, v);
    expect(v.dom.querySelector('span.kind')!.hasAttribute('lang')).toBe(false);
  });
});

describe('the language of a passage', () => {
  it('runs over paragraphs, goes with a kind of words, and is taken off', () => {
    const v = editor('Er sagte');
    v.dispatch(v.state.tr.split(v.state.selection.to).insertText('Weltschmerz'));
    const end = v.state.doc.content.size - 1;
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 4, end)));
    expect(languageOf(v.state)).toBeNull();
    expect(setLanguage('de')(v.state, v.dispatch, v)).toBe(true);
    expect(languageOf(v.state)).toBe('de');
    // In each paragraph, as far as the selection runs.
    const second = v.state.doc.child(1).firstChild!;
    expect(second.marks.map((m) => [m.type.name, m.attrs.tag])).toEqual([['lang', 'de']]);
    expect(v.state.doc.child(0).child(1).text).toBe('sagte');
    // A kind of words does not take its place, nor it a kind.
    toggleKind('term')(v.state, v.dispatch, v);
    expect(languageOf(v.state)).toBe('de');
    expect(kindMarkOf(v.state)).toEqual({ name: 'term', lang: '' });
    setLanguage('grc')(v.state, v.dispatch, v);
    expect(languageOf(v.state)).toBe('grc');
    expect(kindMarkOf(v.state)).toEqual({ name: 'term', lang: '' });
    setLanguage(null)(v.state, v.dispatch, v);
    expect(languageOf(v.state)).toBeNull();
    expect(kindMarkOf(v.state)).toEqual({ name: 'term', lang: '' });
  });

  it('is drawn as a span with the language, inside the kind of words, named on hover', () => {
    const v = editor('ἄνδρα');
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 1, 6)));
    toggleKind('foreign', 'el')(v.state, v.dispatch, v);
    setLanguage('grc')(v.state, v.dispatch, v);
    const span = v.dom.querySelector('span.lang')!;
    expect(span.getAttribute('lang')).toBe('grc');
    expect(span.getAttribute('title')).toBeTruthy();
    // The nearest language is that of the passage.
    expect(span.closest('[lang]')).toBe(span);
    expect(span.parentElement!.closest('.kind')).not.toBeNull();
  });

  it('with nothing selected is what is typed next', () => {
    const v = editor();
    setLanguage('la')(v.state, v.dispatch, v);
    v.dispatch(v.state.tr.insertText('arma'));
    expect(v.state.doc.firstChild!.firstChild!.marks[0].attrs).toEqual({ tag: 'la' });
  });
});

describe('a note', () => {
  it('has words of a kind and in a language where it is written, though it is in no paragraph there', () => {
    const doc = bodySchema.nodes.footnote.create(null, bodySchema.text('See Od. 1.1'));
    let state = EditorState.create({ doc, selection: TextSelection.create(doc, 4, 6) });
    const marks = () => state.doc.child(1).marks.map((mark) => mark.attrs);
    for (const command of [toggleKind('foreign', 'la'), setLanguage('grc')])
      expect(command(state, (tr) => (state = state.apply(tr)))).toBe(true);
    expect(marks()).toEqual([{ name: 'foreign', lang: 'la' }, { tag: 'grc' }]);
  });

  it('that is made of selected text keeps the words of a note in that text, in brackets', () => {
    const v = editor();
    const { nodes } = bodySchema;
    const text = (words: string) => bodySchema.text(words);
    const cited = nodes.citation.create({ items: [{ id: 'nagy1979' }] });
    const said = nodes.footnote.create(null, [text('Nagy says otherwise '), cited]);
    v.dispatch(v.state.tr.replaceWith(1, 1, [text('So the'), said, text(' scholia')]));
    const end = v.state.doc.content.size - 1;
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 1, end)));
    expect(insertFootnote(v.state, v.dispatch)).toBe(true);
    const paragraph = v.state.doc.firstChild!;
    expect(paragraph.childCount).toBe(1);
    const note = paragraph.firstChild!;
    expect(note.type.name).toBe('footnote');
    expect(note.textBetween(0, note.content.size, '', '#')).toBe(
      'So the [Nagy says otherwise #] scholia',
    );
  });
});

describe('the words of a citation parted from it', () => {
  it('makes the words text of the line and each work a citation of its own, parted by semicolons where no words stand between', () => {
    const v = editor('Not all agree. ');
    const items = [
      { id: 'ussher', locator: 'xxxv', prefix: "For those who accept Lowe's conclusions see" },
      { id: 'west', locator: '55' },
      { id: 'olson', suffix: 'attributes the view to Lowe', suppressAuthor: true },
    ];
    v.dispatch(
      v.state.tr.replaceSelectionWith(bodySchema.nodes.citation.create({ items, mode: 'normal' })),
    );
    const pos = v.state.selection.from - 1;
    expect(splitCitation(pos)(v.state, v.dispatch)).toBe(true);
    const pieces: string[] = [];
    v.state.doc.firstChild!.forEach((n) =>
      pieces.push(
        n.type.name === 'citation'
          ? `[${(n.attrs.items as { id: string; locator?: string }[]).map((i) => i.id + (i.locator ? ' ' + i.locator : '')).join(';')}]`
          : n.text!,
      ),
    );
    expect(pieces).toEqual([
      "Not all agree. For those who accept Lowe's conclusions see ",
      '[ussher xxxv]',
      '; ',
      '[west 55]',
      '; ',
      '[olson]',
      ' attributes the view to Lowe',
    ]);
    const olson = v.state.doc.firstChild!.child(5);
    expect(olson.attrs.items[0]).toEqual({ id: 'olson', suppressAuthor: true });
    // What stands after the words of a work is set apart from them, by what they end with or by a semicolon.
    const three = editor('');
    three.dispatch(
      three.state.tr.replaceSelectionWith(
        bodySchema.nodes.citation.create({
          items: [
            { id: 'janko', suffix: 'on this' },
            { id: 'kirk', suffix: ', who disagrees;' },
            { id: 'west', prefix: 'but cf.' },
          ],
          mode: 'normal',
        }),
      ),
    );
    splitCitation(three.state.selection.from - 1)(three.state, three.dispatch);
    const said = three.state.doc.firstChild!;
    expect(said.textBetween(0, said.content.size, '', '#')).toBe(
      '# on this; #, who disagrees; but cf. #',
    );
    // A citation of one work with no words about it has nothing to part.
    const one = editor('');
    one.dispatch(
      one.state.tr.replaceSelectionWith(
        bodySchema.nodes.citation.create({ items: [{ id: 'west' }], mode: 'normal' }),
      ),
    );
    expect(splitCitation(one.state.selection.from - 1)(one.state)).toBe(false);
  });
});
