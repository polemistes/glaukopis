/** The papers a page may be of, by what each is called everywhere. */
const PAPERS: Readonly<Record<string, string>> = {
  a4: 'A4',
  letter: 'US Letter',
  a5: 'A5',
  b5: 'B5',
  legal: 'US Legal',
};

/** What a paper is called; nothing for a size of its own, or one not known. */
export const paperName = (size: string): string | undefined => PAPERS[size];
