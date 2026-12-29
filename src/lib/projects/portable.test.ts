import { describe, expect, it } from 'vitest';
import { canPaste, clipboard, copyElements, pasteElements } from '$lib/project/clipboard.svelte';
import { sendElements } from '$lib/project/elements';
import { writeBody } from '$lib/project/model/blocks';
import { designNow } from '$lib/document/held-choices';
import { levelsAt } from '$lib/document/levels';
import { cleanType } from '$lib/project/model/changing/held-types';
import { kindsAt } from '$lib/project/model/document-kinds';
import { makeOwnPart } from '$lib/project/own-part.svelte';
import { makePortable, portable, portableWhole } from './portable';
import { Project } from '$lib/project/model/project.svelte';
import { bodyFacts, linemark, paragraph } from '$lib/project/model/text';
import type { Block, Inline } from '$lib/api/text';
import { PROJECT, type RefRecord } from '$lib/project/model/types';

const HASH = 'b'.repeat(64);

const t = (text: string, marks: Record<string, Record<string, unknown>> = {}): Inline => ({
  kind: 'text',
  text,
  marks,
});
const para = (...content: Inline[]): Block => paragraph(content);

/** A project begun, with its own element at the top, named so. */
function project(name: string) {
  const p = new Project(null);
  p.begin(name);
  return { p, root: PROJECT };
}

function write(p: Project, id: string, blocks: Block[]) {
  p.transact(() => writeBody(p.fragment(id, 'body')!, blocks));
}

/** Has an element be of a type with a design. */
function typed(p: Project, id: string, design: Record<string, unknown>) {
  p.setDocument(id, { template: 'article' });
  p.holdType(id, { type: cleanType({ id: 'article' })!, design });
}

/** The equations, the images and the tables of a text, by their ids. */
const things = (blocks: Block[]) =>
  blocks.flatMap((one) =>
    one.kind === 'figure' || one.kind === 'equation' || one.kind === 'table' ? [one.id] : [],
  );

/** A text with much in it: notes, citations, formulas, figures, tables, verse, kinds. */
function text(own: { passage: string; words: string }, pointsTo: string): Block[] {
  return [
    para(
      t('The wrath of '),
      t('Achilles', { em: {} }),
      t(', '),
      t('μῆνις', { kind: { name: 'foreign', lang: 'grc' } }),
      t(', '),
      t('a word', { kind: { name: own.words, lang: '' } }),
      { kind: 'break' },
      { kind: 'math', tex: 'x^2' },
      t(' as '),
      { kind: 'citation', items: [{ id: 'r1', locator: '73' }], mode: 'normal' },
      t(' says; see '),
      { kind: 'crossref', target: pointsTo, form: 'name' },
      t(' and '),
      { kind: 'crossref', target: 'f1', form: 'number' },
      { kind: 'field', says: 'count', written: 'i', id: 'c1' },
      {
        kind: 'field',
        says: 'name',
        of: 'chapter',
        marks: { em: true, kind: { name: own.words, lang: '' } },
      },
      {
        kind: 'footnote',
        content: [
          t('So the scholia, '),
          { kind: 'citation', items: [{ id: 'r1' }], mode: 'intext' },
        ],
      },
    ),
    paragraph([t('In a kind of my own.')], own.passage),
    paragraph([t('Sing, goddess.')], 'epigraph'),
    { kind: 'equation', id: 'e1', tex: 'a^2 + b^2 = c^2' },
    paragraph([t('Nurse')], 'speaker', { indent: 0, numberings: { L: { from: true } } }),
    paragraph([linemark({ number: '1' }), t('If only the Argo')], 'line', {
      indent: 1,
      numberings: { L: { after: false } },
    }),
    paragraph([t('If only.')], 'dialogue'),
    {
      kind: 'figure',
      id: 'f1',
      file: HASH,
      extension: 'png',
      name: 'shield.png',
      alt: 'A shield',
      width: 50,
    },
    paragraph(
      [t('The shield, '), t('in words', { kind: { name: own.words, lang: '' } })],
      'caption',
    ),
    paragraph([t('Forms')], 'table-caption'),
    {
      kind: 'table',
      id: 't1',
      rows: [
        [
          { content: [para(t('Form'))], colspan: 1, rowspan: 1, header: true },
          { content: [para(t('Where'))], colspan: 1, rowspan: 1, header: true },
        ],
        [
          { content: [para(t('mênis', { em: {} }))], colspan: 1, rowspan: 1, header: false },
          { content: [para(t('Iliad 1.1'))], colspan: 1, rowspan: 1, header: false },
        ],
      ],
      width: 0,
    },
  ];
}

const REF: RefRecord = {
  id: 'r1',
  key: 'nagy1979',
  type: 'book',
  fields: { title: 'The Best of the Achaeans' },
  names: { author: [{ family: 'Nagy', given: 'Gregory' }] },
  modified: '2026-10-01T00:00:00Z',
  authors: 'Nagy',
  year: '1979',
  title: 'The Best of the Achaeans',
  container: '',
};

/** A project with a branch to be carried: A, with A1 and A2 under it, linked, of kinds of its own. */
function source() {
  const s = project('Iliad');
  const { p, root } = s;
  p.setMe({ id: 'robert', name: 'Robert' });
  const character = p.createKind({ name: 'Character', colour: 'red', template: '', begins: '' })!;
  const passage = p.createPassageKind({
    name: 'Lament',
    family: 'paragraph',
    basedOn: 'quote',
  })!;
  const words = p.createPassageKind({
    name: 'Epithet',
    family: 'words',
    basedOn: '',
  })!;
  const outside = p.addChild(root, { title: 'Outside' })!;
  const a = p.addChild(root, { title: 'Wrath' })!;
  const a1 = p.addChild(a, { title: 'Achilles' })!;
  const a2 = p.addChild(a, { title: 'Agamemnon' })!;
  p.setKind([a1, a2], character);
  p.setStatus([a], 'draft');
  p.setCollapsed(a, true);
  p.setWhen(a2, { start: { after: a1 } });
  p.putReference(REF);
  write(p, a, text({ passage, words }, a1));
  write(p, a1, [para(t('Points outside: '), { kind: 'crossref', target: outside, form: 'full' })]);
  p.addLink(a1, a2);
  p.addLink(a1, outside);
  p.comment(a, null, 'Is this right?');
  return { ...s, a, a1, a2, outside, character, passage, words };
}

/** The elements under an element, by name, with all under them. */
function branch(p: Project, id: string): string[] {
  const tree = p.tree();
  const out: string[] = [];
  const visit = (at: string, depth: number) => {
    out.push(`${'-'.repeat(depth)}${p.node(at)!.title}`);
    for (const c of tree.children.get(at) ?? []) visit(c, depth + 1);
  };
  visit(id, 0);
  return out;
}

describe('where elements carried are made', () => {
  /** A project with three elements at its top, A, B and C, and the names of what stands there. */
  function three() {
    const { p, root } = project('Here');
    const [a, b, c] = ['A', 'B', 'C'].map((title) => p.addChild(root, { title })!);
    const names = () => (p.tree().children.get(root) ?? []).map((id) => p.node(id)!.title);
    return { p, root, a, b, c, names };
  }

  /** Two elements to carry, named so. */
  function carried(...names: string[]) {
    const from = project('There');
    const ids = names.map((title) => from.p.addChild(from.root, { title })!);
    return portable(from.p, ids);
  }

  it('are made at the end of what is under the element, in their order', () => {
    const { p, root, names } = three();
    const made = makePortable(p, carried('X', 'Y'), { under: root });
    expect(made).toHaveLength(2);
    expect(names()).toEqual(['A', 'B', 'C', 'X', 'Y']);
  });

  it('are made before the one given, in their order', () => {
    const { p, root, b, names } = three();
    makePortable(p, carried('X', 'Y'), { under: root, before: b });
    expect(names()).toEqual(['A', 'X', 'Y', 'B', 'C']);
  });

  it('before the first, they stand first', () => {
    const { p, root, a, names } = three();
    makePortable(p, carried('X'), { under: root, before: a });
    expect(names()).toEqual(['X', 'A', 'B', 'C']);
  });

  it('at the end where the one given is not under the element', () => {
    const { p, root, a, names } = three();
    const under = p.addChild(a)!;
    makePortable(p, carried('X'), { under: root, before: under });
    expect(names()).toEqual(['A', 'B', 'C', 'X']);
  });
});

describe('elements to another project', () => {
  it('are made there as they were, with new ids, and nothing of where they came from', () => {
    const s = source();
    const d = project('Book');
    const carried = portable(s.p, [s.a]);
    // Taken once, it is free of the project it came from.
    expect(JSON.parse(JSON.stringify(carried))).toEqual(carried);

    const [a] = makePortable(d.p, carried, { under: d.root });
    expect(branch(d.p, d.root)).toEqual(['Book', '-Wrath', '--Achilles', '--Agamemnon']);
    expect(a).not.toBe(s.a);
    const there = d.p.node(a)!;
    expect(there.origin).toBeNull();
    expect(there.status).toBe('draft');
    expect(there.collapsed).toBe(true);
    expect(there.pos).toBeNull();
    expect(there.words).toBe(s.p.node(s.a)!.words);
    expect(there.notes).toBe(1);
    expect(there.cited).toEqual(['r1']);

    // The text reads back as it was, the kinds being of the same ids.
    const [a1, a2] = d.p.tree().children.get(a)!;
    const text = d.p.blocksOf(a);
    const point = (p: Project, id: string) =>
      p
        .node(id)!
        .set.reduce(
          (all, one, i) => all.replaceAll(`"${one.id}"`, `"thing ${i}"`),
          JSON.stringify(p.blocksOf(id)).replaceAll(s.a1, 'A1').replaceAll(a1, 'A1'),
        );
    expect(point(d.p, a)).toEqual(point(s.p, s.a));
    // Words that point to what came with them point to it there, and to what did not as before.
    expect(JSON.stringify(text)).toContain(`"target":"${a1}"`);
    expect(JSON.stringify(d.p.blocksOf(a1))).toContain(`"target":"${s.outside}"`);
    // An image, an equation and a table are others than those that they were copied from, and are pointed to as those were.
    const [equation, image, table] = things(text);
    expect(things(s.p.blocksOf(s.a))).toEqual(['e1', 'f1', 't1']);
    expect(new Set([equation, image, table, 'e1', 'f1', 't1']).size).toBe(6);
    expect(JSON.stringify(text)).toContain(`"target":"${image}"`);
    // So with a time.
    expect(d.p.node(a2)!.when).toEqual({ start: { after: a1 } });

    // The link between them, not the one to what stayed behind; and no comment.
    expect(d.p.links.map((l) => [l.from, l.to])).toEqual([[a1, a2]]);
    expect(d.p.comments.size).toBe(0);

    // The kinds they use, added with the ids they had.
    expect(d.p.kinds.map((k) => [k.id, k.name, k.colour])).toEqual([
      [s.character, 'Character', 'red'],
    ]);
    expect(d.p.node(a1)!.kind).toBe(s.character);
    expect(d.p.passageKinds.map((k) => [k.id, k.name, k.family, k.basedOn])).toEqual([
      [s.passage, 'Lament', 'paragraph', 'quote'],
      [s.words, 'Epithet', 'words', ''],
    ]);
    // The reference is kept in the project.
    expect(d.p.refs.get('r1')?.key).toBe('nagy1979');

    // Made again, the kinds of the same ids are used, not added again.
    makePortable(d.p, carried, { under: d.root });
    expect(d.p.kinds).toHaveLength(1);
    expect(d.p.passageKinds).toHaveLength(2);
    expect(branch(d.p, d.root)).toHaveLength(7);

    // Where the first stands is said; the rest stand below it. Under nothing, nothing is made.
    const twice = makePortable(d.p, portable(s.p, [s.a1, s.a2]), {
      under: d.root,
      pos: { x: 100.4, y: 20 },
    });
    expect(twice.map((id) => d.p.node(id)!.pos)).toEqual([
      { x: 100, y: 20 },
      { x: 100, y: 80 },
    ]);
    expect(makePortable(d.p, carried, { under: 'nobody' })).toEqual([]);
    // The project itself is never carried.
    expect(portable(s.p, [PROJECT]).elements).toEqual([]);
  });

  it('name each other in their times and as lanes of a timeline as they did, here and in a copy in the same document', () => {
    const { p, root } = project('Iliad');
    const hero = p.createKind({ name: 'Hero', colour: 'teal', template: '' })!;
    const war = p.addChild(root, { title: 'The war' })!;
    const [ships, duel] = [p.addChild(war, { title: 'Ships' })!, p.addChild(war)!];
    p.setKind([duel], hero);
    p.setWhen(duel, { start: { after: ships }, end: { before: root } });
    p.setTimeline(war, {
      lanes: [{ element: ships, each: true }, { element: root }, { kind: hero }],
    });
    const d = project('Lectures');
    const known = d.p.createKind({ name: 'hero', colour: 'ochre', template: '' })!;
    const all: [Project, string, string][] = [
      [p, p.copy([war], root)[0], hero],
      [d.p, makePortable(d.p, portable(p, [war]), { under: d.root })[0], known],
    ];
    for (const [there, made, kind] of all) {
      const [first, second] = there.tree().children.get(made)!;
      expect(there.node(second)!.when).toEqual({ start: { after: first }, end: { before: root } });
      expect(there.node(made)!.timeline.lanes).toEqual([
        { element: first, each: true },
        { element: root },
        { kind },
      ]);
    }
  });

  it('have counts and targets of their own there, however often they come, and point each to its own', () => {
    const { p, root } = project('Iliad');
    const a = p.addChild(root, { title: 'A' })!;
    const wrath = t('wrath', { target: { id: 'w1' } });
    const to = (target: string): Inline => ({ kind: 'crossref', target, form: 'page' });
    write(p, a, [para({ kind: 'field', says: 'count', id: 'c1' }, wrath, to('w1'), to('c1'))]);
    const vase = { hash: HASH, extension: 'png', name: '' };
    const b = p.addPicture(vase, { under: a }, { name: 'B' });
    const [image] = things(p.blocksOf(b));
    p.adjust(b, { on: 'box', box: 'b1', drawn: true, said: { carries: { figure: image } } });
    const d = project('Lectures');
    const carried = portable(p, [a]);
    const all = [1, 2].flatMap(() => {
      const [made] = makePortable(d.p, carried, { under: d.root });
      const { set, targets } = d.p.node(made)!;
      const [count, target] = [set[0].id, targets[0].id];
      expect(bodyFacts(d.p.blocksOf(made)).pointed).toEqual([target, count]);
      const [under] = d.p.tree().children.get(made)!;
      const [shown] = things(d.p.blocksOf(under));
      expect(d.p.adjustmentsOf(under)[0].said).toEqual({ carries: { figure: shown } });
      return [count, target, shown];
    });
    expect(new Set(['c1', 'w1', image, ...all]).size).toBe(9);
  });

  it('carry the arrow, the colour and the lines of the words of an association', () => {
    const s = source();
    const d = project('Book');
    const [link] = s.p.links.filter((l) => l.to === s.a2);
    s.p.setLinkLabel(link.id, 'rivals\nfor Briseis');
    s.p.setLinkArrow(link.id, 'both');
    s.p.setLinkColour(link.id, 'rust');
    // Through words, as it goes between windows.
    const carried = JSON.parse(JSON.stringify(portable(s.p, [s.a])));
    const [a] = makePortable(d.p, carried, { under: d.root });
    const [a1, a2] = d.p.tree().children.get(a)!;
    expect(d.p.links).toEqual([
      {
        id: d.p.links[0].id,
        from: a1,
        to: a2,
        label: 'rivals\nfor Briseis',
        arrow: 'both',
        colour: 'rust',
      },
    ]);
  });

  it('use the kinds of the same name there, and name them as they are there', () => {
    const s = source();
    const d = project('Book');
    const character = d.p.createKind({ name: 'character', colour: 'blue', template: '' })!;
    const lament = d.p.createPassageKind({
      name: 'Lament',
      family: 'paragraph',
      basedOn: 'text',
    })!;
    // Of the same name, but a kind of words: not the same kind.
    d.p.createPassageKind({ name: 'Epithet', family: 'paragraph', basedOn: 'text' });

    const [a] = makePortable(d.p, portable(s.p, [s.a]), { under: d.root });
    const [a1] = d.p.tree().children.get(a)!;
    expect(d.p.kinds).toHaveLength(1);
    expect(d.p.node(a1)!.kind).toBe(character);
    expect(d.p.passageKinds.map((k) => k.name)).toEqual(['Lament', 'Epithet', 'Epithet']);
    const uses = d.p.node(a)!.uses;
    expect(uses).toContain(lament);
    expect(uses).not.toContain(s.passage);
    expect(uses).toContain(s.words);
    const text = d.p.blocksOf(a);
    expect(text.slice(1, 3)).toEqual([
      paragraph([t('In a kind of my own.')], lament),
      paragraph([t('Sing, goddess.')], 'epigraph'),
    ]);
  });

  it('what the design of a document carried says of a kind is said of it by its id there, wherever it names one', () => {
    const s = source();
    const design = (passage: string, words: string) => ({
      ordinary: passage,
      keys: { '1': passage },
      kinds: { aside: { name: 'Aside', basedOn: passage, begins: { text: 'N.B.', kind: words } } },
      styles: { [passage]: { italic: true }, aside: { based: passage } },
    });
    const said = (passage: string, words: string) => ({
      ordinary: passage,
      'kinds/aside/basedOn': passage,
      'kinds/aside/begins': { text: 'N.B.', kind: words },
      [`kinds/${passage}/printed`]: false,
      [`styles/${passage}/italic`]: true,
      [`styles/${passage}-sign/colour`]: 'red',
      [`styles/text-after-${passage}/indentFirst`]: 0,
    });
    typed(s.p, s.a, design(s.passage, s.words));
    s.p.sayDesign(s.a, said(s.passage, s.words));
    const d = project('Book');
    const lament = d.p.createPassageKind({ name: 'Lament', family: 'paragraph', basedOn: 'text' })!;
    const epithet = d.p.createPassageKind({ name: 'Epithet', family: 'words', basedOn: '' })!;
    const [a] = makePortable(d.p, portable(s.p, [s.a]), { under: d.root });
    expect(d.p.designSaid(a)).toEqual(said(lament, epithet));
    expect(d.p.node(a)!.heldType?.design).toEqual(design(lament, epithet));
    // Its document came with it, and that which it stands in is told nothing.
    expect(d.p.designSaid(d.root)).toEqual({});
  });

  it('bring along the kinds that only the design of their document has, but where the one they come to has them', () => {
    const { p, root } = project('Iliad');
    const lament = p.createPassageKind({ name: 'Lament', family: 'paragraph', basedOn: 'aside' })!;
    typed(p, root, {
      kinds: {
        aside: { name: 'Aside', basedOn: 'song', begins: { text: 'N.B.', kind: 'ship' } },
        song: { name: 'Song', basedOn: 'text' },
        text: { name: 'Text' },
        ship: { name: 'Ship', wordsMenu: true },
        other: { name: 'Other' },
      },
      styles: { aside: { italic: true, based: 'verse' }, verse: { size: 9 }, text: { size: 11 } },
    });
    p.sayDesign(root, {
      'kinds/aside/printed': false,
      'styles/aside/size': 10,
      [`styles/${lament}/italic`]: true,
    });
    const scene = p.addChild(root, { title: 'Scene' })!;
    write(p, scene, [paragraph([t('Alas.')], lament)]);
    // Through words, as it goes between windows.
    const carried = JSON.parse(JSON.stringify(portable(p, [scene])));

    const d = project('Book');
    typed(d.p, d.root, { styles: { text: { size: 12 } } });
    const [made] = makePortable(d.p, carried, { under: d.root });
    expect(d.p.blocksOf(made)[0]).toMatchObject({ name: lament });
    const there = kindsAt(d.p, made);
    const names = there.map(({ name }) => name).sort();
    expect(names).toEqual(['Aside', 'Lament', 'Ship', 'Song', 'Text']);
    expect(there).toContainEqual({
      id: 'aside',
      name: 'Aside',
      family: 'paragraph',
      basedOn: 'song',
      printed: false,
    });
    expect(designNow(d.p, d.root)).toMatchObject({
      styles: {
        // How the document itself looks is its own.
        text: { size: 12 },
        aside: { italic: true, based: 'verse', size: 10 },
        verse: { size: 9 },
        [lament]: { italic: true },
      },
    });
    // Once more, now that it is there, and is what the writer has made of it.
    d.p.sayDesign(d.root, { 'kinds/aside/name': 'Remark', [`styles/${lament}/italic`]: false });
    const said = d.p.designSaid(d.root);
    makePortable(d.p, carried, { under: d.root });
    expect(d.p.designSaid(d.root)).toEqual(said);
  });

  it('have their numberings there, also as the top of a new document, which count the kinds as they are named there', () => {
    const s = source();
    const ticks = { [s.passage]: false, line: false };
    s.p.addNumbering(s.a, { numbers: 'lines', kinds: ticks }, 'l');
    s.p.turnNumbering(s.a, 'over', false);
    s.p.sayDesign(s.a, { 'numberings/t/kinds': ticks });
    for (const fill of [false, true]) {
      const d = project('Book');
      const lament = d.p.createPassageKind({
        name: 'Lament',
        family: 'paragraph',
        basedOn: 'text',
      })!;
      const [a] = makePortable(d.p, portable(s.p, [s.a]), { under: d.root }, null, { fill });
      const kinds = { [lament]: false, line: false };
      expect(d.p.node(a)!.numberings).toEqual([{ id: 'l', numbers: 'lines', kinds }]);
      expect(d.p.node(a)!.numberingsOff).toEqual(['over']);
      expect(d.p.designSaid(a)['numberings/t/kinds']).toEqual(kinds);
    }
  });

  it('have what their texts say of numberings there, also of one that belongs to what they stood under', () => {
    const { p, root } = project('Iliad');
    const lament = p.createPassageKind({ name: 'Lament', family: 'paragraph', basedOn: 'text' })!;
    const book = p.addChild(root, { title: 'Book' })!;
    const scene = p.addChild(book, { title: 'Scene' })!;
    p.addNumbering(book, { numbers: 'places' }, 'v');
    p.addNumbering(scene, { numbers: 'lines', kinds: { [lament]: true } }, 'l');
    const said = { l: { number: '312' }, v: { shown: false } };
    const text = [
      paragraph(
        [linemark({ numbers: said }), t('Sing'), { kind: 'place', numbering: 'v' }],
        'line',
        {
          indent: 0,
          numberings: { v: { from: true, after: false }, l: { from: false } },
        },
      ),
      para({ kind: 'crossref', target: scene, form: 'numbering', numbering: 'v' }),
    ];
    write(p, scene, text);
    for (const [ids, moved] of [
      [[scene], false],
      [[book], true],
    ] as const) {
      const to = project('Odyssey');
      const [made] = makePortable(to.p, portable(p, [...ids]), { under: to.root }, null, { moved });
      const at = to.p.tree().children.get(made)?.[0] ?? made;
      const [line, pointing] = to.p.blocksOf(at);
      expect(line).toEqual(text[0]);
      expect(pointing).toMatchObject({ content: [{ target: at, numbering: 'v' }] });
      // A kind that is only counted by one of them, and not used in the text, comes along.
      expect(to.p.passageKind(lament)?.name).toBe('Lament');
      expect(to.p.node(at)!.numberings).toEqual(p.node(scene)!.numberings);
    }
  });

  it('a kind of paragraph goes with the kind it is based on, and the kind an element begins in', () => {
    const s = project('Iliad');
    const base = s.p.createPassageKind({
      name: 'Speech',
      family: 'paragraph',
      basedOn: 'quote',
    })!;
    const lament = s.p.createPassageKind({
      name: 'Lament',
      family: 'paragraph',
      basedOn: base,
    })!;
    const scene = s.p.createPassageKind({
      name: 'Scene',
      family: 'paragraph',
      basedOn: '',
    })!;
    const kind = s.p.createKind({ name: 'Place', colour: 'green', template: '', begins: scene })!;
    const a = s.p.addChild(s.root, { title: 'Troy' })!;
    s.p.setKind([a], kind);
    write(s.p, a, [paragraph([t('Alas.')], lament)]);

    const carried = portable(s.p, [a]);
    expect(carried.passageKinds.map((k) => k.name).sort()).toEqual(['Lament', 'Scene', 'Speech']);
    const d = project('Book');
    const speech = d.p.createPassageKind({
      name: 'Speech',
      family: 'paragraph',
      basedOn: 'text',
    })!;
    makePortable(d.p, carried, { under: d.root });
    expect(d.p.passageKind(lament)?.basedOn).toBe(speech);
    expect(d.p.kind(kind)?.begins).toBe(scene);
  });

  it('the clipboard pastes copies in the project they came from, and makes them anew in another', () => {
    const s = source();
    const d = project('Book');
    expect(copyElements(s.p, [s.a, s.a1])).toBe(1);
    expect(copyElements(s.p, [PROJECT])).toBe(0);
    expect(copyElements(s.p, [s.a, s.a1])).toBe(1);
    expect(canPaste(s.p)).toBe(true);
    expect(canPaste(d.p)).toBe(true);

    const [copy] = pasteElements(s.p, { under: s.outside });
    expect(s.p.node(copy)!.origin?.node).toBe(s.a);

    // Pasted here, at a place: under the element in view, where the pointer is.
    const [placed] = pasteElements(d.p, { under: d.root, pos: { x: 300.4, y: 40 } });
    expect(d.p.node(placed)!.origin).toBeNull();
    expect(d.p.node(placed)!.pos).toEqual({ x: 300, y: 40 });
    expect(d.p.tree().parent.get(placed)).toBe(d.root);
    const [under] = pasteElements(d.p, { under: d.root });
    expect(branch(d.p, under)).toEqual(['Wrath', '-Achilles', '-Agamemnon']);
    expect(d.p.node(under)!.pos).toBeNull();

    // What was copied can be pasted after it is gone here: elsewhere, and
    // here again, made anew, as no copy of what is gone.
    s.p.remove([s.a]);
    expect(canPaste(d.p)).toBe(true);
    expect(pasteElements(d.p, { under: d.root })).toHaveLength(1);
    expect(canPaste(s.p)).toBe(true);
    const [again] = pasteElements(s.p, { under: s.root });
    expect(s.p.node(again)?.title).toBe('Wrath');
    expect(s.p.copyOf(again)).toBeFalsy();
    clipboard.held = null;
  });

  it('a move writes there, then removes here in one step that undo takes back', async () => {
    const s = source();
    const d = project('Book');
    let closed = 0;
    const open = async () => ({
      project: d.p,
      close: async () => {
        closed++;
      },
    });
    const count = await sendElements(s.p, [s.a], { project: 'book', at: d.root }, true, open);
    expect(count).toBe(1);
    expect(closed).toBe(1);
    expect(branch(d.p, d.root)).toEqual(['Book', '-Wrath', '--Achilles', '--Agamemnon']);
    expect(s.p.node(s.a)).toBeUndefined();
    expect(s.p.node(s.a1)).toBeUndefined();
    s.p.undo();
    expect(branch(s.p, s.root)).toEqual([
      'Iliad',
      '-Outside',
      '-Wrath',
      '--Achilles',
      '--Agamemnon',
    ]);

    // A copy leaves them here.
    await sendElements(s.p, [s.a1], { project: 'book', at: d.root }, false, open);
    expect(s.p.node(s.a1)).toBeDefined();
    expect(branch(d.p, d.root)).toHaveLength(5);
  });

  it('where writing there fails, nothing is removed here', async () => {
    const s = source();
    const d = project('Book');
    const failing = async () => {
      throw new Error('no disk');
    };
    await expect(
      sendElements(s.p, [s.a], { project: 'book', at: d.root }, true, failing),
    ).rejects.toThrow('no disk');
    expect(s.p.node(s.a)).toBeDefined();

    // An element that is not there is a failure too, and the project is closed all the same.
    let closed = false;
    const open = async () => ({ project: d.p, close: async () => void (closed = true) });
    await expect(
      sendElements(s.p, [s.a], { project: 'book', at: 'gone' }, true, open),
    ).rejects.toThrow();
    expect(closed).toBe(true);
    expect(s.p.node(s.a)).toBeDefined();
    expect(d.p.tree().sequence).toEqual([d.root]);
  });
});

describe('what elements carried are set as', () => {
  it('goes with them, and a part of the writer’s own is added there, or is the one called the same', () => {
    const from = project('From');
    const chapter = from.p.addChild(PROJECT, { title: 'Chapter' })!;
    const pause = from.p.addChild(PROJECT, { title: 'A pause' })!;
    from.p.setAs([chapter], 'chapter');
    const interlude = makeOwnPart(from.p, [pause], 'Interlude', PROJECT)!;
    const carried = portable(from.p, [chapter, pause]);
    expect(carried.parts).toEqual([{ id: interlude, called: 'Interlude' }]);

    const to = project('To');
    const [one, two] = makePortable(to.p, carried, { under: PROJECT });
    expect([to.p.node(one)?.as, to.p.node(two)?.as]).toEqual(['chapter', interlude]);
    expect(levelsAt(to.p, two).others).toEqual([{ id: interlude, called: 'Interlude' }]);

    // Where the document has one called the same, it is that.
    const there = project('There');
    const own = makeOwnPart(
      there.p,
      [there.p.addChild(PROJECT, { title: 'X' })!],
      'interlude',
      PROJECT,
    )!;
    const [, three] = makePortable(there.p, carried, { under: PROJECT });
    expect(there.p.node(three)?.as).toBe(own);
    expect(levelsAt(there.p, three).others.map((other) => other.id)).toEqual([own]);
  });
});

describe('one element carried that the place becomes', () => {
  it('gives the place its name, its text and its sources, and what stood under it stands under the place', () => {
    const s = source();
    s.p.addSourcesTo(s.a, [
      { sort: 'web', url: 'https://example.org/iliad', title: 'Iliad', read: '' },
    ]);
    const d = project('A new document');
    const there = d.p.addChild(d.root, { title: 'Already there' })!;
    const made = makePortable(d.p, portable(s.p, [s.a], 'iliad'), { under: d.root }, 'new', {
      fill: true,
    });
    expect(made).toEqual([d.root]);
    expect(branch(d.p, d.root)).toEqual(['Wrath', '-Already there', '-Achilles', '-Agamemnon']);
    expect(d.p.tree().children.get(d.root)?.[0]).toBe(there);
    expect(d.p.blocksOf(d.root)).toHaveLength(s.p.blocksOf(s.a).length);
    expect(d.p.node(d.root)!.status).toBe('draft');
    // Not how it was shown under another.
    expect(d.p.node(d.root)!.collapsed).toBe(false);
    const sorts = d.p.sourcesOf(d.root).map((source) => source.sort);
    expect(sorts).toEqual(['web', 'element']);
    // Words that pointed to an element that came along point to what it is there.
    const [first] = d.p.tree().children.get(d.root)!.slice(1);
    expect(JSON.stringify(d.p.blocksOf(d.root))).toContain(first);
  });

  it('leaves the place its own name where the element has none, and makes nothing of two', () => {
    const from = project('There');
    const nameless = from.p.addChild(from.root, { title: '' })!;
    write(from.p, nameless, [para(t('Only words.'))]);
    const other = from.p.addChild(from.root, { title: 'Other' })!;
    const d = project('Kept');
    makePortable(d.p, portable(from.p, [nameless]), { under: d.root }, null, { fill: true });
    expect(d.p.node(d.root)!.title).toBe('Kept');
    expect(JSON.stringify(d.p.blocksOf(d.root))).toContain('Only words.');
    const two = portable(from.p, [nameless, other]);
    expect(makePortable(d.p, two, { under: d.root }, null, { fill: true })).toEqual([]);
    expect(d.p.tree().sequence).toEqual([d.root]);
  });

  it('elements keep the ids they had where that is asked and none of that id is there', () => {
    const s = source();
    const d = project('Book');
    const [made] = makePortable(d.p, portable(s.p, [s.a]), { under: d.root }, null, {
      keepIds: true,
    });
    expect(made).toBe(s.a);
    expect(d.p.tree().children.get(s.a)).toEqual([s.a1, s.a2]);
    // A second time they are there already, and are made with new ids.
    const [again] = makePortable(d.p, portable(s.p, [s.a]), { under: d.root }, null, {
      keepIds: true,
    });
    expect(again).not.toBe(s.a);
    expect(branch(d.p, d.root)).toHaveLength(7);
  });
});

describe('what a project knows of the files its texts show', () => {
  const figure = (file: string): Block => ({
    kind: 'figure',
    id: 'f9',
    file,
    extension: 'png',
    name: 'page.png',
    alt: '',
    width: 100,
  });

  it('goes with the elements to a project that does not know the file', () => {
    const from = project('Scan');
    const page = from.p.addChild(from.root, { title: 'A page' })!;
    write(from.p, page, [figure(HASH)]);
    const source = from.p.addSource({
      sort: 'web',
      url: 'https://example.org/scan',
      title: '',
      read: '',
    });
    from.p.holdFile({ hash: HASH, name: 'page.png', extension: 'png', text: 'Read words' }, source);
    const taken = from.p.fileNow(HASH)!.taken;

    const carried = portable(from.p, [page]);
    expect(carried.files?.map((f) => f.hash)).toEqual([HASH]);
    const to = project('Book');
    makePortable(to.p, carried, { under: to.root });
    const known = to.p.fileNow(HASH)!;
    expect(known.text).toBe('Read words');
    expect(known.taken).toBe(taken);
    expect(known.name).toBe('page.png');
    expect(to.p.sources.get(known.source!)?.sort).toBe('web');
  });

  it('leaves what a project already knows of a file as it is', () => {
    const from = project('Scan');
    const page = from.p.addChild(from.root, { title: 'A page' })!;
    write(from.p, page, [figure(HASH)]);
    from.p.holdFile({ hash: HASH, name: 'page.png', extension: 'png', text: 'Theirs' }, null);
    const to = project('Book');
    to.p.holdFile({ hash: HASH, name: 'mine.png', extension: 'png', text: 'Mine' }, null);
    makePortable(to.p, portable(from.p, [page]), { under: to.root });
    expect(to.p.fileNow(HASH)!.text).toBe('Mine');
    expect(to.p.fileNow(HASH)!.name).toBe('mine.png');
  });
});

describe('the fonts that a project carries', () => {
  const font = (n: string, family: string) => ({
    hash: n.repeat(64),
    name: `${family}.ttf`,
    extension: 'ttf',
    families: [family],
  });

  it('go with the elements whose designs name them', () => {
    const { p, root } = project('Wrath');
    p.keepFonts([font('a', 'Brill'), font('b', 'Gentium'), font('c', 'Alegreya')]);
    const plain = p.addChild(root, { title: 'Plain' })!;
    const own = p.addChild(root, { title: 'Own' })!;
    const part = p.addChild(own, { title: 'Part' })!;
    p.sayDesign(part, { 'styles/text/font': 'BRILL ' });
    p.adjust(part, {
      on: 'paragraph',
      from: { steps: ['name'], at: 0 },
      said: { font: 'Gentium' },
    });
    p.addNumbering(part, { numbers: 'lines', look: { font: 'Alegreya' } });
    const other = project('Other');
    makePortable(other.p, portable(p, [plain]), { under: other.root });
    expect(other.p.fonts).toEqual([]);
    makePortable(other.p, portable(p, [own]), { under: other.root });
    const names = ['Alegreya.ttf', 'Brill.ttf', 'Gentium.ttf'];
    expect(other.p.fonts.map((f) => f.name).sort()).toEqual(names);
    // Taken back, the elements go; what it carries is no part of undo.
    other.p.undo();
    expect(other.p.fonts).toHaveLength(3);
  });
});

describe('the profiles of presses that a project carries', () => {
  const profile = (n: string) => ({
    hash: n.repeat(64),
    name: `${n}.icc`,
    extension: 'icc',
    said: `Press ${n}`,
  });

  it('go with the elements that are exported for them as documents', () => {
    const { p, root } = project('Wrath');
    p.keepProfile(profile('a'));
    p.keepProfile(profile('c'));
    const plain = p.addChild(root, { title: 'Plain' })!;
    const own = p.addChild(root, { title: 'Own' })!;
    const part = p.addChild(own, { title: 'Part' })!;
    p.keepPrint(part, { for: 'print', press: { own: 'a'.repeat(64) } });
    p.keepPrint(plain, { for: 'print', press: { included: 'coated' } });
    const other = project('Other');
    makePortable(other.p, portable(p, [plain]), { under: other.root });
    expect(other.p.profiles).toEqual([]);
    const carried = portable(p, [own]);
    expect(carried.profiles?.map((one) => one.name)).toEqual(['a.icc']);
    makePortable(other.p, carried, { under: other.root });
    expect(other.p.profiles).toEqual([profile('a')]);
    // Taken back, the elements go; what it carries is no part of undo.
    other.p.undo();
    expect(other.p.profiles).toHaveLength(1);
  });

  it('go with a whole document that is exported for one', () => {
    const { p } = project('Wrath');
    p.keepProfile(profile('b'));
    p.keepPrint(PROJECT, { for: 'print', press: { own: 'b'.repeat(64) } });
    const other = project('Other');
    makePortable(other.p, portableWhole(p), { under: other.root });
    expect(other.p.profiles.map((one) => one.hash)).toEqual(['b'.repeat(64)]);
  });
});

describe('where pages began when they were kept', () => {
  it('stays in its document, and what else is said of the pages goes with the element', () => {
    const { p, root } = project('Kept');
    const part = p.addChild(root, { title: 'Part', body: 'A page of text begins here.' })!;
    p.adjust(part, { on: 'kept', from: { steps: [{ block: 0 }], at: 7 }, said: { page: 3 } });
    p.adjust(part, {
      on: 'paragraph',
      from: { steps: [{ block: 0 }], at: 0 },
      said: { moreLines: -1 },
    });
    const carried = portable(p, [part]).elements[0].pages;
    expect(carried?.adjusted?.map((one) => one.on)).toEqual(['paragraph']);
    const other = project('Other');
    makePortable(other.p, portable(p, [part]), { under: other.root });
    const copy = other.p.tree().children.get(other.root)![0];
    expect(other.p.adjustmentsOf(copy).map((one) => one.on)).toEqual(['paragraph']);
  });

  it('is nothing to carry where it is all that is said of the pages', () => {
    const { p, root } = project('Kept');
    const part = p.addChild(root, { title: 'Part', body: 'A page of text begins here.' })!;
    p.adjust(part, { on: 'kept', from: { steps: [{ block: 0 }], at: 0 }, said: { page: 1 } });
    expect(portable(p, [part]).elements[0].pages).toBeUndefined();
  });
});
