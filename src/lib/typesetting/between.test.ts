import { afterEach, describe, expect, it, vi } from 'vitest';
import { Panes } from '$lib/project/panes.svelte';
import { isTypesettingWindow, madeWith, typesettingLabel } from './between';

afterEach(() => {
  delete (window as { __glaukopisTypesetting?: unknown }).__glaukopisTypesetting;
});

describe('the typesetting pane in a window of its own', () => {
  it('is that window where the shell told the page what to show, and only then', () => {
    expect(madeWith()).toBeNull();
    expect(isTypesettingWindow()).toBe(false);
    (window as { __glaukopisTypesetting?: unknown }).__glaukopisTypesetting = {
      of: 'main',
      project: 'p1',
      at: 'e1',
    };
    expect(madeWith()).toEqual({ of: 'main', project: 'p1', at: 'e1' });
    expect(isTypesettingWindow()).toBe(true);
    (window as { __glaukopisTypesetting?: unknown }).__glaukopisTypesetting = { of: 'main' };
    expect(madeWith()).toBeNull();
  });

  it('is labelled after the window it belongs to', () => {
    expect(typesettingLabel('window-3')).toBe('typesetting-window-3');
  });

  it('is brought to the front by the Typesetting button and Look, and the pane is not closed', () => {
    const panes = new Panes();
    const front = vi.fn();
    panes.front = front;
    panes.typesetFor('a');
    expect(panes.typesetting).toBe('a');
    panes.apart = true;
    // Apart, the button of the side it shows brings its window forward and leaves it open.
    panes.typesetFor('a');
    expect(panes.typesetting).toBe('a');
    // That of the other side turns it to that side.
    panes.typesetFor('b');
    expect(panes.typesetting).toBe('b');
    panes.openLook('b');
    expect(panes.look).toBe(true);
    expect(front).toHaveBeenCalledTimes(3);
    // Back in the window, the button closes it again.
    panes.apart = false;
    panes.typesetFor('b');
    expect(panes.typesetting).toBeNull();
  });
});
