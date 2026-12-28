<script lang="ts">
  /** A part of something, kept as a share of one and told in per cent: `1.45` is 145 %. */
  import { t } from '$lib/i18n';
  import { numberRead, numberTold, rounded, shareTold } from './numbers';
  import { toldAgain } from './again';
  import Stepped from './Stepped.svelte';

  interface Props {
    label: string;
    /** Nothing where it is not said. */
    value: number | null;
    onchange: (value: number | null) => void;
    /** The least and the most it can be, as shares; below nought too where that is said. */
    least?: number;
    most?: number;
    /** How far less and more go, as a share. */
    step?: number;
    /** The word for nought. */
    zero?: string;
    /** The word for nothing, a dash where it is empty. Where it is given, a field that is emptied is nothing. */
    none?: string;
    /** From where less and more go, where there is nothing. */
    from?: number;
    /** It is not the same of all that it is of: nothing is told, and less and more are asked of each. */
    mixed?: boolean;
    /** Less and more are asked of each of those that it is of, also where a number is told: that of one of them. */
    each?: boolean;
    onask?: (way: -1 | 1) => void;
  }

  let {
    label,
    value,
    onchange,
    least = 0,
    most = Infinity,
    step = 0.05,
    zero,
    none,
    from = 1,
    mixed = false,
    each = false,
    onask,
  }: Props = $props();

  let now = $derived(value);

  const again = toldAgain();
  function say(next: number | null) {
    if (next === now && !again()) return;
    now = next;
    onchange(next);
  }

  function onsay(written: string): boolean {
    const text = written.trim().toLocaleLowerCase();
    if (none !== undefined && (text === '' || text === none.toLocaleLowerCase())) {
      say(null);
      return true;
    }
    const read = zero !== undefined && text === zero.toLocaleLowerCase() ? 0 : numberRead(text);
    if (read === null) return false;
    const share = rounded(read / 100);
    if (share < least || share > most) return false;
    say(share);
    return true;
  }
  function onstep(way: -1 | 1) {
    // To the next whole step, so that 67 % goes to 70 % and on from there.
    const steps = rounded((now ?? from) / step);
    const next = way > 0 ? Math.floor(steps) + 1 : Math.ceil(steps) - 1;
    say(now === null ? from : Math.min(most, Math.max(least, rounded(next * step))));
  }
</script>

<Stepped
  {label}
  told={mixed && now === null
    ? ''
    : now === null
      ? none || '–'
      : now === 0 && zero !== undefined
        ? zero
        : shareTold(now)}
  written={now === null ? '' : t('dials-percent', { percent: numberTold(now * 100, 4) })}
  nothing={now === null || (now === 0 && zero !== undefined)}
  now={now === null ? null : rounded(now * 100)}
  least={least * 100}
  most={most === Infinity ? undefined : most * 100}
  canLess={now === null || now > least}
  canMore={now === null || now < most}
  {onsay}
  onstep={onask && (each || (mixed && now === null)) ? onask : onstep}
/>
