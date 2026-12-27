<script lang="ts">
  /** How wide some columns are, as parts of each other: each is shown so wide, and its part written in it. */
  import Equal from '@lucide/svelte/icons/equal';
  import { t } from '$lib/i18n';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { numberRead, numberTold } from './numbers';
  import Written from './Written.svelte';

  interface Props {
    label: string;
    /** The part of each; nothing where they are alike. */
    value: readonly number[];
    onchange: (value: number[]) => void;
    /** How many columns there are. */
    count: number;
    /** They are not the same of all that it is of: nothing is told. */
    mixed?: boolean;
  }

  let { label, value, onchange, count, mixed = false }: Props = $props();

  let now = $derived(mixed ? null : value);
  const parts = $derived(
    Array.from({ length: Math.max(1, count) }, (_, i) => (now && now[i] > 0 ? now[i] : 1)),
  );
  const alike = $derived(!!now && parts.every((part) => part === parts[0]));

  function say(next: number[]) {
    const said = next.every((part) => part === next[0]) ? [] : next;
    now = said;
    onchange([...said]);
  }
  function onsay(i: number, written: string): boolean {
    const part = numberRead(written);
    if (part === null || part <= 0) return false;
    say(parts.map((of, n) => (n === i ? part : of)));
    return true;
  }
</script>

<div class="widths" role="group" aria-label={label}>
  {#each parts as part, i (i)}
    <span class="column" style:flex-grow={part}>
      <Written
        label={t('dials-column', { number: i + 1 })}
        told={now ? numberTold(part) : ''}
        align="middle"
        wide
        onsay={(written) => onsay(i, written)}
      />
    </span>
  {/each}
  <IconButton label={t('dials-widths-alike')} size="sm" active={alike} onclick={() => say([])}>
    <Equal size={14} />
  </IconButton>
</div>

<style>
  .widths {
    display: flex;
    align-items: center;
    gap: 4px;
    width: 100%;
  }
  .column {
    flex: 1 1 0;
    min-width: 30px;
  }
</style>
