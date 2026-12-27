import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { p, project, t } from '$lib/found/testing';
import { writeBody } from '$lib/project/model/blocks';
import { FakeWorker } from '$lib/util/fake-worker';
import type { Answerer } from '$lib/util/worker-client';
import { reader, type Asked } from './reader';

const states = new Map<string, Uint8Array>();
for (const [id, text] of [
  ['a', 'Sing the wrath of Achilles.'],
  ['b', 'No anger here, but wrath.'],
] as const)
  states.set(id, Y.encodeStateAsUpdate(project([p(t(text))]).pr.doc));

vi.mock('$lib/api/projects', () => ({
  projectLoad: async (id: string) => ({ state: states.get(id) ?? null, updates: [] }),
}));

const numbers = vi.fn();
vi.mock('$lib/api/design', () => ({ designNumbers: numbers, designShown: async () => null }));

const info = (id: string) => ({ id, name: id.toUpperCase(), modified: '1' });

vi.mock('$lib/projects/projects.svelte', () => ({
  projects: {
    list: [info('a'), info('b')],
    loaded: true,
    lastOpened: 'a',
    load: async () => {},
    closed: async () => {},
  },
}));

vi.mock('$lib/state/router.svelte', () => ({ router: { go: () => {} } }));

const { everything, labelWordsOf, runsOf } = await import('./everything.svelte');
const { projects } = await import('$lib/projects/projects.svelte');

/** The workers made, each a reader; any of them may be made to die when it is asked to read one project. */
const made: FakeWorker<Answerer<Asked>>[] = [];
let diesReading: string | null = null;

class TestWorker {
  constructor() {
    const answerer = reader();
    const worker: FakeWorker<Answerer<Asked>> = new FakeWorker<Answerer<Asked>>({
      answer(asked) {
        if (asked.kind === 'read' && asked.id === diesReading) {
          queueMicrotask(() => worker.die('out of memory'));
          return new Promise(() => {});
        }
        return answerer.answer(asked);
      },
    });
    made.push(worker);
    return worker;
  }
}

describe('the search through everything, with a worker that fails', () => {
  let error: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    vi.stubGlobal('Worker', TestWorker);
    error = vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    error.mockRestore();
  });

  it('names the project it could not read, ends, and reads it again in a worker begun anew', async () => {
    everything.scope = 'all';
    everything.words = 'wrath';
    diesReading = 'a';
    await everything.search();
    // Not a spinner for ever: the round ends, with the project named. Both
    // were asked for together and failed with the worker; read once more,
    // each by itself, the one fails again and the other is read.
    expect(everything.done).toBe(true);
    expect(everything.reading).toBeNull();
    expect(everything.unread).toEqual(['A']);
    expect(everything.found.map((f) => f.project)).toEqual(['b']);
    expect(made).toHaveLength(3);
    expect(made[0].terminated).toBe(true);
    expect(made[1].terminated).toBe(true);

    // The next round reads the one that failed, in the worker that read the other.
    diesReading = null;
    await everything.search();
    expect(everything.unread).toEqual([]);
    expect(everything.found.map((f) => f.project)).toEqual(['a', 'b']);
    expect(made).toHaveLength(3);
  });

  it('forgets the projects that are gone, and the others when only the last is searched', async () => {
    everything.scope = 'all';
    everything.words = 'wrath';
    await everything.search();
    const worker = made.at(-1)!;
    const forgotten = () =>
      worker.posted
        .map((m) => (m as { question?: Asked }).question)
        .filter((q) => q?.kind === 'forget')
        .map((q) => q!.id);
    everything.scope = 'last';
    await everything.search();
    expect(forgotten()).toEqual(['b']);
    everything.scope = 'all';
    await everything.search();
    const list = projects.list;
    projects.list = [info('b') as (typeof list)[number]];
    await everything.search();
    expect(forgotten()).toEqual(['b', 'a']);
    projects.list = list;
  });
});

describe('the runs the projects are searched in', () => {
  const of = (...words: number[]) => words.map((n, i) => ({ id: String(i), words: n }));
  const ids = (runs: { id: string }[][]) => runs.map((run) => run.map((p) => p.id).join(''));

  it('are many small documents at once, and no more than so many', () => {
    expect(ids(runsOf(of(10, 20, 30, 40, 50), 2, 1000))).toEqual(['01', '23', '4']);
    expect(runsOf([], 2, 1000)).toEqual([]);
  });

  it('are few long ones at a time, each run with one at the least', () => {
    // Together no more than a hundred words, but a document longer than that by itself.
    expect(ids(runsOf(of(60, 30, 20, 500, 10, 10), 10, 100))).toEqual(['01', '2', '3', '45']);
  });

  it('search every project once, in the order they stand', async () => {
    everything.scope = 'all';
    everything.words = 'wrath';
    await everything.search();
    expect(everything.found.map((f) => [f.project, f.name])).toEqual([
      ['a', 'A'],
      ['b', 'B'],
    ]);
    expect(everything.done).toBe(true);
    // A regular expression that is none is said, and nothing is found.
    everything.options.regex = true;
    everything.words = '(wr';
    await everything.search();
    expect(everything.error).not.toBeNull();
    expect(everything.found).toEqual([]);
    everything.options.regex = false;
  });
});

describe('the words a document shows, for the worker', () => {
  it('have the numbers of the chapters that words in it point to, asked for once', async () => {
    const { pr, elements } = project([p(t('The first.'))]);
    const chapter = pr.addChild(elements[0], { title: 'Ebb' })!;
    pr.transact(() =>
      writeBody(pr.fragment(elements[0], 'body')!, [
        p(t('See '), { kind: 'crossref', target: chapter, form: 'full' }, t(' on neap.')),
      ]),
    );
    states.set('b', Y.encodeStateAsUpdate(pr.doc));
    const list = projects.list;
    projects.list = [{ ...list[1], modified: '2' }];
    numbers.mockResolvedValue({
      elements: { [chapter]: { whole: 'Chapter 2.', called: 'Chapter 2', number: '2' } },
      things: {},
      fields: {},
      is: {},
      notes: { at: 'foot', anew: [] },
      made: {},
    });
    everything.words = 'neap';
    await everything.search();
    expect(everything.found[0].found[0].before).toBe('See Chapter 2 on ');
    await everything.search();
    expect(numbers).toHaveBeenCalledTimes(1);
    projects.list = list;
  });

  it('are those of its language, as the text in view has them', () => {
    const said = labelWordsOf({ language: 'nb' });
    expect(said.pointer.figure).toBe('Figur');
    expect(said.citation.locators.chapter).toBe('kap.');
    expect(said.pointer.page).toBe('page of {}');
    const english = labelWordsOf({});
    expect(english.pointer.figure).toBe('Figure');
    expect(english.citation.noDate).toBe('n.d.');
  });
});
