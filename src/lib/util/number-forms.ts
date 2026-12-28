/** Over this a number is written in figures whatever its form: the Romans had none for it, and in letters it would be a line of them. */
const MOST = 3999;

/** A number in a form, `1`, `i`, `I`, `a` or `A`, as the pages write it (`number` in `crates/pages/src/read/counting.rs`). */
export function numberIn(form: string, n: number): string {
  if (n > MOST) return String(n);
  if (form === 'i' || form === 'I') {
    const roman = romanOf(n);
    return form === 'I' ? roman.toUpperCase() : roman;
  }
  if ((form === 'a' || form === 'A') && n > 0) {
    const letter = String.fromCharCode(form.charCodeAt(0) + ((n - 1) % 26));
    return letter.repeat(Math.floor((n - 1) / 26) + 1);
  }
  return String(n);
}

function romanOf(n: number): string {
  if (n <= 0) return String(n);
  const marks: [number, string][] = [
    [1000, 'm'],
    [900, 'cm'],
    [500, 'd'],
    [400, 'cd'],
    [100, 'c'],
    [90, 'xc'],
    [50, 'l'],
    [40, 'xl'],
    [10, 'x'],
    [9, 'ix'],
    [5, 'v'],
    [4, 'iv'],
    [1, 'i'],
  ];
  let out = '';
  for (const [value, mark] of marks)
    while (n >= value) {
      out += mark;
      n -= value;
    }
  return out;
}
