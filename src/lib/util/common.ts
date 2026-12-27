/** How many pairs are compared at most; beyond it, only what begins and ends alike is found. */
const COMPARED = 2_000_000;

/** The most that two lists have in common, in the order of both: pairs of what is the same. */
export function common<A, B>(a: A[], b: B[], same: (a: A, b: B) => boolean): [A, B][] {
  let first = 0;
  while (first < a.length && first < b.length && same(a[first], b[first])) first++;
  let last = 0;
  while (
    last < a.length - first &&
    last < b.length - first &&
    same(a[a.length - 1 - last], b[b.length - 1 - last])
  )
    last++;
  const out = a.slice(0, first).map((one, i): [A, B] => [one, b[i]]);
  const [n, m] = [a.length - first - last, b.length - first - last];
  if (n && m && n * m <= COMPARED) {
    const most = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--)
      for (let j = m - 1; j >= 0; j--)
        most[i][j] = same(a[first + i], b[first + j])
          ? most[i + 1][j + 1] + 1
          : Math.max(most[i + 1][j], most[i][j + 1]);
    for (let i = 0, j = 0; i < n && j < m;) {
      if (same(a[first + i], b[first + j])) out.push([a[first + i++], b[first + j++]]);
      else if (most[i + 1][j] >= most[i][j + 1]) i++;
      else j++;
    }
  }
  for (let i = last; i > 0; i--) out.push([a[a.length - i], b[b.length - i]]);
  return out;
}
