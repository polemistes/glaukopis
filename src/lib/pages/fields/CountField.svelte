<script lang="ts">
  /** A whole number: written, or one less and one more. */
  import { numberRead, numberTold } from './numbers';
  import { toldAgain } from './again';
  import Stepped from './Stepped.svelte';

  interface Props {
    label: string;
    /** Nothing where it is not said. */
    value: number | null;
    onchange: (value: number | null) => void;
    least?: number;
    most?: number;
    /** How many less and more go by: the pages of a book by the two of a leaf. */
    step?: number;
    /** How it is told, with what it is a number of: `5 letters`. */
    told?: (value: number) => string;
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
    step = 1,
    told = (n) => numberTold(n),
    zero,
    none,
    from,
    mixed = false,
    each = false,
    onask,
  }: Props = $props();

  /** As it is, and as it was just said to be until that comes back. */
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
    if (read === null || !Number.isInteger(read) || read < least || read > most) return false;
    say(read);
    return true;
  }
  function onstep(way: -1 | 1) {
    say(Math.min(most, Math.max(least, now === null ? (from ?? least) : now + way * step)));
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
        : told(now)}
  written={now === null ? '' : String(now)}
  nothing={now === null || (now === 0 && zero !== undefined)}
  {now}
  {least}
  most={most === Infinity ? undefined : most}
  canLess={now === null || now > least}
  canMore={now === null || now < most}
  {onsay}
  onstep={onask && (each || (mixed && now === null)) ? onask : onstep}
/>
