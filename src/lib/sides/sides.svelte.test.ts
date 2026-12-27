import { describe, expect, it } from 'vitest';
import type { Place } from '$lib/api/arrangement';
import { emptySources } from './sources';
import type { Sources, MapSide, SideSpec } from '$lib/api/arrangement';
import type { SourcesOf } from './sources.svelte';
import { Sides, besideOnArrival, isMap, paneParts } from './sides.svelte';

/** The sources of the projects, kept here as the store keeps them, at once. */
class FakeSources implements SourcesOf {
  by = new Map<string, Sources>();
  forgotten: string[] = [];
  of(project: string) {
    return this.by.get(project) ?? emptySources();
  }
  change(project: string, change: (s: Sources) => Sources) {
    this.by.set(project, change(this.of(project)));
  }
  changeHeld(change: (s: Sources) => Sources) {
    for (const project of this.by.keys()) this.change(project, change);
  }
  place(project: string, id: string, place: Place) {
    const tab = this.by.get(project)?.tabs.find((t) => t.id === id);
    if (tab) tab.place = { ...place };
  }
  forget(project: string) {
    this.forgotten.push(project);
    this.by.delete(project);
  }
}

const withSources = () => {
  const store = new FakeSources();
  return { s: new Sides(store), store };
};

/** The sides as maps: these tests open projects alone. */
const maps = (sides: SideSpec[]): MapSide[] => sides.filter(isMap);

const route = (project: string, at?: string) => ({ view: 'project' as const, project, at });
const panes = {
  document: false,
  tab: 'references' as const,
  marks: true,
  documentWidth: 0,
  pagesPanel: true,
  pagesPanelWidth: 0,
};

describe('the sides of the window', () => {
  it('open a project in the active side, and leave the other as it was', () => {
    const s = new Sides(new FakeSources());
    s.open('a');
    expect(maps(s.sides).map((x) => x.project)).toEqual(['a']);
    expect(maps(s.sides)[0].at).toBeNull();
    s.beside('b', 'e');
    expect(maps(s.sides).map((x) => x.project)).toEqual(['a', 'b']);
    expect(s.index).toBe(1);
    const first = s.sides[0].key;
    s.open('c');
    expect(maps(s.sides).map((x) => x.project)).toEqual(['a', 'c']);
    expect(s.sides[0].key).toBe(first);
  });

  it('turn a side to another element of its project without making it anew', () => {
    const s = new Sides(new FakeSources());
    s.open('a', 'x');
    const key = s.active!.key;
    s.open('a', 'y', 'text');
    expect(s.active).toMatchObject({ key, at: 'y', mode: 'text' });
  });

  it('show the element in view both ways, and close the side without the focus', () => {
    const s = new Sides(new FakeSources());
    s.open('a', 'x', 'diagram');
    s.bothWays();
    expect(maps(s.sides).map((x) => [x.project, x.at, x.mode])).toEqual([
      ['a', 'x', 'diagram'],
      ['a', 'x', 'text'],
    ]);
    s.switchSides();
    expect(s.mirrored).toBe(true);
    s.close(s.sides[1].key);
    expect(s.sides).toHaveLength(1);
    expect(s.mirrored).toBe(false);
  });

  it('close every side of a project, and are none after the last', () => {
    const s = new Sides(new FakeSources());
    s.open('a');
    s.beside('a', 'y');
    s.closeProject('a');
    expect(s.sides).toEqual([]);
    expect(s.active).toBeUndefined();
  });

  it('are laid out as they were kept where the place names the active side kept', () => {
    const s = new Sides(new FakeSources());
    s.open('a', 'x');
    s.beside('b', 'y', 'text');
    s.switchSides();
    s.split = 0.3;
    const kept = JSON.parse(JSON.stringify(s.toKeep({ ...panes, document: true })));
    expect(kept).toMatchObject({ focused: 1, mirrored: true, split: 0.3, document: true });

    const again = new Sides(new FakeSources());
    again.arrange(kept, route('b'));
    expect(maps(again.sides).map((x) => [x.project, x.at, x.mode])).toEqual([
      ['a', 'x', 'diagram'],
      ['b', 'y', 'text'],
    ]);
    expect([again.index, again.mirrored, again.split]).toEqual([1, true, 0.3]);
    expect(paneParts(kept).document).toBe(true);
  });

  it('are one side at the place where it names another project, or a project kept is gone', () => {
    const kept = {
      sides: [
        { kind: 'map', project: 'a', at: 'x' },
        { kind: 'map', project: 'b' },
      ],
      focused: 0,
    } as never;
    const s = new Sides(new FakeSources());
    s.arrange(kept, route('c', 'e'));
    expect(maps(s.sides).map((x) => [x.project, x.at])).toEqual([['c', 'e']]);
    s.arrange(kept, route('a'), (id) => id !== 'b');
    expect(maps(s.sides).map((x) => x.project)).toEqual(['a']);
    s.arrange({ sides: 'nonsense' } as never, route('a'));
    expect(maps(s.sides).map((x) => x.project)).toEqual(['a']);
  });

  it('are those that are left where the project of the address was among them and is gone', () => {
    const map = (project: string) => ({ kind: 'map', project });
    const gone = (id: string) => id !== 'a';
    const s = new Sides(new FakeSources());
    s.arrange({ sides: [map('a'), map('b')], focused: 0 } as never, route('a'), gone);
    expect(maps(s.sides).map((x) => x.project)).toEqual(['b']);
    // Alone, it leaves none, and the window stays at the start screen.
    s.arrange({ sides: [map('a')], focused: 0 } as never, route('a'), gone);
    expect(s.sides).toEqual([]);
    // One that is gone and was not in view is said to be, as where a link leads to it.
    s.arrange({ sides: [map('b')], focused: 0 } as never, route('a'), gone);
    expect(maps(s.sides).map((x) => x.project)).toEqual(['a']);
  });

  it('read the tabs of an older arrangement: what is gone as the references, the pictures as the images', () => {
    expect(paneParts({ tab: 'look' } as never).tab).toBe('references');
    expect(paneParts({ tab: 'pictures' } as never).tab).toBe('images');
    expect(paneParts({ tab: 'history', documentWidth: 300 })).toMatchObject({
      tab: 'history',
      documentWidth: 300,
    });
  });

  it('keep the panel beside the pages, which is open where nothing was said of it', () => {
    expect(paneParts(null)).toMatchObject({ pagesPanel: true, pagesPanelWidth: 0 });
    const kept = { ...panes, pagesPanel: false, pagesPanelWidth: 410 };
    expect(paneParts(new Sides(new FakeSources()).toKeep(kept))).toMatchObject({
      pagesPanel: false,
      pagesPanelWidth: 410,
    });
  });

  it('show a file beside the map, among its sources, and go to its tab when it is shown again', () => {
    const { s, store } = withSources();
    s.open('a', 'x');
    s.showFile('f', { page: 3, at: 0 });
    expect(s.sides.map((x) => x.kind)).toEqual(['map', 'tabs']);
    expect(s.index).toBe(1);
    expect(s.active).toMatchObject({ kind: 'tabs', project: 'a', own: null });
    // The panes follow the map of the other side while the file has the focus.
    expect(s.map).toMatchObject({ project: 'a' });
    expect(s.across).toBe(false);
    s.showFile('g');
    s.showFile('f');
    const tabs = store.of('a');
    expect(tabs.tabs.map((t) => t.file)).toEqual(['f', 'g']);
    expect(s.activeTab(s.active!.key)).toMatchObject({ file: 'f', place: { page: 3, at: 0 } });
    expect(s.sides).toHaveLength(2);
  });

  it('take the other of two maps for the side with tabs, of the project that has the focus', () => {
    const { s } = withSources();
    s.open('a', 'x');
    s.beside('b', 'y');
    s.focus(s.sides[0].key);
    s.showFile('f');
    expect(s.sides.map((x) => x.kind)).toEqual(['map', 'tabs']);
    expect(s.active).toMatchObject({ kind: 'tabs', project: 'a' });
  });

  it('follow the project beside, keep it when the map closes, and take the one the window was last in', () => {
    const { s, store } = withSources();
    s.open('a', 'x');
    s.showFile('f');
    const file = s.active!.key;
    s.close(s.sides[0].key);
    expect(s.sides).toHaveLength(1);
    expect(s.active).toMatchObject({ key: file, project: 'a' });
    s.beside('b', 'y');
    expect(s.byKey(file)).toMatchObject({ project: 'b' });
    expect(store.of('b').tabs).toEqual([]);
    expect(store.of('a').tabs.map((t) => t.file)).toEqual(['f']);
    expect(s.lastProject).toBe('b');
    s.clear();
    s.showFile('g');
    expect(s.active).toMatchObject({ kind: 'tabs', project: 'b' });
  });

  it('give a side of no project its own tabs, and give them to the first project beside it', () => {
    const { s, store } = withSources();
    s.showFile('f', { page: 4, at: 0.5 });
    expect(s.active).toMatchObject({ kind: 'tabs', project: null });
    expect(s.activeTab(s.active!.key)?.file).toBe('f');
    s.beside('a', 'x');
    const file = s.sides.find((x) => x.kind === 'tabs')!;
    expect(file).toMatchObject({ project: 'a', own: null });
    expect(store.of('a').tabs).toMatchObject([{ file: 'f', place: { page: 4, at: 0.5 } }]);
  });

  it('show a file chosen in the tree of a map side in that side, of the project beside or its own', () => {
    const { s, store } = withSources();
    s.open('a', 'x');
    s.beside('b', 'y');
    s.showFileIn(s.sides[0].key, 'f');
    expect(s.sides.map((x) => x.kind)).toEqual(['tabs', 'map']);
    expect(s.sides[0]).toMatchObject({ project: 'b' });
    expect(store.of('b').tabs.map((t) => t.file)).toEqual(['f']);
    const one = withSources();
    one.s.open('c', 'z');
    one.s.showFileIn(one.s.sides[0].key, 'g');
    expect(one.s.sides).toMatchObject([{ kind: 'tabs', project: 'c' }]);
  });

  it('close a tab, the side with its last, and the other tabs; open one again; step round them', () => {
    const { s, store } = withSources();
    s.open('a', 'x');
    s.showFile('f');
    const key = s.active!.key;
    s.showFile('g');
    const [f, g] = store.of('a').tabs;
    s.again(key, g.id);
    expect(store.of('a').tabs.map((t) => t.file)).toEqual(['f', 'g', 'g']);
    s.stepTab(key, 1);
    expect(s.activeTab(key)?.id).toBe(f.id);
    s.closeOtherTabs(key, f.id);
    expect(store.of('a').tabs.map((t) => t.id)).toEqual([f.id]);
    s.closeTab(key, f.id);
    expect(s.sides.map((x) => x.kind)).toEqual(['map']);
    expect(store.of('a').tabs).toEqual([]);
  });

  it('keep the place of a tab without a change of the sources, and its zoom with one', () => {
    const { s, store } = withSources();
    s.open('a', 'x');
    s.showFile('f');
    const key = s.active!.key;
    const before = store.of('a');
    const id = before.tabs[0].id;
    s.setPlace(key, id, { page: 9, at: 0.3 });
    expect(store.of('a')).toBe(before);
    expect(store.of('a').tabs[0].place).toEqual({ page: 9, at: 0.3 });
    s.setTabZoom(key, id, 2);
    expect(store.of('a')).not.toBe(before);
    expect(store.of('a').tabs[0].zoom).toBe(2);
    s.setFile(key, 'f2');
    expect(store.of('a').tabs[0]).toMatchObject({
      file: 'f2',
      place: { page: 1, at: 0 },
      zoom: null,
    });
  });

  it('keep a side with tabs with the window by its project, and the project the window was last in', () => {
    const { s } = withSources();
    s.open('a', 'x');
    s.showFile('f');
    const kept = JSON.parse(JSON.stringify(s.toKeep(panes)));
    expect(kept.lastProject).toBe('a');
    const again = withSources().s;
    again.arrange(kept, route('a', 'x'));
    expect(again.sides.map((x) => x.kind)).toEqual(['map']);
    const asLeft = withSources().s;
    asLeft.arrange({ ...kept, focused: 0 }, route('a', 'x'));
    expect(asLeft.sides).toMatchObject([{ kind: 'map' }, { kind: 'tabs', project: 'a' }]);
    expect(asLeft.lastProject).toBe('a');
    const gone = withSources().s;
    gone.arrange({ ...kept, focused: 0 }, route('b'), (id) => id !== 'a');
    expect(gone.sides).toMatchObject([{ kind: 'map', project: 'b' }]);
    expect(gone.lastProject).toBe('b');
  });

  it('show a file the place names among the sources of the window as it was kept', () => {
    const { s, store } = withSources();
    s.open('a', 'x');
    const kept = JSON.parse(JSON.stringify(s.toKeep(panes)));
    s.arrange(kept, { view: 'file', file: 'f', page: 2 });
    expect(s.sides).toMatchObject([
      { kind: 'map', project: 'a' },
      { kind: 'tabs', project: 'a' },
    ]);
    expect(store.of('a').tabs).toMatchObject([{ file: 'f', place: { page: 2, at: 0 } }]);
  });

  it('show a file among the tabs of the project the place names, that project beside it', () => {
    const { s, store } = withSources();
    s.open('a', 'x');
    s.showFile('g');
    const kept = JSON.parse(JSON.stringify(s.toKeep(panes)));
    // The window showed another project: the one named comes in its place, its tabs beside it.
    s.arrange(kept, { view: 'file', file: 'f', project: 'b' });
    expect(s.sides).toMatchObject([
      { kind: 'map', project: 'b' },
      { kind: 'tabs', project: 'b' },
    ]);
    expect(maps(s.sides)[0].arriving).toBeUndefined();
    expect(store.of('b').tabs.map((t) => t.file)).toEqual(['f']);
    expect(store.of('a').tabs.map((t) => t.file)).toEqual(['g']);
    // The project's own map in the window: it stays, and the file goes among its tabs.
    const same = withSources();
    same.s.arrange(kept, { view: 'file', file: 'f', project: 'a' });
    expect(same.s.sides).toMatchObject([
      { kind: 'map', project: 'a', at: 'x' },
      { kind: 'tabs', project: 'a' },
    ]);
    expect(same.store.of('a').tabs.map((t) => t.file)).toEqual(['f']);
  });

  it("show a file among a project's tabs from where the window is, the project brought beside it", () => {
    const { s, store } = withSources();
    s.open('a', 'x');
    s.beside('c');
    s.showFileOf('a', 'f');
    expect(s.sides).toMatchObject([
      { kind: 'map', project: 'a' },
      { kind: 'tabs', project: 'a' },
    ]);
    expect(store.of('a').tabs.map((t) => t.file)).toEqual(['f']);
  });

  it('open the tabs of the project beside as they were, adding none', () => {
    const { s, store } = withSources();
    s.open('a', 'x');
    s.showTabs();
    expect(s.sides).toMatchObject([{ kind: 'map' }, { kind: 'tabs', project: 'a' }]);
    expect(s.index).toBe(1);
    expect(store.of('a').tabs).toEqual([]);
    // With a side with tabs there, it gets the focus, and nothing more.
    s.focus(s.sides[0].key);
    s.showTabs();
    expect(s.sides).toHaveLength(2);
    expect(s.index).toBe(1);
    // With two maps, in the other side's place, of the project with the focus.
    const two = withSources().s;
    two.open('a', 'x');
    two.beside('b', 'y');
    two.focus(two.sides[0].key);
    two.showTabs();
    expect(two.sides).toMatchObject([
      { kind: 'map', project: 'a' },
      { kind: 'tabs', project: 'a' },
    ]);
    // With nothing, a side of no project, or of the one the window was last in.
    const none = withSources().s;
    none.showTabs();
    expect(none.sides).toMatchObject([{ kind: 'tabs', project: null }]);
  });

  it('mark a project come from the list as arriving, and not one of the window as it was left', () => {
    const { s } = withSources();
    s.open('a', 'x');
    expect(s.active).toMatchObject({ arriving: true });
    const kept = JSON.parse(JSON.stringify(s.toKeep(panes)));
    expect(kept.sides[0]).not.toHaveProperty('arriving');
    const asLeft = withSources().s;
    asLeft.arrange(kept, route('a', 'x'));
    expect(asLeft.active).not.toHaveProperty('arriving');
    const other = withSources().s;
    other.arrange(kept, route('b'));
    expect(other.active).toMatchObject({ project: 'b', arriving: true });
  });

  it('bring what stood beside a project where the other side is free', () => {
    const map = (project: string): SideSpec => ({
      kind: 'map',
      key: 'k',
      project,
      at: null,
      mode: 'text',
      outline: false,
    });
    const file: SideSpec = { kind: 'tabs', key: 'f', project: 'a', own: null };
    const tabs = { kind: 'tabs' } as const;
    const both = { kind: 'map', at: 'x', mode: 'diagram' } as const;
    expect(besideOnArrival(tabs, undefined)).toBe('tabs');
    expect(besideOnArrival(both, undefined)).toBe('map');
    expect(besideOnArrival(both, file)).toBe('map');
    expect(besideOnArrival(tabs, file)).toBeNull();
    expect(besideOnArrival(tabs, map('b'))).toBeNull();
    expect(besideOnArrival(both, map('a'))).toBeNull();
    expect(besideOnArrival(null, undefined)).toBeNull();
  });

  it('bring nothing where nothing stood beside a project, and close what the project before it left there', () => {
    const map: SideSpec = {
      kind: 'map',
      key: 'k',
      project: 'a',
      at: null,
      mode: 'text',
      outline: false,
    };
    const file: SideSpec = { kind: 'tabs', key: 'f', project: 'a', own: null };
    const tabs = { kind: 'tabs' } as const;
    const both = { kind: 'map', at: 'x', mode: 'diagram' } as const;
    // The tabs and the second view of the project before it went with that project.
    expect(besideOnArrival(null, file, true)).toBe('nothing');
    expect(besideOnArrival(null, map, true)).toBe('nothing');
    expect(besideOnArrival(tabs, map, true)).toBe('tabs');
    expect(besideOnArrival(both, map, true)).toBe('map');
    expect(besideOnArrival(tabs, file, true)).toBeNull();
    // What was put beside it on purpose, and tabs of no project, stay.
    expect(besideOnArrival(null, file)).toBeNull();
    expect(besideOnArrival(null, map)).toBeNull();
  });

  it('mark what the project before left beside as freed: its tabs and its second view, not another project', () => {
    const { s } = withSources();
    s.open('a', 'x');
    s.showFile('f');
    s.focus(maps(s.sides)[0].key);
    s.open('b');
    expect(s.active).toMatchObject({ project: 'b', freed: true });
    expect(JSON.parse(JSON.stringify(s.toKeep(panes))).sides[s.focused]).not.toHaveProperty(
      'freed',
    );

    const two = withSources().s;
    two.open('a', 'x');
    two.beside('c', 'y');
    two.open('b');
    expect(two.active).toMatchObject({ project: 'b' });
    expect(two.active).not.toHaveProperty('freed');

    const twice = withSources().s;
    twice.open('a', 'x');
    twice.beside('a', 'y');
    twice.open('b');
    expect(twice.active).toMatchObject({ project: 'b', freed: true });
  });

  it('show the file that took the stead of another in its tabs, of a project and of none, at the place', () => {
    const { s, store } = withSources();
    const alone = s.showFile('old', { page: 143, at: 0.5 });
    s.fileReplaced('old', 'new');
    expect(s.activeTab(alone)).toMatchObject({ file: 'new', place: { page: 143, at: 0.5 } });
    store.change('a', () => ({
      tabs: [{ id: 't', file: 'old', place: { page: 7, at: 0 }, zoom: 2 }],
      active: 't',
    }));
    s.fileReplaced('old', 'new');
    expect(store.of('a').tabs).toEqual([
      { id: 't', file: 'new', place: { page: 7, at: 0 }, zoom: 2 },
    ]);
  });

  it('close the sides of a project that is gone, its side with tabs too, and forget its sources', () => {
    const { s, store } = withSources();
    s.open('a', 'x');
    s.showFile('f');
    s.closeProject('a');
    expect(s.sides).toEqual([]);
    expect(store.forgotten).toEqual(['a']);
    expect(s.lastProject).toBe(null);
  });
});

/** The window as it is drawn, from the left: `Ovens` for a collection, a project by its id, and the one with the focus marked. */
const drawn = (s: Sides) => {
  const said = s.sides.map((side, i) => {
    const name =
      side.kind === 'map'
        ? side.project
        : side.kind === 'tabs'
          ? 'tabs'
          : side.kind === 'references'
            ? `references ${side.shown.collection ?? 'all'}`
            : side.kind === 'surface'
              ? `surface ${side.surface}`
              : `files ${side.shown.type ?? side.shown.folder ?? 'all'}`;
    return i === s.index ? `[${name}]` : name;
  });
  return (s.mirrored ? said.reverse() : said).join(' | ');
};
const ovens = { view: 'library', collection: 'ovens' } as const;
const mills = { view: 'files', folder: 'mills' } as const;

describe('a collection pressed under References', () => {
  it('is alone, where nothing is in the window', () => {
    const s = new Sides(new FakeSources());
    s.openList(ovens);
    expect(drawn(s)).toBe('[references ovens]');
  });

  it('stands at the left of the text', () => {
    const s = new Sides(new FakeSources());
    s.open('a');
    s.openList(ovens);
    expect(drawn(s)).toBe('[references ovens] | a');
    // The text has not been moved among the sides, which would draw it anew.
    expect(s.sides[0]).toMatchObject({ kind: 'map', project: 'a' });
  });

  it('stands at the left of the text whose tabs were at the right, which give way', () => {
    const { s } = withSources();
    s.open('a');
    s.showFile('f');
    expect(drawn(s)).toBe('a | [tabs]');
    s.openList(ovens);
    expect(drawn(s)).toBe('[references ovens] | a');
    // And so where the text has the focus.
    const other = withSources().s;
    other.open('a');
    other.showFile('f');
    other.focus(other.sides[0].key);
    other.openList(ovens);
    expect(drawn(other)).toBe('[references ovens] | a');
  });

  it('stands where the files stood beside the text, also where the sides are switched', () => {
    const s = new Sides(new FakeSources());
    s.open('a');
    s.openList(mills);
    s.focus(s.sides[0].key);
    s.openList(ovens);
    expect(drawn(s)).toBe('[references ovens] | a');
    s.openList(mills);
    s.switchSides();
    s.openList(ovens);
    expect(drawn(s)).toBe('a | [references ovens]');
  });

  it('takes the place of the files that stand alone', () => {
    const s = new Sides(new FakeSources());
    s.openList(mills);
    s.openList(ovens);
    expect(drawn(s)).toBe('[references ovens]');
  });

  it('stands at the left of the document that had the focus, of two', () => {
    for (const had of [0, 1]) {
      const s = new Sides(new FakeSources());
      s.open('a');
      s.beside('b');
      s.focus(s.sides[had].key);
      s.openList(ovens);
      expect(drawn(s)).toBe(`[references ovens] | ${had ? 'b' : 'a'}`);
    }
  });

  it('is shown where the references are already, and nothing else is changed', () => {
    const s = new Sides(new FakeSources());
    s.open('a');
    s.openList({ view: 'library' });
    s.switchSides();
    s.focus(s.sides[0].key);
    const keys = s.sides.map((x) => x.key);
    s.openList(ovens);
    expect(drawn(s)).toBe('a | [references ovens]');
    expect(s.sides.map((x) => x.key)).toEqual(keys);
  });

  it('is shown in the one with the focus, of two sides with references', () => {
    const s = new Sides(new FakeSources());
    s.openList({ view: 'library', collection: 'bread' });
    s.listBeside(ovens);
    expect(drawn(s)).toBe('references bread | [references ovens]');
    s.openList({ view: 'library' });
    expect(drawn(s)).toBe('references bread | [references all]');
  });
});

describe('a document pressed under Documents', () => {
  it('takes the place of the document, and the references beside it stay, also with the focus', () => {
    const s = new Sides(new FakeSources());
    s.open('a');
    s.openList(ovens);
    const list = s.active!.key;
    s.open('b');
    s.arrived(s.active!.key, null);
    expect(drawn(s)).toBe('references ovens | [b]');
    expect(s.byKey(list)).toBeDefined();
    // Also where the one that comes was left with its tabs.
    s.open('c');
    s.arrived(s.active!.key, { kind: 'tabs' });
    expect(drawn(s)).toBe('references ovens | [c]');
  });

  it('comes at the right of the references that stand alone, where it was left with them, and they stay as they are', () => {
    const s = new Sides(new FakeSources());
    s.openList(ovens);
    const list = s.active as Extract<SideSpec, { kind: 'references' }>;
    list.shown.query = 'clay';
    s.open('a');
    expect(drawn(s)).toBe('[a]');
    s.arrived(s.active!.key, { kind: 'references', collection: 'bread' });
    expect(drawn(s)).toBe('references ovens | [a]');
    expect(s.sides[1]).toMatchObject({ key: list.key, shown: { query: 'clay' } });
  });

  it('takes the place of the references that stand alone, where it was left with something else, which comes', () => {
    const { s } = withSources();
    s.openList(ovens);
    s.open('a');
    s.arrived(s.active!.key, { kind: 'tabs' });
    expect(drawn(s)).toBe('[a] | tabs');
    const files = new Sides(new FakeSources());
    files.openList(ovens);
    files.open('a');
    files.arrived(files.active!.key, { kind: 'files', folder: 'mills', type: null });
    expect(drawn(files)).toBe('files mills | [a]');
  });

  it('takes the place of the references that stand alone, where it is new or was left alone', () => {
    const s = new Sides(new FakeSources());
    s.openList(ovens);
    s.open('a');
    s.arrived(s.active!.key, null);
    expect(drawn(s)).toBe('[a]');
    // What the references showed is what they begin with again.
    s.showList('references');
    expect(drawn(s)).toBe('[references ovens] | a');
  });

  it('brings the references it was left with, in the place of the tabs of the document before it', () => {
    const { s } = withSources();
    s.open('a');
    s.showFile('f');
    s.focus(s.sides[0].key);
    s.open('b');
    s.arrived(s.active!.key, { kind: 'references', collection: 'ovens' });
    expect(drawn(s)).toBe('references ovens | [b]');
  });

  it('takes the place of the document while the tabs have the focus', () => {
    const { s } = withSources();
    s.open('a');
    s.showFile('f');
    s.open('b');
    expect(drawn(s)).toBe('[b] | tabs');
  });
});

describe('a list in a side', () => {
  it('stands at the left where it is opened beside a document, and beside another list at the right', () => {
    const s = new Sides(new FakeSources());
    s.open('a');
    s.listBeside(ovens);
    expect(drawn(s)).toBe('[references ovens] | a');
    s.listBeside(mills);
    // Of the two sides, the one without the focus gives way, whatever stands there: it was asked for.
    expect(drawn(s)).toBe('references ovens | [files mills]');
  });

  it('has a search, a selection and an order of its own, and begins as the last of its kind', () => {
    const s = new Sides(new FakeSources());
    s.openList(ovens);
    const one = s.active as Extract<SideSpec, { kind: 'references' }>;
    one.shown.query = 'clay';
    one.shown.descending = true;
    s.listBeside({ view: 'library', collection: 'bread' });
    const two = s.active as typeof one;
    expect(two.shown).toMatchObject({ query: 'clay', descending: true, collection: 'bread' });
    two.shown.query = 'rye';
    two.shown.filters.kinds.push('book');
    expect(one.shown).toMatchObject({ query: 'clay', filters: { kinds: [] } });
  });

  it('is what is chosen over a side, whatever that holds, and a document so', () => {
    const { s } = withSources();
    s.open('a');
    s.showFile('f');
    s.listIn(s.sides[0].key, ovens);
    expect(drawn(s)).toBe('[references ovens] | tabs');
    s.openIn(s.sides[0].key, 'b');
    expect(drawn(s)).toBe('[b] | tabs');
    s.openList(ovens);
    s.openIn(s.active!.key, 'c');
    expect(drawn(s)).toBe('[c] | b');
  });

  it('gives way to the second view of the text, which keeps its place, and is remembered as it was', () => {
    const s = new Sides(new FakeSources());
    s.openList(ovens);
    s.beside('a', 'x', 'text');
    const text = s.active!.key;
    s.bothWays();
    expect(drawn(s)).toBe('a | [a]');
    expect(s.sides[1].key).toBe(text);
    s.openList({ view: 'files' });
    s.showList('references');
    expect(drawn(s)).toBe('[references ovens] | a');
  });

  it('comes back beside the document that is pressed after another that had not come yet', () => {
    const s = new Sides(new FakeSources());
    s.openList(ovens);
    const list = s.active!.key;
    s.open('a');
    s.open('b');
    s.arrived(s.active!.key, { kind: 'references', collection: null });
    expect(drawn(s)).toBe('references ovens | [b]');
    expect(s.byKey(list)).toBeDefined();
  });

  it('leaves the other alone in the window as either is closed', () => {
    const s = new Sides(new FakeSources());
    s.open('a');
    s.openList(ovens);
    s.close(s.sides[0].key);
    expect(drawn(s)).toBe('[references ovens]');
    s.open('a');
    s.arrived(s.active!.key, { kind: 'references', collection: null });
    s.close(s.sides[1].key);
    expect(drawn(s)).toBe('[a]');
  });

  it('gives way to the tabs of a document, which stand where it stood, and the document stays', () => {
    const { s } = withSources();
    s.open('a');
    s.openList(ovens);
    s.showFile('f');
    expect(drawn(s)).toBe('[tabs] | a');
    expect(s.sides[1]).toMatchObject({ kind: 'tabs', project: 'a' });
  });

  it('is kept but for what was searched for, which changes nothing of what is kept', () => {
    const s = new Sides(new FakeSources());
    s.open('a', 'x');
    s.openList({ ...ovens, entry: 'e' });
    const side = s.active as Extract<SideSpec, { kind: 'references' }>;
    side.shown.selection = ['e'];
    side.shown.wanted = null;
    side.shown.filters.publisher = 'Brill';
    const before = JSON.stringify(s.toKeep(panes));
    side.shown.query = 'clay';
    side.shown.scroll.top = 300;
    expect(JSON.stringify(s.toKeep(panes))).toBe(before);
    const again = new Sides(new FakeSources());
    again.arrange(JSON.parse(before), { ...ovens, entry: 'e' });
    expect(drawn(again)).toBe('[references ovens] | a');
    expect(again.active).toMatchObject({
      shown: { selection: ['e'], query: '', filters: { publisher: 'Brill' } },
    });
  });

  it('is alone where its address is opened in a window that was at something else', () => {
    const s = new Sides(new FakeSources());
    s.open('a', 'x');
    const kept = JSON.parse(JSON.stringify(s.toKeep(panes)));
    const again = new Sides(new FakeSources());
    again.arrange(kept, mills);
    expect(drawn(again)).toBe('[files mills]');
    // What was kept wrong is passed over.
    again.arrange({ sides: [{ kind: 'files', shown: { type: 'none', selection: 3 } }] } as never, {
      view: 'files',
    });
    expect(drawn(again)).toBe('[files all]');
  });
});

describe('a surface', () => {
  it('is what one works in, as a project is: it takes the place of the text, and the references stay', () => {
    const s = new Sides(new FakeSources());
    s.open('a');
    s.openList(ovens);
    s.openSurface('t');
    expect(drawn(s)).toBe('references ovens | [surface t]');
    s.openList(mills);
    expect(drawn(s)).toBe('[files mills] | surface t');
    s.open('b');
    s.arrived(s.active!.key, null);
    expect(drawn(s)).toBe('files mills | [b]');
  });

  it('does not give way to a list, which stands at its left', () => {
    const s = new Sides(new FakeSources());
    s.openSurface('t');
    s.openList(ovens);
    expect(drawn(s)).toBe('[references ovens] | surface t');
  });

  it('is shown in one side at a time: opened again, or beside, it is gone to', () => {
    const s = new Sides(new FakeSources());
    s.open('a');
    s.surfaceBeside('t');
    expect(drawn(s)).toBe('a | [surface t]');
    s.focus(s.sides[0].key);
    s.surfaceBeside('t');
    expect(drawn(s)).toBe('a | [surface t]');
    s.focus(s.sides[0].key);
    s.openSurface('t');
    expect(drawn(s)).toBe('a | [surface t]');
    s.surfaceIn(s.sides[0].key, 't');
    expect(drawn(s)).toBe('a | [surface t]');
    s.surfaceIn(s.sides[0].key, 'u');
    expect(drawn(s)).toBe('[surface u] | surface t');
  });

  it('takes the tabs of a document along as it takes its place, and stands beside another that comes', () => {
    const { s } = withSources();
    s.open('a');
    s.showFile('f');
    s.openSurface('t');
    expect(drawn(s)).toBe('[surface t]');
    s.beside('b');
    s.arrived(s.active!.key, { kind: 'tabs' });
    expect(drawn(s)).toBe('surface t | [b]');
  });

  it('closes its side as it is deleted, and not the other', () => {
    const s = new Sides(new FakeSources());
    s.open('a');
    s.surfaceBeside('t');
    s.closeSurface('t');
    expect(drawn(s)).toBe('[a]');
    s.closeSurface('never-there');
    expect(drawn(s)).toBe('[a]');
  });

  it('is kept with the window, and alone where its address is opened in one that was at something else', () => {
    const s = new Sides(new FakeSources());
    s.open('a', 'x');
    s.surfaceBeside('t');
    const kept = JSON.parse(JSON.stringify(s.toKeep(panes)));
    const again = new Sides(new FakeSources());
    again.arrange(kept, { view: 'surface', surface: 't' });
    expect(drawn(again)).toBe('a | [surface t]');
    expect(again.still({ view: 'surface', surface: 't' })).toBe(true);
    again.arrange(kept, { view: 'surface', surface: 'u' });
    expect(drawn(again)).toBe('[surface u]');
  });
});
