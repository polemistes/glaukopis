/**
 * The kinds of paragraph and of words that go along with texts from one document of a project into another: where elements are
 * moved or copied, and where one is typeset by itself from now on, or no more. Each kind that the texts are of and that the
 * document they come to lacks is said by that from then on, as the other had it (`kinds-whole.ts`). The writer's own the
 * project has for all its documents, and nothing is said of them.
 */

import { kindsAt } from '../document-kinds';
import { isThere } from '../families';
import { kindsTaken, kindsWith } from '../kinds-whole';
import type { Project } from '../project.svelte';

/** The kinds that some texts are of, by the document that each is in. */
export type KindsUsed = ReadonlyMap<string, ReadonlySet<string>>;

/** The kinds that the texts of elements and of all under them are of now, but of what is typeset by itself among those, which has its own. */
export function kindsUsed(p: Project, elements: readonly string[]): KindsUsed {
  const { children } = p.tree();
  const out = new Map<string, Set<string>>();
  const queue = [...elements];
  for (const id of queue) {
    const node = p.node(id);
    if (!node || (node.document.template && !elements.includes(id))) continue;
    queue.push(...(children.get(id) ?? []));
    if (!node.uses.length) continue;
    const at = p.pagesOf(id);
    let used = out.get(at);
    if (!used) out.set(at, (used = new Set()));
    for (const kind of node.uses) used.add(kind);
  }
  return out;
}

/** Has a document have the kinds that texts are of which come to stand in it. Within the change that has them stand there. */
export function bringAlong(p: Project, to: string, used: KindsUsed) {
  for (const [from, ids] of used) {
    if (from === to) continue;
    const own = kindsAt(p, to);
    const lacked = [...ids].filter((id) => !isThere(id, own));
    const whole = [...kindsWith(p, from, lacked)].filter(
      ([id]) => !p.passageKind(id) && !isThere(id, own),
    );
    if (whole.length) p.sayDesign(to, kindsTaken(p, to, whole));
  }
}
