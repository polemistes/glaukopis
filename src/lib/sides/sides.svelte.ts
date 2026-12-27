/**
 * The sides of the window: one or two, each showing a project of
 * its own at an element, as diagram, text or timeline; the sources of a
 * project in tabs, each a place in a file of the library; a list, the
 * references or the files; or a surface.
 *
 * Where a thing opens is one rule. It opens in the side that has its kind
 * already, the one with the focus first; a project and a surface are one kind,
 * that of what one works in. Where no side has, what one works in never
 * gives way to a list or to tabs: they take the other side, which is made
 * where there is one side alone. A list that comes beside it stands at
 * its left, and what takes the place of a list stands where the list stood.
 * *At the left* is said by `mirrored`: the order of the sides is never
 * changed, since a side that is moved in the page loses its place in it.
 *
 * Nothing is the project of the view: what is of the window reads the
 * active side, the one that has the focus. The window keeps its arrangement
 * (the sides, the focus, whether they are switched, how the room is shared,
 * the panes, the project it was last in) in the settings, and opens with it;
 * the tabs of a project are kept with the project.
 */

import { formatRoute, modeOf, type Route, type Shown } from '$lib/state/router.svelte';
import type { MapMode, SourceTab, Sources } from '$lib/api/arrangement';
import type { Beside } from './layout';
import type {
  Place,
  MapSide,
  TabsSide,
  ListSide,
  SurfaceSide,
  WorkSide,
  FilesLook,
  FilesShown,
  ReferencesShown,
  SideSpec,
  DocumentTab,
  Arrangement,
} from '$lib/api/arrangement';
import {
  activated,
  activeTab,
  emptySources,
  following,
  merged,
  moved,
  placed,
  readSources,
  replaced,
  stepped,
  without,
  withoutOthers,
  withFile,
  zoomed,
} from './sources';
import { sourcesStore, type SourcesOf } from './sources.svelte';
import {
  filesAtFirst,
  filesKept,
  filesLike,
  filesPlace,
  filesTo,
  readFiles,
  readReferences,
  referencesAtFirst,
  referencesKept,
  referencesLike,
  referencesPlace,
  referencesTo,
  type FilesRoute,
  type ReferencesRoute,
} from './lists';
import { filesViewOf, settings } from '$lib/state/settings.svelte';

/** Whether a side shows a project. */
export const isMap = (side: SideSpec | null | undefined): side is MapSide => side?.kind === 'map';
/** Whether a side shows a file. */
export const isTabs = (side: SideSpec | null | undefined): side is TabsSide =>
  side?.kind === 'tabs';

/** Whether a side shows a list, the references or the files. */
export const isList = (side: SideSpec | null | undefined): side is ListSide =>
  side?.kind === 'references' || side?.kind === 'files';
/** Whether a side shows a surface. */
export const isSurface = (side: SideSpec | null | undefined): side is SurfaceSide =>
  side?.kind === 'surface';
/** Whether a side shows what one works in, a project or a surface, which gives way to no list and no tabs. */
export const isWork = (side: SideSpec | null | undefined): side is WorkSide =>
  isMap(side) || isSurface(side);

/** The address of a list, at a place in it. */
export type ListPlace = ReferencesRoute | FilesRoute;

/** The address of what a side shows, where it shows a list. */
export const listPlace = (side: ListSide): ListPlace =>
  side.kind === 'references' ? referencesPlace(side.shown) : filesPlace(side.shown);

/** Whether an address is that of a list. */
export const isListPlace = (route: Route): route is ListPlace =>
  route.view === 'library' || route.view === 'files';

/** The kind of side that shows an address of a list. */
const kindOf = (place: ListPlace) => (place.view === 'library' ? 'references' : 'files');

/** A list goes to a place in it: its search, its filters and its order stay. */
function listTo(side: ListSide, place: ListPlace) {
  if (side.kind === 'references' && place.view === 'library') referencesTo(side.shown, place);
  if (side.kind === 'files' && place.view === 'files') filesTo(side.shown, place);
}

/**
 * What comes beside a project arriving in a side, of what stood beside it
 * when it was left: its tabs, itself the other way, or a list, where the
 * other side is free: none, a side with tabs, or what the project it took the
 * place of left there (`freed`). A list that stands there stays. A project remembers what was not there too
 * (addendum of 2026-12-01): left with nothing beside it, it comes with
 * `nothing`, and what the other project left there is closed. Null where
 * the other side stays as it is: another project's map put there on
 * purpose, tabs where tabs are to come, tabs that were no project's.
 */
export function besideOnArrival(
  beside: Beside | null,
  other: SideSpec | undefined,
  freed = false,
): Beside['kind'] | 'nothing' | null {
  if (!other) return beside?.kind ?? null;
  if (isList(other) || (isWork(other) && !freed)) return null;
  if (!beside) return freed ? 'nothing' : null;
  if (beside.kind === 'tabs' && isTabs(other)) return null;
  return beside.kind;
}

const TABS: readonly DocumentTab[] = [
  'references',
  'images',
  'comments',
  'found',
  'history',
  'changes',
  'chat',
];
/** Tabs as an older arrangement kept them: the pictures are the images. */
const OLD_TABS: Readonly<Record<string, DocumentTab>> = { pictures: 'images' };

let made = 0;
/** A key of a side, new each time: two sides of one project are told apart by it. */
const newKey = () => `s${Date.now().toString(36)}${(made++).toString(36)}`;

/** A side with tabs of a project, or of none with tabs of its own. */
const tabsSide = (project: string | null, own: Sources | null = null): TabsSide => ({
  kind: 'tabs',
  key: newKey(),
  project,
  own: project ? null : (own ?? emptySources()),
});

const surfaceSide = (surface: string): SurfaceSide => ({
  kind: 'surface',
  key: newKey(),
  project: null,
  surface,
});

/** A side as it is kept, read with care: what is not a side is none. */
function readSide(kept: unknown): SideSpec | null {
  if (!kept || typeof kept !== 'object') return null;
  const t = kept as Partial<TabsSide>;
  if (t.kind === 'tabs')
    return typeof t.project === 'string' && t.project
      ? tabsSide(t.project)
      : tabsSide(null, readSources(t.own));
  const list = kept as { kind?: unknown; shown?: unknown };
  if (list.kind === 'references')
    return {
      kind: 'references',
      key: newKey(),
      project: null,
      shown: readReferences(list.shown),
    };
  if (list.kind === 'files')
    return { kind: 'files', key: newKey(), project: null, shown: readFiles(list.shown) };
  const s = kept as Partial<SurfaceSide>;
  if (s.kind === 'surface')
    return typeof s.surface === 'string' && s.surface ? surfaceSide(s.surface) : null;
  const k = kept as Partial<MapSide>;
  if (k.kind !== 'map' || typeof k.project !== 'string' || !k.project) return null;
  return {
    kind: 'map',
    key: newKey(),
    project: k.project,
    at: typeof k.at === 'string' && k.at ? k.at : null,
    mode: modeOf(k.mode) ?? 'diagram',
    outline: k.outline === true,
    fresh: !(typeof k.at === 'string' && k.at) && !modeOf(k.mode),
  };
}

const clamp = (value: number, least: number, most: number) =>
  Math.min(Math.max(value, least), most);

/** The parts of the arrangement that are of the panes, as the panes hold them. */
export interface PaneParts {
  document: boolean;
  tab: DocumentTab;
  marks: boolean;
  documentWidth: number;
  pagesPanel: boolean;
  pagesPanelWidth: number;
}

export class Sides {
  sides = $state<SideSpec[]>([]);
  focused = $state(0);
  mirrored = $state(false);
  split = $state(0.5);
  /** The project the window was last in. */
  lastProject = $state<string | null>(null);
  /** Whether a project is there still: one deleted is not given a side with tabs. */
  exists: (project: string) => boolean = () => true;
  #sources: SourcesOf;
  #look: () => FilesLook;
  /** The lists as the last side of each was left: one that is made new begins so. */
  #left: { references?: ReferencesShown; files?: FilesShown } = {};

  constructor(sources: SourcesOf, look: () => FilesLook = () => filesViewOf(undefined)) {
    this.#sources = sources;
    this.#look = look;
  }

  /**
   * Whether the sides are still those the window had, at an address: what was
   * in view is then shown as it was. Those of projects that are gone since are
   * closed first.
   */
  still(route: Shown): boolean {
    for (const side of this.sides.filter((s) => s.project && !this.exists(s.project)))
      this.close(side.key);
    const side = this.active;
    if (route.view === 'project')
      return (
        isMap(side) &&
        side.project === route.project &&
        (!route.at || route.at === side.at) &&
        (!route.mode || route.mode === side.mode)
      );
    if (route.view === 'surface') return isSurface(side) && side.surface === route.surface;
    if (route.view === 'file')
      return !route.project && isTabs(side) && this.activeTab(side.key)?.file === route.file;
    return isList(side) && formatRoute(listPlace(side)) === formatRoute(route);
  }

  /** The place of the active side among the sides. */
  get index(): number {
    return clamp(this.focused, 0, Math.max(0, this.sides.length - 1));
  }

  /** The active side, the one that has the focus. */
  get active(): SideSpec | undefined {
    return this.sides[this.index];
  }

  byKey(key: string | null | undefined): SideSpec | undefined {
    return key ? this.sides.find((s) => s.key === key) : undefined;
  }

  indexOf(key: string | null | undefined): number {
    return key ? this.sides.findIndex((s) => s.key === key) : -1;
  }

  /** The sides that show projects. */
  get maps(): MapSide[] {
    return this.sides.filter(isMap);
  }

  /**
   * The side whose document the panes and the keys of a project are about:
   * the active side where it shows a project, else the other where that
   * does; none where no side shows one.
   */
  get map(): MapSide | undefined {
    const active = this.active;
    if (isMap(active)) return active;
    return this.sides.find(isMap);
  }

  /** Whether two sides are shown, of two projects. */
  get across(): boolean {
    const [a, b] = this.sides;
    return isMap(a) && isMap(b) && a.project !== b.project;
  }

  /**
   * Opens a project by the rule: in the side that shows one or a surface, the
   * active first, in the place of what was there; else in the active side; the
   * first side, where there is none. It gets the focus. Without an element, where the
   * project was left.
   */
  open(project: string, at: string | null = null, mode?: MapMode) {
    this.#openAt(this.#workIndex, project, at, mode);
    this.#follow();
  }

  /** The side that something one works in opens in: that which has such already, the active first; else the active. */
  get #workIndex(): number {
    const i = isWork(this.active) ? this.index : this.sides.findIndex(isWork);
    return i < 0 ? this.index : i;
  }

  /** Opens a project in a side, whatever that holds, as it is chosen over it. */
  openIn(key: string, project: string, at: string | null = null, mode?: MapMode) {
    const i = this.indexOf(key);
    if (i < 0) return;
    this.#openAt(i, project, at, mode);
    this.#follow();
  }

  #openAt(i: number, project: string, at: string | null, mode?: MapMode) {
    const side = this.sides[i];
    this.focused = i;
    if (isMap(side) && side.project === project) {
      if (at) side.at = at;
      if (mode) side.mode = mode;
      return;
    }
    const spec: MapSide = {
      kind: 'map',
      key: newKey(),
      project,
      at,
      mode: mode ?? (isMap(side) ? side.mode : 'diagram'),
      outline: isMap(side) && side.outline,
      fresh: !mode,
      arriving: true,
    };
    if (!side) {
      this.sides = [spec];
      return;
    }
    const other = this.sides[1 - i];
    // Another project in this side: a side of its own, so that what showed the old one is let go.
    // What the old one had beside it, its tabs or its second view, goes with it.
    if (isMap(side) && other?.project === side.project) spec.freed = true;
    // A list that stood alone comes back beside the project, where it was left with one; and so it does
    // where another is pressed before the first has come.
    if (isList(side) && !other) spec.took = side;
    if (isMap(side) && side.took && !other) spec.took = side.took;
    this.#replace(i, spec);
  }

  /** Puts a side in the place of another. What a list showed is what the next of its kind begins with. */
  #replace(i: number, spec: SideSpec) {
    this.#leave(this.sides[i]);
    this.sides[i] = spec;
  }

  #leave(side: SideSpec | undefined) {
    if (side?.kind === 'references') this.#left.references = side.shown;
    if (side?.kind === 'files') this.#left.files = side.shown;
  }

  /** Opens a project in the other side, making one where there is one; the other side gets the focus. */
  beside(project: string, at: string | null = null, mode?: MapMode) {
    this.#beside(project, at, mode);
    this.#follow();
  }

  #beside(project: string, at: string | null, mode?: MapMode) {
    const side = this.active;
    if (!side) {
      this.#openAt(0, project, at, mode);
      return;
    }
    const spec: MapSide = {
      kind: 'map',
      key: newKey(),
      project,
      at,
      mode: mode ?? (isMap(side) ? side.mode : 'diagram'),
      outline: false,
      fresh: !mode,
      arriving: true,
    };
    if (this.sides.length < 2) {
      this.sides = [side, spec];
      this.focused = 1;
      return;
    }
    const other = 1 - this.index;
    const there = this.sides[other];
    if (isMap(there) && there.project === project) {
      if (at) there.at = at;
      if (mode) there.mode = mode;
    } else {
      this.#replace(other, spec);
    }
    this.focused = other;
  }

  // ---- the surfaces ----

  /** The side that shows a surface: it is shown in one at a time. */
  #sideOf(surface: string): SurfaceSide | undefined {
    return this.sides.find((s): s is SurfaceSide => isSurface(s) && s.surface === surface);
  }

  /** Shows a surface by the rule, as a project is opened; the side gets the focus. */
  openSurface(surface: string) {
    const there = this.#sideOf(surface);
    if (there) this.focus(there.key);
    else this.#surfaceAt(this.#workIndex, surface);
  }

  /** Shows a surface in the other side, making one where there is one; one that is shown already is gone to. */
  surfaceBeside(surface: string) {
    const there = this.#sideOf(surface);
    if (there) this.focus(there.key);
    else if (this.sides.length === 1) {
      this.sides = [this.sides[0], surfaceSide(surface)];
      this.focused = 1;
      this.#follow();
    } else this.#surfaceAt(this.sides.length ? 1 - this.index : 0, surface);
  }

  /** Shows a surface in a side, whatever that holds, as it is chosen over it; one that is shown already is gone to. */
  surfaceIn(key: string, surface: string) {
    const there = this.#sideOf(surface);
    const i = this.indexOf(key);
    if (there) this.focus(there.key);
    else if (i >= 0) this.#surfaceAt(i, surface);
  }

  /** A surface in the place of what a side showed. What a project there had beside it of its own goes with it. */
  #surfaceAt(i: number, surface: string) {
    const was = this.sides[i];
    const other = this.sides[1 - i];
    const spec = surfaceSide(surface);
    if (!was) this.sides = [spec];
    else {
      this.#replace(i, spec);
      if (isMap(was) && other?.project === was.project) this.close(other.key);
    }
    this.focused = this.indexOf(spec.key);
    this.#follow();
  }

  /** The side of a surface closes, before the surface is deleted. */
  closeSurface(surface: string) {
    const there = this.#sideOf(surface);
    if (there) this.close(there.key);
  }

  // ---- the lists: the references and the files ----

  /** The side that has the list of a place, the one with the focus first. */
  #listOf(kind: ListSide['kind']): ListSide | undefined {
    const active = this.active;
    if (isList(active) && active.kind === kind) return active;
    return this.sides.find((s): s is ListSide => s.kind === kind);
  }

  /** A side for a list, as the last of its kind was left or is now, at the place given where one is. */
  #newList(kind: ListSide['kind'], place?: ListPlace): ListSide {
    const there = this.#listOf(kind);
    const key = newKey();
    let side: ListSide;
    if (kind === 'references') {
      const like = there?.kind === kind ? there.shown : this.#left.references;
      side = {
        kind,
        key,
        project: null,
        shown: like ? referencesLike(like) : referencesAtFirst(),
      };
    } else {
      const like = there?.kind === kind ? there.shown : this.#left.files;
      side = {
        kind,
        key,
        project: null,
        shown: like ? filesLike(like) : filesAtFirst(this.#look()),
      };
    }
    if (place) listTo(side, place);
    return side;
  }

  /** Shows the references or the files at a place, by the rule; the side gets the focus. */
  openList(place: ListPlace) {
    const there = this.#listOf(kindOf(place));
    if (there) {
      listTo(there, place);
      this.focus(there.key);
    } else this.#putList(this.#newList(kindOf(place), place));
  }

  /** Puts a new side with a list where the rule has it, with the focus. */
  #putList(spec: ListSide) {
    const works = this.sides.filter(isWork).length;
    if (!this.sides.length) {
      this.sides = [spec];
      this.focused = 0;
    } else if (this.sides.length < 2 && works) this.#addList(spec);
    else {
      // The side that is worked in stays, of two the one with the focus; where neither is, the list
      // takes the place of what had the focus.
      const i =
        works === 1 ? this.sides.findIndex((s) => !isWork(s)) : works ? 1 - this.index : this.index;
      this.#putAt(i, spec);
    }
    this.#follow();
  }

  /** A second side, with a list: at the left of what is worked in, else at the right of the other. */
  #addList(spec: ListSide) {
    this.mirrored = isWork(this.sides[0]);
    this.sides = [this.sides[0], spec];
    this.focused = 1;
  }

  /** A list in the place of what a side showed: where a list stood, else at the left of what is worked in. */
  #putAt(i: number, spec: ListSide) {
    if (!isList(this.sides[i]) && isWork(this.sides[1 - i])) this.mirrored = i === 1;
    this.#replace(i, spec);
    this.focused = i;
  }

  /**
   * Shows the references or the files at a place in the side without the
   * focus, whatever stands there, as it is asked for; a side is made where
   * there is one alone. So two collections are seen side by side.
   */
  listBeside(place: ListPlace) {
    const spec = this.#newList(kindOf(place), place);
    if (!this.sides.length) this.#putList(spec);
    else if (this.sides.length < 2) this.#addList(spec);
    else this.#putAt(1 - this.index, spec);
    this.#follow();
  }

  /** Shows the references or the files at a place in a side, whatever that holds, as it is chosen over it. */
  listIn(key: string, place: ListPlace) {
    const i = this.indexOf(key);
    const side = this.sides[i];
    if (!side) return;
    if (isList(side) && side.kind === kindOf(place)) listTo(side, place);
    else this.#replace(i, this.#newList(kindOf(place), place));
    this.focused = i;
    this.#follow();
  }

  /**
   * The references or the files as they were last left, beside what is shown:
   * the side that has them gets the focus; else they come beside one that
   * stands alone, or where the rule has them. Gives the key of the side.
   */
  showList(kind: ListSide['kind']): string {
    const there = this.#listOf(kind);
    if (there) this.focus(there.key);
    else if (this.sides.length === 1) {
      this.#addList(this.#newList(kind));
      this.#follow();
    } else this.#putList(this.#newList(kind));
    return this.active!.key;
  }

  /**
   * A project that came into a side is open, and what stood beside it when it
   * was left is known: that comes, where the other side is free, and what the
   * project before it left there goes. A list that stood alone where it came is
   * the one that comes back, as it is. The project keeps the focus.
   */
  arrived(key: string, beside: Beside | null) {
    const side = this.byKey(key);
    if (!isMap(side)) return;
    const { freed, took } = side;
    delete side.arriving;
    delete side.freed;
    delete side.took;
    const other = this.sides[1 - this.indexOf(key)];
    const what = besideOnArrival(beside, other, freed);
    if (!what) return;
    this.focus(key);
    if (what === 'nothing' || !beside) {
      // It was left with nothing beside it: what the project before it left there goes.
      if (other) this.close(other.key);
    } else if (beside.kind === 'tabs') this.showTabs();
    else if (beside.kind === 'map') this.beside(side.project, beside.at, beside.mode);
    else if (took?.kind === beside.kind && !other) this.#addList(took);
    else
      this.openList(
        beside.kind === 'references'
          ? { view: 'library', collection: beside.collection ?? undefined }
          : { view: 'files', folder: beside.folder ?? undefined, type: beside.type ?? undefined },
      );
    this.focus(key);
  }

  /** The element in view of the active side shown the other way in a second side, where the other stood; the first keeps its place and the focus. */
  bothWays() {
    const side = this.active;
    if (!isMap(side)) return;
    const spec: MapSide = {
      kind: 'map',
      key: newKey(),
      project: side.project,
      at: side.at,
      // Beside the pages the text, which is written in.
      mode: side.mode === 'diagram' || side.mode === 'pages' ? 'text' : 'diagram',
      outline: false,
    };
    if (this.sides.length < 2) this.sides = [side, spec];
    else this.#replace(1 - this.index, spec);
    this.#follow();
  }

  /** The text of what a side shows in a second side beside it, which gets the focus; nothing where there are two already. */
  textBeside(key: string) {
    const side = this.byKey(key);
    if (!isMap(side) || this.sides.length > 1) return;
    const { project, at } = side;
    const text: MapSide = {
      kind: 'map',
      key: newKey(),
      project,
      at,
      mode: 'text',
      outline: false,
    };
    this.sides = [side, text];
    this.focused = 1;
    this.#follow();
  }

  /** Enters an element in a side; with a mode, it shows it that way. */
  show(key: string, at: string, mode?: MapMode) {
    const side = this.byKey(key);
    if (!isMap(side)) return;
    side.at = at;
    if (mode) side.mode = mode;
  }

  setMode(key: string, mode: MapMode) {
    const side = this.byKey(key);
    if (isMap(side)) side.mode = mode;
  }

  toggleOutline(key: string) {
    const side = this.byKey(key);
    if (isMap(side)) side.outline = !side.outline;
  }

  // ---- files in tabs ----

  /** The sources a side with tabs shows: its project's, or its own. */
  sourcesOf(side: TabsSide): Sources {
    return side.project ? this.#sources.of(side.project) : (side.own ?? emptySources());
  }

  /** The tabs of a side, and the one shown; none for a map side. */
  tabs(key: string): Sources {
    const side = this.byKey(key);
    return isTabs(side) ? this.sourcesOf(side) : emptySources();
  }

  /** The tab a side with tabs shows. */
  activeTab(key: string): SourceTab | undefined {
    return activeTab(this.tabs(key));
  }

  #change(side: TabsSide, change: (s: Sources) => Sources) {
    if (side.project) this.#sources.change(side.project, change);
    else side.own = change(side.own ?? emptySources());
  }

  #changeOf(key: string, change: (s: Sources) => Sources) {
    const side = this.byKey(key);
    if (isTabs(side)) this.#change(side, change);
  }

  /** The project a new side with tabs shows the sources of: the map beside it, else the one the window was last in. */
  #projectFor(beside: SideSpec | undefined): string | null {
    const map = isMap(beside) ? beside : this.sides.find(isMap);
    if (map) return map.project;
    const last = this.lastProject;
    return last && this.exists(last) ? last : null;
  }

  /**
   * Shows a file of the library: in the side with tabs there is,
   * the active one first, as a new tab or in its tab where it has one; else
   * the other side becomes a side with tabs of the project beside it, in the
   * place of what it showed, or one is made beside the one there is; with
   * no side at all, the first. The side with tabs gets the focus. Gives its key.
   */
  showFile(file: string, place?: Place): string {
    const side = this.#tabsSide();
    this.#change(side, (s) => withFile(s, file, place).sources);
    this.#follow();
    return side.key;
  }

  /**
   * Shows a file among the tabs of a project, with the project beside it:
   * what *Show* does in the notice of a file added to a
   * project's tabs from the library. The project's map there is gets the
   * focus; else the active side shows the project, as it was left, with
   * nothing beside it but its tabs: what stood beside it when it was left
   * does not come, since the file is what was asked for. Gives the key of
   * the side with tabs.
   */
  showFileOf(project: string, file: string, place?: Place): string {
    const own = this.sides.find((s) => isMap(s) && s.project === project);
    if (own) this.focus(own.key);
    else {
      // In the place of a map where there is one, so that the text stays where the text was.
      this.open(project);
      const opened = this.active;
      if (isMap(opened)) delete opened.arriving;
    }
    return this.showFile(file, place);
  }

  /**
   * Opens the tabs of the project beside the text as they were:
   * the side with tabs there is gets the focus; else one is made where
   * `showFile` would make it, with no tab added. Gives its key.
   */
  showTabs(): string {
    const side = this.#tabsSide();
    this.#follow();
    return side.key;
  }

  /**
   * The side with tabs that files go to, focused: the one there is, the active one
   * first; else the other side made one, of the project beside it, in the
   * place of what it showed, or one made beside the side there is; with no
   * side at all, the first. A project that stands beside a list stays, and
   * the list gives way.
   */
  #tabsSide(): TabsSide {
    const active = this.active;
    const there = isTabs(active) ? active : this.sides.find(isTabs);
    if (there) {
      this.focus(there.key);
      return there;
    }
    const spec = tabsSide(this.#projectFor(active));
    if (!active) {
      this.sides = [spec];
      this.focused = 0;
    } else if (this.sides.length < 2) {
      this.sides = [active, spec];
      this.focused = 1;
    } else {
      const listed = isList(active) && isWork(this.sides[1 - this.index]);
      const other = listed ? this.index : 1 - this.index;
      this.#replace(other, spec);
      this.focused = other;
    }
    // The side as the window holds it, so that what changes it is seen.
    return this.sides.find((s) => s.key === spec.key) as TabsSide;
  }

  /**
   * Shows a file in a side, as the trees under its chevron do: a side with tabs
   * takes it as a tab; a map side becomes one with tabs of the project the
   * map beside it shows, else of its own. Where that project has
   * a side with tabs already, the file goes there.
   */
  showFileIn(key: string, file: string) {
    const side = this.byKey(key);
    if (!side) return;
    if (isTabs(side)) {
      this.#change(side, (s) => withFile(s, file).sources);
      this.focus(key);
      return;
    }
    const i = this.indexOf(key);
    const beside = this.sides[1 - i];
    const project = isMap(beside) ? beside.project : side.project;
    const there = this.sides.find((s) => isTabs(s) && s.project === project);
    if (isTabs(there)) {
      this.#change(there, (s) => withFile(s, file).sources);
      this.focus(there.key);
      return;
    }
    const spec = tabsSide(project);
    this.#change(spec, (s) => withFile(s, file).sources);
    this.#replace(i, spec);
    this.focused = i;
    this.#follow();
  }

  /** Shows a tab of a side. */
  activate(key: string, id: string) {
    this.#changeOf(key, (s) => activated(s, id));
  }

  /** Closes a tab; the side closes with its last. */
  closeTab(key: string, id: string) {
    const side = this.byKey(key);
    if (!isTabs(side)) return;
    const before = this.sourcesOf(side);
    this.#change(side, (s) => without(s, id));
    if (before.tabs.length <= 1 && before.tabs.some((t) => t.id === id)) this.close(key);
  }

  /** Closes every tab of a side but one. */
  closeOtherTabs(key: string, id: string) {
    this.#changeOf(key, (s) => withoutOthers(s, id));
  }

  /** Moves a tab to stand at `to` among the tabs. */
  moveTab(key: string, id: string, to: number) {
    this.#changeOf(key, (s) => moved(s, id, to));
  }

  /** Opens the file of a tab again, in a new tab at the same place. */
  again(key: string, id: string) {
    const tab = this.tabs(key).tabs.find((t) => t.id === id);
    if (tab) this.#changeOf(key, (s) => withFile(s, tab.file, tab.place, true).sources);
  }

  /** The tab after the one shown, or before it. */
  stepTab(key: string, by: 1 | -1) {
    this.#changeOf(key, (s) => stepped(s, by));
  }

  /** Where a tab's pages were left: kept without telling what shows the tabs. */
  setPlace(key: string, id: string, place: Place) {
    const side = this.byKey(key);
    if (!isTabs(side)) return;
    if (side.project) this.#sources.place(side.project, id, place);
    else side.own = placed(side.own ?? emptySources(), id, place);
  }

  /** How large a tab's pages are shown; none for the width of the side. */
  setTabZoom(key: string, id: string, zoom: number | null) {
    this.#changeOf(key, (s) => zoomed(s, id, zoom));
  }

  /** Puts another file into the tab shown, at its top and fitted: an image edited, kept as a new file. */
  setFile(key: string, file: string) {
    const id = this.activeTab(key)?.id;
    if (id) this.#changeOf(key, (s) => replaced(s, id, file));
  }

  /**
   * A file of the library took the stead of another, which is gone: a PDF
   * made searchable, here or in another window. Every tab of it that the
   * window holds shows the new one, at the place it was read at; those of the
   * projects that it does not hold the core has seen to.
   */
  fileReplaced(from: string, to: string) {
    this.#sources.changeHeld((s) => following(s, from, to));
    for (const side of this.sides)
      if (isTabs(side) && side.own) side.own = following(side.own, from, to);
  }

  /**
   * What follows a change of the sides: a side with tabs beside a map
   * shows that map's project, and gives it the tabs it had of its own; the
   * project the window was last in is that of the active map, else of the
   * other side.
   */
  #follow() {
    this.sides.forEach((side, i) => {
      if (!isTabs(side)) return;
      const beside = this.sides[1 - i];
      if (!isMap(beside) || side.project === beside.project) return;
      const own = side.own;
      side.project = beside.project;
      side.own = null;
      if (own?.tabs.length) this.#sources.change(beside.project, (s) => merged(s, own));
    });
    this.#remember();
  }

  #remember() {
    const active = this.active;
    const map = isMap(active) ? active : this.sides.find(isMap);
    const project = map?.project ?? (isTabs(active) ? active.project : null);
    if (project && project !== this.lastProject) this.lastProject = project;
  }

  focus(key: string) {
    const i = this.indexOf(key);
    if (i >= 0 && i !== this.focused) {
      this.focused = i;
      this.#remember();
    }
  }

  /**
   * Closes a side. With none left, nothing is shown, and the window goes to
   * the start screen. A side with tabs whose map closes keeps its project.
   */
  close(key: string) {
    const i = this.indexOf(key);
    if (i < 0) return;
    this.#leave(this.sides[i]);
    this.sides = this.sides.filter((_, j) => j !== i);
    this.focused = 0;
    if (this.sides.length < 2) this.mirrored = false;
    this.#remember();
  }

  /** Closes every side of a project that is gone, its sides with tabs too, and forgets its sources. */
  closeProject(project: string) {
    for (const side of this.sides.filter((s) => s.project === project)) this.close(side.key);
    this.#sources.forget(project);
    if (this.lastProject === project) this.lastProject = null;
  }

  /** The two sides change places, as they are drawn; each keeps what it is. */
  switchSides() {
    if (this.sides.length > 1) this.mirrored = !this.mirrored;
  }

  /** Nothing is shown. */
  clear() {
    this.sides.forEach((side) => this.#leave(side));
    this.sides = [];
    this.focused = 0;
    this.mirrored = false;
  }

  /**
   * Lays the window out as it was kept, where the place names what the
   * active side that was kept showed (as it does when the window opens, or
   * the house goes back to the projects); else one side, at the project,
   * element and view the place names. A file the place names is shown where
   * files are shown, the window otherwise as it was kept. The references
   * and the files, and a surface, are as a project is: at the place the address
   * names, with the window as it was kept where they had the focus in it, else
   * alone. Sides
   * of projects that are gone are left out.
   */
  arrange(
    kept: Partial<Arrangement> | null | undefined,
    route: Shown,
    exists: (project: string) => boolean = () => true,
  ) {
    this.exists = exists;
    const were = (Array.isArray(kept?.sides) ? kept.sides : [])
      .map(readSide)
      .filter((s): s is SideSpec => !!s);
    const keptSides = were.filter((s) => s.project === null || exists(s.project)).slice(0, 2);
    const last = kept?.lastProject;
    this.lastProject = typeof last === 'string' && last && exists(last) ? last : null;
    const keptFocus = Number.isInteger(kept?.focused) ? (kept!.focused as number) : 0;
    const keptActive = keptSides[clamp(keptFocus, 0, Math.max(0, keptSides.length - 1))];
    const lay = () => {
      this.sides = keptSides;
      this.focused = Math.max(0, keptSides.indexOf(keptActive));
      this.mirrored = keptSides.length > 1 && kept?.mirrored === true;
      this.split =
        typeof kept?.split === 'number' && Number.isFinite(kept.split)
          ? clamp(kept.split, 0.2, 0.8)
          : 0.5;
    };
    // What the window showed is let go: a list begins again as it was.
    this.sides.forEach((side) => this.#leave(side));
    if (route.view === 'surface') {
      if (isSurface(keptActive) && keptActive.surface === route.surface) lay();
      else {
        this.clear();
        this.openSurface(route.surface);
      }
      this.#follow();
      return;
    }
    if (isListPlace(route)) {
      if (isList(keptActive) && keptActive.kind === kindOf(route)) {
        if (formatRoute(listPlace(keptActive)) !== formatRoute(route)) listTo(keptActive, route);
        lay();
      } else {
        this.clear();
        this.openList(route);
      }
      this.#follow();
      return;
    }
    if (route.view === 'project') {
      const wasThere = were.some((s) => isMap(s) && s.project === route.project);
      if (wasThere && !exists(route.project)) {
        // Deleted since it was in view: the others are as they were, or none is there.
        if (keptSides.length) lay();
        else this.clear();
      } else if (isMap(keptActive) && keptActive.project === route.project) {
        if (route.at) keptActive.at = route.at;
        if (route.mode) keptActive.mode = route.mode;
        lay();
      } else {
        // A project opened in a window that showed another arrives, as from the list.
        this.sides = [
          {
            kind: 'map',
            key: newKey(),
            project: route.project,
            at: route.at ?? null,
            mode: route.mode ?? 'diagram',
            outline: false,
            fresh: !route.mode,
            arriving: true,
          },
        ];
        this.focused = 0;
        this.mirrored = false;
      }
      this.#follow();
      return;
    }
    if (keptSides.length) lay();
    else this.clear();
    this.#follow();
    const place = route.page ? { page: route.page, at: 0 } : undefined;
    if (route.project && exists(route.project)) {
      this.showFileOf(route.project, route.file, place);
      return;
    }
    const side = this.active;
    if (isTabs(side) && activeTab(this.sourcesOf(side))?.file === route.file) return;
    this.showFile(route.file, place);
  }

  /** The arrangement as it is, to keep, with the parts the panes hold. */
  toKeep(panes: PaneParts): Arrangement {
    return {
      sides: this.sides.map((s) => {
        if (s.kind === 'tabs' || s.kind === 'surface') return s;
        if (s.kind === 'references') return { ...s, shown: referencesKept(s.shown) };
        if (s.kind === 'files') return { ...s, shown: filesKept(s.shown) };
        const { fresh: _, arriving: __, freed: ___, took: ____, ...kept } = s;
        return kept;
      }),
      focused: this.index,
      mirrored: this.sides.length > 1 && this.mirrored,
      split: this.split,
      lastProject: this.lastProject,
      document: panes.document,
      tab: panes.tab,
      marks: panes.marks,
      documentWidth: panes.documentWidth,
      pagesPanel: panes.pagesPanel,
      pagesPanelWidth: panes.pagesPanelWidth,
    };
  }
}

/** The parts of a kept arrangement that are of the panes, read with care. */
export function paneParts(kept: Partial<Arrangement> | null | undefined): PaneParts {
  const width = (w: unknown) => (typeof w === 'number' && Number.isFinite(w) && w > 0 ? w : 0);
  return {
    document: kept?.document === true,
    tab: TABS.includes(kept?.tab as DocumentTab)
      ? (kept!.tab as DocumentTab)
      : (OLD_TABS[String(kept?.tab)] ?? 'references'),
    marks: kept?.marks !== false,
    documentWidth: width(kept?.documentWidth),
    pagesPanel: kept?.pagesPanel !== false,
    pagesPanelWidth: width(kept?.pagesPanelWidth),
  };
}

export const sides = new Sides(sourcesStore, () => settings.value.filesView);
