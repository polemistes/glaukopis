# The fonts of the window

`fonts.svelte.ts` lists the fonts there are, in three groups by whose they are: Glaukopis', the
document's, the computer's. `letters.ts` shows a font in its own letters where the web view does not
know it. `design-names.ts` names the fonts and colours of a design, and tells the font that is for a
script, `script:Grek`, by the name of that. `page-start.ts` gives a window its language, its theme and
its font as it begins.

- A family is told once: one of Glaukopis' is never anyone else's, and one of the document's is
  that, also where the computer has it.
- The letters are put in the page under a name of their own, since the computer may have another
  font by the same.

Tests beside the files. Scripts: `no-fonts`, `fonts-carried`.
