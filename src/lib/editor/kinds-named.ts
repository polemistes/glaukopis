/**
 * The names of the kinds in the margin of a text that is drawn without an editor (`figures/html.ts`), where and as an editor has
 * them (`brackets.ts`). Which paragraphs have one name is found by the same rule: from their kinds, and what is said of them.
 */

import type { Node } from 'prosemirror-model';
import { TextSelection } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';
import type { Numbering } from '$lib/api/numberings';
import type { Block } from '$lib/api/text';
import type { BasedKind } from '$lib/project/model/families';
import { paragraphsOf } from '$lib/project/model/numberings';
import { bodySchema } from '$lib/project/model/schema';
import { bracketsIn, nameElement, runMenu, wordsOfRun } from './brackets';
import { kindName } from './base/kinds';

/** A name, and which paragraph of the text it stands at, in the order in which they are drawn. */
export interface KindNamed {
  paragraph: number;
  words: string;
}

/** Paragraphs that stand together in what holds them, each as a node with no words in it. */
interface Together {
  /** Which paragraph of the text the first is. */
  first: number;
  holder: string;
  /** Where in it the next would stand. */
  next: number;
  inTable: boolean;
  nodes: Node[];
}

function standingTogether(blocks: readonly Block[]): Together[] {
  const out: Together[] = [];
  let n = 0;
  for (const { p, steps, inTable } of paragraphsOf(blocks)) {
    const holder = JSON.stringify(steps.slice(0, -1));
    const step = steps.at(-1) as { block: number } | { of: number };
    const place = 'block' in step ? step.block : step.of;
    let last = out.at(-1);
    if (last?.holder !== holder || last.next !== place)
      out.push((last = { first: n, holder, next: place, inTable, nodes: [] }));
    const attrs = { kind: p.name, numberings: p.numberings ?? null, new: p.new ? true : null };
    last.nodes.push(bodySchema.nodes.paragraph.create(attrs));
    last.next++;
    n++;
  }
  return out;
}

/** The names in a text. `reaching` are the numberings that hold in it. */
export function kindsNamed(
  blocks: readonly Block[],
  own: readonly (BasedKind & { name?: string })[],
  reaching: readonly Numbering[],
): KindNamed[] {
  return standingTogether(blocks).flatMap(({ first, nodes, inTable }) =>
    bracketsIn(bodySchema.nodes.doc.create(null, nodes), 0, own, reaching).map((run) => ({
      paragraph: first + nodes.indexOf(run.paragraphs[0].node),
      words: wordsOfRun(run, (kind) => kindName(kind, own), own, reaching, inTable),
    })),
  );
}

/** Puts the names where they stand in a text as it is drawn. `press` is told which was pressed, by its number among them. */
export function drawNames(
  root: HTMLElement,
  names: readonly KindNamed[],
  press: (nth: number) => void,
) {
  // Also those of another time, which WebKit gives back with what it parsed before.
  for (const old of root.querySelectorAll('.run-label')) old.remove();
  if (!names.length) return;
  const all = root.querySelectorAll('p');
  for (const [nth, { paragraph, words }] of names.entries()) {
    const p = all[paragraph] as HTMLElement | undefined;
    if (!p) continue;
    const el = nameElement(words, () => press(nth));
    // The press alone gives the text no editor: what is done with the name does.
    el.addEventListener('mousedown', (event) => {
      if (event.button === 0) event.stopPropagation();
    });
    // At the first line, which comes under a number that stands over it.
    let next = p.firstChild;
    while (next instanceof Element && next.matches('.line-number[data-side="above"]'))
      next = next.nextSibling;
    p.insertBefore(el, next);
  }
}

/** Opens the menu of a name by its number among those of the text, with the cursor where its paragraphs begin: of one that was pressed before the text had its editor. */
export function menuOfName(view: EditorView, nth: number) {
  const el = view.dom.querySelectorAll<HTMLElement>('.run-label')[nth];
  const p = el?.closest('p');
  if (!p) return;
  const from = view.posAtDOM(p, 0);
  view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, from)));
  runMenu(view, view.state.doc.resolve(from).before(), el);
}
