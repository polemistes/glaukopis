<script lang="ts">
  /** What something is cut to: square, round, or from point to point (`shapes.ts`). */
  import { t } from '$lib/i18n';
  import { tooltip } from '$lib/ui/tooltip';
  import { SHAPES, shapeId, type Shape, type ShapeId } from './shapes';

  interface Props {
    label: string;
    value: Shape;
    onchange: (value: Shape) => void;
  }

  let { label, value, onchange }: Props = $props();

  let now = $derived(value);
  const id = $derived(shapeId(now));

  const NAMES: Record<ShapeId, () => string> = {
    square: () => t('dials-shape-square'),
    round: () => t('dials-shape-round'),
    diamond: () => t('dials-shape-diamond'),
    triangle: () => t('dials-shape-triangle'),
    'slant-start': () => t('dials-shape-slant-start'),
    'slant-end': () => t('dials-shape-slant-end'),
  };

  const all = $derived<[ShapeId | 'own', Shape][]>([
    ...SHAPES.map(([of, shape]): [ShapeId, Shape] => [of, shape]),
    ...(id ? [] : [['own', now] as ['own', Shape]]),
  ]);

  function choose([of, shape]: [ShapeId | 'own', Shape]) {
    if (of === (id ?? 'own')) return;
    now = shape;
    onchange(shape);
  }
  function onkeydown(event: KeyboardEvent) {
    const way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!way) return;
    event.preventDefault();
    const at = all.findIndex(([of]) => of === (id ?? 'own'));
    const next = all[(at + way + all.length) % all.length];
    const buttons = (event.currentTarget as HTMLElement).querySelectorAll('button');
    buttons[all.indexOf(next)]?.focus();
    choose(next);
  }
</script>

<div class="shapes" role="radiogroup" aria-label={label} tabindex="-1" {onkeydown}>
  {#each all as [of, shape] (of)}
    {@const name = of === 'own' ? t('dials-shape-own') : NAMES[of]()}
    {@const on = of === (id ?? 'own')}
    <button
      type="button"
      role="radio"
      aria-checked={on}
      aria-label={name}
      tabindex={on ? 0 : -1}
      data-shape={of}
      use:tooltip={name}
      onclick={() => choose([of, shape])}
    >
      <!-- The shape as it is, drawn from its points. -->
      <svg width="16" height="16" viewBox="-0.1 -0.1 1.2 1.2" aria-hidden="true">
        {#if shape === 'square'}
          <rect width="1" height="1" />
        {:else if shape === 'round'}
          <circle cx="0.5" cy="0.5" r="0.5" />
        {:else}
          <polygon points={shape.points.map((point) => point.join(',')).join(' ')} />
        {/if}
      </svg>
    </button>
  {/each}
</div>

<style>
  .shapes {
    display: inline-flex;
    gap: 2px;
    padding: 2px;
    border: 1px solid var(--line);
    border-radius: var(--radius-m);
    background: var(--paper-sunken);
  }
  button {
    display: inline-flex;
    align-items: center;
    height: 20px;
    padding: 0 5px;
    border: none;
    border-radius: 6px;
    background: transparent;
    color: var(--ink-3);
    cursor: pointer;
  }
  svg {
    overflow: visible;
    fill: none;
    stroke: currentColor;
    stroke-width: 0.1;
    stroke-linejoin: round;
  }
  @media (hover: hover) {
    button:hover {
      color: var(--ink);
    }
  }
  button[aria-checked='true'] {
    background: var(--paper-raised);
    box-shadow: var(--shadow-1);
    color: var(--ink);
  }
  button:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: -1px;
  }
</style>
