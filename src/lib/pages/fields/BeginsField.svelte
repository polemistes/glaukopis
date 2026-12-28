<script lang="ts">
  /**
   * What a caption begins with: words with fields in them, and the kind of words that they are of, which says how they look.
   * Where there may be captions already, a button has them begin so too.
   */
  import type { CaptionSaid } from '$lib/document/captions';
  import { t } from '$lib/i18n';
  import Button from '$lib/ui/Button.svelte';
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
    /** *Update captions*, and whether some begin otherwise than is said here. */
    update?: { can: boolean; run: () => void };
  }

  let { label, value, fields, kinds, onchange, update }: Props = $props();
  /** What is being written is said as the button is pressed, before that does anything. */
  let pending = $state(false);
</script>

<div class="begins">
  <FieldsText
    {label}
    value={value.text}
    {fields}
    onchange={(text) => onchange({ ...value, text })}
    bind:pending
  />
  <div class="under">
    <Select
      ariaLabel={label}
      size="sm"
      value={value.kind}
      options={[...kinds]}
      onchange={(kind) => onchange({ ...value, kind })}
    />
    {#if update}
      <Button size="sm" disabled={!update.can && !pending} data-update-captions onclick={update.run}
        >{t('adjust-update-captions')}</Button
      >
    {/if}
  </div>
</div>

<style>
  .begins {
    display: grid;
    gap: 6px;
    width: 100%;
  }
  .under {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .under > :global(:first-child) {
    flex: 1 1 120px;
    min-width: 0;
  }
</style>
