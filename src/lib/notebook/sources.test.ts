import { beforeEach, describe, expect, it, vi } from 'vitest';
import { languages } from '$lib/i18n';

vi.mock('$lib/editor/base/references.svelte', () => ({
  itemLabel: vi.fn(
    (item: { id: string; locator?: string }) =>
      `Nagy 1979${item.locator ? `, ${item.locator}` : ''}`,
  ),
  locatorWord: vi.fn((kind: string) => (kind === 'page' ? 'p.' : '')),
}));

const { draftOf, originOf, sourceLines } = await import('./sources');

beforeEach(() => {
  languages.current = 'en';
});

describe('the reference a source is made', () => {
  it('a page, words and a file; a reference is one', () => {
    expect(
      draftOf({
        id: 's',
        sort: 'web',
        url: 'https://a.org/x',
        title: 'X',
        read: '2026-11-15T10:00:00Z',
      }),
    ).toEqual({
      key: '',
      type: 'online',
      fields: { title: 'X', url: 'https://a.org/x', urldate: '2026-11-15' },
      names: {},
    });
    expect(draftOf({ id: 's', sort: 'words', words: ' A broadcast ' })).toEqual({
      key: '',
      type: 'misc',
      fields: { title: 'A broadcast' },
      names: {},
    });
    expect(
      draftOf({ id: 's', sort: 'file', name: 'owl.jpg', time: '2026-01-01T10:00:00Z' }),
    ).toMatchObject({ type: 'misc', fields: { title: 'owl.jpg', date: '2026-01-01' } });
    expect(
      draftOf({ id: 's', sort: 'file', name: 'owl.jpg', taken: '2025-06-02T14:03:22' })!.fields
        .date,
    ).toBe('2025-06-02');
    expect(draftOf({ id: 's', sort: 'reference', reference: 'R' })).toBeNull();
  });
});

describe('where a file came from, for the library', () => {
  it('is said of a page, a reference and words, and not of a file', () => {
    expect(originOf({ id: 's', sort: 'web', url: 'https://a.org', title: '', read: '' })).toBe(
      'https://a.org',
    );
    expect(originOf({ id: 's', sort: 'reference', reference: 'R' })).toBe('Nagy 1979');
    expect(originOf({ id: 's', sort: 'words', words: 'NRK' })).toBe('NRK');
    expect(originOf({ id: 's', sort: 'file', name: 'a.jpg' })).toBeNull();
    expect(originOf(null)).toBeNull();
  });
});

describe('a source as the list From shows it', () => {
  it('says each thing given of it by name, and nothing that is not given', () => {
    expect(
      sourceLines({ id: 's', sort: 'web', url: 'https://a.org/x', title: '', read: '2026-11-16' }),
    ).toEqual([
      { name: 'Address', value: 'https://a.org/x' },
      { name: 'Read', value: 'November 16, 2026' },
    ]);
    expect(
      sourceLines({ id: 's', sort: 'reference', reference: 'r', locator: '45', label: 'page' }),
    ).toEqual([{ name: 'Reference', value: 'Nagy 1979, 45' }]);
    expect(sourceLines({ id: 's', sort: 'file', name: 'owl.jpg', locator: '12' })).toEqual([
      { name: 'Name', value: 'owl.jpg' },
      { name: 'Place', value: '12' },
    ]);
  });
});
