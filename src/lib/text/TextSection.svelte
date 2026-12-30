<script module lang="ts">
  /**
   * Whether a button of the pointer is held down. An empty text the cursor
   * leaves by a press closes only when the button is let go, so that what
   * was pressed under it does not move while it is pressed.
   */
  let held = false;
  if (typeof window !== 'undefined') {
    window.addEventListener('pointerdown', () => (held = true), true);
    window.addEventListener('pointerup', () => (held = false), true);
    window.addEventListener('pointercancel', () => (held = false), true);
  }

  /** Calls `then` once the pointer is let go, or at once when it is not held. */
  function whenLetGo(then: () => void) {
    if (!held) return void setTimeout(then);
    const done = () => {
      window.removeEventListener('pointerup', done);
      window.removeEventListener('pointercancel', done);
      requestAnimationFrame(then);
    };
    window.addEventListener('pointerup', done);
    window.addEventListener('pointercancel', done);
  }
</script>

<script lang="ts">
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import GripVertical from '@lucide/svelte/icons/grip-vertical';
  import MessageSquare from '@lucide/svelte/icons/message-square';
  import type { EditorView } from 'prosemirror-view';
  import type { KeyAction } from '$lib/editor/base/ui.svelte';
  import type { Spot } from '$lib/api/pages';
  import type { TextDepth } from '$lib/api/system';
  import type { Says } from '$lib/document/window/what-they-are.svelte';
  import { commentsUi } from '$lib/comments/ui.svelte';
  import { pressedOn } from '$lib/editor/pressed';
  import RichText, { type FocusAt } from '$lib/editor/RichText.svelte';
  import { continued } from '$lib/editor/continued';
  import { drawNames, kindsNamed, menuOfName } from '$lib/editor/kinds-named';
  import { linesShown, measuresOf } from '$lib/editor/lines-shown';
  import { drawTurns, turnsIn } from '$lib/editor/numbering-turns';
  import { holderOf } from '$lib/editor/project-holder';
  import { editorUi } from '$lib/editor/base/ui.svelte';
  import { blocksHtml } from '$lib/figures/html';
  import { hydrate } from '$lib/figures/hydrate.svelte';
  import { numbering } from '$lib/figures/numbering.svelte';
  import { numbersOfTexts } from '$lib/numberings/counted.svelte';
  import { numbersDrawn } from '$lib/numberings/drawn.svelte';
  import { isOfName } from '$lib/numberings/numbers';
  import { besideText } from '$lib/numberings/standing';
  import { pressedFound } from '$lib/sides/found.svelte';
  import { panes } from '$lib/sides/panes.svelte';
  import { t } from '$lib/i18n';
  import { keysFor } from '$lib/shell/keys.svelte';
  import { drawnWordAt, spellingMarks } from '$lib/spelling/drawn';
  import { initials } from '$lib/sharing/connection.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import type { Other, Project } from '$lib/project/model/project.svelte';
  import type { NodeRecord } from '$lib/project/model/types';
  import { saidWords } from '$lib/project/model/said-words';
  import { kindsAt } from '$lib/project/model/document-kinds';
  import { kindColour } from '$lib/project/model/kinds';
  import { kindLabel, placeOf, placeWords } from '$lib/project/model/parts';
  import OnlyInBoxes from '$lib/project/OnlyInBoxes.svelte';
  import PartWord from '$lib/project/PartWord.svelte';
  import { aboutDocumentUi } from '$lib/sides/about-document.svelte';
  import { besidePart } from './beside';
  import MadeHere from './MadeHere.svelte';
  import { describeWhen } from '$lib/project/model/solve';
  import { reviewing } from '$lib/review/context';
  import { reviewDrawn } from '$lib/review/drawn';
  import { markReview } from '$lib/review/editor';
  import { marksIn } from '$lib/review/marks';

  export type Part = 'title' | 'body';

  interface Props {
    project: Project;
    /** The element in view: where a citation that was found is gone through. */
    at: string;
    /** The element whose document this is part of: where what stands in its text is numbered and pointed to. */
    documentAt: string;
    node: NodeRecord;
    /**
     * 0 for the element in view, whose name is the title and no heading: it
     * is not drawn over its text, which begins the view.
     */
    level: number;
    /** How deep it stands is shown: by its number, by dots, or set in, with lines. On the screen only. */
    depthShown?: TextDepth;
    /** Its number, as in an outline, where it has one: its name is printed as a heading. */
    number?: string | null;
    /** Its number as the document prints it, before its name, where the look numbers the headings. */
    headingNumber?: string | null;
    /** What it is in the document, while that is said of what is by its place too, and of what is nothing. */
    says?: Says | null;
    /** Whether the editors are there; otherwise the text is shown as it stands. */
    active: boolean;
    /** Where the cursor goes when the editors appear. */
    focus: { part: Part; at: FocusAt } | null;
    selected: boolean;
    /** It is on no page, by what is said of itself or of what it is under. */
    pale: boolean;
    /** Where something dragged would go, if dropped now. */
    drop: 'before' | 'after' | 'inside' | null;
    /** Whether an association is being made and this element could be its other end. */
    linkable: boolean;
    /** Those of the others who are at this element. */
    others?: Other[];
    /** Whether it has text or something under it, which can be folded away. */
    foldable?: boolean;
    /** Whether it is folded: its text and all under it hidden, its name shown with a mark that unfolds it. */
    folded?: boolean;
    /** Whether something under it is folded. */
    openable?: boolean;
    /** Folds it away, or opens it; with `all`, opens all that is folded under it as well. */
    onfold?: (id: string, all: boolean) => void;
    onactivate: (id: string, part: Part, at: FocusAt) => void;
    onaction: (id: string, part: Part, action: KeyAction, view: EditorView) => boolean;
    onfocused: (id: string, part: Part) => void;
    ongrip: (id: string, event: PointerEvent) => void;
    onmenu: (id: string, event: MouseEvent, anchor: HTMLElement) => void;
    onpick: (id: string) => void;
    onkeep: (ref: string) => void;
    /** Shows a place in its text on the pages. */
    onpage?: (spot: Spot) => void;
    /** Goes to what a cross-reference refers to, by its id, in the text of an element. */
    onreferred?: (element: string, id: string) => void;
    /** Goes to the name of another element. */
    ongo: (element: string) => void;
    /** Makes a change of the text after which what is written in stands where it stood in the view. */
    still?: (change: () => void) => void;
    onready?: (
      id: string,
      editors: { title?: ReturnType<typeof RichText>; body?: ReturnType<typeof RichText> } | null,
    ) => void;
  }

  let {
    project,
    at,
    documentAt,
    node,
    level,
    depthShown = 'numbers',
    number = null,
    headingNumber = null,
    says = null,
    active,
    focus,
    selected,
    pale,
    others = [],
    foldable = false,
    folded = false,
    openable = false,
    onfold,
    drop,
    linkable,
    onactivate,
    onaction,
    onfocused,
    ongrip,
    onmenu,
    onpick,
    onkeep,
    onpage,
    onreferred,
    ongo,
    still = (change) => change(),
    onready,
  }: Props = $props();

  /** Whether it is the element in view, which has its text and no name over it. */
  const top = $derived(level === 0);

  let titleEditor = $state<ReturnType<typeof RichText>>();
  let bodyEditor = $state<ReturnType<typeof RichText>>();

  const title = $derived(project.fragment(node.id, 'title'));
  const body = $derived(project.fragment(node.id, 'body'));
  /** The language of the text, as the element or one over it says it: its spelling is checked by it. */
  const language = $derived(project.documentOf(node.id).settings.language ?? null);
  /** What its document says of how it is shown, which the editor asks for itself. */
  const design = $derived(active ? undefined : numbering.shown(project, documentAt));
  /** What the program prints in it, where it is a half title, a title block or a contents. */
  const made = $derived(node.as ? numbering.of(project, documentAt).made.get(node.id) : undefined);
  // By itself, so that the text is not made anew where something else of the design is another.
  const kinds = $derived(linesShown(design).kinds);
  /** The kinds of the document that its text is of, by itself for the same reason. */
  const own = $derived(kindsAt(project, node.id));
  // The text as the model read it when the element last changed: it
  // depends on the element's record, which is made anew whenever the text
  // changes, and is not read a second time here.
  const blocks = $derived(active ? [] : project.blocksOf(node.id));
  const html = $derived(active || !body ? '' : blocksHtml(blocks, language, own, kinds));
  /** The numbers along it, told anew only where they are others: they are put in where the text stands, which is not made anew for them. */
  const along = $derived(numbersOfTexts(project, documentAt).texts.get(node.id));
  const numbered = $derived(active ? undefined : along);
  /** The numbers that its name has in them, where names are counted: before it, or over it. */
  const ofName = $derived(along?.numbers.filter((one) => isOfName(one) && one.printed) ?? []);
  const beside = $derived(besideText(numbered, linesShown(design).annotations));

  // The names of its kinds in the margin, with the marks of formatting: as the editor has them.
  let drawnText = $state<HTMLElement>();
  const named = $derived(panes.marks && html ? kindsNamed(blocks, own) : []);
  $effect(() => {
    void html;
    if (drawnText) drawNames(drawnText, named, pressName);
  });
  // And where numberings are started and stopped. The numberings by themselves, so that they are not found anew where the
  // numbers alone are others.
  const reaching = $derived(numbered?.reaching);
  const turned = $derived(
    turnsIn(panes.marks && html ? blocks : [], reaching?.map(({ of }) => of) ?? []),
  );
  $effect(() => {
    void html;
    if (drawnText) drawTurns(drawnText, turned);
  });

  /** Which of them was pressed: its menu is opened when the text has its editor. */
  let pressedName: number | null = null;

  function pressName(nth: number) {
    if (linkable) return onpick(node.id);
    pressedName = nth;
    onactivate(node.id, 'body', 'keep');
  }

  function menuOfPressed(view: EditorView) {
    if (pressedName !== null) menuOfName(view, pressedName);
    pressedName = null;
  }

  /** Whether the cursor is in its text. */
  let writing = $state(false);
  /** Whether the text was left for a box it asked for, a work to cite or something to refer to: it stays open while the box does. */
  let lent = $state(false);
  const asking = $derived(!!(editorUi.picking || editorUi.citation || editorUi.pointing));
  /**
   * An empty text takes no room, so that a name follows the name before it
   * closely: it opens when the cursor goes into it, by a press under the
   * name or by Enter in it, and closes when the cursor leaves it with nothing
   * written. The text of the element in view is never closed: it has no
   * name over it, and is all there is to press on an empty sheet.
   */
  const closed = $derived(!top && node.empty && !(writing && active) && !(lent && asking));

  function intoText() {
    writing = true;
    lent = false;
  }

  function outOfText(view: EditorView) {
    const wasAsking = asking;
    whenLetGo(() => {
      // Still in it, or back: the window was left, or the press was in the text.
      if (!view.isDestroyed && view.hasFocus()) return;
      still(() => {
        writing = false;
        lent = wasAsking || asking;
      });
    });
  }

  /** Its label of the writer's own, where it has one: a word over its name, in its colour. */
  const kind = $derived(kindLabel(project, node.kind));
  /** Where the part it is set as puts it in the document, where that is not where it stands: said beside it. */
  const placed = $derived(placeWords(placeOf(project, node.id), true));
  /** The threads of comments on it that are open: a marker in the right margin. */
  const commented = $derived(project.threadsOf(node.id).filter((th) => !th.resolved));
  $effect(() => {
    const id = node.id;
    onready?.(id, active ? { title: titleEditor, body: bodyEditor } : null);
    // Folded away or taken away, its editors are no longer there.
    return () => onready?.(id, null);
  });

  // The changes that are reviewed, where they are in the name and the text.
  const review = reviewing();
  const marks = $derived(marksIn(review?.review?.marked ?? null, node.id));
  const changedAsElement = $derived(review?.review?.marked.elements.get(node.id)?.[0] ?? null);
  $effect(() => {
    const given = marks;
    if (!active) return;
    // The editors are made a moment after the section is.
    const frame = requestAnimationFrame(() => {
      for (const editor of [titleEditor, bodyEditor]) {
        const view = editor?.getView();
        if (view) markReview(view, given);
      }
    });
    return () => cancelAnimationFrame(frame);
  });

  /** What stands in the gutter for how deep it is, while the pointer is not on it: a number, or dots. */
  const mark = $derived(
    level === 0 || depthShown === 'indent' ? null : depthShown === 'numbers' ? number : level,
  );

  /** What the chevron and the mark of a folded element say they do when pressed. */
  const unfoldTip = $derived(openable ? t('text-unfold-shift') : t('text-unfold'));

  function press(event: MouseEvent, part: Part) {
    if (linkable) {
      event.preventDefault();
      onpick(node.id);
      return;
    }
    if (active) return;
    // A misspelt word has its menu where it stands, and so has a number at a place.
    const isPlace = !!(event.target as Element).closest('.place-number');
    if (event.button === 2 && (isPlace || drawnWordAt(event.clientX, event.clientY))) return;
    // A citation that was found is gone through where it is pressed, as a citation is changed.
    if (part === 'body' && event.button === 0 && pressedFound(event.target, at)) {
      event.preventDefault();
      return;
    }
    const point = { left: event.clientX, top: event.clientY };
    onactivate(node.id, part, pressedOn(event.currentTarget as HTMLElement, point));
  }

  /** A press in the gaps of the section: the cursor goes to the name or the text, rather than the focus being lost. */
  function pressGap(event: MouseEvent) {
    if (event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest('.heading, .body, button, a, input')) return;
    if (linkable) {
      event.preventDefault();
      onpick(node.id);
      return;
    }
    const beside = besidePart(event.currentTarget as HTMLElement, event);
    if (!beside) return;
    event.preventDefault();
    onactivate(node.id, beside.part, beside.at);
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<section
  onmousedown={pressGap}
  class="section level-{Math.min(level, 4)} depth-{depthShown}"
  style:--level={level}
  class:selected
  class:pale
  class:linkable
  class:drop-before={drop === 'before'}
  class:drop-after={drop === 'after'}
  class:drop-inside={drop === 'inside'}
  class:folded
  data-section={node.id}
  class:commented={commented.length > 0}
  data-folded={folded ? '' : undefined}
  data-review={changedAsElement?.kind}
  data-change={changedAsElement?.change}
  class:review-current={changedAsElement?.current}
  style:--by={changedAsElement?.colour}
>
  <div class="gutter">
    <!-- The element in view has no row of its name: no grip, no fold, no number. -->
    {#if depthShown === 'indent' && level > 1}
      <!-- A faint line for each level over it, down from the names of those it is under. -->
      {#each Array.from({ length: level - 1 }, (_, i) => i + 1) as over (over)}
        <span class="guide" aria-hidden="true" style:--over={over}></span>
      {/each}
    {/if}
    {#if mark !== null}
      <span class="depth" aria-hidden="true">
        {#if typeof mark === 'string'}{mark}{:else}{#each Array.from({ length: mark }, (_, i) => i) as i (i)}<i
            ></i>{/each}{/if}
      </span>
    {/if}
    {#if foldable && !top}
      <button
        type="button"
        class="fold"
        aria-expanded={!folded}
        aria-label={folded ? t('text-unfold') : t('text-fold-this')}
        tabindex="-1"
        use:tooltip={{
          text: folded ? unfoldTip : openable ? t('text-fold-this-shift') : t('text-fold-this'),
          shortcut: keysFor('tree-fold'),
          side: 'top',
        }}
        onmousedown={(e) => e.preventDefault()}
        onclick={(e) => onfold?.(node.id, e.shiftKey)}
      >
        {#if folded}<ChevronRight size={15} />{:else}<ChevronDown size={15} />{/if}
      </button>
    {/if}
    {#if !top}
      <button
        type="button"
        class="grip"
        aria-label={t('text-grip')}
        tabindex="-1"
        onpointerdown={(e) => ongrip(node.id, e)}
        onclick={(e) => onmenu(node.id, e, e.currentTarget)}
      >
        <GripVertical size={15} />
      </button>
    {/if}
    <!-- No button to open an element as a map by its name: the menu of the element and Alt+Shift+Down do it. -->
    {#each others.slice(0, 3) as o (o.client)}
      <span
        class="other"
        style:background={o.color}
        use:tooltip={t('project-other-here', { name: o.name })}>{initials(o.name)}</span
      >
    {/each}
  </div>

  <div class="content">
    {#if commented.length && !folded}
      <button
        type="button"
        class="comment-marker"
        aria-label={t('comments-mark', { count: commented.length })}
        use:tooltip={{ text: t('comments-mark', { count: commented.length }), side: 'left' }}
        tabindex="-1"
        onmousedown={(e) => e.preventDefault()}
        onclick={() => commentsUi.show(commented[0].id)}
      >
        <MessageSquare size={13} />{#if commented.length > 1}<span>{commented.length}</span>{/if}
      </button>
    {/if}
    {#if !top}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <div class="heading" data-part="title" onmousedown={(e) => press(e, 'title')}>
        {#if says}
          <PartWord {project} id={node.id} is={says.is} document={says.document} at="name" />
        {/if}
        {#if node.onlyInBoxes}<OnlyInBoxes at="name" />{/if}
        {#if placed}<span class="tag placed">{placed}</span>{/if}
        {#if kind}
          <span class="tag label" style:--kind={kindColour(kind.colour).ink}
            ><span class="dot"></span>{kind.name}</span
          >
        {/if}
        {#if node.when}
          <span class="tag when"
            >{describeWhen(
              node.when,
              (id) => project.node(id)?.title || t('project-untitled'),
              saidWords(),
            )}</span
          >
        {/if}
        {#each ofName.filter((one) => one.position === 'above') as one (one.n)}
          <div class="of-name" aria-hidden="true">{one.printed}</div>
        {/each}
        <div class="named">
          {#each ofName.filter((one) => one.position !== 'above') as one (one.n)}
            <span class="of-name" aria-hidden="true">{one.printed}</span>
          {/each}
          {#if headingNumber}<span class="number" aria-hidden="true">{headingNumber}</span>{/if}
          {#if active && title}
            <RichText
              bind:this={titleEditor}
              holder={holderOf(project)}
              fragment={title}
              kind="title"
              placeholder={t('text-name')}
              autofocus={focus?.part === 'title' ? focus.at : null}
              onaction={(a, v) => onaction(node.id, 'title', a, v)}
              onfocus={() => onfocused(node.id, 'title')}
              onblur={() => {
                // An element that is gone leaves its name too, and is no more to be asked of.
                if (node && project.naming.is(node.id)) project.checkpoint();
              }}
            />
          {:else if node.titleHtml}
            <!-- The name holds only the marks a name can have; its text is escaped. -->
            <!-- eslint-disable-next-line svelte/no-at-html-tags -->
            <div
              class="prose title static"
              lang={language ?? ''}
              use:spellingMarks={{
                project,
                element: node.id,
                part: 'title',
                language,
                ignored: project.ignored,
                html: node.titleHtml,
              }}
              use:reviewDrawn={{ marks, part: 'title', fragment: title, html: node.titleHtml }}
            >
              {@html node.titleHtml}
            </div>
          {:else}
            <div class="prose title static unnamed">
              {t('text-name')}
            </div>
          {/if}
          {#if folded}
            <!-- What is folded away is marked at the end of the name, and opened from there. -->
            <button
              type="button"
              class="more"
              aria-label={t('text-unfold')}
              tabindex="-1"
              use:tooltip={{ text: unfoldTip, shortcut: keysFor('tree-fold'), side: 'top' }}
              onmousedown={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onclick={(e) => onfold?.(node.id, e.shiftKey)}
            >
              <Ellipsis size={14} />
            </button>
          {/if}
        </div>
      </div>
    {/if}

    {#if made && !folded}
      <MadeHere
        lines={made.lines}
        {ongo}
        onabout={() => aboutDocumentUi.open({ project, at: made.about, section: 'details' })}
      />
    {/if}

    {#if !folded}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <div class="body" class:closed data-part="body" onmousedown={(e) => press(e, 'body')}>
        {#if active && body}
          <RichText
            bind:this={bodyEditor}
            holder={holderOf(project)}
            fragment={body}
            kind="body"
            element={node.id}
            at={documentAt}
            inView={at}
            autofocus={focus?.part === 'body' ? focus.at : null}
            onaction={(a, v) => onaction(node.id, 'body', a, v)}
            onpage={onpage && ((spot) => onpage({ element: node.id, ...spot }))}
            ongo={onreferred}
            onfocus={() => {
              intoText();
              onfocused(node.id, 'body');
            }}
            onblur={outOfText}
            onready={menuOfPressed}
            oncite={onkeep}
          />
        {:else if html}
          <!-- Made by blocksHtml, which escapes all text. -->
          <!-- eslint-disable-next-line svelte/no-at-html-tags -->
          <div
            bind:this={drawnText}
            class="prose body static"
            lang={language ?? ''}
            style="{measuresOf(design)}; {beside.style}"
            data-number-sides={beside.sides}
            data-outmost={beside.outmost}
            data-annotations={beside.annotations}
            use:hydrate={{ html, project, element: node.id, at: documentAt }}
            use:numbersDrawn={{
              html,
              blocks,
              numbered,
              project,
              at: documentAt,
              element: node.id,
            }}
            use:continued={html}
            use:spellingMarks={{
              project,
              element: node.id,
              part: 'body',
              language,
              ignored: project.ignored,
              html,
            }}
            use:reviewDrawn={{ marks, part: 'body', fragment: body, html }}
          >
            {@html html}
          </div>
        {:else}
          <div class="prose body static blank">&nbsp;</div>
        {/if}
      </div>
    {/if}
  </div>
</section>

<style>
  .other {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    margin: 4px auto 0;
    border-radius: 50%;
    color: #fff;
    font-family: var(--font-ui);
    font-size: 8px;
    font-weight: 700;
    letter-spacing: 0.02em;
  }
  .section {
    position: relative;
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr);
    padding: 0;
    /* From the edge of the sheet to the text, for the names of the kinds (app.css): the room within the sheet, the margin
       of the associations where that is narrowest (`MapText`), and the gutter. */
    --names-room: calc(12px + 40px + 44px);
  }
  .gutter {
    position: relative;
    display: flex;
    justify-content: flex-end;
    padding: 0 4px 0 0;
  }
  .fold {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 26px;
    margin-top: var(--grip-top, 4px);
    padding: 0;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-4);
    cursor: pointer;
    /* Seen faintly at all times, so that it is known what can be folded. */
    opacity: 0.4;
    transition: opacity var(--fast) var(--ease);
  }
  .section:hover > .gutter .fold,
  .section.selected > .gutter .fold,
  .section.folded > .gutter .fold {
    opacity: 1;
  }

  /*
   * How deep it stands, on the screen only: its number as in an outline, or
   * a dot for each level, faint before the chevron, out in the margin, until
   * the pointer comes, when the button to enter takes its place.
   */
  .depth {
    position: absolute;
    top: calc(var(--grip-top, 4px) + 4px);
    right: calc(100% + 3px);
    display: flex;
    align-items: center;
    gap: 3px;
    height: 18px;
    color: var(--ink-4);
    font-family: var(--font-ui);
    font-size: 10.5px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    pointer-events: none;
    user-select: none;
    transition: opacity var(--fast) var(--ease);
  }
  .depth i {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: currentColor;
    opacity: 0.7;
  }
  .section:has(> .content > .heading:hover) > .gutter .depth,
  .section > .gutter:hover .depth {
    opacity: 0;
  }

  /*
   * Set in: each level a step further in, the steps smaller and fewer in a
   * narrow column, with a faint line for each level over it, down from the
   * chevron of the element it is under.
   */
  .section.depth-indent {
    --step: min(24px, 4cqi);
    --cap: 30cqi;
    margin-left: min(calc((var(--level) - 1) * var(--step)), var(--cap));
    --names-room: calc(
      12px + 40px + 44px + max(0px, min((var(--level) - 1) * var(--step), var(--cap)))
    );
  }
  .section.depth-indent.level-0 {
    margin-left: 0;
  }
  .guide {
    position: absolute;
    top: -2em;
    bottom: 0;
    width: 1px;
    left: calc(
      min(calc((var(--over) - 1) * var(--step)), var(--cap)) -
        min(calc((var(--level) - 1) * var(--step)), var(--cap)) + 9px
    );
    background: var(--line);
    pointer-events: none;
  }
  .section.folded > .gutter .fold {
    color: var(--accent-strong);
  }
  .fold:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .grip {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 26px;
    margin-top: var(--grip-top, 4px);
    padding: 0;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-4);
    cursor: grab;
    opacity: 0;
    transition: opacity var(--fast) var(--ease);
  }
  .section:hover > .gutter .grip,
  .section.selected > .gutter .grip {
    opacity: 1;
  }
  .grip:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .content {
    position: relative;
    min-width: 0;
  }
  /* An element with open comments: a line of the comments' colour at the left of its name. */
  .section.commented > .content > .heading {
    box-shadow: inset 3px 0 0 var(--gold);
    padding-left: 10px;
    margin-left: -13px;
  }
  /* In the right margin, by the name of the element. */
  .comment-marker {
    position: absolute;
    top: var(--grip-top, 4px);
    right: -34px;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    height: 22px;
    padding: 0 4px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--gold);
    font-family: var(--font-ui);
    font-size: var(--text-xs);
    cursor: pointer;
  }
  .comment-marker:hover {
    background: var(--accent-soft);
  }

  .heading {
    position: relative;
    cursor: text;
  }
  .heading :global(.prose.title) {
    font-family: var(--font-text);
    color: var(--ink);
  }
  /* The name, with its number before it where the document prints one. */
  .named {
    display: flex;
    align-items: baseline;
    column-gap: 0.4em;
  }
  .named > :global(:last-child) {
    flex: 1 1 auto;
    min-width: 0;
  }
  /* Folded, the name is as wide as its words, and the mark stands after them. */
  .folded .named > :global(:not(.number, .of-name, .more)) {
    flex: 0 1 auto;
    min-width: 0;
  }
  .named > .more {
    flex: none;
    align-self: center;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 16px;
    padding: 0 5px;
    border: 1px solid var(--line);
    border-radius: 8px;
    background: var(--paper-raised, var(--paper));
    color: var(--ink-3);
    cursor: pointer;
  }
  .named > .more:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  /* A number that a numbering of the text gives the name, as small as those along the text. */
  .of-name {
    flex: none;
    color: var(--ink-4);
    font-family: var(--font-text);
    font-size: calc(var(--text-size, 17px) * 0.8);
    font-variant-numeric: tabular-nums;
    user-select: none;
  }
  .number {
    flex: none;
    font-family: var(--font-text);
    color: var(--ink-3);
    font-variant-numeric: tabular-nums;
    user-select: none;
  }
  .level-1 .heading .number {
    font-size: 1.42em;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
  .level-2 .heading .number {
    font-size: 1.16em;
    font-weight: 600;
  }
  .level-3 .heading .number {
    font-weight: 600;
    font-style: italic;
  }
  .level-4 .heading .number {
    font-style: italic;
  }
  .unnamed {
    color: var(--ink-4) !important;
    font-style: italic;
    font-weight: 400 !important;
  }
  .static {
    white-space: pre-wrap;
  }
  /* An empty text, when it is opened, is a line high, as it is when it is written in. */
  .static.blank {
    min-height: 1lh;
  }
  .body {
    cursor: text;
  }
  /* Closed, it takes no room: a press under the name, in the gap, opens it. */
  .body.closed {
    height: 0;
    overflow: hidden;
  }

  /* The element in view: its text, with no name over it, begins the view. */
  .level-0 {
    --grip-top: 0px;
  }
  .level-1 {
    margin-top: 1.9em;
    --grip-top: 3px;
  }
  .level-1 .heading :global(.prose.title) {
    font-size: 1.42em;
    font-weight: 600;
    letter-spacing: -0.01em;
    margin-bottom: 0.4em;
  }
  .level-2 {
    margin-top: 1.5em;
    --grip-top: 0px;
  }
  .level-2 .heading :global(.prose.title) {
    font-size: 1.16em;
    font-weight: 600;
    margin-bottom: 0.3em;
  }
  .level-3 {
    margin-top: 1.2em;
    --grip-top: -2px;
  }
  .level-3 .heading :global(.prose.title) {
    font-size: 1em;
    font-weight: 600;
    font-style: italic;
    margin-bottom: 0.2em;
  }
  .level-4 {
    margin-top: 1em;
    --grip-top: -2px;
  }
  .level-4 .heading :global(.prose.title) {
    font-size: 1em;
    font-weight: 400;
    font-style: italic;
    margin-bottom: 0.15em;
  }

  .tag {
    order: 2;
    flex: none;
    font-family: var(--font-ui);
    font-size: 10.5px;
    color: var(--ink-4);
    font-style: italic;
    user-select: none;
  }

  .tag.when {
    margin-right: 10px;
    font-style: normal;
    color: var(--ink-3);
  }
  /* Where the part it is set as puts the element in the document. */
  .tag.placed {
    margin-right: 10px;
  }
  /* A label of the writer's own, in its colour, which changes nothing printed. */
  .tag.label {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-right: 10px;
    font-style: normal;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: color-mix(in srgb, var(--kind) 70%, var(--ink));
  }
  .tag.label .dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--kind);
  }

  .pale > .content {
    opacity: 0.45;
  }
  .pale > .content::before {
    content: '';
    position: absolute;
    left: -6px;
    top: 0;
    bottom: 0;
    width: 2px;
    border-radius: 2px;
    background: repeating-linear-gradient(var(--ink-4) 0 4px, transparent 4px 8px);
  }

  .linkable .heading {
    cursor: crosshair;
    border-radius: var(--radius-s);
    outline: 1px dashed var(--gold);
    outline-offset: 4px;
  }

  .section::before,
  .section::after {
    content: '';
    position: absolute;
    left: 44px;
    right: 0;
    height: 2px;
    border-radius: 2px;
    background: var(--accent);
    opacity: 0;
    pointer-events: none;
  }
  .section::before {
    top: -0.55em;
  }
  .section::after {
    bottom: -0.55em;
  }
  .drop-before::before,
  .drop-after::after {
    opacity: 1;
  }
  /* What files from the desktop go into: lit whole, since neither its name nor its end may be in view. */
  .drop-inside {
    border-radius: var(--radius-s);
    background: var(--accent-soft);
    box-shadow:
      0 0 0 4px var(--accent-soft),
      0 0 0 5px var(--accent);
  }
</style>
