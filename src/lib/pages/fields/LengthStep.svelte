<script lang="ts">
  /**
   * A length. Less and more ask for a little less or more than it would be,
   * which is the panel's to work out; what is written fixes it. So they are
   * told apart.
   */
  import { lengthTold } from '../told';
  import { lengthSaid } from './numbers';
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
    /** The word for nothing. Where it is given, a field that is emptied is nothing. */
    none?: string;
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
  }: Props = $props();

  function onsay(written: string): boolean {
    const text = written.trim().toLocaleLowerCase();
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
  told={value === null
    ? (none ?? '–')
    : value === 0 && zero !== undefined
      ? zero
      : lengthTold(value, unit)}
  written={value === null ? '' : lengthTold(value, unit)}
  nothing={value === null || (value === 0 && zero !== undefined)}
  now={value}
  least={least === -Infinity ? undefined : least}
  most={most === Infinity ? undefined : most}
  canLess={value === null || value > least}
  canMore={value === null || value < most}
  {onsay}
  onstep={onask}
/>
