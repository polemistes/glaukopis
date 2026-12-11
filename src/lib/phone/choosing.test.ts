import { describe, expect, it } from 'vitest';
import { chosenOf, documentKey, folderKey, offered, toggled } from './choosing';

describe('choosing in the Inbox', () => {
  it('chooses and lets go with each tap, in the order chosen', () => {
    let keys: ReadonlySet<string> = new Set();
    keys = toggled(keys, documentKey('a'));
    keys = toggled(keys, folderKey('f'));
    keys = toggled(keys, documentKey('b'));
    expect(chosenOf(keys)).toEqual({ documents: ['a', 'b'], folders: ['f'] });
    keys = toggled(keys, documentKey('a'));
    expect(chosenOf(keys)).toEqual({ documents: ['b'], folders: ['f'] });
  });

  it('offers Move to for documents alone, Delete for anything, Rename for one, Receive here for one folder', () => {
    expect(offered({ documents: ['a', 'b'], folders: [] })).toEqual({
      move: true,
      delete: true,
      rename: false,
      receive: false,
    });
    expect(offered({ documents: ['a'], folders: [] })).toEqual({
      move: true,
      delete: true,
      rename: true,
      receive: false,
    });
    expect(offered({ documents: [], folders: ['f'] })).toEqual({
      move: false,
      delete: true,
      rename: true,
      receive: true,
    });
    expect(offered({ documents: ['a'], folders: ['f'] })).toEqual({
      move: false,
      delete: true,
      rename: false,
      receive: false,
    });
  });
});
