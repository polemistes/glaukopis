/**
 * What a project keeps of the works it cites and what is written about
 * them; what a count in a text is pointed to by; what is added to the text of an element where there is no cursor to
 * say where, citations and figures; and the words spelling leaves alone.
 * These are methods of `Project`, which takes them in (see there).
 */

import * as Y from 'yjs';
import { newId } from '$lib/util/id';
import { blockElements, sayFormOf } from '../blocks';
import { RECORD, REFERENCE_COPY } from '../origins';
import type { Project } from '../project.svelte';
import type { ParagraphBlock } from '$lib/api/text';
import type { RefRecord } from '../types';

export const referenceChanges = {
  /**
   * Cites works at the end of the text of an element: for a reference that
   * is dropped on an element, where there is no cursor to say where. A clone
   * has no text of its own that it could be cited in.
   */
  cite(this: Project, id: string, refs: string[]) {
    const body = this.fragment(id, 'body');
    if (!body || !refs.length || this.node(id)?.include) return;
    this.transact(() => {
      let last = body.length ? body.get(body.length - 1) : null;
      if (!(last instanceof Y.XmlElement) || last.nodeName !== 'paragraph') {
        last = new Y.XmlElement('paragraph');
        body.insert(body.length, [last]);
      }
      const paragraph = last as Y.XmlElement;
      const end = paragraph.length ? paragraph.get(paragraph.length - 1) : null;
      if (end instanceof Y.XmlText) {
        if (end.length && !/\s$/.test(end.toString())) end.insert(end.length, ' ', {});
      } else if (end) {
        paragraph.insert(paragraph.length, [new Y.XmlText(' ')]);
      }
      const citation = new Y.XmlElement('citation');
      citation.setAttribute('items', refs.map((ref) => ({ id: ref })) as unknown as string);
      citation.setAttribute('mode', 'normal');
      paragraph.insert(paragraph.length, [citation]);
    });
  },

  /**
   * The id by which words point to a count in the text of an element, by how
   * many counts stand before it there. It is given one the first time, which
   * is no change of the writer's and is not undone. Nothing where there is no
   * such count.
   */
  countId(this: Project, element: string, nth: number): string | null {
    let left = nth;
    const find = (parent: Y.XmlFragment): Y.XmlElement | null => {
      for (const child of parent.toArray()) {
        if (!(child instanceof Y.XmlElement)) continue;
        const says = child.nodeName === 'field' ? (child.getAttribute('says') as unknown) : null;
        if (says === 'count' && left-- === 0) return child;
        const found = find(child);
        if (found) return found;
      }
      return null;
    };
    const body = this.fragment(element, 'body');
    const count = body && find(body);
    if (!count) return null;
    const had = count.getAttribute('id') as unknown;
    if (typeof had === 'string' && had) return had;
    const id = newId();
    this.doc.transact(() => count.setAttribute('id', id), RECORD);
    return id;
  },

  /**
   * A figure at the end of the text of an element: for a picture that is
   * dropped on an element, where there is no cursor to say where. Not of a
   * clone, which has none of its own.
   */
  addFigure(
    this: Project,
    id: string,
    picture: { hash: string; extension: string; name: string; alt?: string },
    width = 100,
    caption: ParagraphBlock | null = null,
  ) {
    const body = this.fragment(id, 'body');
    if (!body || this.node(id)?.include) return;
    this.transact(() => {
      // An empty paragraph at the end gives way.
      const last = body.length ? body.get(body.length - 1) : null;
      const at =
        last instanceof Y.XmlElement && last.nodeName === 'paragraph' && last.length === 0
          ? body.length - 1
          : body.length;
      const figure = new Y.XmlElement('figure');
      figure.setAttribute('id', newId());
      figure.setAttribute('file', picture.hash);
      figure.setAttribute('extension', picture.extension);
      figure.setAttribute('name', picture.name);
      figure.setAttribute('alt', picture.alt ?? '');
      figure.setAttribute('width', width as unknown as string);
      const said = caption ? blockElements([caption]) : [];
      sayFormOf(body, said);
      body.insert(at, [figure, ...said]);
    });
  },

  /**
   * What is written about a work, for this project. It is changed where it
   * differs, and not replaced, so that two who write in it at once keep what
   * both wrote. Not part of undo: the field it is written in has its own.
   */
  setNote(this: Project, ref: string, text: string) {
    const existing = this.yNotes.get(ref);
    const before = existing instanceof Y.Text ? existing.toString() : '';
    if (before === text) return;
    this.doc.transact(() => {
      if (!text.trim()) {
        this.yNotes.delete(ref);
        return;
      }
      let note = existing instanceof Y.Text ? existing : null;
      if (!note) {
        note = new Y.Text();
        this.yNotes.set(ref, note);
      }
      let start = 0;
      const most = Math.min(before.length, text.length);
      while (start < most && before[start] === text[start]) start++;
      // The common ends are found by UTF-16 halves; a character outside the
      // basic plane is two of them, and Yjs puts U+FFFD in place of each half
      // of a pair it splits. So a change never begins after a first half or
      // ends before a second one: it takes in the whole character.
      if (start > 0 && isFirstHalf(before.charCodeAt(start - 1))) start--;
      let end = 0;
      while (
        end < most - start &&
        before[before.length - 1 - end] === text[text.length - 1 - end]
      ) {
        end++;
      }
      if (end > 0 && isSecondHalf(before.charCodeAt(before.length - end))) end--;
      if (before.length - start - end > 0) note.delete(start, before.length - start - end);
      if (text.length - start - end > 0) note.insert(start, text.slice(start, text.length - end));
    }, 'notes');
  },

  /**
   * Has spelling leave a word alone in this project, for all it is shared
   * with. Not part of undo: it is not the user's writing.
   */
  ignoreWord(this: Project, word: string) {
    const clean = word.trim();
    if (!clean || this.yIgnored.has(clean)) return;
    this.doc.transact(() => this.yIgnored.set(clean, true), 'spelling');
  },

  /** Has spelling check a word again that was ignored in this project. */
  unignoreWord(this: Project, word: string) {
    if (!this.yIgnored.has(word)) return;
    this.doc.transact(() => this.yIgnored.delete(word), 'spelling');
  },

  /** The element whose name or text a piece of the document is. */
  ownerOf(this: Project, fragment: Y.XmlFragment): string | null {
    const parent = fragment.parent;
    if (!(parent instanceof Y.Map)) return null;
    for (const [id, n] of this.yNodes) if (n === parent) return id;
    return null;
  },

  /**
   * Keeps a copy of a reference in the project, in place of an older one.
   * Not part of undo: it is not the user's writing.
   */
  putReference(this: Project, record: RefRecord) {
    const existing = this.yRefs.get(record.id);
    // It may have been changed twice within the second that is said of it.
    const said = ({ key, type, fields, names }: RefRecord) =>
      JSON.stringify([key, type, fields, names]);
    if (existing && existing.modified > record.modified) return;
    if (existing?.modified === record.modified && said(existing) === said(record)) return;
    this.doc.transact(
      () => this.yRefs.set(record.id, record),
      existing ? REFERENCE_COPY : 'references',
    );
  },
};

/** The first half of a surrogate pair, U+D800 to U+DBFF. */
function isFirstHalf(code: number): boolean {
  return code >= 0xd800 && code <= 0xdbff;
}

/** The second half of a surrogate pair, U+DC00 to U+DFFF. */
function isSecondHalf(code: number): boolean {
  return code >= 0xdc00 && code <= 0xdfff;
}
