/** How formulas and figures appear in the text, and how they are changed there. */

import ImageUp from '@lucide/svelte/icons/image-up';
import { open as openFile } from '@tauri-apps/plugin-dialog';
import type { Node } from 'prosemirror-model';
import { NodeSelection, TextSelection, type Command } from 'prosemirror-state';
import type { EditorView, NodeView } from 'prosemirror-view';
import { mount, unmount, untrack } from 'svelte';
import { currentProject } from '$lib/editor/base/references.svelte';
import type { DesignShown } from '$lib/api/design';
import {
  captionEnd,
  groupAt,
  hasCaptionAt,
  removeGroup,
  setCaption,
  setShortCaption,
  shortCaptionAt,
} from '$lib/editor/base/captions';
import { goOnAfter, textAfter, withoutEquation } from '$lib/editor/base/commands';
import {
  figureWidth,
  flow,
  pointingOf,
  stand,
  tableWidth,
  type Pointing,
} from '$lib/project/model/schema';
import { hooksOf, LEFT, OPEN, passing, standing } from '$lib/editor/base/ui.svelte';
import type { FigureOf } from '$lib/project/model/picture-width';
import type { Project } from '$lib/project/model/project.svelte';
import { t } from '$lib/i18n';
import { fileEnding } from '$lib/util/file-name';
import { openMenu } from '$lib/ui/menu.svelte';
import { belongs, Panel } from '$lib/ui/panel';
import FigurePanel from './FigurePanel.svelte';
import { givingWay, layRow } from './row';
import FormulaPanel from './FormulaPanel.svelte';
import { openThingMenu } from './thing-menu';
import { showFormula } from './math.svelte';
import { inBrackets, showWords } from './counted';
import { numbering, topOf, type Numbers } from './numbering.svelte';
import { pointerShown, pointerText, samePointing, waysTo } from './pointing';
import { pictures, PICTURE_ENDINGS, showPicture } from '$lib/files/pictures.svelte';
import { outwardItems } from '$lib/files/tools/outward';
import { smallerItems } from '$lib/files/tools/smaller.svelte';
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
  written: () => string;
  focus: () => void;
}

/** The numbers of the document the text of an editor is part of, and what the document calls things. */
export function documentOf(
  view: EditorView,
): { project: Project; numbers: Numbers; element: string; at: string; shown?: DesignShown } | null {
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
    project,
    numbers: numbering.of(project, at),
    element,
    at,
    shown: numbering.shown(project, at),
  };
}

/** What the words that point elsewhere in the text of an editor say there, by their target and how they point: for what is copied. */
export function pointedIn(view: EditorView): (target: string, by: Pointing) => string {
  const of = untrack(() => documentOf(view));
  return (target, by) => (of ? pointerText(of, target, by) : '');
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
  // In a cell it stands as the cell says, where nothing is said of it itself.
  const cell = el.parentElement?.closest<HTMLElement>('td, th');
  const align = stand(attrs.align) || stand(cell?.style.textAlign);
  const now = placed({ ...attrs, align }, usual);
  const beside = el.parentElement?.classList.contains('row-of') ?? false;
  const set = (name: string, value: string | null) => {
    if (value === null) el.removeAttribute(name);
    else if (el.getAttribute(name) !== value) el.setAttribute(name, value);
  };
  set('data-stand', beside ? null : now.stand);
  // Nothing goes round what stands beside others, nor what is in a cell.
  const around = now.around && !beside && !cell && kind !== 'equation';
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

/** Puts the cursor after a block and its captions, in a paragraph that is made if there is none. */
function cursorAfter(view: EditorView, pos: number) {
  const group = groupAt(view.state, pos);
  if (group) view.dispatch(textAfter(view.state, view.state.tr, group.to).scrollIntoView());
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
  /** Rises when what is said of the equation has changed. */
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
    this.dom.addEventListener(LEFT, this.#left);
    this.dom.addEventListener('click', this.#press);
    if (this.#display) this.dom.addEventListener('contextmenu', this.#menu);
    this.#read();
    this.#stop = $effect.root(() => {
      $effect(() => showFormula(this.#body, this.#tex, this.#display));
      if (this.#display) {
        $effect(() => {
          void this.#moved;
          showPlacing(this.dom, this.#node.attrs, usualIn(this.#view, 'equation'), 'equation');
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

  /** Pressed while it is selected already, as after its menu, it is not selected anew. */
  #press = (event: MouseEvent) => {
    if (event.button === 0 && this.dom.classList.contains('selected')) this.#asked();
  };

  #menu = (event: MouseEvent) => openThingMenu(event, this.#view, this.#getPos());

  deselectNode() {
    this.dom.classList.remove('selected');
    this.#close();
  }

  #open() {
    const panel = new Panel(
      standing(this.#view, this.dom, this.#getPos),
      this.#display ? t('figures-equation') : t('figures-formula'),
      'formula-panel',
    );
    this.#panel = panel;
    const mounted = mount(FormulaPanel, {
      target: panel.el,
      props: {
        tex: this.#tex,
        display: this.#display,
        captioned: hasCaptionAt(this.#view.state, this.#getPos()),
        align: stand(this.#node.attrs.align),
        usual: usualIn(this.#view, 'equation'),
        beside: besideAt(this.#view, this.#getPos()),
        onplace: (change: { align?: string }) => this.#place(change),
        onbeside: () => this.#move(standBeside),
        onalone: () => this.#move(standAlone),
        oncaption: (on: boolean) => this.#caption(on),
        ondone: (tex: string) => this.#leave(tex),
        oncancel: () => this.#leave(this.#tex),
      },
    });
    this.#mounted = mounted;
    this.#written = mounted as unknown as Written;
    // Escape on one of the signs leaves the formula as it was, as it does in the field.
    panel.el.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      this.#leave(this.#tex);
    });
    requestAnimationFrame(() => {
      if (this.#panel === panel) this.#written?.focus();
    });
    window.addEventListener('pointerdown', this.#outside, true);
  }

  /** Gives the equation a caption, or takes it away. What is being written is kept first. */
  #caption(on: boolean) {
    const written = this.#written?.written();
    this.#close();
    if (written && !this.#keep(written)) return;
    const pos = this.#getPos();
    const view = this.#view;
    if (pos !== undefined) setCaption(pos, on)(view.state, view.dispatch);
    view.focus();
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
      ...(written ? { tex: written } : {}),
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
    if (written !== undefined && !this.#keep(written)) return;
    const pos = this.#getPos();
    if (pos !== undefined) how(pos)(view.state, view.dispatch);
  }

  #outside = (event: PointerEvent) => {
    const target = event.target as HTMLElement | null;
    if (!target || !this.#panel || belongs(target, this.#panel.el, this.dom)) return;
    // The cursor goes where the pointer puts it.
    this.#left();
  };

  /** What was written is kept, where it is left without having been said to be done. */
  #left = () => {
    const written = this.#written?.written();
    this.#close();
    if (written !== undefined) this.#keep(written);
  };

  /** Keeps what was written. A formula left empty was not wanted. Returns whether it is still there. */
  #keep(tex: string): boolean {
    const pos = this.#getPos();
    if (pos === undefined) return false;
    const view = this.#view;
    const node = view.state.doc.nodeAt(pos);
    if (!node || node.type !== this.#node.type) return false;
    if (!tex) {
      // An equation that was not wanted goes with the number it was given.
      const tr = this.#display ? withoutEquation(view.state, pos) : null;
      view.dispatch(tr ?? view.state.tr.delete(pos, pos + node.nodeSize));
      return false;
    }
    if (tex !== node.attrs.tex)
      view.dispatch(view.state.tr.setNodeMarkup(pos, undefined, { ...node.attrs, tex }));
    return true;
  }

  /** Closes the panel and goes on writing after the formula. */
  #leave(tex: string) {
    const view = this.#view;
    this.#close();
    const there = this.#keep(tex);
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
    this.dom.removeEventListener(LEFT, this.#left);
    this.dom.removeEventListener('click', this.#press);
    this.dom.removeEventListener('contextmenu', this.#menu);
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
 * What stands beside each other, with their captions among them: each caption
 * under its own, or over it where it is a table's (`placing.css`).
 */
export class RowView implements NodeView {
  dom: HTMLElement;
  contentDOM: HTMLElement;
  #type: Node['type'];

  constructor(node: Node) {
    this.#type = node.type;
    this.dom = document.createElement('div');
    this.dom.className = 'row-of';
    this.dom.dataset.row = '';
    this.contentDOM = this.dom;
    this.#lay();
  }

  /** What is in it is drawn after it. */
  #lay() {
    requestAnimationFrame(() => layRow(this.dom));
  }

  update(node: Node): boolean {
    if (node.type !== this.#type) return false;
    this.#lay();
    return true;
  }

  ignoreMutation(mutation: { type: string; target: globalThis.Node }): boolean {
    // How wide its columns are is said here.
    return mutation.type === 'attributes' && mutation.target === this.dom;
  }
}

/**
 * A figure: the picture. Pressing it selects the figure, and opens a panel
 * with what can be said of it.
 */
export class FigureView implements NodeView {
  dom: HTMLElement;
  #picture: HTMLElement;
  #img: HTMLImageElement;
  #node: Node;
  #view: EditorView;
  #getPos: () => number | undefined;
  #file = $state.raw<{ file: string; extension: string }>({ file: '', extension: '' });
  /** Rises when what is said of the figure has changed. */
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
    this.dom.append(this.#picture);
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
    });
    this.#picture.addEventListener('click', this.#press);
    this.#picture.addEventListener('contextmenu', this.#menu);
  }

  /** What is done with the image in the text, and with its file outside Glaukopis. */
  #menu = (event: MouseEvent) =>
    openThingMenu(event, this.#view, this.#getPos(), () => {
      const { file, extension } = this.#file;
      const files = file ? [{ hash: file, extension }] : [];
      return [
        { label: t('figures-another-picture'), icon: ImageUp, action: () => void this.#replace() },
        { kind: 'separator' },
        // The image itself is copied above, as it stands in the text.
        ...outwardItems(files, null),
        ...smallerItems(files),
      ];
    });

  #read() {
    const a = this.#node.attrs;
    if (a.file !== this.#file.file || a.extension !== this.#file.extension)
      this.#file = { file: String(a.file ?? ''), extension: String(a.extension ?? '') };
    this.#picture.style.width = `${figureWidth(a.width)}%`;
    this.#share(figureWidth(a.width));
    this.#picture.dataset.name = String(a.name ?? '');
    this.#img.alt = String(a.alt ?? '');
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
    layRow(this.dom.parentElement);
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
    // What stands beside it, each with where it stands; the captions among them stand under or over their own.
    const beside: { node: Node; at: number }[] = [];
    row.forEach((node, offset) => {
      if (!node.isTextblock) beside.push({ node, at: resolved.start() + offset });
    });
    const items = [...(this.dom.parentElement?.children ?? [])].filter((el) =>
      el.matches('.figure'),
    );
    if (
      row.type.name !== 'row' ||
      items.length !== beside.length ||
      !beside.every(({ node }) => node.type === this.#node.type)
    ) {
      this.#change({ width });
      return;
    }
    // The shares they have now, as they are drawn.
    const whole = this.dom.parentElement!.getBoundingClientRect().width || 1;
    const shares = items.map((item) => (100 * item.getBoundingClientRect().width) / whole);
    const widths = givingWay(
      shares,
      beside.findIndex(({ at }) => at === pos),
      width,
    );
    let tr = view.state.tr;
    beside.forEach(({ node, at }, n) => {
      tr = tr.setNodeMarkup(at, undefined, { ...node.attrs, width: widths[n] });
    });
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
    const stands = (of: Element) => standing(this.#view, of, this.#getPos);
    const panel = new Panel(
      stands(this.#picture),
      t('figures-image'),
      'figure-panel',
      stands(this.dom),
    );
    this.#panel = panel;
    const a = this.#node.attrs;
    this.#mounted = mount(FigurePanel, {
      target: panel.el,
      props: {
        file: String(a.file ?? ''),
        name: String(a.name ?? ''),
        alt: String(a.alt ?? ''),
        width: figureWidth(a.width),
        captioned: hasCaptionAt(this.#view.state, this.#getPos()),
        short: shortCaptionAt(this.#view.state, this.#getPos()),
        align: stand(a.align),
        flow: this.dom.closest('td, th') ? null : flow(a.flow),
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
        onchange: (change) => {
          // A width said in a row makes the others give way.
          if (Object.keys(change).length === 1 && typeof change.width === 'number')
            return this.#widen(change.width);
          this.#change(change);
        },
        oncaption: (on) => this.#move((pos) => setCaption(pos, on)),
        onshort: (words) => {
          const pos = this.#getPos();
          if (pos !== undefined) setShortCaption(pos, words)(this.#view.state, this.#view.dispatch);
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

  /** Puts the figure beside what is before it, or by itself again, or gives it a caption or takes that away. */
  #move(how: (pos: number) => Command) {
    const pos = this.#getPos();
    const view = this.#view;
    this.#close();
    if (pos !== undefined) how(pos)(view.state, view.dispatch);
    view.focus();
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
    const tr = pos === undefined ? null : removeGroup(view.state, pos);
    if (tr) view.dispatch(tr);
    view.focus();
  }

  /** Closes the panel and puts the cursor into the caption of the figure, or into the text after it. */
  #leave() {
    const pos = this.#getPos();
    const view = this.#view;
    this.#close();
    const group = pos === undefined ? null : groupAt(view.state, pos);
    if (group) {
      const caption = captionEnd(view.state.doc, group);
      const { tr } = view.state;
      view.dispatch(caption ? tr.setSelection(caption) : textAfter(view.state, tr, group.to));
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

  ignoreMutation(): boolean {
    return true;
  }

  destroy() {
    this.#picture.removeEventListener('click', this.#press);
    this.#picture.removeEventListener('contextmenu', this.#menu);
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
  #attrs = $state.raw<{ target: string; by: Pointing }>({ target: '', by: { form: 'full' } });
  #stop: () => void;

  constructor(node: Node, view: EditorView, getPos: () => number | undefined) {
    this.#node = node;
    this.#view = view;
    this.#getPos = getPos;
    this.dom = document.createElement('span');
    this.dom.className = 'crossref';
    this.dom.setAttribute('role', 'button');
    this.dom.contentEditable = 'false';
    this.#read(node);
    this.#stop = $effect.root(() => {
      $effect(() => {
        const { target, by } = this.#attrs;
        const of = documentOf(this.#view);
        const shown = of ? pointerShown(of, target, by) : { text: '' };
        const { text } = shown;
        showWords(this.dom, text ? shown : { text: '?' });
        this.dom.classList.toggle('missing', !text);
        const isThere = !!of?.numbers.byId.has(target);
        if (text) this.dom.removeAttribute('title');
        else this.dom.title = t(isThere ? 'figures-pointed-unnumbered' : 'figures-pointed-gone');
      });
    });
    this.dom.addEventListener('click', this.#open);
    // Selected, it is opened by Enter.
    this.dom.addEventListener(OPEN, this.#open);
  }

  #read({ attrs }: Node) {
    this.#attrs = { target: attrs.target, by: pointingOf(attrs.form, attrs.numbering) };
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
    const now = this.#attrs.by;
    const ways = of && pointed ? waysTo(of, pointed) : [];
    openMenu(
      this.dom,
      [
        ...(pointed && of
          ? [
              // Words in a text that no numbering numbers are shown by their page and in no other way.
              ...(ways.length < 2 && samePointing(now, ways[0].by)
                ? []
                : [
                    { kind: 'heading' as const, label: t('figures-points-by') },
                    ...ways.map(({ by, label, shown }) => ({
                      label,
                      hint: inBrackets(shown),
                      checked:
                        samePointing(by, now) ||
                        (by.form === 'full' && now.form === 'number' && pointed.kind === 'part'),
                      action: () => this.#set({ form: by.form, numbering: by.numbering ?? null }),
                    })),
                    { kind: 'separator' as const },
                  ]),
              {
                label: t('figures-go-to'),
                action: () => {
                  const goTo = hooksOf.get(this.#view)?.goTo;
                  if (goTo) return goTo(pointed.element, pointed.id);
                  const at =
                    document.querySelector(`[data-id="${CSS.escape(pointed.id)}"]`) ??
                    document.querySelector(`[data-target="${CSS.escape(pointed.id)}"]`) ??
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
      { align: 'start', onclose: () => goOnAfter(this.#view, this.#getPos()) },
    );
  };

  update(node: Node): boolean {
    if (node.type !== this.#node.type) return false;
    this.#node = node;
    this.#read(node);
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
