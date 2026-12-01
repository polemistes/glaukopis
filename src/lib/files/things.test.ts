import { describe, expect, it } from 'vitest';
import type { PdfThing } from '$lib/api/files';
import { t } from '$lib/i18n';
import { thingLine } from './things';

const thing = (over: Partial<PdfThing>): PdfThing => ({
  what: null,
  name: null,
  text: null,
  page: null,
  place: null,
  to: null,
  depth: 0,
  bytes: null,
  picture: null,
  ...over,
});

describe('a thing a PDF holds, as the window of Unclutter file lists it', () => {
  it('says a comment by its kind and who wrote it, with its words and its page', () => {
    const line = thingLine(
      'comments',
      thing({ what: 'highlight', name: 'Ann', text: 'See here', page: 3 }),
    );
    expect(line).toMatchObject({
      head: `${t('files-thing-highlight')} · Ann`,
      text: 'See here',
      at: t('files-thing-page', { page: 3 }),
    });
    expect(thingLine('comments', thing({})).head).toBe(t('files-thing-marking'));
  });

  it('says a link by where it leads', () => {
    expect(thingLine('links', thing({ what: 'address', text: 'https://example.org/' })).head).toBe(
      'https://example.org/',
    );
    expect(thingLine('links', thing({ what: 'page', to: 12 })).head).toBe(
      t('files-thing-to-page', { page: 12 }),
    );
    expect(thingLine('links', thing({ what: 'file', text: 'other.pdf' })).head).toBe(
      t('files-thing-to-file', { name: 'other.pdf' }),
    );
  });

  it('says a bookmark by its title and the page it leads to', () => {
    expect(thingLine('bookmarks', thing({ name: 'Chapter 1', to: 5, depth: 1 }))).toMatchObject({
      head: 'Chapter 1',
      at: t('files-thing-page', { page: 5 }),
    });
  });

  it('says a field by its name and what is written in it, or that nothing is', () => {
    expect(thingLine('forms', thing({ name: 'name', text: 'Pallas' })).text).toBe('Pallas');
    expect(thingLine('forms', thing({ name: 'name' })).text).toBe(t('files-thing-empty'));
  });

  it('sets a script as code, under where it runs', () => {
    const line = thingLine(
      'scripts',
      thing({ what: 'byName', name: 'hello', text: 'app.alert(1)' }),
    );
    expect(line).toMatchObject({
      head: t('files-thing-runs-name', { name: 'hello' }),
      text: 'app.alert(1)',
      code: true,
    });
  });

  it('says the size of an attached file and of what a program left', () => {
    expect(thingLine('attached', thing({ name: 'notes.txt', bytes: 2048 })).size).toBeTruthy();
    expect(
      thingLine('programs', thing({ name: 'Illustrator', bytes: 300, page: 1 })),
    ).toMatchObject({
      head: 'Illustrator',
      at: t('files-thing-page', { page: 1 }),
    });
  });

  it('heads the words under a scan by their page', () => {
    const line = thingLine('unseen', thing({ page: 2, text: 'hidden words' }));
    expect(line).toMatchObject({
      head: t('files-thing-page', { page: 2 }),
      text: 'hidden words',
      at: null,
    });
  });
});
