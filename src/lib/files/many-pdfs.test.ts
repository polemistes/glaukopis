import { describe, expect, it } from 'vitest';
import type { FileView, PdfHeld, PdfHolds, SmallerEstimate } from '$lib/api/files';
import {
  answered,
  chosenOfFile,
  copiesComeTo,
  firstKinds,
  gainsLittle,
  madeOf,
  pdfsOf,
  pictureRows,
  smallerRows,
  smallerSum,
  summedKinds,
  tickedFromStart,
  toCopy,
  toMake,
  waitingFor,
  warningCounts,
  type ManyFile,
} from './many-pdfs';

const MB = 1024 * 1024;
const hash = (c: string) => c.repeat(64);

function told(name: string, before: number, about: number, images = 10): ManyFile<SmallerEstimate> {
  return { hash: hash(name[0]), name, answer: { state: 'told', value: { before, about, images } } };
}
const waiting = (name: string): ManyFile<SmallerEstimate> => ({
  hash: hash(name[0]),
  name,
  answer: { state: 'waiting' },
});
const failed = (name: string): ManyFile<SmallerEstimate> => ({
  hash: hash(name[0]),
  name,
  answer: { state: 'failed', message: 'The PDF is locked.' },
});

const names = (rows: ReturnType<typeof smallerRows>) =>
  rows.map((r) => (r.kind === 'file' ? r.file.name : `[${r.fold} ${r.count}]`));

describe('the list of many PDFs made smaller', () => {
  const files = [
    told('a.pdf', 10 * MB, 9.5 * MB), // little: 5 % smaller
    told('b.pdf', 84 * MB, 57 * MB), // 27 MB to gain
    waiting('c.pdf'),
    failed('d.pdf'),
    told('e.pdf', 200 * MB, 40 * MB), // 160 MB to gain
    told('f.pdf', 5 * MB, 5 * MB, 0), // no images
  ];

  it('stands with the most to gain first, those waiting after, and the rest folded', () => {
    expect(names(smallerRows(files, { little: false, failed: false }))).toEqual([
      'e.pdf',
      'b.pdf',
      'c.pdf',
      '[little 2]',
      '[failed 1]',
    ]);
  });

  it('shows the files of a fold under it where it is unfolded', () => {
    const rows = smallerRows(files, { little: true, failed: true });
    expect(names(rows)).toEqual([
      'e.pdf',
      'b.pdf',
      'c.pdf',
      '[little 2]',
      'a.pdf',
      'f.pdf',
      '[failed 1]',
      'd.pdf',
    ]);
    expect(rows.filter((r) => r.kind === 'file' && r.inFold).length).toBe(3);
  });

  it('calls less than a tenth smaller little, and a file with no images', () => {
    const estimate = (about: number, images = 10): SmallerEstimate => ({
      before: 100,
      about,
      images,
    });
    expect(gainsLittle(estimate(91))).toBe(true);
    expect(gainsLittle(estimate(90))).toBe(false);
    expect(gainsLittle(estimate(30))).toBe(false);
    expect(gainsLittle(estimate(30, 0))).toBe(true);
    expect(tickedFromStart(estimate(50))).toBe(true);
    expect(tickedFromStart(estimate(95))).toBe(false);
  });

  it('sums the files ticked whose estimate was told', () => {
    const ticked = new Set([hash('b'), hash('e'), hash('c')]);
    expect(smallerSum(files, ticked)).toEqual({
      count: 2,
      before: 284 * MB,
      about: 97 * MB,
    });
    expect(smallerSum(files, new Set())).toEqual({ count: 0, before: 0, about: 0 });
  });

  it('makes the files ticked in the order of the list', () => {
    const rows = smallerRows(files, { little: false, failed: false });
    const ticked = new Set([hash('b'), hash('e'), hash('a'), hash('c'), hash('d')]);
    // a is folded away but ticked by hand: still made; c is waiting and d failed: not.
    expect(toMake(smallerRows(files, { little: true, failed: true }), ticked)).toEqual([
      hash('e'),
      hash('b'),
      hash('a'),
    ]);
    expect(toMake(rows, ticked)).toEqual([hash('e'), hash('b')]);
  });

  it('puts in an answer by its place, or by its hash where the place has moved', () => {
    const list = waitingFor<SmallerEstimate>([
      { hash: hash('a'), name: 'a.pdf' },
      { hash: hash('b'), name: 'b.pdf' },
    ]);
    const one = answered(list, 1, hash('b'), { state: 'failed', message: 'no' });
    expect(one[1].answer).toEqual({ state: 'failed', message: 'no' });
    expect(one[0]).toBe(list[0]);
    const two = answered(list, 0, hash('b'), { state: 'failed', message: 'no' });
    expect(two[1].answer.state).toBe('failed');
    expect(answered(list, 0, hash('z'), { state: 'waiting' })).toBe(list);
  });

  it('takes the PDFs that exist among the files chosen', () => {
    const views = [
      { hash: hash('a'), kind: 'pdf', exists: true },
      { hash: hash('b'), kind: 'pdf', exists: false },
      { hash: hash('c'), kind: 'picture', exists: true },
    ] as unknown as FileView[];
    expect(pdfsOf(views).map((f) => f.hash)).toEqual([hash('a')]);
  });
});

function holds(kinds: PdfHeld[], over: Partial<PdfHolds> = {}): PdfHolds {
  return {
    before: 10 * MB,
    pages: 10,
    kinds,
    repeated: [],
    always: 0,
    signed: false,
    filled: false,
    ...over,
  };
}
const held = (kind: PdfHeld['kind'], count: number, bytes: number): PdfHeld => ({
  kind,
  count,
  bytes,
  ticked: kind === 'scripts' || kind === 'thumbnails' || kind === 'programs',
});
const read = (name: string, value: PdfHolds): ManyFile<PdfHolds> => ({
  hash: hash(name[0]),
  name,
  answer: { state: 'told', value },
});
const picture = (key: string) => ({
  key,
  pages: 9,
  width: 580,
  height: 70,
  bytes: 1_000,
  picture: null,
});

describe('copies of many PDFs without what is chosen', () => {
  const files: ManyFile<PdfHolds>[] = [
    read(
      'a.pdf',
      holds([held('comments', 300, 100_000), held('scripts', 1, 500)], { signed: true }),
    ),
    read(
      'b.pdf',
      holds([held('comments', 12, 4_000), held('repeated', 1, 1_000), held('forms', 2, 800)], {
        repeated: [picture('12 0')],
        filled: true,
      }),
    ),
    read('c.pdf', holds([held('programs', 37, 90_000)])),
    { hash: hash('d'), name: 'd.pdf', answer: { state: 'failed', message: 'locked' } },
  ];

  it('sums each kind over the files, in the order the kinds are listed', () => {
    expect(summedKinds(files)).toEqual([
      { kind: 'comments', count: 312, bytes: 104_000, files: 2, ticked: false },
      { kind: 'repeated', count: 1, bytes: 1_000, files: 1, ticked: false },
      { kind: 'forms', count: 2, bytes: 800, files: 1, ticked: false },
      { kind: 'scripts', count: 1, bytes: 500, files: 1, ticked: true },
      { kind: 'programs', count: 37, bytes: 90_000, files: 1, ticked: true },
    ]);
  });

  it('ticks from the start only what cannot be seen', () => {
    expect(firstKinds(summedKinds(files))).toEqual(['scripts', 'programs']);
  });

  it('copies only the files that hold something chosen, each without what it holds of it', () => {
    const choice = { kinds: firstKinds(summedKinds(files)), pictures: {} };
    expect(toCopy(files, choice)).toEqual([
      { hash: hash('a'), chosen: { kinds: ['scripts'], pictures: [] } },
      { hash: hash('c'), chosen: { kinds: ['programs'], pictures: [] } },
    ]);
    const withPicture = { kinds: ['comments' as const], pictures: { [hash('b')]: ['12 0'] } };
    expect(toCopy(files, withPicture)).toEqual([
      { hash: hash('a'), chosen: { kinds: ['comments'], pictures: [] } },
      { hash: hash('b'), chosen: { kinds: ['comments'], pictures: ['12 0'] } },
    ]);
    const b = files[1].answer.state === 'told' ? files[1].answer.value : holds([]);
    expect(chosenOfFile(b, hash('b'), { kinds: ['repeated', 'links'], pictures: {} })).toEqual({
      kinds: [],
      pictures: [],
    });
  });

  it('sums what the copies come to', () => {
    const comes = copiesComeTo(files, { kinds: ['comments'], pictures: {} });
    expect(comes.count).toBe(2);
    expect(comes.before).toBe(20 * MB);
    expect(comes.after).toBe(20 * MB - 104_000);
  });

  it('counts the files signed, and those filled in where forms are chosen', () => {
    expect(warningCounts(files, { kinds: [], pictures: {} })).toEqual({ signed: 1, filled: 0 });
    expect(warningCounts(files, { kinds: ['forms'], pictures: {} })).toEqual({
      signed: 1,
      filled: 1,
    });
  });

  it('shows the pictures repeated file by file, folded where many files have them', () => {
    const many = ['p', 'q', 'r', 's', 't'].map((c) =>
      read(
        `${c}.pdf`,
        holds([held('repeated', 2, 2_000)], { repeated: [picture('1 0'), picture('2 0')] }),
      ),
    );
    const folded = pictureRows([...files, ...many], false);
    expect(folded.map((r) => r.kind)).toEqual([
      'file',
      'picture',
      'file',
      'picture',
      'picture',
      'file',
      'picture',
      'picture',
      'more',
    ]);
    expect(folded.at(-1)).toEqual({ kind: 'more', count: 3 });
    expect(pictureRows([...files, ...many], true).filter((r) => r.kind === 'file').length).toBe(6);
  });
});

describe('what was made of many', () => {
  const view = (c: string) => ({ hash: hash(c), references: [] }) as unknown as FileView;
  it('sums what was made, and keeps for Undo only the files new to the library', () => {
    type Made = { file: FileView | null; new: boolean; before: number; after: number };
    const answers: { hash: string; value: Made | null; failed: string | null }[] = [
      {
        hash: hash('a'),
        value: { file: view('x'), new: true, before: 80, after: 20 },
        failed: null,
      },
      // The same bytes were in the library before: never taken back.
      {
        hash: hash('b'),
        value: { file: view('y'), new: false, before: 50, after: 30 },
        failed: null,
      },
      { hash: hash('c'), value: { file: null, new: false, before: 10, after: 10 }, failed: null },
      { hash: hash('d'), value: null, failed: 'locked' },
    ];
    const sum = madeOf(answers, (v) => v.file);
    expect(sum.made.map((f) => f.hash)).toEqual([hash('x'), hash('y')]);
    expect(sum.fresh).toEqual([hash('x')]);
    expect([sum.before, sum.after, sum.none, sum.failed]).toEqual([130, 50, 1, 1]);
  });
});
