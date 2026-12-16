# 0222 — How a kind looks, what is cut off, fonts, and what the server takes

Date: 2026-12-16. Status: built on the branch `typesetting`, as step 28b of `docs/plans/typesetting-anew/steps.md`.

## Context

The owner went through the list of what is not right (`to-be-tried.md`) a second time on 2026-12-16 and settled all of
it. Of the kinds: *For me it seems unintuitive to change in one place of the text view how a kind that pertains to the whole
document should look*; *it should be possible to change a kind that is not in use*; and of a button Look, that it should
*take you to the place where the look of the kind is set, not to a place on the pages*. A kind of one's own kept a look of its
own (a font, a colour, a size, room and more), which the text view alone read, while the pages and every file read the design.

## Decision

### How a kind looks is said in one place

1. **A kind has no look of its own.** The dialog of a kind of one's own has its name, what it is based on, and **Look**; the
   rows of how it differed are gone, and with them the look of the record and all that carried it: the document the core is
   given, the types of one's own, the elements carried between documents, the Org copy, and the kinds remembered across
   projects, of which the settings keep nothing now (`passageKinds` is gone from them, and from what follows the writer to
   their other computers). What an earlier version kept there is passed over where it is read.
2. **Look opens the panel of everything about the kind itself** (`over: 'kind'` of `pages/ways.ts`), whether any text is of it
   or not: its name at the top, the path *the document* › *the kind*, nothing marked on the pages, the pages where they were.
   The core is asked it by the kind's style (`AskedOf::Kind` of `pages/everything.rs`): what the design gives a paragraph of
   that kind, or words of it in the running text, with the writer's own kinds (`Design::of_kind`), its path `styles/<id>` and
   what is said by the name of a colour or a font. The groups are those of a paragraph or of a word, less what can be said
   at one place alone, and the only place it holds is *Everywhere like this*, as a step of undo as any other.
3. **Look in the dialog makes the kind where it is new, and gives it to nothing**: its look can be said before anything is of
   it. **Create** makes it and gives it to what was selected, as before.
4. **The kinds that come with Glaukopis have it too**: a submenu **Look** under **More…** of the menu of paragraph kinds, the
   kinds in their groups and the writer's own last, and one in the menu of words kinds, of the kinds of words.
5. **From the text** the panel is asked as a place is (`lookOfKind` of `pages/going.svelte.ts`): in the pages beside the text,
   or in their own window, or else the side turns to its pages.
6. **The text shows what of a kind is set on the pages, and decides nothing**: whether it is italic, bold, in small capitals or
   capitals, and its colour, where that is otherwise than the running text's (`Shown::kinds` of `export/form/window.rs`, asked
   with the writer's own kinds). The style sheet is made for each side by the design of its document, since a project may
   hold several; a colour is mixed with the ink of the theme until it can be read on its ground. The text's own cues of where a
   kind stands and its room stay, without italics, bold and capitals.
7. **A kind carried into another document that has it by another id** takes what the carried settings say of `styles/<id>`
   with it to the new id, in what an element says of its pages and in the type it holds.
