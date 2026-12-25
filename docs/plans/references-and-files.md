# References and files as two places

A plan, written 2026-12-25, with a sketch: `references-and-files/sketch.html`. **Nothing of it is built, and the
owner has not judged it yet.** What the owner has said stands under *The wish*. The rest is proposed, and what is
to be decided stands under *To be settled*. Its place among all that is to be done is in
`the-rest-of-the-program.md`.

## The wish

The owner, 2026-12-23:

- A store of **references** and a store of **files**, each shown on the screen like anything else, alone or in a
  side. The word *Library* goes.
- **A side can hold any view**, by one common rule. References and files come first.
- It is rarely necessary to have more than one tree open at a time, and sometimes a second window serves better.
  One idea is that references and files are lists of their own in the pane at the left where the documents are,
  each apart and never mixed in one list. The side then holds only what is in the collection or the folder that is
  chosen there.
- What works across the two stays: a PDF that is dropped becomes a reference with its file, files are named by
  their reference, and one is asked about the files when a reference is deleted.

## How it stands today

- References and files take the whole window, with the row *References | Files* over them. The text is gone while
  one looks something up.
- Each has three columns: the tree, the list, and what is said of the one that is selected.
- A side holds a document, or files in tabs. The pane at the left has the documents, and is not there while
  references or files are shown.

## What is proposed

The sketch has all of this.

### The pane at the left has three lists

- **Documents | References | Files** stand at its head, and one of them is shown. Under *References* are *All
  references* and the collections; under *Files* are *All files*, the types and the folders. They are the trees that
  are there today, moved.
- **Changing the list changes nothing else.** The sides stay as they are until something in the list is pressed.
- **Ctrl+1, Ctrl+2 and Ctrl+4** show the three lists. The book in the row at the top goes, since the three names
  stand under it.
- Where the pane is narrow, the two that are not shown are icons.
- **The chevron of the path over a side** opens the same three lists, and what is chosen there opens in that side.
  So one gets to another collection while the pane is hidden. The menu of files beside it stays as it is.
- **Open beside** and **Open in new window** stand in the menu of a collection and of a folder, as in that of a
  document.

### Where a thing opens

One rule, for documents, references and files:

1. **It opens in the side that has its kind already**, the one with the focus first.
2. **Where no side has it, the text does not give way.** References and files open in the other side, which is made
   where there is only one. References and files give way to each other, and to a document.
3. **Split view** says what the other side is to show, as today, and has *References* and *Files* besides.

Files that are shown in tabs follow this rule already. *Close* on the text leaves the references alone in the window.

**A document comes back as it was left**, with what stood beside it. It does so today with its tabs, and then does so
with references and files as well. So one press on it in the list brings back the text and the references as they were.

### References or files in a side

- **The path** is *References › Bread › Ovens*. Each part can be pressed.
- **The bar** has the search, *Filter*, *Sort*, for files *View*, and *New reference* or *Add files…*, as today.
- **What is said of the one selected** stands at the right where the side is wide enough, and under the list where it
  is not. All that stands there today stays.
- **A file that is read** takes the place of what is said of it, at the right, and the list stays beside it: so a
  folder is still looked through file by file. Where there is no room for both, it takes the place of the list.
  *Back*, Escape and the path lead back.
- **A document's tabs stay as they are**: files that belong to that document, each at the place one had come to.
  *Add to the document's tabs* puts a file there.
- **From a side into the other**: a reference dragged into the text is a citation there, and an image is an image in
  the text. Dragged to a collection or a folder at the left, they are put there. This is so today from the document
  pane and within the two views.
- **The document pane** is of the document in the other side while the references or the files have the focus, as it
  is while a file has it today.
- **Each side remembers for itself** its collection or folder, its search, its filter and its order. Two sides can
  show two collections. The window opens again with the sides that it was closed with.

### The word *Library*

| Today | Then |
| --- | --- |
| The row *References \| Files*, and *Library* on the book | gone |
| *This is already in your library.* | *You already have this reference.* |
| *The file is no longer in the library.* | *The file is no longer among your files.* |
| *Show in the library* | *Show in Files* |
| *Search the library* | *Search* |
| *Export the library…*, *A map of the library…* | *Export all references…*, *A map of all references…* |
| *Documents, the library and your settings will be synchronized…* | *Documents, references, files and your settings will be synchronized…* |

It goes in some hundred messages, in English and in Bokmål, and in the guide. It stays where it is the name of
something else: a library that lends books, and a library of Zotero. The files on the disk keep their names.

## To be settled

The first three have a switch at the top of the sketch, so that both ways can be tried.

1. **Where references and files open** while a text is in view: *beside the text*, or *where I am*, in the side with
   the focus, as a document does. Proposed: beside the text.
2. **Where a file opens** that is chosen in *Files*: *in the list's place*, or *in a tab* among those of the document,
   with the list as the first tab. Proposed: in the list's place, since one looks at many files that one does not
   want to keep at hand. In the other side, as was first thought of, it would take the place of the text.
3. **Whether the document pane keeps *All***. Proposed: that it does. It is narrow, it stands beside the text without
   dividing the window, and a reference is quickly dragged from it.
4. **Whether *References* at the left also shows the references**, and not only the collections. Proposed: only the
   collections, so that one can look there without anything in the sides changing. It costs one press more.
5. **Whether surfaces can stand in a side in the same step.** Proposed: yes. The window then has one way of showing
   things, where it now has one for documents, one for the library and one for surfaces.
6. **Whether a file dragged onto a reference is given to it**, when the two stand side by side. Nobody has asked for
   it, and it is not in the sketch. Proposed: yes, it is small.

## The sketch

It opens in the browser, as that of the pages did, and is tried by the wishes beside it. Nothing says how any of
them is done: where one looks in the wrong place first, the sketch is changed. The works and the files are made up.
What is grey, and *Filter*, *Sort*, *New reference* and *Add files…*, do nothing in it: they are as today.

## How it is built

Each step is a commit or several, and the program is whole after each. **A commit either moves code or changes what
the program does, never both.**

1. **The two views are told what to show.** Today they read it from the address of the window, and keep the search
   and the filters in one place for the whole window (`libraryUi` in `library/view.svelte.ts`, `filesUi` in
   `files/tools/doing.svelte.ts`). They are handed it instead. The trees are parted from the lists. Nothing is
   changed for the writer.
2. **A side can hold them.** `SideSpec` in `api/arrangement.ts` gets one kind for each view, and `sides/` the rule
   above. The places in `App.svelte` where the library takes the whole window go, with the row over it.
3. **The three lists at the left**, and the same under the chevron of a path. The list of documents is not touched.
4. **The narrow side**: what is said of the one selected under the list, and a file in the list's place.
5. **Surfaces in a side**, if that is decided.
6. **The word *Library***, in both languages, with the keys and the guide.

*Done when* the wishes can be fulfilled in the program as in the sketch, the scripts that go to the references and
the files pass, and the owner has tried it.

## What must not change

- What can be done with a reference and with a file, and what is said of each. Only where they stand is new.
- The lists are as quick as today with thousands of references: only the rows in view are drawn.
- What is on the disk, and what is synchronized.
- The text never gives way without being asked to.
