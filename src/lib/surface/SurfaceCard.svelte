<script lang="ts">
  /**
   * An element with nothing under it, as a card on a surface
   * (`docs/plans/the-surface-anew-with-stacks-and-folders.md`, part 2): its
   * name on one line, then the beginning of its text, cut where the card ends;
   * or its picture, shown whole, never cropped; at its foot, on one line,
   * where it is kept (`docs/plans/the-surface-without-frames.md`). It has a definite size, the
   * usual or the one the writer gave it, and is never measured: a card that
   * is a picture is as high as its picture is at its width, and the picture
   * fills it, so that it holds the picture and nothing more (`layout.ts`;
   * how large the picture is of itself it tells once it is shown,
   * `shapes.svelte.ts`). Chosen, its edges and corner make it larger or
   * smaller (a picture by its proportions), two presses on them give back
   * the usual, and where it is the one chosen the handle at its foot draws an
   * association. What a press means is the surface's (`SurfaceView.svelte`).
   */
  import { t } from '$lib/i18n';
  import Thumb from '$lib/files/Thumb.svelte';
  import { piecesOf } from '$lib/notebook/model/pieces';
  import type { Project } from '$lib/project/model/project.svelte';
  import CardPieces from './CardPieces.svelte';
  import type { CardEdge } from './geometry';
  import type { Point } from './layout';
  import { pictureShown } from './shapes.svelte';

  interface Props {
    project: Project;
    id: string;
    at: Point;
    width: number;
    height: number;
    /** Where it is kept, at its foot; none for nothing. */
    kept?: string | null;
    /** Drawn faint: it is not kept in the folder chosen. */
    faint?: boolean;
    selected?: boolean;
    /** Something dragged would make a stack of it and this card. */
    lit?: boolean;
    /** It is being dragged: it stays, faint, while a copy follows the pointer. */
    left?: boolean;
    /** It is the copy that follows the pointer. */
    ghost?: boolean;
    /** The handle that draws an association is shown. */
    handle?: boolean;
    onpress?: (event: PointerEvent, id: string) => void;
    onopen?: (id: string) => void;
    onmenu?: (event: MouseEvent, id: string) => void;
    onresize?: (event: PointerEvent, id: string, edge: CardEdge) => void;
    onusual?: (id: string, edge: CardEdge) => void;
    onlinkstart?: (event: PointerEvent, id: string) => void;
  }

  let {
    project,
    id,
    at,
    width,
    height,
    kept = null,
    faint = false,
    selected = false,
    lit = false,
    left = false,
    ghost = false,
    handle = false,
    onpress,
    onopen,
    onmenu,
    onresize,
    onusual,
    onlinkstart,
  }: Props = $props();

  let card = $state<HTMLDivElement>();
  const node = $derived(project.node(id));
  /** The pieces of its text, read anew when the element is. */
  const pieces = $derived.by(() => {
    void node;
    return piecesOf(project.fragment(id, 'body'));
  });
  const name = $derived(node?.title ?? '');
  /** The picture it is, where its text is one picture and nothing else. */
  const picture = $derived(pieces.length === 1 && pieces[0].kind === 'figure' ? pieces[0] : null);
  const empty = $derived(!name && !pieces.length);

  // How large its picture is of itself, told once it is shown.
  $effect(() => {
    if (!card || !picture || ghost) return;
    const el = card;
    const hash = picture.hash;
    const tell = () => {
      const img = el.querySelector('img');
      if (img?.naturalWidth && img.naturalHeight)
        pictureShown(hash, img.naturalWidth, img.naturalHeight);
    };
    tell();
    el.addEventListener('load', tell, true);
    return () => el.removeEventListener('load', tell, true);
  });

  const EDGES: [CardEdge, string][] = [
    ['right', 'edge'],
    ['bottom', 'edge-bottom'],
    ['corner', 'corner'],
  ];
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
<div
  bind:this={card}
  class="card"
  class:selected
  class:lit
  class:left
  class:ghost
  class:faint
  role="option"
  aria-selected={selected}
  aria-label={name || t('project-untitled')}
  data-card={ghost ? undefined : id}
  data-ghost={ghost ? id : undefined}
  style:transform="translate({at.x}px, {at.y}px)"
  style:width="{width}px"
  style:height="{height}px"
  onpointerdown={(e) => onpress?.(e, id)}
  oncontextmenu={(e) => {
    e.preventDefault();
    e.stopPropagation();
    onmenu?.(e, id);
  }}
  ondblclick={(e) => {
    e.stopPropagation();
    onopen?.(id);
  }}
>
  {#if node && !node.seen}<span class="unseen" title={t('surface-unseen')} data-unseen></span>{/if}
  {#if name}
    <div class="name">{name}</div>
  {/if}
  {#if picture}
    <div class="picture" data-card-picture>
      <Thumb hash={picture.hash} extension={picture.extension} alt={name} fill />
    </div>
  {:else}
    <div class="frame">
      {#if empty}
        <div class="empty">{t('surface-empty-card')}</div>
      {:else}
        <CardPieces {pieces} wide />
      {/if}
    </div>
  {/if}
  {#if kept}<div class="kept" data-kept>{kept}</div>{/if}
  {#if selected && !ghost && onresize}
    {#each EDGES as [edge, which] (edge)}
      <span
        class={which}
        role="presentation"
        data-card-edge={edge === 'right' ? '' : undefined}
        data-card-edge-bottom={edge === 'bottom' ? '' : undefined}
        data-card-corner={edge === 'corner' ? '' : undefined}
        onpointerdown={(e) => {
          e.stopPropagation();
          onresize(e, id, edge);
        }}
        ondblclick={(e) => {
          e.stopPropagation();
          onusual?.(id, edge);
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
        onlinkstart?.(e, id);
      }}
    ></span>
  {/if}
</div>

<style>
  .card {
    position: absolute;
    left: 0;
    top: 0;
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    border: 1px solid var(--line);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    box-shadow: var(--shadow-1);
    color: var(--ink);
    user-select: none;
    cursor: default;
  }
  .card:hover {
    border-color: var(--line-strong);
  }
  /* An element taken in and not yet looked at: a dot at the corner of its card. */
  .unseen {
    position: absolute;
    top: -5px;
    left: -5px;
    width: 11px;
    height: 11px;
    border: 2px solid var(--paper-raised);
    border-radius: 50%;
    background: var(--accent);
  }
  .card.selected {
    border-color: var(--accent);
    box-shadow:
      0 0 0 1px var(--accent),
      var(--shadow-1);
  }
  /* What is dragged would make a stack of it: drawn as the edges of a pile. */
  .card.lit {
    border-color: var(--gold);
    box-shadow:
      0 0 0 2px var(--gold),
      4px 4px 0 1px var(--paper-raised),
      4px 4px 0 2px var(--gold);
  }
  .card.left {
    opacity: 0.35;
  }
  .card.faint {
    opacity: 0.4;
  }
  .card.ghost {
    z-index: 8;
    opacity: 0.85;
    box-shadow: var(--shadow-2);
    pointer-events: none;
  }
  .name {
    flex: none;
    height: 26px;
    box-sizing: border-box;
    padding: 4px 10px 0;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .frame {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    border-radius: 0 0 var(--radius-m) var(--radius-m);
  }
  /* Where the card ends, the text fades: drawn always, so that nothing is measured. */
  .frame::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 28px;
    background: linear-gradient(transparent, var(--paper-raised));
    pointer-events: none;
  }
  .picture {
    flex: 1;
    min-height: 0;
    padding: 4px;
  }
  .kept {
    flex: none;
    height: 20px;
    box-sizing: border-box;
    padding: 2px 10px 0;
    border-top: 1px solid var(--line);
    font-size: 11px;
    color: var(--ink-3);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .empty {
    padding: 4px 10px 10px;
    font-style: italic;
    color: var(--ink-4);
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
