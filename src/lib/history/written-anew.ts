/**
 * Text that was written anew in the same words.
 *
 * What stands in a line and is no text, a note, a citation, a new line, parts the words before it from
 * those after it: each are a text of their own in Yjs. Where such a thing is put in or taken out, the
 * rest of the paragraph is therefore deleted in the one text and written again in another, by whoever
 * did that; and undo writes again what it brings back. By its items alone the rest of the paragraph
 * would have been taken out and put in, all of it. It is told by its words here: what was written
 * again is the same, what was changed in it since is found, and it is by the one who wrote it first.
 */

import type * as Y from 'yjs';
import { runsWithin } from './moments';
import type { Items, Piece } from './types';

/** A piece as it was read, before it is known what of it was written anew. */
export interface Read {
  piece: Piece;
  /** The text of XML it stands in; nothing for what is no text. */
  text: Y.XmlText | null;
  /** What formats it, which goes with its first letter. */
  formats: Items;
  /**
   * Of words that were both written and deleted between the two moments: who wrote them. They are in
   * neither text, and are read for those that were written anew after them.
   */
  passed?: { maker: string | null };
}

const alike = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Items of two, together. */
function both(a: Items, b: Items): Items {
  const out: Items = { ...b };
  for (const [client, ranges] of Object.entries(a))
    out[Number(client)] = [...ranges, ...(out[Number(client)] ?? [])];
  return out;
}

/** So many signs of what is gone that are the same as those of what has come, each from a place in all of it. */
type Same = [gone: number, come: number, length: number];

/** The texts of some reads as one, and which of them a place in it is in. */
interface Joined {
  reads: Read[];
  starts: number[];
  text: string;
}

function joined(reads: Read[]): Joined {
  const starts: number[] = [];
  let text = '';
  for (const read of reads) {
    starts.push(text.length);
    text += read.piece.text;
  }
  return { reads, starts, text };
}

function readAt({ starts }: Joined, at: number): number {
  let low = 0;
  let high = starts.length - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (starts[mid] <= at) low = mid;
    else high = mid - 1;
  }
  return low;
}

interface Word {
  at: number;
  word: string;
  read: Read;
}

/** The words and the spaces of what was read; one ends where the text of Yjs that it is in does. */
function wordsOf({ reads, starts, text }: Joined): Word[] {
  const out: Word[] = [];
  for (let n = 0; n < reads.length;) {
    let end = n + 1;
    while (end < reads.length && reads[end].text === reads[n].text) end++;
    const from = starts[n];
    for (const found of text.slice(from, starts[end]).matchAll(/\s+|\S+/gu)) {
      const at = from + found.index;
      while (n + 1 < end && starts[n + 1] <= at) n++;
      out.push({ at, word: found[0], read: reads[n] });
    }
    n = end;
  }
  return out;
}

/** How many pairs of words are compared at most; beyond it, only what begins and ends alike is found. */
const COMPARED = 2_000_000;

/** The most words that two lists have in common, in order. */
function common(a: Word[], b: Word[], same: (a: Word, b: Word) => boolean): [Word, Word][] {
  let first = 0;
  while (first < a.length && first < b.length && same(a[first], b[first])) first++;
  let last = 0;
  while (
    last < a.length - first &&
    last < b.length - first &&
    same(a[a.length - 1 - last], b[b.length - 1 - last])
  )
    last++;
  const out = a.slice(0, first).map((word, i): [Word, Word] => [word, b[i]]);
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

const letters = (words: Word[]) =>
  words.reduce((sum, { word }) => sum + (word.trim() ? word.length : 0), 0);

/**
 * What was deleted in one text and written again in another: most of it, else they are other words.
 * First of what stood there before, whoever it was that wrote it again last; and then of what someone
 * wrote since, and another deleted and wrote again: that is still by the one who wrote it.
 */
function betweenTexts(gone: Joined, come: Joined, known: Same[]): Same[] {
  if (new Set([...gone.reads, ...come.reads].map((r) => r.text)).size < 2) return [];
  const apart = (words: Word[], side: 0 | 1) =>
    words.filter(({ at }) => !known.some((s) => at >= s[side] && at < s[side] + s[2]));
  let [was, is] = [apart(wordsOf(gone), 0), apart(wordsOf(come), 1)];
  const out: Same[] = [];
  const pair = (which: (gone: Read) => boolean, may: (gone: Read, come: Read) => boolean) => {
    // Each text by itself: they need not stand in the order in which they are read.
    const texts = new Map<Read['text'], Word[]>();
    for (const word of was) {
      if (!which(word.read)) continue;
      const words = texts.get(word.read.text);
      if (words) words.push(word);
      else texts.set(word.read.text, [word]);
    }
    for (const [text, words] of [...texts].sort(([, a], [, b]) => b.length - a.length)) {
      const others = is.filter(({ read }) => read.text !== text);
      const pairs = common(words, others, (x, y) => x.word === y.word && may(x.read, y.read));
      const most = Math.min(letters(words), letters(others));
      if (!pairs.length || letters(pairs.map(([x]) => x)) * 2 < most) continue;
      out.push(...pairs.map(([x, y]): Same => [x.at, y.at, x.word.length]));
      const paired = new Set(pairs.flat());
      was = was.filter((word) => !paired.has(word));
      is = is.filter((word) => !paired.has(word));
    }
  };
  pair(
    (gone) => !gone.passed,
    () => true,
  );
  pair(
    (gone) => !!gone.passed && gone.passed.maker !== gone.piece.by,
    (gone, come) => gone.piece.by === come.piece.by,
  );
  return out;
}

/** What was deleted and is there again as it was, side by side in the same text, as undo writes it. */
function broughtBack(reads: Read[], gone: Joined, come: Joined): Same[] {
  const out: Same[] = [];
  for (let i = 0; i < reads.length;) {
    const { text, piece } = reads[i];
    let end = i;
    while (
      end < reads.length &&
      text &&
      reads[end].text === text &&
      reads[end].piece.status !== 'same' &&
      reads[end].piece.by === piece.by
    )
      end++;
    const some = reads.slice(i, end);
    const was = some.filter((r) => r.piece.status === 'removed');
    const is = some.filter((r) => r.piece.status === 'added');
    const words = (list: Read[]) => list.map((r) => r.piece.text).join('');
    if (was.length && is.length && words(was) === words(is)) {
      // Each by where it is among all that is gone, or has come: they stand there one after another.
      const from = gone.starts[gone.reads.indexOf(was[0])];
      const to = come.starts[come.reads.indexOf(is[0])];
      out.push([from, to, words(was).length]);
    }
    i = Math.max(end, i + 1);
  }
  return out;
}

/** A part of a read, and what it is the same as. */
interface Part {
  read: Read;
  from: number;
  to: number;
  twin?: Part;
}

/** Cuts the reads where what is the same begins and ends, and pairs the parts. */
function parted(gone: Joined, come: Joined, sames: Same[]) {
  const parts = new Map<Read, Part[]>();
  const cut = (all: Joined, at: number, length: number): Part => {
    const n = readAt(all, at);
    const from = at - all.starts[n];
    return { read: all.reads[n], from, to: from + length };
  };
  const left = ({ reads, starts }: Joined, at: number) => {
    const n = readAt({ reads, starts, text: '' }, at);
    return starts[n] + reads[n].piece.text.length - at;
  };
  for (const [g, c, length] of sames) {
    for (let done = 0; done < length;) {
      const step = Math.min(length - done, left(gone, g + done), left(come, c + done));
      const was = cut(gone, g + done, step);
      const is = cut(come, c + done, step);
      was.twin = is;
      is.twin = was;
      for (const part of [was, is]) {
        const others = parts.get(part.read);
        if (others) others.push(part);
        else parts.set(part.read, [part]);
      }
      done += step;
    }
  }
  /** A read in all its parts, in order. */
  return (read: Read): Part[] => {
    const out: Part[] = [];
    let at = 0;
    for (const part of (parts.get(read) ?? []).sort((a, b) => a.from - b.from)) {
      if (part.from > at) out.push({ read, from: at, to: part.from });
      out.push(part);
      at = part.to;
    }
    const end = read.piece.text.length;
    if (at < end || !out.length) out.push({ read, from: at, to: end });
    return out;
  };
}

function pieceOf({ read, from, to, twin }: Part): Read {
  const { piece } = read;
  const whole = from === 0 && to === piece.text.length;
  const out: Piece = whole
    ? { ...piece }
    : { ...piece, text: piece.text.slice(from, to), runs: runsWithin(piece.runs, from, to) };
  if (twin?.read.passed) out.by = twin.read.passed.maker;
  else if (twin) {
    const was = twin.read.piece;
    out.status = 'same';
    out.by = null;
    out.was = runsWithin(was.runs, twin.from, twin.to);
    if (!alike(was.marks, piece.marks)) {
      out.marksBefore = was.marks;
      out.marksBy = piece.by;
    }
  }
  return { ...read, piece: out, formats: from === 0 ? read.formats : {} };
}

/**
 * The pieces with what was written anew as the same, in the order they are read: what was taken out
 * of it since stands where it stood among those words, and not where they were before.
 */
export function withoutRewriting(reads: Read[]): Read[] {
  const gone = joined(reads.filter((r) => r.text && r.piece.status === 'removed'));
  const come = joined(reads.filter((r) => r.text && r.piece.status === 'added'));
  const standing = () => reads.filter((r) => !r.passed);
  if (!gone.text || !come.text) return standing();
  const back = broughtBack(reads, gone, come);
  const sames = [...back, ...betweenTexts(gone, come, back)];
  if (!sames.length) return standing();

  const partsOf = parted(gone, come, sames);
  const all = reads.flatMap((read) => partsOf(read));
  const isGone = (part: Part | undefined) => part?.read.piece.status === 'removed';
  /** The next that was written anew among what is gone, to one side of a part. */
  const near = (at: number, step: 1 | -1): Part | undefined => {
    let i = at + step;
    while (isGone(all[i]) && !all[i].twin) i += step;
    return isGone(all[i]) ? all[i].twin : undefined;
  };
  const before = new Map<Part, Part[]>();
  const after = new Map<Part, Part[]>();
  const put = (into: Map<Part, Part[]>, at: Part, part: Part) =>
    into.set(at, [...(into.get(at) ?? []), part]);
  const base: Part[] = [];
  all.forEach((part, i) => {
    if (!isGone(part)) return void base.push(part);
    if (part.twin || part.read.passed) {
      // What formats the text from there on is counted with what stands after it.
      const next = all.slice(i + 1).find((one) => !one.read.passed && !(isGone(one) && one.twin));
      if (part.from === 0 && next) next.read.formats = both(part.read.formats, next.read.formats);
      return;
    }
    const follows = near(i, -1);
    const leads = follows ? undefined : near(i, 1);
    if (follows) put(after, follows, part);
    else if (leads) put(before, leads, part);
    else base.push(part);
  });
  return base
    .flatMap((part) => [...(before.get(part) ?? []), part, ...(after.get(part) ?? [])])
    .map(pieceOf);
}
