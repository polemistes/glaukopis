/**
 * Many PDFs together (record 0158; stage 4 of
 * `docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md`):
 * what the windows for many show, worked out from what the core told of each
 * file. *Make smaller* for many lists each PDF with what it would come to, the
 * most to gain first, those with little to gain and those that could not be
 * read folded each into a row that unfolds, and the sum of those ticked at
 * the foot. *Make a copy without* for many sums the kinds the files hold, and
 * shows the pictures repeated file by file.
 *
 * Nothing here is done for each file more than once for a change: a list of
 * thousands is ordered once when an answer comes, and drawn by the rows in
 * view (`ui/FixedRows.svelte`).
 */

import type {
  FileView,
  PdfChosen,
  PdfHolds,
  PdfKind,
  PdfRepeated,
  SmallerEstimate,
} from '$lib/api/files';
import { comesTo, type Choice } from './copy-without.svelte';

/** Where the answer for one file is: waited for, told, or not to be had and why. */
export type Answer<T> =
  { state: 'waiting' } | { state: 'told'; value: T } | { state: 'failed'; message: string };

/** One file of many, with what the core told of it. */
export interface ManyFile<T> {
  hash: string;
  name: string;
  answer: Answer<T>;
}

/** The PDFs among these files that can be read: those whose file exists. */
export function pdfsOf(chosen: readonly FileView[]): FileView[] {
  return chosen.filter((f) => f.kind === 'pdf' && f.exists);
}

/** Files of many, each waiting for its answer, in the order given. */
export function waitingFor<T>(chosen: readonly { hash: string; name: string }[]): ManyFile<T>[] {
  return chosen.map(({ hash, name }) => ({ hash, name, answer: { state: 'waiting' } }));
}

/**
 * The files with the answer of one put in, by its place among them: a new
 * list, the others as they were. Where the place does not hold that file,
 * it is looked for by its hash.
 */
export function answered<T>(
  files: readonly ManyFile<T>[],
  index: number,
  hash: string,
  answer: Answer<T>,
): ManyFile<T>[] {
  const at = files[index]?.hash === hash ? index : files.findIndex((f) => f.hash === hash);
  if (at < 0) return files as ManyFile<T>[];
  const next = files.slice();
  next[at] = { ...files[at], answer };
  return next;
}

/** What one answer of the core is, for the list. */
export function answerOf<T>(each: { value: T | null; failed: string | null }): Answer<T> {
  if (each.value !== null) return { state: 'told', value: each.value };
  return { state: 'failed', message: each.failed ?? '' };
}

// ---- made smaller ----

/**
 * Less than this share smaller is little to gain: folded away, and not ticked
 * from the start. Stricter than the few in a hundred that one PDF's dialog
 * calls no saving (`sayEstimate`): over many files, what is worth a new file
 * beside the first is what is a tenth smaller or more.
 */
export const LITTLE = 0.1;

/** Whether making it smaller gains little: less than a tenth, or no image to make smaller. */
export function gainsLittle(estimate: SmallerEstimate): boolean {
  return estimate.images === 0 || estimate.about > estimate.before * (1 - LITTLE);
}

/** What making it smaller gains, in bytes. */
function gain(estimate: SmallerEstimate): number {
  return Math.max(0, estimate.before - estimate.about);
}

/** The folds of the list: those with little to gain, and those that could not be read. */
export type Fold = 'little' | 'failed';

/** A row of the list of many PDFs made smaller. */
export type SmallerRow =
  | { kind: 'file'; file: ManyFile<SmallerEstimate>; inFold: boolean }
  | { kind: 'fold'; fold: Fold; count: number; open: boolean };

/** What tells a row apart. */
export function rowKey(row: SmallerRow): string {
  return row.kind === 'file' ? row.file.hash : `fold:${row.fold}`;
}

/**
 * The rows of the list: those with much to gain, the most first; those still
 * waiting for their estimate, in their order; then the fold of those with
 * little to gain and the fold of those that could not be read, each with its
 * files under it where it is unfolded.
 */
export function smallerRows(
  files: readonly ManyFile<SmallerEstimate>[],
  unfolded: Readonly<Record<Fold, boolean>>,
): SmallerRow[] {
  const much: ManyFile<SmallerEstimate>[] = [];
  const little: ManyFile<SmallerEstimate>[] = [];
  const waiting: ManyFile<SmallerEstimate>[] = [];
  const failed: ManyFile<SmallerEstimate>[] = [];
  for (const file of files) {
    const answer = file.answer;
    if (answer.state === 'waiting') waiting.push(file);
    else if (answer.state === 'failed') failed.push(file);
    else if (gainsLittle(answer.value)) little.push(file);
    else much.push(file);
  }
  const byGain = (a: ManyFile<SmallerEstimate>, b: ManyFile<SmallerEstimate>) =>
    gainOf(b) - gainOf(a) || a.name.localeCompare(b.name);
  much.sort(byGain);
  little.sort(byGain);
  const rows: SmallerRow[] = [
    ...much.map((file) => ({ kind: 'file' as const, file, inFold: false })),
    ...waiting.map((file) => ({ kind: 'file' as const, file, inFold: false })),
  ];
  for (const [fold, list] of [
    ['little', little],
    ['failed', failed],
  ] as const) {
    if (!list.length) continue;
    rows.push({ kind: 'fold', fold, count: list.length, open: unfolded[fold] });
    if (unfolded[fold])
      rows.push(...list.map((file) => ({ kind: 'file' as const, file, inFold: true })));
  }
  return rows;
}

function gainOf(file: ManyFile<SmallerEstimate>): number {
  return file.answer.state === 'told' ? gain(file.answer.value) : 0;
}

/** Whether a file is ticked when its estimate comes: where it has more than a little to gain. */
export function tickedFromStart(estimate: SmallerEstimate): boolean {
  return !gainsLittle(estimate);
}

/** What the files ticked come to together: how many, what they are, and what they come to, about. */
export function smallerSum(
  files: readonly ManyFile<SmallerEstimate>[],
  ticked: ReadonlySet<string>,
): { count: number; before: number; about: number } {
  let count = 0;
  let before = 0;
  let about = 0;
  for (const file of files) {
    if (file.answer.state !== 'told' || !ticked.has(file.hash)) continue;
    count += 1;
    before += file.answer.value.before;
    about += Math.min(file.answer.value.about, file.answer.value.before);
  }
  return { count, before, about };
}

/** The files to make smaller: those ticked whose estimate was told, in the order of the list. */
export function toMake(rows: readonly SmallerRow[], ticked: ReadonlySet<string>): string[] {
  const out: string[] = [];
  for (const row of rows)
    if (row.kind === 'file' && row.file.answer.state === 'told' && ticked.has(row.file.hash))
      out.push(row.file.hash);
  return out;
}

// ---- copies without what is chosen ----

/** Every kind, in the order the window lists them (the core's `Kind::ALL`). */
export const KINDS: readonly PdfKind[] = [
  'comments',
  'repeated',
  'links',
  'bookmarks',
  'attached',
  'forms',
  'scripts',
  'thumbnails',
  'about',
  'programs',
  'unseen',
];

/** A kind summed over many files: how many, how large, in how many files, and whether it is ticked from the start. */
export interface Summed {
  kind: PdfKind;
  count: number;
  bytes: number;
  files: number;
  ticked: boolean;
}

/** The kinds the files hold, each summed over them, in the order they are listed; none that no file holds. */
export function summedKinds(files: readonly ManyFile<PdfHolds>[]): Summed[] {
  const by = new Map<PdfKind, Summed>();
  for (const file of files) {
    if (file.answer.state !== 'told') continue;
    for (const held of file.answer.value.kinds) {
      const sum = by.get(held.kind) ?? {
        kind: held.kind,
        count: 0,
        bytes: 0,
        files: 0,
        ticked: held.ticked,
      };
      sum.count += held.count;
      sum.bytes += held.bytes;
      sum.files += 1;
      by.set(held.kind, sum);
    }
  }
  return KINDS.flatMap((kind) => by.get(kind) ?? []);
}

/** What is chosen for all the files: the kinds, and the pictures repeated of each file by its hash. */
export interface ManyChoice {
  kinds: PdfKind[];
  pictures: Readonly<Record<string, readonly string[]>>;
}

/** The kinds ticked from the start among those the files hold: only what cannot be seen; no picture. */
export function firstKinds(summed: readonly Summed[]): PdfKind[] {
  return summed.filter((s) => s.ticked && s.kind !== 'repeated').map((s) => s.kind);
}

/** What is chosen of one file, as its own window would have it. */
function choiceOf(hash: string, choice: ManyChoice): Choice {
  return { kinds: choice.kinds, pictures: [...(choice.pictures[hash] ?? [])] };
}

/** What the core is asked to copy one file without: the kinds chosen it holds, and its pictures chosen. */
export function chosenOfFile(holds: PdfHolds, hash: string, choice: ManyChoice): PdfChosen {
  const held = new Set(holds.kinds.map((h) => h.kind));
  return {
    kinds: choice.kinds.filter((k) => k !== 'repeated' && held.has(k)),
    pictures: [...(choice.pictures[hash] ?? [])],
  };
}

/**
 * The files to copy, with what each is copied without: those whose reading
 * was told and that hold something chosen. A file that holds nothing chosen
 * gets no copy, which would be the file again.
 */
export function toCopy(
  files: readonly ManyFile<PdfHolds>[],
  choice: ManyChoice,
): { hash: string; chosen: PdfChosen }[] {
  const out: { hash: string; chosen: PdfChosen }[] = [];
  for (const file of files) {
    if (file.answer.state !== 'told') continue;
    const chosen = chosenOfFile(file.answer.value, file.hash, choice);
    if (chosen.kinds.length || chosen.pictures.length) out.push({ hash: file.hash, chosen });
  }
  return out;
}

/** What the files to copy are, and what their copies come to together, about. */
export function copiesComeTo(
  files: readonly ManyFile<PdfHolds>[],
  choice: ManyChoice,
): { count: number; before: number; after: number } {
  const copied = new Set(toCopy(files, choice).map((c) => c.hash));
  let before = 0;
  let after = 0;
  for (const file of files) {
    if (file.answer.state !== 'told' || !copied.has(file.hash)) continue;
    before += file.answer.value.before;
    after += comesTo(file.answer.value, choiceOf(file.hash, choice));
  }
  return { count: copied.size, before, after };
}

/** How many of the files are signed, and how many have a form filled in that goes with the forms chosen. */
export function warningCounts(
  files: readonly ManyFile<PdfHolds>[],
  choice: ManyChoice,
): { signed: number; filled: number } {
  let signed = 0;
  let filled = 0;
  const forms = choice.kinds.includes('forms');
  for (const file of files) {
    if (file.answer.state !== 'told') continue;
    if (file.answer.value.signed) signed += 1;
    if (forms && file.answer.value.filled) filled += 1;
  }
  return { signed, filled };
}

/** How many files with pictures repeated are shown before the rest are unfolded. */
export const FOLDED_FILES = 3;

/** A row of the pictures repeated, file by file. */
export type PictureRow =
  | { kind: 'file'; hash: string; name: string }
  | { kind: 'picture'; hash: string; picture: PdfRepeated }
  | { kind: 'more'; count: number };

export function pictureRowKey(row: PictureRow): string {
  if (row.kind === 'file') return `file:${row.hash}`;
  if (row.kind === 'picture') return `picture:${row.hash}:${row.picture.key}`;
  return 'more';
}

/**
 * The pictures repeated, file by file: each file's name, then its pictures;
 * where more files have them than a few, only the first few, and a row that
 * unfolds the rest.
 */
export function pictureRows(files: readonly ManyFile<PdfHolds>[], unfolded: boolean): PictureRow[] {
  const having = files.filter((f) => f.answer.state === 'told' && f.answer.value.repeated.length);
  const shown = unfolded ? having : having.slice(0, FOLDED_FILES);
  const rows: PictureRow[] = [];
  for (const file of shown) {
    if (file.answer.state !== 'told') continue;
    rows.push({ kind: 'file', hash: file.hash, name: file.name });
    for (const picture of file.answer.value.repeated)
      rows.push({ kind: 'picture', hash: file.hash, picture });
  }
  if (shown.length < having.length)
    rows.push({ kind: 'more', count: having.length - shown.length });
  return rows;
}

// ---- what was made ----

/** What was made of many, in sum: the files made, those new to the library, and the sizes together. */
export function madeOf<T extends { new: boolean; before: number; after: number }>(
  answers: readonly { hash: string; value: T | null; failed: string | null }[],
  fileOf: (value: T) => FileView | null,
): {
  made: FileView[];
  fresh: string[];
  before: number;
  after: number;
  none: number;
  failed: number;
} {
  const made: FileView[] = [];
  const fresh: string[] = [];
  let before = 0;
  let after = 0;
  let none = 0;
  let failed = 0;
  for (const each of answers) {
    if (!each.value) {
      failed += 1;
      continue;
    }
    const file = fileOf(each.value);
    if (!file) {
      none += 1;
      continue;
    }
    made.push(file);
    if (each.value.new) fresh.push(file.hash);
    before += each.value.before;
    after += each.value.after;
  }
  return { made, fresh, before, after, none, failed };
}
