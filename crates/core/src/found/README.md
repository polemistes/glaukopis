# Citations found in texts written elsewhere

A text that is brought in has its citations as they were made there: by Zotero or Mendeley, by a
tag such as `[@nagy1979]`, or as words alone. None is a citation of Glaukopis until it is tied to
a reference of the library.

- `mod.rs`: the mark `found` and what it holds (`Found`), and the answers: `suggest_all`, what
  the library has for a mark, and `propose`, what looks like a citation in words alone.
- `forms.rs`: what looks like a citation, in the line and in notes.
- `matching.rs`: which reference of the library it is.

`import/document/` makes the marks. The shell asks `suggest_all`, `propose` and `draft` (the work
that Zotero wrote in the file). The window shows them and makes the citations.

## What must be kept

- The text stays as it was written. The mark is kept with it in the project, so that the
  citations can be gone through at any time.
- What is proposed wrongly costs more than what is not proposed. Where it cannot be told,
  nothing is: "(in 1979)" and "Rome (1957)" are no citations.
- Places in a text are counted in units of UTF-16, as the window counts them.
- The library is laid out for looking up once (`Shelf`), and again when it has changed.

## Tests

`cargo test -p glaukopis-core --lib found::`
