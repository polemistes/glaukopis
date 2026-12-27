import { describe, expect, it, vi } from 'vitest';

// Dictionaries that change: a language has one or not, and has these words wrong.
const has = new Set(['en']);
const wrong = new Set(['Glaukopis', 'recieved']);

vi.mock('$lib/api/spelling', () => ({
  spellingPrepare: vi.fn(async (language: string) =>
    has.has(language)
      ? {
          dictionaries: [{ tag: language, name: language, source: 'imported', dir: '' }],
          script: 'Latn',
          words: language,
        }
      : null,
  ),
  spellingCheck: vi.fn(async (_language: string, words: string[]) =>
    words.map((w) => !wrong.has(w)),
  ),
  spellingSuggest: vi.fn(async () => []),
  spellingAddWord: vi.fn(async () => {}),
  spellingRemoveWord: vi.fn(async () => {}),
}));
// What else is read again when another window has written.
vi.mock('$lib/words/own', () => ({ readOwnWords: vi.fn(async () => []) }));

const { spelling } = await import('./spelling.svelte');
const { readAgain } = await import('$lib/opened/read-again');

/** What a word is judged once it has been asked about. */
async function judged(language: string, word: string): Promise<boolean | undefined> {
  spelling.judge(language, word);
  await new Promise((resolve) => setTimeout(resolve, 60));
  return spelling.judge(language, word);
}

describe('what is known of the words', () => {
  it('is asked anew where a dictionary is imported, in place of none or of another', async () => {
    expect(await judged('nb', 'recieved')).toBe(true);
    expect(await judged('en', 'recieved')).toBe(false);
    expect(await judged('en', 'gods')).toBe(true);
    let told = 0;
    const stop = spelling.listen((change) => (told += change === 'anew' ? 1 : 0));
    has.add('nb');
    wrong.add('gods').delete('recieved');
    await readAgain('languages');
    expect(told).toBe(1);
    stop();
    // The words that were known are known as they are now, at once, so that no line comes and goes.
    expect(spelling.judge('en', 'recieved')).toBe(true);
    expect(spelling.judge('en', 'gods')).toBe(false);
    expect(spelling.checkingOf('nb')).not.toBeNull();
    expect(await judged('nb', 'gods')).toBe(false);
  });

  it('is asked anew where a word was added to the own words in another window', async () => {
    expect(await judged('en', 'Glaukopis')).toBe(false);
    wrong.delete('Glaukopis');
    await readAgain('words');
    expect(spelling.judge('en', 'Glaukopis')).toBe(true);
  });
});
