import { expect, it } from 'vitest';
import { movedOut } from './aside';

it('the numbers of places in one line stand beside each other in the order of the text, and those of others by themselves', () => {
  const at = (line: number, room = 'a', isLeft = true) => ({ line, room, isLeft, width: 10 });
  // At the left the last is the nearest to the text, at the right the first.
  expect(movedOut([at(9), at(9), at(30), at(9)])).toEqual([28, 14, 0, 0]);
  expect(movedOut([at(9, 'r', false), at(9, 'r', false)])).toEqual([0, 14]);
  expect(movedOut([at(9), at(9, 'b'), at(30)])).toEqual([0, 0, 0]);
});
