<script lang="ts">
  /**
   * A stack on a surface (`docs/plans/the-surface-anew-with-stacks-and-folders.md`,
   * part 2, and `docs/plans/the-surface-without-frames.md`): an element with
   * elements under it, one thing of a card's size with a look of its own: a
   * head with its name, where it is kept under it, and how many it holds at
   * every depth, the edges of a pile drawn behind it, and under the head one
   * line for each thing in it, in the order of the tree (a small picture
   * where it is one, its name or its first words; a stack in it a line with
   * its count), also for what of it lies on the surface itself, which is
   * marked. The lines scroll inside, drawn by `FixedRows`, which draws only
   * those in view: a stack of a thousand costs what one of ten does. The
   * wheel scrolls it only where it is chosen; the bar at its edge is always
   * dragged.
   *
   * The pile of what is not placed is drawn by it too (`pile`), with the
   * surface's own name for it and *Spread out* in its head, and nothing to
   * open, size or link.
   */
  import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import Layers from '@lucide/svelte/icons/layers';
  import { languages, t } from '$lib/i18n';
  import Thumb from '$lib/files/Thumb.svelte';
  import { beginsOf, firstFileName, piecesOf, pictureOf } from '$lib/notebook/model/pieces';
  import type { Project } from '$lib/project/model/project.svelte';
  import FixedRows from '$lib/ui/FixedRows.svelte';
  import { countUnder, LINE, type Point } from './layout';
  import type { CardEdge } from './geometry';

  interface Props {
    project: Project;
    /** The element it is; none for the pile. */
    id: string | null;
    name: string;
    /** Where it is kept, in its head under its name; none for nothing. */
    kept?: string | null;
    /** Drawn faint: it is not kept in the folder chosen. */
    faint?: boolean;
    /** What lies on the surface itself, whose lines are marked. */
    lyingOut?: { has(id: string): boolean };
    /** How many it holds, at every depth. */
    count: number;
    holds: readonly string[];
    at: Point;
    width: number;
    height: number;
    /** It is the pile of what is not placed. */
    pile?: boolean;
    /** What a stack without a name is called, in a line. */
    nameless?: string;
    selected?: boolean;
    /** It takes the wheel: it, or one of its lines, is chosen. */
    wheel?: boolean;
    /** What among its lines is chosen. */
    chosen?: ReadonlySet<string>;
    /** It is being dragged: it stays, faint, while a copy follows the pointer. */
    left?: boolean;
    ghost?: boolean;
    /** Lit: something dragged would go onto it (the pile). */
    lit?: boolean;
    /** The place where a line is drawn, where something dragged would go in; none for none. */
    dropLine?: number | null;
    /** The handle that draws an association is shown. */
    handle?: boolean;
    /** Its lines are faint where they are being dragged. */
    dragging?: ReadonlySet<string>;
    /** A press on the stack itself (its head, its edges of a pile). */
    onpress?: (event: PointerEvent) => void;
    /** A press on a line. */
    onlinepress?: (event: PointerEvent, id: string) => void;
    /** Two presses on a line. */
    onlineopen?: (id: string) => void;
    /** Two presses on its head. */
    onopen?: () => void;
    onmenu?: (event: MouseEvent) => void;
    onlinemenu?: (event: MouseEvent, id: string) => void;
    onresize?: (event: PointerEvent, edge: CardEdge) => void;
    onusual?: (edge: CardEdge) => void;
    onlinkstart?: (event: PointerEvent) => void;
    /** *Spread out*, in the head of the pile. */
    onspread?: () => void;
    /** How far its lines are scrolled, told as they are. */
    onscroll?: (top: number) => void;
  }

  let {
    project,
    id,
    name,
    kept = null,
    faint = false,
    lyingOut,
    count,
    holds,
    at,
    width,
    height,
    pile = false,
    nameless,
    selected = false,
    wheel = false,
    chosen,
    left = false,
    ghost = false,
    lit = false,
    dropLine = null,
    handle = false,
    dragging,
    onpress,
    onlinepress,
    onlineopen,
    onopen,
    onmenu,
    onlinemenu,
    onresize,
    onusual,
    onlinkstart,
    onspread,
    onscroll,
  }: Props = $props();

  let rows = $state<HTMLDivElement>();
  const number = (n: number) => n.toLocaleString(languages.current);

  /** What a line shows of an element: a stack's count, a picture, its name or its first words. */
  function lineOf(lineId: string) {
    const node = project.node(lineId);
    const under = project.tree().children.get(lineId) ?? [];
    if (under.length)
      return {
        stack: true,
        count: countUnder((x) => project.tree().children.get(x) ?? [], lineId),
        picture: null,
        words: node?.title ?? '',
      };
    const pieces = piecesOf(project.fragment(lineId, 'body'));
    return {
      stack: false,
      count: 0,
      picture: pictureOf(pieces),
      words: node?.title || beginsOf(pieces) || firstFileName(pieces),
    };
  }

  // How far the lines are scrolled, told so that the place between two lines is found under the pointer.
  $effect(() => {
    if (!rows || !onscroll) return;
    const el = rows;
    const told = () => onscroll(el.scrollTop);
    el.addEventListener('scroll', told, { passive: true });
    return () => el.removeEventListener('scroll', told);
  });

  const EDGES: [CardEdge, string][] = [
    ['right', 'edge'],
    ['bottom', 'edge-bottom'],
    ['corner', 'corner'],
  ];
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
<div
  class="stack"
  class:pile
  class:selected
  class:wheel
  class:left
  class:ghost
  class:lit
  class:faint
  role="option"
  aria-selected={selected}
  aria-label={name}
  data-stack={ghost || pile ? undefined : id}
  data-pile={pile && !ghost ? '' : undefined}
  data-ghost={ghost ? (id ?? '') : undefined}
  style:transform="translate({at.x}px, {at.y}px)"
  style:width="{width}px"
  style:height="{height}px"
  onpointerdown={(e) => onpress?.(e)}
  oncontextmenu={(e) => {
    e.preventDefault();
    e.stopPropagation();
    onmenu?.(e);
  }}
>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="head"
    data-stack-head
    ondblclick={(e) => {
      e.stopPropagation();
      onopen?.();
    }}
  >
    {#if !pile}<Layers size={14} />{/if}
    <span class="said">
      <span class="name">{name}</span>
      {#if kept}<span class="kept" data-kept>{kept}</span>{/if}
    </span>
    <span class="count" data-stack-count>{number(count)}</span>
    {#if pile && onspread}
      <button
        type="button"
        class="spread"
        data-spread-out
        onpointerdown={(e) => e.stopPropagation()}
        onclick={(e) => {
          e.stopPropagation();
          onspread();
        }}>{t('surface-spread-out')}</button
      >
    {:else if !pile && onmenu}
      <button
        type="button"
        class="menu"
        aria-label={t('surface-menu')}
        onpointerdown={(e) => e.stopPropagation()}
        onclick={(e) => {
          e.stopPropagation();
          onmenu(e);
        }}><Ellipsis size={14} /></button
      >
    {/if}
  </div>
  <!-- A press on the bar at its edge scrolls it, and is the stack's no more. -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="lines"
    onpointerdown={(e) => {
      if (rows && e.target === rows && e.offsetX >= rows.clientWidth) e.stopPropagation();
    }}
  >
    <FixedRows
      bind:element={rows}
      items={holds}
      rowHeight={LINE}
      key={(x) => x}
      line={dropLine}
      overscan={4}
      data-stack-rows={id ?? ''}
    >
      {#snippet row(lineId, index)}
        {@const line = lineOf(lineId)}
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
        <div
          class="line"
          class:chosen={chosen?.has(lineId)}
          class:faint={dragging?.has(lineId)}
          class:out={lyingOut?.has(lineId)}
          role="option"
          aria-selected={chosen?.has(lineId) ?? false}
          data-stack-line={lineId}
          data-line-index={index}
          data-lies-out={lyingOut?.has(lineId) ? '' : undefined}
          onpointerdown={(e) => {
            if (!ghost) onlinepress?.(e, lineId);
          }}
          ondblclick={(e) => {
            e.stopPropagation();
            onlineopen?.(lineId);
          }}
          oncontextmenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onlinemenu?.(e, lineId);
          }}
        >
          {#if line.stack}
            <Layers size={13} />
          {:else if line.picture}
            <span class="small"
              ><Thumb hash={line.picture.hash} extension={line.picture.extension} small /></span
            >
          {/if}
          <span class="words"
            >{line.words || (line.stack && nameless) || t('project-untitled')}</span
          >
          {#if line.stack}<span class="count">{number(line.count)}</span>{/if}
          {#if lyingOut?.has(lineId)}<ArrowUpRight size={13} aria-hidden="true" />{/if}
        </div>
      {/snippet}
    </FixedRows>
  </div>
  {#if selected && !ghost && !pile && onresize}
    {#each EDGES as [edge, which] (edge)}
      <span
        class={which}
        role="presentation"
        data-card-edge={edge === 'right' ? '' : undefined}
        data-card-edge-bottom={edge === 'bottom' ? '' : undefined}
        data-card-corner={edge === 'corner' ? '' : undefined}
        onpointerdown={(e) => {
          e.stopPropagation();
          onresize(e, edge);
        }}
        ondblclick={(e) => {
          e.stopPropagation();
          onusual?.(edge);
        }}
      ></span>
    {/each}
  {/if}
  {#if handle && !ghost}
    <span
      class="link-handle"
      role="presentation"
      title={t('surface-link-handle')}
      data-link-handle
      onpointerdown={(e) => {
        e.stopPropagation();
        onlinkstart?.(e);
      }}
    ></span>
  {/if}
</div>

<style>
  .stack {
    position: absolute;
    left: 0;
    top: 0;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    /* The edges of a pile, behind it. */
    box-shadow:
      3px 3px 0 -1px var(--paper-raised),
      3px 3px 0 0 var(--line-strong),
      6px 6px 0 -1px var(--paper-raised),
      6px 6px 0 0 var(--line),
      var(--shadow-1);
    color: var(--ink);
    user-select: none;
    cursor: default;
  }
  .stack.pile {
    border-style: dashed;
    background: var(--paper);
    box-shadow: none;
  }
  .stack.selected {
    border-color: var(--accent);
    box-shadow:
      0 0 0 1px var(--accent),
      3px 3px 0 -1px var(--paper-raised),
      3px 3px 0 0 var(--accent),
      6px 6px 0 -1px var(--paper-raised),
      6px 6px 0 0 var(--line);
  }
  .stack.lit {
    border-color: var(--gold);
    box-shadow: 0 0 0 2px var(--gold);
  }
  .stack.left {
    opacity: 0.35;
  }
  .stack.faint {
    opacity: 0.4;
  }
  .stack.ghost {
    z-index: 8;
    opacity: 0.85;
    pointer-events: none;
  }
  .head {
    flex: none;
    display: flex;
    align-items: center;
    gap: 6px;
    height: 40px;
    box-sizing: border-box;
    padding: 0 6px 0 10px;
    border-bottom: 1px solid var(--line);
    color: var(--ink-2);
  }
  .said {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    line-height: 1.2;
  }
  .name,
  .kept {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .name {
    font-weight: 600;
    color: var(--ink);
  }
  .kept {
    font-size: 11px;
    color: var(--ink-3);
  }
  .count {
    flex: none;
    padding: 0 6px;
    border-radius: 9px;
    background: var(--paper-sunken);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    color: var(--ink-3);
  }
  .menu,
  .spread {
    flex: none;
    border: none;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  .menu {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
  }
  .spread {
    padding: 3px 8px;
    font: inherit;
    font-size: 12px;
    color: var(--accent);
  }
  .menu:hover,
  .spread:hover {
    background: var(--paper-hover);
  }
  .lines {
    flex: 1;
    min-height: 0;
  }
  .line {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    box-sizing: border-box;
    padding: 0 10px;
    font-size: 13px;
    color: var(--ink-2);
  }
  .line:hover {
    background: var(--paper-hover);
  }
  .line.chosen {
    background: var(--selection);
    color: var(--ink);
  }
  .line.faint {
    opacity: 0.35;
  }
  /* Its snippet lies on the surface itself. */
  .line.out {
    color: var(--ink-3);
  }
  .small {
    flex: none;
    width: 22px;
    height: 22px;
  }
  .words {
    flex: 1;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .edge {
    position: absolute;
    top: 0;
    right: -5px;
    bottom: 8px;
    width: 10px;
    cursor: ew-resize;
  }
  .edge-bottom {
    position: absolute;
    left: 0;
    right: 8px;
    bottom: -5px;
    height: 10px;
    cursor: ns-resize;
  }
  .corner {
    position: absolute;
    right: -6px;
    bottom: -6px;
    width: 16px;
    height: 16px;
    cursor: nwse-resize;
  }
  .link-handle {
    position: absolute;
    bottom: -7px;
    left: 50%;
    width: 13px;
    height: 13px;
    margin-left: -6.5px;
    border-radius: 50%;
    border: 2px solid var(--paper-raised);
    background: var(--gold);
    cursor: crosshair;
  }
  .link-handle:hover {
    transform: scale(1.3);
  }
</style>
