/**
 * What can be done with what is taken of the pages in a view, as it is now: read from the table
 * (`actions.ts`) by the panel beside the pages, by the menu of a right click and by the keys. One for
 * each view of pages, made with it (`PagesView.svelte`).
 */

import { t } from '$lib/i18n';
import { keysFor, type Binding } from '$lib/shell/keys.svelte';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { PT_PER } from '../adjusting';
import { actionOf, HAS, type ActionId } from './actions';
import { clip } from './clip.svelte';
import type { Lent } from './lent';
import { thingOf, type On } from './things';

/** An action as it is shown: whether it can be done now, and of one that is turned on and off, whether it is on. */
export interface Listed {
  id: ActionId;
  name: string;
  can: boolean;
  on?: boolean;
}

/** Which way each of the arrows goes. */
const ARROWS: Readonly<Record<string, readonly [x: number, y: number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};
/** So far the arrows move something with Shift, in millimetres; else one. */
const FAR = 10;

export class Doing {
  readonly lent: Lent;

  constructor(lent: Lent) {
    this.lent = lent;
  }

  /** What something is done with now: the words that are marked, a tie, several boxes, a line that a box prints itself, what is taken, or the document. */
  readonly on = $derived.by((): On => {
    const { writing, tying, taking, adjusting } = this.lent;
    if (writing.across) return { thing: 'word', way: null, marked: true };
    if (tying.tie) return { thing: 'tie', way: null };
    if (taking.several.length) return { thing: 'several', way: null };
    const way = taking.taken;
    return { thing: writing.inLine ? 'onward' : thingOf(way, adjusting.there), way };
  });

  /** Everything that a thing has, in its order, whether it can be done now or not. */
  list(on: On = this.on): Listed[] {
    if (!on.thing) return [];
    return HAS[on.thing].map((id) => {
      const action = actionOf(id);
      return {
        id,
        name: t(action.name),
        can: action.can(this.lent, on),
        ...(action.on ? { on: action.on(this.lent, on) } : {}),
      };
    });
  }

  /** Whether something has an action, and it can be done now. */
  can(id: ActionId, on: On = this.on): boolean {
    return !!on.thing && HAS[on.thing].includes(id) && actionOf(id).can(this.lent, on);
  }

  /** Does it, where it can be done; says whether it was. */
  run(id: ActionId, on: On = this.on): boolean {
    if (!this.can(id, on)) return false;
    actionOf(id).run(this.lent, on);
    return true;
  }

  /** The ways an action can be done now, as entries of a menu, where it is asked in which; else none. */
  asked(id: ActionId, on: On = this.on): MenuItem[] {
    const { icon, asks } = actionOf(id);
    if (!asks || !this.can(id, on)) return [];
    return asks(this.lent, on).map(({ name, on, run }) => ({
      ...{ label: name, icon, action: run },
      ...(on === undefined ? {} : { checked: on }),
    }));
  }

  /** The same as entries of a menu; one that is asked how to do is those ways, under its name. */
  items(on: On = this.on): MenuItem[] {
    return this.list(on).flatMap(({ id, name, can, on: is }): MenuItem[] => {
      const { icon, keys } = actionOf(id);
      const asked = this.asked(id, on);
      if (asked.length) return [{ kind: 'heading', label: name }, ...asked, { kind: 'separator' }];
      return [
        {
          label: name,
          icon,
          disabled: !can,
          ...(is === undefined ? {} : { checked: is }),
          ...(keys ? { shortcut: keysFor(keys) } : {}),
          action: () => void this.run(id, on),
        },
      ];
    });
  }

  /**
   * What the keys of the pages do, while they are those of the pages (`here`): for `shortcuts.bind`. The arrows move the
   * boxes that are taken; where nothing is, those to the left and the right turn the pages, and the others scroll them.
   */
  keys(here: () => boolean): Record<string, Binding> {
    const of = (id: ActionId): Binding => ({
      run: () => void this.run(id),
      when: () => here() && this.can(id),
    });
    const { moving, taking, turn, takeAllOn } = this.lent;
    const moves = (far: number): Binding => ({
      run: ({ key }) => {
        const [x, y] = ARROWS[key] ?? [0, 0];
        if (!moving.boxes.length) return turn(x > 0 ? 1 : -1);
        moving.nudge(x * far * PT_PER.mm, y * far * PT_PER.mm);
      },
      when: (event) => {
        if (!here()) return false;
        const [x] = ARROWS[event?.key ?? ''] ?? [0];
        return moving.boxes.length > 0 || (far === 1 && !!x && !taking.all.length);
      },
    });
    return {
      'pages-move': moves(1),
      'pages-move-far': moves(FAR),
      'pages-take-all': { run: takeAllOn, when: here },
      'pages-cut': of('cut'),
      'pages-copy': of('copy'),
      // What may have been copied elsewhere since is asked of the clipboard first, by the paste of the web view (`outside.ts`).
      'pages-paste': {
        run: () => void this.run('paste'),
        when: () => here() && !clip.isOlder && this.can('paste'),
      },
      'pages-delete': of('delete'),
      'pages-delete-back': of('delete'),
    };
  }
}
