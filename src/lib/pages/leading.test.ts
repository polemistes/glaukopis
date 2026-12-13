import { describe, expect, it } from 'vitest';
import type { Leads, LookTold, Step } from '$lib/api/pages';
import { leadsOf, leadTold } from './leading';
import type { Way } from './ways';

const to = (page: number): Leads => ({
  spot: { element: 'b', steps: ['name'], at: 0 },
  at: { page, x: 0, y: 0, width: 10, height: 10 },
});
const told = (leads?: Leads) => ({ look: {}, leads }) as LookTold;
const way = (steps: Step[], more: Partial<Way> = {}) =>
  ({
    page: 4,
    box: { name: 'text', nth: 0 },
    thing: { kind: 'text', style: 'text', place: { element: 'a', steps } },
    ...more,
  }) as Way;
const word = { line: { from: 0, to: 9, nth: 0 }, word: { from: 0, to: 4, nth: 0 } };

describe('where what is taken leads', () => {
  it('is said of a word, and of all of what the program made, but not of a paragraph', () => {
    expect(leadsOf(way([{ block: 0 }], word), told(to(7)))).toEqual(to(7));
    expect(leadsOf(way([{ block: 0 }]), told(to(7)))).toBeNull();
    expect(leadsOf(way([{ block: 0 }, { made: 2 }]), told(to(7)))).toEqual(to(7));
    expect(leadsOf(way([{ block: 0 }], word), told())).toBeNull();
    expect(leadsOf(way([{ block: 0 }], word), null)).toBeNull();
  });

  it('is an address only where the system may be asked to open it', () => {
    const at = (address: string) => leadsOf(way([{ block: 0 }], word), told({ address }));
    expect(at('https://example.org/a')).toEqual({ address: 'https://example.org/a' });
    expect(at('mailto:someone@example.org')).not.toBeNull();
    for (const no of ['javascript:alert(1)', 'file:///etc/passwd', '/etc/passwd', 'notes.sh'])
      expect(at(no)).toBeNull();
  });

  it('is told by the number of the page as it is printed, or the address itself', () => {
    const pages = ['i', 'ii', '', '1'].map((label) => ({ stamp: 1, width: 1, height: 1, label }));
    expect(leadTold(to(2), pages, 4)).toBe('Go to page ii');
    expect(leadTold(to(3), pages, 4)).toBe('Go to page 3');
    expect(leadTold(to(4), pages, 4)).toBe('Go there');
    expect(leadTold({ address: 'https://example.org' }, pages, 4)).toBe('https://example.org');
  });
});
