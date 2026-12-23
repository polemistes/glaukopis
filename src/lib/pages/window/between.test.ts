import { afterEach, describe, expect, it } from 'vitest';
import { pagesLabel } from './between';
import { isPagesWindow, madeWith } from '$lib/shell/windows/pages';

const told = window as { __glaukopisPagesWindow?: unknown };
afterEach(() => delete told.__glaukopisPagesWindow);

describe('the window of the pages', () => {
  it('is the one whose page was told what to show, and no other', () => {
    expect(isPagesWindow()).toBe(false);
    const made = { of: 'main', shown: { project: 'p', at: 'a' } };
    told.__glaukopisPagesWindow = made;
    expect(madeWith()).toEqual(made);
    told.__glaukopisPagesWindow = { of: 'main', shown: { project: 'p' } };
    expect(isPagesWindow()).toBe(false);
  });

  it('is labelled by the window it belongs to', () => {
    expect(pagesLabel('window-3')).toBe('pages-window-3');
  });
});
