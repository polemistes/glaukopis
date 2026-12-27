<script lang="ts">
  /**
   * The files of the folder in view: one line each,
   * the icon of its kind and then the columns the writer arranged under the
   * row of headings: Folder, File name, Size, Reference, Date
   * added, Type, in their order and at their widths. A press on a heading
   * sorts by it, again the other way; its right border is dragged to make it
   * wider; a heading is dragged among the others; a right press on the row
   * chooses the columns. The reference is written as the usual reference
   * style writes it in a bibliography (`entries.svelte.ts`), its short form
   * until it is, whole under the pointer. Folder is drawn only where files of
   * several folders are listed. Where the columns are wider than the list, it
   * scrolls sideways with its headings. Or a grid
   * of thumbnails, an image as it is and a PDF by its first page, in three
   * sizes, each named as the tabs name it. Several are selected as references are in their list, and
   * dragged onto a folder together. Only the lines or rows of tiles that are
   * seen are made, so that a library of thousands scrolls freely and only the
   * thumbnails in sight are asked for.
   */
  import type { FileView } from '$lib/api/files';
  import { languages, t } from '$lib/i18n';
  import { fileSize } from '$lib/references/format';
  import { startDrag } from '$lib/ui/drag.svelte';
  import { fileEnding } from '$lib/util/file-name';
  import { fileLabel, fontIn, profileIn, referenceWords } from '../tools/doing.svelte';
  import { canCopy, copyFiles, outwardOf } from '../tools/outward';
  import { FILES_DRAGGED, KIND_ICONS, kindWords, files as store } from '../store.svelte';
  import { keyOf } from '$lib/shell/keys.svelte';
  import ArrowDown from '@lucide/svelte/icons/arrow-down';
  import ArrowUp from '@lucide/svelte/icons/arrow-up';
  import type { ColumnSetting, FileColumn } from '$lib/api/arrangement';
  import { drawn, moved, resized, WIDTHS } from '$lib/state/file-columns';
  import { entries } from './entries.svelte';
  import Thumb from '../Thumb.svelte';

  interface Props {
    files: FileView[];
    /** Hashes of the selected files, in the order they were selected. */
    selection: string[];
    /** Where the list keeps how far it was scrolled, to be scrolled so again when it is made anew. */
    scroll?: { top: number };
    onopen?: (file: FileView) => void;
    oncontext?: (event: MouseEvent, chosen: FileView[]) => void;
    ondelete?: (chosen: FileView[]) => void;
    /** F2 on the file selected alone: it is renamed at the head of its pane. */
    onrename?: (file: FileView) => void;
    label?: string;
    /** One line each, or their thumbnails. */
    mode?: 'list' | 'grid';
    /** How large the thumbnails are. */
    size?: 'small' | 'medium' | 'large';
    /** Whether each says the folder it stands in: where those under the folder in view are shown too. */
    folders?: boolean;
    /** The projects in which a file is a figure, by name, where it is one. */
    figuresIn?: (hash: string) => string[];
    /** The columns of the list, in their order, with their widths. */
    columns?: ColumnSetting[];
    /** What the files are sorted by, and which way. */
    sort?: { key: FileColumn; descending: boolean };
    /** A heading pressed: the files are to be sorted by it. */
    onsort?: (key: FileColumn) => void;
    /** The columns arranged anew: moved, or made wider or narrower. */
    oncolumns?: (columns: ColumnSetting[]) => void;
    /** A right press on the row of headings: the menu of the columns. */
    oncolumnsmenu?: (event: MouseEvent) => void;
  }

  let {
    files,
    selection = $bindable(),
    scroll,
    onopen,
    oncontext,
    ondelete,
    onrename,
    label,
    mode = 'list',
    size = 'medium',
    folders = false,
    figuresIn = () => [],
    columns = [],
    sort,
    onsort,
    oncolumns,
    oncolumnsmenu,
  }: Props = $props();

  const ROW = 38;
  /** The row of headings over the lines, in the list form. */
  const HEAD = 30;
  /** The column of the icon of a file's kind, at the head of every line, and the room at either end. */
  const ICON = 26;
  const ENDS = 30;
  const OVERSCAN = 8;
  /** The side of a thumbnail, and the room around a tile and between tiles, in pixels. */
  const SIDES = { small: 96, medium: 160, large: 240 } as const;
  const GAP = 12;
  const PAD = 16;

  let viewport = $state<HTMLDivElement>();
  let scrollTop = $state(0);
  let height = $state(600);
  let width = $state(800);
  /** Where a range selected with Shift begins. */
  let anchor = $state<string | null>(null);

  const grid = $derived(mode === 'grid');
  /** How far down the lines begin: under the row of headings, in the list form. */
  const head = $derived(grid ? 0 : HEAD);
  /** The columns while one is dragged wider or among the others, before they are given back. */
  let dragging = $state<ColumnSetting[] | null>(null);
  /** The columns drawn: Folder only where files of several folders are listed. */
  const shownColumns = $derived(drawn(dragging ?? columns, folders));
  /**
   * One template for the headings and the lines: the icon, then each column
   * at its width, the last taking what room is left, and giving up room down
   * to its least width before the list scrolls sideways.
   */
  const last = (i: number) => i === shownColumns.length - 1;
  const template = $derived(
    [
      `${ICON}px`,
      ...shownColumns.map((c, i) =>
        last(i) ? `minmax(${WIDTHS[c.id].min}px, 1fr)` : `${c.width}px`,
      ),
    ].join(' '),
  );
  /** How wide the lines are at least: where that is more than the list, it scrolls sideways. */
  const tableWidth = $derived(
    ICON +
      ENDS +
      shownColumns.reduce((sum, c, i) => sum + (last(i) ? WIDTHS[c.id].min : c.width), 0) +
      10 * shownColumns.length,
  );
  const referenceShown = $derived(!grid && shownColumns.some((c) => c.id === 'reference'));
  const side = $derived(SIDES[size]);
  /** A tile: the thumbnail, and its name under it, with its folder where that is said. */
  const tileHeight = $derived(side + (folders ? 52 : 34));
  /** How many tiles stand in a row, and how high a row is with the room under it. */
  const across = $derived(
    grid ? Math.max(1, Math.floor((width - 2 * PAD + GAP) / (side + GAP))) : 1,
  );
  const rowHeight = $derived(grid ? tileHeight + GAP : ROW);
  const rows = $derived(Math.ceil(files.length / across));
  const firstRow = $derived(
    Math.max(0, Math.floor((scrollTop - head) / rowHeight) - (grid ? 2 : OVERSCAN)),
  );
  const lastRow = $derived(
    Math.min(rows, Math.ceil((scrollTop - head + height) / rowHeight) + (grid ? 2 : OVERSCAN)),
  );
  const visible = $derived(files.slice(firstRow * across, lastRow * across));
  const selected = $derived(new Set(selection));

  // The references of the lines drawn are asked to be written in the usual style, once the list rests.
  $effect(() => {
    if (!referenceShown) return;
    entries.want(
      visible.flatMap((f) => f.references.map((r) => ({ id: r.id, modified: r.modified }))),
    );
  });

  /** A reference as the style wrote it, where it has: its HTML, made only of what type can look like. */
  function entryOf(file: FileView): { html: string; text: string } | null {
    const r = file.references[0];
    return r ? (entries.of(r.id, r.modified) ?? null) : null;
  }

  /** Every reference of a file in words, a line each: as the style wrote it, else its short form. */
  function referencesWhole(file: FileView): string {
    return file.references
      .map((r) => entries.of(r.id, r.modified)?.text ?? referenceWords(r))
      .join('\n');
  }
  const uid = $props.id();
  const focused = $derived(selection.length ? selection[selection.length - 1] : null);

  // The list is scrolled as it was left when it is made again.
  $effect(() => {
    if (!viewport) return;
    if (scroll?.top) {
      viewport.scrollTop = scroll.top;
      scrollTop = viewport.scrollTop; // as far as the list reaches
    }
    const observer = new ResizeObserver(() => {
      height = viewport!.clientHeight;
      width = viewport!.clientWidth;
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  });

  /** Where a file is used: the references it belongs to, else the projects in which it is a figure. */
  function used(file: FileView): { words: string; none: boolean } {
    const reference = file.references[0];
    if (reference) {
      const more = file.references.length > 1 ? ` +${file.references.length - 1}` : '';
      return { words: referenceWords(reference) + more, none: false };
    }
    const projects = figuresIn(file.hash);
    if (projects.length === 1)
      return { words: t('files-used-figure', { project: projects[0] }), none: false };
    if (projects.length > 1)
      return { words: t('files-used-figures', { count: projects.length }), none: false };
    const set = file.kind === 'font' ? fontIn(file.hash) : [];
    if (set.length === 1)
      return { words: t('files-used-font', { project: set[0].name }), none: false };
    if (set.length > 1) return { words: t('files-used-fonts', { count: set.length }), none: false };
    const pressed = profileIn(file.hash, file.path);
    if (pressed.length === 1)
      return { words: t('files-used-profile', { project: pressed[0].name }), none: false };
    if (pressed.length > 1)
      return { words: t('files-used-profiles', { count: pressed.length }), none: false };
    return { words: t('files-no-reference'), none: true };
  }

  const dateFormat = $derived(
    new Intl.DateTimeFormat(languages.current, { year: 'numeric', month: 'short', day: 'numeric' }),
  );
  function added(file: FileView): string {
    const d = new Date(file.added);
    return Number.isNaN(d.getTime()) ? '' : dateFormat.format(d);
  }

  function folderName(file: FileView): string {
    return store.folder(store.folderOf(file))?.name ?? '';
  }

  function indexOf(hash: string | null): number {
    return hash ? files.findIndex((f) => f.hash === hash) : -1;
  }

  function reveal(index: number) {
    if (!viewport) return;
    const top = Math.floor(index / across) * rowHeight + (grid ? PAD : 0) + head;
    if (top - head < viewport.scrollTop)
      viewport.scrollTop = Math.max(0, top - head - (grid ? PAD : 0));
    else if (top + rowHeight > viewport.scrollTop + viewport.clientHeight) {
      viewport.scrollTop = top + rowHeight - viewport.clientHeight;
    }
  }

  function range(a: number, b: number): string[] {
    const [lo, hi] = a < b ? [a, b] : [b, a];
    const hashes = files.slice(lo, hi + 1).map((f) => f.hash);
    return a < b ? hashes : hashes.reverse();
  }

  function select(
    file: FileView,
    event: { shiftKey: boolean; ctrlKey: boolean; metaKey: boolean },
  ) {
    if (event.shiftKey && anchor) {
      const a = indexOf(anchor);
      const b = indexOf(file.hash);
      if (a >= 0 && b >= 0) {
        selection = range(a, b);
        return;
      }
    }
    if (event.ctrlKey || event.metaKey) {
      selection = selected.has(file.hash)
        ? selection.filter((h) => h !== file.hash)
        : [...selection, file.hash];
      anchor = file.hash;
      return;
    }
    selection = [file.hash];
    anchor = file.hash;
  }

  function onpointerdown(event: PointerEvent, file: FileView) {
    if (event.button !== 0) return;
    viewport?.focus({ preventScroll: true });
    // Pressing on something selected may begin a drag of the whole selection,
    // so the selection is narrowed only when the button is released.
    const wasSelected =
      selected.has(file.hash) && !event.shiftKey && !event.ctrlKey && !event.metaKey;
    if (!wasSelected) select(file, event);
    let dragged = false;
    startDrag(event, () => {
      dragged = true;
      const hashes = selection.filter((h) => files.some((f) => f.hash === h));
      if (!hashes.length) return null;
      return {
        kind: FILES_DRAGGED,
        data: hashes,
        label: hashes.length === 1 ? file.name : t('files-count', { count: hashes.length }),
      };
    });
    if (wasSelected) {
      const up = () => {
        if (!dragged) select(file, event);
      };
      window.addEventListener('pointerup', up, { once: true });
    }
  }

  function oncontextmenu(event: MouseEvent, file: FileView) {
    if (!oncontext) return;
    event.preventDefault();
    if (!selected.has(file.hash)) {
      selection = [file.hash];
      anchor = file.hash;
    }
    oncontext(
      event,
      files.filter((f) => selection.includes(f.hash) || f.hash === file.hash),
    );
  }

  function onkeydown(event: KeyboardEvent) {
    if (!files.length) return;
    const current = indexOf(focused);
    let next = current;
    const page = Math.max(1, Math.floor(height / rowHeight) - 1) * across;
    // Ctrl+A by its letter, which is found on a Greek or a Russian keyboard too.
    if ((event.ctrlKey || event.metaKey) && keyOf(event) === 'a') {
      selection = files.map((f) => f.hash);
      event.preventDefault();
      return;
    }
    // Ctrl+C copies those selected that are here, in the order they are listed, as Copy in their menu does.
    if (
      (event.ctrlKey || event.metaKey) &&
      !event.shiftKey &&
      !event.altKey &&
      keyOf(event) === 'c'
    ) {
      const out = outwardOf(files.filter((f) => f.exists && selected.has(f.hash)));
      if (!canCopy(out)) return;
      event.preventDefault();
      void copyFiles(out);
      return;
    }
    switch (event.key) {
      case 'ArrowDown':
        next = Math.min(files.length - 1, current + across);
        break;
      case 'ArrowUp':
        next = current < 0 ? 0 : Math.max(0, current - across);
        break;
      // In the grid, along a row; in the list, nothing.
      case 'ArrowRight':
        if (!grid) return;
        next = Math.min(files.length - 1, current + 1);
        break;
      case 'ArrowLeft':
        if (!grid) return;
        next = current < 0 ? 0 : Math.max(0, current - 1);
        break;
      case 'PageDown':
        next = Math.min(files.length - 1, Math.max(0, current) + page);
        break;
      case 'PageUp':
        next = Math.max(0, current - page);
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = files.length - 1;
        break;
      case 'Enter':
        if (current >= 0) onopen?.(files[current]);
        event.preventDefault();
        return;
      case 'Delete':
        if (selection.length) ondelete?.(files.filter((f) => selected.has(f.hash)));
        event.preventDefault();
        return;
      case 'F2':
        if (selection.length === 1 && current >= 0) onrename?.(files[current]);
        event.preventDefault();
        return;
      case 'Escape':
        if (selection.length > 1 && focused) {
          selection = [focused];
          event.preventDefault();
        }
        return;
      default:
        return;
    }
    event.preventDefault();
    if (next < 0) return;
    if (event.shiftKey && anchor) {
      const a = indexOf(anchor);
      selection = range(a >= 0 ? a : next, next);
    } else {
      selection = [files[next].hash];
      anchor = files[next].hash;
    }
    reveal(next);
  }

  // ---- the row of headings ----

  let heads = $state<HTMLDivElement>();

  /**
   * A heading pressed and perhaps dragged: moved further than a few pixels,
   * it is dragged among the others, and put where it is let go, before the
   * heading whose middle it is left of; else the press sorts by it.
   */
  function onheadpointerdown(event: PointerEvent, id: FileColumn) {
    if (event.button !== 0 || !heads) return;
    const x0 = event.clientX;
    // Where each heading's middle is, measured once, as the drag begins.
    const middles = Array.from(heads.querySelectorAll<HTMLElement>('[data-column]')).map((h) => {
      const r = h.getBoundingClientRect();
      return { id: h.dataset.column as FileColumn, middle: r.left + r.width / 2 };
    });
    let moving = false;
    const before = (x: number): FileColumn | null =>
      middles.find((m) => m.id !== id && x < m.middle)?.id ?? null;
    const move = (e: PointerEvent) => {
      if (!moving && Math.abs(e.clientX - x0) < 5) return;
      moving = true;
      dropBefore = before(e.clientX);
      draggedColumn = id;
    };
    const up = (e: PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      draggedColumn = null;
      dropBefore = null;
      if (moving) oncolumns?.(moved(columns, id, before(e.clientX)));
      else onsort?.(id);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }
  /** The heading being dragged among the others, and the one it would be put before. */
  let draggedColumn = $state<FileColumn | null>(null);
  let dropBefore = $state<FileColumn | null>(null);

  /** The right border of a heading dragged: the column made wider or narrower, given back when let go. */
  function ongrippointerdown(event: PointerEvent, column: ColumnSetting) {
    if (event.button !== 0) return;
    event.stopPropagation();
    event.preventDefault();
    const x0 = event.clientX;
    const from = column.width;
    const move = (e: PointerEvent) => {
      dragging = resized(columns, column.id, from + e.clientX - x0);
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      if (dragging) oncolumns?.(dragging);
      dragging = null;
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  }

  /** The words of a column's heading. */
  const columnName = (id: FileColumn) => t(`files-column-${id}`);

  /** Brings a file into view. */
  export function scrollTo(hash: string) {
    const i = indexOf(hash);
    if (i >= 0) reveal(i);
  }
</script>

<div
  bind:this={viewport}
  class="list"
  class:grid
  role="listbox"
  aria-label={label ?? t('files-all')}
  aria-multiselectable="true"
  aria-activedescendant={focused && visible.some((f) => f.hash === focused)
    ? `${uid}-${focused}`
    : undefined}
  tabindex="0"
  data-file-list
  data-mode={mode}
  style:--side="{side}px"
  style:--tile="{tileHeight}px"
  style:--gap="{GAP}px"
  style:--pad="{PAD}px"
  style:--template={template}
  style:--table="{tableWidth}px"
  onscroll={() => {
    scrollTop = viewport!.scrollTop;
    if (scroll) scroll.top = scrollTop;
  }}
  onfocusin={(e) => {
    // A row that is pressed is not left with the focus: it goes as it is scrolled away, and the keys with it.
    if ((e.target as HTMLElement).getAttribute('role') === 'option')
      viewport?.focus({ preventScroll: true });
  }}
  {onkeydown}
>
  {#if !grid}
    <!-- The row of headings: stays at the top while the lines scroll, and goes sideways with them. -->
    <div
      bind:this={heads}
      class="heads"
      role="row"
      tabindex="-1"
      data-file-heads
      oncontextmenu={(e) => {
        if (!oncolumnsmenu) return;
        e.preventDefault();
        oncolumnsmenu(e);
      }}
    >
      <span class="icon-head"></span>
      {#each shownColumns as column (column.id)}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div
          class="head"
          class:sorted={sort?.key === column.id}
          class:dragged={draggedColumn === column.id}
          class:drop={dropBefore === column.id}
          class:right={column.id === 'size' || column.id === 'added'}
          role="columnheader"
          tabindex="-1"
          aria-sort={sort?.key === column.id
            ? sort.descending
              ? 'descending'
              : 'ascending'
            : undefined}
          data-column={column.id}
          onpointerdown={(e) => onheadpointerdown(e, column.id)}
        >
          <span class="truncate">{columnName(column.id)}</span>
          {#if sort?.key === column.id}
            {#if sort.descending}<ArrowDown size={12} />{:else}<ArrowUp size={12} />{/if}
          {/if}
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <span
            class="grip"
            data-column-grip={column.id}
            onpointerdown={(e) => ongrippointerdown(e, column)}
            ondblclick={(e) => {
              e.stopPropagation();
              oncolumns?.(resized(columns, column.id, WIDTHS[column.id].width));
            }}
          ></span>
        </div>
      {/each}
      {#if draggedColumn && !dropBefore}<span class="drop-end"></span>{/if}
    </div>
  {/if}
  <div class="sizer" style:height="{rows * rowHeight + (grid ? 2 * PAD : 0)}px">
    <div
      class="window"
      style:transform="translateY({firstRow * rowHeight}px)"
      style:grid-template-columns={grid ? `repeat(${across}, var(--side))` : undefined}
    >
      {#each visible as file (file.hash)}
        {@const Icon = KIND_ICONS[file.kind]}
        {@const where = used(file)}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <div
          id="{uid}-{file.hash}"
          class="item"
          class:selected={selected.has(file.hash)}
          class:missing={!file.exists}
          role="option"
          tabindex="-1"
          aria-selected={selected.has(file.hash)}
          data-hash={file.hash}
          data-kind={file.kind}
          style:height={grid ? undefined : `${ROW}px`}
          title={grid ? file.name : undefined}
          onpointerdown={(e) => onpointerdown(e, file)}
          ondblclick={() => onopen?.(file)}
          oncontextmenu={(e) => oncontextmenu(e, file)}
        >
          {#if grid}
            <span class="frame">
              {#if file.exists && (file.kind === 'picture' || file.kind === 'pdf')}
                <Thumb hash={file.hash} extension={fileEnding(file.path)} small alt="" />
              {:else}
                <span class="kind" title={kindWords(file.kind)}
                  ><Icon size={Math.round(side / 3)} strokeWidth={1.2} /></span
                >
              {/if}
              {#if !where.none}<span class="used-mark" title={where.words}></span>{/if}
            </span>
            <span class="name truncate">{fileLabel(file).name}</span>
            {#if folders}<span class="folder truncate">{folderName(file)}</span>{/if}
          {:else}
            <span class="icon" title={kindWords(file.kind)}
              ><Icon size={16} strokeWidth={1.6} /></span
            >
            {#each shownColumns as column (column.id)}
              {#if column.id === 'folder'}
                <span class="cell folder truncate" data-cell="folder">{folderName(file)}</span>
              {:else if column.id === 'name'}
                <span class="cell name truncate" data-cell="name" title={file.name}
                  >{file.name}</span
                >
              {:else if column.id === 'size'}
                <span class="cell size" data-cell="size"
                  >{file.exists ? fileSize(file.size) : t('files-missing')}</span
                >
              {:else if column.id === 'reference'}
                {@const entry = entryOf(file)}
                {@const more = file.references.length > 1 ? ` +${file.references.length - 1}` : ''}
                {#if entry}
                  <span
                    class="cell reference truncate"
                    data-cell="reference"
                    data-short={used(file).words}
                    data-written=""
                    title={referencesWhole(file)}>{@html entry.html}{more}</span
                  >
                {:else}
                  {@const where = used(file)}
                  <span
                    class="cell reference truncate"
                    class:none={where.none}
                    data-cell="reference"
                    title={file.references.length ? referencesWhole(file) : undefined}
                    >{where.words}</span
                  >
                {/if}
              {:else if column.id === 'added'}
                <span class="cell added" data-cell="added">{added(file)}</span>
              {:else}
                <span class="cell kind-words truncate" data-cell="kind">{kindWords(file.kind)}</span
                >
              {/if}
            {/each}
          {/if}
        </div>
      {/each}
    </div>
  </div>
</div>

<style>
  .list {
    height: 100%;
    overflow: auto;
    outline: none;
  }
  .list:not(.grid) .sizer,
  .list:not(.grid) .heads {
    min-width: var(--table);
  }
  .sizer {
    position: relative;
  }
  .window {
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
  }
  /* The row of headings, and the lines under it, on one template of columns. */
  .heads {
    position: sticky;
    top: 0;
    z-index: 1;
    display: grid;
    grid-template-columns: var(--template);
    column-gap: 10px;
    align-items: stretch;
    height: 30px;
    padding: 0 14px 0 16px;
    border-bottom: 1px solid var(--line);
    background: var(--paper);
    color: var(--ink-3);
    font-size: var(--text-xs);
    user-select: none;
  }
  .head {
    position: relative;
    display: flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
    cursor: default;
  }
  .head.right {
    justify-content: flex-end;
  }
  .head:hover {
    color: var(--ink);
  }
  .head.sorted {
    color: var(--ink);
    font-weight: 550;
  }
  .head.dragged {
    opacity: 0.5;
  }
  /* Where a heading dragged would be put: before this one, or at the end. */
  .head.drop::before,
  .drop-end {
    content: '';
    position: absolute;
    top: 6px;
    bottom: 6px;
    left: -6px;
    width: 2px;
    border-radius: 1px;
    background: var(--accent);
  }
  .drop-end {
    position: relative;
    left: 0;
  }
  .grip {
    position: absolute;
    top: 4px;
    bottom: 4px;
    right: -8px;
    width: 6px;
    border-right: 1px solid var(--line);
    cursor: col-resize;
  }
  .grip:hover {
    border-right: 2px solid var(--accent);
  }
  .item {
    display: grid;
    grid-template-columns: var(--template);
    column-gap: 10px;
    align-items: center;
    padding: 0 14px 0 16px;
    border-bottom: 1px solid color-mix(in srgb, var(--line) 60%, transparent);
    color: var(--ink);
    cursor: default;
  }
  .item:hover:not(.selected) {
    background: var(--paper-hover);
  }
  .item.selected {
    background: var(--accent-soft);
  }
  /* The focus is seen at what is selected; where nothing in view is, on the list. */
  .list:focus-visible:not(:has(.item.selected)) {
    outline: 2px solid var(--focus-ring);
    outline-offset: -2px;
  }
  .list:focus-visible .item.selected {
    box-shadow: inset 2px 0 0 var(--accent);
  }
  .icon {
    display: inline-flex;
    color: var(--ink-3);
  }
  .selected .icon {
    color: var(--accent);
  }
  .cell {
    min-width: 0;
  }
  .reference {
    color: var(--ink-2);
    font-family: var(--font-text);
  }
  .reference.none {
    color: var(--ink-4);
    font-family: inherit;
    font-size: var(--text-sm);
    font-style: italic;
  }
  .size,
  .added {
    text-align: right;
    color: var(--ink-3);
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
  }
  .missing .name {
    color: var(--ink-3);
    text-decoration: line-through;
  }
  .folder,
  .kind-words {
    color: var(--ink-3);
    font-size: var(--text-xs);
  }

  /* The grid: tiles of the thumbnail and its name, a row at a time. */
  .grid .window {
    display: grid;
    gap: var(--gap);
    padding: var(--pad);
    justify-content: start;
  }
  .grid .item {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 4px;
    width: var(--side);
    height: var(--tile);
    padding: 0;
    border: none;
    border-radius: var(--radius-m);
  }
  .grid .item.selected {
    background: none;
  }
  .grid .item:hover:not(.selected) {
    background: none;
  }
  .frame {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--side);
    height: var(--side);
    flex: none;
    border-radius: var(--radius-m);
    background: var(--paper-sunken);
    overflow: hidden;
  }
  .grid .item:hover .frame {
    box-shadow: 0 0 0 1px var(--line-strong);
  }
  .grid .item.selected .frame {
    box-shadow: 0 0 0 2px var(--accent);
  }
  .kind {
    display: inline-flex;
    color: var(--ink-4);
  }
  /* A file that is used, by a reference or as a figure. */
  .used-mark {
    position: absolute;
    right: 6px;
    bottom: 6px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--accent);
    box-shadow: 0 0 0 2px var(--paper);
  }
  .grid .name {
    flex: none;
    padding: 0 2px;
    font-size: var(--text-sm);
    text-align: center;
  }
  .grid .item.selected .name {
    color: var(--accent-strong);
    font-weight: 550;
  }
  .grid .folder {
    flex: none;
    padding: 0 2px;
    text-align: center;
  }
</style>
