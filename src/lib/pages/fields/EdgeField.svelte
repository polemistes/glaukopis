<script lang="ts">
  /** The line at one side by itself: how thick it is, and its colour. Until either is said it is that of all sides. */
  import type { Edge } from './sides';
  import ColourField from './ColourField.svelte';
  import type { Colours } from './colours';
  import LengthStep from './LengthStep.svelte';
  import { t } from '$lib/i18n';

  interface Props {
    label: string;
    /** Nothing where it is not the same of all that it is of. */
    value: Edge | null;
    /** The document's colours by their names. */
    colours: Colours;
    /** How far less and more go, and the least that a line is, in points. */
    step: number;
    least: number;
    /** Of several that are not alike it gives what was said alone. */
    onchange: (value: Partial<Edge>) => void;
  }

  let { label, value, colours, step, least, onchange }: Props = $props();

  let now = $derived<Partial<Edge>>(value ?? {});

  function say(change: Partial<Edge>) {
    now = { ...now, ...change };
    onchange(now);
  }
</script>

<span class="edge">
  <LengthStep
    label="{label}: {t('adjust-border-width')}"
    value={now.width ?? null}
    mixed={now.width === undefined}
    unit="pt"
    {least}
    onask={(way) => say({ width: Math.max(least, (now.width ?? least) + way * step) })}
    onfix={(width) => width !== null && say({ width })}
  />
  <ColourField
    label="{label}: {t('adjust-colour')}"
    value={now.colour ?? null}
    named={now.named}
    mixed={now.colour === undefined}
    {colours}
    onchange={(colour) => colour && say({ colour, named: colour.startsWith('@') ? colour : null })}
  />
</span>

<style>
  .edge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
</style>
