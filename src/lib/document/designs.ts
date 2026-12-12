/**
 * The design of a document as its pages are asked for with: the design that
 * its document type gave it, held with the type (`held-types.svelte.ts`),
 * and what the document says otherwise, each by its path
 * (`project/model/changing/designs.ts`). Both stand with the element whose
 * type it is, so that an article within a collection has its own.
 */

import type { Design, DesignChanges } from '$lib/api/pages';
import type { Project } from '$lib/project/model/project.svelte';
import { heldBy, holderOf } from './documents.svelte';

/**
 * The design of the document of an element, and what it says otherwise.
 * Reactive: what reads it follows it. Without a design where the type is
 * held from before there were any, or is not held yet: the core then has
 * the plain one.
 */
export function designAt(
  project: Project,
  at: string,
): { design?: Design; changes: DesignChanges } {
  const holder = holderOf(project, at);
  const design = heldBy(project, holder)?.design;
  return { ...(design ? { design } : {}), changes: project.designSaid(holder.holder) };
}
