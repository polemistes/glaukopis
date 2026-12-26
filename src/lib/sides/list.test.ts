import { describe, expect, it, vi } from 'vitest';

const { settings } = vi.hoisted(() => ({
  settings: {
    value: { projectsList: false, projectsPaneWidth: 300 } as Record<string, unknown>,
    set: vi.fn((key: string, value: unknown) => Object.assign(settings.value, { [key]: value })),
  },
}));

vi.mock('$lib/state/settings.svelte', () => ({ settings }));
const { windowNew } = vi.hoisted(() => ({ windowNew: vi.fn(async () => {}) }));
vi.mock('$lib/api/system', () => ({ windowNew }));

import { projects } from '$lib/projects/projects.svelte';
import {
  FAVOURITES,
  closedOf,
  listOf,
  listPane,
  listUi,
  newWindow,
  PANE_MAX,
  PANE_MIN,
  PANE_WIDTH,
  paneWidth,
  toggleProjectsPane,
  toList,
  toMarked,
  toSearch,
} from './list.svelte';

describe('the pane of projects', () => {
  it('is dragged wider and narrower within its limits', () => {
    expect(paneWidth(240, 30)).toBe(270);
    expect(paneWidth(240, -500)).toBe(PANE_MIN);
    expect(paneWidth(400, 500)).toBe(PANE_MAX);
    // A width that was never kept, or kept wrong, is the given one.
    expect(paneWidth(Number.NaN, 0)).toBe(PANE_WIDTH);
    expect(paneWidth(0, 10)).toBe(PANE_WIDTH + 10);
  });

  it('is opened and closed in its own window, and kept in the settings as the window closes', () => {
    listPane.begin();
    expect(listPane.now).toEqual({ shown: false, width: 300 });
    settings.set.mockClear();
    toggleProjectsPane();
    expect(listPane.shown).toBe(true);
    listPane.width = 320;
    // Not written while the window is open: another window has its own.
    expect(settings.set).not.toHaveBeenCalled();
    listPane.keep();
    expect(settings.value.projectsList).toBe(true);
    expect(settings.value.projectsPaneWidth).toBe(320);
  });

  it('begins in a new window as the window it came from has it', async () => {
    await newWindow('/project/p1');
    expect(windowNew).toHaveBeenLastCalledWith('/project/p1', { shown: true, width: 320 });
    (window as { __glaukopisWindow?: unknown }).__glaukopisWindow = {
      open: null,
      list: { shown: false, width: 200 },
    };
    listPane.begin();
    expect(listPane.now).toEqual({ shown: false, width: 200 });
    delete (window as { __glaukopisWindow?: unknown }).__glaukopisWindow;
  });
});

describe('the three lists', () => {
  it('are shown by their keys, with the pane where it was hidden, and the focus asked for', () => {
    listPane.shown = false;
    listUi.markedAsked = false;
    toMarked('files');
    expect(listPane.shown).toBe(true);
    expect(listPane.which).toBe('files');
    expect(listUi.markedAsked).toBe(true);
  });

  it('give way to the documents where a document or the search is asked for', () => {
    listPane.which = 'references';
    toList('p1');
    expect(listPane.which).toBe('documents');
    listPane.which = 'files';
    toSearch();
    expect(listPane.which).toBe('documents');
  });

  it('are those of what a place shows', () => {
    expect(listOf({ view: 'library' })).toBe('references');
    expect(listOf({ view: 'files' })).toBe('files');
    expect(listOf({ view: 'project', project: 'p' })).toBe('documents');
    expect(listOf({ view: 'home' })).toBe('documents');
  });
});

describe('up from the top of a project', () => {
  it('shows the list where it was hidden, and asks for the row of the project', () => {
    listPane.shown = false;
    toList('p1');
    expect(listPane.shown).toBe(true);
    expect(listUi.focusRow).toBe('p:p1');
  });
});

describe('to the search through the projects', () => {
  it('shows the list where it was hidden, turns its field to what is written, and asks for the cursor in it', () => {
    listPane.shown = false;
    listUi.field = 'names';
    listUi.fieldAsked = false;
    toSearch();
    expect(listPane.shown).toBe(true);
    expect(listUi.field).toBe('texts');
    expect(listUi.fieldAsked).toBe(true);
  });
});

describe('the folders that are closed', () => {
  const folder = (id: string, open?: boolean) => ({ id, name: id, order: id, open });

  it('are closed at the start unless they are to be open there, the favourites as a folder is', () => {
    expect([...closedOf([folder('a'), folder('b', true)], new Map(), true)]).toEqual(['a']);
    expect([
      ...closedOf(
        [folder('a'), folder('b', true)],
        new Map([
          ['b', false],
          ['a', true],
        ]),
        true,
      ),
    ]).toEqual(['b']);
    expect(closedOf([], new Map()).has(FAVOURITES)).toBe(true);
    expect(closedOf([], new Map(), true).has(FAVOURITES)).toBe(false);
    expect(closedOf([], new Map([[FAVOURITES, false]]), true).has(FAVOURITES)).toBe(true);
    expect(closedOf([], new Map([[FAVOURITES, true]])).has(FAVOURITES)).toBe(false);
  });

  it('are closed and opened, and opened to show what is in them', () => {
    projects.folders = [folder('a', true), folder('b', true), folder('c')];
    expect([...listUi.collapsed]).toEqual(['c', FAVOURITES]);
    listUi.toggle(FAVOURITES);
    expect([...listUi.collapsed]).toEqual(['c']);
    listUi.toggle('a');
    listUi.toggle('b');
    expect([...listUi.collapsed].sort()).toEqual(['a', 'b', 'c']);
    listUi.toggle('a');
    expect([...listUi.collapsed].sort()).toEqual(['b', 'c']);
    const before = listUi.byHand;
    // Nothing closed is asked for: nothing changes.
    listUi.reveal(['a', null]);
    expect(listUi.byHand).toBe(before);
    listUi.reveal(['c', 'b']);
    expect(listUi.collapsed.size).toBe(0);
    listUi.setAll(false);
    expect([...listUi.collapsed].sort()).toEqual(['a', 'b', 'c', FAVOURITES]);
  });
});
