/**
 * Where numberings are started and stopped by hand (`NumberingsTurned`), seen in the left margin of a text while the formatting
 * marks are shown, in the manner of the names of the kinds there (`brackets.ts`): each the name of its numbering, with a small
 * sign before it that tells a start from a stop. What is said from a paragraph on stands at its first line, and what is
 * said for after it at its last. They are seen and not pressed, and never printed. One of a numbering that does not reach
 * the text is not shown.
 *
 * All those of a paragraph are one element with no words in it, as high as the paragraph, in which the style sheet has each on
 * a row of its own (app.css): so none stands on another, or on the name of the kind, however few lines there are. In an
 * editor it is a widget at the start of the paragraph. A text that is drawn without one has the same, after its words.
 */

import type { Node } from 'prosemirror-model';
import { Plugin, PluginKey } from 'prosemirror-state';
import { Decoration, DecorationSet } from 'prosemirror-view';
import type { Numbering, NumberingsTurned } from '$lib/api/numberings';
import type { Block } from '$lib/api/text';
import { t } from '$lib/i18n';
import { namesOf } from '$lib/numberings/names';
import { paragraphsOf } from '$lib/project/model/numberings';
import { withinLines } from './base/changes';

/** A start or a stop of a numbering at a paragraph. */
interface Turn {
  name: string;
  is: 'start' | 'stop';
  /** At its first line, or at its last. */
  at: 'first' | 'last';
}

/** What is said at a paragraph of the numberings that have these names, in their order. */
function turnsOf(
  said: NumberingsTurned | null | undefined,
  names: ReadonlyMap<string, string>,
): Turn[] {
  if (!said) return [];
  const ofLine = (at: Turn['at'], what: 'from' | 'after') =>
    [...names].flatMap(([id, name]): Turn[] => {
      const on = said[id]?.[what];
      return on === undefined ? [] : [{ name, is: on ? 'start' : 'stop', at }];
    });
  return [...ofLine('first', 'from'), ...ofLine('last', 'after')];
}

/** Those of a paragraph as they are drawn, the same wherever that is. */
function turnsElement(turns: readonly Turn[]): HTMLElement {
  const all = document.createElement('span');
  all.className = 'numbering-turns';
  for (const at of ['first', 'last'] as const) {
    const here = turns.filter((one) => one.at === at);
    if (!here.length) continue;
    const line = all.appendChild(document.createElement('span'));
    line.dataset.line = at;
    for (const { name, is } of here) {
      const el = line.appendChild(document.createElement('span'));
      const words = t(`editor-numbering-${is}`, { name });
      el.dataset.numberingTurn = is;
      el.dataset.name = name;
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', words);
      // Said where one points only if there is no room for all of it.
      el.addEventListener('pointerenter', () => {
        el.title = el.scrollWidth > el.clientWidth ? words : '';
      });
    }
  }
  return all;
}

export const turnsKey = new PluginKey<DecorationSet>('numbering-turns');

function drawn(doc: Node, reaching: readonly Numbering[]): DecorationSet {
  const list: Decoration[] = [];
  const names = namesOf(reaching);
  if (names.size)
    doc.descendants((node, pos) => {
      if (node.type.name !== 'paragraph') return !node.isTextblock;
      const turns = turnsOf(node.attrs.numberings, names);
      if (turns.length)
        list.push(
          Decoration.widget(pos + 1, () => turnsElement(turns), {
            side: -2.5,
            key: `numbering-turns:${JSON.stringify(turns)}`,
            ignoreSelection: true,
          }),
        );
      return false;
    });
  return DecorationSet.create(doc, list);
}

/**
 * Draws them in an editor. `reaching` gives the numberings that hold where the text stands. As the names of the kinds, they move with
 * the text where a change only writes in lines, and are drawn anew by any other, and when `redrawShape` tells that the
 * numberings are others.
 */
export function numberingTurns(
  reaching: () => readonly Numbering[] = () => [],
): Plugin<DecorationSet> {
  return new Plugin<DecorationSet>({
    key: turnsKey,
    state: {
      init: (_, state) => drawn(state.doc, reaching()),
      apply: (tr, before) => {
        if (tr.getMeta(turnsKey) || (tr.docChanged && !withinLines(tr)))
          return drawn(tr.doc, reaching());
        return tr.docChanged ? before.map(tr.mapping, tr.doc) : before;
      },
    },
    props: { decorations: (state) => turnsKey.getState(state) },
  });
}

/** Those of a text that is drawn without an editor, by which paragraph they stand at, in the order in which these are drawn. */
export function turnsIn(
  blocks: readonly Block[],
  reaching: readonly Numbering[],
): Map<number, Turn[]> {
  const names = namesOf(reaching);
  const out = new Map<number, Turn[]>();
  for (const [n, { p }] of [...paragraphsOf(blocks)].entries()) {
    const turns = turnsOf(p.numberings, names);
    if (turns.length) out.set(n, turns);
  }
  return out;
}

/** Puts them where they stand in a text as it is drawn. */
export function drawTurns(root: HTMLElement, turns: ReadonlyMap<number, readonly Turn[]>) {
  // Also those of another time, which WebKit gives back with what it parsed before.
  for (const old of root.querySelectorAll('.numbering-turns')) old.remove();
  if (!turns.size) return;
  const all = root.querySelectorAll('p');
  for (const [n, some] of turns) all[n]?.append(turnsElement(some));
}
