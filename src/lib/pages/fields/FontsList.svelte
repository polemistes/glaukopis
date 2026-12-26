<script lang="ts">
  /**
   * The document's fonts, by the names they are said by elsewhere. For the one
   * that formulas are set in none are offered but those made for them.
   */
  import { untrack } from 'svelte';
  import { t } from '$lib/i18n';
  import { filesOf, fonts, type Carried } from '$lib/fonts/fonts.svelte';
  import FontField from '$lib/ui/FontField.svelte';
  import { fontHas } from './font-has.svelte';
  import Named from './Named.svelte';

  interface Props {
    label: string;
    value: Readonly<Record<string, string>>;
    /** The names that can be taken away: those the writer gave. */
    own: readonly string[];
    /** Those that are said otherwise than the document has them, which nothing lets go of. */
    changed?: readonly string[];
    /** A font is said, added where there is none of that name, or taken away by nothing. */
    onsay: (name: string, value: string | null) => void;
    /** As the chooser of a font has them. */
    carried?: readonly Carried[];
    instead?: Readonly<Record<string, string>>;
  }

  let { label, value, own, changed, onsay, carried, instead }: Props = $props();

  /** The name of the font of formulas (`crates/pages/src/read/plain.json`). */
  const FORMULA = 'formula';
  const forFormulas = (family: string) =>
    fonts.forFormulas(family) ?? !!fontHas.of(family)?.formulas;
  // Of those that the document alone has, the core is asked.
  $effect(() => {
    const has = Object.hasOwn(value, FORMULA) ? (carried ?? []) : [];
    untrack(() => has.forEach(({ family }) => fontHas.ask(family, filesOf(family, has))));
  });
</script>

<Named
  {label}
  names={Object.keys(value)}
  {own}
  {changed}
  add={t('dials-font-add')}
  onadd={(name) => onsay(name, value.text ?? Object.values(value)[0] ?? '')}
  onremove={(name) => onsay(name, null)}
>
  {#snippet field(name, told)}
    <FontField
      label={told}
      value={value[name]}
      {carried}
      {instead}
      offered={name === FORMULA ? forFormulas : undefined}
      onchange={(family) => onsay(name, family)}
    />
  {/snippet}
</Named>
