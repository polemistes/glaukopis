# A presentation, with the document types and looks there are — the build plan

From the owner's words of 2026-11-24 (the last section of `docs/brief.md`, under *snippets and stacks*: the third use, and the answers about the presentation). It is built after `docs/plans/snippets-and-stacks.md`, when the owner asks. Nothing is built. Each stage is given its detailed part here when it is begun, after the code it touches has been read, and its record when it is built.

**Before it is built, it is read again** against what the building of Snippets chose (see *To be read again* at the end): this plan was written before that building, on purpose, while what the owner wants of it was fresh.

## What it is

A presentation is a document like any other: a tree of elements, of a document type among the others, with a look among the others. Each element is a page, shaped as a screen, with the element's name as its heading and its text under it in large type. What stands on a page is set in one, two or three columns, chosen for that page.

Nothing of this has a status of its own. It is made of what every document type and every look already has, and the few things it lacks are added for every document.

## Decided by the owner

1. **No special kind of document.** "This should not be a document type that has a special status apart from the other document types. We should implement a way that presentations can be made within the document type and look system we have."
2. **A choice for each page of how what is on it stands**, from a short list. Not WYSIWYG: "just the ability to take the snippets and throw it together on pages that mostly would be their own elements in a map".
3. **It is made into every kind of document a type can be made into**, "with different results, as with all document types"; the PDF is expected to serve best.
4. **It is shown in any PDF reader.** Nothing is built in Glaukopis for showing it.
5. **No words for the speaker**, for now.

## Proposed, and not confirmed

1. **The choice for a page is its number of columns**, with a column break where the next column begins: both are there today, for every document. What is added is a quick way to choose, which also puts the breaks.
2. **Every element is a page**, at every level: an element with sub-elements and no text of its own is a page with its name alone, as the opening of a part.
3. **What is added for the sake of presentations is added for every document**: a page shaped as a screen among the sizes; what a page holds set in the middle of its height; a picture never higher than the room of its page; a picture that fills its page.
4. **A page that holds more than fits runs on to the next**, as in every document. Nothing shrinks the type to make it fit.

## What stands in the code today

Read on 2026-11-24, each to be read again by whoever builds on it. Nearly all of a presentation is here already.

- **A look sets the page** (`crates/core/src/formats/mod.rs`, `Page`): a named size (`a4`, `letter`, `a5`, `b5`, `legal`) or one of the writer's own width and height, the margins, **the number of columns (1 to 4) and the gap between them**.
- **A level of heading begins in the text, on a new page or on a right-hand page** (`HeadingLevel.begins`, record 0057), and has its size, weight, alignment and space.
- **An element's own changes to the look hold for its stretch of any document it stands in** (record 0059): its page, its columns, its type. Page settings begin a new page. Look says *These changes hold for* and names the element. Word and Writer follow the page settings and the columns through sections; the web page and the e-book have no pages and follow none of it.
- **A column break is a block of every text** (`pagebreak` with `what: 'column'` in `src/lib/editor/schema.ts`; *Column break* in the editor's words).
- **A figure has a width**, in hundredths of the width of the text, an alignment, and whether the text **flows around it** where it stands at a side (`flow`).
- **A kind of element can stand on a page of its own** (`PartLook.own_page`, `new_page`, `crates/core/src/templates/kinds.rs`).
- **A document type** is a file of `resources/templates/` (what it consists of, its limits, what it is made into: PDF, Word, Writer, LaTeX, Markdown, HTML, EPUB, Typst) and **a look** a file of `resources/formats/`; the writer makes types of their own from a document (record 0119). A type lists what it brings and explains nothing (record 0117).
- **Rich text** (records 0112, 0113) sets font, size and colour by hand on a sheet, for where a page wants a line larger or in a colour.
- **From Snippets** (`docs/plans/snippets-and-stacks.md`, *Into a map*): a stack becomes an element with its name, its snippets its text in order, the stacks in it the elements under it.

So a writer can make a presentation today, by hand: a page of their own size, every level beginning a new page, larger type, and for a page two columns with a column break between. What is missing is that it is ready, and quick.

## The design

### The document type and its look

- **A document type *Presentation*** in `resources/templates/`, in the group of the others that are no article or book, and **a look** for it in `resources/formats/`: a page shaped as a screen, sixteen to nine; type large enough to be read across a room, without serifs; every level of heading beginning a new page, its heading large at the top of the page; no first-line indent, space between paragraphs; the page number small at the foot; figures and tables without their numbers and labels, since nothing on a screen points to "Figure 3". It suggests a title page, as other types do, and nothing else.
- It is chosen, changed in Look, saved as a type of the writer's own and made into every kind of document, as any type is. Under its name stands what it brings, as under every type.

### A page shaped as a screen

- Two named sizes among the sizes of a page: **Screen 16:9** and **Screen 4:3**, for every look. They are sizes of a page as A4 is; a PDF of them fills a screen in any reader.

### How what is on a page stands

- **The choice**: on an element, *Columns*: one, two or three (four is there in Look for who wants it). It is the element's own change to its page, which is there today behind Look's *These changes hold for*; the choice is brought to where the page is being made: the element's menu, and a key.
- **Where the next column begins** is said by a column break, as today.
- **Chosen for a page that holds several things, the breaks are put for the writer**: a picture or a table is a thing by itself, a run of paragraphs between them is one thing, and with two or three columns chosen a break is put between the things, as far as there are columns. What is put is ordinary column breaks, moved and removed as any. A page already with breaks keeps them.
- **So the short list is**: one thing over the whole page; two side by side; three side by side; a picture beside words (two columns, the picture in one); four as two and two (two columns, a break in the middle). **Words flowing around a picture at a side** is there today, in the figure's own settings.
- **In the middle of its height**: a page setting of every look, whether what a page holds stands at its top or in the middle of its height. The look of the presentation has the middle. A title page has its own already.
- **A picture is never higher than the room of its page**: it is made smaller to fit, keeping its shape, in every document.

### A picture that fills its page

- A setting of a figure, for every document: **the whole page**, without margins, the page holding nothing else. A plate of a book is the same thing. The name of the element is not printed on such a page.
- Words set over a picture are not built (see *Left out*).

### In the other kinds of document

- **PDF, by Typst and by LaTeX**: all of it.
- **Word and Writer**: the page, the new page for each element, the columns and their breaks, through sections, as they follow an element's page settings today; the type, as far as their styles follow a look.
- **Web page, e-book, Markdown**: no pages; a text with headings, what was in columns one thing after another.
- Look says what a kind of document does not follow where such a change is made, as it does today.

### From Snippets

- A stack of stacks dropped into a project of this type is the presentation: each stack in it a page with its name as the heading, its snippets on it in order. *Columns* is then chosen for the pages that want it.
- Nothing of Snippets is made for presentations in particular.

## The stages

Each ends with the checks of `CLAUDE.md`, the guide, the words in English and Bokmål, and a record.

1. **A page shaped as a screen, and the middle of its height.** The two sizes; the page setting; in every kind of document that has pages. Checked by tests of the look as Typst, LaTeX, Word and Writer are given it, and the scripts of Look.
2. **The document type and its look.** The two files, their names in the words, what stands under the type. Checked by the tests that hold every type and look to be whole, and a new script: a project of the type, three elements, the PDF of three pages of the size, looked at.
3. **Columns chosen on an element, with the breaks put.** Checked by tests of what is a thing on a page and where the breaks go; the new script grown: a page of a picture and words in two columns, one of three pictures in three, in the PDF and in Word.
4. **A picture no higher than its page, and a picture that fills its page.** Checked by tests in the core for each kind of document with pages, and the script.
5. **From a stack**, tried and not built: a stack of stacks into a project of the type, by a script, the pages counted and looked at.

## What may go wrong

- **Columns are filled one after another**, not evened out: without a break everything stands in the first. That is why the breaks are put when columns are chosen, and why it is tried with the things a page commonly holds.
- **A page setting begins a new page** (record 0059). In a presentation every element begins one anyway; in another document, choosing columns for an element in the middle of a page moves it to a new page, and Look says so, as today.
- **Word and Writer** set columns through sections, and a section for every page of a long presentation is many: tried with a presentation of a hundred pages.

## Left out

- **Showing it in Glaukopis**, and a screen for the speaker.
- **Words for the speaker.**
- **A PowerPoint file.** It is no kind of document Glaukopis makes; were it added, it would be added for every type.
- **Placing things freely by hand**, and columns of unequal width.
- **Words set over a picture**, movement between pages, and things that appear one by one.
- **Saying which pages run over**, in the checklist: it needs the pages known where the checklist is made.

## To be read again

After Snippets is built and before this is, by whoever plans the building:

- **How a stack arrives in a map**: whether its snippets stand as things apart or as one run of text, which decides how well the breaks are put by themselves for a page that came from a stack.
- **What an image snippet becomes**: a figure with its width; and whether the setting of JPEG or PNG and the cleaning of images for an anonymized document reach a picture that fills its page.
- **The names**: a page made of a stack is headed by the stack's name; where that is a time stamp, the look may want pages whose heading is not printed, which an element can already say of itself.
- **Records made meanwhile** that touch Look, the types, or what an element can set of its page.

## What holds throughout

- A presentation is a document type and a look, and nothing else.
- What it needs and lacks is added for every document.
- Nothing is placed by hand on a page; a page is chosen columns and what stands in them.
