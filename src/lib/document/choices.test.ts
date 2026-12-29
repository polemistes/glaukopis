import { describe, expect, it } from 'vitest';
import {
  changedOption,
  choiceUnnamed,
  optionAsNow,
  optionIn,
  pathsIn,
  wholeChoices,
  withOption,
} from './choices';
import { laidOver, putAt, takeAt, valueAt, withChanges, type Said } from '$lib/project/model/laid';
import { choiceOfType, designOfType, TYPES, typeOf } from './typed';

const BOXES = 'pages/text/boxes';
const said = (design: Said, path: string, value: unknown) => {
  const out = structuredClone(design);
  if (value === undefined) takeAt(out, path);
  else putAt(out, path, value);
  return out;
};

describe('a design laid over another', () => {
  it('has a size that is fixed and no part of another, what a box carries whole, and a null as a value', () => {
    const under = {
      styles: { quote: { scale: 0.9, italic: true } },
      pages: { text: { boxes: { head: { carries: { element: 'a' }, top: 3 } } } },
    };
    expect(
      laidOver(under, {
        styles: { quote: { size: 9 } },
        pages: { text: { boxes: { head: { carries: { figure: '' } } } } },
      }),
    ).toEqual({
      styles: { quote: { size: 9, italic: true } },
      pages: { text: { boxes: { head: { carries: { figure: '' }, top: 3 } } } },
    });
    expect(withChanges(under, { 'styles/quote/size': 8, 'pages/text/boxes/head': null })).toEqual({
      styles: { quote: { size: 8, italic: true } },
      pages: { text: { boxes: { head: null } } },
    });
    // What was asked to be more is so much more than what is there.
    expect(
      withChanges({ styles: { text: { before: 4 } } }, { 'styles/text/before': { by: 2 } }),
    ).toEqual({ styles: { text: { before: 6 } } });
  });
});

describe('the choices of the types that come with Glaukopis', () => {
  it('are made whole: every option says the same as before, and one after another gives what each gives alone', () => {
    for (const { id, choices } of Object.values(TYPES)) {
      if (!choices) continue;
      const base = designOfType(id);
      for (const [n, choice] of wholeChoices(choices, base).entries()) {
        const alone = choices[n].options.map((option) => laidOver(base, option.design) as Said);
        for (const [i, option] of choice.options.entries()) {
          expect(withOption(base, choice, option), `${id} ${choice.id} ${option.id}`).toEqual(
            alone[i],
          );
          expect(optionIn(choice, alone[i])?.id).toBe(option.id);
          // Whatever was chosen before it.
          for (const before of alone)
            expect(
              optionIn(choice, withOption(before, choice, option))?.id,
              `${id} ${option.id}`,
            ).toBe(option.id);
        }
      }
    }
  });

  it('say nothing of the same: whatever is chosen of one, the options of the others are as they were', () => {
    const undone: string[] = [];
    // A type without a design of its own has its choices with that of another.
    for (const id of Object.keys(TYPES).filter((id) => TYPES[id].design)) {
      const base = designOfType(id);
      const choices = wholeChoices(typeOf(id).choices ?? [], base);
      for (const of of choices)
        for (const option of of.options) {
          const design = withOption(base, of, option);
          for (const choice of choices.filter((one) => one !== of))
            for (const next of choice.options)
              if (optionIn(of, withOption(design, choice, next))?.id !== option.id)
                undone.push(`${id}: ${of.id} ${option.id} by ${choice.id} ${next.id}`);
        }
    }
    expect(undone).toEqual([]);
  });

  it('give a box back whole that another option has not', () => {
    const base = designOfType('novel');
    const [numbers] = wholeChoices([choiceOfType('novel', 'numbers')], base);
    const [foot, top, none] = numbers.options;
    const without = withOption(base, numbers, none);
    expect(valueAt(without, `${BOXES}/number`)).toBeNull();
    const there = valueAt(withOption(without, numbers, foot), `${BOXES}/number`);
    expect(there).toEqual(valueAt(base, `${BOXES}/number`));
    // And what the one has and the other has not is not left.
    expect(
      valueAt(withOption(withOption(base, numbers, top), numbers, foot), `${BOXES}/number`),
    ).toEqual(there);
  });
});

describe('a choice of the writer’s own', () => {
  const plain = designOfType('plain');
  const beginning = (now: Said) => {
    const choice = choiceUnnamed([]);
    return { ...choice, options: [...choice.options, optionAsNow(choice, now)] };
  };

  it('has two options that are the document as it is, until one is changed', () => {
    const choice = beginning(plain);
    expect(choice.name).toBe('Choice 1');
    expect(choice.options.map(({ name }) => name)).toEqual(['Option 1', 'Option 2']);
    expect(choice.options.flatMap(pathsIn)).toEqual([]);
    expect(optionIn(choice, plain)).toBe(choice.options[0]);
  });

  it('says of the option that was changed what is after, and of the others what was before', () => {
    const choice = beginning(plain);
    const [one, two] = choice.options.map(({ id }) => id);
    const box = { carries: { element: 'e1' }, from: 'page', top: 20, width: 100 };
    let now = said(plain, 'styles/text/size', 12);
    now = said(now, `${BOXES}/new`, box);
    now = said(now, 'styles/abstract/size', 9);
    const changed = changedOption(choice, two, plain, now)!;
    const [first, second] = changed.options;
    expect(second).toMatchObject({
      design: {
        styles: { text: { size: 12 }, abstract: { size: 9 } },
        pages: { text: { boxes: { new: box } } },
      },
      without: ['styles/abstract/scale'],
    });
    expect(first.design).toEqual({ styles: { text: { size: 10.5 }, abstract: { scale: 0.9048 } } });
    expect(first.without).toEqual([`${BOXES}/new`, 'styles/abstract/size']);
    expect([optionIn(changed, now)?.id, optionIn(changed, plain)?.id]).toEqual([two, one]);
    expect(withOption(now, changed, first)).toEqual(plain);
    expect(withOption(plain, changed, second)).toEqual(now);
    // Where something of it is changed later none is had; and what is no part of it is nothing to it.
    expect(optionIn(changed, said(now, 'styles/text/size', 11))).toBeUndefined();
    expect(optionIn(changed, said(now, 'styles/text/italic', true))?.id).toBe(two);
    // A third is as the document is now, at all that the choice is of.
    const third = optionAsNow(changed, said(now, 'styles/text/size', 11));
    expect(third.name).toBe('Option 3');
    expect(valueAt(third.design, 'styles/text/size')).toBe(11);
    expect(pathsIn(third).sort()).toEqual(pathsIn(second).sort());
  });

  it('is changed again: a box taken away, and one that another option has', () => {
    const choice = beginning(plain);
    const [one, two] = choice.options.map(({ id }) => id);
    const box = { carries: { element: 'e1' }, top: 20 };
    const withBox = said(plain, `${BOXES}/new`, box);
    let changed = changedOption(choice, two, plain, withBox)!;
    // The box is moved in the second, and the first is told nothing of a box that it has not.
    const moved = said(withBox, `${BOXES}/new/top`, 40);
    changed = changedOption(changed, two, withBox, moved)!;
    expect(changed.options.map(({ design, without }) => [design, without])).toEqual([
      [{}, [`${BOXES}/new`]],
      [{ pages: { text: { boxes: { new: { ...box, top: 40 } } } } }, undefined],
    ]);
    // The first gets a box of its own, which the second has not.
    const other = said(plain, `${BOXES}/other`, box);
    changed = changedOption(changed, one, plain, other)!;
    expect(withOption(moved, changed, changed.options[0])).toEqual(other);
    expect(withOption(other, changed, changed.options[1])).toEqual(moved);
    // Where a box that both only move was taken away, it is not made again by choosing.
    const both = changedOption(beginning(withBox), one, withBox, moved);
    expect(both).toBeNull();
    const mover = beginning(withBox);
    const moves = changedOption(mover, mover.options[1].id, withBox, moved)!;
    const gone = said(withBox, `${BOXES}/new`, null);
    expect(withOption(gone, moves, moves.options[1])).toEqual(gone);
  });

  it('says a ground that was taken away apart from one that nobody said anything of', () => {
    const choice = beginning(plain);
    const [, two] = choice.options.map(({ id }) => id);
    const now = said(plain, 'styles/quote/ground', null);
    const changed = changedOption(choice, two, plain, now)!;
    expect(changed.options.map(({ design, without }) => [design, without])).toEqual([
      [{}, ['styles/quote/ground']],
      [{ styles: { quote: { ground: null } } }, undefined],
    ]);
    expect(optionIn(changed, now)?.id).toBe(two);
    expect(optionIn(changed, plain)?.id).toBe(choice.options[0].id);
  });
});
