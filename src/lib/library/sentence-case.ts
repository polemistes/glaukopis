/**
 * An English title in small letters but for its first word, as many reference
 * styles want it: *The Best of the Achaeans: Concepts of the Hero* is *The best
 * of the achaeans: Concepts of the hero*. Which words are names is not known
 * here: the writer gives those their capitals again, or sets them in braces,
 * which keep what stands in them as it is.
 */

/** A word: letters and figures, with the apostrophes in it. */
const WORD = /[\p{L}\p{N}][\p{L}\p{M}\p{N}'’]*/uy;
/** A capital and small letters after it, as most words of an English title have. */
const CAPITALISED = /^\p{Lu}[\p{Ll}\p{M}\p{N}'’]+$/u;

/** The end of what stands in the braces that begin at `from`; of the whole, where they are not closed. */
function afterBraces(title: string, from: number): number {
  let depth = 0;
  for (let i = from; i < title.length; i++) {
    if (title[i] === '{') depth++;
    else if (title[i] === '}' && --depth === 0) return i + 1;
  }
  return title.length;
}

/**
 * The title so written. What begins a sentence keeps its capital: the first word, and the first
 * after a colon, a question mark or an exclamation mark. A word with a capital within it, an
 * abbreviation or *McLuhan*, is no word that got its capital from the title, and is left, as are *I*
 * and a letter that stands for something. Where the whole title is in capitals, all of it is made small.
 */
export function sentenceCase(title: string): string {
  const allCapitals = !/\p{Ll}/u.test(title);
  const small = (word: string) => {
    if (/^I(['’]|$)/.test(word)) return word;
    if (allCapitals || word === 'A' || CAPITALISED.test(word)) return word.toLowerCase();
    return word;
  };
  let out = '';
  let begins = true;
  for (let i = 0; i < title.length;) {
    if (title[i] === '{') {
      const end = afterBraces(title, i);
      out += title.slice(i, end);
      begins = false;
      i = end;
      continue;
    }
    WORD.lastIndex = i;
    const word = WORD.exec(title)?.[0];
    if (word) {
      if (!begins) out += small(word);
      else out += allCapitals ? word[0] + word.slice(1).toLowerCase() : word;
      begins = false;
      i += word.length;
      continue;
    }
    if (/[:?!]/.test(title[i])) begins = true;
    out += title[i++];
  }
  return out;
}
