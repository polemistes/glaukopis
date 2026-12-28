import { EditorState, NodeSelection, TextSelection } from 'prosemirror-state';
import { EditorView } from 'prosemirror-view';
import { prosemirrorToYXmlFragment } from 'y-prosemirror';
import { afterEach, describe, expect, it } from 'vitest';
import { insertEquation, insertFigure, insertMath } from '$lib/editor/base/commands';
import { t } from '$lib/i18n';
import { widthFor } from '$lib/project/model/picture-width';
import { bodySchema } from '$lib/project/model/schema';
import { buildDocument } from '$lib/project/model/document';
import { blocksHtml } from './html';
import { Project } from '$lib/project/model/project.svelte';
import { bodyFacts, paragraph, readBody } from '$lib/project/model/text';
import { PROJECT } from '$lib/project/model/types';
import { toasts } from '$lib/ui/toast.svelte';
import { sanitise } from './math.svelte';

const HASH = 'a'.repeat(64);
const picture = { hash: HASH, extension: 'png', name: 'vase.png', width: 480 };

let view: EditorView | undefined;

function editor(text = ''): EditorView {
  const place = document.body.appendChild(document.createElement('div'));
  const { paragraph } = bodySchema.nodes;
  const doc = bodySchema.node('doc', null, [
    paragraph.create(null, text ? bodySchema.text(text) : undefined),
  ]);
  view = new EditorView(place, { state: EditorState.create({ schema: bodySchema, doc }) });
  return view;
}

const shape = (v: EditorView) => {
  const out: string[] = [];
  v.state.doc.forEach((n) =>
    out.push(n.type.name === 'paragraph' ? `p:${n.textContent}` : n.type.name),
  );
  return out.join(' ');
};

afterEach(() => {
  view?.destroy();
  view = undefined;
  document.body.innerHTML = '';
});

describe('figures and formulas in the text', () => {
  it('a formula takes what is selected, and is left selected', () => {
    const v = editor('where x_i holds');
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 7, 10)));
    expect(insertMath(v.state, v.dispatch)).toBe(true);
    const node = v.state.doc.nodeAt(7)!;
    expect(node.type.name).toBe('math');
    expect(node.attrs.tex).toBe('x_i');
    expect(v.state.selection instanceof NodeSelection).toBe(true);
    expect(v.state.doc.textContent).toBe('where  holds');
  });

  it('an equation stands after the paragraph, or in its place when that is empty', () => {
    const v = editor('Some text');
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 4)));
    expect(insertEquation(v.state, v.dispatch)).toBe(true);
    expect(shape(v)).toBe('p:Some text equation');
    expect((v.state.selection as NodeSelection).node.type.name).toBe('equation');

    const w = editor();
    insertEquation(w.state, w.dispatch);
    expect(shape(w)).toBe('equation');
    w.destroy();
  });

  it('an equation has no place in one of two texts side by side, which is said', () => {
    toasts.list = [];
    const v = editor();
    const { paragraph, parallel, parallel_side } = bodySchema.nodes;
    const side = () => parallel_side.create(null, paragraph.create());
    v.dispatch(v.state.tr.replaceWith(0, 2, parallel.create(null, [side(), side()])));
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, 3)));
    const { doc } = v.state;
    expect(insertEquation(v.state, v.dispatch)).toBe(false);
    expect(v.state.doc).toBe(doc);
    expect(toasts.list.map(({ message }) => message)).toEqual([t('figures-equation-cannot-stand')]);
  });

  it('a figure is put in without a caption where the document says nothing of them, and the writing goes on after it', () => {
    const v = editor('Before');
    insertFigure(picture)(v.state, v.dispatch);
    expect(shape(v)).toBe('p:Before figure p:');
    expect(v.state.selection.$from.index(0)).toBe(2);
  });

  it('several that are put in one after the other stand after each other, and not among the paragraphs', () => {
    const paragraphs = ['One', 'Two', 'Three'].map((words) =>
      bodySchema.nodes.paragraph.create(null, bodySchema.text(words)),
    );
    const three = () => {
      const v = editor();
      v.updateState(EditorState.create({ doc: bodySchema.node('doc', null, paragraphs) }));
      return v;
    };
    // Dropped in the space between two: the first says where, and the rest go after it.
    const v = three();
    insertFigure(picture, 5)(v.state, v.dispatch);
    insertFigure(picture)(v.state, v.dispatch);
    insertFigure(picture)(v.state, v.dispatch);
    expect(shape(v)).toBe('p:One figure figure figure p:Two p:Three');
    v.dispatch(v.state.tr.insertText('And '));
    expect(shape(v)).toBe('p:One figure figure figure p:And Two p:Three');
    // Where the cursor stands at the start of a paragraph after another, what is put in goes after that.
    v.dispatch(v.state.tr.setSelection(TextSelection.atEnd(v.state.doc)));
    v.dispatch(
      v.state.tr.setSelection(TextSelection.create(v.state.doc, v.state.selection.$from.start())),
    );
    insertFigure(picture)(v.state, v.dispatch);
    expect(shape(v)).toBe('p:One figure figure figure p:And Two p:Three figure p:');
    v.destroy();
  });

  it('a picture is set as wide as suits what it holds', () => {
    expect(widthFor({ ...picture, width: 480 })).toBe(50);
    expect(widthFor({ ...picture, width: 100 })).toBe(25);
    expect(widthFor({ ...picture, width: 4000 })).toBe(100);
    expect(widthFor({ ...picture, width: null })).toBe(100);
    expect(widthFor({ ...picture, extension: 'svg', width: null })).toBe(60);
  });

  it('is read from the project, shown, and part of the document', () => {
    const p = new Project(null);
    p.begin('Wrath');
    const a = p.addChild(PROJECT, { title: 'A' })!;
    const { paragraph, math, equation, figure, citation } = bodySchema.nodes;
    const doc = bodySchema.node('doc', null, [
      paragraph.create(null, [bodySchema.text('Where '), math.create({ tex: 'x_i' })]),
      equation.create({ tex: 'a = b' }),
      equation.create({ tex: '  ' }),
      figure.create({ file: HASH, extension: 'png', name: 'vase.png', width: 50, alt: 'A "vase"' }),
      paragraph.create({ kind: 'caption' }, [
        bodySchema.text('A vase, after '),
        citation.create({ items: [{ id: 'r1' }] }),
      ]),
    ]);
    p.transact(() => prosemirrorToYXmlFragment(doc, p.fragment(a, 'body')!));

    const blocks = readBody(p.fragment(a, 'body')!);
    expect(blocks.map((b) => b.kind)).toEqual(['paragraph', 'equation', 'figure', 'paragraph']);
    expect(blocks[1]).toEqual({ kind: 'equation', id: '', tex: 'a = b' });
    expect(blocks[2]).toMatchObject({
      kind: 'figure',
      file: HASH,
      extension: 'png',
      name: 'vase.png',
      alt: 'A "vase"',
      width: 50,
    });

    const facts = bodyFacts(blocks);
    expect(facts.cited).toEqual(['r1']);
    expect(facts.empty).toBe(false);
    // "Where", the formula, and the caption.
    expect(facts.words).toBe(2 + 3);
    expect(bodyFacts(readBody(undefined)).empty).toBe(true);
    expect(p.node(a)?.cited).toEqual(['r1']);

    const html = blocksHtml(blocks);
    expect(html).toContain('<span class="math" data-math="x_i">x_i</span>');
    expect(html).toContain('<div class="equation"');
    expect(html).toContain(`<img data-picture="${HASH}.png" alt="A &quot;vase&quot;"`);
    expect(html).toContain('style="width: 50%"');
    expect(html).toMatch(/<\/figure><p[^>]* data-kind="caption"[^>]*>A vase, after /);

    const sections = buildDocument(p, PROJECT).sections;
    expect(sections[0].blocks.map((b) => b.kind)).toEqual([
      'paragraph',
      'equation',
      'figure',
      'paragraph',
    ]);
  });

  it('a picture that is not named as pictures are is not asked for', () => {
    const html = blocksHtml([
      {
        kind: 'figure',
        id: '',
        file: '../../etc/passwd',
        extension: 'png',
        name: '',
        alt: '',
        width: 400,
      },
    ]);
    expect(html).not.toContain('<img');
    expect(html).toContain('width: 100%');
  });

  it('a picture is put at the end of an element it is dropped on', () => {
    const p = new Project(null);
    p.begin('Wrath');
    const a = p.addChild(PROJECT, { title: 'A', body: 'Text.' })!;
    p.checkpoint();
    p.addFigure(
      a,
      {
        ...picture,
        alt: 'A vase',
      },
      50,
      paragraph([{ kind: 'text', text: 'Figure', marks: {} }], 'caption'),
    );
    p.checkpoint();
    const blocks = readBody(p.fragment(a, 'body')!);
    expect(blocks.map((b) => (b.kind === 'paragraph' ? b.name : b.kind))).toEqual([
      'text',
      'figure',
      'caption',
    ]);
    // It begins with what its image shows; it can be pointed to.
    expect(blocks[1]).toMatchObject({
      file: HASH,
      width: 50,
      alt: 'A vase',
    });
    expect(blocks[1].kind === 'figure' && blocks[1].id).toMatch(/^[0-9A-Za-z]{12}$/);
    p.undo();
    expect(readBody(p.fragment(a, 'body')!).map((b) => b.kind)).toEqual(['paragraph']);
  });
});

describe('mathematics as it is shown', () => {
  it('is mathematics, and nothing else', () => {
    const clean = sanitise(
      '<math display="block" xmlns="http://www.w3.org/1998/Math/MathML" onclick="alert(1)"><semantics><mrow>' +
        '<msup><mi>a</mi><mn>2</mn></msup><mo stretchy="false" onmouseover="x()">(</mo>' +
        '<mtext mathvariant="normal">&lt;b&gt;</mtext><script>alert(1)</script>' +
        '<a href="javascript:alert(1)"><mi>x</mi></a><mi href="javascript:alert(1)" style="color:red">y</mi>' +
        '</mrow><annotation encoding="application/x-tex">a^2</annotation></semantics></math>',
    )!;
    expect(clean).toContain('<msup><mi>a</mi><mn>2</mn></msup>');
    expect(clean).toContain('display="block"');
    expect(clean).toContain('<mo stretchy="false">(</mo>');
    expect(clean).toContain('&lt;b&gt;');
    expect(clean).not.toMatch(/script|onclick|onmouseover|href|style|annotation|alert|<a\b/);
    expect(clean).toContain('<mi>y</mi>');
    expect(sanitise('<p>no mathematics</p>')).toBeNull();
  });
});
