<script lang="ts">
  /**
   * An element with nothing under it, as a card on a surface (record 0143):
   * its name, and the beginning of its text, or its first picture where it
   * begins with one. Measured with the others of the surface, together.
   */
  import Thumb from '$lib/files/Thumb.svelte';
  import { t } from '$lib/i18n';
  import type { Measuring } from '$lib/project/diagram/measuring';
  import type { Project } from '$lib/project/model/project.svelte';
  import { blocksText } from '$lib/project/model/text';
  import type { Point } from './layout';

  interface Props {
    project: Project;
    id: string;
    at: Point;
    width: number;
    selected: boolean;
    /** Moved by this much while it is dragged. */
    shift: Point | null;
    inColumn: boolean;
    measuring: Measuring;
    onpointerdown: (event: PointerEvent, id: string) => void;
    ondblclick: (id: string) => void;
    oncontextmenu: (event: MouseEvent, id: string) => void;
  }

  let {
    project,
    id,
    at,
    width,
    selected,
    shift,
    inColumn,
    measuring,
    onpointerdown,
    ondblclick,
    oncontextmenu,
  }: Props = $props();

  let card = $state<HTMLDivElement>();
  const node = $derived(project.node(id));
  /** The first picture, where the text begins with one. */
  const picture = $derived.by(() => {
    const first = node?.set[0];
    return first?.kind === 'figure' && first.file && node?.words === 0
      ? { hash: first.file, extension: first.extension ?? '' }
      : null;
  });
  /** The beginning of the text: no more is drawn than a card shows. */
  const words = $derived.by(() => {
    void node;
    if (picture) return '';
    const text = blocksText(project.blocksOf(id)).replace(/\s+/g, ' ').trim();
    return text.length > 280 ? `${text.slice(0, 279)}…` : text;
  });

  $effect(() => {
    if (!card) return;
    return measuring.watch(id, card);
  });
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  bind:this={card}
  class="card"
  class:selected
  class:in-column={inColumn}
  class:moving={!!shift}
  data-card={id}
  style:width="{width}px"
  style:transform="translate({at.x + (shift?.x ?? 0)}px, {at.y + (shift?.y ?? 0)}px)"
  onpointerdown={(e) => onpointerdown(e, id)}
  ondblclick={() => ondblclick(id)}
  oncontextmenu={(e) => oncontextmenu(e, id)}
>
  <div class="name" class:untitled={!node?.title}>{node?.title || t('project-untitled')}</div>
  {#if picture}
    <div class="picture"><Thumb hash={picture.hash} extension={picture.extension} whole /></div>
  {:else if words}
    <div class="words">{words}</div>
  {/if}
</div>

<style>
  .card {
    position: absolute;
    left: 0;
    top: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 8px 10px 10px;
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
  .card.in-column {
    box-shadow: none;
  }
  .card.selected {
    border-color: var(--accent);
    box-shadow: 0 0 0 2px var(--accent-soft);
  }
  .card.moving {
    opacity: 0.85;
    z-index: 2;
    box-shadow: var(--shadow-2);
  }
  .name {
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  .name.untitled {
    color: var(--ink-4);
    font-weight: 400;
  }
  .words {
    display: -webkit-box;
    -webkit-line-clamp: 5;
    line-clamp: 5;
    -webkit-box-orient: vertical;
    overflow: hidden;
    color: var(--ink-2);
    font-size: var(--text-sm);
    line-height: 1.35;
  }
  .picture {
    max-height: 140px;
    overflow: hidden;
  }
</style>
