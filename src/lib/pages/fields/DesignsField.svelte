<script lang="ts">
  /**
   * The designs of the pages that follow on the first, one for each, and one of them for all the rest: the
   * last, or another that the writer has made to repeat, with those that come after them. A page laid by hand is
   * called by the number that it has among all (`numbers`), wherever it stands in the row.
   */
  import X from '@lucide/svelte/icons/x';
  import { t } from '$lib/i18n';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Select from '$lib/ui/Select.svelte';
  import Add from './Add.svelte';
  import { designOf, repeating, withDesign, type InRow } from './in-row';

  interface Props {
    label: string;
    /** The pages by their designs; none where nothing is said. */
    value: readonly InRow[];
    onchange: (value: InRow[]) => void;
    designs: readonly { name: string; label: string }[];
    /** The numbers of the pages laid by hand, as they are printed, by their designs. */
    numbers?: Readonly<Record<string, string>>;
    /** The number of the page that the first of them is for. */
    from?: number;
  }

  let { label, value, onchange, designs, numbers = {}, from = 2 }: Props = $props();

  let now = $derived(value);
  const again = $derived(repeating(now));
  /** The last of those that repeat, where two do together. */
  const upTo = $derived.by(() => {
    const one = now[again];
    return typeof one === 'object' && one.repeats === 'two' ? again + 1 : again;
  });
  const nameOf = (i: number) => {
    const isAgain = again >= 0 && i >= again && i <= upTo;
    const design = designOf(now[i]);
    const isOnce = now.filter((one) => designOf(one) === design).length === 1;
    if (!isAgain && isOnce && numbers[design]) return t('dials-page', { number: numbers[design] });
    if (again >= 0 && i > upTo) return t('dials-page-after');
    return t(isAgain ? 'dials-pages-from' : 'dials-page', { number: from + i });
  };
  /** Those there are, and that of a page laid by hand, which is of that page alone. */
  const choices = (design: string) => {
    const all = designs.map((of) => ({ value: of.name, label: of.label }));
    return all.some((of) => of.value === design)
      ? all
      : [{ value: design, label: t('pages-design-own') }, ...all];
  };

  function say(next: InRow[]) {
    now = next;
    onchange(next);
  }
</script>

<div class="designs" role="group" aria-label={label}>
  {#each now as one, i (i)}
    {@const design = designOf(one)}
    {@const name = nameOf(i)}
    <div class="row" data-design={i}>
      <span class="name">{name}</span>
      <Select
        value={design}
        options={choices(design)}
        size="sm"
        ariaLabel={name}
        onchange={(chosen) => say(now.map((of, n) => (n === i ? withDesign(of, chosen) : of)))}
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
    onclick={() => say([...now, now.length ? designOf(now.at(-1)!) : designs[0].name])}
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
