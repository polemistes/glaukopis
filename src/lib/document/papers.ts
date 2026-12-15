/** The papers a page may be of, by what each is called everywhere. */
const PAPERS: Readonly<Record<string, string>> = {
  a4: 'A4',
  letter: 'US Letter',
  a5: 'A5',
  b5: 'B5',
  legal: 'US Legal',
};

/** What a paper is called; nothing for a size of its own, or one not known. */
export const paperName = (size: string): string | undefined => PAPERS[size];

/** How large each paper is, in millimetres, as the core has them (`PAPERS` of `templates/mod.rs`). */
const SIZES: Readonly<Record<string, readonly [number, number]>> = {
  a4: [210, 297],
  letter: [215.9, 279.4],
  a5: [148, 210],
  b5: [176, 250],
  legal: [215.9, 355.6],
};

/** Points in a millimetre. */
const MILLIMETRE = 72 / 25.4;

/** The papers by their names, in the order they are offered. */
export const PAPER_NAMES: readonly string[] = Object.keys(PAPERS);

/** How large a paper is, standing, in points; nothing for one not known. */
export function paperSize(name: string): { width: number; height: number } | undefined {
  const size = SIZES[name];
  return size && { width: size[0] * MILLIMETRE, height: size[1] * MILLIMETRE };
}

/**
 * The paper a size is, in points either way round, to within two points, as the
 * printing of the system takes it; nothing where it is none of them.
 */
export function paperOfSize(width: number, height: number): string | undefined {
  const [short, long] = [Math.min(width, height), Math.max(width, height)];
  return PAPER_NAMES.find((name) => {
    const size = paperSize(name)!;
    return Math.abs(size.width - short) <= 2 && Math.abs(size.height - long) <= 2;
  });
}
