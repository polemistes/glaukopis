import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';

vi.mock('./projects.svelte', async (original) => ({
  ...(await original<typeof import('./projects.svelte')>()),
  openProject: vi.fn(),
}));

import { openProject, projects } from './projects.svelte';
import {
  carryAcross,
  closedHere,
  closeHere,
  closesHere,
  idOf,
  openElsewhere,
  openedHere,
  openHere,
  openProjectId,
  writeElsewhere,
} from './elsewhere';
import { router } from '$lib/state/router.svelte';
import { clipboard, copyElements, cutElements, pasteElements } from '$lib/project/clipboard.svelte';
import { sendElements } from '$lib/project/elements';
import type { Inline } from '$lib/api/text';
import { passageGone } from '$lib/comments/marks';
import { writeBody } from '$lib/project/model/blocks';
import { Project } from '$lib/project/model/project.svelte';
import { noteInNote } from '$lib/project/model/testing';
import { blocksText, paragraph } from '$lib/project/model/text';
import { PROJECT, type Thread } from '$lib/project/model/types';
import { toasts } from '$lib/ui/toast.svelte';

function begun(name: string) {
  const p = new Project(null);
  p.begin(name);
  p.undoManager.clear();
  return p;
}

const titles = (p: Project, ids: string[]) => ids.map((id) => p.node(id)?.title);

afterEach(() => {
  closedHere('iliad');
  closedHere('odyssey');
});

describe('the id of the project open', () => {
  it('is the id it is open under, else the one the route names, else none', () => {
    const iliad = begun('Iliad');
    const opening = begun('Odyssey');
    router.route = { view: 'project', project: 'odyssey' };
    openHere('iliad', iliad);
    expect(openProjectId(iliad)).toBe('iliad');
    // Not yet among those open: the route names it.
    expect(openProjectId(opening)).toBe('odyssey');
    expect(openProjectId()).toBe('odyssey');
    router.route = { view: 'library' };
    expect(openProjectId(opening)).toBe(null);
  });
});

describe('the projects open in the view', () => {
  it('are known by id, and the one open is given, never a second from disk', async () => {
    const iliad = begun('Iliad');
    openHere('iliad', iliad);
    expect(openedHere('iliad')).toBe(iliad);
    expect(idOf(iliad)).toBe('iliad');
    const there = await openElsewhere('iliad');
    expect(there.project).toBe(iliad);
    expect(there.here).toBe(true);
    // Letting it go leaves it open.
    await there.close();
    iliad.addChild(PROJECT, { title: 'Still open' });
    expect(titles(iliad, iliad.tree().children.get(PROJECT) ?? [])).toEqual(['Still open']);
  });

  it('are let go by id, but not when another was opened since under it', () => {
    const one = begun('Iliad');
    const two = begun('Iliad');
    openHere('iliad', one);
    openHere('iliad', two);
    closedHere('iliad', one);
    expect(openedHere('iliad')).toBe(two);
    closedHere('iliad', two);
    expect(openedHere('iliad')).toBeUndefined();
    expect(idOf(two)).toBeNull();
  });

  it('have their sides closed by what the window gave, while it has sides', () => {
    expect(closeHere('iliad')).toBe(false);
    const closed: string[] = [];
    closesHere((id) => closed.push(id));
    expect(closeHere('iliad')).toBe(true);
    expect(closed).toEqual(['iliad']);
    closesHere(null);
    expect(closeHere('iliad')).toBe(false);
  });

  it('are written in as one step their undo takes back, keeping what was done before', async () => {
    const iliad = begun('Iliad');
    const a = iliad.addChild(PROJECT, { title: 'Achilles' })!;
    iliad.checkpoint();
    openHere('iliad', iliad);
    await writeElsewhere('iliad', (p) => p.remove([a]));
    expect(iliad.node(a)).toBeUndefined();
    iliad.undo();
    expect(iliad.node(a)?.title).toBe('Achilles');
    // What was done before is still there to be undone.
    iliad.undo();
    expect(iliad.node(a)).toBeUndefined();
  });
});

describe('a project that is not open', () => {
  const states = new Map<string, Uint8Array>();
  const kept = () => {
    const p = new Project(null);
    p.load(states.get('iliad')!, []);
    return p;
  };
  /** Opened from the disk, which takes a while, and saved whole when it is closed. */
  const slowly = async (id: string) => {
    const p = new Project({
      append: async () => {},
      saveState: async (state) => void states.set(id, state),
    });
    p.load(states.get(id)!, []);
    await new Promise((resolve) => setTimeout(resolve, 5));
    return { info: { id } as never, project: p };
  };
  beforeEach(() => {
    states.set('iliad', Y.encodeStateAsUpdate(begun('Iliad').doc));
    vi.mocked(openProject).mockImplementation(slowly);
  });

  it('is written in by one at a time, so that neither writes over the other', async () => {
    await Promise.all(
      ['Achilles', 'Hector'].map((title) =>
        writeElsewhere('iliad', (p) => p.addChild(PROJECT, { title })),
      ),
    );
    const p = kept();
    expect(titles(p, p.tree().children.get(PROJECT) ?? [])).toEqual(['Achilles', 'Hector']);
  });

  it('is written in as it is open here, where it was being opened as it was asked for', async () => {
    // A side opens it, and has it open once it is read.
    const done = await projects.turn('iliad');
    const written = writeElsewhere('iliad', (p) => p.addChild(PROJECT, { title: 'Achilles' }));
    const { project } = await slowly('iliad');
    openHere('iliad', project);
    done();
    await written;
    expect(titles(project, project.tree().children.get(PROJECT) ?? [])).toEqual(['Achilles']);
  });
});

describe('elements carried from one project to another', () => {
  function two() {
    const from = begun('Iliad');
    const book = from.addChild(PROJECT, { title: 'Book one' })!;
    const a = from.addChild(book, { title: 'Achilles' })!;
    from.addChild(a, { title: 'Peleus' });
    const h = from.addChild(book, { title: 'Hector' })!;
    from.undoManager.clear();
    const to = begun('Odyssey');
    const x = to.addChild(PROJECT, { title: 'Ithaca' })!;
    const y = to.addChild(PROJECT, { title: 'Troy' })!;
    to.undoManager.clear();
    return { from, to, book, a, h, x, y };
  }

  it('are copied there with all under them, and left here', () => {
    const { from, to, a, x } = two();
    const made = carryAcross(from, [a, PROJECT], to, { under: x }, false);
    expect(titles(to, made)).toEqual(['Achilles']);
    expect(to.tree().parent.get(made[0])).toBe(x);
    expect(titles(to, to.tree().children.get(made[0]) ?? [])).toEqual(['Peleus']);
    expect(from.node(a)?.title).toBe('Achilles');
    expect(from.canUndo).toBe(false);
    // One undo there takes the copy back.
    to.undo();
    expect(to.node(made[0])).toBeUndefined();
  });

  it('are moved: made there at the place asked for, and removed here, each one step', () => {
    const { from, to, book, a, h, x, y } = two();
    const made = carryAcross(from, [a, h], to, { under: PROJECT, index: 1 }, true);
    expect(titles(to, to.tree().children.get(PROJECT) ?? [])).toEqual([
      'Ithaca',
      'Achilles',
      'Hector',
      'Troy',
    ]);
    expect(made).toHaveLength(2);
    expect(from.tree().children.get(book) ?? []).toEqual([]);
    expect([x, y]).toHaveLength(2);
    // Undone in either, the move is undone in both, and so done again: nothing is lost between them.
    from.undo();
    expect(from.tree().children.get(book)).toEqual([a, h]);
    expect(to.tree().children.get(PROJECT)).toEqual([x, y]);
    to.redo();
    expect(from.tree().children.get(book) ?? []).toEqual([]);
    expect(titles(to, to.tree().children.get(PROJECT) ?? [])).toEqual([
      'Ithaca',
      'Achilles',
      'Hector',
      'Troy',
    ]);
    to.undo();
    expect(from.tree().children.get(book)).toEqual([a, h]);
    expect(to.tree().children.get(PROJECT)).toEqual([x, y]);
    // What was done before in either is not touched.
    expect(from.canUndo).toBe(false);
    expect(to.canUndo).toBe(false);
  });

  it('are moved by cut and paste between the panes, the two steps one, as for a drag', () => {
    const { from, to, book, a, h, x, y } = two();
    openHere('iliad', from);
    openHere('odyssey', to);
    expect(cutElements(from, [a, h])).toBe(2);
    expect(clipboard.held?.from).toBe('iliad');
    const made = pasteElements(to, { under: PROJECT });
    expect(titles(to, made)).toEqual(['Achilles', 'Hector']);
    expect(from.tree().children.get(book) ?? []).toEqual([]);
    // Undone where they were pasted, they are back where they were cut.
    to.undo();
    expect(to.tree().children.get(PROJECT)).toEqual([x, y]);
    expect(from.tree().children.get(book)).toEqual([a, h]);
    from.redo();
    expect(from.tree().children.get(book) ?? []).toEqual([]);
    expect(titles(to, to.tree().children.get(PROJECT) ?? [])).toEqual([
      'Ithaca',
      'Troy',
      'Achilles',
      'Hector',
    ]);
    from.undo();
    expect(from.tree().children.get(book)).toEqual([a, h]);
    expect(to.tree().children.get(PROJECT)).toEqual([x, y]);
  });

  it('are moved with Move to, to a project open beside, the two steps one, as for a drag', async () => {
    const { from, to, book, a, x, y } = two();
    openHere('odyssey', to);
    expect(await sendElements(from, [a], { project: 'odyssey' }, true)).toBe(1);
    expect(from.tree().children.get(book)).not.toContain(a);
    expect(titles(to, to.tree().children.get(PROJECT) ?? [])).toEqual([
      'Ithaca',
      'Troy',
      'Achilles',
    ]);
    to.undo();
    expect(to.tree().children.get(PROJECT)).toEqual([x, y]);
    expect(from.tree().children.get(book)).toContain(a);
    expect(from.node(a)?.title).toBe('Achilles');
    to.redo();
    expect(from.node(a)).toBeUndefined();
    from.undo();
    expect(from.node(a)?.title).toBe('Achilles');
    expect(to.tree().children.get(PROJECT)).toEqual([x, y]);
  });

  it('go with what was written in them while the other project was being opened', async () => {
    const { from, to, a } = two();
    await sendElements(from, [a], { project: 'odyssey' }, true, async () => {
      from.setTitle(a, 'Achilles, son of Peleus');
      return { project: to, close: async () => {} };
    });
    expect(titles(to, to.tree().children.get(PROJECT) ?? [])).toContain('Achilles, son of Peleus');
    expect(from.node(a)).toBeUndefined();
  });

  it('are given back where they came from when a move is undone, also where something was written there since', () => {
    const { from, to, book, a, h, x } = two();
    from.comment(a, null, 'Look here');
    from.checkpoint();
    const made = carryAcross(from, [a], to, { under: x }, true);
    from.addChild(PROJECT, { title: 'Later' });
    from.checkpoint();
    to.undo();
    expect(to.node(made[0])).toBeUndefined();
    expect(from.tree().children.get(book)).toEqual([a, h]);
    expect(titles(from, from.tree().children.get(a) ?? [])).toEqual(['Peleus']);
    expect(from.comments.on(a)).toHaveLength(1);
    // What was written there since is the first that is undone there, and the elements stay.
    from.undo();
    expect(titles(from, from.tree().children.get(PROJECT) ?? [])).toEqual(['Book one']);
    from.undo();
    expect(from.node(a)?.title).toBe('Achilles');
    // Done again, they are there, and not here.
    to.redo();
    expect(titles(to, to.tree().children.get(x) ?? [])).toEqual(['Achilles']);
    expect(from.node(a)).toBeUndefined();
  });

  it('have in the other project the words of a note that stood within a note, in brackets', () => {
    const { from, to, a } = two();
    noteInNote(from.fragment(a, 'body')!, 'So Homer.');
    copyElements(from, [a]);
    const [copy] = pasteElements(to, { under: PROJECT });
    expect(blocksText(to.blocksOf(copy), true)).toBe(
      'Sing [See: The wrath [So Homer.] of Achilles]',
    );
    expect(to.blocksOf(copy)).toEqual(from.blocksOf(a));
  });

  describe('with comments on them', () => {
    const sent = (from: Project, ids: string[], move: boolean) =>
      sendElements(from, ids, { project: 'odyssey' }, move);
    const pasted = (from: Project, to: Project, ids: string[], cut: boolean) => {
      copyElements(from, ids, cut);
      pasteElements(to, { under: PROJECT });
    };
    it.each([
      ['Move to', (from: Project, _: Project, a: string) => sent(from, [a], true)],
      ['cut and paste', (from: Project, to: Project, a: string) => pasted(from, to, [a], true)],
      [
        'a drag',
        (from: Project, to: Project, a: string) =>
          carryAcross(from, [a], to, { under: PROJECT }, true),
      ],
    ])(
      'take them along by %s, each on its words, and undone they are where they were',
      async (_, move) => {
        const { from, to, a } = two();
        openHere('iliad', from);
        openHere('odyssey', to);
        const text = [
          ...[{ kind: 'text', text: 'Sing', marks: { em: {} } }],
          { kind: 'footnote', content: [{ kind: 'text', text: 'Or tell.', marks: {} }] },
          { kind: 'text', text: ', goddess, the wrath', marks: {} },
        ] as Inline[];
        from.transact(() => writeBody(from.fragment(a, 'body')!, [paragraph(text)]));
        const line = from.fragment(a, 'body')!.get(0) as Y.XmlElement;
        const words = line.toArray().at(-1) as Y.XmlText;
        const place = (index: number, assoc: number) =>
          Y.encodeRelativePosition(Y.createRelativePositionFromTypeIndex(words, index, assoc));
        const on = from.comment(
          a,
          { from: place(2, 0), to: place(9, -1), text: 'goddess' },
          'Who?',
        )!;
        from.reply(on, 'The Muse.');
        from.setCard(on, { x: 40, y: 20 });
        const son = from.tree().children.get(a)![0];
        from.setResolved(from.comment(son, null, 'Settled')!, true);
        const gone = from.comment(
          a,
          { from: place(0, 0), to: place(0, -1), text: 'gone' },
          'Which?',
        )!;
        from.undoManager.clear();
        const byWords = (a: Thread, b: Thread) => a.notes[0].text.localeCompare(b.notes[0].text);
        const said = (p: Project) =>
          [...p.comments.values()]
            .sort(byWords)
            .map(({ element, passage, resolved, card, notes }) => {
              const at = (bytes: Uint8Array) =>
                Y.createAbsolutePositionFromRelativePosition(
                  Y.decodeRelativePosition(bytes),
                  p.doc,
                )!;
              const [begins, ends] = [passage && at(passage.from), passage && at(passage.to)];
              const has =
                begins && ends && begins.type === ends.type && begins.type instanceof Y.XmlText
                  ? begins.type.toString().slice(begins.index, ends.index)
                  : '';
              return [p.node(element)?.title, has, passage?.text, resolved, card, notes];
            });
        const before = said(from);
        expect(before.map((one) => one.slice(0, 4))).toEqual([
          ['Peleus', '', undefined, true],
          ['Achilles', '', 'gone', false],
          ['Achilles', 'goddess', 'goddess', false],
        ]);

        await move(from, to, a);
        expect([from.comments.size, said(to)]).toEqual([0, before]);
        expect(passageGone(to.doc, to.comments.get(gone)!.passage!)).toBe(true);
        to.undo();
        expect([said(from), to.comments.size]).toEqual([before, 0]);
        to.redo();
        expect([from.comments.size, said(to)]).toEqual([0, before]);
      },
    );

    it('leave them where they are copied', async () => {
      const { from, to, a } = two();
      openHere('iliad', from);
      openHere('odyssey', to);
      from.comment(a, null, 'Who?');
      await sent(from, [a], false);
      pasted(from, to, [a], false);
      carryAcross(from, [a], to, { under: PROJECT }, false);
      expect([
        from.comments.size,
        to.comments.size,
        to.tree().children.get(PROJECT)!.length,
      ]).toEqual([...[1, 0, 5]]);
    });
  });

  it('are never in neither: a move is not done again here where it cannot be done again there', () => {
    const { from, to, a, x } = two();
    carryAcross(from, [a], to, { under: x }, true);
    to.undo();
    to.addChild(PROJECT, { title: 'Later' });
    to.checkpoint();
    from.redo();
    expect(from.node(a)?.title).toBe('Achilles');
  });

  describe('where the first is not open', () => {
    /** What is on the disk of a project, as one opened anew reads it. */
    const disk = new Map<string, Uint8Array>();
    const kept = (id: string) => {
      const p = new Project(null);
      p.load(disk.get(id)!, []);
      return p;
    };
    beforeEach(() => {
      vi.mocked(openProject).mockImplementation(async (id: string) => {
        const p = new Project({
          append: async () => {},
          saveState: async (state) => void disk.set(id, state),
        });
        p.load(disk.get(id)!, []);
        return { info: { id } as never, project: p };
      });
    });

    it('are given back on its disk when the paste of what was cut there is undone', async () => {
      const { from, to, book, a, h } = two();
      openHere('iliad', from);
      openHere('odyssey', to);
      cutElements(from, [a]);
      from.setTitle(a, 'Achilles, son of Peleus');
      // The other is shown in the side that showed this one.
      disk.set('iliad', Y.encodeStateAsUpdate(from.doc));
      closedHere('iliad', from);
      await from.close();
      const made = pasteElements(to, { under: PROJECT });
      expect(titles(to, made)).toEqual(['Achilles, son of Peleus']);
      await vi.waitFor(() => expect(kept('iliad').node(a)).toBeUndefined());
      to.undo();
      expect(to.node(made[0])).toBeUndefined();
      await vi.waitFor(() => expect(kept('iliad').tree().children.get(book)).toEqual([a, h]));
      to.redo();
      await vi.waitFor(() => expect(kept('iliad').node(a)).toBeUndefined());
      expect(titles(to, to.tree().children.get(PROJECT) ?? [])).toContain(
        'Achilles, son of Peleus',
      );
    });

    it('stay where they were cut too, where something else is there than what was pasted', async () => {
      const { from, to, a } = two();
      openHere('iliad', from);
      openHere('odyssey', to);
      cutElements(from, [a]);
      closedHere('iliad', from);
      // Another window wrote in it since.
      from.setTitle(a, 'Achilles, son of Peleus');
      disk.set('iliad', Y.encodeStateAsUpdate(from.doc));
      await from.close();
      const said = vi.spyOn(toasts, 'show');
      const error = vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(titles(to, pasteElements(to, { under: PROJECT }))).toEqual(['Achilles']);
      await vi.waitFor(() =>
        expect(said).toHaveBeenLastCalledWith(expect.objectContaining({ kind: 'error' }), 9000),
      );
      expect(kept('iliad').node(a)?.title).toBe('Achilles, son of Peleus');
      error.mockRestore();
    });

    it('are given back when it was closed after the move', async () => {
      const { from, to, book, a, h, x } = two();
      openHere('iliad', from);
      openHere('odyssey', to);
      carryAcross(from, [a], to, { under: x }, true);
      disk.set('iliad', Y.encodeStateAsUpdate(from.doc));
      closedHere('iliad', from);
      await from.close();
      to.undo();
      await vi.waitFor(() => expect(kept('iliad').tree().children.get(book)).toEqual([a, h]));
    });
  });

  it('do not go where there is no element to take them', () => {
    const { from, to, a } = two();
    expect(carryAcross(from, [a], to, { under: 'gone' }, true)).toEqual([]);
    expect(from.node(a)).toBeTruthy();
  });
});
