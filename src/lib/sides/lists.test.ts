import { describe, expect, it } from 'vitest';
import { formatRoute } from '$lib/state/router.svelte';
import { filesViewOf } from '$lib/state/settings.svelte';
import {
  filesAtFirst,
  filesPlace,
  filesTo,
  referencesAtFirst,
  referencesPlace,
  referencesTo,
} from './lists';

describe('the place of the references', () => {
  it('names the collection and the reference selected alone, or the one that is to be', () => {
    const shown = referencesAtFirst();
    expect(formatRoute(referencesPlace(shown))).toBe('#/library');
    referencesTo(shown, { view: 'library', collection: 'c', entry: 'e' });
    expect(shown).toMatchObject({ collection: 'c', selection: [], wanted: 'e' });
    expect(formatRoute(referencesPlace(shown))).toBe('#/library?collection=c&entry=e');
    Object.assign(shown, { wanted: null, selection: ['e', 'f'] });
    expect(formatRoute(referencesPlace(shown))).toBe('#/library?collection=c');
  });

  it('is gone to with the search, the filters and the order kept, and what was read let go', () => {
    const shown = { ...referencesAtFirst(), query: 'homer', descending: true, reading: 'h' };
    referencesTo(shown, { view: 'library' });
    expect(shown).toMatchObject({ query: 'homer', descending: true, reading: null });
  });
});

describe('the place of the files', () => {
  it('names a type or a folder, and the file selected', () => {
    const shown = filesAtFirst(filesViewOf(undefined));
    filesTo(shown, { view: 'files', folder: 'f', file: 'h' });
    expect(formatRoute(filesPlace(shown))).toBe('#/files?folder=f&file=h');
    filesTo(shown, { view: 'files', type: 'pdf' });
    expect(shown).toMatchObject({ folder: null, type: 'pdf', wanted: null });
    expect(formatRoute(filesPlace(shown))).toBe('#/files?type=pdf');
  });
});
