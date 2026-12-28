<script lang="ts">
  /**
   * The document's fonts, by the names they are said by elsewhere. For the one
   * that formulas are set in none are offered but those made for them. After
   * these stand those for single scripts, each by the name of its script.
   */
  import { untrack } from 'svelte';
  import type { Scripts } from '$lib/api/pages';
  import { languages, t } from '$lib/i18n';
  import { fontOfScript, nameTold, scriptOf } from '$lib/fonts/design-names';
  import { filesOf, fonts, type Carried } from '$lib/fonts/fonts.svelte';
  import FontField from '$lib/ui/FontField.svelte';
  import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import Add from './Add.svelte';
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

  const byName = $derived(new Intl.Collator(languages.current).compare);
  const names = $derived.by(() => {
    const [ofScripts, others] = [true, false].map((is) =>
      Object.keys(value).filter((name) => (scriptOf(name) !== null) === is),
    );
    return [...others, ...ofScripts.sort((a, b) => byName(nameTold(a), nameTold(b)))];
  });
  const add = (name: string) => onsay(name, value.text ?? Object.values(value)[0] ?? '');

  /** The scripts that have no font yet: those that the document has letters of, and then the others. */
  async function addForScript(event: MouseEvent) {
    const button = event.currentTarget as HTMLElement;
    const there = await scripts?.();
    if (!there || !button.isConnected) return;
    const items = (codes: readonly string[]): MenuItem[] =>
      codes
        .map(fontOfScript)
        .filter((name) => !Object.hasOwn(value, name))
        .map((name) => ({ label: nameTold(name), action: () => add(name) }))
        .sort((a, b) => byName(a.label, b.label));
    const used = there.used.map(({ script }) => script);
    const others = there.all.filter((script) => !used.includes(script));
    openMenu(button, [...items(used), { kind: 'separator' }, ...items(others)]);
  }
</script>

<Named
  {label}
  {names}
  {own}
  {changed}
  add={t('dials-font-add')}
  onadd={add}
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
  {#snippet also()}
    {#if scripts}<Add label={t('dials-font-add-script')} menu onclick={addForScript} />{/if}
  {/snippet}
</Named>
