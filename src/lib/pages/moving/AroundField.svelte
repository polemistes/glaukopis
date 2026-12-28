<script lang="ts">
  /**
   * How text goes about a box, in the row of its *Text wrap*: along its shape or along a square,
   * above and below it alone; or none of these, and it is printed over the text of other boxes or
   * they over it, which is said by which of them is in front (`around.ts`). So one choice says
   * several settings of the box.
   */
  import { t } from '$lib/i18n';
  import Select from '$lib/ui/Select.svelte';
  import type { Taken } from '../adjusting';
  import type { Adjusting } from '../adjusting.svelte';
  import { toldAgain } from '../fields/again';
  import { isPictureBox } from '../ways';
  import { goingOfBox, isShaped, saidOfBox, type Going } from './around';

  interface Props {
    adjusting: Adjusting;
    label: string;
  }

  let { adjusting, label }: Props = $props();

  const again = toldAgain();
  type Look = Readonly<Record<string, unknown>>;
  const lookOf = ({ told }: Taken) => (told?.look ?? {}) as Look;
  const several = $derived(adjusting.together);
  const all = $derived(several.length ? several : adjusting.now ? [adjusting.now] : []);
  /** Along the shape of a square and along a square is the same, and is one choice. */
  const shaped = $derived(all.some((one) => isShaped(lookOf(one), isPictureBox(one.there?.box))));
  const goingOf = (one: Taken): Going => {
    const [map, box] = [one.map, one.there?.box];
    if (!map || !box) return 'over';
    const is = goingOfBox(lookOf(one), map, box.name);
    return !shaped && is === 'square' ? 'shape' : is;
  };
  /** Nothing where several boxes are not alike. */
  const going = $derived.by((): Going | '' => {
    const [first, ...others] = all.map(goingOf);
    return others.every((other) => other === first) ? (first ?? 'over') : '';
  });
  const options = $derived<{ value: Going | ''; label: string }[]>([
    ...(going === '' ? [{ value: '' as const, label: '' }] : []),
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
    again={again()}
    onchange={(value) => {
      const saidOf = (one: Taken) =>
        one.map && one.there?.box
          ? saidOfBox(value as Going, lookOf(one), one.map, one.there.box.name)
          : {};
      if (!value || !all.length) return;
      if (several.length) adjusting.sayOfEach(saidOf);
      else adjusting.sayOfBox(saidOf(all[0]));
    }}
  />
</span>

<style>
  .going {
    display: inline-flex;
    min-width: 0;
  }
</style>
