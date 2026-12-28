<script lang="ts">
  /**
   * A colour, `#rrggbb`, in a form of settings: one of the plain colours, or any other by the system's own chooser, which
   * is opened from the list; or, where a document has colours by names, one of those (`@accent`). It stands in a row of
   * `settings.css`.
   */
  import { nameTold } from '$lib/fonts/design-names';
  import { t } from '$lib/i18n';
  import { PLAIN_COLOURS } from '$lib/util/colours';
  import Select from './Select.svelte';

  interface Props {
    /** The colour; empty where none is said. */
    value: string;
    onchange: (value: string) => void;
    /** The word for no colour of its own; without it there is always one. */
    blank?: string;
    /** What it comes to where none is said. */
    shown?: string;
    ariaLabel?: string;
    /** The colours of a document, by their names. */
    named?: Readonly<Record<string, string>>;
  }

  let { value, onchange, blank, shown, ariaLabel, named = {} }: Props = $props();

  /** What the list says for another colour: it is chosen by the system's own chooser. */
  const OTHER = 'other';
  let picker = $state<HTMLInputElement>();
  const listed = $derived([
    ...Object.keys(named).map((name) => ({ value: `@${name}`, label: nameTold(name) })),
    ...PLAIN_COLOURS.map(([name, colour]) => ({ value: colour, label: t(`ui-colour-${name}`) })),
  ]);
  /** The colour as it is drawn; one of the document's that is inks is drawn by the pages alone. */
  const drawn = $derived((value.startsWith('@') ? named[value.slice(1)] : value) || shown || '');
</script>

<span class="with-unit">
  <span class="swatch" class:none={!drawn} style:background={drawn || null}></span>
  <Select
    {value}
    {ariaLabel}
    options={[
      ...(blank === undefined ? [] : [{ value: '', label: blank }]),
      ...listed,
      ...(value && !listed.some((one) => one.value === value) ? [{ value, label: value }] : []),
      { value: OTHER, label: t('ui-colour-other'), acts: true },
    ]}
    onchange={(chosen) => (chosen === OTHER ? picker?.click() : onchange(chosen))}
    data-colour
  />
  <input
    class="picker"
    type="color"
    tabindex="-1"
    aria-hidden="true"
    value={/^#[0-9a-f]{6}$/i.test(drawn) ? drawn : '#000000'}
    bind:this={picker}
    onchange={(e) => onchange(e.currentTarget.value.toLowerCase())}
  />
</span>
