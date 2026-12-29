<script lang="ts">
  /**
   * The document's fonts, by the names they are said by elsewhere, each with those for single scripts that are said
   * with it right under it. For the one that formulas are set in none are offered but those made for them, and it has
   * none for a script.
   */
  import { untrack } from 'svelte';
  import type { FontSaid, Scripts } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import { filesOf, fonts, type Carried } from '$lib/fonts/fonts.svelte';
  import { familyOf, withFamily } from '$lib/fonts/said';
  import AddFontForScript from '$lib/ui/AddFontForScript.svelte';
  import FontField from '$lib/ui/FontField.svelte';
  import FontsForScripts from '$lib/ui/FontsForScripts.svelte';
  import { fontHas } from './font-has.svelte';
  import Named from './Named.svelte';

  interface Props {
    label: string;
    value: Readonly<Record<string, FontSaid>>;
    /** The names that can be taken away: those the writer gave. */
    own: readonly string[];
    /** Those that are said otherwise than the document has them, which nothing lets go of. */
    changed?: readonly string[];
    /** A font is said, added where there is none of that name, or taken away by nothing. */
    onsay: (name: string, value: FontSaid | null) => void;
    /** As the chooser of a font has them. */
    carried?: readonly Carried[];
    instead?: Readonly<Record<string, string>>;
    /** The scripts that a font can be had for: asked when one is to be added. */
    scripts?: () => Promise<Scripts | null>;
  }

  let { label, value, own, changed, onsay, carried, instead, scripts }: Props = $props();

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
  onadd={(name) => onsay(name, familyOf(value.text ?? Object.values(value)[0] ?? ''))}
  onremove={(name) => onsay(name, null)}
>
  {#snippet field(name, told)}
    <FontField
      label={told}
      value={familyOf(value[name])}
      {carried}
      {instead}
      offered={name === FORMULA ? forFormulas : undefined}
      onchange={(family) => family && onsay(name, withFamily(value[name], family))}
    />
    {#if scripts && name !== FORMULA}
      <AddFontForScript font={value[name]} {scripts} onchange={(font) => onsay(name, font)} />
    {/if}
  {/snippet}
  {#snippet under(name)}
    {#if name !== FORMULA}
      <FontsForScripts
        font={value[name]}
        {carried}
        {instead}
        onchange={(font) => onsay(name, font)}
      />
    {/if}
  {/snippet}
</Named>
