<script lang="ts">
  import {
    EditorState,
    NodeSelection,
    TextSelection,
    AllSelection,
    Selection,
    type Command,
    type Transaction,
  } from 'prosemirror-state';
  import { isInTable } from 'prosemirror-tables';
  import { insertPoint } from 'prosemirror-transform';
  import { notify, notifyError } from '$lib/ui/toast.svelte';
  import { menuState } from '$lib/ui/menu.svelte';
  import { EditorView } from 'prosemirror-view';
  import { untrack } from 'svelte';
  import { ySyncPlugin, yCursorPlugin } from 'y-prosemirror';
  import type * as Y from 'yjs';
  import type { Came, TextHolder } from './holder';
  import type { Captioned } from '$lib/project/model/captions';
  import type { RectLike } from '$lib/ui/floating';
  import type { Node as ProseNode, ResolvedPos, Slice } from 'prosemirror-model';
  import { languages, t } from '$lib/i18n';
  import { isThere } from '$lib/project/model/families';
  import { kindOfNode } from './base/shape';
  import { edgeOf, gapAt, insertCitation } from './base/commands';
  import {
    bodyPlugins,
    OPENED,
    openSelected,
    placeholder as placeholderPlugin,
    titlePlugins,
  } from './plugins';
  import {
    anchorOf,
    type KeyAction,
    editorUi,
    rectAt,
    hooksOf,
    quietly,
    viewsByDom,
    type LinesShown,
    type NumbersAlong,
  } from './base/ui.svelte';
  import {
    copiedHtml,
    copiedOf,
    hasList,
    isKeptAt,
    loneCitation,
    pastedTextSlice,
    seenText,
    type Seen,
  } from './clipboard';
  import { imageShown } from '$lib/figures/copied-images';
  import { copyWritten, putWritten } from '$lib/references/copying';
  import type { Cited } from '$lib/api/documents';
  import { keyOf } from '$lib/shell/keys.svelte';
  import { bodySchema, pointingOf, titleSchema } from '$lib/project/model/schema';
  import { dropTarget } from '$lib/ui/drag.svelte';
  import { sharedUndo } from './undo';
  import { setLanguage } from './base/commands';
  import { letGoSelected, tellSelected } from './base/selected';
  import { linesShown, measuresOf, PLAIN_LINES, redrawShape } from './lines-shown';
  import { annotateLine, annotationAsked, type AnnotationAsked } from './annotations';
  import { areMoved, countedAnew, followNumbers, numbersSelected, numberUnder } from './numbered';
  import AnnotationDialog from './AnnotationDialog.svelte';
  import LanguageDialog from './LanguageDialog.svelte';
  import { CitationView, FootnoteView, noteNumbers, PageBreakView } from './views.svelte';
  import { saysForm } from '$lib/project/model/form';
  import { PlaceView, pressToPut } from './place-numbers.svelte';
  import { besidesImages, imagesDragged } from '$lib/files/dragged';
  import { pictures } from '$lib/files/pictures.svelte';
  import { HeldFileView } from '$lib/figures/file-view';
  import { pastedPage, pastedPaths, pastedWords } from '$lib/shell/paste';
  import {
    choosePicture,
    CrossRefView,
    FigureView,
    FormulaView,
    pointedIn,
    RowView,
  } from '$lib/figures/views.svelte';
  import { fieldsShown, FieldView } from '$lib/figures/field-view.svelte';
  import { besideLine, pressedNow, takenAt, type Pressed } from './pressed';
  import { insertCrossRef, insertFigure } from './base/commands';
  import { isCopied as isCopyDropped, letGoAt } from './base/dragged';
  import { withLineMarks } from './base/keys';
  import { spotAt } from './base/places';
  import type { Spot, Step } from '$lib/api/pages';
  import { besideText } from '$lib/numberings/standing';
  import { pressedFound } from '$lib/sides/found.svelte';
  import { searchMarks } from '$lib/search/decorations';
  import { spellingFor } from '$lib/spelling/menu';
  import { lookAgain, spellingPlugin } from '$lib/spelling/plugin';
  import { reviewMarks } from '$lib/review/editor';
  import { commentMarks, markComments, pressedThread } from '$lib/comments/marks';
  import { commentsUi } from '$lib/comments/ui.svelte';

  interface Props {
    /** What holds the text: a project, or the notebook. See `holder.ts`. */
    holder: TextHolder;
    fragment: Y.XmlFragment;
    kind: 'body' | 'title';
    /** The element whose text it is: what stands in the text is numbered by it. */
    element?: string;
    /**
     * The element in view, in whose document what stands in the text is
     * numbered and pointed to; the tree under the project the element
     * stands in, where none is given.
     */
    at?: string;
    /**
     * The element in view, where a citation that was found is gone through
     * when it is pressed; `at`, where it is not given.
     */
    inView?: string;
    placeholder?: string;
    /** Where to put the cursor when the editor appears: at an end, or at a point of the window. */
    autofocus?: FocusAt | null;
    editable?: boolean;
    /** Keys that mean something outside the text. Returns whether the key was taken. */
    onaction?: (action: KeyAction, view: EditorView) => boolean;
    /** Called when a work has been cited, with its id: the project keeps a copy of the reference. */
    oncite?: (id: string) => void;
    /** Shows a place in the text on the pages, where its document can be seen so. */
    onpage?: (spot: Omit<Spot, 'element'>) => void;
    /** Goes to something in the text of an element, where that can be gone to: see `goTo` of `EditorHooks`. */
    ongo?: (element: string, id: string) => void;
    onfocus?: (view: EditorView) => void;
    onblur?: (view: EditorView) => void;
    /** Called once `autofocus` has put the cursor in the editor. */
    onready?: (view: EditorView) => void;
    /** Called when the selection or the text changes, with what changed it: for toolbars, and for what follows the text. */
    onstate?: (view: EditorView, transactions: readonly Transaction[]) => void;
    /**
     * Where a place in the text is seen, where that is not in the editor itself: it is then written
     * in and not seen, as on the pages. Nothing is scrolled for it, and nothing is dropped on it.
     */
    seenAt?: (pos: number) => RectLike | null;
    class?: string;
  }

  let {
    holder,
    fragment,
    kind,
    element,
    at,
    inView,
    placeholder = '',
    autofocus = null,
    editable = true,
    onaction,
    onpage,
    ongo,
    oncite,
    onfocus,
    onblur,
    onready,
    onstate,
    seenAt,
    class: className = '',
  }: Props = $props();

  export type FocusAt =
    | 'start'
    | 'end'
    | 'all'
    | 'keep'
    /** Where it was pressed. */
    | Pressed
    /** The beginning of a block of the text, by its place among them. */
    | { block: number };

  let host = $state<HTMLDivElement>();
  let view: EditorView | undefined;
  /** Rises when an editor is made: what follows the editor follows this. */
  let made = $state(0);

  // The threads of comments on the element, drawn over their passages;
  // again whenever they change, and when the editor is made anew.
  $effect(() => {
    const threads = kind === 'body' && element ? holder.threadsOf(element) : [];
    void made;
    untrack(() => {
      if (view) markComments(view, threads);
    });
  });

  /** The element whose name or text this is: its document has the language the spelling is checked in. */
  const owner = $derived(element ?? holder.ownerOf(fragment));
  const language = $derived(holder.languageOf(owner));
  /**
   * The kinds that this document has, also where the text is seen as part of another. By itself, so that what goes by the
   * list follows it alone: it is the same one until something of it is another.
   */
  const kinds = $derived(holder.kindsOf(owner));

  // The text says what language it is in, by which a mentioned word takes
  // the quotation marks of the language (`:lang()` in the style sheet);
  // again when the language of the document changes, and when the editor
  // is made anew. The editor leaves alone what it did not set itself.
  $effect(() => {
    const now = language;
    void made;
    untrack(() => {
      if (!view) return;
      // One of which no language is said is in none, and not in that of the window.
      view.dom.setAttribute('lang', now ?? '');
    });
  });

  // What the design of the document that is shown says of the lines, and the kinds of the document, whose
  // names stand beside their runs. The
  // names and the signs of lists are not drawn anew on every keystroke, so the editor is told to
  // draw them anew when what they are drawn with changes. That is what this
  // depends on; the rest is read untracked.
  const designShown = $derived(
    kind === 'body' && owner && holder.has(owner) ? holder.shownOf(at ?? owner) : undefined,
  );
  const lines = $derived(linesShown(designShown));

  /** The element whose document the text is shown as part of, in which its numbers are counted. */
  const within = $derived(at ?? (owner && holder.has(owner) ? holder.topOf(owner) : undefined));
  const numbersNow = (): NumbersAlong | undefined =>
    kind === 'body' && owner && within && holder.has(owner)
      ? holder.numbersAlong?.(owner, within)
      : undefined;
  const numbered = $derived(numbersNow());
  const beside = $derived(besideText(numbered, lines.annotations));
  /** The numbers as the editor has been told of them. */
  let told: NumbersAlong | undefined = untrack(() => numbered);

  let drawnWith: {
    lines: LinesShown;
    kinds: unknown;
    language: string;
    reaching: NumbersAlong['reaching'];
  } | null = null;
  $effect(() => {
    const now = {
      lines,
      kinds,
      language: languages.current,
      reaching: numbered?.reaching ?? [],
    };
    const along = numbered;
    void made;
    untrack(() => {
      told = along;
      // At first, the editor was made with what is now, and the lines as the plain design has them.
      const was = drawnWith ?? { ...now, lines: PLAIN_LINES };
      drawnWith = now;
      const changed =
        now.lines.kinds !== was.lines.kinds ||
        now.kinds !== was.kinds ||
        now.language !== was.language ||
        now.reaching.length !== was.reaching.length ||
        now.reaching.some((one, n) => one.of !== was.reaching[n].of);
      if (!view || kind !== 'body') return;
      if (changed) redrawShape(view);
      followNumbers(view, along);
    });
  });

  // The numbers are pressed where they are seen, and not where one writes on the pages.
  $effect(() => {
    if (!host || !owner || !within || kind !== 'body' || seenAt) return;
    const [root, element, at] = [host, owner, within];
    return untrack(() =>
      holder.numbersPressed?.(root, () => ({
        at,
        element,
        of: (el) => (view ? numberUnder(view, told, el) : null),
        selected: () => (view ? numbersSelected(view.state, told) : []),
        placeAt: (x, y) => {
          const pos = view?.posAtCoords({ left: x, top: y })?.pos;
          if (!view || pos === undefined) return null;
          const { left, top, bottom } = view.coordsAtPos(pos);
          const rect = new DOMRect(left, top, 0, bottom - top);
          return { spot: spotAt(view.state.doc, pos, 'body'), rect };
        },
      })),
    );
  });

  /** What is selected is being copied, and not cut or dragged; or a copy of what was dragged is dropped. */
  let isCopied = false;
  const copies = () => {
    isCopied = true;
    queueMicrotask(() => (isCopied = false));
  };

  /** Text pasted as text. */
  const pastedText = (text: string, $context: ResolvedPos): Slice =>
    pastedTextSlice(text, $context, bodySchema, kinds);

  /** What is copied is seen with, beside itself. */
  const seenIn = (v: EditorView): Seen => ({
    language,
    own: kinds,
    pointed: pointedIn(v),
    field: fieldsShown(v),
    design: designShown,
    image: imageShown,
  });

  /** What is pasted or dropped, as it is: the works it cites that the project keeps no copy of are kept, and the document is given the kinds that it is of and that this has not. */
  function keepsNamed(slice: Slice): Slice {
    const cited = new Set<string>();
    const lacked = new Set<string>();
    slice.content.descendants((node) => {
      if (node.type.name === 'paragraph') lacked.add(kindOfNode(node));
      for (const mark of node.marks) if (mark.type.name === 'kind') lacked.add(mark.attrs.name);
      if (node.type.name !== 'citation') return;
      for (const item of node.attrs.items as { id: string }[])
        if (item?.id && !holder.refs.has(item.id)) cited.add(item.id);
    });
    for (const id of lacked) if (isThere(id, kinds)) lacked.delete(id);
    // Once it stands there, so that both are undone at once.
    if (cited.size || lacked.size)
      queueMicrotask(() => {
        cited.forEach((id) => oncite?.(id));
        if (lacked.size && owner) holder.bringKinds?.(owner, [...lacked]);
      });
    return slice;
  }

  /**
   * Text with a list in it, pasted into an empty paragraph of the text: the
   * first point comes whole, of its own kind, where the editor would have it
   * take the kind of the paragraph it is pasted into.
   */
  function pastedList(v: EditorView, event: ClipboardEvent): boolean {
    const data = event.clipboardData;
    const text = data?.getData('text/plain') ?? '';
    if (!text || data?.getData('text/html') || !hasList(text)) return false;
    const { empty } = v.state.selection;
    const at = v.state.selection.$from;
    if (!empty || at.depth !== 1 || !at.parent.isTextblock || at.parent.content.size) return false;
    // In what is kept as written it is no list, but lines as they are written.
    if (isKeptAt(at, kinds)) return false;
    event.preventDefault();
    put(v, pastedText(text, at), cameOf(event));
    return true;
  }

  /**
   * Text from another program pasted into what is kept as written, where that says beside it how it looks, as an editor
   * of code does: it is the text that is pasted, as it is written there. Cells of a table that are pasted in one go into
   * its cells still.
   */
  function pastedAsWritten(v: EditorView, event: ClipboardEvent): boolean {
    const data = event.clipboardData;
    const [text, html] = ['text/plain', 'text/html'].map((as) => data?.getData(as) ?? '');
    const at = v.state.selection.$from;
    if (!text || !html || !isKeptAt(at, kinds)) return false;
    const came = cameOf(event);
    if (came.fromGlaukopis || (isInTable(v.state) && /<(table|tr)[\s>]/i.test(html))) return false;
    event.preventDefault();
    put(v, pastedText(text, at), came);
    return true;
  }

  /** Where what is pasted came from, as much as the paste says. */
  function cameOf(event: ClipboardEvent): Came {
    const data = event.clipboardData;
    return {
      // What an editor of Glaukopis copies says so in its HTML.
      fromGlaukopis: (data?.getData('text/html') ?? '').includes('data-pm-slice'),
      page: pastedPage(data),
    };
  }

  /** Puts what is pasted into the text in place of what is selected, as a paste. */
  function putIn(v: EditorView, slice: Slice) {
    if (v.isDestroyed) return;
    v.dispatch(
      v.state.tr
        .replaceSelection(slice)
        .scrollIntoView()
        .setMeta('paste', true)
        .setMeta('uiEvent', 'paste'),
    );
  }

  /** Puts what is pasted into the text, as what holds the text takes it: as it is, where the holder makes nothing of it. */
  function put(v: EditorView, slice: Slice, came: Came) {
    const made = holder.received?.(slice, came, fragment) ?? slice;
    if (made instanceof Promise)
      // What could not be made of it is not lost: it goes in as it was pasted.
      void made.then(
        (s) => putIn(v, s),
        () => putIn(v, slice),
      );
    else putIn(v, made);
  }

  /**
   * What is pasted, where the holder of the text makes something of it:
   * the notebook marks what comes from elsewhere as taken, a project makes
   * a quotation of taken words. Returns whether it was taken care of here.
   */
  function received(v: EditorView, event: ClipboardEvent, slice: Slice): boolean {
    if (!holder.received) return false;
    const made = holder.received(slice, cameOf(event), fragment);
    if (made === null) return false;
    event.preventDefault();
    if (made instanceof Promise)
      void made.then(
        (s) => putIn(v, s),
        () => putIn(v, slice),
      );
    else putIn(v, made);
    return true;
  }

  // The windows the menus and the name of a run ask for through the
  // hooks: the words beside the line the cursor is in, and the language of what is
  // selected.
  let annotating = $state<(AnnotationAsked & { view: EditorView }) | null>(null);
  let asking = $state<{ view: EditorView; tag: string | null } | null>(null);
  function askAnnotation(v: EditorView) {
    const asked = annotationAsked(v.state);
    if (asked) annotating = { ...asked, view: v };
  }
  function askLanguage(v: EditorView, tag: string | null) {
    asking = { view: v, tag };
  }
  /** Does something to the text of an editor, and gives it the cursor again. */
  function run(command: Command, v: EditorView) {
    if (v.isDestroyed) return;
    command(v.state, v.dispatch, v);
    v.focus();
  }

  // The spelling is looked at again when the language of the document changes, or
  // the words ignored in the project do.
  let lookedWith: { language: string | null; ignored: ReadonlySet<string> } | null = null;
  $effect(() => {
    const now = { language, ignored: holder.ignored };
    untrack(() => {
      const before = lookedWith;
      lookedWith = now;
      if (view && before && (before.language !== now.language || before.ignored !== now.ignored))
        lookAgain(view);
    });
  });

  /** Copies a citation of the text as the reference style of its document writes it. */
  function copyCitation(said: Cited) {
    void copyWritten(() => holder.citationWritten(element, said), t('library-copied'));
  }

  function cite(v: EditorView, typed: boolean) {
    const from = v.state.selection.from;
    editorUi.pick({
      anchor: rectAt(v, from),
      onpick: (id) => {
        editorUi.closePicker(false);
        v.focus();
        insertCitation([{ id }])(v.state, v.dispatch);
        oncite?.(id);
        // Straight on to the page number: the most common thing to add.
        const pos = v.state.selection.from - 1;
        const node = v.state.doc.nodeAt(pos);
        if (node?.type.name === 'citation') {
          const dom = v.nodeDOM(pos) as HTMLElement | null;
          editorUi.editCitation({
            anchor: dom ? anchorOf(v, dom, pos) : rectAt(v, pos),
            items: node.attrs.items,
            mode: node.attrs.mode,
            focus: 0,
            onchange: (items, mode) => {
              const found = findCitation(v, pos);
              if (found !== null) {
                v.dispatch(
                  items.length
                    ? v.state.tr.setNodeMarkup(found, undefined, { items, mode })
                    : v.state.tr.delete(found, found + 1),
                );
              }
            },
            oncopy: (items, mode) => copyCitation({ items, mode }),
            onclose: () => v.focus(),
          });
        }
      },
      oncancel: (back) => {
        v.focus();
        // The sign that was typed is wanted as a sign after all, but where it was taken back.
        if (typed && !back) v.dispatch(v.state.tr.insertText('@'));
      },
    });
  }

  /** Asks for a picture, and puts a figure with it where the cursor is: from the pane of images, which has a file of the computer too, or among the files. */
  async function picture(v: EditorView) {
    if (holder.showPictures) {
      holder.showPictures();
      // The cursor stays where the image is to go.
      v.focus();
      return;
    }
    const chosen = await choosePicture((path) => holder.pictureFromFile(path));
    if (!chosen || v.isDestroyed) return;
    insertFigure(chosen)(v.state, v.dispatch);
    v.focus();
  }

  /** How a cross-reference points; nothing of what is none. */
  const pointingFrom = (node: ProseNode | null) =>
    node?.type.name === 'crossref' ? pointingOf(node.attrs.form, node.attrs.numbering) : undefined;

  /**
   * Asks what the text is to point to, and puts the words where the cursor
   * is; or, with `pos`, in place of the words that stand there. What can be
   * pointed to is what stands in the document of the element in view.
   */
  function point(v: EditorView, pos?: number) {
    if (!element || !holder.has(element)) return;
    const from = pos ?? v.state.selection.from;
    editorUi.pickTarget({
      anchor: rectAt(v, from),
      at: at ?? holder.topOf(element),
      by: pointingFrom(pos === undefined ? null : v.state.doc.nodeAt(pos)),
      onpick: (target, by) => {
        editorUi.closeTargets(false);
        if (v.isDestroyed) return;
        v.focus();
        const there = pos === undefined ? null : v.state.doc.nodeAt(pos);
        if (pos !== undefined && there?.type.name === 'crossref') {
          v.dispatch(v.state.tr.setNodeMarkup(pos, undefined, { target: target.id, ...by }));
        } else {
          insertCrossRef(target.id, by)(v.state, v.dispatch);
        }
      },
      oncancel: () => v.focus(),
    });
  }

  /** Pictures that were pasted become figures. Returns whether there were any. */
  function pasted(v: EditorView, event: ClipboardEvent): boolean {
    if (pastedList(v, event) || pastedAsWritten(v, event)) return true;
    // A picture copied as a file in a file manager is taken in from where it is.
    const paths = pastedPaths(event.clipboardData);
    const files = [...(event.clipboardData?.files ?? [])]
      .map((file, i) => ({ file, path: paths[i] ?? null }))
      .filter(({ file }) => file.type.startsWith('image/'));
    if (!files.length) return false;
    // With text beside them, as when something is copied from a page, the text is what is wanted.
    if (pastedWords(event.clipboardData)) return false;
    event.preventDefault();
    void (async () => {
      for (const { file, path } of files) {
        const taken = path
          ? await holder.pictureFromFile(path)
          : await holder.pictureFromBlob(file, file.name || t('editor-pasted-picture'));
        if (!taken || v.isDestroyed) continue;
        // Where the holder keeps pictures apart from its texts, it is put there.
        if (holder.pictureElsewhere) holder.pictureElsewhere(taken, fragment, 'pasted');
        else if (!insertFigure(taken)(v.state, v.dispatch)) break;
      }
    })();
    return true;
  }

  /** Tells the interface what is selected, for the bar that formats it. */
  const report = (v: EditorView) =>
    // Whose name or text it is, the name's editor being told no element.
    tellSelected(v, { kind, element: owner ?? undefined });

  /** The citation at or next to a position, which may have shifted by a character or two. */
  function findCitation(v: EditorView, near: number): number | null {
    for (const pos of [near, near - 1, near + 1]) {
      if (
        pos >= 0 &&
        pos < v.state.doc.content.size &&
        v.state.doc.nodeAt(pos)?.type.name === 'citation'
      ) {
        return pos;
      }
    }
    return null;
  }

  $effect(() => {
    if (!host) return;
    const target = host;
    const f = fragment;
    const schema = kind === 'body' ? bodySchema : titleSchema;
    const seen = untrack(() => seenAt);
    const hooks = {
      // Of this editor alone: what is written in a note is seen in its own panel.
      ...(seen ? { seenAt: (v: EditorView, pos: number) => (v === view ? seen(pos) : null) } : {}),
      undo: () => holder.undo(),
      redo: () => holder.redo(),
      action: (action: KeyAction, v: EditorView) => untrack(() => onaction?.(action, v) ?? false),
      // Not where the holder's texts cite nothing: `@` is then a sign as any other.
      cite: kind === 'body' && holder.cites !== false ? cite : undefined,
      keepsNamed,
      // Not where the holder keeps pictures apart from its texts.
      picture: kind === 'body' && !holder.pictureElsewhere ? picture : undefined,
      tablesAndFormulas: kind === 'body' && holder.tablesAndFormulas !== false,
      captionBegins: (of: Captioned) =>
        untrack(() =>
          owner && holder.has(owner) ? (holder.captionBegins?.(owner, of) ?? []) : [],
        ),
      kindBegins: (of: string) =>
        untrack(() => (owner && holder.has(owner) ? (holder.kindBegins?.(owner, of) ?? []) : [])),
      takePicture: (path: string) => holder.pictureFromFile(path),
      point: kind === 'body' ? point : undefined,
      get showOnPage() {
        const show = untrack(() => onpage);
        return show && ((v: EditorView, pos: number) => show(spotAt(v.state.doc, pos, kind)));
      },
      get goTo() {
        return untrack(() => ongo);
      },
      isElsewhere: (id: string) => untrack(() => !!owner && !!holder.isElsewhere?.(owner, id)),
      element: untrack(() => element),
      at: untrack(() => at),
      inView: untrack(() => inView),
      // The kinds of the document, for what is said of them and what they are called: a line of verse, a caption, the name of a run.
      passageKinds: () => kinds,
      // What the design says of the lines, and the numbers along them: see above.
      lines: () => drawnWith?.lines ?? PLAIN_LINES,
      numbered: () => told,
      numberingItem: (paragraphs: readonly { steps: Step[] }[], alone: boolean) =>
        untrack(() =>
          kind === 'body' && owner && within
            ? (holder.numberingItem?.(owner, within, paragraphs, alone) ?? null)
            : null,
        ),
      // The windows of an annotation and of a language, and the language of the document for the one of a language.
      askAnnotation: kind === 'body' ? askAnnotation : undefined,
      askLanguage: kind === 'body' ? askLanguage : undefined,
      language: () => untrack(() => language),
      copyCitation,
      // A text is shared where the one who writes is told to the others by name (`Presence.present`).
      shared: () => !!(holder.awareness.getLocalState() as { user?: unknown } | null)?.user,
      // The keys of the kinds, as the document of the element written in says them.
      kindKeys: () => untrack(() => holder.kindKeysOf(owner)),
    };

    const created = untrack(() => {
      const plugins = [
        ySyncPlugin(f),
        // The document says the form of what is put into the text, before it is put in: see `project/model/form.ts`.
        ...(kind === 'body' ? [saysForm(f)] : []),
        yCursorPlugin(holder.awareness),
        sharedUndo(holder.undoManager),
        ...(kind === 'body' ? bodyPlugins(schema, hooks) : titlePlugins(hooks)),
        // The numbers of the notes, as the document has them.
        ...(kind === 'body' ? [noteNumbers()] : []),
        placeholderPlugin(() => placeholder),
        // What a search found, where the editor is to draw it: see `search/decorations.ts`.
        searchMarks(),
        // The changes that are reviewed, where they are: see `review/editor.ts`.
        reviewMarks(kind),
        // The passages that are commented on: see `comments/marks.ts`.
        commentMarks(),
        spellingPlugin(
          spellingFor(
            () => holder.languageOf(owner),
            () => holder.ignored,
            () => holder,
          ),
        ),
        // What the holder of the text adds of its own: see `holder.ts`.
        ...(kind === 'body' ? (holder.plugins?.() ?? []) : []),
      ];
      return new EditorView(target, {
        state: EditorState.create({ schema, plugins }),
        editable: () => editable,
        ...(seen ? { handleScrollToSelection: () => true } : {}),
        nodeViews:
          kind === 'body'
            ? {
                citation: (node, v, getPos) => new CitationView(node, v, getPos),
                footnote: (node, v, getPos) => new FootnoteView(node, v, getPos),
                math: (node, v, getPos) => new FormulaView(node, v, getPos),
                equation: (node, v, getPos) => new FormulaView(node, v, getPos),
                figure: (node, v, getPos) => new FigureView(node, v, getPos),
                row: (node) => new RowView(node),
                crossref: (node, v, getPos) => new CrossRefView(node, v, getPos),
                place: (node, v, getPos) => new PlaceView(node, v, getPos),
                field: (node, v, getPos) => new FieldView(node, v, getPos),
                pagebreak: (node) => new PageBreakView(node),
                file: (node, v, getPos) => new HeldFileView(node, v, getPos),
              }
            : {},
        attributes: {
          class: `prose ${kind}`,
          // What it is, to who hears the window read aloud.
          role: 'textbox',
          'aria-multiline': String(kind === 'body'),
          'aria-label': t(kind === 'body' ? 'editor-text' : 'project-name-placeholder'),
          // Spelling is checked by the application, in the language of the text.
          spellcheck: 'false',
        },
        handlePaste: (v, event, slice) =>
          kind === 'body' && (pasted(v, event) || received(v, event, slice)),
        // Ctrl+C on a citation selected alone copies it as the reference
        // style of its document writes it, and as all text
        // is copied where the style cannot write it. The key is taken, so
        // that nothing else writes the clipboard meanwhile: a web view
        // gives up a writing that waits when the clipboard changes under it.
        handleKeyDown: (v, event) => {
          if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey) return false;
          if (keyOf(event) !== 'c') return false;
          const slice = v.state.selection.content();
          const said = loneCitation(slice);
          if (!said) return false;
          const usual = () => copiedOf(slice, seenIn(v));
          putWritten(holder.citationWritten(element, said).catch(usual)).catch(() => {});
          return true;
        },
        // Text pasted as text is what is written there, line by line (see `clipboard.ts`).
        clipboardTextParser: kind === 'body' ? pastedText : undefined,
        // What was said by hand of the number of a line goes with the line where it is cut, and not with a copy of it.
        transformPasted: (slice) => keepsNamed(isCopied ? countedAnew(slice) : slice),
        transformCopied: (slice, v) => {
          if (owner) holder.copied?.(owner);
          const whole = withLineMarks(slice, v.state, !isCopied);
          return isCopied ? countedAnew(whole) : whole;
        },
        // What is copied as text is as it is seen; as HTML, it has lists as lists and says all that Glaukopis reads back.
        clipboardTextSerializer: (slice, v) => seenText(slice, seenIn(v)),
        clipboardSerializer: copiedHtml(schema, () => (view ? seenIn(view) : { language })),
        // A citation that was found is gone through where it is pressed; a
        // commented passage shows its thread.
        handleClick: (_v, _pos, event) => {
          if (kind !== 'body' || event.button !== 0) return false;
          const thread = pressedThread(event.target);
          if (thread) {
            commentsUi.show(thread);
            return false;
          }
          return pressedFound(
            event.target,
            untrack(() =>
              element && holder.has(element) ? (inView ?? at ?? holder.topOf(element)) : null,
            ),
          );
        },
        handleDOMEvents: {
          focus: (v) => {
            onfocus?.(v);
            report(v);
            return false;
          },
          blur: (v) => {
            onblur?.(v);
            letGoSelected(v);
            return false;
          },
          copy: () => {
            copies();
            return false;
          },
          drop: (_v, event) => {
            if (isCopyDropped(event)) copies();
            return false;
          },
          mousedown: () => {
            editorUi.selecting = true;
            window.addEventListener('mouseup', () => (editorUi.selecting = false), { once: true });
            return false;
          },
        },
        dispatchTransaction(tr) {
          const v = this as unknown as EditorView;
          // What tells of the cursors of others is dispatched a moment after
          // it was asked for, when the editor may have been closed.
          if (v.isDestroyed) return;
          const { state, transactions } = v.state.applyTransaction(tr);
          v.updateState(state);
          // What was changed may have taken the numbers of lines with it, or be about them: they are counted again before it is seen.
          if (kind === 'body' && tr.docChanged && areMoved(v)) {
            told = untrack(numbersNow);
            followNumbers(v, told);
          }
          onstate?.(v, transactions);
          if (v.hasFocus()) report(v);
        },
      });
    });
    view = created;
    hooksOf.set(created, hooks);
    viewsByDom.set(created.dom, created);
    // Not read here: the effect that makes the editor must not follow what it tells.
    untrack(() => (made += 1));

    const how = untrack(() => autofocus);
    if (how) {
      // The content arrives from the document a moment after the editor is made.
      const before = document.activeElement;
      // On a slow computer the second press of two may come within that moment.
      let presses = 1;
      const pressed = (event: MouseEvent) => (presses = event.detail);
      target.addEventListener('mousedown', pressed);
      setTimeout(() => {
        target.removeEventListener('mousedown', pressed);
        if (view !== created) return;
        // The cursor may have been put into another text meanwhile, as at a
        // word gone to from the pages: it is left there.
        const now = document.activeElement;
        const elsewhere = now !== before && !!now?.closest('.ProseMirror') && now !== created.dom;
        // Made by the press that opened a menu, the text's right-click menu,
        // it takes the cursor there but leaves the focus to the menu, so that
        // the menu's keys and Escape reach it.
        if (!elsewhere) focus(how, !!menuState.current);
        if (!elsewhere && presses > 1 && !(created.state.selection instanceof NodeSelection)) {
          const { state } = created;
          created.dispatch(state.tr.setSelection(takenAt(state.selection.$from, presses)));
        }
        untrack(() => onready)?.(created);
      }, 20);
    }

    return () => {
      created.destroy();
      if (view === created) view = undefined;
    };
  });

  export function focus(where: FocusAt = 'keep', quiet = false) {
    if (!view) return;
    const v = view;
    const { state } = v;
    const put = (selection: Selection) => v.dispatch(state.tr.setSelection(selection));
    if (typeof where === 'object' && 'block' in where) {
      const block = Math.min(where.block, state.doc.childCount - 1);
      let at = 0;
      for (let i = 0; i < block; i++) at += state.doc.child(i).nodeSize;
      const there = state.doc.resolve(at);
      // An image that stands there is come to by the keys, and not opened.
      quietly(v, () => put(gapAt(there) ?? Selection.near(there)));
    } else if (typeof where === 'object') {
      const point = pressedNow(where);
      if (!quiet && pressToPut(v, point)) return;
      const at = v.posAtCoords(point);
      // What opens by a click is opened by the press that gave the text its editor too: the click itself
      // went to what stood here before.
      const on = at && at.inside >= 0 ? state.doc.nodeAt(at.inside) : null;
      if (!quiet && on && OPENED.includes(on.type.name)) {
        v.focus();
        put(NodeSelection.create(state.doc, at!.inside));
        // An image, a formula and a note open as they are selected.
        openSelected(v.state, undefined, v);
        return;
      }
      const pos = at && Math.min(at.pos, state.doc.content.size);
      const isBeside = pos !== null && !state.doc.resolve(pos).parent.isTextblock && !on?.isAtom;
      const selection =
        pos === null
          ? edgeOf(state.doc, 'end')
          : Selection.near(state.doc.resolve((isBeside ? besideLine(v, point) : null) ?? pos));
      if (quiet) quietly(v, () => put(selection));
      else put(selection);
    } else if (where !== 'keep') {
      const selection =
        where === 'all' && state.doc.content.size > 2
          ? new AllSelection(state.doc)
          : edgeOf(state.doc, where === 'start' ? 'start' : 'end');
      quietly(v, () => put(selection));
    }
    if (!quiet) v.focus();
  }

  export function getView(): EditorView | undefined {
    return view;
  }

  export function hasFocus(): boolean {
    return view?.hasFocus() ?? false;
  }
</script>

<div
  bind:this={host}
  class="rich-text {className}"
  style="{measuresOf(designShown)}; {beside.style}"
  data-number-sides={beside.sides}
  data-outmost={beside.outmost}
  data-annotations={beside.annotations}
  use:dropTarget={{
    accepts: (p) =>
      p.kind === 'references' ||
      imagesDragged(p).length > 0 ||
      !!holder.drops?.accepts.includes(p.kind),
    disabled: kind !== 'body' || !!seenAt,
    leaves: besidesImages,
    ondrop: (event) => {
      if (!view) return;
      const at = view.posAtCoords({ left: event.x, top: event.y });
      // What the holder of the text takes of its own: see `holder.ts`.
      if (holder.drops?.accepts.includes(event.payload.kind)) {
        holder.drops.ondrop(view, at?.pos ?? null, event.payload);
        return;
      }
      const hashes = imagesDragged(event.payload);
      if (hashes.length) {
        // An image of the library dropped into the text is a figure where it
        // was dropped, of the file the figure shows: itself, or a copy made of it.
        const v = view;
        let where = letGoAt(v, event);
        void (async () => {
          for (const hash of hashes) {
            const known = await pictures.forFigure(hash);
            if (!known || v.isDestroyed) continue;
            // Where the holder keeps pictures apart from its texts, it is put there.
            if (holder.pictureElsewhere) holder.pictureElsewhere(known, fragment, 'dropped');
            else if (!insertFigure(known, where)(v.state, v.dispatch)) break;
            where = undefined;
          }
          if (!v.isDestroyed) v.focus();
        })();
        return;
      }
      // A reference dropped into the text is cited where it was dropped.
      const ids = event.payload.data as string[];
      const pos = at?.pos ?? view.state.selection.from;
      const citation = view.state.schema.nodes.citation;
      const node = citation.create({
        items: ids.map((id) => ({ id })),
        mode: 'normal',
      });
      // Where it was dropped, or the nearest place a citation can stand;
      // else where the cursor is. Nowhere: said, not a drop that vanishes.
      const doc = view.state.doc;
      const where =
        insertPoint(doc, pos, citation) ?? insertPoint(doc, view.state.selection.from, citation);
      if (where == null) {
        notify(t('editor-citation-no-place'));
        return;
      }
      try {
        view.dispatch(view.state.tr.insert(where, node));
        for (const id of ids) oncite?.(id);
        view.focus();
      } catch (error) {
        notifyError(t('editor-citation-no-place'), error);
      }
    },
  }}
></div>

{#if annotating}
  <AnnotationDialog
    asked={annotating}
    side={beside.annotations}
    onclose={() => (annotating = null)}
    onset={(words) => annotating && run(annotateLine(words), annotating.view)}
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
  .rich-text {
    min-width: 0;
  }
</style>
