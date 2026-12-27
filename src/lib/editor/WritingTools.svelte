<script lang="ts">
  /**
   * The tools for writing, where they can be seen: in a side's bar and in
   * the box of an element. The menus Paragraph kind and Words
   * kind, naming the kind the cursor is in; Bold and Italic, a press each;
   * the menu Marks, with the other marks, and the highlighter; what
   * stands between them and the rest, where the bar gives it (undo and
   * redo); spelling and the marks of whitespace; and Insert, which holds
   * citing, notes, comments and what stands in the text and is not text.
   * They act on the text that has the cursor; while the side shows no text
   * they are disabled, not hidden, so that the bar does not shift.
   *
   * The kind menu shows the kinds written together with the run the cursor
   * is in, then the kinds at hand, then the whole catalogue under "More…",
   * and at its foot names the design that sets them. The bar that
   * appears over a selection does the same as the marks for what is
   * selected; the keys do it without either.
   *
   * It is the one row of every place a text is written in: a
   * side's bar, the box of an element, a snippet beside the page of
   * Snippets, the window of a snippet and the phone's place for writing. It
   * is told what it stands in: how much room it has, a finger or a pointer,
   * whether the place may change the settings, and what the place adds at
   * its end; what the text can hold, the place's holder says (`cites`,
   * `tablesAndFormulas`), and Insert offers that alone. For a finger the row
   * never scrolls and never takes a second line: the menu of paragraph
   * kinds, Bold, Italic, what the place puts between, More, and what the
   * place adds at its end; More holds the other menus, each as a submenu.
   */
  import type { Snippet } from 'svelte';
  import AlignLeft from '@lucide/svelte/icons/align-left';
  import ArrowRightToLine from '@lucide/svelte/icons/arrow-right-to-line';
  import Bold from '@lucide/svelte/icons/bold';
  import BookType from '@lucide/svelte/icons/book-type';
  import Brackets from '@lucide/svelte/icons/brackets';
  import Captions from '@lucide/svelte/icons/captions';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import Clapperboard from '@lucide/svelte/icons/clapperboard';
  import Code from '@lucide/svelte/icons/code';
  import Columns2 from '@lucide/svelte/icons/columns-2';
  import Columns3 from '@lucide/svelte/icons/columns-3';
  import Drama from '@lucide/svelte/icons/drama';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import FileMinus from '@lucide/svelte/icons/file-minus';
  import Highlighter from '@lucide/svelte/icons/highlighter';
  import Images from '@lucide/svelte/icons/images';
  import Italic from '@lucide/svelte/icons/italic';
  import Languages from '@lucide/svelte/icons/languages';
  import Link2 from '@lucide/svelte/icons/link-2';
  import List from '@lucide/svelte/icons/list';
  import ListOrdered from '@lucide/svelte/icons/list-ordered';
  import MessageSquare from '@lucide/svelte/icons/message-square';
  import Milestone from '@lucide/svelte/icons/milestone';
  import Pencil from '@lucide/svelte/icons/pencil';
  import PenLine from '@lucide/svelte/icons/pen-line';
  import Pilcrow from '@lucide/svelte/icons/pilcrow';
  import Plus from '@lucide/svelte/icons/plus';
  import Quote from '@lucide/svelte/icons/quote';
  import Sheet from '@lucide/svelte/icons/sheet';
  import Sigma from '@lucide/svelte/icons/sigma';
  import Palette from '@lucide/svelte/icons/palette';
  import SpellCheck from '@lucide/svelte/icons/spell-check';
  import SquareFunction from '@lucide/svelte/icons/square-function';
  import StickyNote from '@lucide/svelte/icons/sticky-note';
  import Strikethrough from '@lucide/svelte/icons/strikethrough';
  import Subscript from '@lucide/svelte/icons/subscript';
  import Superscript from '@lucide/svelte/icons/superscript';
  import Table from '@lucide/svelte/icons/table';
  import Tag from '@lucide/svelte/icons/tag';
  import TextQuote from '@lucide/svelte/icons/text-quote';
  import Target from '@lucide/svelte/icons/target';
  import Type from '@lucide/svelte/icons/type';
  import Underline from '@lucide/svelte/icons/underline';
  import WholeWord from '@lucide/svelte/icons/whole-word';
  import type { Command } from 'prosemirror-state';
  import type { EditorView } from 'prosemirror-view';
  import { selectedPassage } from '$lib/comments/marks';
  import { commentsUi } from '$lib/comments/ui.svelte';
  import { languageName, newTextLanguage, t, TEXT_LANGUAGES } from '$lib/i18n';
  import { keysFor, kindKeys as keysOfDigit } from '$lib/shell/keys.svelte';
  import { fieldItems } from '$lib/figures/field-view.svelte';
  import { showPictures } from '$lib/figures/images.svelte';
  import { documents } from '$lib/document/documents.svelte';
  import { kindKeysAt, menuSaid } from '$lib/document/kinds-said';
  import { insertPartItems } from '$lib/document/adding-parts';
  import { panes } from '$lib/sides/panes.svelte';
  import { openProjects } from '$lib/opened/open-projects.svelte';
  import { lookOfKind } from '$lib/sides/looks';
  import type { Project } from '$lib/project/model/project.svelte';
  import { PROJECT, type PassageKindRecord } from '$lib/project/model/types';
  import { spellingRowItems } from '$lib/spelling/row-menu';
  import { spelling } from '$lib/spelling/spelling.svelte';
  import { settings } from '$lib/state/settings.svelte';
  import { askForTable, chooseTable } from '$lib/tables/ask';
  import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import { runAt } from './brackets';
  import {
    insertBreak,
    insertEquation,
    insertField,
    insertFootnote,
    insertMath,
    kindMarkOf,
    kindOf,
    kindsIn,
    languageOf,
    setKind,
    setLanguage,
    toggle,
    toggleKind,
  } from './base/commands';
  import {
    digitOfKind,
    fellowsOf,
    GROUPS,
    groupOf,
    inHand,
    kindKeysOf,
    PLAIN_KINDS,
    specOf,
    WORD_KINDS,
    type KindGroup,
  } from './base/kinds';
  import LanguageDialog from './LanguageDialog.svelte';
  import { editPassageKind, newPassageKind } from './own-kinds.svelte';
  import { targetsAt, toggleTarget } from './base/targets';
  import { editorUi, hooksOf } from './base/ui.svelte';
  import { askRefMark } from './refmarks';
  import { groundAt, groundItems, groundsOpenedIn, toggleGround } from './ground';
  import { insertParallel } from './parallel';
  import { insertTab } from './spaces';

  interface Props {
    /** The project whose texts the tools are for; none, where the text is in no project: a snippet of the notebook. */
    project: Project | null;
    /** The part of the window whose texts the tools are for. */
    scope?: HTMLElement | null;
    /** The element in view: whose document sets the tools, where no text has the cursor. */
    at?: string | null;
    /** Whether the side shows no text, as when it shows the diagram: the menus are disabled. */
    disabled?: boolean;
    /** What stands between the menus and spelling, where the bar has it: undo and redo. */
    middle?: Snippet;
    /** What the place adds after the tools: in the window Quick document *Add a file…* and *To the Inbox*. */
    end?: Snippet;
    /** Little room, as in a small window or on a phone: the two menus of kinds show the icon of the kind, not its name. */
    narrow?: boolean;
    /**
     * Pressed by a finger, as on a phone: the buttons are larger and the
     * row is one line that never scrolls, whole within a phone 360 pixels
     * wide: the menu of paragraph kinds, Bold, Italic, what the place puts
     * between, More with the other menus in it, and what the place adds at
     * its end; the menus of kinds are their icon, as in little room. A menu
     * opened from it leaves the cursor in the text and the keyboard up.
     */
    finger?: boolean;
    /**
     * The text is written outside the application, in the window of a
     * snippet or on the phone: the settings are read there and never
     * written, and spelling is not checked, so the tools that change them,
     * spelling and the breaks, are not in the row.
     */
    alone?: boolean;
    /** Whether Insert offers a picture: not where the place has a way of its own to pictures at its end, as the phone has. */
    pictures?: boolean;
    /**
     * What the bar of a side has no room for: the button of
     * the marks of whitespace, and that of spelling, are left out, and
     * `tuckedItems` gives their menus for the bar's menu More.
     */
    tuck?: { breaks?: boolean; spelling?: boolean };
    /** Told of an element put in as a part of the document, so that the place shows it. */
    onpart?: (element: string) => void;
  }

  let {
    project,
    scope = null,
    at = null,
    disabled = false,
    middle,
    end,
    narrow = false,
    finger = false,
    alone = false,
    pictures = true,
    tuck = {},
    onpart,
  }: Props = $props();

  /** How large the icons are: larger for a finger. */
  const size = $derived(finger ? 20 : 15);
  /** Whether the menus of kinds are their icon: in little room, and always for a finger. */
  const little = $derived(narrow || finger);

  /** Opens a menu of the row under its button; by a finger, the focus stays in the text. */
  function open(event: MouseEvent, items: MenuItem[]) {
    openMenu(event.currentTarget as HTMLElement, items, { align: 'start', keepFocus: finger });
  }

  /** The kinds at hand in a text of no project, a snippet's: the plain kinds, and points to tick. */
  const SNIPPET_KINDS: readonly string[] = [...PLAIN_KINDS, 'todo'];

  const NO_KINDS: PassageKindRecord[] = [];

  const s = $derived.by(() => {
    if (disabled) return null;
    const selection = editorUi.selection;
    if (!selection) return null;
    // A note is written in a panel of its own, which belongs to no part of the window.
    if (scope && selection.kind !== 'note' && !scope.contains(selection.view.dom)) return null;
    return selection;
  });
  const body = $derived(s?.kind === 'body');
  const name = $derived(s?.kind === 'title');
  /** The kinds of the writer's own: those of the project, none where there is no project. */
  const ownKinds = $derived(project?.passageKinds ?? NO_KINDS);
  /** The kinds of paragraph of the writer's own, as much as the shape of a text needs of them. */
  const own = $derived(ownKinds.filter((k) => k.family === 'paragraph'));
  /** The id of the kind of paragraph the cursor is in, or that the selection begins in. */
  const kind = $derived(s && body ? kindOf(s.view.state) : 'text');
  /** Whether the selection runs over paragraphs of more kinds than one. */
  const mixed = $derived(s && body ? kindsIn(s.view.state).length > 1 : false);
  /** What the kind is called: by the catalogue, or by the writer; or "Mixed". */
  const kindLabel = $derived(mixed ? t('editor-kinds-mixed') : nameOf(kind));
  /** The kind of words at the cursor, or the first in what is selected. */
  const wordKind = $derived(s ? kindMarkOf(s.view.state) : null);
  /** What the button of the words kind says: the kind at the cursor, foreign words with their language; else the menu's name. */
  const wordsLabel = $derived(
    wordKind
      ? wordKind.name === 'foreign' && wordKind.lang
        ? `${nameOf('foreign')}: ${languageName(wordKind.lang)}`
        : nameOf(wordKind.name)
      : t('editor-words-kind'),
  );
  /** The language of the passage at the cursor, or the first in what is selected, where it has one of its own. */
  const passageLanguage = $derived(s ? languageOf(s.view.state) : null);

  /**
   * Bold and italic, the marks most used: a button each in the row, a press
   * each, in every place.
   */
  const BUTTON_MARKS = [
    { name: 'strong', label: () => t('editor-bold'), icon: Bold, key: 'writing-bold' },
    { name: 'em', label: () => t('editor-italic'), icon: Italic, key: 'writing-italic' },
  ] as const;

  /** The other marks, in the order of their menu, each with its icon and its key. */
  const MARKS = [
    {
      name: 'smallcaps',
      label: () => t('editor-small-capitals'),
      icon: Type,
      key: keysFor('writing-smallcaps'),
    },
    {
      name: 'underline',
      label: () => t('editor-underline'),
      icon: Underline,
      key: keysFor('writing-underline'),
    },
    {
      name: 'sup',
      label: () => t('editor-superscript'),
      icon: Superscript,
      key: keysFor('writing-raised'),
    },
    {
      name: 'sub',
      label: () => t('editor-subscript'),
      icon: Subscript,
      key: keysFor('writing-lowered'),
    },
    {
      name: 'strike',
      label: () => t('editor-struck'),
      icon: Strikethrough,
      key: keysFor('writing-strike'),
    },
    { name: 'code', label: () => t('editor-code-words'), icon: Code, key: undefined },
  ] as const;
  /** Whether what is selected has any of the marks of the menu Marks: bold and italic have their own buttons. */
  const marked = $derived(!!s && MARKS.some((m) => s.marks[m.name]));

  /** The element whose text has the cursor, or, where none has it, the one in view: its document sets the tools. */
  const element = $derived(elementOf(s?.view) ?? s?.element ?? at ?? null);
  /** What is said of that element as a document, with what it inherits, and from where. */
  const ofDocument = $derived(
    element && project?.node(element) ? project.documentOf(element) : null,
  );
  // What the document is made with. A text of no project has no document.
  $effect(() => {
    if (project) documents.load();
  });
  // The kinds Ctrl+Alt with a digit gives in the document of the element, for the menu to show.
  const kindKeys = $derived(
    kindKeysOf(project && element && ofDocument ? kindKeysAt(project, element) : null, ownKinds),
  );
  // The kinds that are said there to stand in the menu, or not to.
  const inMenu = $derived(project && element && ofDocument ? menuSaid(project, element) : {});
  const ownParagraphs = $derived(ownKinds.filter((k) => k.family === 'paragraph'));
  const ownWords = $derived(ownKinds.filter((k) => k.family === 'words'));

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
  function iconOf(id: string): typeof Pilcrow {
    const spec = specOf(id);
    return spec ? (ICONS[spec.id] ?? GROUP_ICONS[groupOf(spec.id)]) : PenLine;
  }

  /** The name of a kind, of the catalogue or the writer's own. */
  function nameOf(id: string): string {
    return specOf(id)?.label() ?? project?.passageKind(id)?.name ?? id;
  }

  /** Whether a kind is set from the kind menu: a kind of paragraph, not a kind of words. */
  function ofParagraphs(id: string): boolean {
    const spec = specOf(id);
    return spec ? spec.family === 'paragraph' : project?.passageKind(id)?.family === 'paragraph';
  }

  /** The element whose text an editor holds. */
  function elementOf(view: EditorView | undefined): string | undefined {
    return view ? hooksOf.get(view)?.element : undefined;
  }

  /** A comment on what is selected, or on the element where nothing is. */
  function comment(view: EditorView) {
    const element = elementOf(view);
    if (element) commentsUi.begin(element, selectedPassage(view));
  }

  /** The language of what is selected, by its tag, asked for in a dialog. */
  let asking = $state<{ view: EditorView; tag: string | null } | null>(null);

  function run(command: Command, view: EditorView | undefined = s?.view) {
    if (!view || view.isDestroyed) return;
    command(view.state, view.dispatch, view);
    view.focus();
  }

  /**
   * What is put in the text: a citation, a note, a comment; then what stands
   * in the text and is not text. The names say what each is. An image is
   * chosen among the images, which the document pane shows, and put in at
   * the cursor from there, where an image from a file is taken in as well.
   * A text in no project, a snippet of the notebook, is part of no document:
   * it is offered what a snippet holds, a citation, a table and mathematics,
   * and not what only a document has; an image from a file only where its
   * text keeps pictures, which a text snippet does not.
   */
  function insertItems(view: EditorView): MenuItem[] {
    const hooks = hooksOf.get(view);
    // A name can have none of what stands in a text, which is grey there; a part of the document goes after its element.
    const inName = name && !!project;
    const ofDocuments = (items: MenuItem[]): MenuItem[] => (project ? items : []);
    // Not where the text holds none, as a snippet of the window of a snippet or of the phone does not.
    const ofFormal = (items: MenuItem[]): MenuItem[] =>
      hooks?.tablesAndFormulas === false && !inName ? [] : items;
    return [
      // Not where the text cites nothing.
      ...(hooks?.cite || inName
        ? [
            {
              label: t('editor-citation'),
              icon: Quote,
              shortcut: keysFor('writing-cite-keys'),
              disabled: name,
              action: () => hooks?.cite?.(view, false),
            },
          ]
        : []),
      ...ofDocuments([
        {
          label: t('editor-note'),
          icon: StickyNote,
          shortcut: keysFor('writing-note'),
          disabled: !body,
          // A note opens a panel of its own, which takes the cursor: it is not taken back.
          action: () => insertFootnote(view.state, view.dispatch, view),
        },
        {
          label: t('editor-comment'),
          icon: MessageSquare,
          shortcut: keysFor('comment'),
          disabled: !body || !elementOf(view),
          action: () => comment(view),
        },
      ]),
      { kind: 'separator' },
      // Not where the text keeps no pictures, as a text snippet does not, nor where the place has its own way to them.
      ...(pictures && (project || hooks?.picture)
        ? [
            {
              label: t('editor-image'),
              icon: Images,
              disabled: !body,
              action: () => {
                // Where there is no project, there is no pane of images: one is asked for among the files.
                if (!project) return hooks?.picture?.(view);
                // The cursor stays where the image is to go.
                showPictures('library');
                view.focus();
              },
            },
          ]
        : []),
      ...ofFormal([
        {
          label: t('editor-table'),
          icon: Table,
          shortcut: keysFor('writing-table'),
          disabled: !body,
          action: () => void askForTable(view),
        },
        {
          label: t('editor-table-file'),
          icon: Sheet,
          disabled: !body,
          action: () => void chooseTable(view),
        },
        {
          label: t('editor-formula'),
          icon: Sigma,
          shortcut: keysFor('writing-formula'),
          disabled: name,
          action: () => void insertMath(view.state, view.dispatch, view),
        },
        {
          label: t('editor-equation'),
          icon: SquareFunction,
          shortcut: keysFor('writing-equation'),
          disabled: !body,
          // It opens a panel of its own, which takes the cursor.
          action: () => void insertEquation(view.state, view.dispatch, view),
        },
      ]),
      ...ofDocuments([
        {
          label: t('editor-pointer'),
          icon: Link2,
          shortcut: keysFor('writing-crossref'),
          disabled: !hooks?.point,
          action: () => hooks?.point?.(view),
        },
        {
          label: t('editor-target'),
          icon: Target,
          disabled: !hooks?.point || !toggleTarget(view.state),
          checked: targetsAt(view.state).size > 0,
          action: () => run(toggleTarget, view),
        },
        {
          kind: 'submenu',
          label: t('editor-field'),
          icon: Brackets,
          disabled: !insertField({ says: 'title' })(view.state),
          items: fieldItems(view),
        },
        {
          label: t('editor-inline-number'),
          icon: Milestone,
          shortcut: keysFor('writing-refmark'),
          disabled: name,
          action: () => void askRefMark(view),
        },
        {
          label: t('editor-parallel'),
          icon: Columns2,
          disabled: !body,
          action: () => run(insertParallel, view),
        },
        { kind: 'separator' },
        {
          label: t('editor-tab'),
          icon: ArrowRightToLine,
          shortcut: keysFor('writing-tab'),
          disabled: name,
          action: () => run(insertTab, view),
        },
        {
          label: t('editor-page-break'),
          icon: FileMinus,
          disabled: !body,
          action: () => run(insertBreak('page'), view),
        },
        {
          label: t('editor-column-break'),
          icon: Columns3,
          disabled: !body,
          action: () => run(insertBreak('column'), view),
        },
      ]),
      // A part of the document, an element of its own, after the one written in.
      ...(project && element
        ? [
            { kind: 'separator' as const },
            {
              kind: 'submenu' as const,
              label: t('editor-insert-part'),
              icon: Tag,
              items: insertPartItems(project, element, onpart),
            },
          ]
        : []),
    ];
  }

  function insert(event: MouseEvent) {
    const view = s?.view;
    if (view) open(event, insertItems(view));
  }

  /**
   * The marks but bold and italic, which are buttons: a look chosen by hand,
   * on any run of letters. Those a name cannot have are disabled in a name.
   */
  function marksItems(view: EditorView, on: Record<string, boolean>): MenuItem[] {
    const schema = view.state.schema;
    // The highlight, turned on in the colour last chosen and off, as the marks above are; its colours are beside the menu.
    const highlight: MenuItem[] = schema.marks.ground
      ? [
          {
            label: t('editor-highlight'),
            icon: Highlighter,
            shortcut: keysFor('writing-highlight'),
            checked: groundAt(view.state) !== null,
            action: () => run(toggleGround, view),
          },
        ]
      : [];
    return [
      ...MARKS.map((m): MenuItem => ({
        label: m.label(),
        icon: m.icon,
        shortcut: m.key,
        checked: !!on[m.name],
        disabled: !schema.marks[m.name],
        action: () => run(toggle(m.name), view),
      })),
      ...highlight,
    ];
  }

  function marks(event: MouseEvent) {
    if (s) open(event, marksItems(s.view, s.marks));
  }

  /** The colours of the highlight, for the words selected. */
  function grounds(event: MouseEvent) {
    const view = s?.view;
    if (!view) return;
    groundsOpenedIn(view);
    open(event, groundItems(view));
  }

  /** Whether a mark of a button can be put where the cursor is: not where the text has no such mark. */
  function markable(name: string): boolean {
    return !!s && !!s.view.state.schema.marks[name];
  }

  /**
   * For a finger, what the row has no room for: the menus of the words kind,
   * the marks, the colours of the highlight and Insert, each a submenu that
   * holds what its own menu holds elsewhere, and opens at a press. Insert
   * is not there where the text has nothing to put in.
   */
  function more(event: MouseEvent) {
    if (!s) return;
    const view = s.view;
    groundsOpenedIn(view);
    const inserts = insertItems(view);
    open(event, [
      {
        kind: 'submenu',
        label: t('editor-words-kind'),
        icon: WholeWord,
        disabled: name,
        items: wordsItems(view),
      },
      {
        kind: 'submenu',
        label: t('editor-marks'),
        icon: Underline,
        items: marksItems(view, s.marks),
      },
      {
        kind: 'submenu',
        label: t('editor-highlight-colour'),
        icon: Highlighter,
        disabled: name,
        items: groundItems(view),
      },
      ...(inserts.some((item) => item.kind !== 'separator')
        ? [
            {
              kind: 'submenu' as const,
              label: t('editor-insert'),
              icon: Plus,
              disabled: name && !project,
              items: inserts,
            },
          ]
        : []),
    ]);
  }
  /** The ground of what is selected, for the button to show: a colour, none, or several. */
  const ground = $derived(s && s.kind !== 'title' ? groundAt(s.view.state) : null);

  /** The menu of the breaks: the marks of whitespace shown or not, and what the Enter key makes. */
  function breaks(event: MouseEvent) {
    open(event, breaksItems());
  }

  /** The menu of the breaks: the marks of whitespace shown or not, and which break the Enter key makes. */
  function breaksItems(): MenuItem[] {
    const lines = settings.value.enterBreaks === 'line';
    return [
      {
        label: t('editor-marks-shown'),
        shortcut: keysFor('writing-marks'),
        checked: panes.marks,
        action: () => (panes.marks = !panes.marks),
      },
      { kind: 'separator' },
      { kind: 'heading', label: t('editor-enter-key') },
      {
        label: t('editor-enter-paragraph'),
        checked: !lines,
        action: () => settings.set('enterBreaks', 'paragraph'),
      },
      {
        label: t('editor-enter-line'),
        checked: lines,
        action: () => settings.set('enterBreaks', 'line'),
      },
    ];
  }

  /**
   * The menus of the buttons the bar has left out for want of room,
   * each a submenu of the bar's menu More, in the order of the row.
   */
  export function tuckedItems(): MenuItem[] {
    if (alone) return [];
    return [
      ...(tuck.spelling
        ? [
            {
              kind: 'submenu' as const,
              label: t('spelling-menu'),
              icon: SpellCheck,
              items: spellingItems(),
            },
          ]
        : []),
      ...(tuck.breaks
        ? [
            {
              kind: 'submenu' as const,
              label: t('editor-breaks'),
              icon: Pilcrow,
              disabled,
              items: breaksItems(),
            },
          ]
        : []),
    ];
  }

  /** Turns the checking of spelling off or on, for everything, as the settings do. */
  function turnSpelling() {
    settings.set('spelling', !spelling.on);
    spelling.anew();
  }

  /** Turns the holding of words to their case off or on, as the settings do. */
  function turnCase() {
    settings.set('spellingCaseSensitive', !spelling.caseSensitive);
    spelling.anew();
  }

  /**
   * Gives the document of the cursor's text a language: where the language
   * in force is set, the element or the project, so that what the menu
   * ticks is what it changes. As Document properties sets it.
   */
  function setDocumentLanguage(tag: string) {
    if (!project || !ofDocument) return;
    project.checkpoint();
    project.setDocument(ofDocument.from.get('language') ?? PROJECT, { language: tag });
    project.checkpoint();
  }

  /** The language of the document, by its tag, asked for in a dialog. */
  let askingDocument = $state(false);

  /**
   * The menu of spelling: whether it is checked, whether case
   * is held to, the language of the document and that of what is selected.
   */
  function spellingItems(): MenuItem[] {
    const view = s?.view;
    const selected = view && body && !view.state.selection.empty ? view : null;
    return spellingRowItems({
      on: spelling.on,
      caseSensitive: spelling.caseSensitive,
      turn: turnSpelling,
      turnCase,
      document:
        project && ofDocument
          ? {
              language: ofDocument.settings.language ?? newTextLanguage(),
              set: setDocumentLanguage,
              other: () => (askingDocument = true),
            }
          : null,
      selection: selected
        ? {
            language: ofDocument?.settings.language,
            current: passageLanguage,
            set: (tag) => run(setLanguage(tag), selected),
            other: () => (asking = { view: selected, tag: passageLanguage }),
          }
        : null,
    });
  }

  // ---- the kind of paragraph ----

  /** An item of the kind menu, which makes the paragraphs that are selected of the kind. */
  function kindItem(id: string, view: EditorView): MenuItem {
    const spec = specOf(id);
    // The key the document type gives the kind, before one of its own.
    const digit = digitOfKind(kindKeys, id);
    return {
      label: nameOf(id),
      hint: spec?.hint(),
      icon: iconOf(id),
      shortcut: digit !== undefined ? keysOfDigit(digit) : spec?.shortcut,
      checked: !mixed && id === kind,
      action: () => run(setKind(id, own), view),
    };
  }

  /** The kinds of the catalogue that the kind menu sets, under the heading of each group. */
  function grouped(item: (id: string) => MenuItem): MenuItem[] {
    const out: MenuItem[] = [];
    for (const g of GROUPS) {
      const kinds = g.kinds.filter((id) => !!specOf(id) && ofParagraphs(id));
      if (!kinds.length) continue;
      out.push({ kind: 'heading', label: g.label() }, ...kinds.map((id) => item(id)));
    }
    return out;
  }

  /**
   * The kinds written together with the run the cursor is in: for lines of
   * verse, lines, speakers and directions; for a part of a script, every
   * part; for a headword, headwords and glosses; of the catalogue and the
   * writer's own. Nothing in text.
   */
  function rolesOf(view: EditorView): string[] {
    const at = runAt(view.state, own);
    if (!at || at.run.kind === 'text') return [];
    return fellowsOf(at.run.kind, own).filter((id) => ofParagraphs(id));
  }

  /** The kinds of the writer's own, each to be changed in its dialog. */
  function changeOwn(
    kinds: { id: string; name: string }[],
    family: 'paragraph' | 'words',
  ): MenuItem[] {
    if (!kinds.length) return [];
    return [
      {
        kind: 'submenu',
        label: t('editor-kinds-change-own'),
        icon: Pencil,
        items: kinds.map((k) => ({
          label: k.name,
          icon: PenLine,
          action: () => editPassageKind(k.id, family),
        })),
      },
    ];
  }

  /**
   * How each kind of a family looks, said in the panel of everything about it:
   * the kinds in their groups, and the writer's own last. Only where there is
   * a project, whose documents' designs say it.
   */
  function lookItems(family: 'paragraph' | 'words', ids: string[]): MenuItem[] {
    const of = project && openProjects.all().find((open) => open.project === project)?.id;
    if (!of) return [];
    const item = (id: string): MenuItem => ({
      label: nameOf(id),
      icon: iconOf(id),
      action: () => void lookOfKind(of, { id, family }),
    });
    const own = family === 'paragraph' ? ownParagraphs : ownWords;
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

  /** The whole catalogue, the writer's own kinds, and the making of a kind. */
  function moreItems(view: EditorView): MenuItem[] {
    return [
      ...grouped((id) => kindItem(id, view)),
      ...(ownParagraphs.length
        ? [
            { kind: 'heading' as const, label: t('editor-kinds-own') },
            ...ownParagraphs.map((k) => kindItem(k.id, view)),
          ]
        : []),
      // A kind of the writer's own is kept by a project: none is made where there is no project.
      ...(project
        ? [
            { kind: 'separator' as const },
            {
              label: t('editor-kinds-make'),
              icon: Plus,
              // The kind is put on the paragraphs that were selected when it is made.
              action: () => newPassageKind('paragraph', (id) => run(setKind(id, own), view)),
            },
            ...changeOwn(ownParagraphs, 'paragraph'),
            ...lookItems('paragraph', []),
          ]
        : []),
    ];
  }

  function kinds(event: MouseEvent) {
    // The text loses the cursor while the menu is open: what it was is kept.
    const view = s?.view;
    if (!view) return;
    // The kinds written with the run the cursor is in first: a speaker and a
    // stage direction in verse, every part of a script in one; then the kinds
    // at hand, less those shown already.
    const roles = rolesOf(view);
    const hand = (project ? inHand(project, inMenu) : [...SNIPPET_KINDS]).filter(
      (id) => ofParagraphs(id) && !roles.includes(id),
    );
    open(event, [
      ...roles.map((id) => kindItem(id, view)),
      ...(roles.length && hand.length ? [{ kind: 'separator' as const }] : []),
      ...hand.map((id) => kindItem(id, view)),
      { kind: 'separator' },
      { kind: 'submenu', label: t('editor-kinds-menu-more'), items: moreItems(view) },
    ]);
  }

  // ---- the kinds of words ----

  /**
   * The kinds of words: roles whose look the design gives, so that a term
   * is a term in every format. Foreign words with their language, those of
   * the catalogue, the writer's own; then the making of a kind. The language
   * of a passage is no kind, and is set from the menu of spelling.
   */
  function wordsItems(view: EditorView): MenuItem[] {
    const ofWords = (id: string): MenuItem => ({
      label: nameOf(id),
      hint: specOf(id)?.hint(),
      icon: iconOf(id),
      checked: wordKind?.name === id,
      action: () => run(toggleKind(id), view),
    });
    // The languages foreign words may be in: that of the text first.
    const language = ofDocument?.settings.language;
    const tags = [...(language ? [language] : []), ...TEXT_LANGUAGES.filter((l) => l !== language)];
    const foreign: MenuItem = {
      kind: 'submenu',
      label: t('editor-foreign'),
      icon: Languages,
      items: tags.map((tag) => ({
        label: languageName(tag),
        hint: tag === language ? t('editor-foreign-of-text') : undefined,
        checked: wordKind?.name === 'foreign' && wordKind.lang === tag,
        action: () => run(toggleKind('foreign', tag), view),
      })),
    };
    // The kinds of words, then a speaker and a direction within a line.
    // The highlight that was a kind of words is a mark with a colour now.
    const catalogued = WORD_KINDS.filter((id) => id !== 'foreign' && id !== 'highlight');
    return [
      foreign,
      ...catalogued.map((id) => ofWords(id)),
      ...ownWords.map((k) => ofWords(k.id)),
      ...(project
        ? [
            { kind: 'separator' as const },
            {
              label: t('editor-words-make'),
              icon: Plus,
              // The kind is put on the words that were selected when it is made.
              action: () => newPassageKind('words', (id) => run(toggleKind(id), view)),
            },
            ...changeOwn(ownWords, 'words'),
            ...lookItems(
              'words',
              ['foreign', ...catalogued].filter((id) => specOf(id)?.family === 'words'),
            ),
          ]
        : []),
    ];
  }

  function wordsKind(event: MouseEvent) {
    const view = s?.view;
    if (view) open(event, wordsItems(view));
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="tools"
  class:idle={!s}
  class:narrow={little}
  class:finger
  role="toolbar"
  aria-label={t('editor-writing')}
  tabindex="-1"
  onmousedown={(e) => e.preventDefault()}
>
  <button
    type="button"
    class="kind"
    disabled={!body}
    data-paragraph-kind
    aria-label={t('editor-paragraph-kind-now', { kind: kindLabel })}
    use:tooltip={{
      text: little
        ? t('editor-paragraph-kind-now', { kind: kindLabel })
        : t('editor-paragraph-kind'),
      side: 'bottom',
    }}
    onclick={kinds}
  >
    {#if little}
      {@const Icon = mixed ? Pilcrow : iconOf(kind)}
      <Icon {size} />
    {:else}
      <span class="truncate">{kindLabel}</span>
    {/if}
    <ChevronDown size={13} />
  </button>
  {#if !finger}
    <button
      type="button"
      class="kind"
      class:on={!!wordKind}
      disabled={!s || s.kind === 'title'}
      data-words-kind
      aria-label={wordKind
        ? t('editor-words-kind-now', { kind: wordsLabel })
        : t('editor-words-kind')}
      use:tooltip={{ text: little ? wordsLabel : t('editor-words-kind'), side: 'bottom' }}
      onclick={wordsKind}
    >
      {#if little}
        {@const Icon = wordKind ? iconOf(wordKind.name) : WholeWord}
        <Icon {size} />
      {:else}
        <span class="truncate">{wordsLabel}</span>
      {/if}
      <ChevronDown size={13} />
    </button>
  {/if}
  <!-- Bold and italic, a press each; with their keys, where the place has keys. -->
  {#each BUTTON_MARKS as m (m.name)}
    {@const on = !!s?.marks[m.name]}
    <button
      type="button"
      class:on
      disabled={!markable(m.name)}
      data-mark={m.name}
      aria-pressed={on}
      aria-label={m.label()}
      use:tooltip={{
        text: m.label(),
        shortcut: finger ? undefined : keysFor(m.key),
        side: 'bottom',
      }}
      onclick={() => run(toggle(m.name))}
    >
      <m.icon {size} />
    </button>
  {/each}
  {#if !finger}
    <button
      type="button"
      class="opens"
      class:on={marked}
      disabled={!s}
      data-marks
      aria-haspopup="menu"
      aria-label={t('editor-marks')}
      use:tooltip={{ text: t('editor-marks'), side: 'bottom' }}
      onclick={marks}
    >
      <Underline {size} />
      <ChevronDown size={12} />
    </button>
    <!-- The highlight: the colour behind the words selected. -->
    <button
      type="button"
      class="opens"
      class:on={typeof ground === 'string'}
      disabled={!s || s.kind === 'title'}
      data-highlight
      data-ground={typeof ground === 'string' ? ground : ''}
      aria-haspopup="menu"
      aria-label={t('editor-highlight-colour')}
      use:tooltip={{ text: t('editor-highlight-colour'), side: 'bottom' }}
      onclick={grounds}
    >
      <span class="ground">
        <Highlighter {size} />
        <span
          class="swatch"
          class:none={typeof ground !== 'string'}
          style:background={typeof ground === 'string' ? ground : 'transparent'}
        ></span>
      </span>
      <ChevronDown size={12} />
    </button>
  {/if}

  {#if middle}
    <span class="rule" role="separator"></span>
    {@render middle()}
  {/if}

  {#if !alone}
    {#if !tuck.spelling || !tuck.breaks}
      <span class="rule" role="separator"></span>
    {/if}

    {#if !tuck.spelling}
      <!-- The menu of spelling: on or off and case hold everywhere, cursor or no cursor; the
       languages are of the document and of what is selected. The button shows whether it is on. -->
      <button
        type="button"
        class="always opens"
        class:on={spelling.on}
        aria-label={t('spelling-menu')}
        aria-haspopup="menu"
        data-spelling
        use:tooltip={{
          text: spelling.on ? t('editor-spelling-checked') : t('editor-spelling-unchecked'),
          side: 'bottom',
        }}
        onclick={(e) => open(e, spellingItems())}
      >
        <SpellCheck size={15} />
        <ChevronDown size={12} />
      </button>
    {/if}
    {#if !tuck.breaks}
      <!-- The breaks of a text: the marks of whitespace, ¶ ↵ → and the ring of a hard space, shown or not in
       every text of the window; and which of the two breaks the Enter key makes. -->
      <button
        type="button"
        class="always opens"
        class:on={panes.marks}
        aria-label={t('editor-breaks')}
        aria-haspopup="menu"
        data-whitespace
        {disabled}
        use:tooltip={{ text: t('editor-breaks'), side: 'bottom' }}
        onclick={breaks}
      >
        <Pilcrow size={15} />
        <ChevronDown size={12} />
      </button>
    {/if}
  {/if}

  <span class="rule" role="separator"></span>

  {#if finger}
    <!-- For a finger, the menus the row has no room for, each a submenu: so the row is whole and never scrolls. -->
    <button
      type="button"
      disabled={!s}
      data-more
      aria-haspopup="menu"
      aria-label={t('editor-more')}
      use:tooltip={{ text: t('editor-more'), side: 'bottom' }}
      onclick={more}
    >
      <Ellipsis {size} />
    </button>
  {:else}
    <button
      type="button"
      class="opens"
      disabled={!s || (name && !project)}
      data-insert
      aria-haspopup="menu"
      aria-label={t('editor-insert')}
      use:tooltip={{ text: t('editor-insert'), side: 'bottom' }}
      onclick={insert}
    >
      <Plus {size} />
      <ChevronDown size={12} />
    </button>
  {/if}

  {#if end}
    {@render end()}
  {/if}
</div>

{#if askingDocument}
  <LanguageDialog
    tag={ofDocument?.settings.language ?? null}
    of="document"
    onclose={() => (askingDocument = false)}
    onset={setDocumentLanguage}
  />
{/if}
{#if asking}
  <LanguageDialog
    tag={asking.tag}
    onclose={() => (asking = null)}
    onset={(tag) => asking && run(setLanguage(tag), asking.view)}
  />
{/if}

<style>
  /* The highlighter, with a line under it in the colour of what is selected; an empty line where it has none. */
  .ground {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
  }
  .swatch {
    width: 14px;
    height: 3px;
    margin-top: -2px;
    border-radius: 1px;
  }
  .swatch.none {
    box-shadow: inset 0 0 0 1px var(--line-strong);
  }
  .tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px;
    min-width: 0;
    color: var(--ink-2);
    font-family: var(--font-ui);
    font-size: var(--text-sm);
  }
  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    min-width: 26px;
    height: 26px;
    padding: 0 5px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
    transition:
      background var(--fast) var(--ease),
      color var(--fast) var(--ease),
      opacity var(--fast) var(--ease);
  }
  /* Only where a pointer can rest on a button without pressing it: under a finger it left a tool looking lit. */
  @media (hover: hover) {
    button:hover:not(:disabled) {
      background: var(--paper-hover);
      color: var(--ink);
    }
  }
  button.on {
    background: var(--accent-soft);
    color: var(--accent-strong);
  }
  button:disabled {
    opacity: 0.38;
    cursor: default;
  }
  /* Before there is a cursor in a text, the tools wait quietly. */
  .tools.idle button:disabled {
    opacity: 0.3;
  }
  /* The two menus of kinds name the kind: that is what they tell. */
  .kind {
    justify-content: space-between;
    width: 112px;
    padding: 0 5px 0 8px;
    font-weight: 500;
  }
  /* A menu by its icon: the classname "menu" is the menus' own. */
  .opens {
    gap: 1px;
    padding: 0 3px 0 5px;
  }
  /* Not about the cursor: as plain while there is none as while there is. */
  .tools.idle .always:not(:disabled) {
    opacity: 1;
  }
  /* In little room the menus of kinds are their icon. */
  .narrow .kind {
    justify-content: center;
    width: auto;
    gap: 1px;
    padding: 0 3px 0 5px;
  }
  /*
   * For a finger: buttons a finger meets, in one line over the keyboard that
   * never scrolls. Eight of 40 pixels, with the gaps, the two plain gaps
   * between the groups and the padding of the phone's row, come to 354: whole
   * on a phone 360 pixels wide. What has no room is under More.
   */
  .finger {
    flex-wrap: nowrap;
  }
  .finger button {
    flex: none;
    min-width: 40px;
    height: 40px;
  }
  .finger .kind {
    padding: 0 2px 0 4px;
  }
  .rule {
    flex: none;
    width: 1px;
    height: 16px;
    margin: 0 4px;
    background: var(--line);
  }
  /* Between the groups of a finger's row a plain gap, not a line: the room is the buttons'. */
  .finger .rule {
    width: 2px;
    margin: 0;
    background: none;
  }
</style>
