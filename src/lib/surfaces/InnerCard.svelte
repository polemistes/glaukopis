<script lang="ts">
  /**
   * A card inside another on a surface of cards
   * (`docs/plans/the-inbox-and-surfaces.md`, stage 2): an element that
   * stands under the one whose card it is in, at the place the layout gave
   * it in what scrolls (`model/inside.ts`). Collapsed it shows its name, how its
   * text begins and how many it holds; expanded, all of its text, and where
   * it holds elements it is a frame over which their cards are drawn, a
   * little narrower. It is as high as what it shows and never scrolls by
   * itself: what it shows is measured once it is drawn (`measured.svelte.ts`).
   * It is dragged as any card: collapsed by all of it, expanded by its head,
   * so that the text can be marked. What a press means is the surface's.
   */
  import { t } from '$lib/i18n';
  import type { Project } from '$lib/project/model/project.svelte';
  import { shapeOf } from './model/shapes.svelte';
  import CardHead from './CardHead.svelte';
  import CardPicture from './CardPicture.svelte';
  import CardText from './CardText.svelte';
  import { countUnder } from './model/cards';
  import { BEGINS, HEAD, measureKey, pictureHeight, type InsideBox } from './model/inside';
  import type { Heights } from './measured.svelte';
  import { saysOf } from './model/source';

  interface Props {
    project: Project;
    box: InsideBox;
    heights: Heights;
    selected?: boolean;
    /** Something dragged would go into it. */
    lit?: boolean;
    /** It is being dragged, or stands under what is: it stays, faint. */
    left?: boolean;
    /** Its name is being written. */
    renaming?: boolean;
    /** A press on it; `drags` where the press is one it is dragged by. */
    onpress?: (event: PointerEvent, id: string, drags: boolean) => void;
    onmenu?: (event: MouseEvent, id: string) => void;
    ontoggle?: (id: string) => void;
    onname?: (id: string) => void;
    onrenamed?: (id: string, name: string | null) => void;
  }

  let {
    project,
    box,
    heights,
    selected = false,
    lit = false,
    left = false,
    renaming = false,
    onpress,
    onmenu,
    ontoggle,
    onname,
    onrenamed,
  }: Props = $props();

  const id = $derived(box.id);
  const node = $derived(project.node(id));
  const name = $derived(node?.title ?? '');
  const says = $derived(saysOf(project, id));
  const picture = $derived(!!says.picture);
  const count = $derived.by(() => {
    if (!box.holds) return 0;
    const tree = project.tree();
    return countUnder((x) => tree.children.get(x) ?? [], id);
  });
  const expandable = $derived(box.holds > 0 || (says.words > 0 && !picture));
  /** What is measured of it: nothing of a picture, whose height its shape gives. */
  const key = $derived(picture ? null : measureKey(id, box.expanded ? 'whole' : 'collapsed'));
  /** Whether its text is cut where the card ends: then it fades there. */
  const cut = $derived.by(() => {
    void heights.version;
    return !box.expanded && !!key && (heights.of(key) ?? 0) >= HEAD + BEGINS;
  });
  /** A press is one it is dragged by where it is collapsed, or on its head. */
  const drags = (event: Event) =>
    !box.expanded || !!(event.target as Element).closest('[data-card-head]');
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
<div
  class="card inner"
  class:frame={box.frame}
  class:expanded={box.expanded}
  class:selected
  class:lit
  class:left
  role="option"
  aria-selected={selected}
  aria-label={name || t('project-untitled')}
  data-card={id}
  data-inside
  style:transform="translate({box.left}px, {box.top}px)"
  style:width="{box.width}px"
  style:height={box.frame ? `${box.height}px` : undefined}
  onpointerdown={(e) => {
    e.stopPropagation();
    onpress?.(e, id, drags(e));
  }}
  oncontextmenu={(e) => {
    e.preventDefault();
    e.stopPropagation();
    onmenu?.(e, id);
  }}
  ondblclick={(e) => {
    e.stopPropagation();
    if (!box.expanded && expandable) ontoggle?.(id);
  }}
>
  <div class="own" use:heights.measure={key}>
    {#if picture}
      {#if name || renaming}
        <div class="over-picture" data-card-head>
          <CardHead
            {name}
            {renaming}
            onname={() => onname?.(id)}
            onrenamed={(to) => onrenamed?.(id, to)}
          />
        </div>
      {/if}
      <div
        class="picture"
        style:height="{pictureHeight(shapeOf(project, id)?.ratio ?? null, box.width)}px"
      >
        <CardPicture {project} {id} alt={name} />
      </div>
    {:else}
      <CardHead
        {name}
        {expandable}
        expanded={box.expanded}
        {count}
        {renaming}
        ontoggle={() => ontoggle?.(id)}
        onname={() => onname?.(id)}
        onrenamed={(to) => onrenamed?.(id, to)}
      />
      <div class="text" class:begins={!box.expanded} class:cut data-card-text>
        <CardText {project} {id} whole={box.expanded} />
      </div>
    {/if}
  </div>
</div>

<style>
  .inner {
    position: absolute;
    left: 0;
    top: 0;
    box-sizing: border-box;
    border: 1px solid var(--line);
    border-radius: var(--radius-m);
    background: var(--paper-raised);
    color: var(--ink);
    user-select: none;
    cursor: default;
  }
  .inner:hover {
    border-color: var(--line-strong);
  }
  /* One that holds cards is the ground they lie on: a shade deeper, so that each card stands out. */
  .inner.frame {
    background: var(--paper-sunken);
  }
  /* Its head and own text are of the card; the cards it holds lie on the ground under them. */
  .inner.frame > .own {
    border-radius: var(--radius-m) var(--radius-m) 0 0;
    background: var(--paper-raised);
  }
  .inner.selected {
    border-color: var(--accent);
    box-shadow: 0 0 0 1px var(--accent);
  }
  .inner.lit {
    border-color: var(--gold);
    box-shadow: 0 0 0 2px var(--gold);
  }
  .inner.left {
    opacity: 0.35;
  }
  /* The name over a picture, as high as the layout reckons it. */
  .over-picture {
    --head-high: 26px;
  }
  .picture {
    box-sizing: border-box;
  }
  .text.begins {
    position: relative;
    max-height: 84px;
    overflow: hidden;
    border-radius: 0 0 var(--radius-m) var(--radius-m);
  }
  /* A collapsed card is dragged by all of it: its words are not marked. */
  .text.begins :global(.prose) {
    user-select: none;
    -webkit-user-select: none;
    cursor: default;
  }
  /* Where the card ends and the text does not, the text fades. */
  .text.begins.cut::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 24px;
    background: linear-gradient(transparent, var(--paper-raised));
    pointer-events: none;
  }
  /* The text of an expanded card is read and marked, never written. */
  .inner.expanded .text {
    user-select: text;
    cursor: text;
  }
</style>
