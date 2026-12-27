import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { FIRST_BOX } from './boxes';
import { Notebook } from './notebook.svelte';

describe('the boxes of the notebook', () => {
  it('the first box is always there, first, with no name until it is given one, and holds what is said to lie in none', () => {
    const nb = new Notebook();
    expect(nb.boxes).toEqual([{ id: FIRST_BOX, name: '', order: '' }]);
    const box = nb.addBox(' Grey   owls ');
    expect(nb.boxes.map((b) => [b.id, b.name])).toEqual([
      [FIRST_BOX, ''],
      [box, 'Grey owls'],
    ]);
    const [here, gone] = [nb.addSnippet({ box }), nb.addSnippet()];
    nb.transact(() => nb.ySnippets.get(gone)!.set('box', 'a box that is gone'));
    expect([nb.snippet(here)!.box, nb.snippet(gone)!.box]).toEqual([box, FIRST_BOX]);
    nb.transact(() => nb.yBoxes.set(FIRST_BOX, new Y.Map([['name', 'In tray']])));
    expect(nb.boxes[0]).toEqual({ id: FIRST_BOX, name: 'In tray', order: '' });
  });

  it('the first box receives what is made outside the page, or the one marked so; of two marked at once, the first in their order', () => {
    const nb = new Notebook();
    const [athena, bia] = [nb.addBox('Athena'), nb.addBox('Bia')];
    expect(nb.receiving).toBe(FIRST_BOX);
    nb.transact(() => nb.yBoxes.get(bia)!.set('receives', true));
    expect(nb.receiving).toBe(bia);
    nb.transact(() => nb.yBoxes.get(athena)!.set('receives', true));
    expect(nb.receiving).toBe(athena);
    const again = new Notebook();
    again.load(Y.encodeStateAsUpdate(nb.doc), []);
    expect(again.receiving).toBe(athena);
  });
});
