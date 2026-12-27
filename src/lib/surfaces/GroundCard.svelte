<script lang="ts">
  /**
   * A card that lies on the ground of a surface of cards
   * (`docs/plans/the-inbox-and-surfaces.md`, stage 2), at the place and of
   * the size the layout gave it (`model/cards.ts`). **Collapsed** it is a card as
   * cards are: its name, how its text begins, how many it holds; a picture,
   * the picture whole. **Expanded** it scrolls, and is the one card that
   * does: under its head all of its text, and under that the elements it
   * holds as cards inside it (`InnerCard.svelte`), of which only those that
   * the card shows now, and a little round them, are drawn. The wheel is
   * the card's own only where it is chosen (`wheel`), and moves the surface
   * otherwise. Chosen, its edges and corner make it larger or smaller, and
   * two presses on them give back the usual. It is dragged by all of it
   * where it is collapsed, and by its head where it is expanded, so that the
   * text can be marked. What a press means is the surface's.
   */
  import { untrack } from 'svelte';
  import { t } from '$lib/i18n';
  import type { Project } from '$lib/project/model/project.svelte';
  import type { CardEdge } from './geometry';
  import CardHead from './CardHead.svelte';
  import CardPicture from './CardPicture.svelte';
  import CardText from './CardText.svelte';
  import type { LaidCard } from './model/cards';
  import type { Shown } from './dropping';
  import InnerCard from './InnerCard.svelte';
  import { boxesIn, EDGES, HEAD, measureKey } from './model/inside';
  import type { Heights } from './measured.svelte';

  interface Props {
    project: Project;
    card: LaidCard;
    heights: Heights;
    /** What is chosen on the surface. */
    chosen: ReadonlySet<string>;
    /** Whether it takes the wheel: it, or something inside it, is chosen. */
    wheel?: boolean;
    /** What the surface shows of a drag, where it is this card's to show. */
    shown?: Shown | null;
    /** Whether something is being dragged, or stands under what is: it stays, faint. */
    left?: (id: string) => boolean;
    /** The thing whose name is being written; none where none is. */
    renaming?: string | null;
    /** A press on a card; `drags` where the press is one the card is dragged by. */
    onpress?: (event: PointerEvent, id: string, drags: boolean) => void;
    onmenu?: (event: MouseEvent, id: string) => void;
    ontoggle?: (id: string) => void;
    onname?: (id: string) => void;
    onrenamed?: (id: string, name: string | null) => void;
    onresize?: (event: PointerEvent, id: string, edge: CardEdge) => void;
    onusual?: (id: string, edge: CardEdge) => void;
    /** How far it was scrolled when it was last drawn: it is drawn scrolled so far again. */
    scrolled?: number;
    /** How far it is scrolled, as it scrolls. */
    onscroll?: (id: string, top: number) => void;
  }

  let {
    project,
    card,
    heights,
    chosen,
    wheel = false,
    shown = null,
    left,
    renaming = null,
    onpress,
    onmenu,
    ontoggle,
    onname,
    onrenamed,
    onresize,
    onusual,
    scrolled = 0,
    onscroll,
  }: Props = $props();

  /** How far round what the card shows cards inside are drawn too, in pixels. */
  const AROUND = 300;

  const id = $derived(card.id);
  const name = $derived(project.node(id)?.title ?? '');
  const selected = $derived(chosen.has(id));
  const lit = $derived(shown?.kind === 'lit' && shown.id === id);
  const line = $derived(shown?.kind === 'line' && shown.card === id ? shown : null);
  const litInside = $derived(shown?.kind === 'lit' ? shown.id : null);

  let body = $state<HTMLDivElement>();
  let scrollTop = $state(untrack(() => scrolled));
  /** How high what scrolls is shown. */
  const room = $derived(card.height - HEAD - EDGES);
  /** The cards inside that are drawn: those the card shows now, and a little round them. */
  const drawn = $derived(
    card.inside ? boxesIn(card.inside, scrollTop - AROUND, scrollTop + room + AROUND) : [],
  );

  /** The first card inside that the card shows, and where it stood: it stays where it is when heights above it are measured. */
  let held: { id: string; top: number } | null = null;
  function hold(inside = card.inside) {
    const first = inside?.boxes.find((b) => !b.frame && b.top + b.height > scrollTop);
    held = first ? { id: first.id, top: first.top } : null;
  }
  /** What is inside as it was laid out before, by which it is known what was shown. */
  let laid: typeof card.inside = null;
  /**
   * Whether it has been scrolled since the page told of it last, which it does only a moment after. Not where the page
   * let go of how far it was, which puts it at its top, nor where there is less to scroll than there was.
   */
  function isAhead(el: HTMLElement): boolean {
    const at = el.scrollTop;
    const isCut = at < scrollTop && at >= el.scrollHeight - el.clientHeight - 1;
    return at > 0 && at !== scrollTop && !isCut;
  }
  // Whenever it is laid out anew, and as it is drawn: what scrolls is where
  // it was. The page lets go of how far a thing is scrolled when it is moved
  // among the others, as a card laid over them is; and what was measured
  // since may have moved what the card shows.
  $effect(() => {
    const inside = card.inside;
    const el = body;
    if (!el) return;
    untrack(() => {
      if (isAhead(el)) {
        scrollTop = el.scrollTop;
        hold(laid);
      }
      const was = held;
      const now = was && inside?.boxes.find((b) => b.id === was.id);
      // At its top it stays at its top: what is measured there is seen as it comes.
      const to = was && now && scrollTop > 0 ? scrollTop + now.top - was.top : scrollTop;
      if (Math.abs(el.scrollTop - to) >= 1) el.scrollTop = to;
      if (el.scrollTop !== scrollTop) {
        scrollTop = el.scrollTop;
        onscroll?.(id, scrollTop);
      }
      hold();
      laid = inside;
    });
  });

  function onscrolled() {
    if (!body) return;
    scrollTop = body.scrollTop;
    hold();
    onscroll?.(id, scrollTop);
  }
  // Collapsed, it is scrolled nowhere.
  $effect(() => {
    if (card.expanded) return;
    untrack(() => {
      scrollTop = 0;
      held = null;
      onscroll?.(id, 0);
    });
  });

  /** A press is one the card is dragged by where it is collapsed, or on its head. */
  const drags = (event: Event) =>
    !card.expanded || !!(event.target as Element).closest('[data-card-head]');

  const EDGE_NAMES: [CardEdge, string][] = [
    ['right', 'edge'],
    ['bottom', 'edge-bottom'],
    ['corner', 'corner'],
  ];
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_interactive_supports_focus -->
<div
  class="card ground"
  class:expanded={card.expanded}
  class:selected
  class:lit
  class:wheel
  class:left={left?.(id) ?? false}
  role="option"
  aria-selected={selected}
  aria-label={name || t('project-untitled')}
  data-card={id}
  data-ground
  data-expanded={card.expanded ? '' : undefined}
  style:transform="translate({card.at.x}px, {card.at.y}px)"
  style:width="{card.width}px"
  style:height="{card.height}px"
  onpointerdown={(e) => onpress?.(e, id, drags(e))}
  oncontextmenu={(e) => {
    e.preventDefault();
    e.stopPropagation();
    onmenu?.(e, id);
  }}
  ondblclick={(e) => {
    e.stopPropagation();
    if (!card.expanded && card.expandable) ontoggle?.(id);
  }}
>
  {#if card.picture}
    {#if name || renaming === id}
      <div class="over-picture">
        <CardHead
          {name}
          renaming={renaming === id}
          onname={() => onname?.(id)}
          onrenamed={(to) => onrenamed?.(id, to)}
        />
      </div>
    {/if}
    <div class="picture">
      <CardPicture {project} {id} alt={name} />
    </div>
  {:else}
    <CardHead
      {name}
      expandable={card.expandable}
      expanded={card.expanded}
      count={card.count}
      renaming={renaming === id}
      ontoggle={() => ontoggle?.(id)}
      onname={() => onname?.(id)}
      onrenamed={(to) => onrenamed?.(id, to)}
    />
    {#if !card.expanded}
      <div class="begins" data-card-text>
        <CardText {project} {id} />
      </div>
    {:else}
      <div bind:this={body} class="body" data-card-body onscroll={onscrolled}>
        {#if card.inside}
          <div class="inside" style:height="{card.inside.height}px">
            <div class="text" data-card-text use:heights.measure={measureKey(id, 'ground')}>
              <CardText {project} {id} whole />
            </div>
            {#each drawn as box (box.id)}
              <InnerCard
                {project}
                {box}
                {heights}
                selected={chosen.has(box.id)}
                lit={litInside === box.id}
                left={left?.(box.id) ?? false}
                renaming={renaming === box.id}
                {onpress}
                {onmenu}
                {ontoggle}
                {onname}
                {onrenamed}
              />
            {/each}
            {#if line}
              <div
                class="drop-line"
                data-drop-line
                style:transform="translate({line.left}px, {line.y}px)"
                style:width="{line.width}px"
              ></div>
            {/if}
          </div>
        {:else}
          <div class="text" data-card-text use:heights.measure={measureKey(id, 'ground')}>
            <CardText {project} {id} whole />
          </div>
        {/if}
      </div>
    {/if}
  {/if}
  {#if selected && onresize}
    {#each EDGE_NAMES as [edge, which] (edge)}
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
</div>

<style>
  .ground {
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
  .ground:hover {
    border-color: var(--line-strong);
  }
  .ground.selected {
    border-color: var(--accent);
    box-shadow:
      0 0 0 1px var(--accent),
      var(--shadow-1);
  }
  /* What is dragged would go into it, or make one of the two. */
  .ground.lit {
    border-color: var(--gold);
    box-shadow:
      0 0 0 2px var(--gold),
      var(--shadow-1);
  }
  .ground.left {
    opacity: 0.35;
  }
  /* The name over a picture, as high as the layout reckons it. */
  .over-picture {
    flex: none;
    --head-high: 26px;
  }
  .picture {
    flex: 1;
    min-height: 0;
  }
  .begins {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    border-radius: 0 0 var(--radius-m) var(--radius-m);
  }
  /* A collapsed card is dragged by all of it: its words are not marked. */
  .begins :global(.prose) {
    user-select: none;
    -webkit-user-select: none;
    cursor: default;
  }
  /* Where the card ends, the text fades: drawn always, so that nothing is measured. */
  .begins::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 28px;
    background: linear-gradient(transparent, var(--paper-raised));
    pointer-events: none;
  }
  .body {
    flex: 1;
    min-height: 0;
    overflow-x: hidden;
    overflow-y: auto;
    border-radius: 0 0 var(--radius-m) var(--radius-m);
    /* Inside a card that scrolls nothing is dragged along with the page. */
    overscroll-behavior: contain;
  }
  /* One that holds cards is the ground they lie on: a shade deeper, so that each card stands out. */
  .body:has(> .inside) {
    background: var(--paper-sunken);
  }
  .inside {
    position: relative;
  }
  /* The text of an expanded card is read and marked, never written. */
  .text {
    user-select: text;
    cursor: text;
  }
  /* Its own text is of the card, as its head is; the cards it holds lie on the ground under it. */
  .inside > .text {
    background: var(--paper-raised);
  }
  .drop-line {
    position: absolute;
    left: 0;
    top: 0;
    height: 3px;
    margin-top: -1.5px;
    border-radius: 2px;
    background: var(--accent);
    pointer-events: none;
    z-index: 2;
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
</style>
