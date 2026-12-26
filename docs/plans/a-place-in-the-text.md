# A cross-reference to a place in the text

A plan, settled with the owner 2026-12-26. **It is built, the same day, on the branch `modular`.** What is left is that the
owner tries it; then it goes into `main`. Its place among all that is to be done is step 6 of
`the-rest-of-the-program.md`. How it is now is said by the `README.md` of each part and by the guide, and where they differ
from this file, they hold.

A cross-reference pointed to an image, a table, an equation, a count or an element, and is to point to words in a text as
well.

## How it works

- **A target is made** of words that are selected, with **Insert › Cross-reference target**, right under
  *Cross-reference…*. It is ticked where the cursor or what is selected is in such words, and chosen again it takes the
  target away. It is grey where nothing is selected.
- **Where:** in the text of an element, its notes, its captions and its tables. Not in the name of an element, which is
  chosen as an element. The same words belong to one target only.
- **Cross-reference…** has them under a heading of their own, **Places in the text**, each by its words. They are referred to
  by the number of the page and nothing else, as they have neither a number nor a name.
- **In the text** the cross-reference reads *page of “the wrath of Achilles”*, as it reads *page of Figure 2* of an image. On the
  pages and in the PDF it is the number of the page, and leads to the words. Where they go over two pages, it is the page
  they begin on.
- **The words carry it themselves**, as they carry a highlight. So it follows them through every change, also where they are
  cut and pasted elsewhere, in the same element or in another. Where they are copied, what was there stays the target and
  the copy is none.
- **Where the words are deleted**, or the target is taken away, the cross-reference is **?** in red in the text and **[?]** on
  the page, as for other things that are gone. Undo brings it back.
- **A target is seen** as thin grey brackets about its words, shown and hidden with the ¶ signs. It is never printed.

## The page of a count

A cross-reference to a *Count* by its page number said the page that the paragraph of the count begins on. It is to say
the page that the count itself stands on, and to lead there. It is found as the page of a target is, by the line. A count
in a caption is where its image or its table is, as before: one is led to that, and not to the words under it.

## How it is built

1. **The engine** (`crates/pages/`): what a text has of targets and of counts is kept with where in it they stand, as the
   signs of its notes are (`read/ready.rs`), and the page is that of the line (`set/leads.rs`).
2. **What a text holds** (`src/lib/project/model/`): the mark, its Org form, what is known of a text by its targets, and the form of
   the texts, which rises to the sixth.
3. **The window**: the command, the list to choose from, what the cross-reference says and where it goes to, the brackets.
4. **The guide**, with the words in English and Bokmål, and a script in `e2e/`.

What other kinds of file than the PDF make of it waits with the rest of these (`the-rest-of-the-program.md`).
