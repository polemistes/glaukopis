<script lang="ts">
  /**
   * How text goes about a box, in the row of its *Text wrap*: along its shape or along a square,
   * above and below it alone; or none of these, and it is printed over the text of other boxes or
   * they over it, which is said by which of them is in front (`around.ts`). So one choice says
   * several settings of the box.
   */
  import { t } from '$lib/i18n';
  import Select from '$lib/ui/Select.svelte';
  import type { Adjusting } from '../adjusting.svelte';
  import { isPictureBox } from '../ways';
  import { goingOfBox, isShaped, saidOfBox, type Going } from './around';

  interface Props {
    adjusting: Adjusting;
    label: string;
  }

  let { adjusting, label }: Props = $props();

  const now = $derived(adjusting.now);
  const look = $derived((now?.told?.look ?? {}) as Readonly<Record<string, unknown>>);
  const box = $derived(now?.there?.box);
  /** Along the shape of a square and along a square is the same, and is one choice. */
  const shaped = $derived(isShaped(look, isPictureBox(box)));
  const going = $derived.by((): Going => {
    if (!now?.map || !box) return 'over';
    const is = goingOfBox(look, now.map, box.name);
    return !shaped && is === 'square' ? 'shape' : is;
  });
  const options = $derived<{ value: Going; label: string }[]>([
    ...(shaped
      ? [
          { value: 'shape' as const, label: t('adjust-around-shape') },
          { value: 'square' as const, label: t('adjust-around-square') },
        ]
      : [{ value: 'shape' as const, label: t('pages-text-round') }]),
    { value: 'none', label: t('adjust-around-none') },
    { value: 'over', label: t('pages-text-over') },
    { value: 'under', label: t('pages-text-under') },
  ]);
</script>

<span class="going" data-text-around={going}>
  <Select
    ariaLabel={label}
    size="sm"
    value={going}
    {options}
    onchange={(value) => {
      if (now?.map && box) adjusting.sayOfBox(saidOfBox(value as Going, look, now.map, box.name));
    }}
  />
</span>

<style>
  .going {
    display: inline-flex;
    min-width: 0;
  }
</style>
