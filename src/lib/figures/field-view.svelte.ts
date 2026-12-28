/** How a field stands in an editor, the menu of what it can be, and what it says where the text is copied. */

import type { Node } from 'prosemirror-model';
import { NodeSelection } from 'prosemirror-state';
import type { EditorView, NodeView } from 'prosemirror-view';
import { untrack } from 'svelte';
import type { Says } from '$lib/api/text';
import { goOnAfter, insertField } from '$lib/editor/base/commands';
import { eachField, FIELD, fieldsIn } from '$lib/editor/base/field-marks';
import { currentProject } from '$lib/editor/base/references.svelte';
import { anchorOf, editorUi, OPEN } from '$lib/editor/base/ui.svelte';
import { t } from '$lib/i18n';
import { numbersPrinted } from '$lib/numberings/places';
import { askOf } from '$lib/project/model/outline';
import type { Project } from '$lib/project/model/project.svelte';
import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';
import {
  fieldName,
  fieldShown,
  fieldsThere,
  showField,
  type Asked,
  type InDocument,
  type Worded,
} from './fields';
import { numbering } from './numbering.svelte';
import { documentOf } from './views.svelte';

/** The fields as a menu, with what one of them is now. */
function choices(
  document: InDocument | null,
  chosen: (field: Asked) => void,
  now?: Asked,
): MenuItem[] {
  const out: MenuItem[] = [];
  for (const group of fieldsThere(document)) {
    if (out.length) out.push({ kind: 'separator' });
    for (const field of group)
      out.push({
        label: fieldName(field, document),
        ...(now ? { checked: askOf(now) === askOf(field) } : {}),
        action: () => chosen(field),
      });
  }
  return out;
}

/** The document that the text of an editor is part of. */
function documentIn(view: EditorView): InDocument | null {
  const project = currentProject();
  const at = untrack(() => documentOf(view))?.at;
  return project && at ? { project, at } : null;
}

/** The menu of what a field put in the text can be. */
export const fieldItems = (view: EditorView): MenuItem[] =>
  choices(documentIn(view), (field) => {
    if (view.isDestroyed) return;
    insertField(field)(view.state, view.dispatch);
    view.focus();
  });

/** How a count can be written: by an example, and as it is shown to choose among. */
const WRITTEN: readonly [string, string][] = [
  ['1', '1, 2, 3'],
  ['i', 'i, ii, iii'],
  ['I', 'I, II, III'],
  ['a', 'a, b, c'],
  ['A', 'A, B, C'],
];

// ---- in an editor ----

/** The editors that show a note, by where the note stands in the text that it is in. */
const notes = new WeakMap<EditorView, { host: EditorView; at: () => number | undefined }>();

/** Says that an editor shows a note of another's text: its counts stand among those of that. */
export function showsNote(view: EditorView, host: EditorView, at: () => number | undefined) {
  notes.set(view, { host, at });
}

/** How many counts stand before a place in the text of an element, those in the notes among them. */
function countsBefore(view: EditorView, pos: number): number {
  let n = 0;
  // What holds no field is passed over whole.
  const walk = (node: Node, start: number) => {
    let at = start;
    for (let i = 0; i < node.childCount && at < pos; i++) {
      const child = node.child(i);
      if (child.type.name === FIELD) n += child.attrs.says === 'count' ? 1 : 0;
      else if (fieldsIn(child)) walk(child, at + 1);
      at += child.nodeSize;
    }
  };
  walk(view.state.doc, 0);
  const note = notes.get(view);
  const stands = note?.at();
  return note && stands !== undefined ? n + countsBefore(note.host, stands) : n;
}

/** What a field in an editor is. */
const askedOf = ({ attrs }: Node): Worded => ({
  says: attrs.says as Says,
  of: attrs.of ?? undefined,
  before: attrs.before ?? undefined,
  after: attrs.after ?? undefined,
});

/** What a field in the text of an editor says there, or what it is called where that is not known, with the words that go with it. */
function shownIn(view: EditorView, field: Node, pos: number | undefined) {
  const asked = askedOf(field);
  const of = documentOf(view);
  const within = of?.numbers.within.get(of.element);
  const nth = asked.says === 'count' && pos !== undefined ? countsBefore(view, pos) : 0;
  const project = currentProject();
  return fieldShown(asked, within, nth, of && project ? { project, at: of.at } : null);
}

/** What each field in what is selected in an editor says there, and the number at each place: for what is copied. */
export function fieldsShown(view: EditorView): (field: Node) => string {
  const shown = new Map<Node, string>();
  untrack(() => {
    const { doc, selection } = view.state;
    eachField(doc, selection.from, selection.to, (field, pos) =>
      shown.set(field, shownIn(view, field, pos).text),
    );
    const project = currentProject();
    const of = documentOf(view);
    if (project && of) {
      const text = { project, at: of.at, element: of.element };
      for (const [place, number] of numbersPrinted(doc, text)) shown.set(place, number);
    }
  });
  return (one) =>
    shown.get(one) ?? (one.type.name === FIELD ? fieldShown(askedOf(one), undefined).text : '');
}

/** What each field in the text of an element says in the document of `at`, by the text as an editor would hold it: for what is copied without one. */
export function fieldsOf(project: Project, at: string, element: string, doc: Node) {
  const shown = new Map<Node, string>();
  const within = numbering.of(project, at).within.get(element);
  let nth = 0;
  eachField(doc, 0, doc.content.size, (field) => {
    const asked = askedOf(field);
    const count = asked.says === 'count' ? nth++ : 0;
    shown.set(field, fieldShown(asked, within, count, { project, at }).text);
  });
  return shown;
}

/** A field in an editor. Pressed, or opened by Enter, it has a menu of what it can be. */
export class FieldView implements NodeView {
  dom: HTMLElement;
  #node: Node;
  #view: EditorView;
  #getPos: () => number | undefined;
  /** Rises when the field or the paragraph about it has changed, and what it says may have. */
  #moved = $state(0);
  #stop: () => void;

  constructor(node: Node, view: EditorView, getPos: () => number | undefined) {
    this.#node = node;
    this.#view = view;
    this.#getPos = getPos;
    this.dom = document.createElement('span');
    this.dom.className = 'doc-field';
    this.dom.setAttribute('role', 'button');
    this.dom.contentEditable = 'false';
    this.#read();
    this.#stop = $effect.root(() => {
      $effect(() => {
        void this.#moved;
        showField(this.dom, shownIn(this.#view, this.#node, this.#getPos()));
      });
    });
    this.dom.addEventListener('click', this.#open);
    // Selected, it is opened by Enter.
    this.dom.addEventListener(OPEN, this.#open);
  }

  /** Says on the page which field it is, and what words point to it by. */
  #read() {
    const { says, id } = this.#node.attrs;
    this.dom.dataset.field = String(says);
    if (id) this.dom.dataset.id = String(id);
    else delete this.dom.dataset.id;
    this.#moved++;
  }

  /** Changes what is said of it, or takes it away. */
  #set(change: Record<string, unknown> | null) {
    const pos = this.#getPos();
    if (pos === undefined) return;
    const view = this.#view;
    const node = view.state.doc.nodeAt(pos);
    if (!node || node.type !== this.#node.type) return;
    view.dispatch(
      change
        ? view.state.tr.setNodeMarkup(pos, undefined, { ...node.attrs, ...change }, node.marks)
        : view.state.tr.delete(pos, pos + node.nodeSize),
    );
    view.focus();
  }

  #open = (event: Event) => {
    event.preventDefault();
    const view = this.#view;
    const pos = this.#getPos();
    if (!view.editable || pos === undefined) return;
    // Selected while its menu is open, so that it is seen which.
    view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, pos)));
    const now = askedOf(this.#node);
    const written = String(this.#node.attrs.written || '1');
    const all = choices(
      documentIn(view),
      // What it was as a count is nothing of another field.
      (field) => {
        if (askOf(field) === askOf(now)) return;
        this.#set({ says: field.says, of: field.of ?? null, written: null, id: null });
      },
      now,
    );
    const items: MenuItem[] =
      now.says === 'count'
        ? [
            { kind: 'heading', label: t('figures-field-written') },
            ...WRITTEN.map(([example, label]) => ({
              label,
              checked: example === written,
              // Figures are how it is written where nothing is said.
              action: () => this.#set({ written: example === '1' ? null : example }),
            })),
            { kind: 'separator' },
            { kind: 'submenu', label: t('figures-field-shows'), items: all },
          ]
        : [{ kind: 'heading', label: t('figures-field-shows') }, ...all];
    openMenu(
      anchorOf(view, this.dom, pos),
      [
        ...items,
        { kind: 'separator' },
        { label: t('figures-field-words'), action: () => this.#words() },
        { label: t('common-remove'), action: () => this.#set(null) },
      ],
      { align: 'start', onclose: () => goOnAfter(view, this.#getPos()) },
    );
  };

  /** Asks for the words that go with it. */
  #words() {
    const { before, after } = this.#node.attrs;
    editorUi.wordField({
      name: fieldName(askedOf(this.#node), documentIn(this.#view)),
      before: String(before ?? ''),
      after: String(after ?? ''),
      onset: (words) => this.#set({ before: words.before || null, after: words.after || null }),
      oncancel: () => !this.#view.isDestroyed && this.#view.focus(),
    });
  }

  update(node: Node): boolean {
    if (node.type !== this.#node.type) return false;
    this.#node = node;
    this.#read();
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
