import { describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { oldDocument, p, t } from '$lib/found/testing';
import { branchText } from '$lib/org/of-project';
import { LINES, CAPTIONS } from '$lib/project/model/earlier/fixtures';
import { shapingOf } from '$lib/project/model/earlier/shaping';
import { firstOf, stateOf } from '$lib/project/model/earlier/testing';
import { holdsOldShape } from '$lib/project/model/form';
import { Project, type Persistence } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { applyEdits } from './applying';
import { Engine } from './engine';
import { ProjectHistory } from './history.svelte';
import { writeRecords, type HistoryRecord } from './records';
import { acceptStretch, blockAt } from '$lib/review/accepting';
import { accept, forgetIdle, readReview, referenceOf } from '$lib/review/kept';
import type { Accepted, Passage, Piece, Reference } from './types';

/** A store of history as the core keeps one: see `crates/core/src/projects/history.rs`. */
class Store implements Persistence {
  kept: HistoryRecord[] = [];
  log: HistoryRecord[] = [];
  async append(update: Uint8Array, here: boolean, time: number) {
    this.log.push({ kind: 'change', here, time, until: time, update });
  }
  async saveState(state: Uint8Array, _summary: unknown, keep: boolean) {
    if (!keep) this.kept = [];
    else if (!this.kept.length)
      this.kept = [
        { kind: 'start', here: true, time: Date.now(), until: Date.now(), update: state },
      ];
    else this.kept.push(...this.log);
    this.log = [];
  }
  read(): HistoryRecord[] {
    return [...this.kept, ...this.log];
  }
}

/** Two people with a project each, joined as through a server. */
async function two() {
  const ann = new Store();
  const bo = new Store();
  const a = new Project(ann);
  const b = new Project(bo);
  a.load(null, []);
  a.begin('Wrath');
  // The view is of the whole project, whose own element is at the top.
  const at = PROJECT;
  const root = PROJECT;
  b.load(Y.encodeStateAsUpdate(a.doc), []);
  a.doc.on('update', (u: Uint8Array, origin: unknown) => {
    if (origin !== 'remote') Y.applyUpdate(b.doc, u, 'remote');
  });
  b.doc.on('update', (u: Uint8Array, origin: unknown) => {
    if (origin !== 'remote') Y.applyUpdate(a.doc, u, 'remote');
  });
  a.setMe({ id: 'ann', name: 'Ann' });
  b.setMe({ id: 'bo', name: 'Bo' });
  await a.setHistory({ on: true });
  // Bo's copy learns that the history is on, and begins its own.
  await new Promise((r) => setTimeout(r, 0));
  await b.snapshot();
  const flush = async () => {
    await a.flush();
    await b.flush();
    // What was deleted is written with the next batch.
    await a.flush();
    await b.flush();
  };
  return { a, b, ann, bo, at, root, flush };
}

function paragraph(p: Project, element: string, text: string) {
  p.transact(() => {
    const body = p.fragment(element, 'body')!;
    const para = new Y.XmlElement('paragraph');
    para.insert(0, [new Y.XmlText(text)]);
    body.insert(body.length, [para]);
  });
}

function textOf(p: Project, element: string, index = 0): Y.XmlText {
  const para = p.fragment(element, 'body')!.get(index) as Y.XmlElement;
  return para.get(0) as Y.XmlText;
}

function engineOf(store: Store, me: string, project?: Project): Engine {
  const e = new Engine();
  e.me = me;
  e.load(store.read());
  project?.follow({ change: (u, h) => e.change(u, h), written: (t, h, n) => e.written(t, h, n) });
  return e;
}

const find = (passage: Passage, text: string): Piece | undefined =>
  passage.pieces.find((p) => p.text === text);

describe('the history of a project', () => {
  it('begins with the state when it is turned on, on every copy', async () => {
    const { ann, bo } = await two();
    expect(ann.kept.map((r) => r.kind)).toEqual(['start']);
    expect(bo.kept.map((r) => r.kind)).toEqual(['start']);
  });

  it('knows after which record a moment comes that was given a name, and none where it begins later', async () => {
    const { a, ann, root, flush } = await two();
    const engine = engineOf(ann, 'ann', a);
    const last = () => engine.sessions().at(-1)!.last;
    paragraph(a, root, 'Sing, goddess, the wrath.');
    await flush();
    const named = engine.now().snapshot;
    const then = last();
    expect(engine.recordOf(named)).toBe(then);
    // What was only taken away since is after it as well.
    a.transact(() => textOf(a, root).delete(0, 4));
    await flush();
    expect(last()).toBeGreaterThan(then);
    expect(engine.recordOf(named)).toBe(then);
    paragraph(a, root, 'Achilles.');
    await a.snapshot(true);
    const later = new Engine();
    later.load(ann.read());
    // It is no longer there after what comes before a later moment is taken out, and is counted before it is.
    expect(later.cut(then, [named])?.before).toBe(0);
    const end = later.sessions().at(-1)!.last;
    expect(later.cut(end, [named])?.before).toBe(1);
    const left = new Engine();
    const start = { kind: 'start' as const, here: true, time: 1, until: 1 };
    left.load([{ ...start, update: later.startAt(end) }]);
    expect(left.recordOf(named)).toBeNull();
  });

  it('knows who wrote, who deleted, and who changed the marks', async () => {
    const { a, b, ann, at, root, flush } = await two();
    paragraph(a, root, 'Sing, goddess, the wrath.');
    await flush();
    const since = engineOf(ann, 'ann').moment(Infinity);

    b.transact(() => {
      const t = textOf(b, root);
      t.delete(6, 9);
      t.insert(6, 'muse, ');
      t.format(t.toString().indexOf('wrath'), 5, { em: {} });
    });
    await flush();

    const e = engineOf(ann, 'ann');
    expect(e.people()).toEqual(
      expect.arrayContaining([
        { id: 'ann', name: 'Ann' },
        { id: 'bo', name: 'Bo' },
      ]),
    );
    const changes = e.compare(at, { moment: since.snapshot, accepted: [] });
    const passage = changes.passages.find(
      (p) => p.place.element === root && p.place.part === 'body',
    )!;
    expect(passage.place.path).toEqual([0]);
    expect(passage.kind).toBe('paragraph');
    expect(find(passage, 'goddess, ')).toMatchObject({ status: 'removed', by: 'bo' });
    expect(find(passage, 'muse, ')).toMatchObject({ status: 'added', by: 'bo' });
    expect(find(passage, 'Sing, ')).toMatchObject({ status: 'same', by: null });
    const wrath = find(passage, 'wrath')!;
    expect(wrath).toMatchObject({
      status: 'same',
      marks: { em: true },
      marksBefore: {},
      marksBy: 'bo',
    });
    // What the pieces are made of, in the order of the text.
    const muse = find(passage, 'muse, ')!;
    expect(muse.runs.reduce((n, r) => n + r[2], 0)).toBe(6);
    // The name of the project did not change.
    expect(changes.passages.some((p) => p.place.part === 'title')).toBe(false);

    // Sessions: the start, Ann's writing, Bo's.
    const people = e.sessions().map((s) => s.person);
    expect(people).toContain('ann');
    expect(people).toContain('bo');
  });

  it('makes no session of a message of the chat, said or taken back', async () => {
    const { a, b, ann, root, flush } = await two();
    paragraph(a, root, 'Sing, goddess.');
    await flush();
    const before = engineOf(ann, 'ann').sessions();
    const id = b.say('Shall I go on with the second book?')!;
    await flush();
    b.unsay(id);
    await flush();
    const after = engineOf(ann, 'ann');
    expect(after.sessions()).toEqual(before);
    expect(after.records.length).toBeGreaterThan(before[before.length - 1].last + 1);
    // What is written in the text after it is a session as before.
    paragraph(b, root, 'And so on.');
    await flush();
    const people = engineOf(ann, 'ann')
      .sessions()
      .map((s) => s.person);
    expect(people[people.length - 1]).toBe('bo');
  });

  it('makes no session of a mark of who has read, nor of a reaction, alone', async () => {
    const { a, b, ann, root, flush } = await two();
    paragraph(a, root, 'Sing, goddess.');
    await flush();
    const id = a.say('Shall I go on?')!;
    await flush();
    const before = engineOf(ann, 'ann').sessions();
    b.markChatRead({ id, created: b.chat[0].created });
    await flush();
    expect(engineOf(ann, 'ann').sessions()).toEqual(before);
    // Taken out again, by one who shows the others nothing of what they read.
    b.unmarkChatRead();
    await flush();
    expect(engineOf(ann, 'ann').sessions()).toEqual(before);
    b.react(id, '👍');
    await flush();
    expect(engineOf(ann, 'ann').sessions()).toEqual(before);
    a.reword(id, 'Shall I go on with the second book?');
    await flush();
    expect(engineOf(ann, 'ann').sessions()).toEqual(before);
  });

  it('shows objects in the text, and figures and equations as wholes', async () => {
    const { a, b, ann, at, root, flush } = await two();
    paragraph(a, root, 'As Nagy says.');
    await flush();
    const since = engineOf(ann, 'ann').moment(Infinity);
    b.transact(() => {
      const para = b.fragment(root, 'body')!.get(0) as Y.XmlElement;
      const citation = new Y.XmlElement('citation');
      citation.setAttribute('items', [{ id: 'nagy1979' }] as unknown as string);
      para.insert(1, [citation]);
      const equation = new Y.XmlElement('equation');
      equation.setAttribute('tex', 'E = mc^2');
      b.fragment(root, 'body')!.insert(1, [equation]);
    });
    await flush();
    const changes = engineOf(ann, 'ann').compare(at, { moment: since.snapshot, accepted: [] });
    const passage = changes.passages.find((p) => p.place.part === 'body')!;
    const cited = passage.pieces.find((p) => p.object)!;
    expect(cited).toMatchObject({ status: 'added', by: 'bo', text: '￼' });
    expect(cited.object).toMatchObject({
      kind: 'citation',
      attrs: { items: [{ id: 'nagy1979' }] },
    });
    expect(changes.objects).toEqual([
      expect.objectContaining({
        kind: 'equation',
        status: 'added',
        by: 'bo',
        place: expect.objectContaining({ path: [1] }),
      }),
    ]);
  });

  it('shows a line mark as an object in the line, and a page break as a whole', async () => {
    const { a, b, ann, at, root, flush } = await two();
    paragraph(a, root, 'If only the Argo');
    await flush();
    const since = engineOf(ann, 'ann').moment(Infinity);
    b.transact(() => {
      const para = b.fragment(root, 'body')!.get(0) as Y.XmlElement;
      const mark = new Y.XmlElement('linemark');
      mark.setAttribute('number', '45');
      para.insert(0, [mark]);
      const pagebreak = new Y.XmlElement('pagebreak');
      pagebreak.setAttribute('what', 'page');
      b.fragment(root, 'body')!.insert(1, [pagebreak]);
    });
    await flush();
    const changes = engineOf(ann, 'ann').compare(at, { moment: since.snapshot, accepted: [] });
    const passages = changes.passages.filter((p) => p.place.part === 'body');
    // The break is no passage of text.
    expect(passages.map((p) => p.place.path)).toEqual([[0]]);
    const marked = passages[0].pieces.find((p) => p.object)!;
    expect(marked).toMatchObject({ status: 'added', by: 'bo', text: '￼' });
    expect(marked.object).toMatchObject({ kind: 'linemark', attrs: { number: '45' } });
    expect(changes.objects).toEqual([
      expect.objectContaining({
        kind: 'break',
        status: 'added',
        by: 'bo',
        place: expect.objectContaining({ path: [1] }),
      }),
    ]);
  });

  it('tells a caption by the kinds that its document had at the moment it is read at', async () => {
    const { a, ann, at, root, flush } = await two();
    const chapter = a.addChild(root, { title: 'The shield' })!;
    a.setDocument(chapter, { template: 'article' });
    a.sayDesign(chapter, { 'kinds/plate/name': 'Plate', 'kinds/plate/basedOn': 'caption' });
    const own = a.createPassageKind({ name: 'Map', family: 'paragraph', basedOn: 'caption' })!;
    for (const element of [root, chapter]) {
      for (const text of ['Troy.', 'Its walls.', 'The ships.']) paragraph(a, element, text);
      const lines = a.fragment(element, 'body')!.toArray() as Y.XmlElement[];
      a.transact(() => lines.forEach((l, n) => l.setAttribute('kind', n < 2 ? 'plate' : own)));
    }
    await flush();
    const since = engineOf(ann, 'ann').moment(Infinity);
    a.transact(() => {
      for (const element of [root, chapter]) {
        for (const n of [1, 2]) textOf(a, element, n).insert(0, 'Of old: ');
        a.fragment(element, 'body')!.delete(0, 1);
      }
    });
    const told = async () => {
      await flush();
      const { passages } = engineOf(ann, 'ann').compare(at, {
        moment: since.snapshot,
        accepted: [],
      });
      return [root, chapter].map((id) =>
        passages.filter(({ place }) => place.element === id).map(({ kind }) => kind),
      );
    };
    // Only the design of the chapter says the one, and the project has the other for all its documents.
    const ofRoot = ['paragraph', 'paragraph', 'caption'];
    expect(await told()).toEqual([ofRoot, ['caption', 'caption', 'caption']]);
    // What is gone is read as it was then, and what stands as it is now.
    a.sayDesign(chapter, { 'kinds/plate/name': null });
    expect(await told()).toEqual([ofRoot, ['caption', 'paragraph', 'caption']]);
  });

  it('knows elements added, removed and moved, and by whom', async () => {
    const { a, b, ann, at, root, flush } = await two();
    const achilles = a.addChild(root, { title: 'Achilles' })!;
    const hector = a.addChild(root, { title: 'Hector' })!;
    const priam = a.addChild(root, { title: 'Priam' })!;
    paragraph(a, priam, 'King of Troy.');
    await flush();
    const since = engineOf(ann, 'ann').moment(Infinity);
    b.remove([priam]);
    b.move([hector], root, 0);
    const patroclus = a.addChild(achilles, { title: 'Patroclus' })!;
    b.setPrinted([achilles], false);
    await flush();
    const changes = engineOf(ann, 'ann').compare(at, { moment: since.snapshot, accepted: [] });
    const of = (id: string) =>
      changes.elements.filter((c) => c.element === id).map((c) => [c.kind, c.by]);
    expect(of(priam)).toEqual([['removed', 'bo']]);
    expect(of(patroclus)).toEqual([['added', 'ann']]);
    expect(of(hector)).toEqual([['moved', 'bo']]);
    expect(of(achilles)).toEqual([['printed', 'bo']]);
    // The text of what was removed is shown removed, where it stood.
    const gone = changes.passages.find(
      (p) => p.place.element === priam && p.place.part === 'body',
    )!;
    expect(gone).toMatchObject({ before: true, after: false });
    expect(gone.pieces[0]).toMatchObject({ status: 'removed', text: 'King of Troy.', by: 'bo' });
  });

  it('takes a kept position that does not decode for nowhere, and still works the changes out', async () => {
    const { a, b, ann, at, root, flush } = await two();
    paragraph(a, root, 'Sing, goddess.');
    await flush();
    const since = engineOf(ann, 'ann').moment(Infinity);
    b.transact(() => textOf(b, root).insert(0, 'O '));
    await flush();
    const e = engineOf(ann, 'ann', a);
    // As an earlier version kept them, for a passage gone that held nothing.
    const broken = {
      place: { element: root, part: 'body' as const, path: [0] },
      from: new Uint8Array(),
      to: new Uint8Array(),
      visible: {},
    };
    const reference: Reference = { moment: since.snapshot, accepted: [broken] };
    const passage = e.compare(at, reference).passages[0];
    expect(passage.pieces.find((p) => p.status === 'added')?.text).toBe('O ');
    expect(e.versions({ passage, pieces: passage.pieces }, reference).length).toBe(2);
  });

  it('takes back changes, makes a stretch as it was, and tells its versions', async () => {
    const { a, b, ann, at, root, flush } = await two();
    paragraph(a, root, 'Sing, goddess, the wrath.');
    await flush();
    const since = engineOf(ann, 'ann').moment(Infinity);
    b.transact(() => {
      const t = textOf(b, root);
      t.delete(6, 9);
      t.insert(6, 'muse, ');
    });
    await flush();
    b.transact(() => textOf(b, root).insert(0, 'O '));
    await flush();

    const e = engineOf(ann, 'ann', a);
    const reference: Reference = { moment: since.snapshot, accepted: [] };
    const passage = e.compare(at, reference).passages[0];
    const whole = { passage, pieces: passage.pieces };

    const versions = e.versions(whole, reference);
    expect(versions.length).toBe(3);
    expect(versions[0].pieces.map((p) => p.text).join('')).toBe('Sing, goddess, the wrath.');
    expect(versions[1].by).toEqual(['bo']);
    expect(versions[2].pieces.find((p) => p.status === 'added')?.text).toBe('O ');

    // Bo's change of words is taken back by Ann, as her own change.
    const pieces = passage.pieces.filter((p) => p.text === 'muse, ' || p.text === 'goddess, ');
    expect(applyEdits(a, e.revert([{ passage, pieces }], reference).edits).count).toBe(1);
    expect(textOf(a, root).toString()).toBe('O Sing, goddess, the wrath.');
    await flush();
    const after = e.compare(at, reference).passages[0];
    // Put back as Ann's: what Bo removed stays removed, and Ann's is added.
    expect(find(after, 'goddess, ')).toMatchObject({ status: 'removed', by: 'bo' });
    expect(after.pieces.find((p) => p.status === 'added' && p.text.includes('goddess'))?.by).toBe(
      'ann',
    );
    // It can be undone.
    a.undo();
    expect(textOf(a, root).toString()).toBe('O Sing, muse, the wrath.');

    // The whole stretch as it was when Ann had written it.
    expect(applyEdits(a, e.restore(whole, since.snapshot).edits).count).toBe(1);
    expect(textOf(a, root).toString()).toBe('Sing, goddess, the wrath.');
  });

  it('brings a paragraph that was deleted back where it stood', async () => {
    const { a, b, ann, at, root, flush } = await two();
    paragraph(a, root, 'First.');
    paragraph(a, root, 'Second.');
    paragraph(a, root, 'Third.');
    a.transact(() => {
      const quote = a.fragment(root, 'body')!.get(1) as Y.XmlElement;
      quote.setAttribute('kind', 'quote');
      quote.setAttribute('indent', 2 as unknown as string);
    });
    await flush();
    const since = engineOf(ann, 'ann').moment(Infinity);
    b.transact(() => b.fragment(root, 'body')!.delete(1, 1));
    await flush();
    const e = engineOf(ann, 'ann', a);
    const reference = { moment: since.snapshot, accepted: [] };
    const gone = e.compare(at, reference).passages[0];
    expect(gone).toMatchObject({ before: true, after: false, place: { path: [1] } });
    applyEdits(a, e.revert([{ passage: gone, pieces: gone.pieces }], reference).edits);
    const body = a.fragment(root, 'body')!;
    // With what was said of it, which Yjs deletes with the paragraph.
    const second = body.get(1) as Y.XmlElement;
    expect(second.getAttribute('kind')).toBe('quote');
    expect(second.getAttribute('indent')).toBe(2);
    expect(body.toArray().map((p) => (p as Y.XmlElement).toArray().join(''))).toEqual([
      'First.',
      'Second.',
      'Third.',
    ]);
  });

  it('compares a stretch that was accepted with what was accepted there', async () => {
    const { a, b, ann, at, root, flush } = await two();
    paragraph(a, root, 'Sing, goddess, the wrath.');
    await flush();
    const since = engineOf(ann, 'ann').moment(Infinity);
    b.transact(() => textOf(b, root).insert(0, 'O '));
    await flush();
    let e = engineOf(ann, 'ann');
    const passage = e.compare(at, { moment: since.snapshot, accepted: [] }).passages[0];
    // Ann accepts the whole paragraph as it is.
    const t = textOf(a, root);
    const visible: Record<number, [number, number][]> = {};
    for (const p of passage.pieces)
      if (p.status !== 'removed')
        for (const [client, ranges] of Object.entries(p.items))
          (visible[Number(client)] ??= []).push(...ranges);
    const accepted = {
      place: passage.place,
      from: Y.encodeRelativePosition(Y.createRelativePositionFromTypeIndex(t, 0)),
      to: Y.encodeRelativePosition(Y.createRelativePositionFromTypeIndex(t, t.length, -1)),
      visible,
    };
    e = engineOf(ann, 'ann');
    expect(e.compare(at, { moment: since.snapshot, accepted: [accepted] }).passages).toEqual([]);
    // Written in again: only what is new is a change.
    b.transact(() => textOf(b, root).insert(textOf(b, root).length - 1, ' of Achilles'));
    await flush();
    e = engineOf(ann, 'ann');
    const again = e.compare(at, { moment: since.snapshot, accepted: [accepted] }).passages[0];
    expect(again.pieces.filter((p) => p.status !== 'same').map((p) => p.text)).toEqual([
      ' of Achilles',
    ]);
  });
});

describe('keeping older history less finely', () => {
  const holds = (update: Uint8Array, words: string) =>
    new TextDecoder('utf-8', { fatal: false }).decode(update).includes(words);

  async function written() {
    const { a, ann, root, flush } = await two();
    const steps = [
      () => paragraph(a, root, 'Sing'),
      () => a.transact(() => textOf(a, root).insert(4, ' goddess')),
      () => a.transact(() => textOf(a, root).delete(4, 8)),
      () => a.transact(() => textOf(a, root).insert(4, ' muse')),
    ];
    for (const step of steps) {
      step();
      await flush();
    }
    await a.snapshot(true);
    // Two months ago, a minute apart, within one hour.
    const now = Date.now();
    const base = Math.floor((now - 60 * 24 * 3_600_000) / 3_600_000) * 3_600_000;
    ann.kept.forEach((r, i) => {
      if (i === 0) return;
      r.time = r.until = base + i * 60_000;
    });
    return { a, ann, root, now };
  }

  it('merges the records of an hour into one, without what was made and deleted within it', async () => {
    const { a, ann, root, now } = await written();
    const e = engineOf(ann, 'ann');
    const stretches = e.thin(now, 4, 6, []);
    expect(stretches).toHaveLength(1);
    expect(stretches[0].first).toBe(1);
    expect(stretches[0].count).toBe(ann.kept.length - 1);
    const merged = stretches[0].record;
    expect(merged.kind).toBe('merged');
    expect(holds(merged.update, 'goddess')).toBe(false);
    expect(holds(merged.update, 'muse')).toBe(true);
    // Played again, it is the project as it is.
    const again = new Engine();
    again.load([ann.kept[0], merged]);
    const text = (again.doc.getMap('nodes').get(root) as Y.Map<unknown>).get(
      'body',
    ) as Y.XmlFragment;
    expect((text.get(0) as Y.XmlElement).toArray().join('')).toBe(textOf(a, root).toString());
    // Recent history is left as it is.
    expect(e.thin(now - 50 * 24 * 3_600_000, 4, 6, [])).toEqual([]);
  });

  it('keeps a named moment, and merges nothing across it', async () => {
    const { ann, now } = await written();
    const e = engineOf(ann, 'ann');
    // The moment when "goddess" had been written: before the record that deleted it.
    const at = e.records.findIndex((r) => r.deleted.clients.size) - 1;
    const stretches = e.thin(now, 4, 6, [e.moment(at).snapshot]);
    expect(stretches.length).toBeGreaterThan(0);
    for (const s of stretches) expect(s.first > at || s.first + s.count - 1 <= at).toBe(true);
    // What it shows is kept in what is merged up to it.
    const upTo = stretches.find((s) => s.first + s.count - 1 === at);
    if (upTo) expect(holds(upTo.record.update, 'goddess')).toBe(true);
  });
});

describe('bringing back', () => {
  it('an element as it was, and all that is in view', async () => {
    const { a, b, ann, at, root, flush } = await two();
    const achilles = a.addChild(root, { title: 'Achilles' })!;
    const hector = a.addChild(root, { title: 'Hector' })!;
    paragraph(a, achilles, 'Son of Peleus.');
    paragraph(a, hector, 'Tamer of horses.');
    await flush();
    const e0 = engineOf(ann, 'ann');
    const then = e0.records.length - 1;
    b.transact(() => textOf(b, achilles).insert(0, 'Swift '));
    b.remove([hector]);
    const priam = b.addChild(root, { title: 'Priam' })!;
    await flush();

    let e = engineOf(ann, 'ann', a);
    // The element that is gone comes back, under its own id, with its text.
    applyEdits(a, e.bringBack(at, hector, then));
    expect(a.node(hector)?.title).toBe('Hector');
    expect(textOf(a, hector).toString()).toBe('Tamer of horses.');
    expect(a.tree(at).parent.get(hector)).toBe(root);
    // One that is there has its text as it was.
    applyEdits(a, e.bringBack(at, achilles, then));
    expect(textOf(a, achilles).toString()).toBe('Son of Peleus.');
    expect(a.node(priam)).toBeTruthy();
    // All that is in view: what was not there goes.
    await flush();
    e = engineOf(ann, 'ann', a);
    applyEdits(a, e.bringBack(at, null, then));
    expect(a.node(priam)).toBeUndefined();
    expect(a.tree(at).sequence.map((id) => a.node(id)!.title)).toEqual([
      'Wrath',
      'Achilles',
      'Hector',
    ]);
    // And it is one change, which undo takes back.
    a.undo();
    expect(a.node(priam)).toBeTruthy();
    // A copy of the project as it was.
    const copy = new Y.Doc();
    Y.applyUpdate(copy, e.stateAt(then));
    expect(copy.getMap('nodes').has(priam)).toBe(false);
    expect(copy.getMap('nodes').has(hector)).toBe(true);
  });

  it('a text with the numberings that it had, and where they were turned off', async () => {
    const { a, b, ann, at, root, flush } = await two();
    const scene = a.addChild(root, { title: 'Scene' })!;
    paragraph(a, scene, 'Sing, goddess.');
    const verse = a.addNumbering(root, { name: 'Verse', numbers: 'places' })!;
    const lines = a.addNumbering(root, { numbers: 'lines' })!;
    a.putPlace({ element: scene, steps: [{ block: 0 }], at: 6 }, verse, { number: '3' });
    a.turnNumbering(scene, lines, false);
    await flush();
    const engine = engineOf(ann, 'ann', a);
    const then = engine.records.length - 1;
    const all = () => ({
      blocks: a.blocksOf(scene),
      own: a.node(root)!.numberings,
      off: a.node(scene)!.numberingsOff,
    });
    const before = structuredClone(all());
    b.removeNumbering(root, verse);
    b.changeNumbering(root, lines, { every: 1 });
    b.turnNumbering(scene, lines, true);
    await flush();
    expect(all()).not.toEqual(before);
    applyEdits(a, engine.bringBack(at, null, then));
    expect(all()).toEqual(before);
    // What is as it was is not written again.
    await flush();
    expect(engine.bringBack(at, null, then).filter((edit) => edit.kind === 'said')).toEqual([]);
  });

  it.each(Object.entries({ CAPTIONS, LINES }))(
    'what an earlier version wrote, in the shape of this one: %s',
    async (_name, of) => {
      // The history has the project as it was, and then what brought it into shape.
      const { before, change } = shapingOf('Before', stateOf(of), [])!;
      const store = new Store();
      const [one, other] = [1_000, 2_000];
      store.kept = [
        { kind: 'start', here: true, time: one, until: one, update: before },
        { kind: 'change', here: true, time: other, until: other, update: change },
      ];
      const p = new Project(store);
      p.load(before, [change]);
      const at = firstOf(p);
      const stood = [branchText(p, at), branchText(p, PROJECT)];
      const history = new ProjectHistory(p, 'p', { read: async () => writeRecords(store.read()) });
      p.transact(() => p.fragment(at, 'body')!.delete(0, 5));
      p.addNumbering(PROJECT, { name: 'Since', numbers: 'places' });
      p.remove([p.tree().sequence.at(-1)!]);
      await p.flush();
      expect(branchText(p, at)).not.toBe(stood[0]);
      expect(branchText(p, PROJECT)).not.toBe(stood[1]);
      // One element as it was, and all of it.
      expect(await history.bringBack(PROJECT, at, 0)).toBeGreaterThan(0);
      expect(branchText(p, at)).toBe(stood[0]);
      await history.bringBack(PROJECT, null, 0);
      expect(branchText(p, PROJECT)).toBe(stood[1]);
      expect(holdsOldShape(p.doc)).toBe(false);
      history.stop();
    },
  );
});

describe('a project written as maps', () => {
  it('reads at every moment as one tree, before and after it was brought into shape', async () => {
    const ann = new Store();
    const a = new Project(ann);
    a.load(Y.encodeStateAsUpdate(oldDocument({ part: [p(t('Sing.'))] })), []);
    a.setMe({ id: 'ann', name: 'Ann' });
    // The history begins with the old shape; then the project is opened, which brings it into one.
    await a.setHistory({ on: true });
    await a.flush();
    const before = engineOf(ann, 'ann').records.length - 1;
    a.begin('Wrath');
    await a.flush();
    await a.flush();
    const e = engineOf(ann, 'ann', a);
    // The moment before: the centre and the loose element under the project, which was not made yet.
    const then = e.branchAt(PROJECT, before, null);
    expect(then.order.map((o) => [o.element, o.level, o.before && o.after])).toEqual([
      [PROJECT, 0, true],
      ['centre', 1, true],
      ['part', 2, true],
      ['loose', 1, true],
    ]);
    // Since then, nothing was added, removed or moved as an element: the shape is the same.
    const changes = e.compare(PROJECT, { moment: e.moment(before).snapshot, accepted: [] });
    expect(changes.elements).toEqual([]);
    expect(a.tree().sequence).toEqual([PROJECT, 'centre', 'part', 'loose']);
    // The moment before, looked at from within the centre.
    expect(e.branchAt('centre', before, null).order.map((o) => o.element)).toEqual([
      'centre',
      'part',
    ]);
    // Brought back as it was then, every element stands under the project as it does now.
    const edits = e.bringBack(PROJECT, null, before);
    expect(edits.filter((x) => x.kind === 'remove' || x.kind === 'element')).toEqual([]);
    applyEdits(a, edits);
    expect(a.tree().sequence).toEqual([PROJECT, 'centre', 'part', 'loose']);
    expect(a.node('centre')?.parent).toBe(PROJECT);
  });
});

describe('the history of a project that is open', () => {
  it('is read when it is first asked, follows what is written, and changes the project', async () => {
    const { a, b, ann, at, root, flush } = await two();
    paragraph(a, root, 'Sing, goddess, the wrath.');
    await flush();
    const history = new ProjectHistory(a, 'p', { read: async () => writeRecords(ann.read()) });
    const since = await history.now();
    // Written after the history was read: followed as it is made, before and after it is written.
    b.transact(() => textOf(b, root).insert(0, 'O '));
    await flush();
    b.transact(() => textOf(b, root).insert(textOf(b, root).length - 1, ' of Achilles'));
    const reference = { moment: since.snapshot, accepted: [] };
    const [passage] = (await history.compare(at, reference)).passages;
    const added = passage.pieces.filter((p) => p.status === 'added');
    expect(added.map((p) => [p.text, p.by])).toEqual([
      ['O ', 'bo'],
      [' of Achilles', 'bo'],
    ]);
    const put = await history.revert([{ passage, pieces: added }], reference);
    expect(put).toEqual({ made: [], written: [], gone: [] });
    expect(textOf(a, root).toString()).toBe('Sing, goddess, the wrath.');
    expect((await history.people()).map((p) => p.name).sort()).toEqual(['Ann', 'Bo']);
    history.stop();
  });
});

/** Records of a text written, partly deleted, and written to again: one record for each change. */
function written(): HistoryRecord[] {
  const doc = new Y.Doc();
  const text = doc.getText('t');
  const records: HistoryRecord[] = [];
  let time = 1_000_000;
  doc.on('update', (update: Uint8Array) => {
    time += 1000;
    records.push({ kind: 'change', here: true, time, until: time, update });
  });
  text.insert(0, 'Sing, goddess');
  text.insert(text.length, ', the wrath');
  text.delete(0, 6);
  text.insert(text.length, ' of Achilles');
  text.delete(text.length - 12, 4);
  text.insert(0, 'O ');
  return records;
}

describe('the moments of the history', () => {
  it('are the same however they are asked, one after another or not, and after changes made', () => {
    const records = written();
    const alone = (i: number) => {
      const engine = new Engine();
      engine.load(records);
      return engine.snapshot(i);
    };
    const engine = new Engine();
    engine.load(records);
    for (const i of [3, 1, 5, 0, 4, 2, 3])
      expect(Y.equalSnapshots(engine.snapshot(i), alone(i))).toBe(true);
    // A change made, and written as a record of its own, leaves the moments before it as they were.
    const more = new Y.Doc();
    for (const r of records) Y.applyUpdate(more, r.update);
    let update: Uint8Array | null = null;
    more.on('update', (u: Uint8Array) => (update = u));
    more.getText('t').insert(0, 'Then ');
    engine.change(update!, true);
    engine.written(9_000_000, true, 1);
    expect(engine.records).toHaveLength(records.length + 1);
    for (const i of [2, 4, 5]) expect(Y.equalSnapshots(engine.snapshot(i), alone(i))).toBe(true);
    expect(Y.equalSnapshots(engine.snapshot(6), Y.snapshot(engine.doc))).toBe(true);
  });
});

describe('a history with a record that cannot be applied', () => {
  const broken = (): HistoryRecord[] => {
    const records = written();
    records.splice(2, 0, {
      kind: 'change',
      here: true,
      time: Date.UTC(2026, 9, 18, 12),
      until: Date.UTC(2026, 9, 18, 12),
      update: new Uint8Array([1, 2, 3]),
    });
    return records;
  };

  it('is not shown as if the record had been applied: every question fails with what went wrong', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const engine = new Engine();
    engine.load(broken());
    expect(engine.damaged).toMatch(
      /^change 3 of 7 of the history, written 2026-10-18T12:00:00.000Z, could not be applied: /,
    );
    for (const ask of [
      () => engine.sessions(),
      () => engine.people(),
      () => engine.moment(1),
      () => engine.now(),
      () => engine.stateAt(1),
      () => engine.thin(Date.now(), 0, 0, []),
    ])
      expect(ask).toThrow(engine.damaged!);
    error.mockRestore();
  });

  it('tells the window why, with the answer', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const project = new Project(null);
    project.begin('Wrath');
    const bytes = writeRecords(broken());
    const history = new ProjectHistory(project, 'p', { archive: 'old', read: async () => bytes });
    await expect(history.sessions()).rejects.toThrow(
      /change 3 of 7 of the history.*could not be applied/,
    );
    history.stop();
    error.mockRestore();
  });
});

describe('what a person accepts, kept few', () => {
  /** The first piece that is not the same, accepted as it stands now in the text. */
  const acceptFirst = (project: Project, passage: Passage): Accepted[] => {
    let from = 0;
    for (const piece of passage.pieces) {
      const to = from + (piece.status === 'removed' ? 0 : piece.text.length);
      if (piece.status !== 'same') {
        const { element, part } = passage.place;
        const block = blockAt(project.fragment(element, part), passage.place);
        return acceptStretch(block, { passage, pieces: [piece], now: { from, to }, whole: false });
      }
      from = to;
    }
    return [];
  };

  it('stays one entry for a block over many decisions, and compares as all of them would', async () => {
    const { a, b, ann, at, root, flush } = await two();
    paragraph(a, root, 'Sing goddess the wrath of the son of Peleus that brought pains.');
    await flush();
    const since = engineOf(ann, 'ann').moment(Infinity);
    // Bo writes in many places of the paragraph, apart from each other.
    b.transact(() => {
      const t = textOf(b, root);
      for (const [i, word] of [
        [61, ' countless'],
        [45, ' great'],
        [24, ' grim'],
        [10, ' divine'],
        [4, ' O'],
      ] as const)
        t.insert(i, word);
    });
    await flush();
    const appended: Accepted[] = [];
    let decisions = 0;
    while (decisions < 20) {
      const e = engineOf(ann, 'ann');
      const kept = readReview(a.doc, 'ann');
      const reference = kept ? referenceOf(kept) : { moment: since.snapshot, accepted: [] };
      const passages = e.compare(at, reference).passages;
      // As the entries would have it had every decision been kept by itself.
      const unkept = e.compare(at, { moment: since.snapshot, accepted: appended }).passages;
      expect(passages).toEqual(unkept);
      if (!passages.length) break;
      const passage = passages[0];
      const accepted = acceptFirst(a, passage);
      appended.push(...accepted);
      accept(a.doc, 'ann', since, accepted);
      decisions++;
      expect(readReview(a.doc, 'ann')!.accepted).toHaveLength(1);
      await flush();
    }
    expect(decisions).toBe(5);
  });

  it('forgets what accepts nothing any more when the changes are worked out', async () => {
    const { a, b, ann, at, root, flush } = await two();
    paragraph(a, root, 'Sing, goddess, the wrath.');
    await flush();
    const since = engineOf(ann, 'ann').moment(Infinity);
    b.transact(() => textOf(b, root).insert(4, ' now'));
    await flush();
    const first = () => {
      const kept = readReview(a.doc, 'ann');
      const reference = kept ? referenceOf(kept) : { moment: since.snapshot, accepted: [] };
      const [passage] = engineOf(ann, 'ann').compare(at, reference).passages;
      accept(a.doc, 'ann', since, acceptFirst(a, passage));
    };
    // Ann accepts what Bo wrote; Bo takes it out again, and Ann accepts that too.
    first();
    await flush();
    b.transact(() => textOf(b, root).delete(4, 4));
    await flush();
    first();
    await flush();
    const kept = readReview(a.doc, 'ann')!;
    expect(kept.accepted).toHaveLength(1);
    // The text is as it was at the moment: what was accepted accepts nothing.
    const compared = engineOf(ann, 'ann').compare(at, referenceOf(kept));
    expect(compared.passages).toEqual([]);
    expect(compared.idle).toEqual([0]);
    forgetIdle(
      a.doc,
      'ann',
      compared.idle!.map((i) => kept.accepted[i]),
    );
    const left = readReview(a.doc, 'ann')!;
    expect(left.accepted).toEqual([]);
    expect(engineOf(ann, 'ann').compare(at, referenceOf(left)).passages).toEqual([]);
  });

  it('takes an entry that stands for nowhere as accepting nothing, and one it does not know yet as not', async () => {
    const { a, ann, at, root, flush } = await two();
    paragraph(a, root, 'Sing.');
    await flush();
    const e = engineOf(ann, 'ann');
    const since = e.moment(Infinity);
    const nowhere: Accepted = {
      place: { element: root, part: 'body', path: [0] },
      from: new Uint8Array([1, 2, 3]),
      to: new Uint8Array([1, 2, 3]),
      visible: {},
    };
    const unknown = Y.encodeRelativePosition(
      Y.createRelativePositionFromJSON({ item: { client: 424242, clock: 7 }, assoc: 0 }),
    );
    const later: Accepted = { ...nowhere, from: unknown, to: unknown };
    expect(e.compare(at, { moment: since.snapshot, accepted: [later, nowhere] }).idle).toEqual([1]);
  });
});
