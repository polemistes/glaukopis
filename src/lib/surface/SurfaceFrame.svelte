<script lang="ts">
  /**
   * A folder of Snippets as a frame on the one surface of Snippets
   * (`docs/plans/the-surface-anew-with-stacks-and-folders.md`, part 3): its
   * name at its head, and inside it its cards and stacks, which the surface
   * draws over it where they lie. Moved by its head, with all that is in it;
   * sized at its edges, never smaller than what it holds (`layout.ts`). The
   * menu of its head is the folder's. Marked where it is the folder that
   * receives, as its row in the list at the left is.
   */
  import Folder from '@lucide/svelte/icons/folder';
  import Inbox from '@lucide/svelte/icons/inbox';
  import type { CardEdge } from './geometry';
  import type { Point } from './layout';

  interface Props {
    id: string;
    name: string;
    at: Point;
    width: number;
    height: number;
    /** It is the folder that receives what is collected. */
    marked?: boolean;
    /** It was brought into view from the list. */
    shown?: boolean;
    onheadpress?: (event: PointerEvent, id: string) => void;
    onmenu?: (event: MouseEvent, id: string) => void;
    onresize?: (event: PointerEvent, id: string, edge: CardEdge) => void;
  }

  let {
    id,
    name,
    at,
    width,
    height,
    marked = false,
    shown = false,
    onheadpress,
    onmenu,
    onresize,
  }: Props = $props();

  const EDGES: [CardEdge, string][] = [
    ['right', 'edge'],
    ['bottom', 'edge-bottom'],
    ['corner', 'corner'],
  ];
</script>

<div
  class="frame"
  class:marked
  class:shown
  data-frame={id}
  style:transform="translate({at.x}px, {at.y}px)"
  style:width="{width}px"
  style:height="{height}px"
>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="head"
    data-frame-head={id}
    onpointerdown={(e) => onheadpress?.(e, id)}
    oncontextmenu={(e) => {
      e.preventDefault();
      e.stopPropagation();
      onmenu?.(e, id);
    }}
  >
    {#if marked}<Inbox size={15} data-frame-receives />{:else}<Folder size={15} />{/if}
    <span class="name">{name}</span>
  </div>
  {#if onresize}
    {#each EDGES as [edge, which] (edge)}
      <span
        class={which}
        role="presentation"
        data-frame-edge={edge}
        onpointerdown={(e) => {
          e.stopPropagation();
          onresize(e, id, edge);
        }}
      ></span>
    {/each}
  {/if}
</div>

<style>
  .frame {
    position: absolute;
    left: 0;
    top: 0;
    box-sizing: border-box;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-l, 10px);
    background: color-mix(in srgb, var(--paper) 70%, transparent);
  }
  .frame.marked .head {
    color: var(--accent);
  }
  .frame.shown {
    border-color: var(--accent);
    box-shadow: 0 0 0 1px var(--accent);
  }
  .head {
    display: flex;
    align-items: center;
    gap: 7px;
    height: 34px;
    box-sizing: border-box;
    padding: 0 12px;
    border-bottom: 1px solid var(--line);
    border-radius: var(--radius-l, 10px) var(--radius-l, 10px) 0 0;
    background: var(--paper-sunken);
    color: var(--ink-2);
    cursor: grab;
    user-select: none;
  }
  .name {
    min-width: 0;
    font-weight: 600;
    color: var(--ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .edge {
    position: absolute;
    top: 34px;
    right: -5px;
    bottom: 10px;
    width: 10px;
    cursor: ew-resize;
  }
  .edge-bottom {
    position: absolute;
    left: 0;
    right: 10px;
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
</style>
