<script lang="ts">
  /**
   * A length. Less and more ask for a little less or more than it would be,
   * which is the panel's to work out; what is written fixes it. So they are
   * told apart. Where it can be, a length is written as a part of what it
   * would be, *120 %*, and is then told so.
   */
  import { lengthSaid, lengthShown } from './numbers';
  import Stepped from './Stepped.svelte';

  interface Props {
    label: string;
    /** In points; nothing where it is not said. */
    value: number | null;
    unit: 'mm' | 'pt';
    onask: (way: -1 | 1) => void;
    /** Fixes it at so many points, or lets it be nothing; false where it cannot be that. */
    onfix: (points: number | null) => boolean | void;
    /** The least it can be, in points; below nought too where that is said. */
    least?: number;
    most?: number;
    /** The word for nought. */
    zero?: string;
    /** The word for nothing, a dash where it is empty. Where it is given, a field that is emptied is nothing. */
    none?: string;
    /** It is said as a part of what it would be, `1.2`; nothing where it is not. */
    part?: number;
    /** Says it as a part of what it would be, where it can be said so; false where it cannot be that. */
    onpart?: (share: number) => boolean | void;
    /** It is not the same of all that it is of: nothing is told. */
    mixed?: boolean;
  }

  let {
    label,
    value,
    unit,
    onask,
    onfix,
    least = 0,
    most = Infinity,
    zero,
    none,
    part,
    onpart,
    mixed = false,
  }: Props = $props();

  /** A part as it is told: 120 %. */
  const partTold = (share: number) => `${Math.round(share * 1000) / 10} %`;

  function onsay(written: string): boolean {
    const text = written.trim().toLocaleLowerCase();
    const share = /^(\d+(?:[.,]\d*)?|[.,]\d+)\s*%$/.exec(text);
    if (share) {
      const of = Number(share[1].replace(',', '.')) / 100;
      return !!onpart && of > 0 && onpart(of) !== false;
    }
    if (none !== undefined && (text === '' || text === none.toLocaleLowerCase()))
      return onfix(null) !== false;
    const points =
      zero !== undefined && text === zero.toLocaleLowerCase() ? 0 : lengthSaid(written, unit);
    if (points === null || points < least || points > most) return false;
    return onfix(points) !== false;
  }
</script>

<Stepped
  {label}
  told={mixed
    ? ''
    : part !== undefined
      ? partTold(part)
      : value === null
        ? none || '–'
        : value === 0 && zero !== undefined
          ? zero
          : lengthShown(value, unit)}
  written={part !== undefined ? partTold(part) : value === null ? '' : lengthShown(value, unit)}
  nothing={value === null || (value === 0 && zero !== undefined)}
  now={value}
  least={least === -Infinity ? undefined : least}
  most={most === Infinity ? undefined : most}
  canLess={value === null || value > least}
  canMore={value === null || value < most}
  {onsay}
  onstep={onask}
/>
