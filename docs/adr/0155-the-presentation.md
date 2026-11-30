# 0155 — The presentation, and the title page where no element places it

Date: 2026-11-30. Status: built the same day, on the owner's answers of that day (the brief's section *what was made several times, and the presentation, asked*). Stage 16 of `docs/plans/a-general-writing-program.md`, the last of its part four. Builds on 0153 (arrangements) and 0154 (the title page as a part); changes 0118 in part (the title page printed only where an element places it); closes `docs/plans/a-presentation-with-the-looks-there-are.md`.

## Context

- The plan's decision 17: a presentation is no special kind of document, is made into every kind of document a type can be, is shown in any reader of PDFs, and has no words for the speaker. Stage 14 built what it rests on: the sizes *Screen 16:9* and *Screen 4:3*, *Each element on a new page* with holders as pages, and arrangements of frames, chosen in Look and on an element. Stage 15 made the title page's page of its own the part's.
- Asked, the owner chose a page of 16:9, and a presentation that begins with its title on a page of its own, over one with a title page only where an element of the kind *Title page* is put in.
- For the documents of a tree, 0118 printed what the core makes, the title page among it, only where an element of its kind stands: a new document had no title. The question of stage 15 called the title at the top "as today", which it was only for documents made of a template's order, not of a tree; the owner chose it, and "it can be turned off".

## Decision

1. **A document type *Presentation*** (`resources/templates/presentation.json`), under *Other*, based on the plain document: *Screen 16:9*, margins of 1.6 and 2 cm; Arial, which is Liberation Sans, Arimo, Nimbus Sans or DejaVu Sans where it is not there, at 22 points, the quotations at 20, the notes at 14 and the bibliography at 16; headings of 34, 28 and 24 points, bold, the first with no room before it; no first-line indent and 10 points between paragraphs; the number of the page at the right of the footer, not on the first page; *Each element on a new page*; the title page on a page of its own, the title at 40 points with the date. Pictures and tables have no numbers, as in every type that is not academic. Its parts are the title page and the text.
2. **Its arrangement is the heading over one frame that is made smaller where it holds more than fits**, down to three tenths, so that each page stays one page; it is marked as *Heading over one* among those that come with the program.
3. **An arrangement chosen where another is in force keeps what is done with more than fits** and how small (`look/arrangements.ts`, `choose`), in Look and in an element's menu, and is marked as the one it is: a page that is made smaller stays one page in its new arrangement. The text alone is the ordinary page, which runs on.
4. **The title page the type has stands at the head of a document of a tree where no element places it** (`export::order`): the title at the top of the first page, or on a page of its own where the part says so, as for a document made in a template's order. *Title printed* among the parts in Look, or *Name as a heading* of the document's own element, turns it off (0154). An element of the kind *Title page* puts it where it stands instead. A type without a title page among its parts (the blog post, the news article, the letter) prints no title, as before.
5. **From Snippets**: a stack dragged into a project of the type is an element with elements under it, and so a page, those under it standing in its frames (0153, holders are pages). Nothing of this is the presentation's own.

## Why not otherwise

- *The ordinary page for a presentation*: a page that holds more than fits runs on, and a slide becomes two; the frame made smaller keeps it one.
- *An arrangement chosen whole, More than fits and all*: what the writer said of the page would go each time another is chosen, and the presentation's pages would run on again.
- *The title page only where an element places it* (0118): the owner chose the title at the top and the title page of a presentation without putting an element in.

## Consequences

- A new document of a type with a title page, the plain document among them, now begins with its title; *Title printed* turns it off. This takes back in part 0118's "a new document is its text and nothing else". Nothing written before is lost or damaged.
- A chapter printed alone has the title page of its document type too, with its own name as the title, unless it is turned off.
- The image snippets of a stack carry the name made of the time they were taken in, which is printed as a heading on the page until the writer names them otherwise or says *Not printed* (decision 9 of the earlier plan).
- `docs/plans/a-presentation-with-the-looks-there-are.md` is closed: what it decided is kept in the plan of a general writing program (decisions 17 to 19); its columns chosen on an element, their widths and a picture as a setting of a figure are arrangements now.
- The 36 scripts that read the pages were run: 31 pass, `parts-in-order` and `look-pointed` once brought to the title at the head (a chip pressed on the first heading is now pressed within its chapter, as 0151 has it). Five fail on checks older than this and read nothing it changed: `placing`, `pointers` and `kinds-of-passage`, as record 0152 says; `settings`, which looks for the default look and citation style that 0149 took away; and `keys`, whose Ctrl+Alt+1 in a plain document gives no quotation.
