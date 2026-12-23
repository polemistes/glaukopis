import { describe, expect, it, vi } from 'vitest';
import type { Described, Proposal } from '$lib/api/files';
import type { Candidate, Match } from '$lib/api/library';

const api = vi.hoisted(() => ({ identify: vi.fn(), stop: vi.fn(async () => {}) }));
vi.mock('$lib/api/files', () => ({
  filesIdentify: api.identify,
  filesStop: api.stop,
  onFilesProgress: async () => () => {},
}));
vi.mock('$lib/ui/toast.svelte', () => ({ notifyError: vi.fn() }));

const { bySearch, draftFor, proposedOf, proposedWords } = await import('./proposed');
const { TitleSearch, gaveAnything, stillUnfound } = await import('./searching.svelte');

const summary = (title: string) => ({
  key: '',
  type: 'article',
  authors: 'Kossinets, Watts',
  year: '2009',
  title,
  container: '',
});

const match = (id: string, certainty: Match['certainty'], reasons: Match['reasons']): Match => ({
  id,
  certainty,
  reasons,
  summary: summary(`Work ${id}`),
  gains: [],
});

const candidate = (title: string): Candidate => ({
  draft: { key: '', type: 'article', fields: { title, date: '2009' }, names: {} },
  files: ['/store/ab/x.pdf'],
  origin: 'x.pdf',
  collections: [],
  notes: [],
});

const described = (title: string, reasons: Described['reasons'] = ['searched']): Described => ({
  candidate: candidate(title),
  summary: summary(title),
  source: 'Crossref',
  reasons,
});

function proposal(over: Partial<Proposal> = {}): Proposal {
  return {
    hash: 'h',
    name: 'x.pdf',
    matches: [],
    lookup: null,
    named: null,
    notes: [],
    found: [],
    searched: null,
    read: null,
    ...over,
  };
}

describe('the works proposed for a file', () => {
  it('are those of the library first, then what the services describe', () => {
    const p = proposal({
      matches: [match('a', 'probable', ['name'])],
      found: [described('Origins of Homophily'), described('Another')],
      searched: 'Origins Homophily Kossinets',
    });
    const options = proposedOf(p);
    expect(options.map((o) => o.kind)).toEqual(['library', 'new', 'new']);
    expect(options[1].kind === 'new' && options[1].source).toBe('Crossref');
    expect(proposedWords(options[1])).toBe('Kossinets, Watts 2009 · Origins of Homophily');
    expect(bySearch(options[0])).toBe(false);
    expect(bySearch(options[1])).toBe(true);
  });

  it('take the description of the number printed in it before any search', () => {
    const p = proposal({ lookup: candidate('By its DOI'), found: [described('By words')] });
    const options = proposedOf(p);
    expect(options).toHaveLength(1);
    expect(options[0].kind === 'new' && options[0].summary.title).toBe('By its DOI');
    expect(options[0].kind === 'new' && options[0].source).toBeNull();
  });

  it('fill the form of a new reference from the number, else from the name', () => {
    expect(draftFor(proposal({ lookup: candidate('By its DOI') })).fields.title).toBe('By its DOI');
    const named = draftFor(
      proposal({ named: { families: ['Nagy'], year: 1979, title: 'The Best of the Achaeans' } }),
    );
    expect(named.names.author).toEqual([{ family: 'Nagy' }]);
    expect(named.fields).toMatchObject({ date: '1979', title: 'The Best of the Achaeans' });
  });
});

describe('the search by title of the going-through', () => {
  it('is for files whose number did not answer and of which nothing is certain', () => {
    expect(stillUnfound(proposal())).toBe(true);
    expect(stillUnfound(proposal({ matches: [match('a', 'probable', ['name'])] }))).toBe(true);
    expect(stillUnfound(proposal({ matches: [match('a', 'certain', ['doi'])] }))).toBe(false);
    expect(stillUnfound(proposal({ lookup: candidate('By its DOI') }))).toBe(false);
  });

  it('keeps what it found apart, while the box is ticked, and lets it go when it is not', async () => {
    const before = proposal({ hash: 'a' });
    const found = proposal({ hash: 'a', found: [described('Found')], searched: 'Found words' });
    const nothing = proposal({ hash: 'b', searched: 'Nothing words' });
    api.identify.mockResolvedValueOnce([found, nothing]);
    const search = new TitleSearch();
    expect(search.on).toBe(false);
    await search.start(['a', 'b']);
    expect(api.identify).toHaveBeenCalledWith(['a', 'b'], true, expect.any(String), true);
    expect(gaveAnything(found)).toBe(true);
    expect(gaveAnything(nothing)).toBe(false);
    expect(search.proposalOf('a', before)).toBe(found);
    // Where it found nothing, the row shows what was found out before.
    expect(search.proposalOf('b', before)).toBe(before);
    search.clear();
    expect(search.on).toBe(false);
    expect(search.proposalOf('a', before)).toBe(before);
    expect(search.found.size).toBe(0);
  });
});
