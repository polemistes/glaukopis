# A document and nothing on its page: the word, the blank page, parts wherever they stand, and styles and types that go with the document — the build plan

Asked for by the owner on 2026-12-10: read the section of that day in `docs/brief.md` named *a document and nothing on its page, the Inbox, and surfaces*, which holds their words and what was decided from them. This plan is the half of it that is about a document. The other half, the Inbox and the surfaces, is `docs/plans/the-inbox-and-surfaces.md`; this half does not wait for it and is built first.

**Being built**, on the owner's word of 2026-12-10. Built and pushed that day: stage 1 (record 0180), stage 2 (0181), the half of stage 3 that is Look's (0182) and stage 4 (0183). Remaining: the other half of stage 3 (what Glaukopis makes, wherever it stands) and stage 5.

| Stage | What |
| --- | --- |
| 1 | The word: a project is a document, in English, Bokmål and the guide; *Typeset from here* |
| 2 | The blank page: a plain document prints nothing but its text; the name is no heading and stands in the path and the list |
| 3 | Parts: Look shows those the document has; every part is added from one list; what Glaukopis makes is about the element it stands under, wherever that is |
| 4 | Styles: a document holds the styles it uses; a new style is made from a shape or from another; the plain document's style is a small one |
| 5 | Document types: a document holds its type as it was when chosen |

Each stage is committed and checked before the next, with its part of the guide, its words in English and Bokmål, its tests and scripts, and a record. The stages do not depend on one another except that 2 comes before 3.

## What the owner wants

- **A project is a document**, and is called so.
- **The name of a document is its title, and no heading.** It stands in the path and the list, not over the text.
- **A new document is a plain document**: the font and what else plain text needs, and a blank page. No title, no date, no page number. **Nothing enters the page or the document before the writer puts it there.**
- **The text is plain until the first element is added**, whose name is the first heading.
- **The same where the typesetting starts at an element under the top.** The entry of the menu is ***Typeset from here***.
- **An element can have a document type of its own**, which holds where the typesetting starts there, and not where it starts higher up.
- **A document type may bring a look, parts and a citation style.** It suggests its parts and puts none in; the title page is suggested as the others are.
- **Any document can add any part**, also those its type does not have, and take a part away by deleting its element.
- **Look shows the parts that are in the document.** Parts are added from a list of their own, which no part leaves by being added.
- **A part can stand in several places of a document**, and **what Glaukopis makes is about the element it stands under**: a bibliography under a chapter is the chapter's.
- **The parts of a document stay when its type is changed.**
- **A style is a named thing, easy to make one's own**, from a shape or from another style. No document changes a style for itself alone.
- **Only a style that is used goes with a document**, and it goes in the document: a new version of Glaukopis does not change the style of a document written before.
- **The style a new document has is a common one that is small**, not Chicago's.
- **A document keeps its document type as it was when chosen.**
- **Nothing of how the documents written before look, or of their styles, is kept**: no title page is put into them.
- **The names in the code are changed later**, not now.

## Stage 1: the word

- **Every message that says *project* says *document*** (*prosjekt*, *dokument*): about 530 lines of `locales/en/` and 290 of `locales/nb/`, the core's among them (`core-projects.ftl`, `core-projectfile.ftl` and the others). The names of the messages stay (`project-…`): they are names of the code.
- **Read each one; this is no replacing of a word.** Glaukopis has said *document* before, for what an element prints (*Make this the document*, *the document*, *prints as a document of its own*). The whole thing in the list is now the document. Where the typesetting starts is said as that, never as "the document": the entry `project-make-document` and the key's name `keys-mark-document` are ***Typeset from here*** (*Brekk om herfra*), checked on the element where it starts, where choosing it takes the mark off, as today. A file brought in (`documents.ftl`) and the files of the library are read the same way, so that no sentence says document of two things.
- **The guide**, whole: about 430 lines say project. *What you are writing* no longer says that a project holds several documents: a document holds elements, and the typesetting can start at any of them.
- **`README.md`** for GitHub, and `locales/GLOSSARY.md`, which gets the word. The other languages are translated in a round, later.
- **The scripts.** 94 of the 158 scripts of `e2e/` have *project* in a string; those that find a button or an entry by its English words change with the words. This stage touches most of them: all are run, as a capped unit.
- **Not changed**: the names in the code and on disk (`projects/`, `project.json`), the commands, the contract.

## Stage 2: the blank page

- **The plain document** (`resources/templates/plain.json`) suggests no part: its `contents` is the text and where the notes go. Its footer and its header hold nothing: the default of a footer today is a page number in the middle (`crates/core/src/formats/mod.rs`, `Item::PageNumber`), so the plain look says an empty footer, and **every type that comes with the program and is to have a page number says so in its own look** (go through `resources/templates/*.json`). The file of what each type comes to (`crates/core/src/templates/come-to.json`) follows.
- **No type places a title page.** The rule that the title page a type has stands at the head of a document where no element places it goes from the core (`crates/core/src/export/mod.rs`, where the order of a document is made, and its test `the_order_of_a_tree_is_the_documents`), in every kind of document. A title page is printed where an element of its kind stands, and nowhere else, as the table of contents and the bibliography already are.
- **What goes with that rule**: `title_printed` of a document (`crates/core/src/document/mod.rs`, `titlePrinted` in `src/lib/project/model/document.ts`), the row *Title printed* among the parts in Look, and what *Name as a heading* says of the element the typesetting starts at: the name of that element is never a heading, and needs no switch. *Names printed* for a level, in Look, and *Name as a heading* of any other element stay as they are.
- **The title stays a detail of the document**: the name of the element, or the title written in *Document properties* where one is (`settings.title`, as today). It is what a title page prints, what a header or a footer prints where it is asked to, and what the files carry as their title (the PDF's properties, the e-book, Word and Writer).
- **In the text view** (`src/lib/project/text/MapText.svelte`) the name of the element in view is not drawn over its text: the view begins with the text of the element in view, and the names of the elements under it are the headings. The same for an element entered under the top. What was done from that name is done elsewhere: it is renamed in the path (`src/lib/project/Path.svelte`) and the list; going up is the path's and Alt+Shift+Up; the keys that fold and unfold everything work from anywhere in the text. An element in view with no text has the cursor in its text, as today.
- **The diagram is not the page**: the box of the document's name stays there.
- **A type of its own for an element** holds where the typesetting starts at that element, and not higher up. That is how it is read today (`Project.documentOf`: the settings of the elements over the one typeset, laid over by its own); a test says so, and the guide.
- **The guide**: *The text*, *What you are writing*, *Parts*; the scripts of the typesetting pane and `e2e/the-document.mjs`.

## Stage 3: parts

**Look.**

- **The part *Parts* of Look** (`src/lib/look/ContentsSection.svelte`, with `document/stands.ts` and `document/composition.ts`) lists the parts that stand in the document typeset, and no other: each goes to its element when pressed and has *How it looks* under it, as today. A document with no part shows none.
- ***Add a part*** there opens a list of every part of the catalogue (`src/lib/project/parts.ts`), those the document type suggests first, in the type's order, then the others. **Nothing leaves the list**: a part that stands in the document is offered again. Choosing one makes an element of its kind last under the element in view, named as *Add* names it today; it is printed where it stands, and moved in the tree to where it is wanted.
- **The kinds an element can be made** are every part too, the type's first, whatever the type lists as its kinds.
- **A type of one's own being edited** keeps its Parts as they are: there the list is what the type suggests (`look/type-parts.ts`).
- **The title page has no rows of its own apart from an element**: it is a part as the others.

**What Glaukopis makes, wherever it stands.**

- Today a title page, a half title, the keywords, a table of contents, a list of figures or tables or a bibliography under a chapter is left out when the book is typeset, and printed when the chapter is (`walkDocument` in `src/lib/project/model/document.ts` passes over what is `made` below the direct children of the top). **It is printed where it stands, always, and is about the element directly over it**:
  - a **table of contents**: the headings under that element;
  - a **list of figures** or **of tables**: those under it;
  - a **bibliography**: the works cited under it;
  - a **title page**, a **half title**, the **keywords**: that element's name and details.
- **The form**: a document as it is handed to the core has its parts beside its text, each a direct child of the top, with `order` saying where they stand (`ExportDocument`, the core's `Document`). A part that is made needs a place within the text too. The contract is written anew by its test.
- **A bibliography under an element** has the citations under that element worked out by themselves: their numbers, their *ibid.* and the letters after a year begin anew there, as in a book whose chapters each have their references. A citation belongs to the nearest bibliography over it. A bibliography higher up lists everything cited under its element, also what stands under an element with a bibliography of its own. Pandoc's citeproc is asked once for each (`crates/core/src/export/asked.rs`); in LaTeX the sections of BibLaTeX do it. Every kind of document sets it, and the tests set it both ways (`export/both_ways.rs`).
- **Measured**: a book of thirty chapters, each with its bibliography, typeset; the time is said in the record, and the citations of a chapter that did not change are not asked for again if it is slow.
- **Of a kind a document has one of**, the first among elements beside one another is used and the others say so, as today.
- **The guide**: *Parts*, under *The look of a document* and under the structure of a document.

## Stage 4: styles

- **A document holds the styles it uses**, each as its CSL, in the document itself: the copy is taken when a style is chosen in Look, and when the first citation is put into a document that does not yet hold the style its look names. A document that cites nothing holds none.
- **Typesetting and export read the style the document holds**, never the one of the same name on the computer. What comes with a new version of Glaukopis, and what is changed among one's own styles, does not reach a document that holds its copy. **Choosing the style again takes it as it is now.**
- **It goes wherever the document goes**: to the writer's other computers, to those it is shared with, into the file of a document.
- **Changing a style** stays as it is (`src/lib/preview/StyleEditor.svelte`): what is changed is saved as a style of one's own, with a name, and the document takes that one.
- ***New style…***, in the browser of styles (`src/lib/preview/StyleBrowser.svelte`) and where Look has the style: a name, and what to begin from, which is a shape (*Author and date*, *Numbers*, *Notes*) or any style there is. A shape is the smallest working style of its kind, three files written for this under `resources/csl/`. It opens in the editor.
- **The plain document's style** is *Harvard (Cite Them Right)*, 11 KB, where Chicago's notes and bibliography is 243 KB. A citation in a plain document is then *(Nagy 1979)*, not a note. The types that are to have Chicago name it themselves. Where no style can be read, the core falls back on the same one (`Styles::path_or_default`).
- **The guide**: the reference style under *The look of a document*, and the styles.

## Stage 5: document types

- **A document holds what its type came to when it was chosen** (`Templates::comes_to`: the look, the parts suggested, the kinds, what is required, what is made of it), a kilobyte or two, kept with the element whose type it is. A new document holds the plain document as it was when the document was made. Look, the typesetting and the checklist read what the document holds.
- **Nothing reaches it afterwards**: not a new version of Glaukopis that changes the type, not a change of the writer's own to the type or to the plain document. ***Save to the type* changes the type, and no longer the other documents that have it.** Choosing the type again takes it as it is now.
- **The top of Look** counts what the document sets otherwise than the type it holds.
- **It goes wherever the document goes**: a document of a type of one's own is typeset the same by someone who does not have the type.
- **The guide**: *Your own document types*.

## What is not kept

Nothing is converted for this plan. A document written before prints without the title it had at its head, takes the plain document and the types as they are in the new version the first time it is opened by it, and takes its style as it is then.

## Chosen in writing the plan

The owner can say otherwise of each before it is built.

1. **The style of the plain document is Harvard (Cite Them Right).** The owner asked for a common style that is small and named none. It is author and date, where Chicago's was notes. The other small ones that come with the program: ISO 690 with author and date (23 KB), ISO 690 with notes (23 KB), IEEE (18 KB, numbers).
2. **The name is not drawn over the text of any element in view**, the top or one entered under it. The owner said so of the document's name.
3. **Stage 5 costs what *Save to the type* did for the other documents of a type.** The owner said "if it is possible"; it is, at that price.

## Checking

As `CLAUDE.md` has it: for each stage the interface's checks and tests, the core's where the Rust changed, and the scripts of the part touched (the typesetting pane, Look, the document's mark, the styles), `languages` where words were added. Stage 1 runs every script, as a capped unit.
