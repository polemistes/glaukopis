/**
 * An image as the ground of a page or a box, as a design says it where a colour would stand:
 * `image(<hash>.<extension> <name>, whole, 40%)`. The name is what its file is called, written as in an address, so that
 * nothing in it ends what is said; `whole` says that all of it is seen, where it else fills the room and is cut; and the
 * last is how much of it shows, where that is not all. The core reads it in `crates/pages/src/read/behind.rs`.
 *
 * A project uses such an image as one that stands in a text (`Project.usedPictures`): it is found where it is said, and
 * nothing is kept beside that.
 */

/** An image as a ground: its file, by its hash, how it fits its room, and how much of it shows, 1 for all. */
export interface GroundImage {
  file: string;
  extension: string;
  name: string;
  fit: 'fill' | 'whole';
  opacity: number;
}

const IMAGE = /^image\(([0-9a-f]{64})(?:\.([^\s,]*))?(?:\s+([^,]*))?((?:,[^,]*)*)\)$/i;

/** A name as it was before it was written as in an address; as it stands where it is no such thing. */
function plainName(written: string): string {
  try {
    return decodeURIComponent(written);
  } catch {
    return written;
  }
}

/** The image that is said as a ground; nothing where that is a colour, or cannot be read. */
export function groundImageRead(said: string): GroundImage | null {
  const found = IMAGE.exec(said.trim());
  if (!found) return null;
  const [, file, extension = '', name = '', rest] = found;
  const out: GroundImage = {
    file,
    extension: extension.toLowerCase(),
    name: plainName(name.trim()),
    fit: 'fill',
    opacity: 1,
  };
  for (const part of rest.split(',').slice(1)) {
    const word = part.trim();
    const share = /^(\d+(?:\.\d+)?)\s*%$/.exec(word);
    if (share) out.opacity = Math.min(1, Number(share[1]) / 100);
    else if (word === 'fill' || word === 'whole') out.fit = word;
    else return null;
  }
  return out;
}

/** An image as a design says it for a ground. */
export function groundImageWritten({ file, extension, name, fit, opacity }: GroundImage): string {
  const called = encodeURIComponent(name.replace(/\p{Surrogate}/gu, ''));
  const says = [
    `${file}${extension ? `.${extension}` : ''}${called ? ` ${called}` : ''}`,
    ...(fit === 'whole' ? ['whole'] : []),
    ...(opacity < 1 ? [`${Math.round(Math.max(0, opacity) * 100)}%`] : []),
  ];
  return `image(${says.join(', ')})`;
}

const isPlain = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype;

/** What some values hold, which are the same objects for as long as they say the same. */
const known = new WeakMap<object, readonly GroundImage[]>();

/** The images that are the ground of anything in what is said of pages, each file once. */
export function groundImagesIn(value: unknown): readonly GroundImage[] {
  if (typeof value === 'string') {
    const image = value.startsWith('image(') ? groundImageRead(value) : null;
    return image ? [image] : [];
  }
  if (!value || !(Array.isArray(value) || isPlain(value))) return [];
  let out = known.get(value);
  if (!out) {
    const all = new Map<string, GroundImage>();
    for (const one of Object.values(value))
      for (const image of groundImagesIn(one)) if (!all.has(image.file)) all.set(image.file, image);
    known.set(value, (out = [...all.values()]));
  }
  return out;
}

/** The same with another file in the place of one, wherever that is a ground: the value itself where it is nowhere. */
export function groundImagesSwapped<T>(
  value: T,
  from: string,
  to: Pick<GroundImage, 'file' | 'extension' | 'name'>,
): T {
  if (!groundImagesIn(value).some((image) => image.file === from)) return value;
  if (typeof value === 'string')
    return groundImageWritten({ ...groundImageRead(value)!, ...to }) as T;
  if (Array.isArray(value)) return value.map((one) => groundImagesSwapped(one, from, to)) as T;
  return Object.fromEntries(
    Object.entries(value as object).map(([key, one]) => [key, groundImagesSwapped(one, from, to)]),
  ) as T;
}
