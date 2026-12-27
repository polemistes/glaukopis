/** What can be done to elements, wherever they are shown: the menu, and what is dragged. */

import BookOpenText from '@lucide/svelte/icons/book-open-text';
import Combine from '@lucide/svelte/icons/combine';
import Copy from '@lucide/svelte/icons/copy';
import ClipboardPaste from '@lucide/svelte/icons/clipboard-paste';
import CornerDownRight from '@lucide/svelte/icons/corner-down-right';
import EyeOff from '@lucide/svelte/icons/eye-off';
import FileCog from '@lucide/svelte/icons/file-cog';
import FileInput from '@lucide/svelte/icons/file-input';
import GitCompare from '@lucide/svelte/icons/git-compare';
import Hash from '@lucide/svelte/icons/hash';
import Heading from '@lucide/svelte/icons/heading';
import CircleDashed from '@lucide/svelte/icons/circle-dashed';
import Clock from '@lucide/svelte/icons/clock';
import History from '@lucide/svelte/icons/history';
import LayoutGrid from '@lucide/svelte/icons/layout-grid';
import ListTree from '@lucide/svelte/icons/list-tree';
import Link2 from '@lucide/svelte/icons/link-2';
import MessageSquare from '@lucide/svelte/icons/message-square';
import MoveRight from '@lucide/svelte/icons/move-right';
import Pencil from '@lucide/svelte/icons/pencil';
import Plus from '@lucide/svelte/icons/plus';
import Scissors from '@lucide/svelte/icons/scissors';
import Shapes from '@lucide/svelte/icons/shapes';
import SquarePen from '@lucide/svelte/icons/square-pen';
import Tag from '@lucide/svelte/icons/tag';
import Trash2 from '@lucide/svelte/icons/trash-2';
import { languages, t } from '$lib/i18n';
import { keysFor } from '$lib/shell/keys.svelte';
import { commentsUi } from '$lib/comments/ui.svelte';
import { aboutDocumentUi } from '$lib/sides/about-document.svelte';
import { chooseDocument } from '$lib/documents/bringing.svelte';
import { numbering } from '$lib/figures/numbering.svelte';
import { truncate } from '$lib/references/format';
import { confirm } from '$lib/ui/confirm.svelte';
import { sayWhen } from './when.svelte';
import { insertPartItems } from '$lib/document/adding-parts';
import { kindColour } from './model/kinds';
import { manageKinds, newKind } from './kinds.svelte';
import { isTypeset, typesetAt, typesetOver } from '$lib/document/documents.svelte';
import { newTextsIn } from '$lib/document/boxes';
import { typesetFrom } from '$lib/document/held-types.svelte';
import { addCataloguePart, levelByPlace, levelsAt } from '$lib/document/levels';
import { askOwnPart } from './own-part.svelte';
import { pageNumbersItem } from '$lib/pages';
import { PARTS } from './model/parts';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { compareCopy } from './copies.svelte';
import { canPaste } from './clipboard.svelte';
import { notify, notifyError, toasts } from '$lib/ui/toast.svelte';
import { projects } from '$lib/projects/projects.svelte';
import {
  carryAcross,
  lastStep,
  openElsewhere,
  openProjectId,
  removeCarried,
  type Elsewhere,
} from '$lib/projects/elsewhere';
import { sayDone } from '$lib/projects/undo-said';
import { router } from '$lib/state/router.svelte';
import type { ProjectInfo } from '$lib/api/projects';
import { makePortable, portable } from '$lib/projects/portable';
import type { Project } from './model/project.svelte';
import { isLeftOut } from './model/standing';
import { PROJECT, STATUSES, type NodeRecord } from './model/types';
import { subtree, topmost, type Tree } from './model/tree';
import { elementFrom, saysWhence } from './from.svelte';
import { carriedWithin, cloneRefuses, pickElement } from './picker.svelte';
import { sideApis } from '$lib/opened/side-api.svelte';
import { sides } from '$lib/sides/sides.svelte';
import { pictureItems } from '$lib/pictures/items';
import type { ElementsPayload } from '$lib/projects/elements-of';

export interface ElementActions {
  /** Begin writing the name of the element. */
  rename?: (id: string) => void;
  /** Open the text of the element for writing. */
  edit?: (id: string) => void;
  /** Select elements, after some were made or moved. */
  select?: (ids: string[]) => void;
  /**
   * Make a new element after the one given, or under it, and begin its name,
   * as the view does it; where the view does not say, the menu does it itself.
   */
  add?: (id: string, where: 'after' | 'under') => void;
  /** Begin an association from the element: the next element clicked is its other end. */
  link?: (id: string) => void;
  /** Hold the elements, to be pasted, copied or cut; paste what is held under the element. */
  copy?: (ids: string[]) => void;
  cut?: (ids: string[]) => void;
  paste?: (id: string) => void;
  /** Enter an element, making it the one in view: after elements went to it. */
  enter?: (id: string) => void;
  /** Begin a comment on the element, or on a passage of it, as the view does it; where the view does not say, on the element. */
  comment?: (id: string) => void;
  /** The element in view where the menu is opened: the picker of a target opens the way to it. */
  at?: string;
  /** The order elements chosen are joined in, as the view reads them; where it is not given, the order of the tree. */
  joinOrder?: (ids: string[]) => string[];
}

/** Makes a change that is a step of undo of its own, however soon after another it is made. */
export function asOneStep(project: Project, change: () => void) {
  project.checkpoint();
  change();
  project.checkpoint();
}

/** Whether these are joined: two or more elements that all can be. */
export const canJoinElements = (project: Project, ids: readonly string[]): boolean =>
  ids.length > 1 && ids.every((id) => project.canBeJoined(id));

/** Elements in the order of the tree. */
function inTreeOrder(project: Project, ids: readonly string[]): string[] {
  const tree = project.tree();
  const order = new Map<string, number>();
  let n = 0;
  const visit = (id: string) => {
    order.set(id, n++);
    for (const c of tree.children.get(id) ?? []) visit(c);
  };
  visit(tree.root);
  return [...ids].sort((a, b) => (order.get(a) ?? 0) - (order.get(b) ?? 0));
}

/** Joins the elements chosen, in the order the view reads them, and says so with Undo. */
export function joinChosen(project: Project, ids: string[], actions: ElementActions = {}) {
  if (!canJoinElements(project, ids)) return;
  const order = actions.joinOrder?.(ids) ?? inTreeOrder(project, ids);
  const kept = project.joinElements(order);
  if (!kept) return;
  actions.select?.([kept]);
  sayDone(project, { kind: 'ok', message: t('project-joined', { count: order.length }) });
}

/**
 * A document chosen among the files is brought in under an element by the
 * side that shows the project, the active one where both do, as one that is
 * let go on the element.
 */
async function documentInto(project: Project, id: string) {
  const path = await chooseDocument();
  if (!path) return;
  const side = [sides.active, ...sides.sides]
    .map((s) => (s ? sideApis.get(s.key) : undefined))
    .find((api) => api?.open.project === project);
  await side?.documentsIn([path], id);
}

// ---- moving an element by the keys, in the diagram and in the text ----
//
// The tree is the one in view: its root, the element in view, stays where
// it is, as the project itself does, whatever the keys say.

/** Puts an element under the one before it. Returns whether it moved. */
export function indent(project: Project, tree: Tree, id: string): boolean {
  if (id === tree.root) return false;
  const parent = tree.parent.get(id) ?? null;
  if (!parent) return false;
  const siblings = tree.children.get(parent) ?? [];
  const i = siblings.indexOf(id);
  // Nothing goes under a clone.
  if (i <= 0 || project.node(siblings[i - 1])?.include) return false;
  project.checkpoint();
  project.move([id], siblings[i - 1], undefined, { pos: null });
  project.checkpoint();
  return true;
}

/** Puts an element beside its parent, after it. Returns whether it moved. */
export function outdent(project: Project, tree: Tree, id: string): boolean {
  if (id === tree.root) return false;
  const parent = tree.parent.get(id) ?? null;
  if (!parent || parent === tree.root) return false;
  const grand = tree.parent.get(parent) ?? null;
  if (!grand) return false;
  const list = tree.children.get(grand) ?? [];
  project.checkpoint();
  project.move([id], grand, list.indexOf(parent) + 1, { pos: null });
  project.checkpoint();
  return true;
}

/** Moves an element one place up or down among those beside it. Returns whether it moved. */
export function shift(project: Project, tree: Tree, id: string, by: -1 | 1): boolean {
  if (id === tree.root) return false;
  const parent = tree.parent.get(id) ?? null;
  if (!parent) return false;
  const list = tree.children.get(parent) ?? [];
  const i = list.indexOf(id);
  const j = i + by;
  if (i < 0 || j < 0 || j >= list.length) return false;
  project.checkpoint();
  // `move` counts places in the list as it is: to go down, past the next one.
  project.move([id], parent, by > 0 ? j + 1 : j, { pos: null });
  project.checkpoint();
  return true;
}

// ---- elements dragged to a place in the order, in the text and in the outline ----

/** Whether an element moved to a place among what is under a parent would stand where it stands. */
export function standsAt(tree: Tree, id: string, parent: string, index: number): boolean {
  if (tree.parent.get(id) !== parent) return false;
  const i = (tree.children.get(parent) ?? []).indexOf(id);
  return index === i || index === i + 1;
}

/**
 * Puts elements dragged at a place among what is under an element: moved
 * there, or copied where Ctrl was held (`copy`). From the project beside
 * the same: made here, and taken away there unless they are copied. One
 * element moved to where it stands is left as it is. Returns the topmost of
 * what was put there.
 */
export function putDragged(
  project: Project,
  payload: ElementsPayload,
  place: { parent: string; index: number },
  copy: boolean,
): string[] {
  const { parent, index } = place;
  if (payload.project !== project) {
    return carryAcross(payload.project, payload.ids, project, { under: parent, index }, !copy);
  }
  if (!copy && payload.ids.length === 1 && standsAt(project.tree(), payload.ids[0], parent, index))
    return [];
  project.checkpoint();
  const made = copy
    ? project.copy(payload.ids, parent, index, { pos: null })
    : project.move(payload.ids, parent, index, { pos: null });
  project.checkpoint();
  return made;
}

/**
 * Removes elements, and says what went, with a way back. With `keeping`, for
 * one element, what is under its name stays: its text at the end of what
 * stands before it, its sub-elements at its level. The project itself stays.
 */
export function removeElements(project: Project, ids: string[], keeping = false): number {
  const tree = project.tree();
  const tops = topmost(
    tree,
    ids.filter((id) => project.node(id)),
  ).filter((id) => id !== PROJECT);
  if (!tops.length) {
    if (ids.includes(PROJECT)) notify(t('project-itself-stays'), t('project-itself-stays-detail'));
    return 0;
  }
  // What another is writing in when it is deleted is lost with it, and no undo brings it back.
  const going = keeping ? tops : tops.flatMap((id) => subtree(tree, id));
  const busy = [...new Set(going.flatMap((id) => project.othersAt(id).map((o) => o.name)))];
  if (busy.length) {
    void confirm({
      title: t('project-delete-busy-title'),
      message: t('project-delete-busy-message', {
        count: busy.length,
        names: new Intl.ListFormat(languages.current, { type: 'conjunction' }).format(busy),
      }),
      confirm: t('project-delete-busy-confirm'),
      danger: true,
    }).then((sure) => sure && remove(project, tree, tops, keeping));
    return 0;
  }
  return remove(project, tree, tops, keeping);
}

function remove(project: Project, tree: Tree, tops: string[], keeping: boolean): number {
  const name = project.node(tops[0])?.title || t('project-untitled');
  const under = keeping ? 0 : tops.reduce((n, id) => n + subtree(tree, id).length - 1, 0);
  // Read before the removal: after it the element is no longer there to ask.
  const hadText = !(project.node(tops[0])?.empty ?? true);
  project.checkpoint();
  const gone = keeping
    ? tops.filter((id) =>
        // Without a text, there is nothing to find a place for.
        project.node(id)?.empty
          ? project.remove([id], { keepChildren: true })
          : project.removeKeeping(id),
      ).length
    : project.remove(tops);
  project.checkpoint();
  if (gone > 1 || under > 0 || hadText) {
    const message =
      tops.length === 1
        ? t('project-deleted', { name: truncate(name, 40), under })
        : t('project-deleted-many', { count: gone });
    sayDone(project, { kind: 'info', message }, 7000);
  }
  return gone;
}

// ---- elements to another project ----

/** The element in view, as the place says, or as the side that shows the project does. */
function routeAt(): string | undefined {
  const route = router.route;
  return route.view === 'project' ? route.at : (router.inView?.at ?? undefined);
}

/** The projects other than this one, as the list of projects has them: this one may be the one beside. */
function otherProjects(project: Project): ProjectInfo[] {
  if (!projects.loaded) void projects.load();
  const here = openProjectId(project);
  return projects.list.filter((p) => p.id !== here);
}

/**
 * Copies elements, each with all under it, to the end of an element of
 * another project, or of the project itself where none is named; that
 * project, where it is not open, is opened, written, saved and closed
 * again. A move then removes them here, in one step that undo takes back
 * here; to a project open beside, that step and the one there are one.
 * Where writing there fails, nothing is removed here, and the failure is
 * thrown. Returns how many of the topmost went.
 */
export async function sendElements(
  project: Project,
  ids: string[],
  to: { project: string; at?: string },
  move: boolean,
  open: (id: string) => Promise<Elsewhere> = openElsewhere,
): Promise<number> {
  const tree = project.tree();
  const movable = topmost(
    tree,
    ids.filter((id) => project.node(id)),
  ).filter((id) => id !== PROJECT);
  const going = move ? movable : movable.length ? movable : ids;
  if (!going.some((id) => project.node(id))) return 0;

  const there = await open(to.project);
  try {
    const under = to.at ?? PROJECT;
    if (!there.project.node(under)) throw new Error(t('project-send-no-element'));
    // Read when the other project is open, which may take a while: one may write in them until then. A copy
    // remembers the project it was copied from; what is moved keeps what it remembered, and no more.
    const carried = portable(project, going, move ? null : openProjectId(project));
    // A project open beside keeps its undo: what was made there is a step
    // of its own, paired below with the step that removes it here.
    if (there.here) there.project.checkpoint();
    const made = makePortable(there.project, carried, { under }, to.project);
    if (there.here) there.project.checkpoint();
    else there.project.undoManager.clear();
    /** The step that made them there, where that project is open beside. */
    const step = there.here ? lastStep(there.project) : undefined;
    await there.project.written();
    // At once, before the other project is let go: what is written in them here until then would go with them. To
    // a project open beside, the two steps are one, as for a drag: undone in either, the elements are back in
    // the other.
    if (move && made.length) {
      project.checkpoint();
      if (step && there.project !== project) removeCarried(there.project, step, project, movable);
      else project.remove(movable);
      project.checkpoint();
    }
    return made.length;
  } finally {
    await there.close();
  }
}

/** The document an element's menu speaks of: the one asked for, where the element is a part of that; else the one it is a part of. */
const documentFor = (project: Project, id: string, at?: string) =>
  at && id !== at && project.pathTo(id).includes(at) ? at : typesetOver(project, id);

/**
 * The menu *Set as*, for all of some elements (sketch 30 of the typesetting):
 * *As it stands*, with what the first is by its place; the levels of the
 * document, then its other parts, by what the writer calls them; *More…*
 * with the other parts that come with Glaukopis; and *A part of your own…*.
 * Each sets every element as it, by its id (`as`): one step of undo. A check
 * stands at what they are all set as. The top of the project is no part of a
 * document: from its menu a part is put in, as from Insert, and `select` is
 * told of it. `at` is the document they are of, where the view knows it.
 */
export function setAsItems(
  project: Project,
  ids: string[],
  select?: (ids: string[]) => void,
  at?: string,
): MenuItem[] {
  const nodes = ids.map((id) => project.node(id)).filter((n) => !!n);
  if (!nodes.length) return [];
  if (nodes.length === 1 && ids[0] === PROJECT)
    return insertPartItems(project, PROJECT, (id) => select?.([id]));
  // The top of the project is set as nothing, among others chosen with it.
  const chosen = ids.filter((id) => id !== PROJECT);
  const document = documentFor(project, ids[0], at);
  // A part that comes with Glaukopis, chosen under *More…*, is added to the
  // document's other parts with the setting, in the same step of undo.
  const set = (as: string | null, adding = false) => {
    project.checkpoint();
    project.transact(() => {
      if (adding && as) addCataloguePart(project, document, as);
      project.setAs(chosen, as);
    });
    project.checkpoint();
  };
  const said = nodes.every((n) => n.as === nodes[0].as) ? nodes[0].as : undefined;
  const levels = levelsAt(project, document);
  const byPlace = levelByPlace(
    project,
    document,
    ids[0],
    numbering.of(project, document).is,
    levels,
  );
  const item = (id: string, label: string, adding = false): MenuItem => ({
    label,
    checked: said === id,
    action: () => set(id, adding),
  });
  const more = PARTS.filter((part) => !levels.has(part.id));
  return [
    {
      label: t('project-set-as-stands'),
      checked: said === null,
      ...(byPlace ? { aside: byPlace.called } : {}),
      action: () => set(null),
    },
    ...(levels.levels.length
      ? ([{ kind: 'heading', label: t('project-set-as-levels') }] as MenuItem[])
      : []),
    ...levels.levels.map((level) => item(level.id, level.called)),
    { kind: 'heading', label: t('project-set-as-others') },
    ...levels.others.map((other) => item(other.id, other.called)),
    ...(more.length
      ? ([
          {
            kind: 'submenu',
            label: t('project-set-as-more'),
            items: more.map((part) => item(part.id, part.label(), true)),
          },
        ] as MenuItem[])
      : []),
    { kind: 'separator' },
    {
      label: t('project-set-as-own'),
      icon: Plus,
      action: () => askOwnPart(project, chosen, document),
    },
  ];
}

/**
 * The menu *Label*, for all of some elements: the writer's own labels, in
 * their colours, which change nothing that is printed; *None*; a new one, and
 * those there are looked through. A check stands at the one they all have.
 */
export function labelItems(project: Project, ids: string[]): MenuItem[] {
  const nodes = ids.map((id) => project.node(id)).filter((n) => !!n);
  if (!nodes.length) return [];
  const label = (kind: string | null) => {
    project.checkpoint();
    project.setKind(ids, kind);
    project.checkpoint();
  };
  const said = nodes.every((n) => n.kind === nodes[0].kind) ? nodes[0].kind : undefined;
  return [
    ...project.kinds.map((k): MenuItem => ({
      label: k.name,
      colour: kindColour(k.colour).ink,
      checked: said === k.id,
      action: () => label(k.id),
    })),
    ...(project.kinds.length ? ([{ kind: 'separator' }] as MenuItem[]) : []),
    { label: t('kinds-none-of-them'), checked: said === null, action: () => label(null) },
    { kind: 'separator' },
    { label: t('kinds-new-ellipsis'), icon: Plus, action: () => newKind(ids) },
    ...(project.kinds.length
      ? [{ label: t('kinds-manage'), action: () => manageKinds() } as MenuItem]
      : []),
  ];
}

/**
 * *New texts here* for the menu of an element: what the writer writes in a new box of what is typeset over it goes in it,
 * and in *Boxes* again where that is turned off. It is checked at *Boxes* where nothing else is said, and grey at an
 * element that stands for another, which has nothing of its own.
 */
function newTextsHere(project: Project, one: NodeRecord): MenuItem {
  const of = one.id === PROJECT ? PROJECT : typesetOver(project, one.id);
  const said = newTextsIn(project, of);
  const here = said ? said === one.id : project.boxesOf(of) === one.id;
  return {
    label: t('project-new-texts-here'),
    icon: SquarePen,
    checked: here || undefined,
    disabled: !!one.include,
    action: () => {
      project.checkpoint();
      project.setNewTextsIn(of, here || one.boxes ? null : one.id);
      project.checkpoint();
    },
  };
}

export function elementMenu(
  project: Project,
  ids: string[],
  actions: ElementActions,
  anchor: HTMLElement | null = null,
  /**
   * Where the menu is opened, for the keys that it shows: in the text the keys that cut, copy, paste and delete do so
   * with words, and in a paragraph of it the keys that add an element make the paragraph one. The timeline has no keys
   * for elements.
   */
  where: 'diagram' | 'text' | 'paragraph' | 'timeline' = 'diagram',
): MenuItem[] {
  const keyed = where === 'diagram';
  const first = project.node(ids[0]);
  if (!first) return [];
  const tree = project.tree();
  const one = ids.length === 1 ? first : null;
  const isProject = ids.includes(PROJECT);
  const movable = topmost(tree, ids).filter((id) => id !== PROJECT);
  const nodes = ids.map((id) => project.node(id)!).filter(Boolean);
  // The trees of the project, under its own element: those the elements
  // can go to, which is every one but the one they stand in and the clones,
  // which can have nothing under them.
  const holding = project.pathTo(first.id)[1];
  const trees = (tree.children.get(PROJECT) ?? []).filter(
    (id) => id !== holding && !ids.includes(id) && !project.node(id)?.include,
  );
  const nameOf = (id: string) =>
    id === PROJECT ? project.name : project.node(id)?.title || t('project-untitled');
  const elsewhere = otherProjects(project);
  // The element in view, as the view says, or as the place says; else where the elements stand.
  const inView =
    [actions.at, routeAt()].find((id) => id && project.node(id)) ??
    tree.parent.get(first.id) ??
    PROJECT;
  /** The document that is shown there. */
  const document = typesetAt(project, inView);
  const hasChildren = one ? (tree.children.get(one.id)?.length ?? 0) > 0 : false;
  const pinned = nodes.some((n) => n.pos && tree.parent.get(n.id));
  const branchPinned =
    pinned || ids.some((id) => subtree(tree, id).some((d) => d !== id && project.node(d)?.pos));

  // Copies or moves what is chosen to the end of an element of this project.
  const sendHere = (target: string, copy: boolean) => {
    project.checkpoint();
    const made = copy ? project.copy(movable, target) : project.move(movable, target);
    project.checkpoint();
    if (made.length) {
      toasts.show({
        kind: 'ok',
        message: copy
          ? t('project-copied-to', { name: nameOf(target) })
          : t('project-moved-to', { name: nameOf(target) }),
        action: { label: t('common-show'), run: () => actions.enter?.(target) },
      });
    }
  };

  // Any element of the project, chosen in its tree: not one carried, nor one under it, nor a clone.
  const chooseWhere = async (copy: boolean) => {
    const carried = carriedWithin(project.tree(), movable);
    const words = { count: movable.length, name: nameOf(movable[0]) };
    const target = await pickElement(project, {
      title: copy ? t('project-pick-copy-title', words) : t('project-pick-move-title', words),
      action: copy ? t('project-pick-copy') : t('project-pick-move'),
      refuse: (id) => (carried.has(id) ? t('project-pick-itself') : cloneRefuses(project, id)),
      at: inView,
    });
    if (target) sendHere(target, copy);
  };

  // Where elements can go: anywhere in the tree, the project itself, its
  // other trees, and other projects.
  const targets = (copy: boolean): MenuItem[] => [
    { label: t('project-choose-where'), icon: ListTree, action: () => void chooseWhere(copy) },
    { kind: 'separator' },
    ...[PROJECT, ...trees].map((target): MenuItem => ({
      label: nameOf(target),
      action: () => sendHere(target, copy),
    })),
    ...(elsewhere.length
      ? ([
          { kind: 'separator' },
          { kind: 'heading', label: t('project-other-projects') },
        ] as MenuItem[])
      : []),
    ...elsewhere.map((info): MenuItem => ({
      label: info.name,
      action: () => {
        sendElements(project, ids, { project: info.id }, !copy).then(
          (count) => {
            if (!count) return;
            toasts.show({
              kind: 'ok',
              message: copy
                ? t('project-copied-to', { name: info.name })
                : t('project-moved-to', { name: info.name }),
              action: {
                label: t('common-show'),
                run: () => router.go({ view: 'project', project: info.id }),
              },
            });
          },
          (error) => notifyError(t('project-send-failed', { project: info.name }), error),
        );
      },
    })),
  ];

  // The original of a clone, entered as the view enters an element; where the view does not say, in the side that shows the project.
  const goToOriginal = (id: string) => {
    if (actions.enter) return actions.enter(id);
    const spec = [sides.active, ...sides.sides].find(
      (s) => s && sideApis.get(s.key)?.open.project === project,
    );
    if (spec) sideApis.get(spec.key)?.goTo(id);
  };

  // Any element of the project, chosen in its tree, but itself and what would loop; of a clone, its original.
  const chooseIncluded = async (id: string) => {
    const target = await pickElement(project, {
      title: t('project-pick-clone-title', { name: nameOf(id) }),
      action: t('project-pick-clone'),
      refuse: (e) => {
        const original = project.originalOf(e);
        return e === id || original === id
          ? t('project-pick-clone-self')
          : !original || project.wouldLoop(id, original)
            ? t('project-pick-loop')
            : null;
      },
      at: project.node(id)?.include ?? inView,
    });
    if (target) asOneStep(project, () => project.setInclude(id, target));
  };

  const items: MenuItem[] = [];
  /** The key that does the same where the menu is opened, where there is one. */
  const key = (id: Parameters<typeof keysFor>[0]) =>
    where === 'timeline' ||
    (where === 'paragraph' && (id === 'tree-new' || id === 'tree-new-under'))
      ? undefined
      : keysFor(id);

  // A clone has nothing of its own but its name.
  const clone = !!one?.include;

  if (one) {
    const add = (how: 'after' | 'under') => {
      if (actions.add) return actions.add(one.id, how);
      project.checkpoint();
      const id = how === 'under' ? project.addChild(one.id) : project.addSibling(one.id);
      if (id) {
        actions.select?.([id]);
        actions.rename?.(id);
      }
    };
    items.push(
      {
        label: t('project-add-child'),
        icon: CornerDownRight,
        shortcut: key('tree-new-under'),
        disabled: clone,
        action: () => add('under'),
      },
      // The project itself has no siblings: one item adds under it.
      ...(isProject
        ? []
        : [
            {
              label: t('project-add-sibling'),
              icon: Plus,
              shortcut: key('tree-new'),
              action: () => add('after'),
            },
          ]),
      { kind: 'separator' },
    );
    if (actions.edit)
      items.push({
        label: t('project-write-text'),
        icon: Pencil,
        shortcut: key('tree-open'),
        disabled: clone,
        action: () => actions.edit!(one.id),
      });
    if (actions.rename)
      items.push({
        label: t('common-rename'),
        shortcut: key('tree-rename'),
        action: () => actions.rename!(one.id),
      });
    // What the document of the element is, and a document brought in under it.
    items.push(
      {
        label: t(isProject ? 'about-menu' : 'about-menu-element'),
        icon: FileCog,
        // The key opens those of the document that is shown.
        shortcut: one.id === document ? keysFor('document-settings') : undefined,
        action: () => aboutDocumentUi.open({ project, at: one.id }),
      },
      // Checked on an element that is typeset, where choosing it turns that off, and always at the top;
      // unchecked, it says nothing, so that the menus of the others have no column of checks.
      {
        label: t('project-make-document'),
        icon: BookOpenText,
        checked: isTypeset(project, one.id) || undefined,
        disabled: isProject,
        action: () => void typesetFrom(project, one.id, !isTypeset(project, one.id)),
      },
      newTextsHere(project, one),
      {
        label: t('project-document-into'),
        icon: FileInput,
        disabled: clone,
        action: () => void documentInto(project, one.id),
      },
    );
    if (actions.link)
      items.push({
        label: t('project-associate'),
        icon: Link2,
        action: () => actions.link!(one.id),
      });
    items.push({
      label: t('comments-comment-on'),
      icon: MessageSquare,
      shortcut: key('comment'),
      action: () => (actions.comment ? actions.comment(one.id) : commentsUi.begin(one.id)),
    });
    items.push({
      label: t('when-stamp'),
      icon: Clock,
      action: () => sayWhen(one.id),
    });
    // Where it came from, where it has anything to say of it.
    if (saysWhence(project, one.id))
      items.push({
        label: t('project-from'),
        icon: History,
        action: () => elementFrom.show(project, one.id),
      });
    items.push({ kind: 'separator' });
  }

  // The tools of pictures, where any applies to what is chosen (`pictures/items.ts`).
  const tools = pictureItems(project, ids);
  if (tools.length) items.push(...tools, { kind: 'separator' });

  items.push(
    {
      kind: 'submenu',
      label: t(isProject && one ? 'project-insert-part' : 'project-set-as'),
      icon: Shapes,
      items: setAsItems(project, ids, actions.select, document),
    },
    { kind: 'submenu', label: t('kinds-kind'), icon: Tag, items: labelItems(project, ids) },
  );
  // The numbers of its pages, while those of its document are shown (`pages/numbers/`).
  const numbers = one && !isProject ? pageNumbersItem(project, one.id) : null;
  if (numbers) items.push(numbers);

  // How far the writing of what is chosen has come.
  const said = nodes.every((n) => n.status === nodes[0].status) ? nodes[0].status : undefined;
  items.push(
    {
      kind: 'submenu',
      label: t('status'),
      icon: CircleDashed,
      items: [
        ...STATUSES.map((status): MenuItem => ({
          label: t(`status-${status}`),
          checked: said === status,
          action: () => asOneStep(project, () => project.setStatus(ids, status)),
        })),
        { kind: 'separator' },
        {
          label: t('status-none'),
          checked: said === null,
          action: () => asOneStep(project, () => project.setStatus(ids, null)),
        },
      ],
    },
    { kind: 'separator' },
  );

  // Whether the name is printed as a heading: as the document says, or said of the element.
  // The top is under nothing, and its name is the title and never a heading; nor is
  // the name of what is typeset on its own pages, whatever it says here.
  if (!isProject) {
    const printed = nodes.every((n) => n.printed === nodes[0].printed)
      ? nodes[0].printed
      : undefined;
    items.push({
      kind: 'submenu',
      label: t('project-printed'),
      icon: Heading,
      items: [
        {
          label: t('project-printed-usual'),
          checked: printed === null,
          action: () => asOneStep(project, () => project.setPrinted(ids, null)),
        },
        { kind: 'separator' },
        {
          label: t('project-printed-yes'),
          checked: printed === true,
          action: () => asOneStep(project, () => project.setPrinted(ids, true)),
        },
        {
          label: t('project-printed-no'),
          checked: printed === false,
          action: () => asOneStep(project, () => project.setPrinted(ids, false)),
        },
      ],
    });
    // Whether it has a number, beside that: what is said of the number of a name alone on the pages.
    const numbered = nodes.map((n) => project.numberedSaid(n.id));
    const of = numbered.every((one) => one === numbered[0]) ? numbered[0] : undefined;
    const number = (label: string, to: boolean | null): MenuItem => ({
      label,
      checked: of === to,
      action: () => {
        project.checkpoint();
        project.sayNumbered(ids, to);
        project.checkpoint();
      },
    });
    // What has no name, and is of no level and no other part, has none to be without.
    const { is } = numbering.of(project, document);
    if (nodes.some((n) => n.titleHtml || is[n.id] || project.numberedSaid(n.id) !== null))
      items.push({
        kind: 'submenu',
        label: t('project-number'),
        icon: Hash,
        items: [
          number(t('project-number-usual'), null),
          { kind: 'separator' },
          number(t('project-number-yes'), true),
          number(t('project-number-no'), false),
        ],
      });
  }
  if (!isProject) {
    // *Boxes* is no text that could be printed or not: that is said of what is in it.
    const texts = nodes.filter((n) => !n.boxes);
    const allOut = texts.length > 0 && texts.every(isLeftOut);
    items.push({
      label: t('project-leave-out'),
      icon: EyeOff,
      checked: allOut,
      disabled: !texts.length,
      action: () =>
        asOneStep(project, () =>
          project.transact(() => texts.forEach((n) => project.setExcluded(n.id, !allOut))),
        ),
    });
    if (one?.include) {
      const original = one.include;
      items.push({
        kind: 'submenu',
        label: t('project-clone-of', { name: nameOf(original) }),
        icon: FileInput,
        items: [
          {
            label: t('project-clone-choose'),
            icon: ListTree,
            action: () => void chooseIncluded(one.id),
          },
          { label: t('project-clone-go'), action: () => goToOriginal(original) },
          { kind: 'separator' },
          {
            label: t('project-clone-none'),
            action: () => asOneStep(project, () => project.setInclude(one.id, null)),
          },
        ],
      });
    } else if (one) {
      // Only an element without text or sub-elements can become a clone.
      items.push({
        label: t('project-clone-other'),
        icon: FileInput,
        disabled: !one.empty || hasChildren,
        action: () => void chooseIncluded(one.id),
      });
    }
    items.push({ kind: 'separator' });
  }

  // Cut, copy and paste: for every element, the project itself too, which
  // cannot be cut or copied but has what is pasted put under it.
  if (actions.copy && actions.paste) {
    if (movable.length && actions.cut)
      items.push({
        label: t('project-cut'),
        icon: Scissors,
        shortcut: keyed ? keysFor('diagram-cut') : undefined,
        action: () => actions.cut?.(movable),
      });
    if (movable.length)
      items.push({
        label: t('project-copy'),
        icon: Copy,
        shortcut: keyed ? keysFor('diagram-copy') : undefined,
        action: () => actions.copy?.(movable),
      });
    if (one)
      items.push({
        label: t('project-paste-under'),
        icon: ClipboardPaste,
        shortcut: keyed ? keysFor('diagram-paste') : undefined,
        disabled: clone || !canPaste(project),
        action: () => actions.paste?.(one.id),
      });
  }
  // Join: two or more elements with nothing under them, the first keeping the rest (stage 8 of the plan of a general writing program).
  if (canJoinElements(project, ids))
    items.push({
      label: t('project-join'),
      icon: Combine,
      shortcut: key('tree-join'),
      action: () => joinChosen(project, ids, actions),
    });
  if (movable.length) {
    items.push(
      { kind: 'submenu', label: t('project-copy-to'), icon: Copy, items: targets(true) },
      { kind: 'submenu', label: t('project-move-to'), icon: MoveRight, items: targets(false) },
    );
  }
  if (one?.origin) {
    items.push({
      label: t('copy-compare'),
      icon: GitCompare,
      action: () => compareCopy(one.id),
    });
  }
  if (branchPinned) {
    items.push({
      label: one && hasChildren ? t('project-tidy-branch') : t('project-place-automatically'),
      icon: LayoutGrid,
      action: () => {
        project.checkpoint();
        project.tidy(ids);
        project.checkpoint();
      },
    });
  }

  if (movable.length) {
    items.push({ kind: 'separator' });
    // The element alone goes, where anything is under its name: the text stands on at the end of
    // what is before it, the sub-elements stand at its level.
    const hasText = !!one && !one.include && !one.empty;
    if (one && (hasText || hasChildren)) {
      items.push({
        label: t(
          !hasText
            ? 'project-delete-promote'
            : hasChildren
              ? 'project-delete-keep-all'
              : 'project-delete-keep-text',
        ),
        icon: Scissors,
        disabled: hasText && !project.textGoesTo(one.id),
        action: () => removeElements(project, ids, true),
      });
    }
    // What goes with them is said where there is any.
    const withChildren = movable.some((id) => (tree.children.get(id)?.length ?? 0) > 0);
    items.push({
      label: withChildren ? t('project-delete-with') : t('common-delete'),
      icon: Trash2,
      danger: true,
      shortcut: keyed ? keysFor('tree-delete') : undefined,
      action: () => removeElements(project, ids),
    });
  }
  return items;
}
