<script lang="ts">
  /** What a caption begins with: words with fields in them, and the kind of words that they are of, which says how they look. */
  import type { CaptionSaid } from '$lib/document/captions';
  import Select from '$lib/ui/Select.svelte';
  import type { Choice } from '../adjusting';
  import FieldsText from './FieldsText.svelte';
  import type { FieldOf } from './fields-text';

  interface Props {
    label: string;
    value: CaptionSaid;
    fields: readonly FieldOf[];
    kinds: readonly Choice[];
    onchange: (value: CaptionSaid) => void;
  }

  let { label, value, fields, kinds, onchange }: Props = $props();
</script>

<div class="begins">
  <FieldsText
    {label}
    value={value.text}
    {fields}
    onchange={(text) => onchange({ ...value, text })}
  />
  <Select
    ariaLabel={label}
    size="sm"
    value={value.kind}
    options={[...kinds]}
    onchange={(kind) => onchange({ ...value, kind })}
  />
</div>

<style>
  .begins {
    display: grid;
    gap: 6px;
    width: 100%;
  }
</style>
