/**
 * The menus of the kinds of paragraph and of words, wherever a paragraph or some words are given one: over the text
 * (`WritingTools.svelte`) and beside the pages (`ParagraphKind.svelte`). Each has the kinds of the document that stand in it,
 * as the document says (`kindsInMenu`); of paragraphs also the points of a list and the captions, which every text can have;
 * under them the kinds of the other document types, by type, each brought into the document as it is chosen; and last the making
 * of a kind, and how each looks.
 *
 * A text in no document, as a note, has the ordinary kind and those that it is of already. The kinds of the types are all there
 * for it, and nothing has to be brought.
 */

import BookType from '@lucide/svelte/icons/book-type';
import Captions from '@lucide/svelte/icons/captions';
import List from '@lucide/svelte/icons/list';
import ListOrdered from '@lucide/svelte/icons/list-ordered';
import ListTodo from '@lucide/svelte/icons/list-todo';
import Palette from '@lucide/svelte/icons/palette';
import Pencil from '@lucide/svelte/icons/pencil';
import PenLine from '@lucide/svelte/icons/pen-line';
import Pilcrow from '@lucide/svelte/icons/pilcrow';
import Plus from '@lucide/svelte/icons/plus';
import WholeWord from '@lucide/svelte/icons/whole-word';
import type { Node } from 'prosemirror-model';
import type { Command } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';
import type { KindFamily } from '$lib/api/documents';
import { bringKind, kindsOfAllTypes, kindsOfOthers } from '$lib/document/kinds-of-types';
import { kindKeysAt, kindsInMenu } from '$lib/document/kinds-said';
import { t } from '$lib/i18n';
import { openProjects } from '$lib/opened/open-projects.svelte';
import { kindsAt, type KindThere } from '$lib/project/model/document-kinds';
import {
  CAPTION_NUMBER,
  captionSide,
  isOfWords,
  isThere,
  OF_ANY_TEXT,
  ordinaryKind,
  POINT_KINDS,
  pointOf,
  type BasedKind,
} from '$lib/project/model/families';
import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { kindKeys as keysOfDigit, keysFor } from '$lib/shell/keys.svelte';
import { lookOfKind } from '$lib/sides/looks';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { kindMarkOf, kindOf, kindsIn, setKind, toggleKind } from './base/commands';
import { digitOfKind, kindKeysOf, kindName } from './base/kinds';
import { kindOfNode } from './base/shape';
import { editPassageKind, newPassageKind, ownKindsUi } from './own-kinds.svelte';

const POINT_ICONS = { sign: List, number: ListOrdered, tick: ListTodo } as const;

/** The icon of a kind: of a point of a list and a caption what they are, and one for all other kinds of paragraph, and for those of words. */
export function iconOf(id: string, own: readonly BasedKind[]): typeof Pilcrow {
  const point = pointOf(id, own);
  if (point) return POINT_ICONS[point];
  if (captionSide(id, own)) return Captions;
  return isOfWords(id, own) ? WholeWord : Pilcrow;
}

/** The key that makes a point of a list, whatever document the text is in. */
const POINT_KEYS: Readonly<Record<string, string>> = {
  [POINT_KINDS.sign]: keysFor('writing-list'),
  [POINT_KINDS.number]: keysFor('writing-numbered'),
  [POINT_KINDS.tick]: keysFor('writing-todo'),
};

/** The kinds that a text can be of: those of the document of its element, that at the top where no element is said; every kind that a type brings, where it is in no project. */
export const kindsFor = (project: Project | null, element?: string | null): readonly KindThere[] =>
  project ? kindsAt(project, element ?? PROJECT) : kindsOfAllTypes();

/** The name of a kind, as the document of an element calls it. */
export const nameOf = (project: Project | null, id: string, element?: string | null): string =>
  kindName(id, kindsFor(project, element));

/** Does something to a text, which has the cursor again. */
export function run(command: Command, view: EditorView | undefined) {
  if (!view || view.isDestroyed) return;
  command(view.state, view.dispatch, view);
  view.focus();
}

/** The kinds that the paragraphs of a text are of, and the words in it, each once. */
function usedIn(doc: Node, family: KindFamily): string[] {
  const used = new Set<string>();
  doc.descendants((node) => {
    if (family === 'paragraph') {
      if (node.type.name === 'paragraph') used.add(kindOfNode(node));
    } else for (const mark of node.marks) if (mark.type.name === 'kind') used.add(mark.attrs.name);
  });
  return [...used];
}

/** What a menu of kinds is of. */
interface Of {
  project: Project | null;
  /** The element whose document it is of. */
  at: string;
  family: KindFamily;
  view: EditorView;
}

/** The kinds that stand in a menu, by their ids. */
function standing({ project, at, family, view }: Of): string[] {
  if (project)
    return kindsInMenu(project, at, family, (id) => nameOf(project, id, at)).map(({ id }) => id);
  const own = kindsOfAllTypes();
  const its = usedIn(view.state.doc, family).filter(
    (id) => isThere(id, own) && !OF_ANY_TEXT.includes(id),
  );
  return family === 'words' ? its : [...new Set([ordinaryKind(), ...its])];
}

/** The kinds of the other document types, each type a menu of its own: one that is chosen is brought into the document, and given. */
function ofOtherTypes(of: Of, has: readonly string[], give: (id: string) => void): MenuItem[] {
  const { project, at, family } = of;
  const types = kindsOfOthers(project, at, family, project ? [] : has);
  if (!types.length) return [];
  const bring = (type: string, id: string) => {
    if (project) {
      project.checkpoint();
      bringKind(project, at, type, [id]);
    }
    give(id);
  };
  return [
    { kind: 'separator' },
    {
      kind: 'submenu',
      label: t('editor-kinds-of-types'),
      icon: BookType,
      items: types.map(({ id: type, name, kinds }) => ({
        kind: 'submenu',
        label: name,
        items: kinds
          .map(({ id }) => ({
            label: kindName(id, kinds),
            icon: iconOf(id, kinds),
            action: () => bring(type, id),
          }))
          .sort((a, b) => a.label.localeCompare(b.label)),
      })),
    },
  ];
}

/** The kinds of a family that are the writer's own, each to be changed in its dialog. */
function changeOwn(project: Project, family: KindFamily): MenuItem[] {
  const kinds = project.passageKinds.filter((kind) => kind.family === family);
  if (!kinds.length) return [];
  return [
    {
      kind: 'submenu',
      label: t('editor-kinds-change-own'),
      icon: Pencil,
      items: kinds.map((k) => ({
        label: k.name,
        icon: PenLine,
        disabled: !ownKindsUi.has,
        action: () => editPassageKind(k.id, family),
      })),
    },
  ];
}

/** How each kind of the document looks, said in the panel of everything about it. */
function lookItems(project: Project, at: string, family: KindFamily): MenuItem[] {
  const open = openProjects.all().find((one) => one.project === project)?.id;
  if (!open) return [];
  const own = kindsAt(project, at);
  const ids = [...new Set([ordinaryKind(), ...own.map(({ id }) => id), ...OF_ANY_TEXT])];
  const items = ids
    .filter((id) => isOfWords(id, own) === (family === 'words'))
    .map((id) => ({
      label: kindName(id, own),
      icon: iconOf(id, own),
      action: () => void lookOfKind(open, { id, family }),
    }));
  return [{ kind: 'submenu', label: t('editor-kinds-look'), icon: Palette, items }];
}

/** What stands last in a menu of kinds: one of the writer's own is made and changed, and the look of each is said. A project keeps them: there is nothing of it where a text is in none. */
function making({ project, at, family }: Of, give: (id: string) => void): MenuItem[] {
  if (!project) return [];
  return [
    { kind: 'separator' },
    {
      label: t(family === 'words' ? 'editor-words-make' : 'editor-kinds-make'),
      icon: Plus,
      disabled: !ownKindsUi.has,
      // It is given to what was selected when it is made.
      action: () => newPassageKind(family, give),
    },
    ...changeOwn(project, family),
    ...lookItems(project, at, family),
  ];
}

const inProject = (project: Project | null, element: string | null | undefined) =>
  project && element && project.node(element) ? element : PROJECT;

/**
 * The kinds that the paragraphs selected can be given, or the one that the
 * cursor is in. `element` is the one whose document has them, and says which
 * stand in the menu, and the key of each.
 */
export function paragraphKinds(
  project: Project | null,
  element: string | null,
  view: EditorView,
): MenuItem[] {
  const at = inProject(project, element);
  const of: Of = { project, at, family: 'paragraph', view };
  // Read as it is given, since the kind may have been made or brought after the menu was opened.
  const give = (id: string) => {
    project?.checkpoint();
    run(setKind(id, kindsFor(project, at)), view);
    project?.checkpoint();
  };
  const own = kindsFor(project, at);
  const kind = kindOf(view.state);
  const mixed = kindsIn(view.state).length > 1;
  const keys = kindKeysOf(project ? kindKeysAt(project, at) : null, own);
  const item = (id: string): MenuItem => {
    // The key that the document gives the kind, before one of its own.
    const digit = digitOfKind(keys, id);
    return {
      label: kindName(id, own),
      icon: iconOf(id, own),
      shortcut: digit !== undefined ? keysOfDigit(digit) : POINT_KEYS[id],
      checked: !mixed && id === kind,
      action: () => give(id),
    };
  };
  const has = standing(of);
  return [
    ...has.map(item),
    { kind: 'separator' },
    ...OF_ANY_TEXT.filter((id) => id !== CAPTION_NUMBER).map(item),
    ...ofOtherTypes(of, has, (id) => {
      run(setKind(id, kindsFor(project, at)), view);
      project?.checkpoint();
    }),
    ...making(of, give),
  ];
}

/** The kinds that the words selected can be given, or what is written next. One that they have already is taken from them. */
export function wordsKinds(
  project: Project | null,
  element: string | null,
  view: EditorView,
): MenuItem[] {
  const at = inProject(project, element);
  const of: Of = { project, at, family: 'words', view };
  const own = kindsFor(project, at);
  const now = kindMarkOf(view.state);
  // Words of a kind may say a language with it, which goes with the kind.
  const give = (id: string) => run(toggleKind(id, id === now?.name ? now.lang : ''), view);
  const has = standing(of);
  const items: MenuItem[] = [
    ...has.map((id) => ({
      label: kindName(id, own),
      icon: iconOf(id, own),
      checked: id === now?.name,
      action: () => give(id),
    })),
    ...ofOtherTypes(of, has, (id) => {
      give(id);
      project?.checkpoint();
    }),
    ...making(of, give),
  ];
  return items[0]?.kind === 'separator' ? items.slice(1) : items;
}
