<script lang="ts">
  /** How heavy letters are: the weights that the font has, by their usual names. */
  import { untrack } from 'svelte';
  import { filesOf, type Carried } from '$lib/editor/fonts.svelte';
  import { t } from '$lib/i18n';
  import Select from '$lib/ui/Select.svelte';
  import { fontHas } from './font-has.svelte';

  interface Props {
    label: string;
    value: number;
    onchange: (value: number) => void;
    /** The family of the letters, which is asked for what it has. */
    family: string;
    /** The files of fonts that the document carries. */
    carried?: readonly Carried[];
  }

  let { label, value, onchange, family, carried = [] }: Props = $props();

  const NAMES: Record<number, () => string> = {
    100: () => t('dials-weight-100'),
    200: () => t('dials-weight-200'),
    300: () => t('dials-weight-300'),
    400: () => t('dials-weight-400'),
    500: () => t('dials-weight-500'),
    600: () => t('dials-weight-600'),
    700: () => t('dials-weight-700'),
    800: () => t('dials-weight-800'),
    900: () => t('dials-weight-900'),
  };
  /** What is offered of a font that nothing is known of. */
  const USUAL = [300, 400, 500, 600, 700, 800];

  let now = $derived(value);
  $effect(() => {
    const [of, files] = [family, filesOf(family, carried)];
    untrack(() => fontHas.ask(of, files));
  });
  const weights = $derived.by(() => {
    const has = fontHas.of(family)?.weights;
    return [...new Set([...(has?.length ? has : USUAL), now])].sort((a, b) => a - b);
  });
</script>

<Select
  value={String(now)}
  options={weights.map((weight) => ({
    value: String(weight),
    label: NAMES[weight]?.() ?? String(weight),
  }))}
  size="sm"
  ariaLabel={label}
  onchange={(chosen) => {
    now = Number(chosen);
    onchange(now);
  }}
/>
