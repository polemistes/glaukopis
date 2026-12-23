import { describe, expect, it, vi } from 'vitest';
import * as encoding from 'lib0/encoding';
import { writeSyncStep1 } from 'y-protocols/sync';
import * as Y from 'yjs';
import { Connection } from '$lib/sharing/connection.svelte';
import { makePortable, portable } from '$lib/projects/portable';
import { Project } from './project.svelte';
import type { Persistence } from './saving.svelte';
import { PROJECT } from './types';
import type { Kept } from './whence';

function project(name: string, persistence: Persistence | null = null) {
  const p = new Project(persistence);
  p.begin(name);
  return p;
}

const WEB = {
  sort: 'web' as const,
  url: 'https://example.org/tides',
  title: 'Tides at Hvaler',
  read: '2026-11-01T10:00:00Z',
};
const ABOUT = { way: 'camera' as const, device: 'Pixel of Ada', writer: 'Ada Lovelace' };

/** Every word of where things came from that the tests write: none of it may be sent. */
const SAID = [
  'example.org',
  'Tides at Hvaler',
  'Pixel of Ada',
  'Ada Lovelace',
  'Bergen harbour',
  'The source book',
  'Deleted phone',
  '2026-10-30T08:00:00Z',
];

// The words are ASCII, the same bytes in UTF-8 and Latin-1.
const holds = (bytes: Uint8Array, word: string) =>
  new TextDecoder('latin1').decode(bytes).includes(word);
const anySaid = (bytes: Uint8Array) => SAID.filter((w) => holds(bytes, w));

/** A project with sources, what is known, when it came, and a file with its source. */
function withWhence(persistence: Persistence | null = null) {
  const p = project('A book', persistence);
  const a = p.addChild(PROJECT, { title: 'Harbours' })!;
  const b = p.addChild(PROJECT, { title: 'Tides' })!;
  p.addSourcesTo(a, [WEB]);
  p.setAbout(a, ABOUT);
  p.transact(() => p.yNodes.get(b)!.set('made', '2026-10-30T08:00:00Z'));
  const source = p.addSource({ sort: 'words', words: 'Bergen harbour' });
  p.holdFile({ hash: 'f'.repeat(64), name: 'harbour.jpg', extension: 'jpg' }, source);
  // An element deleted, which the undo keeps with what was known of it.
  const gone = p.addChild(PROJECT, { title: 'Gone' })!;
  p.setAbout(gone, { device: 'Deleted phone' });
  p.checkpoint();
  p.remove([gone]);
  return { p, a, b };
}

/** A socket that keeps what is sent on it. */
class Socket {
  readyState = 0;
  binaryType = 'blob';
  sent: Uint8Array[] = [];
  onopen: (() => void) | null = null;
  onmessage: ((event: MessageEvent) => void) | null = null;
  onclose: ((event: CloseEvent) => void) | null = null;
  onerror: (() => void) | null = null;
  send(message: Uint8Array) {
    this.sent.push(new Uint8Array(message));
  }
  close() {
    this.readyState = 3;
  }
  open() {
    this.readyState = 1;
    this.onopen?.();
  }
  /** What the server says first: that it has nothing. */
  hear() {
    const encoder = encoding.createEncoder();
    encoding.writeVarUint(encoder, 0);
    writeSyncStep1(encoder, new Y.Doc());
    this.onmessage?.({ data: encoding.toUint8Array(encoder).buffer } as MessageEvent);
  }
}

describe('where things came from, where it stays here', () => {
  it('is taken out of the document and read as before', () => {
    const { p, a, b } = withWhence();
    expect(anySaid(Y.encodeStateAsUpdate(p.doc)).length).toBeGreaterThan(0);
    p.takeOut();
    expect(p.whenceHere).toBe(true);
    expect(anySaid(Y.encodeStateAsUpdate(p.doc))).toEqual([]);
    // Read as before.
    expect(p.sourcesOf(a)).toMatchObject([{ sort: 'web', url: WEB.url }]);
    expect(p.node(a)!.about).toEqual(ABOUT);
    expect(p.node(b)!.made).toBe('2026-10-30T08:00:00Z');
    const file = p.fileOf('f'.repeat(64))!;
    expect(file.name).toBe('harbour.jpg');
    expect(p.sources.get(file.source!)).toMatchObject({ words: 'Bergen harbour' });
    // Nothing of it can be undone back into the document.
    expect(p.canUndo).toBe(false);
  });

  it('is in none of the bytes sent to the server, nor in a change made after', async () => {
    const { p } = withWhence();
    p.takeOut();
    const sockets: Socket[] = [];
    const connection = new Connection(p.doc, p.awareness, {
      ticket: async () => 'ws://server/room',
      socket: () => {
        const socket = new Socket();
        sockets.push(socket);
        return socket as unknown as WebSocket;
      },
    });
    await vi.waitFor(() => expect(sockets).toHaveLength(1));
    const socket = sockets[0];
    socket.open();
    socket.hear();
    // What the server lacks went: the whole project.
    expect(socket.sent.some((m) => holds(m, 'Harbours'))).toBe(true);

    // An element carried in from another project, with its sources and what is known.
    const from = project('The source book');
    const c = from.addChild(PROJECT, { title: 'Carried' })!;
    from.addSourcesTo(c, [{ sort: 'words', words: 'Bergen harbour' }]);
    from.setAbout(c, ABOUT);
    const [made] = makePortable(p, portable(from, [c], 'p-from'), { under: PROJECT }, 'p-here');
    // And a source and what is known given to an element already there.
    const d = p.addChild(PROJECT, { title: 'Written here' })!;
    p.addSourcesTo(d, [WEB]);
    p.setAbout(d, { device: 'Pixel of Ada' });

    const sent = socket.sent.filter((m) => m.length);
    expect(sent.some((m) => holds(m, 'Carried'))).toBe(true);
    for (const m of sent) expect(anySaid(m)).toEqual([]);
    // Here it is all there.
    expect(p.sourcesOf(made).map((s) => s.sort)).toEqual(['words', 'element']);
    expect(p.sourcesOf(made)[1]).toMatchObject({ projectName: 'The source book' });
    expect(p.node(made)!.about).toEqual(ABOUT);
    expect(p.sourcesOf(d)).toMatchObject([{ url: WEB.url }]);
    connection.stop();
  });

  it('goes and comes with the element undone and done again, and never comes into the document', () => {
    const { p } = withWhence();
    p.takeOut();
    const e = p.addChild(PROJECT, { title: 'New' })!;
    p.checkpoint();
    p.addSourcesTo(e, [WEB]);
    p.setAbout(e, { device: 'Pixel of Ada' });
    p.checkpoint();
    expect(p.node(e)!.about).toEqual({ device: 'Pixel of Ada' });
    // Giving it changed nothing in the document, and is no step of its own.
    p.undo();
    expect(p.node(e)).toBeUndefined();
    p.redo();
    expect(p.node(e)!.about).toEqual({ device: 'Pixel of Ada' });
    expect(p.sourcesOf(e)).toHaveLength(1);
    expect(anySaid(Y.encodeStateAsUpdate(p.doc))).toEqual([]);
  });

  it('is kept on this computer, each time it changes', async () => {
    const saved: (Kept | null)[] = [];
    const persistence: Persistence = {
      append: async () => {},
      saveState: async () => {},
      saveKept: async (kept) => void saved.push(kept),
    };
    const { p, a } = withWhence(persistence);
    p.takeOut();
    await p.keptSaved();
    expect(saved.at(-1)?.elements[a].about).toEqual(ABOUT);
    expect(Object.values(saved.at(-1)!.sources).map((s) => s.sort)).toEqual(['web', 'words']);

    // Read again from what was kept, by a project opened anew.
    const again = new Project(null);
    again.loadKept(saved.at(-1));
    again.load(Y.encodeStateAsUpdate(p.doc), []);
    expect(again.sourcesOf(a)).toMatchObject([{ url: WEB.url }]);
    expect(again.node(a)!.about).toEqual(ABOUT);

    // Taken away, it is kept no more.
    p.setSources(a, []);
    p.setAbout(a, {});
    await p.keptSaved();
    expect(saved.at(-1)?.elements[a]).toBeUndefined();
    expect(p.sourcesOf(a)).toEqual([]);
  });

  it('goes back into the document, which says no more that it stays here', () => {
    const { p, a, b } = withWhence();
    p.takeOut();
    p.putBack();
    expect(p.whenceHere).toBe(false);
    expect(p.kept).toBeNull();
    const state = Y.encodeStateAsUpdate(p.doc);
    expect(holds(state, 'Tides at Hvaler')).toBe(true);
    expect(holds(state, 'Pixel of Ada')).toBe(true);
    expect(p.sourcesOf(a)).toMatchObject([{ url: WEB.url }]);
    expect(p.node(b)!.made).toBe('2026-10-30T08:00:00Z');
    expect(p.fileOf('f'.repeat(64))!.source).not.toBeNull();
    // And changes write it into the document again.
    p.setAbout(b, { device: 'Pixel of Ada' });
    expect(p.yNodes.get(b)!.get('about')).toEqual({ device: 'Pixel of Ada' });
  });

  it('is taken out of a copy that goes nowhere shared without the copy saying so', () => {
    const { p } = withWhence();
    p.takeOut({ mark: false });
    expect(p.whenceHere).toBe(false);
    expect(p.yMeta.has('whence')).toBe(false);
    expect(anySaid(Y.encodeStateAsUpdate(p.doc))).toEqual([]);
  });

  it('follows a project shared by another: the copy that receives it keeps what it writes here', () => {
    const { p } = withWhence();
    p.takeOut();
    const other = new Project(null);
    other.load(Y.encodeStateAsUpdate(p.doc), []);
    expect(other.whenceHere).toBe(true);
    const e = other.addChild(PROJECT, { title: 'Theirs' })!;
    other.addSourcesTo(e, [WEB]);
    expect(anySaid(Y.encodeStateAsUpdate(other.doc))).toEqual([]);
    expect(other.sourcesOf(e)).toHaveLength(1);
  });
});
