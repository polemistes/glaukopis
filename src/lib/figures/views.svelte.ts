/** How formulas and figures appear in the text, and how they are changed there. */

import { open as openFile } from '@tauri-apps/plugin-dialog';
import type { Node } from 'prosemirror-model';
import { NodeSelection, Selection, TextSelection, type Command } from 'prosemirror-state';
import type { EditorView, NodeView } from 'prosemirror-view';
import { mount, unmount, untrack } from 'svelte';
import { currentProject } from '$lib/editor/base/references.svelte';
import type { DesignShown, Written as NumberWritten } from '$lib/api/design';
import { labelsAt } from '$lib/document/designs';
import {
  figureWidth,
  flow,
  labelOf,
  stand,
  tableWidth,
  withLabel,
  type Labelled,
} from '$lib/project/model/schema';
import { hooksOf, OPEN, passing } from '$lib/editor/base/ui.svelte';
import type { FigureOf } from '$lib/project/model/picture-width';
import { t } from '$lib/i18n';
import { refForm } from '$lib/project/model/text';
import { fileEnding } from '$lib/util/file-name';
import { openMenu } from '$lib/ui/menu.svelte';
import { belongs, Panel } from '$lib/ui/panel';
import FigurePanel from './FigurePanel.svelte';
import { givingWay } from './row';
import FormulaPanel from './FormulaPanel.svelte';
import { showFormula } from './math.svelte';
import {
  captionLabel,
  formsOf,
  numbering,
  pointerText,
  topOf,
  type Numbers,
} from './numbering.svelte';
import { pictures, PICTURE_ENDINGS, showPicture } from '$lib/files/pictures.svelte';
import {
  canStandBeside,
  inRow,
  placed,
  standAlone,
  standBeside,
  usualOf,
  type Usual,
} from './placing';

/** What the panel of a formula can be asked. */
interface Written {
  written: () => { tex: string; label: string | null };
  focus: () => void;
}

/** The numbers of the document the text of an editor is part of, and what the document calls things. */
export function documentOf(
  view: EditorView,
): { numbers: Numbers; element: string; at: string; shown?: DesignShown } | null {
  const hooks = hooksOf.get(view);
  const element = hooks?.element;
  const project = currentProject();
  // That the element is there, not what it is: its record is made anew for
  // every word typed in it, and each figure, table, equation and pointer in
  // it would be numbered again for each. The numbers are told of changes of
  // their own, the removal of the element among them.
  if (!element || !project || !untrack(() => project.node(element))) return null;
  // Of the element in view, where the editor was told of one; else of the tree the element stands in.
  const at = hooks?.at ?? topOf(project, element);
  return {
    numbers: numbering.of(project, at),
    element,
    at,
    shown: numbering.shown(project, at),
  };
}

/** What the words that point elsewhere in the text of an editor say there, by their target and form: for what is copied. */
export function pointedIn(view: EditorView): (target: string, form: string) => string {
  const of = untrack(() => documentOf(view));
  return (target, form) => (of ? pointerText(of.numbers.byId.get(target), refForm(form)) : '');
}

/** What the design of the document says of where things of a kind stand. */
export function usualIn(view: EditorView, kind: 'figure' | 'table' | 'equation'): Usual {
  return usualOf(documentOf(view)?.shown, kind);
}

/** Whether what stands at a position stands in a row, or could stand beside what is before it. */
export function besideAt(view: EditorView, pos: number | undefined): 'in' | 'can' | 'no' {
  if (pos === undefined) return 'no';
  if (inRow(view.state, pos)) return 'in';
  return canStandBeside(view.state, pos) ? 'can' : 'no';
}

/**
 * Shows on an element where it stands and whether the text flows around
 * it, as it will in the document: what is said of it, or what the design
 * says. The styles are in `placing.css`.
 */
export function showPlacing(
  el: HTMLElement,
  attrs: { align?: unknown; flow?: unknown; width?: unknown },
  usual: Usual,
  kind: 'figure' | 'table' | 'equation',
) {
  const now = placed(attrs, usual);
  const beside = el.parentElement?.classList.contains('row-of') ?? false;
  const set = (name: string, value: string | null) => {
    if (value === null) el.removeAttribute(name);
    else if (el.getAttribute(name) !== value) el.setAttribute(name, value);
  };
  set('data-stand', beside ? null : now.stand);
  const around = now.around && !beside && kind !== 'equation';
  set('data-around', around ? '' : null);
  // With the text flowing around it, it is as wide as it was said to be, and leaves room for the text.
  const share =
    kind === 'figure'
      ? Math.min(60, figureWidth(attrs.width))
      : Math.min(70, tableWidth(attrs.width) || 45);
  const width = around ? `${share}%` : '';
  if (el.style.getPropertyValue('--around') !== width) {
    if (width) el.style.setProperty('--around', width);
    else el.style.removeProperty('--around');
  }
}

/**
 * The number of a figure or an equation: that of its place among those of
 * its kind in the text it stands in. Nothing, when the text is not part of
 * the document, or the thing has no number.
 */
export function numberOf(
  view: EditorView,
  kind: 'figure' | 'table' | 'equation',
  pos: number | undefined,
): NumberWritten | null {
  const of = documentOf(view);
  if (!of || pos === undefined) return null;
  let index = 0;
  view.state.doc.nodesBetween(0, Math.min(pos, view.state.doc.content.size), (node, at) => {
    if (at >= pos) return false;
    // A table is a `tabular` in the text.
    if (node.type.name !== (kind === 'table' ? 'tabular' : kind)) return !node.isTextblock;
    // An equation in which nothing is written yet is not counted.
    if (kind !== 'equation' || String(node.attrs.tex ?? '').trim()) index++;
    return false;
  });
  return of.numbers.within.get(of.element)?.[kind][index] ?? null;
}

/**
 * What the labels of the document are, for a thing of a kind in the text of an
 * editor: that of all of the kind that say none of their own, and those of the
 * writer's own that the document has. Nothing of what is no part of a document.
 */
export function labelsIn(view: EditorView, kind: Labelled): { usually: string; own: string[] } {
  const of = documentOf(view);
  const project = currentProject();
  if (!of || !project) return { usually: '', own: [] };
  return { usually: labelsAt(project, of.at)[kind], own: of.numbers.labels };
}

/** Puts the cursor after a block, in a paragraph that is made if there is none. */
function cursorAfter(view: EditorView, pos: number) {
  const { state } = view;
  const node = state.doc.nodeAt(pos);
  if (!node) return;
  const after = pos + node.nodeSize;
  const resolved = state.doc.resolve(after);
  const tr = state.tr;
  if (
    !resolved.nodeAfter ||
    !resolved.nodeAfter.isTextblock ||
    resolved.nodeAfter.type.spec.isolating
  ) {
    const paragraph = state.schema.nodes.paragraph;
    if (paragraph && resolved.parent.canReplaceWith(resolved.index(), resolved.index(), paragraph))
      tr.insert(after, paragraph.create());
  }
  tr.setSelection(Selection.near(tr.doc.resolve(Math.min(after + 1, tr.doc.content.size)), 1));
  view.dispatch(tr.scrollIntoView());
}

/**
 * A formula: in the line, or on a line of its own. In the text it is shown
 * as mathematics; selected, it opens as a panel in which it is written.
 */
export class FormulaView implements NodeView {
  dom: HTMLElement;
  #body: HTMLElement;
  #node: Node;
  #view: EditorView;
  #getPos: () => number | undefined;
  #display: boolean;
  #tex = $state('');
  /** Rises when the text around the equation has changed, and its number may have. */
  #moved = $state(0);
  #stop: () => void;
  #panel: Panel | null = null;
  #written: Written | null = null;
  #mounted: Record<string, unknown> | null = null;

  constructor(node: Node, view: EditorView, getPos: () => number | undefined) {
    this.#node = node;
    this.#view = view;
    this.#getPos = getPos;
    this.#display = node.type.name === 'equation';
    if (this.#display) {
      this.dom = document.createElement('div');
      this.dom.className = 'equation';
      this.#body = document.createElement('span');
      this.#body.className = 'equation-body math';
      this.dom.append(this.#body);
    } else {
      this.dom = document.createElement('span');
      this.dom.className = 'math';
      this.#body = this.dom;
    }
    this.dom.contentEditable = 'false';
    this.dom.addEventListener(OPEN, this.#asked);
    this.#read();
    this.#stop = $effect.root(() => {
      $effect(() => showFormula(this.#body, this.#tex, this.#display));
      if (this.#display) {
        $effect(() => {
          void this.#moved;
          showPlacing(this.dom, this.#node.attrs, usualIn(this.#view, 'equation'), 'equation');
        });
        $effect(() => {
          void this.#moved;
          // Only what has a label, its own or that of all formulas, is given a number.
          const number = numberOf(this.#view, 'equation', this.#getPos());
          const shown = number?.whole ?? '';
          if (!shown) delete this.dom.dataset.number;
          else if (this.dom.dataset.number !== shown) this.dom.dataset.number = shown;
        });
      }
    });
  }

  #read() {
    this.#tex = String(this.#node.attrs.tex ?? '');
    this.#moved++;
  }

  selectNode() {
    this.dom.classList.add('selected');
    // The cursor on its way through the text selects it and does not open
    // it: Enter does, and pressing it.
    if (passing(this.#view)) return;
    if (!this.#panel && this.#view.editable) this.#open();
  }

  #asked = () => {
    if (!this.#panel && this.#view.editable) this.#open();
  };

  deselectNode() {
    this.dom.classList.remove('selected');
    this.#close();
  }

  #open() {
    const panel = new Panel(
      this.dom,
      this.#display ? t('figures-equation') : t('figures-formula'),
      'formula-panel',
    );
    this.#panel = panel;
    const mounted = mount(FormulaPanel, {
      target: panel.el,
      props: {
        tex: this.#tex,
        display: this.#display,
        label: labelOf(this.#node.attrs, 'equation'),
        usually: labelsIn(this.#view, 'equation').usually,
        align: stand(this.#node.attrs.align),
        usual: usualIn(this.#view, 'equation'),
        beside: besideAt(this.#view, this.#getPos()),
        onplace: (change: { align?: string }) => this.#place(change),
        onbeside: () => this.#move(standBeside),
        onalone: () => this.#move(standAlone),
        ondone: (tex: string, label: string | null) => this.#leave(tex, label),
        oncancel: () => this.#leave(this.#tex, labelOf(this.#node.attrs, 'equation')),
      },
    });
    this.#mounted = mounted;
    this.#written = mounted as unknown as Written;
    requestAnimationFrame(() => {
      if (this.#panel === panel) this.#written?.focus();
    });
    window.addEventListener('pointerdown', this.#outside, true);
  }

  /** Says where the equation stands. What is being written is kept first. */
  #place(change: { align?: string }) {
    const written = this.#written?.written();
    const pos = this.#getPos();
    if (pos === undefined) return;
    const view = this.#view;
    const node = view.state.doc.nodeAt(pos);
    if (!node || node.type !== this.#node.type) return;
    const tr = view.state.tr.setNodeMarkup(pos, undefined, {
      ...node.attrs,
      ...(written?.tex ? { tex: written.tex, ...this.#labelled(node, written.label) } : {}),
      ...change,
    });
    // The equation stays the one that is selected, and its panel open.
    view.dispatch(tr.setSelection(NodeSelection.create(tr.doc, pos)));
  }

  /** Puts the equation beside what is before it, or by itself again. */
  #move(how: (pos: number) => Command) {
    const written = this.#written?.written();
    const view = this.#view;
    this.#close();
    if (written && !this.#keep(written.tex, written.label)) return;
    const pos = this.#getPos();
    if (pos !== undefined) how(pos)(view.state, view.dispatch);
  }

  #outside = (event: PointerEvent) => {
    const target = event.target as HTMLElement | null;
    if (!target || !this.#panel || belongs(target, this.#panel.el, this.dom)) return;
    // What was written is kept; the cursor goes where the pointer puts it.
    const written = this.#written?.written();
    this.#close();
    if (written) this.#keep(written.tex, written.label);
  };

  /** What is said of an equation's label where it is kept: nothing where that is as it was, which keeps how an earlier version said it. */
  #labelled(node: Node, label: string | null) {
    return this.#display && label !== labelOf(node.attrs, 'equation') ? withLabel(label) : {};
  }

  /** Keeps what was written. A formula left empty was not wanted. Returns whether it is still there. */
  #keep(tex: string, label: string | null): boolean {
    const pos = this.#getPos();
    if (pos === undefined) return false;
    const view = this.#view;
    const node = view.state.doc.nodeAt(pos);
    if (!node || node.type !== this.#node.type) return false;
    if (!tex) {
      view.dispatch(view.state.tr.delete(pos, pos + node.nodeSize));
      return false;
    }
    const labelled = this.#labelled(node, label);
    if (tex !== node.attrs.tex || Object.keys(labelled).length) {
      const attrs = this.#display ? { ...node.attrs, tex, ...labelled } : { tex };
      view.dispatch(view.state.tr.setNodeMarkup(pos, undefined, attrs));
    }
    return true;
  }

  /** Closes the panel and goes on writing after the formula. */
  #leave(tex: string, label: string | null) {
    const view = this.#view;
    this.#close();
    const there = this.#keep(tex, label);
    const pos = this.#getPos();
    if (there && pos !== undefined) {
      if (this.#display) cursorAfter(view, pos);
      else {
        const after = Math.min(pos + 1, view.state.doc.content.size);
        view.dispatch(
          view.state.tr.setSelection(TextSelection.create(view.state.doc, after)).scrollIntoView(),
        );
      }
    }
    view.focus();
  }

  #close() {
    window.removeEventListener('pointerdown', this.#outside, true);
    if (this.#mounted) void unmount(this.#mounted);
    this.#mounted = null;
    this.#written = null;
    this.#panel?.remove();
    this.#panel = null;
  }

  update(node: Node): boolean {
    if (node.type !== this.#node.type) return false;
    this.#node = node;
    this.#read();
    return true;
  }

  stopEvent(event: Event): boolean {
    const target = event.target as globalThis.Node | null;
    return !!this.#panel && !!target && this.#panel.el.contains(target);
  }

  ignoreMutation(): boolean {
    return true;
  }

  destroy() {
    this.dom.removeEventListener(OPEN, this.#asked);
    this.#close();
    this.#stop();
  }
}

/**
 * Asks for an image among the files of this computer, and takes it in to be
 * a figure: into the library, or as `take` takes it, where what holds the
 * text takes its images in itself.
 */
export async function choosePicture(
  take: (path: string) => Promise<FigureOf | null> = (path) => pictures.addFile(path),
) {
  const path = await openFile({
    title: t('figures-choose-picture'),
    multiple: false,
    filters: [{ name: t('figures-picture-files'), extensions: PICTURE_ENDINGS }],
  });
  if (typeof path !== 'string') return null;
  return take(path);
}

/**
 * A figure: the picture, and under it what is said of it, which is written
 * where it stands. Pressing the picture selects the figure, and opens a panel
 * with the rest that can be said of it.
 */
export class FigureView implements NodeView {
  dom: HTMLElement;
  contentDOM: HTMLElement;
  #picture: HTMLElement;
  #img: HTMLImageElement;
  #node: Node;
  #view: EditorView;
  #getPos: () => number | undefined;
  #file = $state.raw<{ file: string; extension: string }>({ file: '', extension: '' });
  /** Rises when the figure or the text around it has changed, and its number may have. */
  #moved = $state(0);
  #stop: () => void;
  #panel: Panel | null = null;
  #mounted: Record<string, unknown> | null = null;

  constructor(node: Node, view: EditorView, getPos: () => number | undefined) {
    this.#node = node;
    this.#view = view;
    this.#getPos = getPos;
    this.dom = document.createElement('figure');
    this.dom.className = 'figure';
    this.#picture = document.createElement('div');
    this.#picture.className = 'picture';
    this.#picture.contentEditable = 'false';
    // Dragged by the picture, the figure is moved, as the editor drags what is selected (`draggable` of the schema).
    this.#picture.draggable = true;
    this.#img = document.createElement('img');
    this.#img.draggable = false;
    // Its shape decides its share of a row where no width is said of it.
    this.#img.addEventListener('load', () => this.#share(figureWidth(this.#node.attrs.width)));
    this.#picture.append(this.#img);
    this.contentDOM = document.createElement('figcaption');
    this.dom.append(this.#picture, this.contentDOM);
    this.dom.addEventListener(OPEN, this.#asked);
    this.#read();

    this.#stop = $effect.root(() => {
      $effect(() => {
        const { file, extension } = this.#file;
        showPicture(this.#picture, this.#img, pictures.of(file, extension));
        // A file of the store, which the right button takes out of Glaukopis (`outward.ts`).
        this.#picture.dataset.storeFile = file;
        this.#picture.dataset.storeEnding = extension;
      });
      // Where it stands, as the document has it.
      $effect(() => {
        void this.#moved;
        showPlacing(this.dom, this.#node.attrs, usualIn(this.#view, 'figure'), 'figure');
      });
      // The word and the number before what is said of it, as the document has them.
      $effect(() => {
        void this.#moved;
        const number = numberOf(this.#view, 'figure', this.#getPos());
        const label = captionLabel(number, this.#node.content.size > 0);
        if (!label) delete this.contentDOM.dataset.label;
        else if (this.contentDOM.dataset.label !== label) this.contentDOM.dataset.label = label;
      });
    });
    this.#picture.addEventListener('click', this.#press);
  }

  #read() {
    const a = this.#node.attrs;
    if (a.file !== this.#file.file || a.extension !== this.#file.extension)
      this.#file = { file: String(a.file ?? ''), extension: String(a.extension ?? '') };
    this.#picture.style.width = `${figureWidth(a.width)}%`;
    this.#share(figureWidth(a.width));
    this.#picture.dataset.name = String(a.name ?? '');
    this.#img.alt = String(a.alt ?? '');
    this.dom.classList.toggle('uncaptioned', this.#node.content.size === 0);
    this.#moved++;
  }

  /**
   * Its share of a row that it stands in (`placing.css`): the width said of
   * it, of the width of the text; or, where none is, as wide as its shape is
   * against its height, so that those of which nothing is said stand at one
   * height. A row too full for them all is shared by these, as the pages
   * share it.
   */
  #share(width: number) {
    const { naturalWidth: w, naturalHeight: h } = this.#img;
    const share = width < 100 ? width : w > 0 && h > 0 ? (100 * w) / h : 100;
    this.dom.style.setProperty('--share', `${share}%`);
  }

  /**
   * A width said of it, and where it stands in a row of images, the widths
   * the others come to as they give way: all in one step.
   */
  #widen(width: number) {
    const pos = this.#getPos();
    if (pos === undefined) return;
    const view = this.#view;
    const resolved = view.state.doc.resolve(pos);
    const row = resolved.parent;
    const items = this.dom.parentElement?.children;
    const all = row.type.name === 'row' && items && items.length === row.childCount;
    if (
      !all ||
      !Array.from({ length: row.childCount }, (_, n) => row.child(n)).every(
        (c) => c.type === this.#node.type,
      )
    ) {
      this.#change({ width });
      return;
    }
    // The shares they have now, as they are drawn.
    const whole = this.dom.parentElement!.getBoundingClientRect().width || 1;
    const shares = Array.from(items, (item) => (100 * item.getBoundingClientRect().width) / whole);
    const at = resolved.index();
    const widths = givingWay(shares, at, width);
    let tr = view.state.tr;
    let child = resolved.start();
    for (let n = 0; n < row.childCount; n++) {
      const node = row.child(n);
      tr = tr.setNodeMarkup(child, undefined, { ...node.attrs, width: widths[n] });
      child += node.nodeSize;
    }
    view.dispatch(tr.setSelection(NodeSelection.create(tr.doc, pos)));
  }

  /**
   * Pressed and let go, the figure is selected. Not as the button goes down: the web view begins a drag only where that
   * goes on as it would, and the figure is dragged by its picture.
   */
  #press = (event: MouseEvent) => {
    if (event.button !== 0 || !this.#view.editable) return;
    event.preventDefault();
    const pos = this.#getPos();
    if (pos === undefined) return;
    const view = this.#view;
    view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, pos)));
    view.focus();
    // Pressed again while it is selected, the panel is there again.
    if (!this.#panel) this.#open();
  };

  selectNode() {
    this.dom.classList.add('selected');
    // The cursor on its way through the text selects it and does not open
    // it: Enter does, and pressing it.
    if (passing(this.#view)) return;
    if (!this.#panel && this.#view.editable) this.#open();
  }

  #asked = () => {
    if (!this.#panel && this.#view.editable) this.#open();
  };

  deselectNode() {
    this.dom.classList.remove('selected');
    this.#close();
  }

  #change(change: Record<string, unknown>) {
    const pos = this.#getPos();
    if (pos === undefined) return;
    const view = this.#view;
    const node = view.state.doc.nodeAt(pos);
    if (!node || node.type !== this.#node.type) return;
    const tr = view.state.tr.setNodeMarkup(pos, undefined, { ...node.attrs, ...change });
    // The figure stays the one that is selected, and its panel open.
    view.dispatch(tr.setSelection(NodeSelection.create(tr.doc, pos)));
  }

  #open() {
    const panel = new Panel(this.#picture, t('figures-image'), 'figure-panel', this.dom);
    this.#panel = panel;
    const a = this.#node.attrs;
    this.#mounted = mount(FigurePanel, {
      target: panel.el,
      props: {
        file: String(a.file ?? ''),
        name: String(a.name ?? ''),
        alt: String(a.alt ?? ''),
        width: figureWidth(a.width),
        label: labelOf(a, 'figure'),
        ...labelsIn(this.#view, 'figure'),
        align: stand(a.align),
        flow: flow(a.flow),
        usual: usualIn(this.#view, 'figure'),
        beside: besideAt(this.#view, this.#getPos()),
        onbeside: () => this.#move(standBeside),
        onalone: () => this.#move(standAlone),
        // The panel stays where it is while the width is set: if it went
        // with the picture, the bar would go from under the pointer.
        ontry: (width: number) => {
          this.#picture.style.width = `${figureWidth(width)}%`;
          this.#share(figureWidth(width));
        },
        // A label said is said in place of how an earlier version said it.
        onchange: (change) => {
          // A width said in a row makes the others give way.
          if (Object.keys(change).length === 1 && typeof change.width === 'number')
            return this.#widen(change.width);
          this.#change(
            'label' in change ? { ...change, ...withLabel(change.label ?? null) } : change,
          );
        },
        onreplace: () => void this.#replace(),
        onversion: (f) => {
          this.#change({ file: f.hash, extension: fileEnding(f.name), name: f.name });
          this.#again();
        },
        onremove: () => this.#remove(),
        onclose: () => this.#leave(),
      },
    });
    requestAnimationFrame(() => this.#again());
    window.addEventListener('pointerdown', this.#outside, true);
    window.addEventListener('keydown', this.#escape, true);
  }

  /** Escape closes the panel wherever the cursor is: nothing in the panel need have it. */
  #escape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !this.#panel) return;
    const target = event.target as HTMLElement | null;
    // What lies over the panel is closed first, and a field in the panel says what it wants itself.
    if (target?.closest('.popover, .menu, dialog') || this.#panel.el.contains(target)) return;
    event.preventDefault();
    event.stopPropagation();
    this.#leave();
  };

  /** Puts the figure beside what is before it, or by itself again. */
  #move(how: (pos: number) => Command) {
    const pos = this.#getPos();
    const view = this.#view;
    this.#close();
    if (pos !== undefined) how(pos)(view.state, view.dispatch);
  }

  /** The panel follows the picture as it grows and shrinks. */
  #again() {
    this.#panel?.place();
  }

  async #replace() {
    // Taken in as what holds the text takes its images in.
    const picture = await choosePicture(hooksOf.get(this.#view)?.takePicture);
    if (picture)
      this.#change({ file: picture.hash, extension: picture.extension, name: picture.name });
    this.#again();
  }

  #remove() {
    const pos = this.#getPos();
    const view = this.#view;
    this.#close();
    if (pos !== undefined) {
      const node = view.state.doc.nodeAt(pos);
      if (node) {
        const tr = view.state.tr.delete(pos, pos + node.nodeSize);
        // The cursor goes into the text beside where the figure stood, and
        // not onto what stands by itself there, which would open it.
        const at = tr.doc.resolve(Math.min(pos, tr.doc.content.size));
        const beside =
          Selection.findFrom(at, -1, true) ??
          Selection.findFrom(at, 1, true) ??
          Selection.near(at, -1);
        view.dispatch(tr.setSelection(beside));
      }
    }
    view.focus();
  }

  /** Closes the panel and puts the cursor into what is said of the figure. */
  #leave() {
    const pos = this.#getPos();
    const view = this.#view;
    this.#close();
    if (pos !== undefined) {
      const node = view.state.doc.nodeAt(pos);
      if (node) {
        const end = pos + node.nodeSize - 1;
        view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, end)));
      }
    }
    view.focus();
  }

  #outside = (event: PointerEvent) => {
    const target = event.target as HTMLElement | null;
    if (!target || !this.#panel || belongs(target, this.#panel.el, this.#picture)) return;
    // What was being typed in the panel is kept: the field is left, and says so.
    const typing = document.activeElement as HTMLElement | null;
    if (typing && this.#panel.el.contains(typing)) typing.blur();
    this.#close();
  };

  #close() {
    window.removeEventListener('pointerdown', this.#outside, true);
    window.removeEventListener('keydown', this.#escape, true);
    if (this.#mounted) void unmount(this.#mounted);
    this.#mounted = null;
    this.#panel?.remove();
    this.#panel = null;
  }

  update(node: Node): boolean {
    if (node.type !== this.#node.type) return false;
    this.#node = node;
    this.#read();
    return true;
  }

  stopEvent(event: Event): boolean {
    const target = event.target as globalThis.Node | null;
    if (!target) return false;
    if (this.#panel?.el.contains(target)) return true;
    return this.#picture.contains(target) && event.type.startsWith('mouse');
  }

  ignoreMutation(mutation: { type: string; target: globalThis.Node }): boolean {
    // What is written in the caption is the editor's to read; the rest is
    // set here, and so is the word and the number before the caption.
    if (mutation.type === 'selection') return false;
    if (mutation.type === 'attributes' && mutation.target === this.contentDOM) return true;
    return !this.contentDOM.contains(mutation.target);
  }

  destroy() {
    this.#picture.removeEventListener('click', this.#press);
    this.dom.removeEventListener(OPEN, this.#asked);
    this.#close();
    this.#stop();
  }
}

/**
 * Words that point to a figure, an equation or a part of the document. What
 * they say follows what they point to: its number, and what the document
 * calls it.
 */
export class CrossRefView implements NodeView {
  dom: HTMLElement;
  #node: Node;
  #view: EditorView;
  #getPos: () => number | undefined;
  #attrs = $state.raw<{ target: string; form: string }>({ target: '', form: 'full' });
  #stop: () => void;

  constructor(node: Node, view: EditorView, getPos: () => number | undefined) {
    this.#node = node;
    this.#view = view;
    this.#getPos = getPos;
    this.dom = document.createElement('span');
    this.dom.className = 'crossref';
    this.dom.setAttribute('role', 'button');
    this.dom.contentEditable = 'false';
    this.#attrs = { target: node.attrs.target, form: node.attrs.form };
    this.#stop = $effect.root(() => {
      $effect(() => {
        const { target, form } = this.#attrs;
        const of = documentOf(this.#view);
        const text = of ? pointerText(of.numbers.byId.get(target), refForm(form)) : '';
        this.dom.textContent = text || '?';
        this.dom.classList.toggle('missing', !text);
        if (text) this.dom.removeAttribute('title');
        else this.dom.title = t('figures-pointed-gone');
      });
    });
    this.dom.addEventListener('click', this.#open);
    // Selected, it is opened by Enter.
    this.dom.addEventListener(OPEN, this.#open);
  }

  #set(change: Record<string, unknown> | null) {
    const pos = this.#getPos();
    if (pos === undefined) return;
    const view = this.#view;
    const node = view.state.doc.nodeAt(pos);
    if (!node || node.type !== this.#node.type) return;
    view.dispatch(
      change
        ? view.state.tr.setNodeMarkup(pos, undefined, { ...node.attrs, ...change })
        : view.state.tr.delete(pos, pos + node.nodeSize),
    );
    view.focus();
  }

  #open = (event: Event) => {
    event.preventDefault();
    if (!this.#view.editable) return;
    const of = documentOf(this.#view);
    const pointed = of?.numbers.byId.get(this.#attrs.target);
    const form = refForm(this.#attrs.form);
    openMenu(
      this.dom,
      [
        ...(pointed && of
          ? [
              { kind: 'heading' as const, label: t('figures-points-by') },
              ...formsOf(pointed.kind, pointed.number !== null).map((f) => ({
                label: f.label,
                hint: pointerText(pointed, f.form),
                checked:
                  f.form === form ||
                  (f.form === 'full' && form === 'number' && pointed.kind === 'part'),
                action: () => this.#set({ form: f.form }),
              })),
              { kind: 'separator' as const },
              {
                label: t('figures-go-to'),
                action: () => {
                  const at =
                    document.querySelector(`[data-id="${CSS.escape(pointed.id)}"]`) ??
                    document.querySelector(`[data-section="${CSS.escape(pointed.element)}"]`) ??
                    document.querySelector(`[data-node="${CSS.escape(pointed.element)}"]`);
                  at?.scrollIntoView({ block: 'center', behavior: 'smooth' });
                },
              },
            ]
          : [
              {
                label: t('figures-pointed-gone'),
                disabled: true,
                action: () => {},
              },
            ]),
        {
          label: t('figures-point-elsewhere'),
          action: () => hooksOf.get(this.#view)?.point?.(this.#view, this.#getPos()),
        },
        { label: t('common-remove'), action: () => this.#set(null) },
      ],
      { align: 'start' },
    );
  };

  update(node: Node): boolean {
    if (node.type !== this.#node.type) return false;
    this.#node = node;
    this.#attrs = { target: node.attrs.target, form: node.attrs.form };
    return true;
  }

  selectNode() {
    this.dom.classList.add('selected');
  }

  deselectNode() {
    this.dom.classList.remove('selected');
  }

  stopEvent(event: Event): boolean {
    return event.type === 'click' || event.type === 'mousedown';
  }

  ignoreMutation(): boolean {
    return true;
  }

  destroy() {
    this.dom.removeEventListener('click', this.#open);
    this.dom.removeEventListener(OPEN, this.#open);
    this.#stop();
  }
}
