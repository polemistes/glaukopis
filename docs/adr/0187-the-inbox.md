# 0187 — The Inbox: what comes from outside is a document

Date: 2026-12-10. Status: asked for by the owner on 2026-12-10 (their words are in the brief, *a document and nothing on its page, the Inbox, and surfaces*); stages 4 and 5 of `docs/plans/the-inbox-and-surfaces.md`. Supersedes the records of Snippets as a place of its own (0101 to 0105, 0125 to 0127, 0144, 0146, 0159, 0176, in what they say of a snippet, a stack, the page, the rows and the tab), and changes 0120 (the form of the home).

## The owner's words

> We will also totally revision the snippets concept. Snippets are documents that come from outside. There is nothing else special about them, so we lose the snippets (and stack) name, and just call the folder Inbox.

Asked whether the Inbox is one document underneath, and whether it has folders:

> The inbox should be a folder that can have sub-folder. It should still be possible to choose which sub-folder gets incoming things. If this becomes a problem with syncing, I suggest that we look at how syncing works, since some people will have a lot of documents, also outside the inbox.

Of tags, of *Not looked at* and the starting texts, of the tab *Snippets* of the document pane, of *Put in as a quotation*, and of a document dragged into a text:

> No tags. […] They go. […] The snippet tab goes. […] No put in as quotation. […] Remove the document drag as well.

Of the names:

> For the window, what about Quick document? And Glaukopis image grab? For the plugin, Send selection to Glaukopis and Capture image to Glaukopis?

And of what was written before:

> Only a few testers have even tried it, and we do not care about preserving the work done until now. But if the new format is incompatible, we try to convert the old into the new with as little loss as possible. Tell me what could be lost.

## Why

Snippets was a second place with a model of its own: snippets and stacks beside documents and elements, folders of its own, tags, a surface, a page, a tab in the document pane, and rules of its own for what a drag did. A thing collected from outside was written in, given a place and typeset as any text is, only after it had been carried into a document. There is no reason for the difference: what comes from outside is a text or a picture with a source, which is what a document is.

## What was decided

**The Inbox is a folder of the list**, and what is in it are documents as any others.

- **Always there**, first among the folders, under the surfaces; the same on every computer, by its id `inbox`. It is not renamed, moved or deleted, which the core refuses; the interface shows its name in the writer's language. In everything else it is a folder: it holds documents and folders, which are made, renamed, moved and deleted as any, and a document in it is opened, written in, typeset, shared and moved to any folder.
- **One folder receives**: the Inbox, or a folder in it, by *Receive here* in its menu, marked *Receives* in its row. Which one is a setting that follows the writer (`inboxReceives`); where the folder chosen is deleted or moved out of the Inbox, the Inbox receives again.
- **A document made of an element** (`project/document-of.ts`): a document whose top is the element, named as it is, or by its first words where it has no name, with its text, its sources, what is known of it and all under it, dated by the day the thing was collected. It is the one way a thing becomes a document of its own: what is taken in, an element dropped on a folder, an element of a surface saved as a document, the conversion.
- **Elements dropped on the row of a folder** become documents of their own there, by the rule of 0185: moved, or copied with Ctrl; one change of the list, undone as one.
- **Everything that made a snippet or a stack makes a document in the folder that receives**: what the plugin for Firefox hands over, what a phone collected, what is written in the window of its own, a part of the screen, files added or dropped, a paste outside any text, the pages of a PDF, the notes of other programs, words or a part of a page from a file read in Glaukopis. A thing of several parts is one document with an element for each part; a file that is neither text nor picture goes to Files, as before. A thing that comes without a name has the name made of the time it came, beginning as the settings say (`inboxPrefix`), as it had.
- **The names.** The window is *Quick document* (*Hurtigdokument*), its button *To the Inbox*; the cut of the screen is *Glaukopis image grab*; the plugin says *Send page to Glaukopis*, *Send selection to Glaukopis*, *Send image to Glaukopis*, *Capture image to Glaukopis*, *Capture the same part again*, its button *Send to Glaukopis* and its sign *Sent to Glaukopis*. The plugin's name at Mozilla, and the app for a phone, are left as they are.
- **Nothing is dropped into a text as text.** The tab *Snippets* of the document pane, *Put into the text* and *Put in as a quotation* are gone. A document or an element dragged over a text view is dropped among the elements.
- **No tags**, no *Not looked at*, no starting texts.

**Snippets is converted into the Inbox**, once on each computer, at the start of the first window after the documents of an earlier version are in shape (0177), and asked first as that is: the window says how many things there are and what is not kept, with *Convert* and *Quit*.

- Each folder of Snippets is a folder in the Inbox, by its name; the one that received still receives. Each snippet is a document, and each stack a document with its things as elements under its top, in their order. With each go its name, its text, its pictures and what was read in them, where it came from and what is known of it, and when it was collected.
- **Every document is the document of its element's own id**, its elements keep theirs, and a folder has the id of the folder it was, so that two computers make the same. A document that is there, or in the trash, is not made again. Where the computer has others, a round of the synchronization is waited for first, and the writer may go on without it.
- A computer that still has only the notebook of before has the tree made of it in memory first (`model/to-elements.ts`).
- **Snippets is read from the disk and nothing is written into it**: `snippets/` stays as it was.
- **Older versions are stopped.** The form of the home is 2. A computer or a phone with an earlier version makes no more rounds and says that an update is needed: it would go on taking what a phone collected into a Snippets that no other computer reads.

## What is not kept

Said to the owner on 2026-12-10, who accepted it: the tags; whether a thing was looked at; the starting texts; the associations between snippets; where things lay on the surface of Snippets; the history of Snippets, which was one history of the whole tree. Every text, picture and source is carried.

## How it is built

- The core keeps the Inbox in every arrangement it reads or writes (`Arrangement::with_inbox`, `INBOX` in `projects.rs`) and leaves it out of what the computers exchange of their folders (`sync/arrangement.rs`). `Projects::date` gives a document the day its thing was collected.
- `home/inbox.ts` (the folder that receives), `home/into-folder.ts` (elements dropped on a folder), `home/folders.ts` (the Inbox first, before the favourites).
- `notebook/into-documents.ts` (`documentsOf`): the thing is made as it always was, as snippets and stacks, in a tree kept nowhere (`tree/snippets.svelte.ts`), what that tree alone holds of the files it shows is put among the library's, and each thing at its top is then a document. `arriving.svelte.ts` takes what comes through the inbox that way. In the code *the inbox* is still what waits to be taken in (the core's `notebook/inbox.rs`); the folder is `INBOX`.
- `notebook/converting.ts` and `ConvertingFirst.svelte`: the conversion, shown before anything else; `readSnippets` reads the tree with nothing to write it.
- The page of Snippets, its rows, its tab, its route, its drags and 164 messages are taken out. The tree of Snippets as a model stays, as what a thing taken in is made in and what the conversion reads; so do the core's commands for it, and the notebook of before as far as the conversion reads it.

## Choices made in building this, not confirmed by the owner

1. **The first folder of Snippets, where the writer never named it, is the Inbox itself**, and what lay in it lies in the Inbox; named, it is a folder as the others. The plan said each folder is a folder by its name, and this one has none.
2. **The Inbox stands before the favourites**, where Snippets' row stood.
3. **The Inbox is not exchanged between the computers** as the other folders are: every computer has it by itself, under the same id.
4. **In Bokmål the cut is *Glaukopis bildefangst***; the owner gave the English.
5. **The plugin's version is left at 1.1.0**, which was never signed; its new words go with that version when it is.
6. **The window that asks about the conversion says what is not kept** in one sentence: the tags, the starting texts, the associations and where things lay on the surface.
7. **A thing that could not be made a document is left, and the conversion is tried again at the next start**; what was made is passed over then.
8. **A whole document's `created` and `modified` are the day the thing was collected**, until it is written in.
9. **The line at the foot that says pictures are being read or a PDF made, with Stop, is the window's**, since the page of Snippets that drew it is gone.

## Checks

`home/inbox.test.ts`, `home/into-folder.test.ts`, `home/folders.test.ts`, `project/document-of.test.ts`, `project/model/portable.test.ts`, `notebook/into-documents.test.ts`, `notebook/arriving.test.ts`, `notebook/converting.test.ts`; the core's `projects::tests` (the Inbox always among the folders; a project dated) and `sync::arrangement::tests`; `e2e/inbox.mjs` (20 checks), `e2e/converting.mjs` (19, on a copy of a data folder written by the last version that had Snippets, kept in `e2e/fixtures/snippets-data`).
