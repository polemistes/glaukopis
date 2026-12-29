# The fonts of the window

`fonts.svelte.ts` lists the fonts there are, in three groups by whose they are: Glaukopis', the
document's, the computer's. `letters.ts` shows a font in its own letters where the web view does not
know it. `design-names.ts` names the fonts and colours of a design. `said.ts` is a font as it is said,
with those for single scripts beside it. `page-start.ts` gives a window its language, its theme and
its font as it begins.

- A family is told once: one of Glaukopis' is never anyone else's, and one of the document's is
  that, also where the computer has it.
- **A font and those for scripts beside it are one value** (`FontSaid`), which is read, changed and said
  whole, by `said.ts` alone. *Else* a look that is given another font keeps what was said for that before.
- The letters are put in the page under a name of their own, since the computer may have another
  font by the same.

Tests beside the files. Scripts: `no-fonts`, `fonts-carried`.
