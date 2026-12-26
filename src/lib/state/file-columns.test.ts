import { describe, expect, it } from 'vitest';
import type { ColumnSetting } from '$lib/api/arrangement';
import {
  canTakeOut,
  columnsOf,
  drawn,
  FIRST_COLUMNS,
  moved,
  resized,
  toggled,
  WIDTHS,
} from './file-columns';

const ids = (columns: ColumnSetting[]) => columns.map((c) => c.id);

describe('the columns of the list of files', () => {
  it('are Folder, File name, Size and Reference from the start', () => {
    expect(ids(columnsOf(undefined))).toEqual(['folder', 'name', 'size', 'reference']);
    expect(columnsOf(undefined)).not.toBe(FIRST_COLUMNS);
  });

  it('are read with care: no column twice, none unknown, widths within bounds', () => {
    const kept = [
      { id: 'size', width: 99999 },
      { id: 'title', width: 100 },
      { id: 'size', width: 70 },
      { id: 'kind', width: 'wide' },
      { id: 'added', width: 2 },
    ];
    expect(columnsOf(kept)).toEqual([
      { id: 'size', width: WIDTHS.size.max },
      { id: 'kind', width: WIDTHS.kind.width },
      { id: 'added', width: WIDTHS.added.min },
    ]);
    // Only Folder, or nothing, shows nothing in a single folder: the columns from the start.
    expect(ids(columnsOf([{ id: 'folder', width: 100 }]))).toEqual(ids(columnsOf(undefined)));
    expect(ids(columnsOf([]))).toEqual(ids(columnsOf(undefined)));
  });

  it('are moved before another, or to the end', () => {
    const first = columnsOf(undefined);
    expect(ids(moved(first, 'reference', 'name'))).toEqual(['folder', 'reference', 'name', 'size']);
    expect(ids(moved(first, 'folder', null))).toEqual(['name', 'size', 'reference', 'folder']);
    expect(ids(moved(first, 'name', 'name'))).toEqual(ids(first));
  });

  it('are resized within their bounds', () => {
    const first = columnsOf(undefined);
    expect(resized(first, 'name', 20).find((c) => c.id === 'name')!.width).toBe(WIDTHS.name.min);
    expect(resized(first, 'name', 333).find((c) => c.id === 'name')!.width).toBe(333);
  });

  it('are taken out and put back at the end, the last that shows anything staying', () => {
    let columns = columnsOf(undefined);
    columns = toggled(columns, 'size');
    expect(ids(columns)).toEqual(['folder', 'name', 'reference']);
    columns = toggled(columns, 'added');
    expect(ids(columns)).toEqual(['folder', 'name', 'reference', 'added']);
    columns = toggled(toggled(toggled(columns, 'name'), 'reference'), 'added');
    expect(ids(columns)).toEqual(['folder', 'added']);
    expect(canTakeOut(columns, 'added')).toBe(false);
    expect(ids(toggled(columns, 'added'))).toEqual(['folder', 'added']);
    expect(canTakeOut(columns, 'folder')).toBe(true);
  });

  it('draw Folder only where files of several folders are listed', () => {
    const first = columnsOf(undefined);
    expect(ids(drawn(first, true))).toEqual(['folder', 'name', 'size', 'reference']);
    expect(ids(drawn(first, false))).toEqual(['name', 'size', 'reference']);
  });
});
