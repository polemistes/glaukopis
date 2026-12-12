# How far the typesetting anew has come

On the branch `typesetting`. Nothing of it goes into `main` before the owner
says so. Whoever goes on reads `plan.md` (what is to be built, and last in it
what the owner answered), then this.

## How it is made, as it was settled when the building began (2026-12-12)

- The engine is `crates/core/src/pages/`, beside the old and not made of it.
- **Glaukopis chooses where every line ends, over the whole paragraph, and puts
  every letter and space in its place. Typst is asked for the letters alone**: a
  stretch of text in a font and a size gives its glyphs, each with where in the
  text it came from. The trial asked Typst for lines at a width, and had to
  begin a paragraph again wherever the width changed; hyphenation by own rules, a
  line asked to be tighter, a gap fixed, and text round a shape are all plain
  when the choosing is ours.
- What is adjusted is said in one way everywhere: a name and a value ("size",
  10.5). A text style, a page design, a box and an adjustment are such sets.
- Formulas are still set by Typst, each as one thing in its line.
