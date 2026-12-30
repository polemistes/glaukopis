<script lang="ts">
  import ClipboardPaste from '@lucide/svelte/icons/clipboard-paste';
  import { onDestroy, onMount, tick, untrack } from 'svelte';
  import { save } from '@tauri-apps/plugin-dialog';
  import { fileWrite } from '$lib/api/system';
  import { safeFileName } from '$lib/util/file-name';
  import { testHook } from '$lib/shell/testing';
  import Minimize2 from '@lucide/svelte/icons/minimize-2';
  import MessageSquare from '@lucide/svelte/icons/message-square';
  import { commentsUi } from '$lib/comments/ui.svelte';
  import { widthFor } from '$lib/project/model/picture-width';
  import { colourOf, initials } from '$lib/sharing/connection.svelte';
  import type { KeyAction } from '$lib/editor/base/ui.svelte';
  import { numbering } from '$lib/figures/numbering.svelte';
  import { settings as writerSettings } from '$lib/state/settings.svelte';
  import { besidesImages, imagesDragged } from '$lib/files/dragged';
  import { pictures } from '$lib/files/pictures.svelte';
  import { t } from '$lib/i18n';
  import { keyLabel, keysFor } from '$lib/shell/keys.svelte';
  import { drag, dropTarget, startDrag, type DropEvent } from '$lib/ui/drag.svelte';
  import type { RectLike } from '$lib/ui/floating';
  import { openContextMenu, openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { captionFor } from '$lib/document/captions';
  import { isTypeset } from '$lib/document/documents.svelte';
  import { isLeftOut } from '$lib/project/model/standing';
  import { whatTheyAre } from '$lib/document/window/what-they-are.svelte';
  import { associationMenu, linkHolderOf } from '$lib/project/associations';
  import { tooltip } from '$lib/ui/tooltip';
  import ElementBox from '$lib/project/ElementBox.svelte';
  import {
    canPaste,
    clipboard,
    pasteElements,
    pastesUnderItself,
  } from '$lib/project/clipboard.svelte';
  import { holdElements } from '$lib/project/copied-out';
  import {
    asOneStep,
    elementMenu,
    setAsItems,
    upItem,
    type ElementActions,
  } from '$lib/project/elements';
  import type { ElementsPayload } from '$lib/projects/elements-of';
  import { carryAcross } from '$lib/projects/elsewhere';
  import { notify, notifyError, notifyOk } from '$lib/ui/toast.svelte';
  import ElementTooltip from '$lib/project/ElementTooltip.svelte';
  import type { Project } from '$lib/project/model/project.svelte';
  import { isAncestor, numbered, subtree } from '$lib/project/model/tree';
  import { PROJECT, type Position } from '$lib/project/model/types';
  import { pieces } from '$lib/ui/pieces';
  import type { Camera } from '$lib/ui/camera';
  import { followPointer, PanZoom } from '$lib/ui/pan-zoom.svelte';
  import ZoomControls from '$lib/ui/ZoomControls.svelte';
  import AssociationCurves from './AssociationCurves.svelte';
  import AssociationLabels from './AssociationLabels.svelte';
  import DiagramNode from './DiagramNode.svelte';
  import { foldAll, pressed, type Diagram } from './keys';
  import { progressOf, progressWords } from '$lib/project/status';
  import { associationsOf, drawing, linesOf } from './lines';
  import { layout, type Layout, type Size } from './layout';
  import { Measuring } from './measuring';
  import { slotAt } from './slots';
  import { fontsOf, imageScale, pictureOf, toPng, toSvg } from './picture';

  interface Props {
    project: Project;
    /** The element in view: at the centre, its branch around it. */
    at: string;
    /**
     * The element whose document the numbers and the words that point are
     * of: the nearest typeset one at or over the element in view.
     */
    documentAt: string;
    /** Where the view was when the map was last shown. */
    camera?: Camera | null;
    oncamera?: (camera: Camera) => void;
    /** Called with the id of every reference that comes into use. */
    onkeep: (id: string) => void;
    /** Asks for an element to be made the one in view. */
    onenter: (id: string) => void;
    /** Goes up, to the element over the one in view, where there is one to go up to. */
    onleave?: () => void;
    /** Goes to an element that is not under the one in view. */
    onelsewhere?: (id: string) => void;
    /** An element to select and bring into view when the map appears. */
    reveal?: string | null;
    /**
     * Another project, shown in the other pane: elements dragged from it
     * are carried here, copied, or moved and taken away there.
     */
    besideProject?: Project | null;
    /** The element that files from the desktop are held over: it lights up, and takes them. */
    filesOver?: string | null;
    /** Whether its side has the focus: the keys are then the diagram's as it is shown. */
    focused?: boolean;
  }

  let {
    project,
    at,
    documentAt,
    onelsewhere,
    camera = null,
    oncamera,
    onkeep,
    onenter,
    onleave,
    reveal = null,
    besideProject = null,
    filesOver = null,
    focused = false,
  }: Props = $props();

  /** Whether what is dragged is elements this map takes: its own, or those of the project beside. */
  function takes(data: ElementsPayload): boolean {
    return data.project === project || (!!besideProject && data.project === besideProject);
  }

  /**
   * Whether elements of this project, dragged, would go under one of
   * themselves at `under`: from another pane of the same project, an
   * element in view here may be under what is dragged, though this map does
   * not show the dragged ones. Such a drop is refused, and said to be.
   */
  function underItself(data: ElementsPayload, under: string): boolean {
    if (data.project !== project) return false;
    const whole = project.tree();
    return data.ids.some((id) => id === under || isAncestor(whole, id, under));
  }

  /** Whether what is dragged, from another pane of this project, holds this whole map: it can go nowhere on it. */
  function holdsThis(data: ElementsPayload): boolean {
    return data.project === project && !shownHere(data.ids) && underItself(data, at);
  }

  let viewport = $state<HTMLDivElement>();
  /** The view of the map, which pans and zooms. */
  const panZoom = new PanZoom({
    viewport: () => viewport,
    camera: () => camera,
    oncamera: (kept) => oncamera?.(kept),
    wheel: (event) => {
      if ((event.target as HTMLElement).closest('.rename')) return false;
      hovered = null;
      return true;
    },
  });

  /**
   * The sizes of the elements as they are drawn: a new map whenever any has
   * changed, so that all that were measured together lay the diagram out
   * once. Told of one at a time, each told every element drawn that the
   * layout was no longer good.
   */
  let sizes = $state.raw<ReadonlyMap<string, Size>>(new Map());
  /** What measures the elements as they are drawn, all that changed size at once. */
  const measuring = new Measuring((measured) => {
    let next: Map<string, Size> | null = null;
    for (const [id, size] of measured) {
      const old = sizes.get(id);
      if (size ? old?.w === size.w && old.h === size.h : !old) continue;
      next ??= new Map(sizes);
      if (size) next.set(id, size);
      else next.delete(id);
    }
    if (next) sizes = next;
  });
  onDestroy(() => measuring.stop());
  let selection = $state<string[]>([]);
  let selectedLink = $state<string | null>(null);
  let renaming = $state<string | null>(null);
  /** Tells apart the elements of this diagram in the page from those of another showing the same map. */
  const domPrefix = `diagram-${Math.random().toString(36).slice(2, 8)}-`;
  /** The name as it was when it began to be written anew: Escape puts it back. */
  let renamedFrom: { id: string; copy: ReturnType<Project['copyTitle']> } | null = null;
  /**
   * What is typed after a letter began a new name, before the name can be
   * written in: it goes in, in order, when it can.
   */
  let typedAhead: string | null = null;
  /** A key that ends the name, pressed before it could be written in: done after what was typed. */
  let endedAhead: KeyAction | null = null;
  let typedAheadTimer: ReturnType<typeof setTimeout> | undefined;
  function takeTyped(): { text: string; then: KeyAction | null } | null {
    const typed = typedAhead === null ? null : { text: typedAhead, then: endedAhead };
    typedAhead = null;
    endedAhead = null;
    clearTimeout(typedAheadTimer);
    return typed;
  }
  /** Elements made a moment ago, which go again if left without a name. */
  const fresh = new Set<string>();
  let editing = $state<{ id: string; anchor: RectLike; begin: 'title' | 'body' } | null>(null);
  let hovered = $state<{ id: string; anchor: RectLike } | null>(null);
  let hoverTimer: ReturnType<typeof setTimeout> | undefined;
  /** An association being drawn: from an element to where the pointer is. */
  let linking = $state<{ from: string; x: number; y: number; over: string | null } | null>(null);
  /** An association begun from the menu: the next element clicked ends it. */
  let linkFrom = $state<string | null>(null);
  /** The association whose words are being written. */
  let labelling = $state<string | null>(null);
  let band = $state<{ x0: number; y0: number; x1: number; y1: number } | null>(null);

  /** The tree seen from the element in view: that element its root, its branch under it. */
  const tree = $derived(project.tree(at));
  /**
   * The numbers before the names, as the settings have them:
   * those the document prints, or those of every element
   * counted from the element in view, or none.
   */
  const printed = $derived(
    writerSettings.value.headingNumbersDiagram === 'printed'
      ? numbering.of(project, documentAt)
      : null,
  );
  const inTree = $derived(
    writerSettings.value.headingNumbersDiagram === 'tree' ? numbered(tree) : null,
  );
  const numberOf = (id: string) => {
    if (inTree) return inTree.get(id) ?? null;
    const p = printed?.byId.get(id);
    return p?.kind === 'part' ? p.number : null;
  };
  const selected = $derived(new Set(selection));
  /** What each element is in the document, while its pages or its properties are looked at. */
  const says = $derived(whatTheyAre(project));

  // ---- what is being dragged, when it is from this project ----

  const dragged = $derived.by(() => {
    const p = drag.payload;
    if (p?.kind !== 'elements') return null;
    const data = p.data as ElementsPayload;
    return data.project === project ? data : null;
  });

  /**
   * Where everything stands: laid out anew as the tree, the places given by
   * hand, what is folded, or a size is another, and not as a text is written,
   * which gives its element a new record (`Project.arranged`).
   */
  function laidOut(held?: ReadonlyMap<string, Position>): Layout {
    void project.arranged;
    const of = [tree, sizes] as const;
    return untrack(() => layout(of[0], project.nodes, of[1], held));
  }

  /** The map as it rests, nothing held: where everything stands before a drag moves it. */
  const resting = $derived(laidOut());

  /** Whether elements stand on this map: shown on it, and not the element in view, which stays at the centre. */
  function shownHere(ids: string[]): boolean {
    return ids.every((id) => id !== tree.root && resting.placed.has(id));
  }

  /** Whether what is dragged stands on this map, so that it is moved about on it rather than brought onto it. */
  const local = $derived(!!dragged && shownHere(dragged.ids));

  const overThis = $derived(local && drag.welcome && drag.quiet);

  const held = $derived.by(() => {
    if (!dragged || !overThis) return new Map<string, Position>();
    return heldAt(dragged, toWorld(drag.x, drag.y), drag.alone);
  });

  const lifted = $derived.by(() => {
    const out = new Set<string>();
    if (dragged) for (const id of dragged.ids) for (const d of subtree(tree, id)) out.add(d);
    return out;
  });

  const lay = $derived(laidOut(held));

  /** The element something dragged would go under, if dropped now. */
  const dropOn = $derived.by(() => {
    const p = drag.payload;
    if (!p || !drag.welcome || drag.copy === undefined) return null;
    if (p.kind !== 'elements' && p.kind !== 'references' && !imagesDragged(p).length) return null;
    if (!panZoom.pointerInside(drag.x, drag.y)) return null;
    const world = toWorld(drag.x, drag.y);
    const target = hit(world, p.kind === 'elements' ? lifted : new Set());
    if (target && p.kind === 'elements' && underItself(p.data as ElementsPayload, target))
      return null;
    return target;
  });

  /**
   * Where elements dragged would go in the order, if dropped now: between
   * two that flow beside a parent, over the first or under the last.
   * Nothing over an element, and nothing with Shift held, which
   * places the element alone where it is dropped.
   */
  const slot = $derived.by(() => {
    const p = drag.payload;
    if (p?.kind !== 'elements' || !drag.welcome || drag.alone) return null;
    const data = p.data as ElementsPayload;
    if (!takes(data) || !panZoom.pointerInside(drag.x, drag.y)) return null;
    const world = toWorld(drag.x, drag.y);
    const own = data.project === project;
    const except = own ? lifted : new Set<string>();
    if (hit(world, except)) return null;
    return slotAt(lay, tree, world, except, (parent) => !own || !underItself(data, parent));
  });

  /**
   * Where the dragged elements are held, with the pointer at `world`. With
   * Shift (`alone`), what is under them is held where it stood: the element
   * moves without moving its subelements, which stay its own.
   */
  function heldAt(data: ElementsPayload, world: Position, alone: boolean): Map<string, Position> {
    const out = new Map<string, Position>();
    data.ids.forEach((id, i) => {
      out.set(id, { x: world.x - data.grab.x, y: world.y - data.grab.y + i * 52 });
    });
    if (alone) {
      for (const id of data.ids) {
        for (const d of subtree(tree, id)) {
          if (out.has(d)) continue;
          const p = resting.placed.get(d);
          if (p) out.set(d, { x: p.x, y: p.y });
        }
      }
    }
    return out;
  }

  // ---- coordinates ----

  function toWorld(clientX: number, clientY: number): Position {
    return panZoom.toWorld(clientX, clientY);
  }

  /** The element at a point of the canvas, the topmost first. */
  function hit(world: Position, except: Set<string> = new Set(), l: Layout = lay): string | null {
    for (let i = l.order.length - 1; i >= 0; i--) {
      const p = l.placed.get(l.order[i])!;
      if (except.has(p.id)) continue;
      if (Math.abs(world.x - p.x) <= p.w / 2 + 3 && Math.abs(world.y - p.y) <= p.h / 2 + 3)
        return p.id;
    }
    return null;
  }

  // ---- the camera ----

  panZoom.follow();

  // The keys are its own as it is shown, where its side has the focus and nothing else has them: when a document is
  // new, when the text that had them has given way, and when an element is entered, which is shown by another diagram
  // in the place of the one that had them.
  onMount(() => {
    if (!focused) return;
    const frame = requestAnimationFrame(() => {
      if (document.activeElement === document.body) viewport?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  });

  // A diagram that goes leaves nothing to come after it (the camera is
  // seen to by the view).
  onDestroy(() => {
    clearTimeout(hoverTimer);
    clearTimeout(typedAheadTimer);
  });

  export function fit() {
    panZoom.fit(lay.bounds);
  }

  /** Opens an element for writing, in its box, bringing it into view first. */
  export function write(id: string) {
    bringIntoView(id);
    requestAnimationFrame(() => open(id));
  }

  /** The menu of the element in view, for the path over the side. */
  export function menuInView(anchor: HTMLElement): MenuItem[] {
    return menuFor([tree.root], anchor);
  }

  /** The elements that are selected. */
  export function chosen(): string[] {
    return selection;
  }

  /** Moves the view, if need be, so that an element is in it. */
  function bringIntoView(id: string) {
    const p = lay.placed.get(id);
    if (p) panZoom.bring(p);
  }

  // ---- selection ----

  function select(ids: string[]) {
    selection = ids;
    selectedLink = null;
  }

  // The others are told which element this user is at.
  $effect(() => {
    project.at(selection.length === 1 ? selection[0] : null);
  });

  $effect(() => {
    // What is selected must be there, and visible.
    const present = selection.filter((id) => lay.placed.has(id));
    if (present.length !== selection.length) selection = present;
  });

  /** Selects an element and brings it into view, and opens what it is folded under, up to the element in view. */
  function show(id: string) {
    // Only what is within the view can be shown.
    if (!project.node(id) || !tree.depth.has(id)) return;
    let up = tree.parent.get(id) ?? null;
    while (up && up !== tree.root) {
      if (project.node(up)?.collapsed) project.setCollapsed(up, false);
      up = tree.parent.get(up) ?? null;
    }
    select([id]);
    queueMicrotask(() => bringIntoView(id));
  }

  $effect(() => {
    const id = reveal;
    if (id) untrack(() => show(id));
  });

  // An undo or a redo goes to what was undone: the elements are selected, the first in view, or that which it is folded
  // away under.
  onMount(() =>
    project.onUndone(({ elements: [first, ...rest] }) => {
      if (!focused || editing || renaming) return;
      if (!project.tree(at).depth.has(first)) return onelsewhere?.(first);
      void tick().then(() => {
        const shown = [...project.pathTo(first)].reverse().find((id) => lay.placed.has(id));
        if (!shown || shown === tree.root) return;
        select([shown, ...rest.filter((id) => id !== shown && lay.placed.has(id))]);
        bringIntoView(shown);
      });
    }),
  );

  // ---- the pointer on elements ----

  function nodePointerDown(event: PointerEvent, id: string) {
    if (event.button !== 0 || renaming === id) return;
    event.stopPropagation();
    viewport?.focus({ preventScroll: true });
    hovered = null;
    clearTimeout(hoverTimer);

    if (linkFrom) {
      const from = linkFrom;
      if (from !== id) asOneStep(project, () => project.addLink(from, id));
      linkFrom = null;
      return;
    }

    // Ctrl adds to the selection; Shift, with a drag, moves the element without
    // moving its subelements, and without one adds to the selection as well,
    // once the pointer is up.
    const additive = event.ctrlKey || event.metaKey;
    const alone = event.shiftKey && !additive;
    const was = selected.has(id);
    if (additive) {
      select(was ? selection.filter((s) => s !== id) : [...selection, id]);
    } else if (!was && !alone) {
      select([id]);
    }
    if (renaming) finishRename(renaming, 'blur');

    const start = toWorld(event.clientX, event.clientY);
    const p = lay.placed.get(id);
    let moved = false;
    // The element in view stays at the centre: it is not dragged.
    if (id !== tree.root)
      startDrag(event, () => {
        if (additive && was) return null;
        moved = true;
        // Alone, the one under the pointer goes by itself; the element in view never goes.
        const ids = (alone ? [id] : selected.has(id) ? selection : [id]).filter(
          (s) => s !== tree.root && lay.placed.has(s),
        );
        // The one under the pointer leads.
        const ordered = [id, ...ids.filter((s) => s !== id)].filter(
          (s) => !ids.some((o) => o !== s && isAncestor(tree, o, s)),
        );
        const data: ElementsPayload = {
          project,
          at,
          ids: ordered,
          grab: { x: start.x - (p?.x ?? start.x), y: start.y - (p?.y ?? start.y) },
        };
        const name = project.node(id)?.title || t('project-untitled');
        return {
          kind: 'elements',
          data,
          label: ordered.length === 1 ? name : t('project-elements', { count: ordered.length }),
        };
      });
    if (alone) {
      window.addEventListener(
        'pointerup',
        () => {
          if (!moved) select(was ? selection.filter((s) => s !== id) : [...selection, id]);
        },
        { once: true },
      );
    } else if (!additive && was) {
      window.addEventListener(
        'pointerup',
        () => {
          if (!moved) select([id]);
        },
        { once: true },
      );
    }
  }

  function nodeEnter(id: string) {
    if (drag.payload || renaming || editing || linking || panZoom.panning) return;
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => {
      const p = lay.placed.get(id);
      if (p && !drag.payload && !editing) hovered = { id, anchor: panZoom.screenRect(p) };
    }, 480);
  }

  function nodeLeave() {
    clearTimeout(hoverTimer);
    hovered = null;
  }

  function open(id: string, begin: 'title' | 'body' = 'body') {
    const p = lay.placed.get(id);
    if (!p) return;
    hovered = null;
    clearTimeout(hoverTimer);
    if (renaming) finishRename(renaming, 'blur');
    select([id]);
    editing = { id, anchor: panZoom.screenRect(p), begin };
  }

  function closeBox() {
    editing = null;
    viewport?.focus({ preventScroll: true });
  }

  // ---- naming ----

  function rename(id: string) {
    hovered = null;
    // One that was just made is named in the step that made it.
    if (!fresh.has(id)) project.checkpoint();
    renamedFrom = fresh.has(id) ? null : { id, copy: project.copyTitle(id) };
    renaming = id;
    queueMicrotask(() => bringIntoView(id));
  }

  function finishRename(id: string, action: KeyAction | 'blur') {
    if (renaming !== id) return;
    renaming = null;
    takeTyped();
    const from = renamedFrom?.id === id ? renamedFrom.copy : null;
    renamedFrom = null;
    // Escape leaves the name as it was, as in a spreadsheet.
    if (action === 'escape' && from) project.restoreTitle(id, from);
    const node = project.node(id);
    const wasFresh = fresh.delete(id);
    const abandoned =
      wasFresh && node && !node.title && node.empty && !(tree.children.get(id)?.length ?? 0);
    const isLeft = abandoned && (action === 'escape' || action === 'blur');
    if (!isLeft || !project.naming.is(id)) project.checkpoint();
    if (isLeft) {
      const parent = tree.parent.get(id) ?? null;
      if (!project.naming.leave(id)) project.remove([id]);
      select(parent ? [parent] : []);
      project.checkpoint();
    }
    if (action !== 'blur') viewport?.focus({ preventScroll: true });
  }

  function add(kind: 'child' | 'sibling', from: string) {
    project.checkpoint();
    const id = kind === 'child' ? project.addChild(from) : project.addSibling(from);
    if (!id) return;
    fresh.add(id);
    project.naming.begin(id);
    select([id]);
    // The new element is measured before it is named, so that it appears in its place.
    requestAnimationFrame(() => rename(id));
  }

  // ---- drops ----

  /**
   * Puts an element where it was dropped, placed by hand from the parent it
   * has, as the map `during` the drop had that parent. Its place in the
   * order is kept: where an element stands says nothing of where it comes
   * in the document.
   */
  function placeAt(id: string, world: Position, during: Layout) {
    const parent = tree.parent.get(id) ?? null;
    // The element in view stands at the centre whatever is said of it.
    if (parent === null || id === tree.root) return;
    const pp = during.placed.get(parent);
    if (!pp) return;
    project.setPosition(id, { x: world.x - pp.x, y: world.y - pp.y });
  }

  function ondrop(event: DropEvent) {
    const { payload } = event;
    const world = toWorld(event.x, event.y);

    if (payload.kind === 'references') {
      const target = hit(world);
      if (!target) return;
      // A reference dropped on an element is cited at the end of its text.
      const refs = payload.data as string[];
      project.checkpoint();
      project.cite(target, refs);
      project.checkpoint();
      for (const ref of refs) onkeep(ref);
      select([target]);
      return;
    }

    const hashes = imagesDragged(payload);
    if (hashes.length) {
      const target = hit(world);
      if (!target) return;
      // A picture dropped on an element is a figure at the end of its text,
      // of the file a figure shows: itself, or a copy made of it.
      void (async () => {
        const chosen = [];
        for (const hash of hashes) {
          const picture = await pictures.forFigure(hash);
          if (picture) chosen.push(picture);
        }
        if (!chosen.length) return;
        project.checkpoint();
        for (const picture of chosen)
          project.addFigure(
            target,
            picture,
            widthFor(picture),
            captionFor(project, target, 'figure'),
          );
        project.checkpoint();
      })();
      select([target]);
      return;
    }

    if (payload.kind !== 'elements') return;
    const data = payload.data as ElementsPayload;
    if (!takes(data)) return;
    if (data.project !== project) {
      // From the project beside, moved, or copied with Ctrl: onto an
      // element, under it; between two, there in the order; else under the
      // element in view, where dropped.
      const target = hit(world);
      const where = target || event.alone ? null : slotAt(lay, tree, world);
      const made = carryAcross(
        data.project,
        data.ids,
        project,
        target
          ? { under: target, keepFolded: true }
          : where
            ? { under: where.parent, index: where.index }
            : { under: at, pos: world },
        !event.copy,
      );
      if (made.length) {
        // Onto a folded element: it stays folded, and is itself what is selected.
        select(target && project.node(target)?.collapsed ? [target] : made);
        viewport?.focus({ preventScroll: true });
      }
      return;
    }
    // What stands on this map is moved about on it; what is brought from
    // another pane, or from the text, goes under the element in view.
    const onMap = shownHere(data.ids);
    const except = new Set<string>();
    for (const id of data.ids) for (const d of subtree(tree, id)) except.add(d);
    // The element under the pointer as it was seen during the drag: once the
    // drag has ended, what was lifted is laid out again, and the map may have
    // shifted under the pointer by then. So the map is laid out once more as
    // it was, with the elements held where they were dropped.
    const during = onMap
      ? layout(tree, project.nodes, sizes, heldAt(data, world, event.alone))
      : lay;
    const target = hit(world, except, during);
    const under = target ?? (onMap ? null : at);
    if (under && underItself(data, under)) {
      notify(t('project-pick-itself'));
      return;
    }

    // Between two elements that flow beside a parent: that place in the order.
    const where =
      target || event.alone
        ? null
        : slotAt(during, tree, world, except, (parent) => !underItself(data, parent));

    project.checkpoint();
    let result: string[] = [];
    if (target) {
      // Under another element, with all that is under it, Shift or not; folded, it stays folded.
      result = project.move(data.ids, target, undefined, { pos: null, keepFolded: true });
      if (result.length && project.node(target)?.collapsed) result = [target];
    } else if (where) {
      result = project.move(data.ids, where.parent, where.index, { pos: null });
    } else if (onMap) {
      // On the background: placed by hand where dropped, each in its order as it was.
      data.ids.forEach((id, i) => {
        const to = { x: world.x - data.grab.x, y: world.y - data.grab.y + i * 52 };
        // With Shift, what is under the element stays where it stood: each
        // child's place is said from its parent, so it is said anew.
        const kept = event.alone
          ? (tree.children.get(id) ?? []).map((c) => ({ c, was: during.placed.get(c) }))
          : [];
        placeAt(id, to, during);
        for (const { c, was } of kept) {
          if (was) project.setPosition(c, { x: was.x - to.x, y: was.y - to.y });
        }
      });
      result = data.ids;
    } else {
      // From elsewhere: under the element in view, where it was dropped.
      result = project.move(data.ids, at, undefined, { pos: world });
    }
    project.checkpoint();
    if (result.length) {
      select(result);
      viewport?.focus({ preventScroll: true });
    }
  }

  // ---- the background: panning, the rubber band ----

  function backgroundPointerDown(event: PointerEvent) {
    if (event.button !== 0 && event.button !== 1) return;
    if ((event.target as HTMLElement).closest('.node, .controls, .link-label')) return;
    viewport?.focus({ preventScroll: true });
    hovered = null;
    if (renaming) finishRename(renaming, 'blur');
    if (linkFrom) {
      linkFrom = null;
      return;
    }

    // With Shift, a band selects what it touches; else the ground is
    // dragged. A press that does not move clears the selection.
    if (event.shiftKey && event.button === 0) drawBand(event);
    else panZoom.pan(event, (moved) => !moved && select([]));
  }

  function drawBand(event: PointerEvent) {
    const startX = event.clientX;
    const startY = event.clientY;
    const base = selection.slice();
    followPointer(
      event,
      (e) => {
        const a = toWorld(startX, startY);
        const b = toWorld(e.clientX, e.clientY);
        band = {
          x0: Math.min(a.x, b.x),
          y0: Math.min(a.y, b.y),
          x1: Math.max(a.x, b.x),
          y1: Math.max(a.y, b.y),
        };
        const inside = lay.order.filter((id) => {
          const p = lay.placed.get(id)!;
          return (
            p.x + p.w / 2 >= band!.x0 &&
            p.x - p.w / 2 <= band!.x1 &&
            p.y + p.h / 2 >= band!.y0 &&
            p.y - p.h / 2 <= band!.y1
          );
        });
        selection = [...new Set([...base, ...inside])];
      },
      (moved) => {
        band = null;
        if (!moved) select([]);
      },
    );
  }

  /** A new element under the one in view, where the pointer is: a thought that has no place yet. */
  function addHere(world: Position) {
    project.checkpoint();
    const id = project.addChild(at, { pos: world });
    if (!id) return;
    fresh.add(id);
    project.naming.begin(id);
    select([id]);
    requestAnimationFrame(() => rename(id));
  }

  function backgroundDoubleClick(event: MouseEvent) {
    if ((event.target as HTMLElement).closest('.node, .controls, .link-hit, .link-label')) return;
    addHere(toWorld(event.clientX, event.clientY));
  }

  // ---- associations ----

  function linkStart(from: string, event: PointerEvent) {
    if (event.button !== 0) return;
    event.preventDefault();
    hovered = null;
    const world = toWorld(event.clientX, event.clientY);
    linking = { from, x: world.x, y: world.y, over: null };
    const move = (e: PointerEvent) => {
      const w = toWorld(e.clientX, e.clientY);
      const over = hit(w, new Set([from]));
      linking = { from, x: w.x, y: w.y, over };
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      const l = linking;
      linking = null;
      if (l?.over) {
        project.checkpoint();
        const id = project.addLink(from, l.over);
        project.checkpoint();
        if (id) {
          selection = [];
          selectedLink = id;
        }
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  const curves = $derived(associationsOf(project.linksOf(at), lay, tree));
  const lines = $derived(linesOf(lay, lifted));
  const pendingCurve = $derived(linking ? drawing(lay, linking) : null);

  function commitLabel(value: string) {
    if (!labelling) return;
    project.checkpoint();
    project.setLinkLabel(labelling, value);
    project.checkpoint();
    labelling = null;
    viewport?.focus({ preventScroll: true });
  }

  /** Selects an association, and nothing else. */
  function selectLink(id: string) {
    selection = [];
    selectedLink = id;
  }

  /** The menu of an association, which selects it. */
  function linkMenuItems(id: string): MenuItem[] {
    const link = project.links.find((l) => l.id === id);
    if (!link) return [];
    selectLink(id);
    return associationMenu(linkHolderOf(project), link, { write: () => (labelling = id) });
  }

  /** The menu of an association opened by a key: at its words, or at its curve. */
  function linkMenuByKey(id: string) {
    const at =
      viewport?.querySelector<HTMLElement>(`.link-label[data-link="${id}"]`) ??
      viewport?.querySelector<SVGPathElement>(`g.association[data-link="${id}"] path.curve`);
    if (!at) return;
    openMenu(at.getBoundingClientRect(), linkMenuItems(id));
  }

  // ---- keys ----

  const actions: ElementActions = {
    rename,
    edit: (id) => open(id),
    select,
    add: (id, where) => add(where === 'under' ? 'child' : 'sibling', id),
    link: (id) => {
      linkFrom = id;
      // The other end can be gone to with the arrows: the keys come here, after the menu has closed.
      requestAnimationFrame(() => viewport?.focus({ preventScroll: true }));
    },
    enter: (id) => onenter(id),
    copy: (ids) => hold(ids),
    cut: (ids) => hold(ids, true),
    paste: (id) => paste(id),
  };

  /**
   * The menu of elements: what can be done to any element, and before it,
   * for one that is not in view, opening it as a map, and for the one in view, going up.
   */
  function menuFor(ids: string[], anchor: HTMLElement, does = actions): MenuItem[] {
    const items = elementMenu(project, ids, does, anchor);
    const one = ids.length === 1 ? ids[0] : null;
    if (!one) return items;
    if (one === tree.root) {
      const up = upItem(project, one, onleave);
      return up.length ? [...up, { kind: 'separator' }, ...items] : items;
    }
    return [
      {
        label: t('diagram-open-as-map'),
        icon: Minimize2,
        shortcut: keysFor('tree-enter'),
        action: () => onenter(one),
      },
      { kind: 'separator' },
      ...items,
    ];
  }

  /** The menu of an element by its row in the outline: what is written on its box is written when that is shown. */
  export function menuBeside(id: string, anchor: HTMLElement): MenuItem[] {
    const shown =
      <More extends unknown[]>(then: (id: string, ...more: More) => void) =>
      async (of: string, ...more: More) => {
        show(of);
        await tick();
        then(of, ...more);
      };
    return menuFor([id], anchor, {
      ...actions,
      rename: shown(rename),
      edit: shown((of) => open(of)),
      add: shown(actions.add!),
    });
  }

  /** Holds the elements, each with all under it, copied or cut. */
  const hold = (ids: string[], cut = false) => holdElements(project, documentAt, ids, cut);

  /** Where the pointer was last over the map, in the page: what is pasted on the background goes there. */
  let pointer: { x: number; y: number } | null = null;

  /**
   * Pastes what is held: under the element given, or the one selected; where
   * none is, under the element in view, where they are asked to go, or where
   * the pointer is over the map, or else in the middle of the view.
   */
  function paste(
    under: string | null = selection.length === 1 ? selection[0] : null,
    where: Position | null = null,
  ) {
    if (!clipboard.held) {
      notify(t('diagram-nothing-copied'));
      return;
    }
    if (!canPaste(project)) {
      notify(t('diagram-pasted-elsewhere'));
      return;
    }
    if (pastesUnderItself(project, under ?? at)) {
      notify(t('project-pick-itself'));
      return;
    }
    const r = viewport?.getBoundingClientRect();
    const inside =
      r &&
      pointer &&
      pointer.x >= r.left &&
      pointer.x <= r.right &&
      pointer.y >= r.top &&
      pointer.y <= r.bottom;
    const place =
      where ??
      (inside
        ? toWorld(pointer!.x, pointer!.y)
        : r
          ? toWorld(r.left + r.width / 2, r.top + r.height / 2)
          : { x: 0, y: 0 });
    project.checkpoint();
    const made = pasteElements(project, under ? { under } : { under: at, pos: place });
    project.checkpoint();
    if (made.length) {
      select(made);
      viewport?.focus({ preventScroll: true });
    }
  }

  function onkeydown(event: KeyboardEvent) {
    const mod = event.ctrlKey || event.metaKey;
    // Alt+Enter in a name keeps it and makes a new element after, and with
    // Shift one under it, as the keys do on the element selected.
    if (renaming && event.target !== viewport && event.key === 'Enter' && event.altKey && !mod) {
      const id = renaming;
      event.preventDefault();
      finishRename(id, 'enter');
      if (project.node(id)) add(event.shiftKey || id === tree.root ? 'child' : 'sibling', id);
      return;
    }
    if (event.target !== viewport) return;
    // A name has begun, and cannot be written in yet: what is typed waits for it.
    if (typedAhead !== null) {
      const ends: Record<string, KeyAction> = { Enter: 'enter', Escape: 'escape', Tab: 'tab' };
      if (endedAhead) {
        // Nothing more is taken after the name was ended.
      } else if (event.key in ends && !mod && !event.altKey && !event.shiftKey) {
        endedAhead = ends[event.key];
      } else if (event.key === 'Backspace') {
        typedAhead = typedAhead.slice(0, -1);
      } else if (event.key.length === 1 && !mod && !event.altKey) {
        typedAhead += event.key;
      } else {
        return;
      }
      event.preventDefault();
      return;
    }
    if (pressed(event, diagram)) event.preventDefault();
  }

  /** What the keys read of the diagram, and ask of it: see `keys.ts`. */
  const diagram: Diagram = {
    get project() {
      return project;
    },
    get tree() {
      return tree;
    },
    get lay() {
      return lay;
    },
    get selection() {
      return selection;
    },
    get linkFrom() {
      return linkFrom;
    },
    set linkFrom(id) {
      linkFrom = id;
    },
    get selectedLink() {
      return selectedLink;
    },
    set selectedLink(id) {
      selectedLink = id;
    },
    linkMenu: linkMenuByKey,
    actions,
    select,
    add,
    copy: () => hold(selection),
    cut: () => hold(selection, true),
    paste: () => paste(),
    open: (id) => open(id),
    foldAll() {
      project.checkpoint();
      foldAll(project, tree);
      project.checkpoint();
      // What is selected and now folded away gives the selection to the element it is folded under.
      const shown = selection.map((id) => {
        let at = id;
        for (let up = tree.parent.get(id); up && up !== tree.root; up = tree.parent.get(up)) {
          if (project.node(up)?.collapsed) at = up;
        }
        return at;
      });
      if (shown.some((id, i) => id !== selection[i])) select([...new Set(shown)]);
    },
    enter: (id) => onenter(id),
    rename,
    menu: menuFor,
    beginName(id, letter) {
      project.checkpoint();
      renamedFrom = { id, copy: project.copyTitle(id) };
      project.setTitle(id, '');
      renaming = id;
      // The letter, and those after it, go in once the name can be written in.
      typedAhead = letter;
      clearTimeout(typedAheadTimer);
      typedAheadTimer = setTimeout(() => (typedAhead = null), 2000);
    },
    fit,
    zoomBy: (factor) => panZoom.zoomBy(factor),
    bringIntoView,
    elementAt: (id) => viewport?.querySelector<HTMLElement>(`[data-node="${id}"]`) ?? null,
  };

  /** While the diagram is read as a picture: nothing selected, nothing lit, nothing moving. */
  let picturing = $state(false);

  /**
   * Saves the diagram as it stands as SVG or as a PNG image, where the user
   * chooses, named after the element in view; at `chosen`, where a script
   * of the e2e harness gives the path the dialog would.
   */
  async function savePicture(kind: 'svg' | 'png', chosen?: string) {
    if (!viewport) return;
    const name = project.node(at)?.title || t('project-untitled');
    try {
      picturing = true;
      await tick();
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const { picture, settings } = pictureOf(viewport, name);
      picturing = false;
      const scale = kind === 'png' ? imageScale(picture.view) : null;
      if (kind === 'png' && !scale) {
        notify(t('diagram-too-large-for-image'));
        return;
      }
      const fonts = await fontsOf(settings);
      const svg = toSvg(picture, fonts.css);
      const ending = kind;
      const path =
        chosen ??
        (await save({
          title: t(kind === 'svg' ? 'diagram-save-svg-title' : 'diagram-save-image-title'),
          defaultPath: `${safeFileName(name, t('project-untitled'))}.${ending}`,
          filters: [
            {
              name: t(kind === 'svg' ? 'diagram-file-svg' : 'diagram-file-png'),
              extensions: [ending],
            },
          ],
        }));
      if (!path) return;
      const target = path.toLowerCase().endsWith(`.${ending}`) ? path : `${path}.${ending}`;
      const file = target.split(/[\\/]/).pop() ?? target;
      const missing = fonts.complete ? undefined : t('diagram-saved-no-fonts');
      if (kind === 'svg') {
        await fileWrite(target, new TextEncoder().encode(svg));
        notifyOk(t('diagram-saved', { name: file }), missing);
      } else {
        const png = await toPng(picture, svg, scale!);
        await fileWrite(target, png.bytes);
        notifyOk(
          t('diagram-saved-size', { name: file, width: png.width, height: png.height }),
          missing,
        );
      }
    } catch (error) {
      notifyError(t('diagram-save-failed'), error);
    } finally {
      picturing = false;
    }
  }

  testHook('__glaukopisPicture', {
    save: (kind: 'svg' | 'png', path: string) => savePicture(kind, path),
  });

  function oncontextmenu(event: MouseEvent) {
    const el = (event.target as HTMLElement).closest<HTMLElement>('[data-node]');
    event.preventDefault();
    hovered = null;
    clearTimeout(hoverTimer);
    const link = (event.target as Element).closest<HTMLElement | SVGElement>('[data-link]');
    if (link) {
      openContextMenu(event, linkMenuItems(link.dataset.link!));
      return;
    }
    if (!el) {
      const world = toWorld(event.clientX, event.clientY);
      openContextMenu(event, [
        {
          label: t('diagram-new-here'),
          action: () => addHere(world),
        },
        {
          label: t('diagram-paste-here'),
          icon: ClipboardPaste,
          shortcut: keysFor('diagram-paste'),
          disabled: !clipboard.held || !canPaste(project),
          action: () => paste(null, world),
        },
        { kind: 'separator' },
        { label: t('diagram-show-all'), shortcut: keysFor('diagram-whole'), action: fit },
        {
          label: t('diagram-tidy'),
          action: () => {
            project.checkpoint();
            project.tidy(tree.sequence);
            project.checkpoint();
            requestAnimationFrame(fit);
          },
        },
        { kind: 'separator' },
        {
          label: t('diagram-save-svg'),
          disabled: renaming !== null || !!drag.payload,
          action: () => void savePicture('svg'),
        },
        {
          label: t('diagram-save-image'),
          disabled: renaming !== null || !!drag.payload,
          action: () => void savePicture('png'),
        },
      ]);
      return;
    }
    const id = el.dataset.node!;
    if (!selected.has(id)) select([id]);
    openContextMenu(event, menuFor(selected.has(id) ? selection : [id], el));
  }

  /** Nothing of the running text stands under the element in view: what is *Only in boxes* may, which a document type brings. */
  const empty = $derived(
    (tree.children.get(tree.root) ?? []).every((id) => project.node(id)?.onlyInBoxes),
  );
  /** How far the writing of the map has come, where its elements say. */
  const progress = $derived(progressOf(project, at));

  // ---- the comments, as cards beside their elements ----

  const CARD = { w: 190, gap: 22, step: 66 };
  /** The open threads of the map, each by its element as it is placed. */
  const threads = $derived.by(() => {
    const out: {
      id: string;
      element: string;
      x: number;
      y: number;
      from: { x: number; y: number };
      text: string;
      title: string | null;
      who: { id: string; name: string };
    }[] = [];
    // The cards hang under their element, one below the other, as children
    // of it that are not in the tree; each may be moved from there.
    const under = new Map<string, number>();
    const sorted = [...project.comments.values()].sort((a, b) =>
      (a.notes[0]?.created ?? '').localeCompare(b.notes[0]?.created ?? ''),
    );
    for (const thread of sorted) {
      const p = lay.placed.get(thread.element);
      if (thread.resolved || !p) continue;
      if (!commentsUi.cards && !commentsUi.shownOn.has(thread.element)) continue;
      const first = thread.notes[0];
      if (!first) continue;
      const card = thread.card ?? { x: 0, y: 0 };
      const row = under.get(thread.element) ?? 0;
      under.set(thread.element, row + 1);
      out.push({
        id: thread.id,
        element: thread.element,
        x: p.x - p.w / 2 + CARD.gap + card.x,
        y: p.y + p.h / 2 + CARD.gap + row * CARD.step + card.y,
        from: { x: p.x, y: p.y + p.h / 2 },
        text: first.text.length > 110 ? `${first.text.slice(0, 110).trimEnd()}…` : first.text,
        title: thread.passage ? thread.passage.text.split(/\s+/).slice(0, 6).join(' ') : null,
        who: first.author,
      });
    }
    return out;
  });
  const anyThreads = $derived(project.comments.size > 0);

  /** A card is moved: from its element, in the units of the map. */
  function cardPointerDown(event: PointerEvent, id: string) {
    if (event.button !== 0) return;
    event.stopPropagation();
    const thread = project.comments.get(id);
    if (!thread) return;
    const start = { x: event.clientX, y: event.clientY };
    const was = thread.card ?? { x: 0, y: 0 };
    let moved = false;
    const el = event.currentTarget as HTMLElement;
    el.setPointerCapture(event.pointerId);
    const onmove = (e: PointerEvent) => {
      const dx = (e.clientX - start.x) / panZoom.view.k;
      const dy = (e.clientY - start.y) / panZoom.view.k;
      if (!moved && Math.hypot(dx, dy) < 3) return;
      moved = true;
      project.setCard(id, { x: was.x + dx, y: was.y + dy });
    };
    const onup = () => {
      el.removeEventListener('pointermove', onmove);
      el.removeEventListener('pointerup', onup);
      if (!moved) commentsUi.show(id);
    };
    el.addEventListener('pointermove', onmove);
    el.addEventListener('pointerup', onup);
  }

  // What is said at the foot of the map, with the keys shown as keys.
  const emptyHint = $derived(
    pieces((m) => t('diagram-hint-empty', m), {
      alt: keyLabel('Alt'),
      shift: keyLabel('Shift'),
      enter: keyLabel('Enter'),
    }),
  );
  const linkingHint = $derived(
    pieces((m) => t('diagram-hint-linking', m), { enter: keyLabel('Enter'), esc: keyLabel('Esc') }),
  );
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
  bind:this={viewport}
  class="diagram"
  class:panning={panZoom.panning}
  class:linking={!!linking || !!linkFrom}
  role="tree"
  aria-multiselectable="true"
  aria-activedescendant={selection.length ? domPrefix + selection[selection.length - 1] : undefined}
  aria-label={t('diagram-map')}
  tabindex="0"
  use:dropTarget={{
    accepts: (p) =>
      (p.kind === 'elements' &&
        takes(p.data as ElementsPayload) &&
        !holdsThis(p.data as ElementsPayload)) ||
      p.kind === 'references' ||
      imagesDragged(p).length > 0,
    leaves: besidesImages,
    ondrop,
    // What stands on this map is shown held where the pointer is: no label is wanted beside it.
    quiet: (p) =>
      p.kind === 'elements' &&
      (p.data as ElementsPayload).project === project &&
      shownHere((p.data as ElementsPayload).ids),
  }}
  onpointerdown={backgroundPointerDown}
  onclickcapture={(e) => {
    // A button on a box is pressed, and the keys are the diagram's still.
    if ((e.target as Element).closest('.node button')) viewport?.focus({ preventScroll: true });
  }}
  onpointermove={(e) => (pointer = { x: e.clientX, y: e.clientY })}
  ondblclick={backgroundDoubleClick}
  {onkeydown}
  {oncontextmenu}
>
  <div class="world" style:transform={panZoom.transform}>
    <svg class="lines" aria-hidden="true">
      {#each lines as l (l.id)}
        <line x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} class="branch" class:faint={l.faint} />
      {/each}
      <AssociationCurves
        associations={curves}
        selected={picturing ? null : selectedLink}
        pending={pendingCurve}
        onselect={(id) => {
          viewport?.focus({ preventScroll: true });
          selectLink(id);
        }}
        onwrite={(id) => (labelling = id)}
      />
      {#each threads as th (th.id)}
        <line x1={th.from.x} y1={th.from.y} x2={th.x + 12} y2={th.y} class="to-card" />
      {/each}
      {#if band}
        <rect
          class="band"
          x={band.x0}
          y={band.y0}
          width={band.x1 - band.x0}
          height={band.y1 - band.y0}
        />
      {/if}
    </svg>

    <AssociationLabels
      associations={curves}
      selected={picturing ? null : selectedLink}
      writing={labelling}
      onselect={selectLink}
      onwrite={(id) => (labelling = id)}
      ondone={commitLabel}
      oncancel={() => {
        labelling = null;
        viewport?.focus({ preventScroll: true });
      }}
    />

    {#each threads as th (th.id)}
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div
        class="card"
        style:transform="translate({Math.round(th.x)}px, {Math.round(th.y)}px)"
        style:width="{CARD.w}px"
        onpointerdown={(e) => cardPointerDown(e, th.id)}
        ondblclick={(e) => e.stopPropagation()}
      >
        <div class="card-head">
          <span class="card-who" style:background={colourOf(th.who.id || th.who.name)}
            >{initials(th.who.name)}</span
          >
          <span class="card-name truncate">{th.title ?? th.who.name}</span>
        </div>
        <div class="card-text">{th.text}</div>
      </div>
    {/each}

    {#each lay.order as id (id)}
      {@const node = project.nodes.get(id)}
      {@const p = lay.placed.get(id)}
      {#if node && p}
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
          class="hold"
          onpointerdown={(e) => nodePointerDown(e, id)}
          ondblclick={(e) => {
            e.stopPropagation();
            if (renaming !== id) open(id);
          }}
          onpointerenter={() => nodeEnter(id)}
          onpointerleave={nodeLeave}
        >
          <DiagramNode
            {project}
            {node}
            numberShown={numberOf(id)}
            placed={p}
            selected={!picturing && selected.has(id)}
            target={!picturing && (dropOn === id || filesOver === id || linking?.over === id)}
            lifted={!picturing && lifted.has(id) && overThis}
            still={picturing}
            renaming={renaming === id}
            hasChildren={(tree.children.get(id)?.length ?? 0) > 0}
            excluded={isLeftOut(node)}
            typeset={id !== PROJECT && isTypeset(project, id)}
            others={project.othersAt(id)}
            {measuring}
            says={picturing ? null : says?.(id)}
            partMenu={() =>
              setAsItems(
                project,
                selected.has(id) ? selection : [id],
                undefined,
                says?.(id)?.document,
              )}
            onrenamed={finishRename}
            typedAhead={renaming === id ? takeTyped : undefined}
            domId={domPrefix + id}
            ontoggle={(nodeId) =>
              asOneStep(project, () =>
                project.setCollapsed(nodeId, !project.node(nodeId)?.collapsed),
              )}
            onlinkstart={linkStart}
            {onenter}
            {onleave}
          />
        </div>
      {/if}
    {/each}

    {#if slot}
      <!-- Where what is dragged would go in the order: a line across the column, over the boxes, its dot at the parent's side. -->
      <svg class="lines over" aria-hidden="true">
        <line x1={slot.x0} y1={slot.y} x2={slot.x1} y2={slot.y} class="slot" data-slot />
        <circle cx={slot.side === 'left' ? slot.x1 : slot.x0} cy={slot.y} r="4" class="slot-dot" />
      </svg>
    {/if}
  </div>

  {#if empty && !renaming}
    <div class="hint">
      {#each emptyHint as piece, i (i)}
        {#if piece.name}<kbd>{piece.text}</kbd>{:else}{piece.text}{/if}
      {/each}
    </div>
  {/if}
  {#if linkFrom}
    <div class="hint strong">
      {#each linkingHint as piece, i (i)}
        {#if piece.name}<kbd>{piece.text}</kbd>{:else}{piece.text}{/if}
      {/each}
    </div>
  {/if}

  {#if progress}
    <div class="progress" aria-label={t('status-progress')}>
      {[
        ...progressWords(progress),
        ...(progress.words ? [t('status-words-written', { count: progress.words })] : []),
      ].join(' · ')}
    </div>
  {/if}

  <ZoomControls view={panZoom} onfit={fit}>
    {#if anyThreads}
      <span class="rule"></span>
      <button
        type="button"
        class:active={commentsUi.cards}
        aria-label={t('comments-show-cards')}
        aria-pressed={commentsUi.cards}
        use:tooltip={{ text: t('comments-show-cards'), side: 'top' }}
        onclick={() => (commentsUi.cards = !commentsUi.cards)}
      >
        <MessageSquare size={14} />
      </button>
    {/if}
  </ZoomControls>
</div>

{#if hovered && !editing && !renaming && !drag.payload}
  {#key hovered.id}
    <ElementTooltip {project} id={hovered.id} anchor={hovered.anchor} />
  {/key}
{/if}

{#if editing}
  {#key editing.id}
    <ElementBox
      {project}
      id={editing.id}
      at={documentAt}
      inView={at}
      anchor={editing.anchor}
      begin={editing.begin}
      {onkeep}
      onclose={closeBox}
    />
  {/key}
{/if}

<style>
  .diagram {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background-color: var(--canvas);
    background-image: radial-gradient(
      circle,
      color-mix(in srgb, var(--ink-4) 28%, transparent) 1px,
      transparent 1px
    );
    background-size: 26px 26px;
    outline: none;
    cursor: grab;
    touch-action: none;
  }
  .diagram.panning {
    cursor: grabbing;
  }
  .diagram.linking,
  .diagram.linking :global(.node) {
    cursor: crosshair;
  }
  .world {
    position: absolute;
    left: 0;
    top: 0;
    width: 0;
    height: 0;
    transform-origin: 0 0;
  }
  .lines {
    position: absolute;
    left: 0;
    top: 0;
    width: 1px;
    height: 1px;
    overflow: visible;
    pointer-events: none;
  }
  .branch {
    stroke: var(--ink-4);
    stroke-width: 1.4;
    stroke-linecap: round;
  }
  .branch.faint {
    opacity: 0.35;
  }
  .lines.over {
    z-index: 7;
  }
  .slot {
    stroke: var(--accent);
    stroke-width: 2.5;
    stroke-linecap: round;
  }
  .slot-dot {
    fill: var(--accent);
  }
  .band {
    fill: var(--selection);
    stroke: var(--accent);
    stroke-width: 1;
  }
  /* What holds an element is a box of its own, with nothing in it but what is placed out of it. Never
     `display: contents`: WebKit then goes through every one of them for each element that moves, and
     a diagram of thousands stands still for minutes when it is laid out. */
  .hold {
    display: block;
  }
  /* A comment beside its element: never in the tree, moved where it is wanted, and over the boxes beside it. */
  .card {
    position: absolute;
    z-index: 4;
    left: 0;
    top: 0;
    padding: 6px 9px 7px;
    border: 1px solid color-mix(in srgb, var(--gold) 55%, var(--line));
    border-radius: var(--radius-m);
    background: color-mix(in srgb, var(--gold) 9%, var(--paper-raised));
    box-shadow: var(--shadow-1);
    font-family: var(--font-ui);
    font-size: var(--text-xs);
    line-height: 1.4;
    color: var(--ink-2);
    cursor: pointer;
    user-select: none;
  }
  .card:hover {
    border-color: var(--gold);
  }
  .card-head {
    display: flex;
    align-items: center;
    gap: 5px;
    margin-bottom: 3px;
  }
  .card-who {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    color: #fff;
    font-size: 7px;
    font-weight: 700;
  }
  .card-name {
    min-width: 0;
    font-weight: 600;
    color: var(--ink);
  }
  .card-text {
    overflow-wrap: anywhere;
  }
  .lines .to-card {
    stroke: color-mix(in srgb, var(--gold) 70%, transparent);
    stroke-width: 1.2;
    stroke-dasharray: 4 3;
  }
  .hint {
    position: absolute;
    left: 50%;
    bottom: 22px;
    transform: translateX(-50%);
    padding: 6px 14px;
    border-radius: 20px;
    background: color-mix(in srgb, var(--paper-raised) 85%, transparent);
    border: 1px solid var(--line);
    color: var(--ink-3);
    font-size: var(--text-sm);
    white-space: nowrap;
    pointer-events: none;
    backdrop-filter: blur(6px);
    /* Clear of the controls in the corner, however narrow the map is shown. */
    max-width: calc(100% - 340px);
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .hint.strong {
    top: 16px;
    bottom: auto;
    max-width: calc(100% - 40px);
    border-color: var(--gold);
    color: var(--ink);
  }
  .progress {
    position: absolute;
    left: 14px;
    bottom: 14px;
    padding: 5px 10px;
    border: 1px solid var(--line);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    box-shadow: var(--shadow-1);
    font-size: var(--text-xs);
    color: var(--ink-3);
    pointer-events: none;
  }
</style>
