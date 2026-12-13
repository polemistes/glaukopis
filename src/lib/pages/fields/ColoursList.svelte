<script lang="ts">
  /** The document's colours, by the names they are said by elsewhere. */
  import { t } from '$lib/i18n';
  import ColourField from './ColourField.svelte';
  import type { Colours } from './colours';
  import Named from './Named.svelte';

  interface Props {
    label: string;
    value: Colours;
    /** The names that can be taken away: those the writer gave. */
    own: readonly string[];
    /** A colour is said, added where there is none of that name, or taken away by nothing. */
    onsay: (name: string, value: string | null) => void;
  }

  let { label, value, own, onsay }: Props = $props();

  /** What one that is added is before the writer says what it is. */
  const FIRST = '#666666';
</script>

<Named
  {label}
  names={Object.keys(value)}
  {own}
  add={t('dials-colour-add')}
  onadd={(name) => onsay(name, FIRST)}
  onremove={(name) => onsay(name, null)}
>
  {#snippet field(name, told)}
    <ColourField
      label={told}
      value={value[name]}
      colours={{}}
      onchange={(colour) => onsay(name, colour)}
    />
  {/snippet}
</Named>
