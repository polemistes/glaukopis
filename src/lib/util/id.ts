const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

/** A random id of twelve letters and digits: about 71 bits. */
export function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  let out = '';
  for (const b of bytes) out += ALPHABET[b % 62];
  return out;
}

/** An id as `newId` makes them, which is the same each time that it is made of the same words. */
export function idOf(words: string): string {
  const mixed = [0x811c9dc5, 0x9e3779b9, 0x2545f491];
  const by = [0x01000193, 0x85ebca6b, 0xc2b2ae35];
  for (let i = 0; i < words.length; i++)
    for (const [n, factor] of by.entries())
      mixed[n] = Math.imul(mixed[n] ^ (words.charCodeAt(i) + n), factor);
  let out = '';
  for (const [n, factor] of by.entries()) {
    let one = mixed[n] ^ (mixed[n] >>> 15);
    for (let i = 0; i < 4; i++) {
      one = Math.imul(one ^ (one >>> 13), factor);
      out += ALPHABET[((one ^ (one >>> 16)) >>> 0) % 62];
    }
  }
  return out;
}
