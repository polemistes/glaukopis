/**
 * The columns of the list of files (record 0168): which are shown, in what
 * order, how wide; the writer arranges them under the row of headings, and
 * they are kept in the settings (`filesView.columns`). From the start:
 * Folder, File name, Size, Reference. Date (when the file was taken in) and
 * Type are offered too. Folder is drawn only where the list holds files of
 * several folders.
 */

export type FileColumn = 'folder' | 'name' | 'size' | 'reference' | 'added' | 'kind';

/** Every column, in the order the menu of columns offers them. */
export const ALL_COLUMNS: readonly FileColumn[] = [
  'folder',
  'name',
  'size',
  'reference',
  'added',
  'kind',
];

/** A column shown, and how wide it is, in pixels. */
export interface ColumnSetting {
  id: FileColumn;
  width: number;
}

/** How wide each column is from the start, and how narrow and wide it may be dragged. */
export const WIDTHS: Record<FileColumn, { width: number; min: number; max: number }> = {
  folder: { width: 140, min: 60, max: 600 },
  name: { width: 240, min: 80, max: 1000 },
  size: { width: 80, min: 56, max: 200 },
  reference: { width: 380, min: 100, max: 1600 },
  added: { width: 110, min: 76, max: 260 },
  kind: { width: 90, min: 60, max: 220 },
};

/** The columns from the start. */
export const FIRST_COLUMNS: readonly ColumnSetting[] = (
  ['folder', 'name', 'size', 'reference'] as const
).map((id) => ({ id, width: WIDTHS[id].width }));

const isColumn = (id: unknown): id is FileColumn => ALL_COLUMNS.includes(id as FileColumn);

/** A width within the column's limits; one not known is the column's first width. */
export function widthOf(id: FileColumn, width: unknown): number {
  const { width: first, min, max } = WIDTHS[id];
  const w = typeof width === 'number' && Number.isFinite(width) && width > 0 ? width : first;
  return Math.round(Math.min(max, Math.max(min, w)));
}

/**
 * The columns as they were kept, read with care: what is no column, or a
 * column twice, is left out, and a width out of bounds is brought within
 * them. Where nothing is left that shows anything in a single folder (only
 * Folder, or none), the columns from the start.
 */
export function columnsOf(kept: unknown): ColumnSetting[] {
  if (!Array.isArray(kept)) return FIRST_COLUMNS.map((c) => ({ ...c }));
  const seen = new Set<FileColumn>();
  const columns: ColumnSetting[] = [];
  for (const c of kept) {
    const id = (c as { id?: unknown })?.id;
    if (!isColumn(id) || seen.has(id)) continue;
    seen.add(id);
    columns.push({ id, width: widthOf(id, (c as { width?: unknown }).width) });
  }
  return columns.some((c) => c.id !== 'folder') ? columns : FIRST_COLUMNS.map((c) => ({ ...c }));
}

/** The columns with one moved to stand before another, or at the end. */
export function moved(
  columns: readonly ColumnSetting[],
  id: FileColumn,
  before: FileColumn | null,
): ColumnSetting[] {
  const column = columns.find((c) => c.id === id);
  if (!column || id === before) return columns.slice();
  const rest = columns.filter((c) => c.id !== id);
  const at = before ? rest.findIndex((c) => c.id === before) : -1;
  return at < 0 ? [...rest, column] : [...rest.slice(0, at), column, ...rest.slice(at)];
}

/** The columns with one at another width, within its limits. */
export function resized(
  columns: readonly ColumnSetting[],
  id: FileColumn,
  width: number,
): ColumnSetting[] {
  return columns.map((c) => (c.id === id ? { id, width: widthOf(id, width) } : c));
}

/** Whether a column may be taken out: not the last one that shows anything in a single folder. */
export function canTakeOut(columns: readonly ColumnSetting[], id: FileColumn): boolean {
  return id === 'folder' || columns.some((c) => c.id !== id && c.id !== 'folder');
}

/** The columns with one taken out, or put back, at the end and at its first width. */
export function toggled(columns: readonly ColumnSetting[], id: FileColumn): ColumnSetting[] {
  if (columns.some((c) => c.id === id))
    return canTakeOut(columns, id) ? columns.filter((c) => c.id !== id) : columns.slice();
  return [...columns, { id, width: WIDTHS[id].width }];
}

/** The columns drawn: Folder only where the list holds files of several folders. */
export function drawn(columns: readonly ColumnSetting[], folders: boolean): ColumnSetting[] {
  return folders ? columns.slice() : columns.filter((c) => c.id !== 'folder');
}

/** Whether the files are sorted the other way first by a column: the newest and the largest first. */
export const firstDescending = (id: FileColumn) => id === 'added' || id === 'size';
