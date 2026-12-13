<script lang="ts">
  /** The document's fonts, by the names they are said by elsewhere. */
  import { t } from '$lib/i18n';
  import FontField from './FontField.svelte';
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
  }

  let { label, value, own, changed, onsay }: Props = $props();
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
      fonts={{}}
      onchange={(family) => onsay(name, family)}
    />
  {/snippet}
</Named>
