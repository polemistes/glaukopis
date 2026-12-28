import { describe, expect, it } from 'vitest';
import type { Imported, ImportedSection } from '$lib/api/imported';
import { buildDocument } from './document';
import { depthsIn, makeImported, nameStyles, titleOf, type DepthMade } from './import';
import { Project } from './project.svelte';
import { inlineText, paragraph, readBody, readTitle } from './text';
import type { Block, Inline } from '$lib/api/text';
import { PROJECT } from './types';
import { growth } from '$lib/util/growth';

const t = (text: string, marks: Record<string, true> = {}): Inline => ({
  kind: 'text',
  text,
  marks,
});
const p = (...content: Inline[]): Block => paragraph(content);

function imported(sections: ImportedSection[], more: Partial<Imported> = {}): Imported {
  return {
    file: 'wrath.md',
    kind: 'Markdown',
    title: [t('Wrath and the '), t('hero', { em: true })],
    subtitle: null,
    authors: [],
    date: null,
    abstract: null,
    keywords: [],
    language: null,
    sections,
    styles: [],
    structured: false,
    remarks: [],
    counts: {
      parts: sections.filter((s) => s.level > 0).length,
      words: 0,
      notes: 0,
      figures: 0,
      tables: 0,
      equations: 0,
      cited: 0,
      notFound: 0,
      found: 0,
      foundMade: 0,
    },
    pictures: [],
    ...more,
  };
}

const section = (level: number, heading: string, ...blocks: Block[]): ImportedSection => ({
  level,
  heading: heading ? [t(heading)] : [],
  blocks,
});

/** A project begun, with one tree under it already. */
function begun(): Project {
  const project = new Project(null);
  project.begin('Book');
  project.addChild(PROJECT, { title: 'The first' });
  return project;
}

/** The branch of an element, as it is seen from it. */
function outline(project: Project, id: string): string[] {
  const tree = project.tree(id);
  return tree.sequence.map((id) => `${tree.depth.get(id)} ${project.node(id)?.title}`);
}

/** The trees under the project, by name. */
function trees(project: Project): string[] {
  return (project.tree().children.get(PROJECT) ?? []).map((id) => project.node(id)!.title);
}

describe('a document made into a branch', () => {
  it('comes before Boxes, which stands last, and so does what is made of a document that is read', () => {
    const project = begun();
    const boxes = project.addChild(PROJECT, { title: 'Boxes' })!;
    project.transact(() => project.yNodes.get(boxes)!.set('boxes', true));
    project.addChild(boxes, { title: 'Page number' });
    const read = imported([section(0, '', p(t('It opens.'))), section(1, 'One')]);
    const made = makeImported(project, PROJECT, read, 'Read')!;
    expect(trees(project)).toEqual(['The first', 'Read', 'Boxes']);
    // Its opening text goes to what stands before it where it is deleted and its text kept, and not into a box.
    expect(project.textGoesTo(made.top)).toBe(project.tree().children.get(PROJECT)![0]);
    project.addWords('Taken in', { under: PROJECT }, { name: 'Words' });
    makeImported(project, PROJECT, read, 'Itself', undefined, true);
    expect(trees(project)).toEqual(['The first', 'Read', 'Words', 'One', 'Boxes']);
  });

  it('has the title at the top and the headings as elements, in their order and depth', () => {
    const project = begun();
    const made = makeImported(
      project,
      PROJECT,
      imported(
        [
          section(0, '', p(t('Before the first heading.'))),
          section(1, 'One', p(t('Under one.'))),
          section(2, 'Within', p(t('Deeper.'))),
          section(3, 'Deepest'),
          section(2, 'Beside it'),
          section(1, 'Two', p(t('Under two.'))),
          // Deeper than can be: it stands one under what is before it.
          section(4, 'Too deep'),
        ],
        {
          subtitle: 'A study',
          authors: [
            { name: 'A. Scholar', affiliation: 'Oslo', role: 'author' },
            { name: ' ', role: 'author' },
          ],
          date: '2026-01-02',
          abstract: 'Short.',
          keywords: ['wrath', ' ', 'epic'],
          language: 'en-GB',
        },
      ),
    )!;

    expect(trees(project)).toEqual(['The first', 'Wrath and the hero']);
    // The abstract is an element, first under the top, set as the part `abstract`.
    expect(outline(project, made.top)).toEqual([
      '0 Wrath and the hero',
      '1 Abstract',
      '1 One',
      '2 Within',
      '3 Deepest',
      '2 Beside it',
      '1 Two',
      '2 Too deep',
    ]);
    expect(made.elements[0]).toBe(made.top);
    expect(project.node(made.elements[1])?.as).toBe('abstract');
    expect(readBody(project.fragment(made.elements[1], 'body')!)).toEqual([
      paragraph([{ kind: 'text', text: 'Short.', marks: {} }]),
    ]);
    expect(project.tree().parent.get(made.top)).toBe(PROJECT);
    // The marks of the title are those of the name of the top.
    expect(readTitle(project.fragment(made.top, 'title')!)).toEqual([
      { kind: 'text', text: 'Wrath and the ', marks: {} },
      { kind: 'text', text: 'hero', marks: { em: {} } },
    ]);
    expect(project.node(made.top)?.titleHtml).toBe('Wrath and the <em>hero</em>');
    expect(readBody(project.fragment(made.top, 'body')!)).toEqual([
      paragraph([{ kind: 'text', text: 'Before the first heading.', marks: {} }]),
    ]);
    expect(project.node(made.elements[3])?.words).toBe(1);
    expect(project.node(made.top)?.document).toEqual({
      subtitle: 'A study',
      contributors: [{ name: 'A. Scholar', affiliation: 'Oslo', role: 'author' }],
      date: '2026-01-02',
      keywords: ['wrath', 'epic'],
      language: 'en-GB',
    });

    // The way out gives the document that came in.
    const out = buildDocument(project, made.top);
    expect(inlineText(out.title)).toBe('Wrath and the hero');
    expect(
      out.sections.map((s) => `${s.level} ${s.heading ? inlineText(s.heading) : '—'}`),
    ).toEqual(['0 —', '1 One', '2 Within', '3 Deepest', '2 Beside it', '1 Two', '2 Too deep']);
    expect(out.subtitle).toBe('A study');
  });

  it('has the numberings of the numbers that stood in it, all in the same step', () => {
    const project = new Project(null);
    project.begin('A project');
    const numbered = p({ kind: 'place', numbering: 'pages', said: { number: '7' } }, t('Sing'));
    const pages = { id: 'pages', numbers: 'places' as const, name: 'Pages' };
    const read = imported([section(1, 'Song', numbered)], { numberings: [pages] });
    const made = makeImported(project, PROJECT, read)!;
    expect(project.node(made.top)?.numberings).toEqual([pages]);
    expect(project.blocksOf(made.elements[1])).toEqual([numbered]);
    project.undo();
    expect(project.node(made.top)).toBeUndefined();
  });

  it('is made under the element in view', () => {
    const project = begun();
    const chapter = project.addChild(PROJECT, { title: 'Chapter' })!;
    const made = makeImported(project, chapter, imported([section(1, 'One')]))!;
    expect(project.tree().parent.get(made.top)).toBe(chapter);
    expect(outline(project, chapter)).toEqual(['0 Chapter', '1 Wrath and the hero', '2 One']);
    expect(trees(project)).toEqual(['The first', 'Chapter']);
    // Under an element that is not there, nothing is made.
    expect(makeImported(project, 'nobody', imported([]))).toBeNull();
  });

  it('is the document itself, where that was made of the file: nothing of the same name stands under it', () => {
    const project = new Project(null);
    project.begin('Wrath and the hero', { name: 'Someone' });
    const text = [section(0, '', p(t('Before all.'))), section(1, 'One'), section(2, 'Deep')];
    const said = {
      abstract: 'In short.',
      authors: [{ name: 'Homer', role: 'author' as const }],
      language: 'el',
    };
    const made = makeImported(project, PROJECT, imported(text, said), undefined, undefined, true)!;
    expect(made.top).toBe(PROJECT);
    const names = (id: string) =>
      (project.tree().children.get(id) ?? []).map((child) => project.node(child)!.title);
    expect(names(PROJECT).slice(1)).toEqual(['One']);
    expect(project.node(made.elements[1])?.as).toBe('abstract');
    expect(names(made.elements[2])).toEqual(['Deep']);
    expect(readBody(project.fragment(PROJECT, 'body')!)).toEqual([p(t('Before all.'))]);
    expect(inlineText(readTitle(project.fragment(PROJECT, 'title')!))).toBe('Wrath and the hero');
    const { settings } = project.documentOf(PROJECT);
    expect([settings.language, settings.contributors?.map((c) => c.name)]).toEqual([
      'el',
      ['Homer'],
    ]);
  });

  it('is taken back by undo as one, and made again by redo', () => {
    const project = begun();
    project.undoManager.clear();
    const made = makeImported(
      project,
      PROJECT,
      imported([section(1, 'One', p(t('Under one.'))), section(1, 'Two')]),
    )!;
    expect(trees(project)).toEqual(['The first', 'Wrath and the hero']);
    expect(project.nodes.size).toBe(5);
    expect(project.undoManager.undoStack).toHaveLength(1);

    project.undo();
    expect(trees(project)).toEqual(['The first']);
    expect(project.nodes.size).toBe(2);
    expect(project.canUndo).toBe(false);

    project.redo();
    expect(outline(project, made.top)).toEqual(['0 Wrath and the hero', '1 One', '1 Two']);
    expect(readBody(project.fragment(made.elements[1], 'body')!)).toHaveLength(1);
  });

  it('has the title it is given, where that is another', () => {
    const project = begun();
    const document = imported([]);
    expect(titleOf(document)).toBe('Wrath and the hero');
    const made = makeImported(project, PROJECT, document, '  The anger of   Achilles ')!;
    expect(project.node(made.top)?.title).toBe('The anger of Achilles');
    expect(project.node(made.top)?.titleHtml).toBe('The anger of Achilles');
    // A document without parts is one element.
    expect(outline(project, made.top)).toEqual(['0 The anger of Achilles']);
    expect(made.elements).toEqual([made.top]);
  });

  it('gives what stands by itself ids, and tells what is cited', () => {
    const project = begun();
    const made = makeImported(
      project,
      PROJECT,
      imported([
        section(
          1,
          'One',
          p(
            t('As '),
            { kind: 'citation', items: [{ id: 'r1', locator: '73' }], mode: 'normal' },
            {
              kind: 'footnote',
              content: [{ kind: 'citation', items: [{ id: 'r2' }, { id: 'r1' }], mode: 'normal' }],
            },
          ),
          { kind: 'equation', id: '', tex: 'x' },
          {
            kind: 'figure',
            id: '',
            file: 'a'.repeat(64),
            extension: 'png',
            name: 'shield.png',
            alt: '',
            width: 50,
          },
          paragraph([t('The shield')], 'caption'),
        ),
      ]),
    )!;
    expect(made.cited).toEqual(['r1', 'r2']);
    const node = project.node(made.elements[1])!;
    expect(node.cited).toEqual(['r1', 'r2']);
    expect(node.notes).toBe(1);
    expect(node.set.map((s) => s.kind)).toEqual(['equation', 'figure']);
    expect(node.set.every((s) => /^[0-9A-Za-z]{12}$/.test(s.id))).toBe(true);
    expect(project.usedPictures(made.top)).toEqual([
      { hash: 'a'.repeat(64), extension: 'png', name: 'shield.png' },
    ]);
  });

  it('takes a long document in without standing still for long', () => {
    // 2000 paragraphs under 60 headings, every tenth with a note and a citation.
    const words =
      'Sing, goddess, the wrath of Achilles son of Peleus, the accursed wrath which brought countless sorrows upon the Achaeans, and sent down to Hades many valiant souls of warriors. ';
    // Under `headings` headings, a third of them with 34 paragraphs, the rest with 33.
    let paragraphs = 0;
    const long = (headings: number) => {
      const sections: ImportedSection[] = [];
      for (let h = 0; h < headings; h++) {
        const blocks: Block[] = [];
        const here = h < headings / 3 ? 34 : 33;
        for (let i = 0; i < here; i++) {
          const content: Inline[] = [t(words.repeat(3)), t('Emphasised.', { em: true })];
          if (paragraphs % 10 === 0) {
            content.push(
              { kind: 'citation', items: [{ id: `r${h}`, locator: String(i) }], mode: 'normal' },
              { kind: 'footnote', content: [t(words)] },
            );
          }
          blocks.push(p(...content));
          paragraphs++;
        }
        sections.push(section(h % 6 === 0 ? 1 : h % 3 === 0 ? 3 : 2, `Part ${h + 1}`, ...blocks));
      }
      return sections;
    };
    const sections = long(60);
    expect(paragraphs).toBe(2000);

    const project = begun();
    const updates: number[] = [];
    project.doc.on('update', (update: Uint8Array) => updates.push(update.length));
    const made = makeImported(project, PROJECT, imported(sections))!;

    expect(made.elements).toHaveLength(61);
    // One transaction: one change to be saved, and one step of undo.
    expect(updates).toHaveLength(1);
    expect(project.undoManager.undoStack.length).toBeLessThanOrEqual(2);
    const counted = project
      .tree(made.top)
      .sequence.reduce((n, id) => n + project.node(id)!.words, 0);
    expect(counted).toBe(2000 * (3 * 29 + 1) + 200 * 29);
    console.info(
      `a document of 2000 paragraphs under 60 headings: ${Math.round(updates[0] / 1024)} kB`,
    );
    // Four times as long a document takes about four times as long, not sixteen.
    expect(
      growth((n) => makeImported(begun(), PROJECT, imported(long(n))), 15, { times: 3 }),
    ).toBeLessThan(8);

    const undone = performance.now();
    project.undo();
    expect(trees(project)).toEqual(['The first']);
    console.info(`taken back in ${Math.round(performance.now() - undone)} ms`);
  });
});

describe('the styles found in a PDF, named by the writer', () => {
  const styled = (style: number | string, text: string, more = 0): Block =>
    paragraph([t(text)], typeof style === 'number' ? `style:${style}` : style, more);
  const found = (id: number) => ({
    id,
    family: 'Bembo',
    italic: false,
    bold: false,
    size: 0.8,
    indent: false,
    kept: false,
    sample: 'A note at the foot',
    count: 4,
    pages: 4,
  });
  const names = (blocks: Block[]) =>
    blocks.map((b) => (b.kind === 'paragraph' ? `${b.name} ${inlineText(b.content)}` : b.kind));

  it('become the kinds given them wherever paragraphs stand, and text where none was given', () => {
    const named = nameStyles(
      imported(
        [
          section(0, '', styled(1, 'Before'), styled('quote', 'A quotation as it was')),
          section(
            1,
            'One',
            styled(2, 'Indented', 1),
            { kind: 'parallel', left: [styled(1, 'Left')], right: [styled(3, 'Right')] },
            { kind: 'row', items: [styled(2, 'In a row')] },
            {
              kind: 'table',
              id: 'tab',
              rows: [
                [{ content: [styled(1, 'In a cell')], colspan: 1, rowspan: 1, header: false }],
              ],
              width: 0,
            },
          ),
        ],
        { styles: [found(1), found(2), found(3)] },
      ),
      new Map([
        [1, 'quote'],
        [2, 'own-kind'],
      ]),
    );

    expect(named.styles).toEqual([]);
    expect(names(named.sections[0].blocks)).toEqual([
      'quote Before',
      'quote A quotation as it was',
    ]);
    const [indented, parallel, row, table] = named.sections[1].blocks;
    expect(indented).toEqual(paragraph([t('Indented')], 'own-kind', 1));
    expect(parallel.kind === 'parallel' && names([...parallel.left, ...parallel.right])).toEqual([
      'quote Left',
      'text Right',
    ]);
    expect(row.kind === 'row' && names(row.items)).toEqual(['own-kind In a row']);
    expect(table.kind === 'table' && names(table.rows[0][0].content)).toEqual(['quote In a cell']);
  });

  it('make the kinds of the writer’s own named for them, once for each name, in the project', () => {
    const project = begun();
    const apparatus = project.createPassageKind({
      name: 'Apparatus',
      family: 'paragraph',
      basedOn: 'quote',
    })!;
    const made = makeImported(
      project,
      PROJECT,
      imported(
        [
          section(1, 'One', styled(1, 'Quoted'), styled(2, 'At the foot'), styled(3, 'Also')),
          section(1, 'Two', styled(4, 'Variants'), styled(5, 'Nameless'), styled(6, 'Unsaid')),
        ],
        { styles: [1, 2, 3, 4, 5, 6].map(found) },
      ),
      undefined,
      new Map([
        [1, { kind: 'quote' }],
        [2, { own: 'Foot notes' }],
        [3, { own: '  foot   notes ' }],
        [4, { own: 'apparatus' }],
        [5, { own: '   ' }],
      ]),
    )!;

    const own = project.passageKinds;
    expect(own.map((k) => k.name)).toEqual(['Apparatus', 'Foot notes']);
    const feet = own[1];
    expect(feet).toMatchObject({ family: 'paragraph', basedOn: 'text' });
    expect(names(readBody(project.fragment(made.elements[1], 'body')!, own))).toEqual([
      'quote Quoted',
      `${feet.id} At the foot`,
      `${feet.id} Also`,
    ]);
    expect(names(readBody(project.fragment(made.elements[2], 'body')!, own))).toEqual([
      `${apparatus} Variants`,
      'text Nameless',
      'text Unsaid',
    ]);
  });

  it('are text where nothing is said of them', () => {
    const project = begun();
    const made = makeImported(
      project,
      PROJECT,
      imported([section(0, '', styled(1, 'Small'), styled('text', 'Body'))], {
        styles: [found(1)],
      }),
    )!;
    expect(project.passageKinds).toEqual([]);
    expect(names(readBody(project.fragment(made.top, 'body')!))).toEqual([
      'text Small',
      'text Body',
    ]);
  });
});

describe('what the headings of each depth become', () => {
  const read = imported([
    section(1, 'The shore'),
    section(2, 'The sea', p(t('Wide.'))),
    section(3, 'Ebb', p(t('Out.'))),
    section(3, 'Flow', p(t('In.'))),
    section(2, 'The town'),
  ]);
  const made = (depths: DepthMade[]) => {
    const project = new Project(null);
    project.begin('Book');
    makeImported(project, PROJECT, read, 'Book', undefined, true, depths);
    return project.tree().sequence.map((id) => {
      const { title, as } = project.node(id)!;
      const text = project
        .blocksOf(id)
        .map((b) => (b.kind === 'paragraph' ? inlineText(b.content) : ''))
        .filter(Boolean);
      return [project.pathTo(id).length - 1, title, as, ...text];
    });
  };

  it('is as they stand where nothing is said, and else what they are set as', () => {
    expect(depthsIn(read)).toBe(3);
    expect(made([{ as: null }, { as: 'scene' }])).toEqual([
      [0, 'Book', null],
      [1, 'The shore', null],
      [2, 'The sea', 'scene', 'Wide.'],
      [3, 'Ebb', null, 'Out.'],
      [3, 'Flow', null, 'In.'],
      [2, 'The town', 'scene'],
    ]);
  });

  it('is a paragraph of the text before it where it is of no level, and what is deeper moves out', () => {
    expect(made([{ as: null }, { as: null }, 'none'])).toEqual([
      [0, 'Book', null],
      [1, 'The shore', null],
      [2, 'The sea', null, 'Wide.', 'Ebb', 'Out.', 'Flow', 'In.'],
      [2, 'The town', null],
    ]);
    expect(made([{ as: null }, 'none'])).toEqual([
      [0, 'Book', null],
      [1, 'The shore', null, 'The sea', 'Wide.'],
      [2, 'Ebb', null, 'Out.'],
      [2, 'Flow', null, 'In.', 'The town'],
    ]);
    // What was read is as it was.
    expect(read.sections[1].blocks).toHaveLength(1);
  });
});
