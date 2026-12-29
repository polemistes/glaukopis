import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { writeBody } from '$lib/project/model/blocks';
import { CAPTIONS } from '$lib/project/model/earlier/fixtures';
import { firstOf, shapedOf, stateOf } from '$lib/project/model/earlier/testing';
import type { HeldType } from '$lib/project/model/changing/held-types';
import { kindsAt } from '$lib/project/model/document-kinds';
import { Project } from '$lib/project/model/project.svelte';
import type { Block, Inline } from '$lib/api/text';
import { PROJECT, type RefRecord } from '$lib/project/model/types';
import { giveKinds } from '$lib/document/typed';
import { everything, mark, p, t, trapBlocks } from './fixtures';
import { normalInlines } from './inline';
import { branchText, findWords, intoProject, orgOf } from './of-project';
import { branchTextOf } from './past';
import { readProject } from './read';
import type { OrgProject } from './types';
import { writeProject } from './write';

/** Marks that say nothing but that they are there, as the project reads them: `{}` for `true`. */
function marks(inlines: Inline[]): Inline[] {
  return normalInlines(inlines).map((i) =>
    i.kind === 'text'
      ? {
          ...i,
          marks: Object.fromEntries(
            Object.entries(i.marks).map(([k, v]) => [k, v === true ? {} : v]),
          ),
        }
      : i.kind === 'footnote'
        ? { ...i, content: marks(i.content) }
        : i,
  );
}

/**
 * Blocks as the Org form holds them: empty paragraphs dropped, words in
 * their plain form; the id of an equation that is not numbered is the
 * program's own, made where there is none.
 */
function normal(blocks: readonly Block[]): Block[] {
  const out: Block[] = [];
  for (const b of blocks) {
    if (b.kind === 'paragraph') {
      const content = marks(b.content);
      if (content.length || b.name === 'break') out.push({ ...b, content });
    } else if (b.kind === 'table')
      out.push({
        ...b,
        rows: b.rows.map((r) => r.map((c) => ({ ...c, content: normal(c.content) }))),
      });
    else if (b.kind === 'equation') out.push({ ...b, id: '' });
    else if (b.kind === 'row') out.push({ ...b, items: normal(b.items) });
    else if (b.kind === 'parallel')
      out.push({ ...b, left: normal(b.left), right: normal(b.right) });
    else out.push(b);
  }
  return out;
}

/** A project's Org form with what a project does not keep left out: settings that say nothing. */
function normalProject(o: OrgProject): OrgProject {
  return {
    ...o,
    elements: o.elements.map((e) => ({
      ...e,
      name: marks(e.name),
      blocks: normal(e.blocks),
      document: Object.fromEntries(
        Object.entries(e.document).filter(
          ([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && !v.length),
        ),
      ),
      timeline: e.timeline && Object.keys(e.timeline).length ? e.timeline : null,
    })),
  };
}

const ref = (id: string, key: string): RefRecord => ({
  id,
  key,
  type: 'book',
  fields: { title: `The book of ${key}` },
  names: { author: [{ family: key }] },
  modified: '',
  authors: key,
  year: '1979',
  title: `The book of ${key}`,
  container: '',
});

/** A project made in code, as the writer would make it, with something of everything. */
function made(): Project {
  const pr = new Project(null);
  pr.begin('Medea');
  const scene = pr.addChild(PROJECT, { title: 'The prologue' })!;
  const nurse = pr.addChild(scene, { title: 'Nurse' })!;
  const notes = pr.addChild(PROJECT, { title: 'Notes' })!;
  const kind = pr.createKind({ name: 'Character', colour: 'blue', template: '', begins: 'line' })!;
  const own = pr.createPassageKind({
    name: 'Letter',
    family: 'paragraph',
    basedOn: 'quote',
  })!;
  pr.setKind([nurse], kind);
  pr.setStatus([scene], 'draft');
  pr.setPosition(nurse, { x: 40, y: -20 });
  pr.setExcluded(notes, true);
  pr.setDocument(PROJECT, { language: 'en-GB', subtitle: 'A tragedy' });
  pr.setWhen(scene, { start: { at: '431 BC' } });
  pr.setTimeline(PROJECT, { axis: 'dates' });
  pr.putReference(ref('R1abc', 'nagy1979'));
  pr.transact(() => {
    writeBody(pr.fragment(scene, 'body')!, [
      p(
        [
          mark({ number: '1' }),
          t('If only the Argo had never flown'),
          { kind: 'break' },
          t('through the dark Clashing Rocks'),
        ],
        'line',
      ),
      p([t('Nurse')], 'speaker'),
      p([t('She weeps for the gods before men.')], 'quote'),
      p([t('A letter of the writer’s own kind.')], own),
      p([t('First')], 'item'),
      p([t('Second')], 'item', { indent: 1 }),
      p([
        t('As Nagy says'),
        { kind: 'citation', mode: 'normal', items: [{ id: 'R1abc', locator: '73' }] },
        t('.'),
        { kind: 'footnote', content: [t('So Nagy, who is not alone.')] },
      ]),
    ]);
    writeBody(pr.fragment(notes, 'body')!, trapBlocks());
  });
  pr.addLink(scene, nurse);
  pr.setLinkLabel(pr.links[0].id, 'answers');
  pr.addLink(notes, scene);
  pr.setMe({ id: 'u1', name: 'Robert' });
  const words = findWords(pr.fragment(scene, 'body')!, 'gods before men')!;
  const thread = pr.comment(
    scene,
    { ...words, text: 'gods before men' },
    "Is this Nagy's phrase?",
  )!;
  pr.reply(thread, 'Yes, p. 73.');
  pr.setResolved(thread, true);
  pr.comment(nurse, null, 'Who is she?');
  return pr;
}

describe('the Org form of a project as the program has it', () => {
  it('a project made of the Org form of everything gives the same Org form back', () => {
    const o = everything();
    // A comment on words is on words its element has.
    o.comments[0].words = 'Clashing Rocks';
    o.comments[2].words = null;
    const pr = new Project(null);
    intoProject(o, pr);
    const back = normalProject(orgOf(pr));
    const want = normalProject(o);
    // The works the project carries are those it cites.
    expect(back.references.map((r) => r.id).sort()).toEqual(
      want.references
        .filter((r) => back.references.some((b) => b.id === r.id))
        .map((r) => r.id)
        .sort(),
    );
    expect({ ...back, references: [] }).toEqual({ ...want, references: [] });
  });

  it('the reference styles a project holds are written as Org and read back whole', () => {
    const first = made();
    const xml = [
      '<?xml version="1.0" encoding="utf-8"?>',
      '<style xmlns="http://purl.org/net/xbiblio/csl" class="in-text" version="1.0">',
      '  <info><title>Mine &amp; Yours</title></info>',
      '* not a headline',
      '#+ not a keyword',
      '  <citation><layout><text variable="title"/></layout></citation>',
      '</style>',
    ].join('\n');
    first.keepStyle({ id: 'mine', title: 'Mine & Yours', xml });
    const text = writeProject(orgOf(first));
    expect(text).toContain('#+BEGIN_SRC xml :style mine');
    const second = new Project(null);
    intoProject(readProject(text, orgOf(first).references), second);
    expect(second.styles).toEqual([{ id: 'mine', title: 'Mine & Yours', xml }]);
    // A project that holds none writes none.
    expect(writeProject(orgOf(made()))).not.toContain(':style');
  });

  it('a project written as Org, read back and made anew is the same project', () => {
    const first = made();
    const org = orgOf(first);
    expect(org.elements.map((e) => e.depth)).toEqual([0, 1, 2, 1]);
    expect(org.comments.map((c) => c.words)).toEqual(['gods before men', null]);
    const text = writeProject(org);
    expect(text).toContain('[cite:@nagy1979 73]');
    const read = readProject(text, org.references);
    const second = new Project(null);
    intoProject(read, second);
    expect(normalProject(orgOf(second))).toEqual(normalProject(org));
    expect(second.name).toBe('Medea');
    // The comment finds its words again.
    const thread = second.threadsOf(org.elements[1].id)[0];
    expect(thread.passage?.text).toBe('gods before men');
    expect(thread.notes.map((n) => [n.author.name, n.text])).toEqual([
      ['Robert', "Is this Nagy's phrase?"],
      ['Robert', 'Yes, p. 73.'],
    ]);
    const body = second.fragment(org.elements[1].id, 'body')!;
    const from = Y.createAbsolutePositionFromRelativePosition(
      Y.decodeRelativePosition(thread.passage!.from),
      second.doc,
    )!;
    const to = Y.createAbsolutePositionFromRelativePosition(
      Y.decodeRelativePosition(thread.passage!.to),
      second.doc,
    )!;
    expect(from.type).toBe(to.type);
    expect((from.type as Y.XmlText).toString().slice(from.index, to.index)).toBe('gods before men');
    expect(body.length).toBeGreaterThan(0);
    // Saved, but not undone.
    expect(second.canUndo).toBe(false);
  });

  it('a file written by hand, whose labels and kinds of paragraph say no place, takes new ones after them', () => {
    const org = readProject(
      [
        '* Owls',
        ':ELEMENT_KINDS:',
        '- Zebra :: colour=rose',
        '- Bird :: colour=teal',
        ':END:',
        ':PARAGRAPH_KINDS:',
        '- Letter :: based-on=quote',
        ':END:',
        '** Little owl',
        ':PROPERTIES:',
        ':KIND: Night',
        ':END:',
      ].join('\n'),
    );
    const project = new Project(null);
    intoProject(org, project);
    project.createKind({ name: 'Late', colour: 'blue', template: '' });
    expect(project.kinds.map((k) => k.name)).toEqual(['Zebra', 'Bird', 'Night', 'Late']);
    project.createPassageKind({ name: 'Diary', family: 'paragraph', basedOn: 'text' });
    expect(project.passageKinds.map((k) => k.name)).toEqual(['Letter', 'Diary']);
  });

  it('where an element came from goes into its drawer and comes back from it', () => {
    const first = new Project(null);
    first.begin('Notes');
    const a = first.addChild(PROJECT, { title: 'Copied' })!;
    const b = first.addChild(PROJECT, { title: 'Also' })!;
    first.addSourcesTo(a, [
      { sort: 'web', url: 'https://example.org', title: 'A page', read: '2026-11-01T10:00:00Z' },
      {
        sort: 'element',
        project: 'p1',
        projectName: 'The other book',
        element: 'e1',
        name: 'A chapter',
        copied: '2026-11-29T12:00:00Z',
      },
    ]);
    first.addSourcesTo(b, [
      { sort: 'web', url: 'https://example.org', title: 'A page', read: '2026-11-01T10:00:00Z' },
    ]);
    first.setAbout(a, { way: 'pasted', device: 'Laptop' });
    const org = orgOf(first);
    const text = writeProject(org);
    expect(text).toContain(':SOURCES:');
    expect(text).toContain(':ABOUT:');
    const second = new Project(null);
    intoProject(readProject(text, org.references), second);
    expect(second.sourcesOf(a)).toEqual(first.sourcesOf(a));
    expect(second.node(a)!.about).toEqual({ way: 'pasted', device: 'Laptop' });
    // The same source, named by two elements, is one source in the project read.
    expect(second.node(b)!.sources).toEqual([second.node(a)!.sources[0]]);
    expect(second.sources.size).toBe(2);
  });

  it('a comment whose words are gone stands on its element', () => {
    const o = everything();
    o.comments = [
      {
        element: 'blocks',
        words: 'words that are nowhere',
        resolved: false,
        notes: [{ author: 'Anna', date: '2026-10-12', text: 'Where?' }],
      },
    ];
    const pr = new Project(null);
    intoProject(o, pr);
    const [thread] = pr.threadsOf('blocks');
    expect(thread.passage).toBeNull();
    expect(thread.notes[0].text).toBe('Where?');
  });

  it('words are found across marks and with spaces of any kind', () => {
    const pr = new Project(null);
    pr.begin('X');
    pr.transact(() =>
      writeBody(pr.fragment(PROJECT, 'body')!, [
        p([t('the '), t('wine-dark', { em: true }), t('  sea and')]),
        p([t('more')]),
      ]),
    );
    const body = pr.fragment(PROJECT, 'body')!;
    expect(findWords(body, 'wine-dark sea')).not.toBeNull();
    expect(findWords(body, 'and more')).not.toBeNull();
    expect(findWords(body, 'the wine-dark se…')).not.toBeNull();
    expect(findWords(body, 'nothing here')).toBeNull();
  });

  it('the Org form of a large project is made quickly', () => {
    const pr = new Project(null);
    pr.begin('Large');
    const text = (n: number): Block[] => [
      p([t(`Paragraph ${n} of the element, with some words in it, `), t('marked', { em: true })]),
      p([t('A second paragraph, a little longer than the first, to have something to write.')]),
      p([t('And a line'), { kind: 'break' }, t('of verse')], 'line'),
    ];
    pr.transact(() => {
      for (let i = 0; i < 2000; i++) {
        const id = pr.addChild(PROJECT, { title: `Element ${i}` })!;
        writeBody(pr.fragment(id, 'body')!, text(i));
      }
    });
    writeProject(orgOf(pr));
    const begun = performance.now();
    const gathered = orgOf(pr);
    const between = performance.now();
    const org = writeProject(gathered);
    const done = performance.now();
    expect(org.length).toBeGreaterThan(100_000);
    console.log(
      `the Org form of 2000 elements: gathered in ${(between - begun).toFixed(1)} ms, written in ${(done - between).toFixed(1)} ms`,
    );
  });

  it('the Org of an element and all under it, then and now, for a difference', async () => {
    const pr = new Project(null);
    pr.begin('Medea');
    giveKinds(pr, PROJECT, ['quote']);
    const scene = pr.addChild(PROJECT, { title: 'Scene', body: 'Sing, goddess.' })!;
    pr.addChild(scene, { title: 'Nurse', body: 'If only.' });
    const then = Y.encodeStateAsUpdate(pr.doc);
    pr.transact(() => writeBody(pr.fragment(scene, 'body')!, [p([t('Sing, Muse.')], 'quote')]));
    expect(branchText(pr, scene)).toBe(
      '* Scene\n\n#+BEGIN_quote\nSing, Muse.\n#+END_quote\n\n** Nurse\n\nIf only.\n',
    );
    expect(branchText(pr, scene, false)).toBe(
      '* Scene\n\n#+BEGIN_quote\nSing, Muse.\n#+END_quote\n',
    );
    expect(await branchTextOf(then, scene)).toBe(
      '* Scene\n\nSing, goddess.\n\n** Nurse\n\nIf only.\n',
    );
    expect(await branchTextOf(then, 'nowhere')).toBe('');
  });

  it('writes each text by the kinds of its document', () => {
    const pr = new Project(null);
    pr.begin('Medea');
    const [scene, letter] = ['Scene', 'Letter'].map((title) => pr.addChild(PROJECT, { title })!);
    pr.setDocument(letter, { template: 'letter' });
    const own = pr.createPassageKind({ name: 'Aside', family: 'paragraph', basedOn: '' })!;
    for (const id of [scene, letter])
      pr.transact(() => writeBody(pr.fragment(id, 'body')!, [p([t('To *myself*.')], own)]));
    const aside = (words: string) => `#+BEGIN_aside\n${words}\n#+END_aside\n`;
    const plain = aside('To \\*myself\\*.');
    const asWritten = aside('To *myself*.');
    pr.sayDesign(PROJECT, { [`kinds/${own}/asWritten`]: true });
    expect(branchText(pr, scene)).toBe(`* Scene\n\n${asWritten}`);
    expect(branchText(pr, letter)).toBe(`* Letter\n\n${plain}`);
    const whole = writeProject(orgOf(pr));
    for (const text of [plain, asWritten]) expect(whole.split(text)).toHaveLength(2);
    const back = readProject(whole).elements.map(({ blocks }) => blocks);
    expect(back.slice(1)).toEqual([scene, letter].map((id) => pr.blocksOf(id)));
  });

  it('keeps every text of its kind, and the kinds of every document, where a design alone says them', () => {
    const first = new Project(null);
    first.begin('Medea');
    const scene = first.addChild(PROJECT, { title: 'Scene' })!;
    const letter = first.addChild(PROJECT, { title: 'Letter' })!;
    const under = first.addChild(letter, { title: 'Under it' })!;
    const type = { id: 'essay', name: 'An essay', passageKinds: ['quote', 'k9Fz', 'ship'] };
    const kinds = {
      quote: { name: '@editor-quotation', printed: false },
      k9Fz: { name: 'Aside', basedOn: 'quote' },
      ship: { name: 'Ship', wordsMenu: true, basedOn: 'title' },
    };
    first.setDocument(PROJECT, { template: 'essay' });
    first.holdType(PROJECT, { type, design: { kinds, ordinary: 'text' } } as unknown as HeldType);
    first.setDocument(letter, { template: 'letter' });
    first.sayDesign(letter, { 'kinds/closing/name': 'Closing', 'kinds/closing/asWritten': true });
    // One of the writer's own that is called as the kind of the letter is by its id, and has nothing from any other.
    const own = first.createPassageKind({ name: 'Closing', family: 'paragraph', basedOn: '' })!;
    const words = [t('The '), t('Argo', { kind: { name: 'ship', lang: '' } }), t(' *sails*')];
    const texts = [scene, letter, under].map(
      (id) =>
        [id, ['quote', 'k9Fz', 'closing', own, 'text'].map((kind) => p(words, kind))] as const,
    );
    first.transact(() => {
      for (const [id, blocks] of texts) writeBody(first.fragment(id, 'body')!, blocks);
    });

    const org = orgOf(first);
    const second = new Project(null);
    intoProject(readProject(writeProject(org), org.references), second);
    for (const id of [PROJECT, scene, letter, under]) {
      expect(kindsAt(second, id)).toEqual(kindsAt(first, id));
      expect(second.blocksOf(id)).toEqual(first.blocksOf(id));
      expect(second.node(id)!.words).toBe(first.node(id)!.words);
    }
    expect(kindsAt(second, under).map(({ id }) => id)).toEqual(['closing', own]);
    expect(second.passageKinds).toEqual(first.passageKinds);
  });

  it('reads what an earlier version wrote as it is now, so that nothing differs but what was changed', async () => {
    const pr = shapedOf(CAPTIONS);
    const things = firstOf(pr);
    const now = branchText(pr, things);
    expect(now).toContain('The shield of');
    expect(await branchTextOf(stateOf(CAPTIONS), things)).toBe(now);
  });

  it('has the numberings of the elements by the text that they number', async () => {
    const pr = new Project(null);
    pr.begin('Medea');
    const scene = pr.addChild(PROJECT, { title: 'Scene', body: 'Sing, goddess.' })!;
    const id = pr.addNumbering(PROJECT, { name: 'Verse', numbers: 'places' })!;
    pr.putPlace({ element: scene, steps: [{ block: 0 }], at: 6 }, id, { number: '7' });
    const then = Y.encodeStateAsUpdate(pr.doc);
    pr.changeNumbering(PROJECT, id, { name: 'Chapter' });
    pr.turnNumbering(scene, id, false);
    const text = 'Sing, {@verse 7}goddess.';
    const drawer = `:NUMBERINGS:\n- verse :: id=${id} name=Verse numbers=places\n:END:`;
    expect(await branchTextOf(then, PROJECT)).toBe(`* Medea\n${drawer}\n\n** Scene\n\n${text}\n`);
    expect(branchText(pr, scene)).toBe(
      `* Scene\n:NUMBERINGS_OFF: chapter\n\n${text.replace('verse', 'chapter')}\n`,
    );
  });
});
