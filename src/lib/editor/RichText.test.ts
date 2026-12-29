import type { EditorView } from 'prosemirror-view';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Block, Inline } from '$lib/api/text';
import type { Picture } from '$lib/files/pictures.svelte';

// An editor is mounted, so with the browser's Svelte: the tests otherwise run with the server's.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../node_modules/svelte/src/reactivity/index-client.js'),
);

const { flushSync, mount, unmount } = await import('svelte');
const { giveKinds } = await import('$lib/document/typed');
const { t } = await import('$lib/i18n');
const { writeBody } = await import('$lib/project/model/blocks');
const { Project } = await import('$lib/project/model/project.svelte');
const { pagebreak, paragraph } = await import('$lib/project/model/text');
const { PROJECT } = await import('$lib/project/model/types');
const { AllSelection, NodeSelection, TextSelection } = await import('prosemirror-state');
const { setProject } = await import('./base/references.svelte');
const { viewsByDom } = await import('./base/ui.svelte');
const { holderOf } = await import('./project-holder');
const { default: RichText } = await import('./RichText.svelte');
const { dragOver, type } = await import('./testing');

/** A citation in the HTML that Glaukopis copies. */
const cited = (id: string) =>
  `<span class="citation" data-citation='[{"id":"${id}"}]' data-mode="normal">Nagy 1979</span>`;

/** Pastes HTML into an editor, as a web view does. */
function paste(view: EditorView, html: string) {
  const event = new Event('paste', { bubbles: true, cancelable: true });
  const data = {
    files: [],
    types: ['text/html'],
    getData: (as: string) => (as === 'text/html' ? html : ''),
  };
  Object.defineProperty(event, 'clipboardData', { value: data });
  view.dom.dispatchEvent(event);
}

describe('a text that is written in', () => {
  let shown: ReturnType<typeof mount> | undefined;
  afterEach(() => {
    if (shown) unmount(shown);
    shown = undefined;
    document.body.innerHTML = '';
  });

  function editor(refs: string[] = []) {
    const project = new Project(null);
    project.begin('Wrath');
    for (const id of refs) project.putReference({ id, modified: '2026-01-01T00:00:00Z' } as never);
    const oncite = vi.fn();
    const text = mount(RichText, {
      target: document.body,
      props: {
        holder: holderOf(project),
        fragment: project.fragment(PROJECT, 'body')!,
        kind: 'body' as const,
        element: PROJECT,
        oncite,
      },
    });
    shown = text;
    flushSync();
    return { view: text.getView()!, oncite };
  }

  it('is told of as a text to write in, to who hears the window read aloud', () => {
    const { view } = editor();
    const said = ['role', 'aria-label', 'aria-multiline'].map((of) => view.dom.getAttribute(of));
    expect(said).toEqual(['textbox', t('editor-text'), 'true']);
  });

  it('has the kinds of the document that it is of, and not those of another in the project', () => {
    const project = new Project(null);
    project.begin('Wrath');
    const chapter = project.addChild(PROJECT, { title: 'Chapter' })!;
    project.setDocument(chapter, { template: 'article' });
    const saysOfNote = (of: string) =>
      project.sayDesign(of, { 'kinds/note/name': 'Note', 'kinds/note/asWritten': true });
    saysOfNote(PROJECT);
    /** What comes of two hyphens in a paragraph of the kind, and what the kind is called in the margin. */
    const typed = (element: string, change = () => {}) => {
      const fragment = project.fragment(element, 'body')!;
      project.transact(() => writeBody(fragment, [paragraph([], 'note')]));
      const props = { holder: holderOf(project), fragment, kind: 'body' as const, element };
      const text = mount(RichText, { target: document.body, props });
      flushSync();
      change();
      flushSync();
      const view = text.getView()!;
      type(view, '12--14');
      const name = view.dom.querySelector<HTMLElement>('.run-label')?.dataset.name;
      const words = view.state.doc.textContent;
      unmount(text);
      return [words, name];
    };
    expect(typed(PROJECT)).toEqual(['12--14', 'Note']);
    expect(typed(chapter)).toEqual(['12–14', 'Text']);
    // Its own document comes to say the same while it is written in.
    expect(typed(chapter, () => saysOfNote(chapter))).toEqual(['12--14', 'Note']);
  });

  it('has the document keep the works that are cited in it, and that it keeps no copy of', async () => {
    const { view, oncite } = editor(['r2']);
    paste(view, `<p data-pm-slice="1 1 []">See ${cited('r1')} and ${cited('r2')}.</p>`);
    await Promise.resolve();
    expect(view.dom.querySelectorAll('.citation')).toHaveLength(2);
    expect(oncite.mock.calls).toEqual([['r1']]);
  });

  it('has it keep those of what is pasted into a note as well', async () => {
    const { view, oncite } = editor();
    const { footnote } = view.state.schema.nodes;
    view.dispatch(view.state.tr.insert(1, footnote.create()));
    view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, 1)));
    const note = viewsByDom.get(document.querySelector<HTMLElement>('.note-panel .prose')!)!;
    // jsdom has no places for the editor to ask for.
    note.coordsAtPos = () => ({ left: 0, right: 0, top: 0, bottom: 0 });
    paste(note, `<p data-pm-slice="1 1 []">See ${cited('r1')}.</p>`);
    await Promise.resolve();
    expect(note.dom.querySelectorAll('.citation')).toHaveLength(1);
    expect(oncite.mock.calls).toEqual([['r1']]);
  });

  it('has the cursor again where the choice of a work is left, and the sign only where it was not taken back', async () => {
    const { editorUi } = await import('./base/ui.svelte');
    const { view } = editor();
    view.coordsAtPos = () => ({ left: 0, right: 0, top: 0, bottom: 0 });
    const sign = () => {
      const { from, to } = view.state.selection;
      view.someProp('handleTextInput', (typed) => typed(view, from, to, '@', () => view.state.tr));
      expect(editorUi.picking).toBeTruthy();
      view.dom.blur();
    };
    sign();
    editorUi.closePicker(true, true);
    expect(document.activeElement).toBe(view.dom);
    expect(view.state.doc.textContent).toBe('');
    sign();
    editorUi.closePicker();
    expect(document.activeElement).toBe(view.dom);
    expect(view.state.doc.textContent).toBe('@');
  });

  it('opens a citation by the press that gives the text its editor, but not where that opened a menu', async () => {
    const { editorUi } = await import('./base/ui.svelte');
    const { view } = editor(['r1']);
    const { citation } = view.state.schema.nodes;
    view.dispatch(view.state.tr.insertText('See '));
    view.dispatch(view.state.tr.replaceSelectionWith(citation.create({ items: [{ id: 'r1' }] })));
    // jsdom has no places: the press is on the citation, or on the word before it.
    let pressed = { pos: 5, inside: 5 };
    view.posAtCoords = () => pressed;
    const press = (quiet: boolean) => {
      editorUi.closeCitation();
      (shown as { focus(at: object, quiet: boolean): void }).focus({ left: 9, top: 9 }, quiet);
      return !!editorUi.citation;
    };
    expect(press(false)).toBe(true);
    expect(press(true)).toBe(false);
    pressed = { pos: 2, inside: 0 };
    expect(press(false)).toBe(false);
  });

  type Asked = { focus(at?: object | string, quiet?: boolean): void };

  it('opens a formula, an equation and a note by the press that gives the text its editor', () => {
    const { view } = editor();
    const { equation, footnote, math, paragraph } = view.state.schema.nodes;
    const words = [math.create({ tex: 'a' }), footnote.create(null, view.state.schema.text('So'))];
    const blocks = [paragraph.create(null, words), equation.create({ tex: 'E' })];
    view.dispatch(view.state.tr.replaceWith(0, view.state.doc.content.size, blocks));
    view.coordsAtPos = () => ({ left: 0, right: 0, top: 0, bottom: 0 });
    for (const [inside, name] of [
      [1, t('figures-formula')],
      [2, t('editor-note')],
      [7, t('figures-equation')],
    ] as const) {
      view.posAtCoords = () => ({ pos: inside + 1, inside });
      (shown as Asked).focus({ left: 9, top: 9 });
      const open = [...document.querySelectorAll('.note-panel')].map((p) => p.ariaLabel);
      expect([inside, open]).toEqual([inside, [name]]);
    }
  });

  it('has the cursor beside an equation that it begins or ends with, and does not open it', () => {
    const { view } = editor();
    const { equation, paragraph } = view.state.schema.nodes;
    const [text, tex] = [view.state.schema.text('So'), { tex: 'E' }];
    const blocks = [equation.create(tex), paragraph.create(null, text), equation.create(tex)];
    view.dispatch(view.state.tr.replaceWith(0, view.state.doc.content.size, blocks));
    for (const [where, at] of [
      ['end', 6],
      ['start', 0],
      [{ block: 0 }, 0],
      [{ block: 2 }, 5],
    ] as const) {
      (shown as Asked).focus(where);
      expect([where, view.state.selection.from]).toEqual([where, at]);
      expect(document.querySelector('.note-panel')).toBeNull();
    }
    (shown as Asked).focus('end');
    view.dispatch(view.state.tr.insertText('on'));
    expect(view.state.doc.children.map((n) => n.type.name).slice(-2)).toEqual([
      'equation',
      'paragraph',
    ]);
  });

  it('has a note stay open while a formula in it is written, which is kept in it as both are left by a press elsewhere', async () => {
    const { insertMath } = await import('./base/commands');
    const { view } = editor();
    const { schema } = view.state;
    view.coordsAtPos = () => ({ left: 0, right: 0, top: 0, bottom: 0 });
    view.dispatch(view.state.tr.insert(1, schema.nodes.footnote.create(null, schema.text('So'))));
    view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, 1)));
    const note = viewsByDom.get(document.querySelector<HTMLElement>('.note-panel .prose')!)!;
    note.setProps({ handleScrollToSelection: () => true });
    note.focus();
    insertMath(note.state, note.dispatch);
    const field = document.querySelector<HTMLTextAreaElement>('.formula-panel textarea')!;
    field.focus();
    // Longer than a note waits before it takes itself to be left.
    await new Promise((done) => setTimeout(done, 200));
    const press = (on: Element) =>
      on.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, cancelable: true }));
    press(document.querySelector('.formula-panel button')!);
    expect(document.querySelectorAll('.note-panel')).toHaveLength(2);
    field.value = 'a^2';
    field.dispatchEvent(new Event('input', { bubbles: true }));
    press(document.body);
    expect(document.querySelector('.note-panel')).toBeNull();
    const kept = view.state.doc.nodeAt(1)!.lastChild!;
    expect([kept.type.name, kept.attrs.tex]).toEqual(['math', 'a^2']);
  });

  it('is as it was where an equation is put in and left with nothing written in it', async () => {
    const { insertEquation } = await import('./base/commands');
    const { view } = editor();
    const { paragraph } = view.state.schema.nodes;
    const words = [paragraph.create(null, view.state.schema.text('One two')), paragraph.create()];
    view.dispatch(view.state.tr.replaceWith(0, view.state.doc.content.size, words));
    const { doc } = view.state;
    // In the middle of a paragraph, and in an empty one, whose place it takes.
    for (const at of [4, 10]) {
      view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, at)));
      insertEquation(view.state, view.dispatch);
      const key = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      document.querySelector('.formula-panel')!.dispatchEvent(key);
      expect(document.querySelector('.formula-panel')).toBeNull();
      expect([view.state.doc.eq(doc), view.state.selection.from]).toEqual([true, at]);
    }
  });

  it('has the cursor in the line that was pressed beside, as in the margin of a quotation', () => {
    const { view } = editor();
    const { paragraph } = view.state.schema.nodes;
    const quote = paragraph.create({ kind: 'quote' }, view.state.schema.text('Sing, goddess'));
    view.dispatch(view.state.tr.replaceWith(0, view.state.doc.content.size, quote));
    // jsdom has no places: ProseMirror tells of the one before the quotation, the web view of the one in its line.
    view.posAtCoords = () => ({ pos: 0, inside: -1 });
    const at = new Range();
    const { node, offset } = view.domAtPos(7);
    at.setStart(node, offset);
    Object.assign(document, { caretRangeFromPoint: () => at });
    const box = vi.spyOn(view.dom.querySelector('p')!, 'getBoundingClientRect');
    box.mockReturnValue(new DOMRect(20, 100, 300, 60));
    (shown as Asked).focus({ left: 10, top: 130 });
    expect(view.state.selection.from).toBe(7);
    // Over the quotation, at its beginning.
    (shown as Asked).focus({ left: 10, top: 90 });
    expect(view.state.selection.from).toBe(1);
    Reflect.deleteProperty(document, 'caretRangeFromPoint');
  });

  it('goes on after a citation, a field or a cross-reference as what was opened of it is closed', async () => {
    const { editorUi } = await import('./base/ui.svelte');
    const { menuState } = await import('$lib/ui/menu.svelte');
    const { openSelected } = await import('./plugins');
    const { view } = editor(['r1']);
    view.coordsAtPos = () => ({ left: 0, right: 0, top: 0, bottom: 0 });
    const { citation, crossref, doc, field, paragraph } = view.state.schema.nodes;
    const close = {
      citation: () => editorUi.closeCitation(),
      menu: () => menuState.close(),
    };
    for (const [thing, closed] of [
      [citation.create({ items: [{ id: 'r1' }] }), close.citation],
      [field.create({ says: 'title' }), close.menu],
      [crossref.create({ target: 'owl' }), close.menu],
    ] as const) {
      const all = doc.create(null, paragraph.create(null, [view.state.schema.text('As '), thing]));
      view.dispatch(view.state.tr.replaceWith(0, view.state.doc.content.size, all.content));
      view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, 4)));
      openSelected(view.state, undefined, view);
      closed();
      await new Promise((done) => setTimeout(done, 1));
      const { from, empty } = view.state.selection;
      expect([thing.type.name, from, empty]).toEqual([thing.type.name, 5, true]);
      expect(document.activeElement).toBe(view.dom);
    }
  });
});

describe('what is copied and pasted', () => {
  const shown: ReturnType<typeof mount>[] = [];
  afterEach(() => {
    vi.restoreAllMocks();
    for (const one of shown.splice(0)) void unmount(one);
    Reflect.deleteProperty(document, 'elementFromPoint');
    setProject(null);
    document.body.innerHTML = '';
  });

  function project() {
    const made = new Project(null);
    made.begin('Wrath');
    giveKinds(made);
    setProject(made);
    return made;
  }
  /** jsdom has no places for an editor to ask for. */
  function placeless(view: EditorView) {
    view.coordsAtPos = () => ({ left: 0, right: 0, top: 0, bottom: 0 });
    return view;
  }
  /** An editor over the text of a new element, with these blocks in it, or over its name. */
  function editorOf(
    of: InstanceType<typeof Project>,
    blocks: Block[],
    kind: 'body' | 'title' = 'body',
  ) {
    const id = of.addChild(PROJECT, { title: '' })!;
    if (blocks.length) writeBody(of.fragment(id, 'body')!, blocks);
    const text = mount(RichText, {
      target: document.body,
      props: {
        holder: holderOf(of),
        fragment: of.fragment(id, kind)!,
        kind,
        ...(kind === 'body' ? { element: id } : {}),
      },
    });
    shown.push(text);
    flushSync();
    return { id, view: placeless(text.getView()!) };
  }
  const settled = async () => {
    await new Promise((done) => setTimeout(done, 20));
    flushSync();
  };

  /** What the clipboard has as something is copied in an editor. */
  function copied(view: EditorView): Record<string, string> {
    const event = new Event('copy', { bubbles: true, cancelable: true });
    const said: Record<string, string> = {};
    const setData = (as: string, words: string) => void (said[as] = words);
    Object.defineProperty(event, 'clipboardData', { value: { clearData: () => {}, setData } });
    view.dom.dispatchEvent(event);
    return said;
  }
  /** The same of all the words of a text of one paragraph. */
  function allCopied(view: EditorView) {
    view.focus();
    const { doc, tr } = view.state;
    view.dispatch(tr.setSelection(TextSelection.create(doc, 1, doc.content.size - 1)));
    return copied(view);
  }
  /** Pastes what the clipboard has, as a web view hands it over. */
  async function pasteAll(view: EditorView, said: Record<string, string>, files: File[] = []) {
    const event = new Event('paste', { bubbles: true, cancelable: true });
    const data = { files, types: Object.keys(said), getData: (as: string) => said[as] ?? '' };
    Object.defineProperty(event, 'clipboardData', { value: data });
    view.dom.dispatchEvent(event);
    await settled();
  }

  const words = (text: string): Inline => ({ kind: 'text', text, marks: {} });
  const note = (text: string): Inline => ({ kind: 'footnote', content: [words(text)] });
  /** What stands in a line: a note between strokes, a break as one. */
  const lineOf = (content: readonly Inline[]): string =>
    content
      .map((i) => {
        if (i.kind === 'text') return i.text;
        if (i.kind === 'footnote') return `|${lineOf(i.content)}|`;
        return i.kind === 'break' ? '\n' : `<${i.kind}>`;
      })
      .join('');
  /** What stands in the text of an element: the kind of each paragraph with its line, and all else by what it is. */
  const linesOf = (of: InstanceType<typeof Project>, id: string) =>
    of
      .blocksOf(id)
      .map((b) => (b.kind === 'paragraph' ? `${b.name}: ${lineOf(b.content)}` : b.kind));

  it('has the words of a note in brackets where its text is pasted into a note, and in every copy of that', async () => {
    const { copyElements, pasteElements } = await import('$lib/project/clipboard.svelte');
    const wrath = project();
    const text = [words('The wrath'), note('So Homer.'), words(' of Achilles')];
    const from = editorOf(wrath, [paragraph(text)]);
    const into = editorOf(wrath, [paragraph([words('Sing'), note('See: ')])]);
    const clipboard = allCopied(from.view);
    into.view.dispatch(
      into.view.state.tr.setSelection(NodeSelection.create(into.view.state.doc, 5)),
    );
    const panel = document.querySelector<HTMLElement>('.note-panel .prose')!;
    await pasteAll(placeless(viewsByDom.get(panel)!), clipboard);
    const has = ['text: Sing|See: The wrath [So Homer.] of Achilles|'];
    expect(linesOf(wrath, into.id)).toEqual(has);
    const other = project();
    copyElements(wrath, [into.id]);
    expect(linesOf(other, pasteElements(other, { under: PROJECT })[0])).toEqual(has);
  });

  it('has neither the sign of a note nor a number at a place in a name that its text is pasted into', async () => {
    const wrath = project();
    wrath.addNumberings(PROJECT, [{ id: 'P', numbers: 'places' }]);
    const text = [
      words('The '),
      { kind: 'place', numbering: 'P' } as const,
      words('wrath'),
      note('So Homer.'),
      words(' of Achilles'),
    ];
    const from = editorOf(wrath, [paragraph(text)]);
    const into = editorOf(wrath, [], 'title');
    await settled();
    const clipboard = allCopied(from.view);
    const { body } = new DOMParser().parseFromString(clipboard['text/html'], 'text/html');
    expect([...body.querySelectorAll('sup')].map((sign) => sign.textContent)).toEqual(['1', '1']);
    await pasteAll(into.view, clipboard);
    expect(wrath.node(into.id)!.titleHtml).toBe('The wrath of Achilles');
  });

  it.each([
    ['empty', ''],
    ['begun', 'steps:'],
  ])('has plain text as it was written in a paragraph of code that is %s', async (_, begun) => {
    const wrath = project();
    const mine = wrath.createPassageKind({
      name: 'Listing',
      family: 'paragraph',
      basedOn: 'code',
    })!;
    for (const kind of ['code', mine]) {
      const { id, view } = editorOf(wrath, [paragraph(begun ? [words(begun)] : [], kind)]);
      view.focus();
      const { doc, tr } = view.state;
      view.dispatch(tr.setSelection(TextSelection.create(doc, doc.content.size - 1)));
      const text = '- name: x\n  - 1. y\n\n\n\ta\r\n- z\n';
      await pasteAll(view, { 'text/plain': text });
      const has = '- name: x\n  - 1. y\n\n\n\ta\n- z';
      expect(linesOf(wrath, id)).toEqual([`${kind}: ${begun}${has}`]);
    }
  });

  /** What programs put on the clipboard beside the words of some code: an editor of code, a page with it, one that has its lines in a table. */
  const codeLooks = {
    'lines in blocks of their own':
      `<meta charset='utf-8'><div style="font-family: monospace;white-space: pre;"><div><span style="color: #c586c0;">def</span>` +
      ` f(x):</div><div>    - 1. y</div><br><br><div>\treturn  <b>x</b></div></div>`,
    'all of it as it was written':
      '<pre><code>def f(x):\n    - 1. y\n\n\n\treturn  x\n</code></pre>',
    'lines in a table':
      '<table><tr><td>1</td><td>def f(x):</td></tr><tr><td>2</td><td>- 1. y</td></tr></table>',
  };
  it.each(Object.entries(codeLooks))(
    'has the words as they were written in a paragraph of code, where HTML with %s is beside them',
    async (_, html) => {
      const wrath = project();
      const text = 'def f(x):\n    - 1. y\n\n\n\treturn  x\n';
      const mine = wrath.createPassageKind({ name: 'My', family: 'paragraph', basedOn: 'code' })!;
      for (const kind of ['code', mine]) {
        const { id, view } = editorOf(wrath, [paragraph([words('a:b')], kind)]);
        view.focus();
        view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 3)));
        await pasteAll(view, { 'text/html': html, 'text/plain': text });
        expect(linesOf(wrath, id)).toEqual([`${kind}: a:def f(x):\n    - 1. y\n\n\n\treturn  xb`]);
      }
      // In any other text it is as it looks, and so is what was copied here, in code too.
      const { id, view } = editorOf(wrath, [paragraph([words('A')])]);
      view.focus();
      await pasteAll(view, { 'text/html': '<b>x</b>', 'text/plain': 'x' });
      const bold = [{ content: [{ text: 'x', marks: { strong: {} } }, words('A')] }];
      expect(wrath.blocksOf(id)).toMatchObject(bold);
      const copy = allCopied(view);
      const into = editorOf(wrath, [paragraph([], 'code')]);
      into.view.focus();
      await pasteAll(into.view, copy);
      expect(wrath.blocksOf(into.id)).toMatchObject([{ name: 'code', ...bold[0] }]);
    },
  );

  it('has the image of a file that was copied in a file manager, also where that says where it is as text beside it', async () => {
    const { pictures } = await import('$lib/files/pictures.svelte');
    const path = '/home/me/Harbour.png';
    const image = { hash: 'b'.repeat(64), name: 'Harbour.png', extension: 'png' } as Picture;
    const taken = vi.spyOn(pictures, 'addFile').mockResolvedValue(image);
    const file = new File([], 'Harbour.png', { type: 'image/png' });
    const said = { 'application/x-glaukopis-picture-paths': JSON.stringify([path]) };
    const wrath = project();
    for (const text of ['', path, `file://${path}`]) {
      const { id, view } = editorOf(wrath, []);
      view.focus();
      await pasteAll(view, { ...said, 'text/plain': text }, [file]);
      expect([text, linesOf(wrath, id)[0]]).toEqual([text, 'figure']);
      expect(taken).toHaveBeenLastCalledWith(path);
    }
    // Any other text is what was meant.
    const { id, view } = editorOf(wrath, []);
    await pasteAll(view, { ...said, 'text/plain': `See ${path}` }, [file]);
    expect(linesOf(wrath, id)).toEqual([`text: See ${path}`]);
  });

  describe('one of two texts side by side', () => {
    /** An editor over two texts side by side and a paragraph after them, with the cursor in the first of them or in that. */
    async function sides(where: 'one' | 'after') {
      const { pictures } = await import('$lib/files/pictures.svelte');
      const { toasts } = await import('$lib/ui/toast.svelte');
      const image = { hash: 'b'.repeat(64), name: 'Harbour.png', extension: 'png' } as Picture;
      for (const of of ['addBlob', 'addFile', 'forFigure'] as const)
        vi.spyOn(pictures, of).mockResolvedValue(image);
      const wrath = project();
      const side = (text: string) => [paragraph([words(text)])];
      const beside: Block = { kind: 'parallel', left: side('Sing'), right: side('Menin') };
      const { id, view } = editorOf(wrath, [beside, ...side('After')]);
      const at = where === 'one' ? 5 : view.state.doc.content.size - 3;
      view.focus();
      view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, at)));
      view.posAtCoords = () => ({ pos: at, inside: 0 });
      Object.assign(document, { elementFromPoint: () => view.dom });
      toasts.list = [];
      const comes = () => ({
        text: linesOf(wrath, id),
        said: toasts.list.map(({ message, more }) => [message, ...(more ?? [])]),
      });
      return { wrath, view, comes };
    }
    const file = (n: number) => new File(['a'], `Harbour ${n}.png`, { type: 'image/png' });
    /** The ways that two come in. */
    const ways = {
      pasted: ({ view }: Sides) => pasteAll(view, {}, [file(1), file(2)]),
      'dropped from the images': async () => {
        const { outsideDrop } = await import('$lib/ui/drag.svelte');
        const { PICTURES_DRAGGED } = await import('$lib/files/pictures.svelte');
        const data = ['a'.repeat(64), 'b'.repeat(64)];
        outsideDrop({ kind: PICTURES_DRAGGED, data, label: '' }, 5, 5);
        await settled();
      },
      'dropped from the desktop': async ({ wrath, view }: Sides) => {
        const { filesDropped } = await import('$lib/project/drops');
        const payload = { kind: 'os-files', data: ['/One.png', '/Two.png'], label: '' };
        await filesDropped(
          { payload, x: 5, y: 5, copy: true, alone: false, target: view.dom },
          { project: wrath, documentsIn: async () => {}, keep: () => {} },
        );
        await settled();
      },
    };
    type Sides = Awaited<ReturnType<typeof sides>>;

    it.each(Object.entries(ways))('has no image put into it, which is said, %s', async (_, put) => {
      const one = await sides('one');
      await put(one);
      expect(one.comes()).toEqual({
        text: ['parallel', 'text: After'],
        said: [[t('figures-cannot-stand')]],
      });
      const after = await sides('after');
      await put(after);
      const { text, said } = after.comes();
      expect(text.filter((kind) => kind === 'figure')).toHaveLength(2);
      expect(said).toEqual([]);
    });

    const figure: Block = {
      ...{ kind: 'figure', id: 'f', file: 'a'.repeat(64), extension: 'png' },
      ...{ name: 'Harbour', alt: '', width: 50 },
    };
    const equation: Block = { kind: 'equation', id: 'e', tex: 'x' };
    const cell = { content: [paragraph([words('a')])], colspan: 1, rowspan: 1, header: false };
    const table: Block = { kind: 'table', id: 't', rows: [[cell]], width: 0 };
    const caption = paragraph([words('The harbour')], 'caption');
    const beside: Block = { kind: 'parallel', left: cell.content, right: cell.content };
    /** What is copied, and what is said of it where it is pasted in one of the two. */
    const things: Record<string, [Block[], string]> = {
      'an image with its caption': [[figure, caption], 'figures-cannot-stand'],
      'an equation': [[equation], 'figures-equation-cannot-stand'],
      'a table': [[table], 'tables-cannot-stand'],
      'images that stand beside each other': [
        [{ kind: 'row', items: [figure, { ...figure, id: 'g' }] }],
        'figures-cannot-stand',
      ],
      'words with an equation among them': [
        [paragraph([words('So')]), equation, paragraph([words('it is')])],
        'figures-equation-cannot-stand',
      ],
      'two texts side by side': [[beside], 'editor-copied-cannot-stand'],
    };
    it.each(Object.entries(things))(
      'is as it was where %s was copied here and is pasted, and that is said',
      async (_, [blocks, message]) => {
        const one = await sides('one');
        const { view: from } = editorOf(one.wrath, blocks);
        from.focus();
        from.dispatch(from.state.tr.setSelection(new AllSelection(from.state.doc)));
        const clipboard = copied(from);
        const before = one.view.state.doc;
        // Also over words that are selected in it, and these stay.
        for (const to of [5, 7]) {
          const { doc, tr } = one.view.state;
          one.view.dispatch(tr.setSelection(TextSelection.create(doc, 5, to)));
          await pasteAll(one.view, clipboard);
          expect(one.view.state.doc.toJSON()).toEqual(before.toJSON());
        }
        expect(one.comes().said.flat()).toEqual([t(message), t(message)]);
        const after = await sides('after');
        await pasteAll(after.view, clipboard);
        expect(after.comes().text.length).toBeGreaterThan(2);
        expect(after.comes().said).toEqual([]);
      },
    );

    describe('a cell of a table', () => {
      /** An editor over a table of two cells, by itself or beside an image, with the cursor in the words of the first. */
      async function cells(isBeside = false) {
        const { toasts } = await import('$lib/ui/toast.svelte');
        const wrath = project();
        const cellOf = (text: string) => ({ ...cell, content: [paragraph([words(text)])] });
        const two: Block = { ...table, rows: [[cellOf('Sing'), cellOf('Menin')]] } as Block;
        const { view } = editorOf(wrath, [isBeside ? { kind: 'row', items: [two, figure] } : two]);
        let at = 0;
        view.state.doc.descendants((node, pos) => void (node.text === 'Sing' && (at = pos + 2)));
        view.focus();
        view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, at)));
        toasts.list = [];
        const said = () => toasts.list.flatMap(({ message, more }) => [message, ...(more ?? [])]);
        return { wrath, view, at, said };
      }
      const [so, itIs] = ['So', 'it is'].map((text) => paragraph([words(text)]));
      const amongWords: Record<string, [Block[], string | null]> = {
        'an equation': [[equation], 'figures-equation-cannot-stand'],
        'a table': [[table], 'tables-cannot-stand'],
        'words with a table among them': [[so, table, itIs], 'tables-cannot-stand'],
        'a page break': [[pagebreak()], 'editor-copied-cannot-stand'],
        'two texts side by side': [[beside], 'editor-copied-cannot-stand'],
        'images that stand beside each other': [
          things['images that stand beside each other'][0],
          'editor-copied-cannot-stand',
        ],
        'words with an image among them': [[so, figure, itIs], null],
      };
      it.each(Object.entries(amongWords))(
        'has %s put into it only where that can stand there, and else the table is as it was, and that is said',
        async (_, [blocks, message]) => {
          const { view: from } = editorOf(project(), blocks);
          from.focus();
          from.dispatch(from.state.tr.setSelection(new AllSelection(from.state.doc)));
          const clipboard = copied(from);
          for (const isBeside of [false, true]) {
            const { view, said } = await cells(isBeside);
            const before = view.state.doc;
            await pasteAll(view, clipboard);
            expect(said()).toEqual(message ? [t(message)] : []);
            if (message) expect(view.state.doc.toJSON()).toEqual(before.toJSON());
            else expect(view.state.doc.textContent).toBe('SiSoit isngMenin');
            expect(view.state.doc.childCount).toBe(before.childCount);
          }
        },
      );

      it('has nothing dropped into it that cannot stand there, and what was dragged stands where it stood', async () => {
        const { wrath, view, at, said } = await cells();
        const { view: from } = editorOf(wrath, [so, equation, itIs]);
        const docs = () => [from, view].map(({ state }) => state.doc.toJSON());
        const before = docs();
        from.focus();
        const { doc, tr } = from.state;
        from.dispatch(tr.setSelection(TextSelection.create(doc, 2, doc.content.size - 2)));
        dragOver(from, from.dom.querySelector('p')!, view, at);
        expect(docs()).toEqual(before);
        expect(said()).toEqual([t('figures-equation-cannot-stand')]);
      });
    });

    it('is as it was where words with an equation among them are dragged onto it, and so is what was dragged', async () => {
      const [all] = things['words with an equation among them'];
      const drag = (from: EditorView, first: number, last: number, to: EditorView) => {
        from.focus();
        from.dispatch(
          from.state.tr.setSelection(TextSelection.create(from.state.doc, first, last)),
        );
        dragOver(from, from.dom.querySelector('p')!, to, 5);
      };
      const one = await sides('one');
      const other = editorOf(one.wrath, all);
      const docs = () => [other.view, one.view].map((view) => view.state.doc.toJSON());
      let before = docs();
      const { size } = other.view.state.doc.content;
      drag(other.view, 2, size - 2, one.view);
      expect(docs()).toEqual(before);
      // The same from the text that the two stand in.
      const { doc, tr } = one.view.state;
      one.view.dispatch(tr.insert(doc.content.size, other.view.state.doc.content));
      before = docs();
      drag(one.view, doc.content.size + 2, doc.content.size + size - 2, one.view);
      expect(docs()).toEqual(before);
      const said = t('figures-equation-cannot-stand');
      expect(one.comes().said.flat()).toEqual([said, said]);
      // Words alone go into it, and out of where they stood.
      drag(other.view, 2, 3, one.view);
      expect(one.wrath.blocksOf(other.id)).toHaveLength(3);
      expect(one.view.state.doc.child(0).textContent).toBe('SiongMenin');
      expect(one.comes().said.flat()).toHaveLength(2);
    });
  });
});
