import { afterEach, describe, expect, it } from 'vitest';
import { has, languages } from '$lib/i18n';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { citationLabel, languageOf, locatorWord, setProject } from './references.svelte';
import { LOCATOR_LABELS } from '$lib/project/model/schema';
import type { CiteItem } from '$lib/api/text';

/**
 * A project with a tree under it, in a language, and references of its own:
 * one of them without a year. Returns an element of the tree, whose text is
 * in the language of the tree.
 */
function project(language?: string) {
  const p = new Project(null);
  p.begin('Wrath');
  const top = p.addChild(PROJECT, { title: 'Wrath' })!;
  if (language) p.setDocument(top, { language });
  const reference = { type: 'book', fields: {}, names: {}, modified: '2026-01-01', container: '' };
  p.putReference({
    ...reference,
    id: 'nagy',
    key: 'nagy1979',
    authors: 'Nagy',
    year: '1979',
    title: 'The Best of the Achaeans',
  });
  p.putReference({
    ...reference,
    id: 'hymn',
    key: 'hymn',
    authors: '',
    year: '',
    title: 'Hymn to Demeter',
  });
  setProject(p);
  return p.addChild(top, { title: 'A' })!;
}

afterEach(() => {
  setProject(null);
  languages.current = 'en';
});

describe('what a locator counts', () => {
  it('is named in the menu of a citation, whatever its kind', () => {
    for (const [kind] of LOCATOR_LABELS) expect(has(`editor-locator-${kind}`), kind).toBe(true);
  });

  it('is said in a text in English as it always was', () => {
    expect(locatorWord('chapter')).toBe('ch.');
    expect(locatorWord('chapter', 'en-US')).toBe('ch.');
    expect(locatorWord('volume', 'en-GB')).toBe('vol.');
  });

  it('is said in the language of the text, in the words of CSL', () => {
    expect(locatorWord('chapter', 'nb')).toBe('kap.');
    expect(locatorWord('chapter', 'no')).toBe('kap.');
    // Where CSL has no short form, the word itself.
    expect(locatorWord('line', 'nb-NO')).toBe('linje');
    expect(locatorWord('volume', 'de')).toBe('Bd.');
    expect(locatorWord('chapter', 'el')).toBe('κεφ.');
  });

  it('is said in English where CSL does not have the language', () => {
    expect(locatorWord('chapter', 'grc')).toBe('ch.');
  });

  it('is a sign where English has one, in every language', () => {
    expect(locatorWord('section', 'nb')).toBe('§');
    expect(locatorWord('paragraph', 'de')).toBe('¶');
  });

  it('is not said where it is not a kind that is offered', () => {
    expect(locatorWord('opus', 'nb')).toBe('');
  });
});

describe('a citation in the text', () => {
  const items: CiteItem[] = [{ id: 'nagy', locator: '3', label: 'chapter' }];

  it('says what its locator counts in the language of its document', () => {
    const element = project('nb');
    expect(languageOf(element)).toBe('nb');
    expect(citationLabel(items, 'normal', languageOf(element))).toBe('(Nagy 1979, kap. 3)');
    expect(citationLabel(items, 'intext', languageOf(element))).toBe('Nagy (1979, kap. 3)');
  });

  it('says it in English where the language is not given, or is English', () => {
    const element = project();
    expect(citationLabel(items, 'normal')).toBe('(Nagy 1979, ch. 3)');
    expect(citationLabel(items, 'normal', languageOf(element))).toBe('(Nagy 1979, ch. 3)');
    expect(citationLabel([{ id: 'hymn' }], 'normal', 'en-GB')).toBe('(Hymn to Demeter n.d.)');
  });

  it('tells in the language of the interface what is wrong with it', () => {
    project('en-GB');
    languages.current = 'nb';
    expect(citationLabel([], 'normal')).toBe('(kildehenvisning)');
    expect(citationLabel([{ id: 'gone' }], 'normal', 'en-GB')).toBe(
      '([referansen ble ikke funnet])',
    );
    languages.current = 'en';
    expect(citationLabel([{ id: 'gone' }], 'normal')).toBe('([reference not found])');
  });
});
