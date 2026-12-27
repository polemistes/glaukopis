import { afterEach, describe, expect, it, vi } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { toasts } from '$lib/ui/toast.svelte';

vi.mock('$lib/ui/closing', () => ({ beforeClose: () => () => {} }));
vi.mock('$lib/projects/projects.svelte', () => ({
  openProject: vi.fn(),
  projects: {},
  rememberOpened: vi.fn(),
}));
vi.mock('$lib/history/history.svelte', () => ({ historyOf: vi.fn() }));
vi.mock('$lib/sharing/sharing.svelte', () => ({ ProjectSharing: vi.fn() }));

const { OpenProjects } = await import('./open-projects.svelte');
const { TRY_AGAIN } = await import('$lib/projects/elsewhere');

function opener() {
  const calls: string[] = [];
  const project = (id: string) => ({
    nodes: new Map([
      ['project', {}],
      ['chapter', {}],
    ]),
    node: () => ({}),
    comments: new Map([['t1', { id: 't1', notes: [{ id: 'n1' }] }]]),
    close: vi.fn(async () => calls.push(`close ${id}`)),
    snapshot: vi.fn(),
  });
  return {
    calls,
    o: {
      turn: async (id: string) => {
        calls.push(`turn ${id}`);
        return () => void calls.push(`done ${id}`);
      },
      open: vi.fn(async (id: string) => {
        calls.push(`open ${id}`);
        return {
          project: project(id) as never,
          info: {
            id,
            view: {
              at: 'x',
              mode: 'text',
              chat: { id: 'm1', created: '2026-11-13T09:00:00Z' },
              drafts: { chat: 'Shall we', 'answer:t1': 'Yes', 'answer:gone': 'No' },
              commenting: { element: 'chapter' },
            },
          } as never,
        };
      }),
      share: () => ({ sharing: null, shared: false, close: () => {} }),
      here: (id: string) => calls.push(`here ${id}`),
      away: (id: string) => calls.push(`away ${id}`),
      closing: () => {},
      saveView: vi.fn(async (id: string) => calls.push(`save ${id}`)),
      stop: () => {},
    },
  };
}

const settle = () => new Promise((r) => setTimeout(r, 0));

describe('a project that cannot be written', () => {
  afterEach(() => vi.useRealTimers());

  it('stays open where its last side shows something else, until it is on disk', async () => {
    vi.useFakeTimers();
    const said = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { o, calls } = opener();
    let full = true;
    const log: Uint8Array[] = [];
    const p = new Project({
      append: async (update) => {
        if (full) throw new Error('disk full');
        log.push(update);
      },
      saveState: async () => {},
    });
    p.begin('Iliad');
    o.open.mockImplementationOnce(async (id: string) => ({
      project: p as never,
      info: { id, view: null } as never,
    }));
    const open = new OpenProjects(o);
    const one = open.acquire('a');
    await vi.advanceTimersByTimeAsync(0);
    p.addChild(PROJECT, { title: 'Last words' });
    void open.release('a');
    await vi.advanceTimersByTimeAsync(100);
    // It is open yet, as whoever writes in it from elsewhere finds it, and the writer is told.
    expect(p.closed).toBe(false);
    expect(calls).not.toContain('away a');
    expect(toasts.list.map((t) => t.kind)).toEqual(['error']);
    // Gone back to, it is the one that is open, and not one read from the disk.
    expect(open.acquire('a')).toBe(one);
    void open.release('a');
    full = false;
    await vi.advanceTimersByTimeAsync(2 * TRY_AGAIN);
    expect(p.closed).toBe(true);
    expect(calls).toContain('away a');
    expect(open.get('a')).toBeUndefined();
    const q = new Project(null);
    q.load(null, log);
    expect([...q.nodes.values()].map((n) => n.title)).toEqual(['Iliad', 'Last words']);
    said.mockRestore();
  });
});

describe('the projects the sides show', () => {
  it('are opened once, however many sides show them, and let go by the last', async () => {
    const { o, calls } = opener();
    const open = new OpenProjects(o);
    const one = open.acquire('a');
    const two = open.acquire('a');
    expect(one).toBe(two);
    await settle();
    expect(one.state).toBe('open');
    expect(o.open).toHaveBeenCalledTimes(1);
    expect(one.left).toEqual({ at: 'x', mode: 'text' });
    // Who else would open it from disk waits until it is known to be open here.
    expect(calls).toEqual(['turn a', 'open a', 'here a', 'done a']);
    await open.release('a');
    expect(calls).not.toContain('close a');
    await open.release('a');
    expect(calls.slice(-3)).toEqual(['away a', 'save a', 'close a']);
    expect(open.get('a')).toBeUndefined();
  });

  it('bring back the message of the chat read last, and keep the one read since', async () => {
    const { o } = opener();
    const open = new OpenProjects(o);
    const one = open.acquire('a');
    await settle();
    expect(one.chatRead).toEqual({ id: 'm1', created: '2026-11-13T09:00:00Z' });
    one.chatRead = { id: 'm2', created: '2026-11-13T10:00:00Z' };
    expect(one.toStore().chat).toEqual({ id: 'm2', created: '2026-11-13T10:00:00Z' });
    one.chatRead = null;
    expect(one.toStore()).not.toHaveProperty('chat');
  });

  it('bring back what was written and not sent, and keep it until it is sent or given up', async () => {
    const { o } = opener();
    const open = new OpenProjects(o);
    const one = open.acquire('a');
    await settle();
    expect(one.drafts.of('chat')).toBe('Shall we');
    expect(one.drafts.of('answer:t1')).toBe('Yes');
    // An answer whose thread is gone is kept no more.
    expect(one.toStore().drafts).toEqual({ chat: 'Shall we', 'answer:t1': 'Yes' });
    one.drafts.write('chat', 'Shall we begin');
    one.drafts.write('note:t1:n1', 'Changed');
    one.drafts.write('note:t1:gone', 'Changed');
    one.drafts.drop('answer:t1');
    expect(one.toStore().drafts).toEqual({ chat: 'Shall we begin', 'note:t1:n1': 'Changed' });
    // A field emptied is still being written in, and is not kept.
    one.drafts.write('chat', '');
    expect(one.drafts.has('chat')).toBe(true);
    one.drafts.drop('note:t1:n1');
    expect(one.toStore()).not.toHaveProperty('drafts');
  });

  it('bring back the comment that was being begun, and keep it while it is', async () => {
    const { o } = opener();
    const open = new OpenProjects(o);
    const one = open.acquire('a');
    await settle();
    expect(one.commenting).toEqual({ element: 'chapter', passage: null });
    expect(one.toStore().commenting).toEqual({ element: 'chapter' });
    one.commenting = null;
    expect(one.toStore()).not.toHaveProperty('commenting');
  });

  it('keep what another window wrote and did not send, which has the same document open', async () => {
    // The one view that is stored, kept as the core keeps it: of what is not sent, only what is named is taken.
    let stored: Record<string, unknown> = {};
    const saveView = async (_id: string, view: unknown, written: string[]) => {
      const drafts = { ...(stored.drafts as Record<string, string>) };
      const { drafts: mine = {}, commenting, ...now } = view as Record<string, never>;
      for (const field of written) delete drafts[field];
      for (const [field, text] of Object.entries<string>(mine))
        if (written.includes(field)) drafts[field] = text;
      const begun = written.includes('commenting') ? commenting : stored.commenting;
      stored = { ...now, drafts, ...(begun ? { commenting: begun } : {}) };
    };
    const window = () => {
      const { o } = opener();
      const open = o.open.getMockImplementation()!;
      o.open.mockImplementation(async (id) => {
        const opened = (await open(id)) as { info: object };
        return { ...opened, info: { ...opened.info, view: stored } } as never;
      });
      return new OpenProjects({ ...o, saveView });
    };
    const one = window();
    const two = window();
    const first = one.acquire('a');
    const second = two.acquire('a');
    await settle();
    first.drafts.write('comment', 'Half a thought');
    first.commenting = { element: 'chapter', passage: null };
    await one.release('a');
    second.drafts.write('chat', 'Shall we');
    await two.snapshotAll();
    const again = window();
    const third = again.acquire('a');
    await settle();
    expect(third.drafts.of('comment')).toBe('Half a thought');
    expect(third.commenting).toEqual({ element: 'chapter', passage: null });
    expect(third.drafts.of('chat')).toBe('Shall we');
    // What was sent or given up in the one is not brought back by the other, which has it yet.
    second.drafts.drop('chat');
    await two.snapshotAll();
    third.drafts.drop('comment');
    third.commenting = null;
    await again.snapshotAll();
    await two.release('a');
    expect(stored.drafts).toEqual({});
    expect(stored).not.toHaveProperty('commenting');
  });

  it('are there when they are open with what they hold, or known not to open', async () => {
    const { o } = opener();
    const all = new OpenProjects(o);
    expect(all.there('a')).toBe(false);
    all.acquire('a');
    // Being opened, it is not there yet.
    expect(all.there('a')).toBe(false);
    await settle();
    expect(all.there('a')).toBe(true);

    // One that was joined and has not been fetched is open, with nothing in it: not there.
    o.open.mockImplementationOnce(async (id: string) => ({
      project: { nodes: new Map(), node: () => undefined, comments: new Map() } as never,
      info: { id, view: null } as never,
    }));
    all.acquire('joined');
    await settle();
    expect(all.get('joined')!.state).toBe('open');
    expect(all.there('joined')).toBe(false);

    // One that cannot be opened is as much there as it will be.
    o.open.mockImplementationOnce(async () => {
      throw new Error('unreadable');
    });
    all.acquire('broken');
    await settle();
    expect(all.there('broken')).toBe(true);
  });

  it('let go at once of a project let go while it was being opened', async () => {
    const { o, calls } = opener();
    const open = new OpenProjects(o);
    open.acquire('a');
    void open.release('a');
    await settle();
    expect(calls).not.toContain('here a');
  });
});
