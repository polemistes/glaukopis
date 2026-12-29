/**
 * The menu of the kinds of paragraph, wherever a paragraph is given one: over
 * the text and beside the pages (`ParagraphKind.svelte`); and what it has in
 * common with the menu of the kinds of words (`WritingTools.svelte`).
 */

import AlignLeft from '@lucide/svelte/icons/align-left';
import BookType from '@lucide/svelte/icons/book-type';
import Captions from '@lucide/svelte/icons/captions';
import Clapperboard from '@lucide/svelte/icons/clapperboard';
import Drama from '@lucide/svelte/icons/drama';
import Highlighter from '@lucide/svelte/icons/highlighter';
import Languages from '@lucide/svelte/icons/languages';
import List from '@lucide/svelte/icons/list';
import ListOrdered from '@lucide/svelte/icons/list-ordered';
import PenLine from '@lucide/svelte/icons/pen-line';
import Pencil from '@lucide/svelte/icons/pencil';
import Pilcrow from '@lucide/svelte/icons/pilcrow';
import Plus from '@lucide/svelte/icons/plus';
import Palette from '@lucide/svelte/icons/palette';
import Quote from '@lucide/svelte/icons/quote';
import Tag from '@lucide/svelte/icons/tag';
import TextQuote from '@lucide/svelte/icons/text-quote';
import Type from '@lucide/svelte/icons/type';
import WholeWord from '@lucide/svelte/icons/whole-word';
import type { Command } from 'prosemirror-state';
import type { EditorView } from 'prosemirror-view';
import { kindKeysAt, menuSaid } from '$lib/document/kinds-said';
import { t } from '$lib/i18n';
import { openProjects } from '$lib/opened/open-projects.svelte';
import { kindsAt } from '$lib/project/model/document-kinds';
import type { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { kindKeys as keysOfDigit } from '$lib/shell/keys.svelte';
import { lookOfKind } from '$lib/sides/looks';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { kindOf, kindsIn, setKind } from './base/commands';
import {
  digitOfKind,
  fellowsOf,
  GROUPS,
  groupOf,
  inHand,
  kindName,
  kindKeysOf,
  PLAIN_KINDS,
  specOf,
  type KindGroup,
} from './base/kinds';
import { editPassageKind, newPassageKind, ownKindsUi } from './own-kinds.svelte';

/** The kinds at hand in a text of no project, a snippet's: the plain kinds, and points to tick. */
const SNIPPET_KINDS: readonly string[] = [...PLAIN_KINDS, 'todo'];

/** The icons of the kinds: by id for the plain kinds and the lines of verse, by group for the rest. */
const ICONS: Record<string, typeof Pilcrow> = {
  text: Pilcrow,
  quote: TextQuote,
  item: List,
  numbered: ListOrdered,
  line: AlignLeft,
  speaker: Drama,
  direction: Drama,
  foreign: Languages,
  title: BookType,
  term: Tag,
  mention: Quote,
  'caption-number': Captions,
  highlight: Highlighter,
};
const GROUP_ICONS: Record<KindGroup, typeof Pilcrow> = {
  text: Pilcrow,
  quotation: TextQuote,
  verse: AlignLeft,
  script: Clapperboard,
  list: List,
  more: Type,
  words: WholeWord,
};
export function iconOf(id: string): typeof Pilcrow {
  const spec = specOf(id);
  return spec ? (ICONS[spec.id] ?? GROUP_ICONS[groupOf(spec.id)]) : PenLine;
}

/** The name of a kind, as the document of an element calls it: that of the top of the project where no element is said. */
export const nameOf = (project: Project | null, id: string, element?: string | null): string =>
  kindName(id, kindsAt(project, element ?? PROJECT));

/** Does something to a text, which has the cursor again. */
export function run(command: Command, view: EditorView | undefined) {
  if (!view || view.isDestroyed) return;
  command(view.state, view.dispatch, view);
  view.focus();
}

/** The kinds of a family that are the writer's own: those of the project, none where there is no project. */
const ownOf = (project: Project | null, family: 'paragraph' | 'words') =>
  (project?.passageKinds ?? []).filter((k) => k.family === family);

/** The kinds of the writer's own, each to be changed in its dialog. */
export function changeOwn(project: Project | null, family: 'paragraph' | 'words'): MenuItem[] {
  const kinds = ownOf(project, family);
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

/** The kinds of the catalogue that the menu sets, under the heading of each group. */
function grouped(item: (id: string) => MenuItem): MenuItem[] {
  return GROUPS.flatMap((g) => {
    const kinds = g.kinds.filter((id) => specOf(id)?.family === 'paragraph');
    return kinds.length ? [{ kind: 'heading', label: g.label() }, ...kinds.map(item)] : [];
  });
}

/**
 * How each kind of a family looks, said in the panel of everything about it:
 * the kinds in their groups, and the writer's own last. Only where there is
 * a project, whose documents' designs say it.
 */
export function lookItems(
  project: Project | null,
  family: 'paragraph' | 'words',
  ids: string[],
): MenuItem[] {
  const of = project && openProjects.all().find((open) => open.project === project)?.id;
  if (!of) return [];
  const item = (id: string): MenuItem => ({
    label: nameOf(project, id),
    icon: iconOf(id),
    action: () => void lookOfKind(of, { id, family }),
  });
  const own = ownOf(project, family);
  return [
    {
      kind: 'submenu',
      label: t('editor-kinds-look'),
      icon: Palette,
      items: [
        ...(family === 'paragraph' ? grouped(item) : ids.map(item)),
        ...(own.length
          ? [
              { kind: 'heading' as const, label: t('editor-kinds-own') },
              ...own.map((k) => item(k.id)),
            ]
          : []),
      ],
    },
  ];
}

/**
 * The kinds that the paragraphs selected can be given, or the one that the
 * cursor is in: those written together with the kind that it has, a speaker and a
 * stage direction in verse, every part of a script in one; then the kinds at
 * hand, less those; and under "More…" the whole catalogue, the writer's own
 * kinds, and the making of one. `element` is the one whose document says which
 * stand in the menu, and the key of each.
 */
export function paragraphKinds(
  project: Project | null,
  element: string | null,
  view: EditorView,
): MenuItem[] {
  const own = ownOf(project, 'paragraph');
  // Read as it is given, since the kind may have been made after the menu was opened.
  const give = (id: string) => {
    project?.checkpoint();
    run(setKind(id, kindsAt(project, at ?? PROJECT)), view);
    project?.checkpoint();
  };
  const kind = kindOf(view.state);
  const mixed = kindsIn(view.state).length > 1;
  const at = project && element && project.node(element) ? element : null;
  const keys = kindKeysOf(at ? kindKeysAt(project!, at) : null, kindsAt(project, at ?? PROJECT));
  const ofParagraphs = (id: string) =>
    (specOf(id) ?? project?.passageKind(id))?.family === 'paragraph';
  const item = (id: string): MenuItem => {
    const spec = specOf(id);
    // The key the document type gives the kind, before one of its own.
    const digit = digitOfKind(keys, id);
    return {
      label: nameOf(project, id, at),
      hint: spec?.hint(),
      icon: iconOf(id),
      shortcut: digit !== undefined ? keysOfDigit(digit) : spec?.shortcut,
      checked: !mixed && id === kind,
      action: () => give(id),
    };
  };
  const roles = kind !== 'text' ? fellowsOf(kind, own).filter(ofParagraphs) : [];
  const hand = (
    project ? inHand(project, at ? menuSaid(project, at) : {}) : [...SNIPPET_KINDS]
  ).filter((id) => ofParagraphs(id) && !roles.includes(id));
  const more: MenuItem[] = [
    ...grouped(item),
    ...(own.length
      ? [{ kind: 'heading' as const, label: t('editor-kinds-own') }, ...own.map((k) => item(k.id))]
      : []),
    // A kind of the writer's own is kept by a project: none is made where there is no project.
    ...(project
      ? [
          { kind: 'separator' as const },
          {
            label: t('editor-kinds-make'),
            icon: Plus,
            disabled: !ownKindsUi.has,
            // The kind is put on the paragraphs that were selected when it is made.
            action: () => newPassageKind('paragraph', give),
          },
          ...changeOwn(project, 'paragraph'),
          ...lookItems(project, 'paragraph', []),
        ]
      : []),
  ];
  return [
    ...roles.map(item),
    ...(roles.length && hand.length ? [{ kind: 'separator' as const }] : []),
    ...hand.map(item),
    { kind: 'separator' },
    { kind: 'submenu', label: t('editor-kinds-menu-more'), items: more },
  ];
}
