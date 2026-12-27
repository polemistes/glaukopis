import { AllSelection, EditorState, TextSelection } from 'prosemirror-state';
import { describe, expect, it } from 'vitest';
import { DOMParser as PMParser, Fragment, Slice, type Node as PMNode } from 'prosemirror-model';
import { EditorView } from 'prosemirror-view';
import {
  copiedHtml,
  copiedOf,
  loneCitation,
  looksLikeOrg,
  pastedTextSlice,
  seenText,
} from './clipboard';
import { citationLabel } from './base/references.svelte';
import { citationWritten } from '$lib/references/written';
import { bodySchema, titleSchema } from '$lib/project/model/schema';
import { titlePlugins } from './plugins';

/** What is pasted into an empty paragraph of a text, as the editor then holds it. */
function pasted(text: string): string[] {
  const state = EditorState.create({ schema: bodySchema });
  const $at = state.doc.resolve(1);
  const tr = state.tr.replaceSelection(pastedTextSlice(text, $at, bodySchema));
  const out: string[] = [];
  tr.doc.forEach((block) => {
    let line = '';
    block.forEach((n) => (line += n.type.name === 'hard_break' ? '⏎' : n.text));
    out.push(line);
  });
  return out;
}

describe('text pasted as text', () => {
  it('keeps every line break: breaks within a paragraph, blank lines between, empty paragraphs for more', () => {
    expect(pasted('One\ntwo\n\nThree\n\n\n\nFour\n')).toEqual(['One⏎two', 'Three', '', '', 'Four']);
  });
  it('is one paragraph where there is no blank line, and what Windows wrote is read as well', () => {
    expect(pasted('One\r\ntwo')).toEqual(['One⏎two']);
    expect(pasted('Alone')).toEqual(['Alone']);
  });
  it('is breaks and nothing else in a note, which holds no paragraphs', () => {
    const note = bodySchema.nodes.footnote.create();
    const state = EditorState.create({ schema: bodySchema, doc: note });
    const slice = pastedTextSlice('One\n\nTwo\nthree', state.doc.resolve(0), bodySchema);
    const content: string[] = [];
    slice.content.forEach((n) => content.push(n.type.name === 'hard_break' ? '⏎' : (n.text ?? '')));
    expect(content).toEqual(['One', '⏎', '⏎', 'Two', '⏎', 'three']);
  });
});

describe('what is pasted into a name', () => {
  /** The name *Old*, with all of it selected or the cursor after so many letters, once this is pasted into it. */
  function named(at: 'all' | number, how: (view: EditorView, paste: ClipboardEvent) => void) {
    const old = titleSchema.node('doc', null, [
      titleSchema.node('title', null, [titleSchema.text('Old')]),
    ]);
    const plugins = titlePlugins({ undo: () => {}, redo: () => {} });
    const state = EditorState.create({ doc: old, plugins });
    const selection =
      at === 'all' ? new AllSelection(old) : TextSelection.create(old, 1 + at, 1 + at);
    const view = new EditorView(document.createElement('div'), {
      state: state.apply(state.tr.setSelection(selection)),
    });
    how(view, new Event('paste') as ClipboardEvent);
    const { doc } = view.state;
    view.destroy();
    return doc;
  }
  const text = (at: 'all' | number, words: string) =>
    named(at, (view, paste) => view.pasteText(words, paste)).textContent;
  const html = (at: 'all' | number, words: string) =>
    named(at, (view, paste) => view.pasteHTML(words, paste)).textContent;

  it('is on its one line, with a space where a line ended', () => {
    expect(text('all', 'A study of\nmonks')).toBe('A study of monks');
    expect(text('all', 'A study of \r\n\r\nmonks\n')).toBe('A study of monks');
    expect(text(1, 'x\n')).toBe('Oxld');
    expect(text(1, 'x\ny')).toBe('Ox yld');
    expect(html('all', '<p>A study of</p><p>monks</p>')).toBe('A study of monks');
    expect(html(1, '<p>x</p><ul><li>y</li><li>z</li></ul>')).toBe('Ox y zld');
    expect(html('all', '<h1>A study of<br>monks</h1>')).toBe('A study of monks');
    expect(html('all', 'A study of<br>monks')).toBe('A study of monks');
  });

  it('keeps the looks that a name can have', () => {
    const doc = named('all', (view, paste) =>
      view.pasteHTML('<p>On the <em>Iliad</em></p><p><em>and</em> after</p>', paste),
    );
    const said = doc.firstChild!.children.map((n) => [n.text, n.marks.map((m) => m.type.name)]);
    expect(said).toEqual([
      ['On the ', []],
      ['Iliad', ['em']],
      [' ', []],
      ['and', ['em']],
      [' after', []],
    ]);
  });
});

describe('what is copied', () => {
  const { nodes } = bodySchema;
  const cited = [{ id: 'R1', locator: '73' }];
  const shown = citationLabel(cited, 'normal', 'en');
  const p = (attrs: Record<string, unknown> | null, ...content: (string | PMNode)[]) =>
    nodes.paragraph.create(
      attrs,
      content.map((c) => (typeof c === 'string' ? bodySchema.text(c) : c)),
    );
  const cell = (words: string) => nodes.table_cell.create(null, p(null, words));
  const doc = () =>
    bodySchema.node('doc', null, [
      p(
        null,
        'As was said ',
        nodes.citation.create({ items: cited, mode: 'normal' }),
        nodes.hard_break.create(),
        'and ',
        bodySchema.text('more', [bodySchema.marks.em.create()]),
        nodes.field.create({ says: 'name', of: 'chapter', id: null }, null, [
          bodySchema.marks.em.create(),
        ]),
        nodes.footnote.create(null, [bodySchema.text('A note.')]),
      ),
      p({ kind: 'item' }, 'One'),
      p({ kind: 'numbered', indent: 1 }, 'First'),
      p({ kind: 'numbered', indent: 1 }, 'Second'),
      p({ kind: 'item' }, 'Two'),
      p({ kind: 'quote' }, 'Sing, goddess.'),
      p({ kind: 'quote' }, 'Of the wrath.'),
      p({ kind: 'table-caption' }, 'Ships'),
      nodes.tabular.create(null, [
        nodes.table.create(null, [
          nodes.table_row.create(null, [cell('Achaeans'), cell('1186')]),
          nodes.table_row.create(null, [cell('Trojans'), cell('0')]),
        ]),
      ]),
    ]);
  const seen = (slice: Slice) => seenText(slice, { language: 'en' });

  it('is as it is seen: a break a new line, no signs, a citation as shown, a note in brackets, points with their bullets and numbers set in by their depth, a table in rows', () => {
    expect(seen(new Slice(doc().content, 0, 0))).toBe(
      [
        `As was said ${shown}`,
        'and more [A note.]',
        '',
        '• One',
        '    1. First',
        '    2. Second',
        '• Two',
        '',
        'Sing, goddess.',
        '',
        'Of the wrath.',
        '',
        'Ships',
        '',
        'Achaeans\t1186',
        'Trojans\t0',
      ].join('\n'),
    );
  });

  it('within a paragraph is the words alone, half a word as half', () => {
    expect(seen(doc().slice(4, 11))).toBe('was sai');
  });

  it('counts numbers from one given by hand, ticks boxes, and keeps the lines of a point under its words', () => {
    const list = bodySchema.node('doc', null, [
      p({ kind: 'numbered' }, nodes.linemark.create({ number: '7' }), 'Seventh'),
      p({ kind: 'numbered' }, 'Eighth', nodes.hard_break.create(), 'and more'),
      p({ kind: 'todo' }, 'Buy bread'),
      p({ kind: 'todo', done: true, indent: 1 }, 'Read'),
      p({ kind: 'numbered' }, 'Again from one'),
    ]);
    expect(seen(new Slice(list.content, 0, 0))).toBe(
      [
        '7. Seventh',
        '8. Eighth',
        '   and more',
        '☐ Buy bread',
        '    ☑ Read',
        '1. Again from one',
      ].join('\n'),
    );
  });

  it('keeps lines of code and the speeches of a screenplay close, and a parenthetical in its brackets', () => {
    const text = bodySchema.node('doc', null, [
      p({ kind: 'code' }, 'let a = 1;'),
      p({ kind: 'code' }, 'let b = 2;'),
      p({ kind: 'character' }, 'MEDEA'),
      p({ kind: 'parenthetical' }, 'quietly'),
      p({ kind: 'dialogue' }, 'Go.'),
    ]);
    expect(seen(new Slice(text.content, 0, 0))).toBe(
      'let a = 1;\nlet b = 2;\n\nMEDEA\n(quietly)\nGo.',
    );
  });

  it('as HTML has lists as lists, nested within their points, and quotations as block quotations', () => {
    const holder = document.createElement('div');
    holder.innerHTML = copiedOf(new Slice(doc().content, 0, 0), 'en').html;
    expect(holder.querySelector('ul > li > p[data-kind="item"]')?.textContent).toBe('One');
    expect([...holder.querySelectorAll('ul > li > ol > li > p')].map((e) => e.textContent)).toEqual(
      ['First', 'Second'],
    );
    expect([...holder.querySelectorAll('ul > li')].length).toBe(2);
    expect(
      [...holder.querySelectorAll('blockquote > p[data-kind="quote"]')].map((e) => e.textContent),
    ).toEqual(['Sing, goddess.', 'Of the wrath.']);
    expect(holder.querySelector('span[data-citation]')?.textContent).toBe(shown);
    // It says that it comes from Glaukopis, as an editor's own copy does.
    expect(holder.firstElementChild?.getAttribute('data-pm-slice')).toBe('0 0 []');
  });

  it('a number given by hand is the value of its point in the HTML', () => {
    const list = bodySchema.node('doc', null, [
      p({ kind: 'numbered' }, nodes.linemark.create({ number: '7' }), 'Seventh'),
    ]);
    const holder = document.createElement('div');
    holder.innerHTML = copiedOf(new Slice(list.content, 0, 0), 'en').html;
    expect(holder.querySelector('ol > li')?.getAttribute('value')).toBe('7');
  });

  /** What an editor makes of what it copied, pasted back into an empty text, as JSON. */
  function back(html: string): unknown {
    const place = document.createElement('div');
    const view = new EditorView(place, {
      state: EditorState.create({ schema: bodySchema }),
      clipboardSerializer: copiedHtml(bodySchema, () => 'en'),
    });
    view.pasteHTML(html, new Event('paste') as ClipboardEvent);
    const doc = view.state.doc;
    view.destroy();
    return doc.toJSON();
  }

  it('pasted back from the HTML of the editor, it is the text it was', () => {
    const place = document.createElement('div');
    const view = new EditorView(place, {
      state: EditorState.create({ schema: bodySchema, doc: doc() }),
      clipboardSerializer: copiedHtml(bodySchema, () => 'en'),
    });
    const { dom } = view.serializeForClipboard(new Slice(doc().content, 0, 0));
    view.destroy();
    expect(back(dom.innerHTML)).toEqual(doc().toJSON());
  });

  it('has the words of a cross-reference in the HTML too, from the text and from the pages, and is one when it is pasted back', () => {
    const pointer = nodes.crossref.create({ target: 'f', form: 'number' });
    const text = bodySchema.node('doc', null, [p(null, 'as ', pointer, ' shows')]);
    const slice = new Slice(text.content, 0, 0);
    const pointed = (target: string, form: string) => `Figure 3 (${target}, ${form})`;
    const holder = document.createElement('div');
    const { html } = copiedOf(slice, 'en', [], pointed);
    holder.innerHTML = html;
    expect(holder.textContent).toBe('as Figure 3 (f, number) shows');
    expect(back(html)).toEqual(text.toJSON());
  });

  it('pasted back from the HTML that the pages copy, it is the text it was', () => {
    expect(back(copiedOf(new Slice(doc().content, 0, 0), 'en').html)).toEqual(doc().toJSON());
  });

  it('has something in an image that is copied by itself, since the web view puts no HTML on the clipboard that has no letter', () => {
    const image = bodySchema.nodes.figure.create({
      ...{ id: 'f', file: 'a'.repeat(64), extension: 'svg' },
      ...{ name: 'moon.svg', width: 60 },
    });
    const alone = bodySchema.node('doc', null, [image]);
    const { html } = copiedOf(new Slice(alone.content, 0, 0), 'en');
    const holder = document.createElement('div');
    holder.innerHTML = html;
    expect(holder.textContent).toBe('\u00a0');
    expect(back(html)).toEqual(alone.toJSON());
  });
});

describe('text pasted as Org', () => {
  /** What is pasted, as kinds and words of paragraphs. */
  function kinds(text: string): string[] {
    const state = EditorState.create({ schema: bodySchema });
    const tr = state.tr.replaceSelection(pastedTextSlice(text, state.doc.resolve(1), bodySchema));
    const out: string[] = [];
    tr.doc.forEach((block) => {
      let line = '';
      block.forEach((n) => (line += n.type.name === 'hard_break' ? '⏎' : (n.text ?? '')));
      out.push(`${block.attrs.kind}: ${line}`);
    });
    return out;
  }

  it('is read as Org where it holds a sign of Org at the start of a line', () => {
    expect(kinds('- One\n- Two')).toEqual(['item: One', 'item: Two']);
    expect(kinds('1. First\n2. Second')).toEqual(['numbered: First', 'numbered: Second']);
    expect(kinds('- [ ] Open\n- [x] Done')).toEqual(['todo: Open', 'todo: Done']);
    expect(kinds('#+BEGIN_VERSE\n@ Nurse\nIf only the Argo\nhad never flown\n#+END_VERSE')).toEqual(
      ['speaker: Nurse', 'line: If only the Argo⏎had never flown'],
    );
    expect(kinds('#+begin_quote\nSing.\n#+end_quote')).toEqual(['quote: Sing.']);
  });

  it('and where it holds a citation or a note of Org', () => {
    const state = EditorState.create({ schema: bodySchema });
    const slice = pastedTextSlice(
      'As [cite:@west2001] says.',
      state.doc.resolve(1),
      bodySchema,
      () => ({
        references: [{ id: 'W1', key: 'west2001' } as never],
      }),
    );
    let cited: unknown = null;
    slice.content.descendants((n) => {
      if (n.type.name === 'citation') cited = n.attrs.items;
    });
    expect(cited).toEqual([{ id: 'W1' }]);
  });

  /** The numbers given by hand to the first line of each paragraph pasted. */
  function numbersByHand(text: string): (string | null)[] {
    const state = EditorState.create({ schema: bodySchema });
    const { doc } = state.tr.replaceSelection(
      pastedTextSlice(text, state.doc.resolve(1), bodySchema),
    );
    return doc.children.map((block) => {
      const first = block.firstChild;
      return first?.type.name === 'linemark' ? ((first.attrs.number as string) ?? null) : null;
    });
  }

  it('is text as it was written where a line of it only begins as a point of a list does', () => {
    expect(kinds('They met.\n17. mai 1814 they signed.')).toEqual([
      'text: They met.⏎17. mai 1814 they signed.',
    ]);
    expect(kinds('1945. After that\nall was over.')).toEqual([
      'text: 1945. After that⏎all was over.',
    ]);
    expect(kinds('17. mai 1814 they signed.')).toEqual(['text: 17. mai 1814 they signed.']);
    expect(kinds('the man\n- who was old -\ncame')).toEqual(['text: the man⏎- who was old -⏎came']);
    expect(kinds('A title\n-----\nand\n* a note\n| it')).toEqual([
      'text: A title⏎-----⏎and⏎* a note⏎| it',
    ]);
    expect(kinds('* See the note.\nAnd so\non.')).toEqual(['text: * See the note.⏎And so⏎on.']);
    expect(looksLikeOrg('They met.\n17. mai 1814 they signed.')).toBe(false);
  });

  it('keeps the numbers of a list that begins at another than one', () => {
    expect(kinds('3. Third\n4. Fourth')).toEqual(['numbered: Third', 'numbered: Fourth']);
    expect(numbersByHand('3. Third\n4. Fourth')).toEqual(['3', null]);
    expect(numbersByHand('1. First\n2. Second')).toEqual([null, null]);
  });

  it('has a list among its lines as a list, and the lines about it as they are', () => {
    expect(kinds('As follows,\nin two:\n- One\n- Two\n\nThen\nhe went.')).toEqual([
      'text: As follows,⏎in two:',
      'item: One',
      'item: Two',
      'text: Then⏎he went.',
    ]);
    expect(kinds('1. First\n   and on\n\n2. Second')).toEqual([
      'numbered: First and on',
      'numbered: Second',
    ]);
    expect(kinds('* One\n* Two\nmore')).toEqual(['item: One', 'item: Two', 'text: more']);
  });

  it('is text as before where it holds no sign of Org', () => {
    expect(kinds('One\ntwo\n\nThree')).toEqual(['text: One⏎two', 'text: Three']);
    expect(kinds('> quoted mail\n> more')).toEqual(['text: > quoted mail⏎> more']);
    expect(looksLikeOrg('a *bold* word')).toBe(false);
    expect(looksLikeOrg('* A headline')).toBe(true);
    expect(looksLikeOrg('| a | b |')).toBe(true);
  });
});

describe('a citation selected alone', () => {
  const { nodes } = bodySchema;
  const said = { items: [{ id: 'R1', locator: '73' }], mode: 'normal' };
  const citation = () => nodes.citation.create(said);

  it('is known as all of what is copied, by itself or within its paragraph', () => {
    const state = EditorState.create({
      schema: bodySchema,
      doc: bodySchema.topNodeType.create(null, [
        nodes.paragraph.create(null, [bodySchema.text('See '), citation(), bodySchema.text('.')]),
      ]),
    });
    // "See " is four letters: the citation stands from 5 to 6.
    expect(loneCitation(state.doc.slice(5, 6))).toEqual(said);
    expect(
      loneCitation(new Slice(Fragment.from(nodes.paragraph.create(null, citation())), 1, 1)),
    ).toEqual(said);
  });

  it('is not known where words or another citation are copied with it', () => {
    const state = EditorState.create({
      schema: bodySchema,
      doc: bodySchema.topNodeType.create(null, [
        nodes.paragraph.create(null, [bodySchema.text('See '), citation(), citation()]),
      ]),
    });
    expect(loneCitation(state.doc.slice(4, 6))).toBeNull();
    expect(loneCitation(state.doc.slice(5, 7))).toBeNull();
    expect(loneCitation(state.doc.slice(1, 4))).toBeNull();
    expect(loneCitation(Slice.empty)).toBeNull();
  });

  it('is copied as all text is where the style cannot write it: as it is shown, and as HTML that says which citation it is', () => {
    const slice = new Slice(Fragment.from(citation()), 0, 0);
    const usual = copiedOf(slice, 'en');
    expect(usual.text).toBe(citationLabel(said.items, 'normal', 'en'));
    const holder = document.createElement('div');
    holder.innerHTML = usual.html;
    const span = holder.querySelector('span[data-citation]')!;
    expect(JSON.parse(span.getAttribute('data-citation')!)).toEqual(said.items);
    expect(span.textContent?.length).toBeGreaterThan(0);
  });

  it('pasted as the HTML it is copied with, it is the citation again', () => {
    const written = citationWritten(
      '<div id="gk-sample-1"><p><span class="citation">(Nagy 1979, 73)</span></p></div>',
      { items: [{ id: 'R1', locator: '73' }], mode: 'normal' },
    )!;
    const place = document.createElement('div');
    place.innerHTML = `<p>${written.html}</p>`;
    const found: unknown[] = [];
    PMParser.fromSchema(bodySchema)
      .parse(place)
      .descendants((n) => {
        if (n.type.name === 'citation') found.push(n.attrs);
      });
    expect(found).toEqual([said]);
  });
});

describe('HTML pasted with a data-citation of its own', () => {
  /** The citations ProseMirror finds in HTML, as their works. */
  function citations(html: string): unknown[] {
    const place = document.createElement('div');
    place.innerHTML = html;
    const doc = PMParser.fromSchema(bodySchema).parse(place);
    const found: unknown[] = [];
    doc.descendants((n) => {
      if (n.type.name === 'citation') found.push(n.attrs.items);
    });
    return found;
  }

  it('is a citation only where the attribute holds works, each with a reference', () => {
    const values = ['12', '{}', '"nagy"', '[null]', '[{}]', '[{"id":""}]', '[{"id":3}]', 'oops'];
    for (const value of values) {
      const html = `<p>See <span data-citation='${value}'>here</span>.</p>`;
      expect(citations(html), value).toEqual([]);
    }
  });

  it('keeps of each work only what a work of a citation says', () => {
    const items = JSON.stringify([
      { id: 'nagy1979', locator: '12', label: 7, suppressAuthor: 'yes', colour: 'red' },
      { id: 'nagy1979', locator: '30', suppressAuthor: true },
    ]);
    expect(citations(`<p><span data-citation='${items}'>Nagy</span></p>`)).toEqual([
      [
        { id: 'nagy1979', locator: '12' },
        { id: 'nagy1979', locator: '30', suppressAuthor: true },
      ],
    ]);
  });
});
