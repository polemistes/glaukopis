/**
 * A photograph of the camera screen as a file to be sent (stage 5 of
 * `docs/plans/snippets-and-stacks.md`, *Catching on the phone*).
 */

const two = (n: number) => String(n).padStart(2, '0');

/** The name of the `n`th photograph taken at `at`: `photograph-2026-11-25-143207-1.jpg`. */
export function photographName(at: Date, n: number): string {
  const day = `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`;
  const time = `${two(at.getHours())}${two(at.getMinutes())}${two(at.getSeconds())}`;
  return `photograph-${day}-${time}-${n}.jpg`;
}

/** A photograph the camera screen took, the `n`th, as a file named by when it was taken. */
export async function photographFile(blob: Blob, n: number, at = new Date()): Promise<File> {
  return new File([blob], photographName(at, n), { type: blob.type || 'image/jpeg' });
}
