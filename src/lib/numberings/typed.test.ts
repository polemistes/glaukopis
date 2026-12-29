import { describe, expect, it } from 'vitest';
import type { Numbering } from '$lib/api/numberings';
import type { Block, Inline } from '$lib/api/text';
import { countText, NOTHING_COUNTED, unitsOf, type Reaching } from '$lib/project/model/numberings';
import { linemark, paragraph } from '$lib/project/model/text';
import {
  becomingOf,
  findLike,
  followingOf,
  likeAt,
  numberingFor,
  type Like,
  type Typed,
} from './typed';
import { KINDS } from '$lib/document/typed';

/** Words with what is between `^` raised, and what is between `*` in italics. */
const line = (words: string): Inline[] =>
  words.split(/(\^[^^]*\^|\*[^*]*\*)/).flatMap((part): Inline[] => {
    const mark = { '^': 'sup', '*': 'em' }[part[0]];
    if (!part) return [];
    return [
      mark && part.length > 1
        ? { kind: 'text', text: part.slice(1, -1), marks: { [mark]: true } }
        : { kind: 'text', text: part, marks: {} },
    ];
  });
const p = (words: string, kind?: string): Block =>
  paragraph(
    words
      .split('\n')
      .flatMap((one, n) => [...(n ? [{ kind: 'break' } as const] : []), ...line(one)]),
    kind,
  );
const textOf = (words: string) => words.replace(/[\^*]/g, '');

/** What is looked for where these letters are selected in some words. */
function like(words: string, selected: string): Like | null {
  const at = textOf(words).indexOf(selected);
  return likeAt(line(words), at, at + selected.length);
}
const found = (blocks: Block[], of: Like) => findLike([{ element: 'e', blocks, own: KINDS }], of);
const numbers = (all: readonly Typed[]) => all.map((one) => one.number);
/** What stands in a paragraph once what was typed is out of it, with a stroke where each stood. */
function without(words: string, all: readonly Typed[]): string {
  const text = textOf(words);
  let [out, so] = ['', 0];
  for (const { at, to } of all) {
    out += `${text.slice(so, at)}|`;
    so = to;
  }
  return out + text.slice(so);
}

describe('what is like a number that was typed', () => {
  it('is what has the same signs about a number, or letters after it', () => {
    const page = '[1094a] Every art [1094b] and [1095] so [see 3] (1096a) on [1095a].';
    expect(numbers(found([p(page)], like(page, '[1094a]')!))).toEqual(['1094a', '1094b', '1095a']);
    // Without its signs it is a number like that wherever it stands.
    expect(numbers(found([p(page)], like(page, '1094a')!))).toHaveLength(4);
    expect(numbers(found([p(page)], like(page, '[1095]')!))).toEqual(['1095']);
    const chapters = '3:16 For God 3:17 For so (4:1) in 1917 and 3:18-4:2 17';
    expect(numbers(found([p(chapters)], like(chapters, '3:16')!))).toEqual(['3:16', '3:17', '4:1']);
    expect(numbers(found([p(chapters)], like(chapters, '17')!))).toEqual(['1917', '17']);
    const said = 'v. 1 In the v. 2 And a dove. 3 And v. 4 so';
    expect(numbers(found([p(said)], like(said, 'v. 1')!))).toEqual(['1', '2', '4']);
  });

  it('has the same formatting: small raised numbers are found among years and dates', () => {
    const words =
      '^1^In 1814, on 17 May, ^2^they met in Eidsvoll^3^ and went 3 times 12^4^ to ^x^ *5* ^6 7^';
    const all = found([p(words)], like(words, '1')!);
    expect(numbers(all)).toEqual(['1', '2', '3', '4', '6', '7']);
    expect(all[1]).toMatchObject({ words: '2', before: '1In 1814, on 17 May, ', at: 21, to: 22 });
    expect(numbers(found([p(words)], like(words, '5')!))).toEqual(['5']);
  });

  it('is the sign itself where there is no number in it, and a letter between signs', () => {
    const strokes = 'Arma | virumque| cano |Troiae || qui';
    const all = found([p(strokes)], like(strokes, '|')!);
    expect(all).toHaveLength(5);
    expect(numbers(all)).toEqual(['', '', '', '', '']);
    const letters = '(a) one (b) two (see) three (iv) four (A) and a (c)';
    expect(numbers(found([p(letters)], like(letters, '(a)')!))).toEqual(['a', 'b', 'iv', 'c']);
  });

  it('is found whatever signs there are in it or about it, also those that mean something in an expression', () => {
    const years = 'The war of 1914-1918 was long, as in 4-6, on 2026-12-22 and 2027-01-02.';
    expect(numbers(found([p(years)], like(years, '1914-1918')!))).toEqual(['1914-1918', '4-6']);
    expect(numbers(found([p(years)], like(years, '2026-12-22')!))).toHaveLength(2);
    for (const sign of '-–—.+?$|/\\()[]{}#&~!%,:;<=>@`\'"_') {
      const words = `a ${sign} b ${sign}7${sign} c 8${sign} d`;
      expect(numbers(found([p(words)], like(words, sign)!)), sign).toEqual(['', '', '', '']);
      expect(numbers(found([p(words)], like(words, `${sign}7${sign}`)!)), sign).toEqual(['7']);
      expect(numbers(found([p(words)], like(words, `8${sign}`)!)), sign).toEqual(['7', '8']);
    }
  });

  it('is nothing where words are selected, or a text with a number in it', () => {
    const words = 'In the beginning of 1814 they met';
    for (const one of ['beginning', 'of 1814 they', ' ', 'I']) expect(like(words, one)).toBeNull();
    expect(like(words, '1814')).not.toBeNull();
    expect(like(words, ' 1814 ')?.before).toBe('');
  });

  it('is found in tables and texts side by side, and not in a draft note', () => {
    const cell = { content: [p('[2] b')], colspan: 1, rowspan: 1, header: false };
    const blocks: Block[] = [
      p('[1] a'),
      { kind: 'table', id: '', width: 0, rows: [[cell]] },
      { kind: 'parallel', left: [p('[3] c')], right: [p('[4] d')] },
      p('[5] e', 'draft'),
    ];
    const all = found(blocks, like('[1] a', '[1]')!);
    expect(all.map(({ number, steps }) => [number, steps])).toEqual([
      ['1', [{ block: 0 }]],
      ['2', [{ block: 1 }, { cell: [0, 0] }, { block: 0 }]],
      ['3', [{ block: 2 }, { side: 0 }, { block: 0 }]],
      ['4', [{ block: 2 }, { side: 1 }, { block: 0 }]],
    ]);
  });

  it('is found only where the numbering is on that it is to be of', () => {
    const turned = (words: string, from: boolean): Block => ({
      ...paragraph(line(words)),
      numberings: { L: { from } },
    });
    const blocks = [p('[1] a'), turned('[2] b', true), p('[3] c'), turned('[4] d', false)];
    const texts = [{ element: 'e', blocks, on: false }];
    const all = findLike(texts, like('[1] a', '[1]')!, { id: 'L' });
    expect(numbers(all)).toEqual(['2', '3']);
  });

  it('goes out of the text with one of the two spaces that it stood between', () => {
    const cases: [words: string, selected: string, left: string][] = [
      ['[1] In the [2] beginning[3] was', '[1]', '|In the |beginning| was'],
      ['the wrath (5)', '(5)', 'the wrath|'],
      ['one | two|three |four', '|', 'one |two|three |four'],
    ];
    for (const [words, selected, left] of cases)
      expect(without(words, found([p(words)], like(words, selected)!))).toBe(left);
    // At the end of a line that is not the last of its paragraph.
    const verse = 'a (5) \nb';
    expect(found([p(verse)], like(verse, '(5)')!)[0]).toMatchObject({ at: 1, to: 6 });
  });
});

describe('which numbers follow each other', () => {
  const left = (all: string[], of?: Numbering) => {
    const follows = followingOf(all, of);
    return all.filter((_, n) => !follows[n]);
  };

  it('is told from the ones about them: a year among verses does not, and a chapter that begins anew does', () => {
    expect(left(['1', '2', '3', '1814', '4', '5', '6'])).toEqual(['1814']);
    expect(left(['1', '2', '1814', '1815', '3', '4', '5'])).toEqual(['1814', '1815']);
    expect(left(['1814', '1', '2', '3', '17', '4'])).toEqual(['1814', '17']);
    expect(left(['1', '2', '3', '4', '1', '2', '3', '1', '2'])).toEqual([]);
    expect(left(['1', '2', '3', '4', '1917'])).toEqual(['1917']);
  });

  it('knows pages with columns, chapters with verses, ranges, and a number that is left out', () => {
    expect(left(['1094a', '1094b', '1095a', '1095b', '1097a'])).toEqual([]);
    expect(left(['3:16', '3:17', '4:1', '4:2', '1:1', '4:3'])).toEqual(['1:1']);
    expect(left(['1', '2-3', '4', '6', '7'])).toEqual([]);
  });

  it('knows the numbers of every fifth line, and letters', () => {
    expect(left(['5', '10', '15', '3', '20', '25', '5', '10'])).toEqual(['3']);
    expect(left(['a', 'b', 'c', 'a', 'b'])).toEqual([]);
    expect(left(['i', 'ii', 'iii', 'iv', 'c', 'v'])).toEqual(['c']);
  });

  it('is all of them where a sign stands for each, and where there are many', () => {
    expect(left(['', '', ''])).toEqual([]);
    const all = Array.from({ length: 20000 }, (_, n) => String((n % 30) + 1));
    expect(left(all)).toEqual([]);
  });
});

describe('what the numbers that were typed become', () => {
  /** What each found becomes in a numbering, in these texts, and what is said of it by hand. */
  function made(
    texts: Block[][],
    selected: Like,
    of: Numbering,
    others: Numbering[] = [],
    without: string[] = [],
  ) {
    const reaching: Reaching[] = [...others, of].map((one, n) => ({ n, of: one }));
    let counted = NOTHING_COUNTED;
    const all = texts.map((blocks, n) => {
      const found = unitsOf(blocks, false, reaching, KINDS, counted);
      counted = countText(found, reaching, counted).after;
      return { element: `e${n}`, blocks, own: KINDS, reaching, found };
    });
    const typed = findLike(all, selected).filter(({ number }) => !without.includes(number));
    const becomes = becomingOf(all, reaching.at(-1)!, typed);
    return typed.map((one) => {
      const its = becomes.get(one);
      return its ? `${its.label}${its.said ? ` ${JSON.stringify(its.said)}` : ''}` : 'nothing';
    });
  }
  const places: Numbering = { id: 'V', numbers: 'places' };

  it('are what the count comes to, and what was typed is said by hand only where it comes to another', () => {
    const text = [p('[1] a [2] b [4] c [5] d')];
    expect(made([text, [p('[6] e [6] f [7] g')]], like('[1]', '[1]')!, places)).toEqual([
      '1',
      '2',
      '4 {"number":"4"}',
      '5',
      '6',
      '6 {"number":"6"}',
      '7',
    ]);
  });

  it('go on past those that are not ticked, and have the next number where a sign stood', () => {
    const text = [p('[1] a [1814] b [2] c')];
    expect(made([text], like('[1]', '[1]')!, places, [], ['1814'])).toEqual(['1', '2']);
    expect(made([[p('| a | b')], [p('c | d')]], like('|', '|')!, places)).toEqual(['1', '2', '3']);
  });

  it('begin again at the numbers of another numbering that stand in the text already', () => {
    const chapter: Inline = { kind: 'place', numbering: 'C' };
    const text = [
      paragraph([chapter, ...line('^1^In ^2^the ')]),
      paragraph([chapter, ...line('^1^And ^2^so ^3^it')]),
    ];
    const verses: Numbering = { ...places, again: { at: 'C' } };
    const raised = like('^1^In', '1')!;
    expect(made([text], raised, verses, [{ id: 'C', numbers: 'places' }])).toEqual([
      '1',
      '2',
      '1',
      '2',
      '3',
    ]);
    expect(made([text], raised, places)[2]).toBe('1 {"number":"1"}');
  });

  it('are those of the lines they stand in, in a numbering of lines, also of a kind that is not counted', () => {
    const lines: Numbering = { id: 'L', numbers: 'lines', kinds: { speaker: false } };
    const verse = [p('a\nb\nc\nd\ne (5)\nf\ng (8)', 'line'), p('Io (9)', 'speaker')];
    expect(made([verse], like('e (5)', '(5)')!, lines)).toEqual([
      '5',
      '8 {"number":"8"}',
      '9 {"counted":true}',
    ]);
    const marked = paragraph([linemark({ indent: 1 }), ...line('[7] x')], 'line');
    expect(made([[marked]], like('[7]', '[7]')!, lines)).toEqual(['7 {"number":"7"}']);
  });

  it('are those of the stretches they stand in, or that have their number right after where nothing else is there', () => {
    const stretches: Numbering = { id: 'S', numbers: 'passages' };
    const poem = (...stanzas: string[]): Block[] =>
      stanzas.map((stanza, n) => ({
        ...paragraph(line(stanza), 'line'),
        ...(n ? {} : { numberings: { S: { from: true } } }),
      }));
    const found = (...texts: Block[][]) => made(texts, like('[1]', '[1]')!, stretches);
    expect(found([...poem('a', 'b [3]'), p('Text.'), ...poem('c', 'd [4]')])).toEqual([
      '3 {"number":"3"}',
      '4',
    ]);
    // Of two in one stretch it is the last, for both.
    expect(found(poem('a [3]', 'b [5]'))).toEqual(['5 {"number":"5"}', '5 {"number":"5"}']);
    expect(found([p('[3]'), p(''), p('So it goes')])).toEqual(['3 {"number":"3"}']);
    // One that goes on from a text before has its number there, and not where this stands.
    expect(found(poem('a'), [p('b [3]')])).toEqual(['nothing']);
  });

  it('are those of the line, or the paragraph, that comes right after where they stood alone', () => {
    const found = (numbers: Numbering['numbers'], ...blocks: Block[]) =>
      made([blocks], like('[1]', '[1]')!, { id: 'L', numbers, kinds: { speaker: false } });
    // Neither the kind that is unticked nor a caption is counted in it, nor what is not printed.
    const [speaker, caption] = [p('Nurse', 'speaker'), p('Of the sea', 'caption')];
    const note = p('Look this up', 'draft');
    // A paragraph of a kind that is counted, which the writer has said is not.
    const not = { numbers: { L: { counted: false } } };
    const out = paragraph([linemark(not), ...line('b')]);
    for (const numbers of ['lines', 'paragraphs'] as const) {
      expect(found(numbers, p('[3]'), p(''), speaker, caption, note, p('a'))).toEqual([
        '3 {"number":"3"}',
      ]);
      expect(found(numbers, p('[3]', 'speaker'), p('a'))).toEqual(['3 {"number":"3"}']);
      // Of several that one is to have it is the last, as where they stand in it.
      expect(found(numbers, p('[3]'), p('[4] a'))).toEqual(Array(2).fill('4 {"number":"4"}'));
      // Nothing is there that could have it, and what stays in the text is counted with that.
      expect(found(numbers, p('[3]'), out, p('a'))).toEqual(['nothing']);
      expect(found(numbers, p('[3]'))).toEqual(['nothing']);
      expect(found(numbers, p('[3]'), caption)).toEqual(['nothing']);
      expect(found(numbers, p('[1]'), out, p('a [2]'))).toEqual(['nothing', '2']);
    }
    expect(found('lines', p('a\n[2]\n\nb\n[3] '), p('c'))).toEqual(['2', '3']);
    expect(found('paragraphs', p('a\n[2]\nb'))).toEqual(['2 {"number":"2"}']);
    // Lines that are empty are counted where that is said, and then it stands in one.
    const empty: Numbering = { id: 'L', numbers: 'lines', empty: true };
    expect(made([[p('[1]'), p('a [2]')]], like('[1]', '[1]')!, empty)).toEqual(['1', '2']);
    // And what the writer has said is not counted is not.
    expect(found('lines', paragraph([linemark(not), ...line('a [3]')]))).toEqual(['nothing']);
    // Of the lines of the page it is said where they stand, and else before the line after.
    expect(found('page-lines', p('a [3]\n[4]\nb'), p('[5]'), caption)).toEqual([
      '3 {"number":"3"}',
      '4 {"number":"4"}',
      'nothing',
    ]);
  });

  it('can be a numbering of their own, which prints them as they were typed', () => {
    expect(numberingFor(like('[1094a]', '[1094a]')!, ['1094a', '1094b'])).toEqual({
      numbers: 'places',
      text: '[%n]',
    });
    expect(numberingFor(like('(i) 5%', '(i)')!, ['i', 'ii'])).toMatchObject({
      text: '(%n)',
      form: 'i',
    });
    expect(numberingFor(like('*A*', 'A')!, ['A', 'B'])).toEqual({ numbers: 'places', form: 'A' });
    expect(numberingFor(like('a | b', '|')!, ['', ''])).toEqual({ numbers: 'places' });
  });
});
