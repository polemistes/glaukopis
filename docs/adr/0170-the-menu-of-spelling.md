# 0170 — The menu of spelling, case, and the language that is no kind of words

Date: 2026-12-01. Status: accepted by the owner on 2026-12-01 (the plan `docs/plans/the-columns-of-files-a-file-uncluttered-the-spelling-menu-and-bars-on-one-line.md`, part 4). Amends 0064 (the button of spelling in the bar turned spelling off and on) and 0040's addendum on the language of a passage (it was under *Words kind*).

## The owner's words

> In the text view, in the words kind, what is the difference between the menus Foreign words and Language? […] Ok, I understand now, one styles the text with italics, the other does not. Language should not be part of the words kind menu. It does not belong there, although it can be added to streches of text. The spelling icon should open a menu, where you can choose whether spelling is on or off, whether the spell check should be case sensitive, and two menus, one selects the language of the current document, and the other, if text is selected you can set the language of the selected text.

> Some people like to write poems in only lower case, for example. Few people will need it, but if it is not a hard option to include, I want it.

## What was decided

- **The spelling button opens a menu**: *Check spelling* (ticked where it is on), *Case sensitive* (ticked from the start), *Language of the document*, *Language of the selection* (off where nothing is selected). The button is lit while spelling is checked.
- **Language leaves *Words kind*.** *Foreign words* stays there: it is a kind, with a look. The language of a passage is set from the menu of spelling, and from the bracket of its paragraphs as before.
- **Case sensitive off**: a word the dictionary refuses as it is written is right where the dictionary has it in small letters, with a first capital, or in capitals (`spelling::Case::Any` in the core). A setting that follows the writer (`spellingCaseSensitive`), true from the start, also in the settings under *Check spelling as you write*. It is given to the core with each check; what is known of words is kept apart for either case, so that turning it back asks nothing anew. Reading text from scans keeps the case.
- **Language of the document** sets the language where the language in force is set: on the element that sets it, or on the project where no element does, as *Document properties* does. So what the menu ticks is what it changes. Where nothing sets one, the language of new texts in the settings is ticked. *Other language…* asks for a tag, in the dialog of a passage's language with its own title.

## Choices made in building this

- The language of the document is changed where it is set, not on the element the cursor is in: a document whose language comes from the project changes the project's. The owner may want it otherwise.
- *Language of the selection* is off for a cursor with nothing selected, as the plan has it, though a passage's language could be given at a cursor before.
- The tooltip of the button says whether spelling is checked; "press to stop" went with the switch, and the old messages were taken out of every language.

The checks: `cargo test` of spelling (27, the three forms accepted and words still refused), the menu's unit tests (5), `e2e/spelling.mjs` and `e2e/language-of-passage.mjs`.
