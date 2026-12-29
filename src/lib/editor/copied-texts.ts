/**
 * The texts of a project read for a copy that no editor makes, as one from the text is made (`clipboard.ts`): of what is
 * marked over several elements on the pages (`pages/writing/copying.ts`), and of elements that are copied whole
 * (`project/copied-out.ts`).
 */

import { Fragment, type Node, type Schema } from 'prosemirror-model';
import { yXmlFragmentToProseMirrorRootNode } from 'y-prosemirror';
import { documents } from '$lib/document/documents.svelte';
import { copiedFrom } from '$lib/document/kinds-of-types';
import { fieldsOf } from '$lib/figures/field-view.svelte';
import { pointerText } from '$lib/figures/pointing';
import { numbersPrinted } from '$lib/numberings/places';
import { kindsAt } from '$lib/project/model/document-kinds';
import type { Project } from '$lib/project/model/project.svelte';
import { bodySchema, titleSchema, type Pointing } from '$lib/project/model/schema';
import { fieldsMarked } from './base/field-marks';
import type { Seen } from './clipboard';

/**
 * The name or the text of an element as an editor would hold it, in the document of `at`; `fields` is given what the
 * fields in it say there, and the numbers at places. Nothing where it is not there, or cannot be read.
 */
export function textRead(
  project: Project,
  at: string,
  element: string,
  which: 'title' | 'body',
  fields: Map<Node, string>,
): Node | null {
  const fragment = project.fragment(element, which);
  if (!fragment) return null;
  try {
    const schema = which === 'title' ? titleSchema : bodySchema;
    const text = fieldsMarked(yXmlFragmentToProseMirrorRootNode(fragment, schema));
    if (which === 'body') {
      const said = [
        ...fieldsOf(project, at, element, text),
        ...numbersPrinted(text, { project, at, element }),
      ];
      for (const [field, says] of said) fields.set(field, says);
    }
    return text;
  } catch (error) {
    console.warn('a text could not be read to be copied', error);
    return null;
  }
}

/** What the text of a document is seen with where it is copied: its language and its kinds, as its design has them. It is known from then on where it was copied from. */
export function seenIn(project: Project, at: string): Seen {
  copiedFrom(project, at);
  return {
    language: project.documentOf(at).settings.language,
    own: kindsAt(project, at),
    design: documents.shownAt(project, at),
  };
}

/** How what points elsewhere reads in the text of a document. */
export const pointedAt =
  (project: Project, at: string) =>
  (target: string, by: Pointing): string =>
    pointerText({ project, at }, target, by);

/** The inline content of a line as the schema of a text has it: what it does not know is left out, and the words stay. */
export function inSchema(schema: Schema, content: Fragment): Fragment {
  const nodes: Node[] = [];
  content.forEach((node) => {
    if (!node.isText) {
      if (node.textContent) nodes.push(schema.text(node.textContent));
      return;
    }
    const marks = node.marks.flatMap((mark) => {
      const type = schema.marks[mark.type.name];
      return type ? [type.create(mark.attrs)] : [];
    });
    nodes.push(schema.text(node.text!, marks));
  });
  return Fragment.from(nodes);
}
