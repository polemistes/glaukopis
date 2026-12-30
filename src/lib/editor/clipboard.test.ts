import { AllSelection, EditorState, TextSelection } from 'prosemirror-state';
import { describe, expect, it } from 'vitest';
import { DOMParser as PMParser, Fragment, Slice, type Node as PMNode } from 'prosemirror-model';
import { EditorView } from 'prosemirror-view';
import {
  copiedHtml,
  copiedOf,
  hasList,
  loneCitation,
  pastedTextSlice,
  seenText,
} from './clipboard';
import { citationLabel } from './base/references.svelte';
import { citationWritten } from '$lib/references/written';
import { bodySchema, titleSchema, type Pointing } from '$lib/project/model/schema';
import { titlePlugins } from './plugins';
import type { DesignShown } from '$lib/api/design';
import { KINDS } from '$lib/document/typed';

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
  const design = {
    kinds: {
      parenthetical: { signBefore: '(', signAfter: ')' },
      mention: { signBefore: '@quotation-mark', signAfter: '@quotation-mark' },
    },
  } as unknown as DesignShown;
  const seen = (slice: Slice) => seenText(slice, { language: 'en', own: KINDS, design });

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

  it('has what stands about the words of a kind, once about each stretch of them', () => {
    const mention = bodySchema.marks.kind.create({ name: 'mention' });
    const text = bodySchema.node('doc', null, [
      bodySchema.node('paragraph', null, [
        bodySchema.text('The word '),
        bodySchema.text('old ', [mention]),
        bodySchema.text('ship', [mention, bodySchema.marks.em.create()]),
        bodySchema.text(' is old.'),
      ]),
      p({ kind: 'parenthetical' }),
    ]);
    expect(seen(new Slice(text.content, 0, 0))).toBe('The word “old ship” is old.\n\n');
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
    holder.innerHTML = copiedOf(new Slice(doc().content, 0, 0), {
      language: 'en',
      own: KINDS,
    }).html;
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
    holder.innerHTML = copiedOf(new Slice(list.content, 0, 0), { language: 'en' }).html;
    expect(holder.querySelector('ol > li')?.getAttribute('value')).toBe('7');
  });

  /** What an editor makes of what it copied, pasted back into an empty text, as JSON. */
  function back(html: string): unknown {
    const place = document.createElement('div');
    const view = new EditorView(place, {
      state: EditorState.create({ schema: bodySchema }),
      clipboardSerializer: copiedHtml(bodySchema, () => ({ language: 'en' })),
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
      clipboardSerializer: copiedHtml(bodySchema, () => ({ language: 'en' })),
    });
    const { dom } = view.serializeForClipboard(new Slice(doc().content, 0, 0));
    view.destroy();
    expect(back(dom.innerHTML)).toEqual(doc().toJSON());
  });

  it('has the words of a cross-reference in the HTML too, from the text and from the pages, and is one when it is pasted back', () => {
    const pointer = nodes.crossref.create({ target: 'f', form: 'number' });
    const text = bodySchema.node('doc', null, [p(null, 'as ', pointer, ' shows')]);
    const slice = new Slice(text.content, 0, 0);
    const pointed = (target: string, { form }: Pointing) => `Figure 3 (${target}, ${form})`;
    const holder = document.createElement('div');
    const { html } = copiedOf(slice, { language: 'en', pointed });
    holder.innerHTML = html;
    expect(holder.textContent).toBe('as Figure 3 (f, number) shows');
    expect(back(html)).toEqual(text.toJSON());
  });

  it('asks once for each copy what it is seen with, however long it is, and anew for the next', () => {
    const paragraphs = Array.from({ length: 50 }, (_, n) =>
      p(
        { kind: n % 2 ? 'item' : 'text' },
        `${n}: `,
        nodes.field.create({ says: 'count' }),
        nodes.place.create({ numbering: 'P' }),
        nodes.crossref.create({ target: 'f', form: 'number' }),
      ),
    );
    const text = bodySchema.node('doc', null, [...paragraphs, ...doc().content.content]);
    let asked = 0;
    const serializer = copiedHtml(bodySchema, () => {
      const nth = ++asked;
      return {
        language: 'en',
        field: (one) => `[${one.type.name} ${nth}]`,
        pointed: (target) => `[${target} ${nth}]`,
      };
    });
    const copied = () => {
      const holder = document.createElement('div');
      holder.append(serializer.serializeFragment(text.content));
      return [...holder.querySelectorAll('p')].slice(0, 50).map((one) => one.textContent);
    };
    const says = (nth: number) =>
      paragraphs.map((_, n) => `${n}: [field ${nth}][place ${nth}][f ${nth}]`);
    expect(copied()).toEqual(says(1));
    expect(asked).toBe(1);
    // What was seen at the first copy is not kept for the next.
    expect(copied()).toEqual(says(2));
    expect(asked).toBe(2);
  });

  it('pasted back from the HTML that the pages copy, it is the text it was', () => {
    expect(back(copiedOf(new Slice(doc().content, 0, 0), { language: 'en' }).html)).toEqual(
      doc().toJSON(),
    );
  });

  it('has something in an image that is copied by itself, since the web view puts no HTML on the clipboard that has no letter', () => {
    const image = bodySchema.nodes.figure.create({
      ...{ id: 'f', file: 'a'.repeat(64), extension: 'svg' },
      ...{ name: 'moon.svg', width: 60 },
    });
    const alone = bodySchema.node('doc', null, [image]);
    const { html } = copiedOf(new Slice(alone.content, 0, 0), { language: 'en' });
    const holder = document.createElement('div');
    holder.innerHTML = html;
    expect(holder.textContent).toBe('\u00a0');
    expect(back(html)).toEqual(alone.toJSON());
  });
});

describe('a list in text pasted as text', () => {
  /** What is pasted, as kinds, depths and words of paragraphs, with a number that is given by hand before its words. */
  function kinds(text: string, words = '', at = 0): string[] {
    const paragraph = bodySchema.nodes.paragraph.create(null, words ? bodySchema.text(words) : []);
    const doc = bodySchema.node('doc', null, [paragraph]);
    const selection = TextSelection.create(doc, 1 + at);
    const state = EditorState.create({ doc, selection });
    const tr = state.tr.replaceSelection(pastedTextSlice(text, selection.$from, bodySchema));
    return tr.doc.children.map((block) => {
      const line = block.children.map((n) => {
        if (n.type.name === 'linemark') return `[${n.attrs.number}]`;
        return n.type.name === 'hard_break' ? '⏎' : n.text;
      });
      return `${block.attrs.kind}${block.attrs.indent || ''}: ${line.join('')}`;
    });
  }

  it('has its points, by a hyphen or a number, and the lines about it are as they were', () => {
    expect(kinds('- One\n- Two')).toEqual(['item: One', 'item: Two']);
    expect(kinds('1. First\n2. Second')).toEqual(['numbered: First', 'numbered: Second']);
    expect(kinds('1) First\n2) Second')).toEqual(['numbered: First', 'numbered: Second']);
    expect(kinds('- Alone')).toEqual(['item: Alone']);
    expect(kinds('As follows,\nin two:\n- One\n- Two\n\nThen\nhe went.')).toEqual([
      'text: As follows,⏎in two:',
      'item: One',
      'item: Two',
      'text: Then⏎he went.',
    ]);
  });

  it('has each point at its depth, whatever a step is', () => {
    const at = (step: string) =>
      kinds(`- One\n${step}1. First\n${step}2. Second\n${step}${step}- Deep\n- Two`);
    const nested = ['item: One', 'numbered1: First', 'numbered1: Second', 'item2: Deep'];
    for (const step of ['  ', '    ', '\t']) expect(at(step)).toEqual([...nested, 'item: Two']);
  });

  it('has the numbers that it had', () => {
    expect(kinds('3. Third\n4. Fourth')).toEqual(['numbered: [3]Third', 'numbered: Fourth']);
    expect(kinds('1. One\n1. Two')).toEqual(['numbered: One', 'numbered: [1]Two']);
    // What was counted goes on past a list within the point, and begins again in the next.
    expect(kinds('1. A\n   - a\n2. B\n   - b\n\n1. C\n2. D')).toEqual([
      ...['numbered: A', 'item1: a', 'numbered: B', 'item1: b'],
      ...['numbered: [1]C', 'numbered: D'],
    ]);
  });

  it('keeps a line break within a point, and has what stands under it after a blank line as a paragraph there', () => {
    expect(kinds('1. First\n   and on\n\n   Under it.\n\n2. Second')).toEqual([
      'numbered: First⏎and on',
      'text1: Under it.',
      'numbered: [2]Second',
    ]);
  });

  it('is none where a line only begins as a point does', () => {
    const none = (text: string) => {
      expect(kinds(text)).toEqual([`text: ${text.replaceAll('\n', '⏎')}`]);
      expect(hasList(text)).toBe(false);
    };
    none('They met.\n17. mai 1814 they signed.');
    none('1945. After that\nall was over.');
    none('17. mai 1814 they signed.');
    none('the man\n- who was old -\ncame');
    expect(kinds('1. They met\n   17. mai 1814.\n2. They signed.')).toEqual([
      'numbered: They met⏎17. mai 1814.',
      'numbered: They signed.',
    ]);
  });

  it('keeps its hyphens and numbers among the words of a paragraph: a line alone as it is written, a list as a list', () => {
    expect(kinds('- sa han.', 'And then ', 9)).toEqual(['text: And then - sa han.']);
    expect(kinds('- sa han.', 'And then ', 0)).toEqual(['text: - sa han.And then ']);
    expect(kinds('- sa han.\n\nSo.', 'And then ', 9)).toEqual([
      'text: And then - sa han.',
      'text: So.',
    ]);
    expect(kinds('- One\n- Two', 'As follows:', 11)).toEqual([
      ...['text: As follows:', 'item: One', 'item: Two'],
    ]);
    expect(kinds('- One\n- Two', 'and on', 0)).toEqual(['item: One', 'item: Twoand on']);
    expect(kinds('So:\n3. Third\n4. Fourth', 'He said. ', 9)).toEqual([
      ...['text: He said. So:', 'numbered: [3]Third', 'numbered: Fourth'],
    ]);
  });

  it('has its signs as they are written, as all that is pasted has', () => {
    expect(kinds('- /etc/hosts/ and *all*\n- [ ] Buy =bread=')).toEqual([
      'item: /etc/hosts/ and *all*',
      'item: [ ] Buy =bread=',
    ]);
    for (const text of [
      'As [cite:@west2001] says.[fn:: So he does.]',
      '#+begin_quote\nSing.\n#+end_quote',
      '* A headline\n** Another',
      '| a | b |\n| c | d |',
      '@ Nurse\nIf only',
      '-----',
      '> quoted mail\n> more',
    ])
      expect(kinds(text)).toEqual([`text: ${text.replaceAll('\n', '⏎')}`]);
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
    const usual = copiedOf(slice, { language: 'en' });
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
    expect(found).toEqual([{ ...said, marks: null }]);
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
