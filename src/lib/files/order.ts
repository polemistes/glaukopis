/**
 * The orders the lists of files are shown in. A list is sorted when the
 * files or the order change, and what is searched for is filtered out of
 * the sorted list, which keeps its order: sorted again with each letter
 * typed in the search, a list of thousands of files made the field stutter.
 */

import type { FileView } from '$lib/api/files';
import type { FileColumn } from './columns';
import { referenceWords } from './store.svelte';

/** What the files are sorted by: a column of the list (record 0168). */
export type FileSortKey = FileColumn;

/** One for all the lists: made once, not for every sort. */
const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });

const byName = (a: FileView, b: FileView) => collator.compare(a.name, b.name);

const KINDS: FileView['kind'][] = ['pdf', 'picture', 'document', 'font', 'other'];

/**
 * The files in an order of the files view. By their reference, its people
 * and year as the short form says them, made once, not twice for every
 * comparison; the files that have none go last, whatever the direction. By
 * their folder, its name as the list says it (`folderOf`), then by their
 * own names; the words of each made once too.
 */
export function sortFiles(
  files: readonly FileView[],
  key: FileSortKey,
  descending: boolean,
  folderOf: (file: FileView) => string = () => '',
): FileView[] {
  if (key === 'reference') {
    const said = new Map<FileView, string | null>();
    for (const f of files) said.set(f, f.references[0] ? referenceWords(f.references[0]) : null);
    return files.slice().sort((a, b) => {
      const x = said.get(a)!;
      const y = said.get(b)!;
      if (x === null || y === null)
        return (x !== null ? -1 : 0) + (y !== null ? 1 : 0) || byName(a, b);
      const order = collator.compare(x, y) || byName(a, b);
      return descending ? -order : order;
    });
  }
  if (key === 'folder') {
    const names = new Map<FileView, string>();
    for (const f of files) names.set(f, folderOf(f));
    const sorted = files
      .slice()
      .sort((a, b) => collator.compare(names.get(a)!, names.get(b)!) || byName(a, b));
    return descending ? sorted.reverse() : sorted;
  }
  const compare: Record<
    Exclude<FileSortKey, 'reference' | 'folder'>,
    (a: FileView, b: FileView) => number
  > = {
    name: byName,
    // The kinds in the order the filter names them: PDF, image, document, other.
    kind: (a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || byName(a, b),
    added: (a, b) => a.added.localeCompare(b.added) || byName(a, b),
    size: (a, b) => a.size - b.size || byName(a, b),
  };
  const sorted = files.slice().sort(compare[key]);
  return descending ? sorted.reverse() : sorted;
}

/** The files to choose for a reference: those that belong to none first, then by name. */
export function forChoosing(files: readonly FileView[]): FileView[] {
  return files
    .slice()
    .sort(
      (a, b) => Number(a.references.length > 0) - Number(b.references.length > 0) || byName(a, b),
    );
}
