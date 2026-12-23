/**
 * What the page makes of a thing of the inbox, held to what the core makes
 * of the same (`crates/core/src/notebook/into_document.rs`): each case of
 * `tests/made-documents/` says what came (`thing.json`) and what the device
 * is and its settings say (`making.json`), and the document expected
 * (`expected.json`), in the form both read out of a project's document.
 * The core's test reads the same cases. Run with `MADE_DOCUMENTS_WRITE=1`
 * to write what the page makes as what is expected, and look at it.
 */

import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import type { InboxItem } from '$lib/api/notebook';
import type { ProjectInfo } from '$lib/api/projects';
import { languages } from '$lib/i18n';
import { closedHere, openHere } from '$lib/projects/elsewhere';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';

/** What a case says of the device and its settings. */
interface Making {
  prefix: string;
  device: string;
  writer: string;
  language: string;
  author?: { name: string } & Record<string, string>;
}

const api = vi.hoisted(() => ({
  projects: {
    list: [] as unknown[],
    create: vi.fn(),
    date: vi.fn(),
    closed: vi.fn(),
    closing: vi.fn(),
    folder: vi.fn(),
    folders: [],
  },
  router: { go: vi.fn(), route: { view: 'home' } },
  openProject: vi.fn(),
  toLibrary: vi.fn(),
  making: null as Making | null,
  device: '',
}));

vi.mock('$lib/projects/projects.svelte', () => ({
  projects: api.projects,
  openProject: api.openProject,
}));
vi.mock('$lib/state/router.svelte', () => ({ router: api.router }));
vi.mock('$lib/projects/changes/inbox', () => ({ receiving: () => 'receives' }));
vi.mock('$lib/state/settings.svelte', () => ({
  settings: {
    get value() {
      return { inboxPrefix: api.making?.prefix ?? '' };
    },
  },
  authorOf: () => api.making?.author ?? null,
}));
vi.mock('$lib/files/store.svelte', () => ({
  files: { get: () => undefined, reload: vi.fn() },
}));
vi.mock('$lib/ui/toast.svelte', () => ({
  toasts: { show: vi.fn() },
  notifyError: vi.fn(),
}));
vi.mock('$lib/api/notebook', async (original) => ({
  ...(await original<typeof import('$lib/api/notebook')>()),
  notebookDevice: async () => api.device,
  notebookToLibrary: api.toLibrary,
}));

const { documentsOf } = await import('./into-documents');
const { snippetsOfInbox } = await import('./inbox');
const { loadWhence, forgetWhence } = await import('./whence.svelte');

// The names of a device are in its own time: these cases are of a device in UTC.
vi.stubEnv('TZ', 'UTC');

/** The files of the cases, at the root of the sources, by their paths. */
const files = import.meta.glob('/tests/made-documents/*/*.json', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

/** The words of what Yjs writes as XML, without its elements. */
const words = (xml: string) => xml.replace(/<[^>]*>/g, '');

/** A value as JSON: a shared type of Yjs said as one. */
function plainOf(value: unknown): unknown {
  if (value instanceof Y.AbstractType) return '(shared type)';
  return value === undefined ? null : JSON.parse(JSON.stringify(value));
}

/** The document as the cases say it: as `normal_form` of the core reads it. */
function normalForm(doc: Y.Doc): unknown {
  const sources = new Map<string, unknown>();
  for (const [id, value] of doc.getMap('sources')) {
    const { id: _id, ...rest } = plainOf(value) as Record<string, unknown>;
    sources.set(id, rest);
  }
  const sourceOf = (id: unknown) => (typeof id === 'string' ? (sources.get(id) ?? null) : null);
  const nodes = doc.getMap<Y.Map<unknown>>('nodes');
  const children = new Map<string, [string, string][]>();
  for (const [id, n] of nodes) {
    const parent = n.get('parent');
    if (typeof parent !== 'string') continue;
    const list = children.get(parent) ?? [];
    list.push([String(n.get('order') ?? ''), id]);
    children.set(parent, list);
  }
  for (const list of children.values())
    list.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : 1));
  const element = (id: string): unknown => {
    const n = nodes.get(id);
    if (!n) return null;
    const out: Record<string, unknown> = { sources: [] };
    const facts: Record<string, unknown> = {};
    for (const [key, value] of n) {
      if (key === 'parent' || key === 'order') continue;
      if (key === 'title') out.name = words(String(value));
      else if (key === 'body') {
        const blocks: unknown[] = [];
        for (const el of (value as Y.XmlFragment).toArray()) {
          if (!(el instanceof Y.XmlElement)) continue;
          const block: Record<string, unknown> = {
            block: el.nodeName,
            attributes: Object.fromEntries(
              Object.entries(el.getAttributes())
                .filter(([, v]) => v !== undefined)
                .sort(([a], [b]) => (a < b ? -1 : 1)),
            ),
          };
          if (el.nodeName === 'paragraph') block.words = words(el.toString());
          blocks.push(block);
        }
        out.text = blocks;
      } else if (key === 'sources') out.sources = ((value as string[]) ?? []).map(sourceOf);
      else facts[key] = plainOf(value);
    }
    out.facts = facts;
    out.children = (children.get(id) ?? []).map(([, c]) => element(c));
    return out;
  };
  const files: Record<string, unknown> = {};
  for (const [hash, value] of doc.getMap('files')) {
    const { taken: _taken, source, ...rest } = plainOf(value) as Record<string, unknown>;
    files[hash] = { ...rest, source: sourceOf(source) };
  }
  return { top: element(PROJECT), files };
}

/** The case's names, each a folder. */
const cases = [...new Set(Object.keys(files).map((path) => path.split('/').at(-2)!))].sort();

let made: Map<string, Project>;

beforeEach(() => {
  made = new Map();
  forgetWhence();
  api.toLibrary.mockReset().mockImplementation(async (hash: string) => ({ hash }));
  api.projects.date.mockReset();
  api.projects.create.mockReset().mockImplementation(async (name: string) => {
    const id = `made${made.size + 1}`;
    const p = new Project(null);
    // Begun as the page begins a document it opens: in the language new texts are given, by the writer.
    p.begin(name, api.making?.author ?? null);
    made.set(id, p);
    closedHere(id);
    openHere(id, p);
    return { id, name } as ProjectInfo;
  });
});

describe('a thing of the inbox made a document', () => {
  it('finds the cases', () => expect(cases.length).toBeGreaterThan(5));

  for (const name of cases)
    it(`is made as the core makes it: ${name}`, async () => {
      const folder = `/tests/made-documents/${name}`;
      const read = (file: string) => JSON.parse(files[`${folder}/${file}`]);
      const thing = read('thing.json');
      const making: Making = read('making.json');
      api.making = making;
      api.device = making.device;
      languages.newTexts = making.language;
      await loadWhence();
      const item: InboxItem = {
        url: '',
        html: '',
        alt: '',
        image: null,
        doc: null,
        ...thing,
        files: thing.files.map((f: Record<string, unknown>) => ({
          time: null,
          taken: null,
          place: null,
          camera: null,
          pixels: null,
          turned: null,
          ...f,
        })),
      };
      const ids = await documentsOf((tree) => snippetsOfInbox(tree, [item]));
      // What goes to Files is put there after.
      await new Promise((done) => setTimeout(done, 0));
      expect(ids.length).toBeLessThanOrEqual(1);
      const p = ids.length ? made.get(ids[0])! : null;
      const library = api.toLibrary.mock.calls
        .map(([hash, origin]) => [hash, origin ?? null])
        .sort((a, b) => (`${a[0]} ${a[1]}` < `${b[0]} ${b[1]}` ? -1 : 1));
      const got = {
        name: p ? api.projects.create.mock.calls[0][0] : null,
        made: p ? (api.projects.date.mock.calls[0]?.[1] ?? null) : null,
        library,
        document: p ? normalForm(p.doc) : null,
      };
      if (import.meta.env.MADE_DOCUMENTS_WRITE) {
        // Node's own module, by a name the type check does not follow: the page's sources know no Node.
        const fs = await import(/* @vite-ignore */ `node:${'fs'}`);
        fs.writeFileSync(`.${folder}/expected.json`, `${JSON.stringify(got, null, 2)}\n`);
        return;
      }
      expect(got).toEqual(read('expected.json'));
    });
});
