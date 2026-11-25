# Snippets and stacks — the build plan

From the owner's words of 2026-11-24 (the last section of `docs/brief.md`: read it first, every quotation and what they settle). This is the plan of the whole: the notebook becomes **Snippets**, a note becomes a **snippet** that is one thing, and snippets are gathered in **stacks** that go into a map as elements. Stages 1 to 7 are built (records 0125 to 0131, 2026-11-24 and 25), and of stage 8 the round of the other languages and the guide read whole (2026-11-25: nn *Snuttar*, sv *Snuttar*, da *Udklip*, de *Schnipsel*, fr *Extraits*, it *Ritagli*, ja *スニペット*, each with its word for a stack); what remains is the owner's to ask for: every script run as a capped unit, the release, and the plugin 1.1.0 signed. Each stage is given its detailed part here (the files, the words, the checks) when it is begun, after the code it touches has been read, and its record when it is built, as `docs/plans/the-notebook.md` and `docs/plans/an-app-for-android.md` were. The next free record is 0125.

For whoever builds it: read `CLAUDE.md`, then the brief's sections of 2026-11-15 (the notebook), 2026-11-22 (the app for Android) and 2026-11-24, then records 0101 to 0105, 0109, 0110 and 0121 to 0124 as each stage touches them. Build the stages in their order, one at a time; each leaves an application that works. Commit every step. Where this plan and the code disagree about what stands in the code, the code is right and the plan is mended in the same commit.

## What it is

Snippets is the place for what is collected, where the notebook was: in the library, between References and Files. A **snippet** is one thing collected: a piece of text or an image. It has a name, and it remembers as much as it can of where it came from. Snippets lie in **boxes**, each a surface to sort them on. Snippets that belong together are put in a **stack**: a name and snippets in order, with stacks in it. A stack has the shape of a branch of a map and nothing else of one, and it goes into a map as elements.

Three uses the owner described are what it is judged by:

1. **A book from page images.** Every page of a book is cut out, by the phone's camera or the plugin, read, and made a PDF.
2. **Sorting towards a project.** Images and texts are sorted on a surface, what is relevant is chosen, the images with text are read, and what is needed is gathered into a structure that goes into a map.
3. **A presentation.** Snippets are thrown together on pages, each page an element of a map. The kind of document is not this plan's (see *Left out*); what this plan gives it is the stack of stacks that becomes those elements.

All three need the same one thing from Snippets, a gathering in order that becomes elements, and differ in what happens after.

## Decided by the owner

1. **The names**: *Snippets* and *snippet*; in Bokmål *Snutter* and *snutt*.
2. **A snippet is a piece of text or an image**, and nothing else.
3. **A file that is neither goes to Files**, not into Snippets.
4. **Every snippet has a name.** Where the writer gives none, the name is the time stamp, which sorts in the right order. The time is part of what is known of the snippet as well.
5. **A setting for what such names begin with** (a prefix), beside the box that receives.
6. **A snippet collects as much as it can of where it came from** when it is collected: from the plugin the page's address and title, the time, who made it; from the phone what the photograph says of itself, which phone and who.
7. **A text snippet is not a quotation by itself, and its source is not a reference by itself.** "A text snippet is just that, a piece of text, which remembers as much as it can about where it came from. How to use that information must be up to the user from time to time."
8. **A snippet is not an element** (as a note was not, 2026-11-15), and it is to be seamless to add a text snippet anywhere in a map as an element; an image snippet too, as an element with the snippet's name that holds just the image.
9. **The stack** (*bunke*): a gathering of snippets that has "much of what elements have, but not what pertains to a map", in which one may lie under another, and which goes into a map as an element. A snippet lies in one place: loose in its box or in one stack.
10. **The box keeps its name** and stays what it is. One box receives, as now.
11. **How well photographs from a phone are read is no concern now, and images are not straightened.** Nothing is measured or built for either.
12. **A function takes out of an image what the file says of itself** (Exif and the like), and it is used by itself when a document is anonymized. A library is added for it if one is needed.
13. **A setting says whether the images Glaukopis captures are JPEG or PNG, with the quality.**
14. **The app on the phone has a setting for converting photographs for snippets.**
15. **The box that receives and what names begin with are set in the app on the phone too.**
16. **Several snippets are selected and put on the surface at once**: one by one with Ctrl held, a range with Shift held, "as normal".
17. **Catching on the phone takes no more presses than is normal, and each way of it is plain.** A text snippet that is done leads back to the list. Many photographs can be taken in a row, with a count of how many have been taken in view.
18. **A thing shared from another app on the phone is kept silently**: at once, and the writer is left where they were; nothing of Glaukopis opens. (Record 0124 showed the note of a thing shared; no longer.)

## Proposed, and not confirmed

The assistant's, read by the owner in the conversation and not objected to, or chosen in this plan. They are told again when they are built, with the other choices that await the owner.

1. **The place is named by what it holds**, *Snippets*, as *References* and *Files* beside it are. No word for the whole is shown.
2. **Where an area is cut.** The plugin cuts an area of a page; the window of a snippet cannot see the browser, and an app on a phone cannot see another app. On a phone a picture or a screenshot is shared to the app.
3. **The whole page is kept**, as a command of the plugin, and arrives as a stack named by the page: its texts and its images in their order.
4. **The stack takes over from Join** as the way to make a unit, and keeps each snippet as it was. Join stays for text snippets. Divide stays.
5. **What is known of a snippet stays in Snippets.** Only what the writer puts into a text leaves.
6. **A PDF is made of a stack of images directly**, with no project and no typesetting: each image a page, the text read laid unseen under it.
7. **The order of the stages** below.
8. **What takes the details out of an image keeps how it looks**, and of a JPEG the picture itself to the byte; the command keeps a new file and leaves the old.
9. **Which images the setting of JPEG or PNG reaches** (*The images Glaukopis makes*, below): what Glaukopis cuts itself, and the copy it makes of an image to show it; never a file that came as a file, which is kept as it came unless the phone's own setting says otherwise. PNG where nothing is set, as today.
10. **What the phone's setting is** (*Photographs on the phone*, below): off until it is turned on; a longest side and a quality; photographs only; the photograph as it came not kept beside the smaller one.
11. **One way of photographing, not two** (*Catching on the phone*, below): the camera stays open, counts, and is left by *Done*. It is a camera screen of the app's own, for which the app asks leave to use the camera.

## What stands in the code today

Read on 2026-11-24, each to be read again by whoever builds on it.

- **The document** (`src/lib/notebook/model/notebook.svelte.ts`): one Yjs document with `notes` by id (each a map: `body`, a text of the editor; `name`; `made`; `went`; `box`; `at`, `width`, `height`; `tags`; `seen`), `sources` (plain records of four sorts: `web`, `reference`, `file`, `words`), `passages` (where words taken in came from and how they read then), `files` (by hash: name, extension, `source`, `taken`, `madeFrom`, the words read in it as `text`), `boxes`, `links`, `starts`. It is kept on disk as a project's is (`crates/core/src/notebook.rs`), under `notebook/` of the data folder.
- **A note is a sheet of anything.** What it holds is read as **pieces** (`model/pieces.ts`): the writer's own paragraphs, a passage (words with the mark `taken`), a figure, a file (the block `file`). The source hangs on the passage or on the file, not on the note.
- **The ways out are one conversion** (`out.ts`): a passage arrives as paragraphs of the kind *Quotation* with the citation of its source, and a source that is no reference is made one first (`referenceOf`). This is what decision 7 takes away as the rule. A note dropped on an element whose text is not being written goes to the end of that text (`piecesIntoElement`, called from `project/text/MapText.svelte` and `project/diagram/MapDiagram.svelte`).
- **A note without a name** is shown by how it begins (`beginsOf`).
- **The box that receives** is said in the document (`receives` on a box, `model/boxes.ts`), set from the menu of a box (*Notes from outside come here*), so it is the same on every device.
- **Ways in**: the inbox (`crates/core/src/notebook/inbox.rs`, `src/lib/notebook/inbox.ts`) with six kinds (`page`, `selection`, `image`, `region` from the plugin; `note` from the window; `shared` from the phone); files dropped or added and a paste outside a text (`taking.ts`); words or a marked part of a file read (`from-file.ts`); the import of other programs' notes (`importing.ts`, `crates/core/src/import/notes/`); on the phone `src/lib/phone/taking.ts` and `asked.ts`.
- **What a file says of itself** (`crates/core/src/notebook/facts.rs`): its time, and of a photograph when and where it was taken. Nothing of the camera or the size.
- **The plugin** (`extension/firefox/`, version 1.0.3): the selection or the page (Ctrl+Alt+N), a part of the page as a picture (Ctrl+Alt+P), the page whole, an image from its menu. A page comes as its readable text, without its images.
- **Join and Divide** (`model/joining.ts`, `dividing.ts`). **The surface** (`surface/`), with the strip of notes not yet placed. **The list in the document pane** (`NotesPanel.svelte`, `NoteCard.svelte`).
- **Elements in a form another project can take** (`project/model/portable.ts`: `PortableElement` with a name, a text as blocks and children; `makePortable` puts them into a project at a place). This is the seam a stack goes through.
- **The form of the texts** (`editor/form.ts`, record 0111; `FORM` is 2): a document of a later form is not opened by an earlier version, and a device that meets one in its home stops synchronizing and says *Update is needed for synchronization* (record 0120, its addendum of 2026-11-23).
- **A PDF made searchable** (`crates/core/src/ocr/searchable.rs`): Tesseract's page of text alone laid over each page.
- **The phone** shows the same document on a page of its own (`src/lib/phone/`), and holds the notes and the files they hold.
- **The writer's name** is in the settings (first name, last name, organisation, email, ORCID: `state/settings.svelte.ts`). **A device's name** is known where it has joined a home (`Joined.name`, `crates/core/src/sync/kept.rs`).
- **The words**: `locales/<tag>/notebook.ftl` and the phone's and the plugin's own; nine languages are offered.

## The design, part by part

### A snippet

- **Two kinds, said by the snippet**: `text` and `image`. A text snippet is a text as the texts are (paragraphs of kinds, lists, tables, equations, notes), without figures. An image snippet is one image of the store, by its hash, with the words read in it where it has been read.
- **A picture put into a text snippet** (pasted, dropped, chosen) is made an image snippet of its own beside it: after it in its stack, or next to its card.
- **Its sources are the snippet's.** A snippet has the sources it came from, nearly always one, none for what the writer wrote. The records of sources stay as they are, shared by all that came from one place. Passages and the mark `taken` go: a text snippet taken in keeps, of itself, how it read when it was collected, so that it can still say it was changed and bring the first reading back.
- **It says where it went**, as a note does.

### Names

- **A name is always there.** Where none is given when a snippet is made, it is what the setting says names begin with, a space, and the time: `2026-11-24 14:32:07`, in the time of the device. It is real text from the first moment, changed as any name.
- **Which time**: of a photograph that says when it was taken, that time; of anything else, when it was collected. So photographs brought in from a camera stand in the order they were taken.
- **Two of one second**: the second and later get ` 2`, ` 3` after the time. Wherever names are sorted, numbers in them are compared as numbers.
- **What is made as part of a whole** (a page, an import) is named by what it has (the heading it stood under, the file's name) where it has something, else by the time as above.
- **The lists** show, under a name, a line of what the snippet holds or its picture, since a time says nothing of the content. They sort by time unless the writer sorts by name.
- **A stack** is named the same way where it is given no name.

### What is known of a snippet

Collected when it is collected, never asked for, and shown as a plain list under the snippet: *From* (its sources) and *About* (the rest), each a name and a value, nothing explained.

| Of | What |
| --- | --- |
| Every snippet | When it was collected; the way it came (written here, pasted, a file, the plugin's selection, area, image or page, the window, shared on a phone, the camera, a file read in Glaukopis, an import and from which program); the device (its name among the writer's devices where it has joined a home, else the computer's own name; of a phone its model); the writer's name as the settings have it, where they have one. Never the email. |
| A page of the web | Its address, its title and when it was read, as now; and what the page says of itself in its head: the author, when it was published, the site's name, its language, a DOI. For a selection, the address that leads back to the very words. For an image, its own address, what it says it shows, and its caption. |
| A photograph or image file | Its name and time, when and where it was taken, as now; and the camera's make and model, the size in pixels, which way it was held. |
| What was shared on a phone | The app it came from, where Android says it. |
| A file read in Glaukopis | The reference and the page, as now. |

**It stays in Snippets.** Nothing of *About* goes into a project, a document or a shared project. What goes with an image into the library is its origin (the address or the file's name), as now.

### Boxes and stacks

- **A box** is as it is: a surface, or a list, with what is not yet placed at its edge.
- **A stack** lies in a box, on its surface where it is put. It has a name and what it holds in order: its snippets first, then the stacks in it, as an element's text stands before its sub-elements. A snippet or a stack lies in one place.
- **Made** from snippets selected (*Stack*, in the menu and by a key), and added to by dragging a card onto it, at the place pointed at. Dropping one loose card on another makes nothing: a stack is never made by accident.
- **Selecting is the same wherever snippets stand**: a press selects one, with Ctrl held it adds one or takes it away, with Shift held it selects from the one pressed last to this one. So also among those not yet placed at the edge of a surface, where today Ctrl alone works and one card is dragged at a time: any of those selected dragged takes all of them, and they are laid on the ground where they are let go, one under another in the order they stood, or go into a stack in that order. One step of undo.
- **On the surface** it is a column under its name: its cards one under another, the stacks in it set in. Its head folds it. A stack that holds more than a screenful is drawn folded, with how many it holds, and is never drawn card by card there (`CLAUDE.md`, *Many of a thing*).
- **Opened alone**, from its head or from the column of boxes, where the stacks of a box stand under it: its snippets in order as a list that draws only what is in view, reordered by dragging, each opened as a snippet is. Here stand what is done to the whole: into a project, the reading of text, a PDF.
- **Taken apart**, its snippets lie loose where it was. **Deleted**, it goes with what it holds, with Undo in the message as for snippets.
- **Tags** are on snippets, not on stacks. **Links** are drawn between cards, a snippet or a stack.
- **Join** makes one text snippet of several text snippets, with the sources of all; with an image among those selected it is not offered, and *Stack* is. **Divide** is as it is.

### Into a map

One rule: **dropped among elements it is an element; dropped in a text it is text.**

- **A snippet dropped in the tree of the text view or on the diagram** is a new element where it is dropped, as an element dragged there would stand: its name the snippet's name; its text the snippet's text, or of an image snippet one figure.
- **A stack dropped there** is an element with its name, the text made of its snippets in order (text as it is, an image as a figure), and each stack in it an element under it, the same way down.
- **Dropped in a text being written**, a snippet is content at the point, as now, and a stack is its snippets one after another.
- **Text arrives as text**: no kind *Quotation*, no citation, no reference made. Two things the writer may ask for instead, each a command and never a rule: *Make a reference* of a source (as the window of a source has it), and *Put in as a quotation*, which is what the conversion does today.
- **An image** becomes a file of the library when it goes into a text, with its origin, as now.
- **The snippet or the stack stays** and says where it went.
- It is built on `portable.ts`: a stack is read into `PortableElement`s and put in by `makePortable`, so that what a map takes from Snippets is what it takes from another map.

### Collecting

- **The plugin**: the page's own words about itself, the address back to a selection, an image's address and caption (above). *The same area again*: the area marked last in this tab is cut again with one key, and what is cut so lies in one stack. *The page whole* arrives as a stack: its texts in order with the images the page lets be drawn between them; images it does not let be drawn are left out and counted. Nothing is fetched, as now.
- **The phone**: see *Catching on the phone* below. What was photographed in one go lies in one stack; a picture or a screenshot shared is an image snippet, words shared a text snippet; the model of the phone and what the photograph says of itself are kept. A file that is neither is not taken, and the app says so: a phone has no Files.
- **The window** (`glaukopis --note`): where one writes a text snippet. With pictures in it, it arrives as a stack of its text and its pictures in order.
- **On the page**: New snippet, a paste, files dropped. A file that is neither text nor image is put in Files, said in a message with **Show**.
- **From a file read**: as now, a text snippet or an image snippet with the reference and the page.
- **Import from other programs**: a note of one kind is a snippet; a note of text and pictures a stack named as the note; its other files go to Files, in a folder named as the import.

### The images Glaukopis makes

- **What it makes**: an area of a page cut by the plugin, an image of a page drawn by the plugin, the images of a page taken whole, a part marked in a PDF or an image read in Glaukopis. Each is a PNG today. They have no original: what Glaukopis keeps is all there is, so its kind is the writer's to set.
- **The setting**, in *Settings › Snippets*, following the writer to every computer: **PNG** or **JPEG**, and for JPEG the **quality**, 1 to 100, 90 where it is not set. PNG has no quality: it loses nothing. PNG is what is made until the writer says otherwise.
- **One place does it**: the application, as it takes a cut into the store. The plugin and the reading of a file go on handing over what they cut without loss, and need no setting of their own.
- **A cut already kept is not changed** when the setting is.
- **The copy made to be shown.** An image the web view cannot show (a HEIC, a TIFF) is given a copy to be shown, a PNG today, kept beside the original; of a photograph that copy is several times the size of the photograph. It is an image Glaukopis makes, and follows the setting.
- **A file that came as a file is kept as it came**: an image added or dropped on a computer, and on the phone whatever its own setting does not reach. It is the original; a JPEG pressed again loses each time and cannot be had back; and what it says of itself is read from it.

### Photographs on the phone

A photograph from a phone is several megabytes, a book of them a gigabyte or more, and all of it is sent through the writer's home on the server.

- **A setting of the app**, in its settings, kept on the phone: photographs are kept **as they are**, which is how it stands until it is changed, or **made smaller**: a JPEG of a longest side and a quality the writer sets (3000 pixels and 85 where they are not set).
- **What it reaches**: a photograph taken with the camera from the app, and a photograph chosen or shared (a JPEG, a HEIC and their like). An image that is no photograph, as a screenshot in PNG, is kept as it came: made a JPEG, its letters would blur.
- **When**: on the phone, before the file goes into the store, so that the large one is never sent. What the photograph says of itself is read first and kept in *About*; the smaller one is turned as the photograph was to be.
- **The photograph as it came is not kept by Glaukopis** once a smaller one is made: that is the point of it. Said in the settings in few words.
- **One never made larger**: a photograph that is smaller than the setting already is kept as it came. Where the phone cannot read an image, it is kept as it came too.

### Catching on the phone

Each way of catching begins with one press in the list of snippets, where the ways stand in a row at the bottom, and ends in the list, with what was caught at its top. Nothing is asked on the way: no name, no box, no question whether to keep. What is caught lies in the box that receives, named as the names are.

| Way | Presses | What happens |
| --- | --- | --- |
| **Write** | One to begin, one to end | An empty text snippet with the keyboard up. **Done** leads back to the list; so does Back. What is written is kept as it is written, so there is nothing to send. One left empty is not kept. |
| **Photograph** | One to begin, one for each photograph, one to end | The camera opens at once and stays open. Each press of the shutter takes a photograph and the camera is ready for the next. A **count** of those taken stands in view, beside the last one small, which is pressed to be looked at and deleted. **Done** leads back to the list; so does Back, and both keep what was taken. One photograph is an image snippet; several are one stack. |
| **Picture** | One to begin, then the system's own choosing | Pictures already on the phone, one or several chosen at once; several are one stack. |
| **Shared from another app** | None after Glaukopis is chosen | Kept at once, said in a short message; the writer stays in the app they were in. |
| ***New snippet* on the icon** | As *Write* | Done or Back leaves the app, since it was entered from outside. |

- **One way of photographing.** A choice between one photograph and many, made before the camera opens, costs everybody a press and is chosen wrongly half the time. With one way, a single photograph is three presses (Photograph, the shutter, Done), which is what the system's camera asks today (Photograph, the shutter, its own confirming), and each further photograph is one.
- **A camera screen of the app's own.** Today *Photograph* hands over to the system's camera, which takes one photograph, asks whether it is to be kept, and can show no count and no Done. The app's own screen shows what the camera sees, the shutter, the count and Done. The app then asks leave to use the camera, once, as Android has it; today it asks for none.
- **How it is built**: tried first with the camera the web view gives, which adds nothing to the app; where its photographs are smaller than the phone's camera makes them, or it fails on a phone the app is to run on, in the Android part with Android's own camera library, a dependency for Android alone, where the volume keys can be the shutter as well.
- **A snippet opened from the list** is as now: its own place, left by Back.

### The settings of Snippets, on every device

- **The box that receives** and **what names begin with** are kept with the snippets themselves, so they are the same on every device, and each is set on a computer (*Settings › Snippets*) and in the app on the phone (its settings): changed in one place, changed in all.
- **JPEG or PNG for what Glaukopis cuts** is a setting of the writer's computers, where the cutting is done.
- **Photographs made smaller** is a setting of the phone, where they are taken.

### A book from a stack

- **Read text** on a stack, or on images selected, reads each image as an image is read today, and keeps the words with it. *Make text of it* puts, after each image, a text snippet of the words read, with the image's sources.
- **Make a PDF** on a stack: its images in order, each a page of the image's own size; the words read laid unseen under each, by what makes a scanned PDF searchable today; text snippets are passed over, and the message says how many pages were made. The file goes to Files. Where every image has the same source and it is a reference, the file is given to that reference; else the writer gives it one as for any file.
- **Images are read as they are.** Nothing straightens or mends a photograph, and how well a phone's photographs are read is not looked into now (decision 11).

### An image without what it says of itself

A photograph carries, inside the file, where and when it was taken and with what; other images carry who made them and with which program. The file goes as it is into every document made, since the store keeps a file by what it holds.

- **One function of the core** gives a copy of an image that shows the same and says nothing of itself: without its Exif, XMP and IPTC, its comments, the text and time a PNG carries, the like in WebP and TIFF. What it needs to look the same is kept: its colours' profile, and the way it is to be turned, which is carried out or kept. A JPEG is not pressed anew: the parts are cut out of the file and the picture left to the byte.
- **Used by itself when a document is anonymized**: where *Anonymize the front page* is on in Look (the format's `title.anonymous`, which already leaves the contributors out), every image of the document goes into it as such a copy, in every kind of document made (the PDF by Typst and by LaTeX, Word, Writer, EPUB, HTML, and what goes through Pandoc), in the preview as in the export. The copies are made where the document is made; the store is not touched.
- **A command on an image**, in Files and on an image snippet, does the same for one image, kept as a new file as the image editor keeps what it changes.
- What Snippets knows of a snippet (*About*) is its own record and stays; it was never in any document.
- A library is added for it where one is needed (the owner's word).

### What becomes of what is there

- **A note of one kind** (text alone; or one picture and nothing else) is a snippet of that kind with the same id: its place, tags, links and what became of it are kept.
- **A note of several** becomes a stack with the note's id and name, where the note lay, holding a snippet for each piece in order; the tags go to each snippet, what became of the note to the stack.
- **A passage** gives its snippet its source and how it first read. **A file in a note** that is no image becomes a file of the library, and its block goes.
- **A note without a name** is named by when it was collected.
- **It is a rule of reading, not a single act**: whenever a note in the old shape is met (from a device not yet updated, from the inbox, from a note kept unsent in the window), it is brought to the new the same way. What it makes has ids worked out from the note's id and the place of the piece, so that two devices that do it apart make the same things, and they come together as one.
- **The document is of a later form from then**, by the guard that is there, so that no earlier version opens it or takes in its changes, and an earlier device says that an update is needed.

## The stages

Each ends with the checks of `CLAUDE.md` (steps 2 and 3, the scripts of the parts it touched, `languages` where words were added), the guide, the words in English and Bokmål, a record, and `CLAUDE.md` kept true where the map changed.

### Stage 1 — the words

Nothing behaves differently. Everything the writer sees says *Snippets*, *snippet*, *Snutter*, *snutt*: the Fluent files in English and Bokmål, the phone's words and Android's string resources, the plugin's words, the guide, the launcher and the command (`glaukopis --snippet`, on Linux `glaukopis-snippet`; the old ones kept working), the page of packages. In the code the thing collected is a snippet too (types, functions, components, their files); the store keeps the name `notebook` in the code, on disk, in the commands, in the home on the server and in the document's own maps, since renaming those wins nothing and risks what is kept. The scripts in `e2e/` that find things by their words are changed with them. `locales/GLOSSARY.md` gets the words.

Checked by: the scripts `notebook*`, `note-window`, `phone-notes`, `phone-note`, `languages`.

#### Stage 1, in detail

Read on 2026-11-24 before it was begun. Two parts, built side by side, which touch different lines.

**The words** (everything the writer reads):

| English | Bokmål |
| --- | --- |
| Snippets (the place, named as *References* and *Files* are, with a capital) | Snutter |
| a snippet, the snippet, snippets | en snutt, snutten, snutter, snuttene |
| New snippet | Ny snutt |
| the window of a snippet | vinduet for en snutt |
| Glaukopis Snippets (the plugin) | Glaukopis Snutter |

- **Which "note" is meant.** English *note* is also a footnote or endnote of a document (`document.ftl`, `style.ftl`, `editor.ftl`, `found.ftl`, the Look panel) and a note written on a reference in the library (`fields.ftl`, `library.ftl`, the glossary's **note**): those stay as they are. Bokmål tells them apart: what says *notat*, *notater* or *notatbok* is the notebook's, what says *note* or *fotnote* is not. Go by the Bokmål.
- **The notes of other programs** are theirs: the import from OneNote, Keep and the like still says that it reads *notes*, and what it makes are snippets.
- **The places**: `locales/en` and `locales/nb` (`notebook.ftl`, `phone.ftl`, `core-notebook.ftl`, `core-notes.ftl`, and every other file where the notebook is named: `shell.ftl`, `keys.ftl`, `library.ftl`, `search.ftl`, `sync.ftl`, `viewer.ftl`, `text.ftl` and the rest, found by grep); Android's string resources (`src-phone/gen/android/app/src/main/res/values*/`); the plugin's `_locales/en` and `_locales/nb` (its source only: the signed file in `packaging/firefox` is not changed until stage 5 signs a new one); the desktop file's action and the metainfo (`packaging/linux/`); the page of packages (`packaging/web/`); `README.md`; the guide, in its own voice; `locales/GLOSSARY.md` (**snippet**, **stack**, **box**, with the warning that *note* is a footnote or a note on a reference and nothing else now); `.claude/briefs/words.md`.
- **Message names stay**, so that the other languages keep their translations until stage 8 (`notebook-new-note` says *New snippet*). Every message whose English changes is listed, by name, in `docs/plans/snippets-changed.md`, which stage 8 hands to the translators.
- **The other languages are not touched.** They say *notebook* in their words until stage 8.
- **The scripts in `e2e/`** that find a button or read a message by its English words are changed with the words, and their comments where they name the thing.

**The names in the code** (the interface and the command):

- **What is renamed**: in `src/lib/` (the notebook's folder, the phone's, and every user of them), the types, functions, variables, components and their files that name the thing collected: `Note` → `Snippet`, `NoteEditor` → `SnippetEditor`, `NoteList` → `SnippetList`, `NoteCard` → `SnippetCard`, `NotesPanel` → `SnippetsPanel`, `window/NoteWindow` → `window/SnippetWindow`, `phone/NoteView` → `SnippetView`, `NotesPlace` → `SnippetsPlace`, `NoteRows` → `SnippetRows`, `addNote` → `addSnippet`, and so on, with their tests and comments.
- **What keeps its name**: the store, as the plan says (`src/lib/notebook/` and `notebook.svelte.ts`, `NotebookView`, the route `notebook`, the commands, `crates/core/src/notebook*`); everything kept or sent (the Yjs maps and their keys, `notes` among them; the inbox's kinds, `note` among them; the files on disk; the settings' keys); the message names; the test hooks (`window.__glaukopisNotebook`, `__glaukopisNoteWindow`), which the scripts call; and **the Rust** apart from the command, since stage 3 rewrites the model there and renames as it goes.
- **The command**: `glaukopis --snippet` starts the window of a snippet, and `--note` still does (`notebook::note_window::asked`, with a test of both); on Linux `glaukopis-snippet`, with `glaukopis-note` kept beside it, in both `PKGBUILD`s and in the deb and rpm lists of `src-tauri/tauri.conf.json`; the desktop file's action is `new-snippet` and starts `--snippet`. `e2e/note-window.mjs` starts the window by `--snippet`.
- **`CLAUDE.md`**: the map names the new files.

Each part runs `pnpm check` and `pnpm test`; the command's part `cargo test -p glaukopis-core` and clippy as well. The scripts are run once the two are merged.

### Stage 2 — stacks

With snippets still as notes are. Selecting with Ctrl and Shift wherever snippets stand, and several put on the surface at once. The document gains `stacks` and, on a snippet and on a stack, the stack it lies in and its order there. Read with care: a stack that is gone leaves its snippets loose and not placed in its box; two stacks each in the other are parted by a rule that every device reads the same. The surface draws a stack as a column, folded where it is long; the list draws it as a group; the column of boxes shows the stacks of a box; a stack is opened alone. Stack, add by dragging, reorder, take apart, delete, name, move to another box with all it holds. Links end at stacks too. The phone lists a stack as a row that opens to what it holds, and moves a snippet into one. The readable copy as Org has a stack as a heading with what it holds under it.

Checked by: tests of the model (order, nesting, the two rules of reading, undo); a new script for stacks on the surface and in the list; a script that holds a stack of a thousand snippets to be opened and scrolled without a wait; `notebook-surface`, `notebook-boxes`, `phone-notes`.

#### Stage 2, in detail

Read on 2026-11-24 (`model/notebook.svelte.ts`, `boxes.ts`, `places.ts`, `links.ts`, `types.ts`, `page.svelte.ts`, the keys). Names below are those of the code after stage 1.

**What is kept.** The form is not raised in this stage: an earlier device that meets a stack sees its snippets as loose and not placed in the right box, and loses nothing.

- **`stacks`**, a seventh map at the top of the document, by id, each a map: `name` (empty where none is given: the interface then shows *Stack*, until stage 3 names it by the time), `made`, `box` (none for the first, as a snippet's), `at` and `width` on the surface as a card's (`at` none where it is not yet placed and stands at the edge), `folded` (true where its head was folded on the surface), and where it lies in another stack, `in` (that stack's id) and `order`.
- **On a snippet**, where it lies in a stack: `in` and `order`. `order` is a key of `fractional-indexing`, as a box's, among all that lie directly in that stack, snippets and stacks alike; the snippets are read first and then the stacks, each in its order, ties by id. A snippet in a stack has no `at` (it is taken away when it goes in) and keeps `box` equal to its stack's, written whenever the stack moves, so that an earlier device shows it in the right box.
- **The rules of reading**, the same on every device, in `model/stacks.ts`:
  1. An `in` that names no stack there is read as none: what lay in a stack that is gone lies loose in its box, not placed.
  2. A ring of stacks, each in the next (made in two windows at once), is broken at the stack of the smallest id in it, which is read as lying loose.
  3. The box of whatever lies in a stack is the box of the stack at the top of it.
- **The reading**: `notebook.stacks`, a reactive map of `StackRecord` (`id`, `name`, `made`, `box`, `at`, `width`, `folded`, `in`, `snippets` and `stacks`: the ids of what lies directly in it, in their order; `count`: the snippets in it at every depth); and on `SnippetRecord`, `in` (the stack read, or none). Read again only for the stacks touched, as snippets are.

**The changes**, methods of `Notebook` in `model/stacks.ts`, each one step of undo:

| Method | What it does |
| --- | --- |
| `stack(ids)` | Makes a stack of the snippets and stacks given, in the order given (the caller gives the order as `joinOrder` does today: on a surface as read, in a list as listed); placed where the first of them lay on the surface, or in the stack the first lay in at its place, or not placed; gives its id. |
| `putInStack(ids, stack, before)` | Puts snippets and stacks into a stack before the one given, or at its end; a stack is never put into itself or into one under it. |
| `takeOut(ids, at)` | Takes them out of their stack, loose in its box: placed at `at`, one under another in their order, or not placed where `at` is none. |
| `takeApart(stack)` | What lay directly in it lies where it was: in its stack, at its place, or on the surface where it lay, one under another, or not placed; the stack goes. |
| `deleteStacks(ids)` | Deletes them with all they hold, and the links that end at any of it. |
| `renameStack`, `foldStack` | As named. |
| `moveToBox(ids, box)` | (Today a snippet's box is set where it is changed; this takes stacks too, with all they hold, and takes them out of a stack they lie in.) Not placed in the new box. |

`deleteBox` sends the stacks of the box to the first box as it sends snippets. **Links** end at a snippet or a stack: `linksOf` reads a link whose ends are either, and `linksTouching` takes stack ids.

**Selecting**, the same in the list, on the surface and at the edge of the surface: a press selects one; Ctrl and a press adds one or takes it away; Shift and a press selects every one from the one pressed last to this, in the order they stand (on the surface as read, as Join reads them). A pure function for it beside `joinOrder` in `page.svelte.ts`, tested. Stacks are selected as snippets are.

**On the surface** (`surface/`):

- **A stack is a column**: its head (its name, how many it holds, the fold, its menu), then its snippets as cards one under another at the stack's width, then the stacks in it set in by a step. Its head drags it whole.
- **Folded** where its head was folded, and always where it holds more than 24 snippets at every depth: then the head alone, with the count, which opens it alone. Never a card drawn for each of a long stack.
- **Dropped on a stack's column**, cards go into it at the place between two cards pointed at, shown by a line there while dragging. Dropped on a loose card, nothing: they lie where they are let go.
- **At the edge**, stacks not placed stand among the snippets as a row with their name and count. Any of those selected dragged onto the ground takes all of them, laid one under another in the order they stood, from where they are let go; dragged onto a stack, they go into it in that order.
- **A card dragged out of a column** onto the ground is taken out of the stack, there.

**In the list** (`SnippetList`): a stack is a row with its name and count that opens and closes where it stands, its snippets and stacks under it set in. Where a search or tags are on, the list is flat as now, each snippet saying the stack it lies in on its line.

**The column of boxes** (`BoxColumn`): under a box, its stacks that lie loose in it, by name; pressed, a stack is opened alone. Dropped on a box, snippets and stacks are moved to it.

**A stack opened alone**: in the page's main part, where the surface or the list is, with a path at its top (the box, then each stack it lies in, each pressed to go there) and its name, changed in place. What it holds stands as one list in its order, snippets as their rows and stacks as rows that open them alone, drawn only where they are in view (a list of its own in `ui/`, as there is none yet, with the rows of one height, so that nothing is measured: `CLAUDE.md`, *Many of a thing*); reordered and taken out by dragging, a snippet opened as from the list. Back, the path or Escape leave it.

**The menu and the keys** (in `NotebookView`'s menu of what is selected, and of a stack's head): **Stack** (*Lag bunke*), Ctrl+G, where two or more are selected or one stack; **Take apart** (*Løs opp*), Ctrl+Shift+G, on a stack; **Open** on a stack; **Rename**; **Move to** a box; **Delete**, with Undo in the message as snippets have it. Join stays as it is, for snippets alone.

**On the phone** (`phone/`): a stack is a row in the list of a box, with its name and count, that opens to what it holds as a list in the phone's own way, Back leading out; a snippet's menu has **Put in a stack**, a sheet of the stacks of its box. Nothing is placed or dragged on the phone.

**The readable copy** (`notebook/org.ts`): a stack is a heading with its snippets as headings under it, a level down, and its stacks the same way, in their order.

**The words** (English and Bokmål, in `notebook.ftl` and `phone.ftl`): *Stack* / *Bunke* (the name of one without a name), *Stack* / *Lag bunke* (the command), *Take apart* / *Løs opp*, *Put in a stack*, *{ $count } snippets* where they are not there yet, *Stack deleted* with Undo. Few.

**Who builds it**: the model, its tests, the links and the Org copy first (Sonnet, from this section), since the rest builds on its methods; then the page (Opus: the surface, the edge, the list, the column, a stack opened alone, the list of rows in view, selecting) and the phone (Sonnet) side by side. The main thread reads each diff, merges, builds, writes the scripts' runs and the record (0126; stage 1's is 0125).

**The scripts**: `notebook-stacks.mjs` (a stack made by Ctrl+G from cards selected with Ctrl and with Shift, in the list and on the surface; added to by dragging between two cards; reordered, taken apart, deleted and undone; moved to another box; three from the edge put on the surface at once); `notebook-stack-long.mjs` (a stack of a thousand snippets made through the test hook, opened alone, scrolled to its end; the time of each told and held under a second; the surface draws it folded); `phone-notes` gains a stack opened and a snippet put in one.

### Stage 3 — one thing each

The model of *A snippet*, *Names* and *What is known of a snippet* above, and *What becomes of what is there*: kinds, sources on the snippet, the first reading, names always, the record of what is known; the rule of reading that brings the old shape to the new; the form raised. The page: a text snippet in the editor, an image snippet shown with its name, its sources, what is known of it and the words read in it; the lists with a line or a picture under the name. The ways in each make snippets of one kind, and a stack where a thing holds several. Files that are neither go to Files. The conversion on the way into a text gives text as text; *Put in as a quotation* and *Make a reference* are commands. Join is for texts. The settings get a section *Snippets* with the box that receives and what names begin with, both kept in the document so that every device has them, and the settings of the app on the phone have both too, set there as on a computer (*The settings of Snippets, on every device*). The filters ask for text or image, not for what a note holds. The importers, the Org copy, the search through everything and the phone's page follow the model. The core reads the camera, the size and the direction of a photograph.

The risk of the whole plan is here: it changes what is kept. Before the rule of reading is trusted it is run, in tests, over documents made by the code as it is today, of every shape a note can have, twice over and on two documents apart that are then brought together.

Checked by: those tests; `notebook`, `notebook-out`, `notebook-finding`, `notebook-import`, `notebook-plugin`, `notebook-from-file`, `note-window`, `notebook-search`, the `phone-*` scripts; `crates/server/tests/synchronization.rs` with a notebook of the old shape on one device and the new on another.

#### Stage 3, in detail

Read on 2026-11-24 (`model/pieces.ts`, `types.ts`, `notebook.svelte.ts`, `editor/form.ts`, `open.svelte.ts`, `crates/core/src/library/notebook.rs`), while stage 2 was being built.

**The shape of a snippet**, in the map `notes` as before (the name of the map stays):

| Key | What |
| --- | --- |
| `kind` | `text` or `image`. **Its presence is what marks the new shape**: a map without it is a note of the old shape. |
| `name` | Never empty (*Names*). |
| `made` | When it was collected, an ISO time; of a photograph that says when it was taken, that time. |
| `body` | Of a text snippet only: its text, as before, with no figure, no file and no mark `taken`. |
| `image` | Of an image snippet only: `{ hash, extension, name }`, the file of the store and its name as it came. The words read in it stay on the file's record (`files`, `text`), as now. |
| `sources` | The ids of its sources, in order, a plain array set whole; none for what the writer wrote. The records of `sources` stay as they are. |
| `first` | Of a text snippet taken in: its words as they read when it was collected, plain, paragraphs by a line break. *Changed* is its text now, read so, not the same; *Bring back* makes the text paragraphs of these words again. |
| `about` | What is known of it (*What is known of a snippet*), a plain record: `way` (one of `written`, `pasted`, `file`, `selection`, `area`, `image`, `page`, `window`, `shared`, `camera`, `read`, `import`), `program` (of an import), `device`, `writer`, and as stage 5 adds them `page`, `app`, `camera`, `pixels`, `turned`, `caption`. Stage 3 writes `way`, `device` and `writer` on every snippet it makes, and of a photograph what the core reads of it. |
| `went`, `box`, `at`, `width`, `height`, `tags`, `seen`, `in`, `order` | As before. A stack gains `went` too. |

At the top of the document: **`settings`**, a map with `prefix` (what names begin with; none where none is set). The box that receives stays `receives` on a box. **`toFiles`**, by hash: the files of old notes that are neither text nor image, `{ name, extension, source }`, waiting for a computer to put them in Files (below). `passages` is left in the document unread and no longer written.

**Names**: `nameFor(time, prefix)` gives `prefix + ' ' + YYYY-MM-DD HH:MM:SS` in the device's time, without the prefix where none is set. Where a snippet already has that name, the second and later get ` 2`, ` 3`: the notebook keeps the names it has read in a set, so that this is no search. Names are sorted by `Intl.Collator` with `numeric: true` wherever they are sorted.

**The rule of reading** (`model/reshape.ts`), the one piece of this plan that can lose what is kept:

1. **When**: on load, before the notebook is read; and whenever a map of the old shape is met, by the notebook's observer (from a device not yet updated, from the inbox, from a window). In a change of origin `record`: saved, not undone. Before its first change the form is raised to 3 (`raiseForm`, in a change of its own); `FORM` becomes 3, with no block or mark that needs it, since what an earlier version must not do is to write old notes into the reshaped document.
2. **What a note is read as**: its pieces, as `pieces.ts` reads them today. A file that is no picture is no piece of the snippet: it goes to `toFiles` and its block goes. A figure's caption, where it has words, goes to `about.caption` of the image snippet it becomes.
3. **One kind** (text pieces alone, own words or passages; or one figure and nothing else): the same map becomes a snippet of that kind, with its id. A text: `kind: text`, the marks `taken` taken off its words, `sources` the passages' sources in the order met, `first` the passage's words where the note was one passage and nothing else. A figure: `kind: image`, `image` from the figure, `body` deleted, `sources` the file's source.
4. **Several**: a stack with the note's id is made in `stacks` (its name, `made`, `box`, `at`, `width`, `in`, `order`, `went` from the note), and a snippet for each piece in its order, with the id `<note id>-<n>` (n from 1), each of one kind as in 3, with the note's `made`, `box`, `tags` and `seen`, its name the note's name (or its time name) and ` <n>`. The note's map goes. Its links, which name its id, end at the stack.
5. **Nothing left** (a note that held only files): its map goes; its files are in `toFiles`.
6. **A note without a name** is named by `nameFor(made)`, without the numbering of rule *Names*, so that the name depends on the note alone.
7. **Two devices that do it apart** make the same ids from the same note, and the same values from the same text; where Yjs keeps one of two values set at once, it is one of two equal ones. A note changed on a device of the old version while another reshapes it loses that change: the form, raised first, stops the old device as soon as it hears of it.
8. **Kept from before**: before the first change of a document that holds notes of the old shape, the core copies the notebook's folder as it is on disk to `notebook/before-snippets/` (a command of its own; once, where there is none already).

**Files from old notes** (`toFiles`): a computer that opens the notebook puts each into Files (`Library::to_library`, which takes the file out of *held by the notebook alone*), with its source's address or name as its origin, and deletes it from `toFiles`. The phone leaves them.

**The ways in** each make snippets of one kind with `about` and `sources`, and a stack where a thing holds several (a page whole is stage 5's): the inbox's kinds (`inbox.ts`), files added, dropped or pasted on the page (`taking.ts`: a text file is read into a text snippet as today; an image an image snippet; any other file goes to Files with a message *Put in Files* with **Show**), a part of a file read (`from-file.ts`), the window (a text snippet; with pictures, a stack of its text and its pictures), the phone (`phone/taking.ts`, `asked.ts`: a photograph or picture an image snippet; any other file refused in words), the import of other programs (`importing.ts`: a note of one kind a snippet, of several a stack named as the note, other files to Files). None writes a map of the old shape.

**Into a text** (`out.ts`): a text snippet is its paragraphs as they are, an image snippet a figure; nothing made a quotation, nothing cited, no reference made. **Put in as a quotation** (what the conversion does today: the kind *Quotation*, the citation of its source, the source made a reference first) and **Make a reference** (of a source, as its window has it) are commands of a snippet, in its menu and the document pane's card.

**The page**: a text snippet in the editor as now, with no figure or file offered in its menus (a picture pasted or dropped into it becomes an image snippet beside it, after it in its stack or next to its card); an image snippet as its picture, large, with its name above it, and under it the words read in it (with *Read text* as the viewer has it) and the list *From* and *About*. The list shows under each name a line of what it holds or its picture. Join is for text snippets. The filters ask *Text* or *Image*, not what a note holds. **Settings › Snippets** (a section of its own): the box that receives and what names begin with.

**The phone**: the same list and the same snippet in its way; its settings gain the box that receives and what names begin with, both written into the document.

**The core**: `notebook/facts.rs` reads of a photograph its camera's make and model, its size in pixels and which way it was held, besides its time and place (`kamadak-exif`, there already); `about` takes them.

**The readable copy, the search and the importers** follow the shape: an image snippet is its picture in the Org copy, and found by its name and the words read in it.

**Who builds it**, in two rounds. First **the model and the rule of reading** (Opus: `model/`, `reshape.ts`, the form, the copy kept from before, `toFiles`, names, the tests over every shape a note can have, two documents reshaped apart and brought together, and a document reshaped twice), read line by line by the main thread before anything is built on it. Then side by side: **the page** (Opus: the editor's limits, the image snippet, the lists, the filters, Join, the settings, the commands into a text, `out.ts`); **the ways in** (Sonnet: inbox, taking, from-file, the window, the importers, the Org copy, the search); **the phone** (Sonnet); **the core** (Sonnet: facts, the copy kept from before, `to_library` for `toFiles`). The main thread merges, builds, runs the scripts named above, tries the rule on a notebook made by the version before it, and writes the record.

**The first round, as built** (2026-11-24): as above, with these departures, accepted: the writer's words and passages that stand together are one text snippet in a stack too, as in rule 3; a text is copied from the note's own text rather than rebuilt from blocks, so that nothing a block does not read is lost and two devices make the same; a note that held nothing is an empty text snippet; a figure's description is kept with its image; a note that says no time of its collecting is named by the earliest time known of anything of it. And one rule added: **a device in a home reshapes what it read at loading only after a round of synchronization of this run has reached the server**, so that no device reshapes a stale copy against one another device has already reshaped and written in; what arrives from elsewhere is reshaped at once. Tried on a copy of the owner's notebook of that evening (36 notes, of which 31 one picture each and 5 text): every note kept its id and became a snippet of one kind, the named kept their names, the rest were named by their time, no word was lost, the folder was kept from before, and the page logged no error.

### Stage 4 — into a map

The rule of *Into a map*: a snippet or a stack dragged from the list in the document pane or from the page of Snippets, dropped in the tree, on the diagram or in a text; the list in the document pane shows boxes, stacks and snippets, and what is dragged is a snippet or a stack whole. What went where is said on the snippet and the stack.

Checked by: tests of the reading of a stack into elements; a new script (a text snippet, an image snippet and a stack of stacks into the tree and onto the diagram, one step of undo each); `notebook-out`, `maps`, `tree-keys`, `ordering`.

#### Stage 4, in detail

Read on 2026-11-25 (`project/model/portable.ts`, the drops in `project/text/MapText.svelte` and `project/diagram/MapDiagram.svelte`, `notebook/out.ts`). Today a snippet's pieces dropped on an element go to the end of its text (`piecesIntoElement`); that is what changes.

- **What is dragged**: one kind of drag for Snippets, `snippets`, carrying the ids of the snippets and stacks in the order they stand, from the page of Snippets (a card, a row, a column's head, a stack opened alone, several selected) and from the list in the document pane. The pieces of a snippet are no longer dragged apart: a snippet goes whole (Divide makes pieces snippets first).
- **Read into elements** (`notebook/into-map.ts`): a snippet is a `PortableElement` with the snippet's name and as its text the snippet's blocks (a text) or one figure (an image, its file put in the library with its origin first, as `out.ts` does it now); a stack an element with its name, its text the blocks of its snippets one after another, and an element for each stack in it, the same way down; the links between snippets and stacks of what is dragged go with it as links between the elements. No facts: the elements are of no kind. Nothing of *About* goes.
- **Into the tree** (the text view): dropped where an element dragged there would stand (before, after, under an element: read how `MapText` takes a drag of elements), the elements are made there by `makePortable`, which gains a place before a sibling. **On the diagram**: dropped on an element, under it, as an element dropped on another; on the ground, where an element dragged off would go (read how `MapDiagram` takes a drag of elements, and `Place.pos`). One step of undo each.
- **Into a text being written** (the editor of a text, wherever it is open): a snippet is its content at the point, as now (`plainBlocks`), and a stack its snippets one after another; images as figures.
- **It says where it went**: `went` gains `element` (the project, the element's name and id), on each snippet and stack dragged in, shown as it is shown now.
- **The list in the document pane** (`SnippetsPanel`): the boxes to choose among (as the page's column has them), and in a box its loose stacks as rows that open where they stand and its loose snippets, all of one height and drawn only where in view (`ui/FixedRows.svelte`); a search makes it flat. What is dragged from it is a snippet or a stack whole.
- **Words**: few; what the pane says of a stack and of a box.
- **Who builds it**: one agent (Opus), since the drag, the reading and the drops meet in one format, who builds the application and runs the scripts of its part, `notebook-out`, `maps`, `tree-keys`, `ordering` and the new `e2e/snippets-into-map.mjs` (a text snippet, an image snippet and a stack of stacks into the tree and onto the diagram, one step of undo each; a stack into a text being written). The main thread reads the diff, merges and writes the record (0128).

### Stage 5 — collecting

The plugin: what the page says of itself, the address back to a selection, the same area again, the page whole as a stack; a new version of it, which the owner signs (`packaging/firefox/README.md`). The setting of *The images Glaukopis makes*, and the one place that follows it. The phone: *Catching on the phone* whole (the row of ways in the list, Write with Done, the camera screen with its count, several pictures chosen, a thing shared kept at once), what is known of the phone and the photograph, a file that is neither refused in words, and the setting of *Photographs on the phone*. The presses of each way are counted by the scripts, so that none grows. The window's words and what it sends.

Checked by: `notebook-plugin`, the plugin's own tests, the trial in a real Firefox as record 0102 has it; `phone-collect` and `e2e/android/collect.mjs`, `share.mjs`; tests of the smaller photograph (its size, its quality, how it is turned, that what it said of itself is kept with the snippet, that a PNG and a small photograph are left as they came).

#### Stage 5, in detail

Read on 2026-11-25 (`extension/firefox/`, `crates/core/src/notebook/host.rs`, `inbox.rs`, `library/figures.rs`, `library/notebook.rs`, `src/lib/phone/`, the Android part, `sync/settings.rs`). Three parts, built side by side.

**The plugin** (version 1.1.0, *Glaukopis Snippets*; the owner signs it, `packaging/firefox/README.md`):

- **What the page says of itself**, read from its head with every item it sends: the author (`citation_author`, `author`, `article:author`), when it was published (`citation_publication_date`, `article:published_time`, `date`), the site's name (`og:site_name`), its language (`<html lang>`), a DOI (`citation_doi`, `dc.identifier` that is one). Into `about.page` of the snippet; nothing fetched.
- **The address back to a selection**: the page's address with a text fragment (`#:~:text=` of the selection's first and last words), kept as `about.page.back`.
- **An image**: its own address, what it says it shows (`alt`) and its caption (the `figcaption` of the figure it stands in), into `about`.
- **The same area again** (*Cut the same area again*, Ctrl+Alt+A, since Ctrl+Alt+R is Firefox's own for the reader view, in the menu and as a command): the area marked last in this tab is cut again without marking. Every cut of one marked area carries the same `series`, and the application puts the cuts of a series in one stack, made at the first and added to after, named by the page's title.
- **The page whole** (the command *Add the page*, and its menu): its text in order with the images the page lets be drawn between them, as `parts`, each a text (its heading as its name where it stands under one) or an image; images that cannot be drawn are left out and counted. It arrives as a stack named by the page's title. An inbox item then holds several pictures, `image-1`, `image-2` …; the helper takes them as it takes one, each at most 50 MB, the whole at most what a frame holds now.
- **Where it cannot**: the badge says it, as now; a page whose images were left out says how many in the title of the badge.

**The images Glaukopis makes**:

- **The setting**, in *Settings › Snippets*, following the writer (`FOLLOW`): `snippetImages`, `{ format: 'png' | 'jpeg', quality }`, PNG where not set, 90 where JPEG is chosen and no quality is.
- **One place**: `Library::notebook_take_image` gains whether what it takes is a cut, with the format and quality; a cut is stored as PNG as it came, or encoded as a JPEG of that quality (`figures::encode`). The cuts: the inbox's `region`, `image` and the images of a page whole (all PNG from the plugin), and a part marked in a file read (`from-file.ts`). The copy made to be shown (GIF, WebP, TIFF, BMP made PNG today) follows the setting too. A file that came as a file is never re-encoded.

**The phone**:

- **The row of ways** at the bottom of the list of snippets: *Write*, *Photograph*, *Picture*; each one press.
- **Write**: an empty text snippet with the keyboard up; **Done** in its top bar and Back lead back to the list; one left empty is not kept.
- **Photograph**: a camera screen of the page's own (`getUserMedia`, the back camera, the largest size it gives); the shutter takes a photograph and the camera stays; the count and the last one small stand in view, the last pressed to be looked at and deleted; **Done** and Back keep what was taken: one an image snippet, several a stack. The manifest asks for `CAMERA`; the leave is asked once, when the camera is first opened. Where the web view gives no camera, or its photographs are smaller than 1600 pixels on their longest side, *Photograph* falls back to the system's camera as now (one at a time), and this is said in the record.
- **Picture**: the system's choosing, several at once, as now.
- **A thing shared is kept silently**: `StartActivity` puts it through the door and finishes, with Android's short message *Added to Snippets*; nothing of Glaukopis opens. Where the page is not running, the door writes the snippets straight into the notebook's document (the core, with `yrs`: the new shape exactly as the model reads it, held to it by a test that reads what the core wrote through the interface's model; named by the time with the prefix the document says, in the box that receives), appended as a change the next round sends; where it is running, through the inbox as now. A file that is no picture is refused in the message (*Only pictures and words can be added*).
- **New snippet on the icon**: as *Write*; Done or Back leaves the app.
- **Photographs made smaller** (a setting of the phone, `STAY`): *As they are* (where not set) or *Smaller*: a JPEG of a longest side (3000) and a quality (85); for photographs only (a JPEG, a HEIC and their like, by type), never a PNG; read first for what it says of itself, then turned upright, made smaller, never larger; done on the phone before the file is sent into the store (a canvas in the page, `createImageBitmap` with its orientation taken from the image); where the phone cannot read it, kept as it came.
- **What is known**: the phone's model in `about.device` where it has no name in a home; the app a thing was shared from, where Android says it (`EXTRA_REFERRER`, the calling package), in `about.app`.

**Who builds it**: the plugin and what takes its items (Opus: `extension/firefox/`, the helper and the inbox in the core, `inbox.ts`); the images Glaukopis makes (Sonnet: the core's store, the setting, `from-file.ts`, the settings' section); the phone (Opus: the Android part, the door, the page's catching, the setting of the phone, run on the emulator). The words of each in English and Bokmål. The main thread merges, runs the scripts, and asks the owner to sign the plugin.

### Stage 6 — a book from a stack

*Read text* on many, *Make text of it*, *Make a PDF*. Images are read as they are.

Checked by: tests in the core of a PDF made of images (the pages, their sizes, the text found in it); a new script; `ocr`'s scripts as the change reaches them.

#### Stage 6, in detail

Read on 2026-11-25 (`notebook/reading.svelte.ts`, `ocr/mod.rs` `read_picture`, `ocr/tesseract.rs`, `ocr/searchable.rs`, `library/mod.rs`, `attachments.rs`). Nothing makes a PDF of images today; `lopdf` is there, and Tesseract already gives a page of unseen text (`textonly_pdf`) that `searchable::lay_over` lays over a page.

- **Read text on many**: the command *Read text* on a stack and on images selected reads each image of it, at every depth, one after another by the reading there is (`imageReading.read`, its line in the footer, its Stop), keeping the words with each image as now.
- **Make text of it**: on a stack or images selected; after each image that has words read, a text snippet of its words (paragraphs as read), with the image's sources, named as the image with ` (text)`, after it in its stack or beside its card; one step of undo. Images not yet read are read first.
- **Make a PDF**: on a stack; its images at every depth in their order (text snippets passed over), each a page of the image's size at the density the image says, else 300 dots to the inch; a JPEG laid in as it is (no new compression), any other image as its pixels compressed without loss; the words laid unseen under each page by Tesseract's text-only page and `lay_over`, in the languages the reading of text uses, read again for the PDF since the words kept with a snippet have no places; in the core (`ocr/` or a module of its own beside `searchable.rs`), with progress and Stop as making a PDF searchable has, on `spawn_blocking`. The file goes to Files, named as the stack, `.pdf`; where every image has the same source and it is a reference, it is given to that reference. The message says how many pages were made, with **Show**.
- **Words** in English and Bokmål; the guide.
- **Who builds it**: one agent (Opus), who builds the application and runs `e2e/snippets-book.mjs` (a stack of three images of printed words made in the script: read, made text, made a PDF whose pages and sizes are right and whose text is found by the search of Files) and the scripts of reading (`notebook-finding`, `ocr*` as they are reached).

### Stage 7 — an image without what it says of itself

The part of the design by that name: the function in the core, its use in every document whose front page is anonymized, and the command. It stands apart from the rest and can be built at any point after stage 3, or before all of it should the owner ask.

Checked by: tests in the core for each kind of image (what is gone, read back by the reader of Exif that is there; that the picture is the same, a JPEG to the byte of its picture); a test for each kind of document that an anonymized one holds no image that says where or with what it was taken, and that one not anonymized holds its images as they are; a script for the command.

#### Stage 7, in detail

Read on 2026-11-25 (`export/mod.rs` `place_files` and the EPUB cover, `formats/mod.rs` `title.anonymous`, `library/figures.rs`, `library/mod.rs` `smaller_copy`, `keep_copy`). Every kind of document gets its images through `place_files` (a copy into the work folder, or a lighter one for the preview), and the EPUB cover by a copy of its own.

- **The function** (`library/figures.rs`, `without_details(bytes) -> Result<Vec<u8>>`): a JPEG without its APP1 (Exif, XMP), APP13 (IPTC) and comments, its colour profile (APP2) kept, and its orientation kept in an Exif of that one tag written anew, the rest of the file to the byte; a PNG without `tEXt`, `zTXt`, `iTXt`, `eXIf`, `tIME`, its colour chunks and `pHYs` kept, where its `eXIf` said a turning, the turning carried out (decoded and encoded again, without loss); a WebP without `EXIF` and `XMP `, `ICCP` kept, its header's flags mended; a GIF without its comments and XMP; a TIFF and a BMP decoded and written again (no picture lost). The library `img-parts` is added for JPEG, PNG and WebP (the owner's word: a library where one is needed); GIF by hand. A picture it cannot read is refused, never passed on with its details.
- **In an anonymized document**: where the document's format says `title.anonymous`, `place_files` writes each image through the function, in every kind of document and in the preview; the EPUB cover too. The store is not touched. One not anonymized is as now.
- **The command** *Without its details* (*Uten opplysningene i fila*), on an image in Files and on an image snippet: a new file kept as `smaller_copy` keeps one, named `… (without details)`; an image snippet then shows the new file (one step of undo), the old file kept in Files.
- **Words**, the guide (the part on anonymizing in Look says it, and the command).
- **Who builds it**: one agent (Opus); its script `e2e/without-details.mjs` written, run by the main thread.

### Stage 8 — the other languages, and given out

The seven other languages offered are translated in a round, each message with its comment; the guide is read whole; every script is run as a capped unit before a release, which is the owner's to ask for.

## What may go wrong

- **What is kept is changed.** A fault in the rule of reading loses what the owner has collected. It is tested over real shapes before it is trusted (stage 3), a state of the notebook is kept from before it is first applied, and it is tried on a copy of a real notebook in a folder of its own, never in the owner's data folder.
- **Devices of two versions on one home.** Without the form raised, an earlier phone would go on writing notes in the old shape into a document the computer has changed. With it raised, the phone stops and says why; and the rule of reading takes what it wrote before it stopped.
- **Many of a thing.** A stack of a book is hundreds of images. Nothing may draw or measure them one by one where they are not in view, on the surface, in the list or on the phone.
- **The schema.** The mark `taken` and the block `file` are no longer made. They are left in the schema of the texts until no document can hold them, since an editor takes out of a document, for good, what its schema does not know.
- **The plugin and the pages.** Many pages do not let their images be drawn; the whole page then comes without them, and says so.

## Left out

- **The presentation**: a matter of documents, not of Snippets, with a plan of its own, `docs/plans/a-presentation-with-the-looks-there-are.md`, built after this one. This plan leaves it what it needs: a stack of stacks that becomes its elements.
- **Cutting an area of the screen outside the browser**, which no window of Glaukopis can know the page of.
- **Cropping on the phone**, beyond what Android's own sharing of a screenshot gives.
- **Naming, tagging or choosing a box while catching on the phone**: all of it is done afterwards, on the snippet.
- **The trash for snippets** (the owner's word of 2026-11-23): still to come, and stacks go into it as snippets do.
- **Straightening photographed pages, and anything for how well a phone's photographs are read** (decision 11).
- **Images in a shared project**, which go to the others as they are: only a document anonymized is cleaned.

## For the owner

1. **Where a document is not anonymized, its images go into it as they are**, with what they say of themselves, as today; so do the images of a shared project. Stage 7 cleans those of an anonymized document, and gives the command for the rest.
2. **The plugin is signed again** when stage 5 is done, under the same id, with the name *Glaukopis Snippets*.
3. **The key for *The same area again***, and the key for *Stack*, are chosen in the building and told.
4. **What a stack of one page of the web is named** (the page's title) and what its parts are named (a heading, else the time).

## What holds throughout

- A snippet is one thing. A stack is the unit. A box is where they lie.
- Nothing is given a meaning the program cannot know: a text is not a quotation and a source is not a reference until the writer says so.
- Where everything came from is kept, and stays in Snippets.
- The plain interface first, few words, nothing explained that should be obvious.
- The owner's real data folder is never read or written; every trial has a folder of its own.
