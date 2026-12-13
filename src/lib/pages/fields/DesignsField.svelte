<script lang="ts">
  /** The designs of the pages that follow on the first, one for each, the last for all the rest. */
  import X from '@lucide/svelte/icons/x';
  import { t } from '$lib/i18n';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Select from '$lib/ui/Select.svelte';
  import Add from './Add.svelte';

  interface Props {
    label: string;
    /** The designs by their names; none where nothing is said. */
    value: readonly string[];
    onchange: (value: string[]) => void;
    designs: readonly { name: string; label: string }[];
    /** The number of the page that the first of them is for. */
    from?: number;
  }

  let { label, value, onchange, designs, from = 2 }: Props = $props();

  let now = $derived(value);

  function say(next: string[]) {
    now = next;
    onchange(next);
  }
</script>

<div class="designs" role="group" aria-label={label}>
  {#each now as design, i (i)}
    {@const last = i === now.length - 1}
    {@const name = last
      ? t('dials-pages-from', { number: from + i })
      : t('dials-page', { number: from + i })}
    <div class="row" data-design={i}>
      <span class="name">{name}</span>
      <Select
        value={design}
        options={designs.map((of) => ({ value: of.name, label: of.label }))}
        size="sm"
        ariaLabel={name}
        onchange={(chosen) => say(now.map((of, n) => (n === i ? chosen : of)))}
      />
      <IconButton
        label={t('dials-remove', { name })}
        size="sm"
        onclick={() => say(now.filter((_, n) => n !== i))}
      >
        <X size={14} />
      </IconButton>
    </div>
  {/each}
  <Add
    label={t('dials-page-add')}
    disabled={!designs.length}
    onclick={() => say([...now, now.at(-1) ?? designs[0].name])}
  />
</div>

<style>
  .row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 170px) auto;
    align-items: center;
    gap: 6px;
    min-height: 34px;
    border-bottom: 1px solid var(--line);
  }
</style>
