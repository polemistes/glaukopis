import { describe, expect, it } from 'vitest';
import { updateYFragment } from 'y-prosemirror';
import * as Y from 'yjs';
import { Project } from '$lib/project/model/project.svelte';
import { bodySchema } from '$lib/project/model/schema';
import { PROJECT } from '$lib/project/model/types';
import { passageGone } from './marks';

/** A text of two paragraphs in a shared document, and a passage on the first, as an editor would keep it. */
function text() {
  const doc = new Y.Doc();
  const body = doc.getXmlFragment('body');
  const first = new Y.XmlElement('paragraph');
  const second = new Y.XmlElement('paragraph');
  body.insert(0, [first, second]);
  const words = new Y.XmlText('We sailed into the harbour of Piraeus at dawn.');
  first.insert(0, [words]);
  second.insert(0, [new Y.XmlText('Then we went ashore.')]);
  const rel = (type: Y.XmlText, index: number) =>
    Y.encodeRelativePosition(Y.createRelativePositionFromTypeIndex(type, index));
  const start = 'We sailed into '.length;
  const end = start + 'the harbour of Piraeus'.length;
  const passage = { from: rel(words, start), to: rel(words, end), text: 'the harbour of Piraeus' };
  return { doc, body, words, passage, start, end };
}

describe('a passage commented on', () => {
  it('stands while its text is there, changed or not', () => {
    const { doc, words, passage, start } = text();
    expect(passageGone(doc, passage)).toBe(false);
    words.insert(start + 4, 'old ');
    words.delete(0, 3);
    expect(passageGone(doc, passage)).toBe(false);
  });

  it('stands where the paragraph is divided before it, though its words are written anew', () => {
    const project = new Project(null);
    project.begin('The journey');
    const body = project.fragment(PROJECT, 'body')!;
    const write = (...lines: string[]) => {
      const { nodes } = bodySchema;
      const paragraphs = lines.map((line) => nodes.paragraph.create(null, bodySchema.text(line)));
      const meta = { mapping: new Map(), isOMark: new Map() };
      updateYFragment(project.doc, body, nodes.doc.create(null, paragraphs), meta);
    };
    const [first, second] = ['We sailed for days at dawn.', ' The harbour was empty.'];
    write(first + second);
    const words = (body.get(0) as Y.XmlElement).get(0) as Y.XmlText;
    const at = (first + second).indexOf('harbour');
    const [from, to] = [at, at + 'harbour'.length].map((n) =>
      Y.encodeRelativePosition(Y.createRelativePositionFromTypeIndex(words, n)),
    );
    project.comment(PROJECT, { from, to, text: 'harbour' }, 'Which one?');
    const gone = () => passageGone(project.doc, [...project.comments.values()][0].passage!);
    write(first, second);
    expect(gone()).toBe(false);
    write(first, ' It was empty.');
    expect(gone()).toBe(true);
  });

  it('is gone when its text is deleted, or cut to be pasted elsewhere', () => {
    const { doc, words, passage, start, end } = text();
    words.delete(start, end - start);
    expect(passageGone(doc, passage)).toBe(true);
  });

  it('is gone when its paragraph is deleted', () => {
    const { doc, body, passage } = text();
    body.delete(0, 1);
    expect(passageGone(doc, passage)).toBe(true);
  });

  it('is gone when its positions cannot be read', () => {
    const { doc, passage } = text();
    expect(passageGone(doc, { ...passage, from: new Uint8Array([1, 2]) })).toBe(true);
    expect(passageGone(new Y.Doc(), passage)).toBe(true);
  });
});
