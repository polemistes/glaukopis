# 0180 — A project is called a document

Date: 2026-12-10. Status: the words of the interface and the core in English and Bokmål, the glossary and the README changed the same day, as the first part of the first stage of `docs/plans/a-document-and-nothing-on-its-page.md`; the guide, the scripts and the other languages follow. From the owner's words of that day in the brief.

## Context

The owner: *project will be renamed to document.* What Glaukopis called a project, one tree of elements in the list at the left, is from now on a document. Glaukopis already said *document* of three other things: of what is typeset from an element, which could be *made the document* (record 0081); of a file brought in to become elements (record 0012); and of the files of the library of the type Word, OpenDocument, Markdown and the like. Had the word been put in the place of the other, a sentence could have said document of two things.

## Decision

1. **Every word the user sees that said project says document**, in English and Bokmål (*prosjekt*, *dokument*): the interface's messages and the core's. The names in the code, of the messages (`project-…`), of the files and folders on disk, the commands and the contract are not changed now.
2. **Where the typesetting starts is no longer called the document.** The entry of an element's menu and the name of its key are ***Typeset from here*** (*Brekk om herfra*), checked on the element where it starts, where choosing it takes the mark off, as before; the sign on that element in the path, the list and the head of the typesetting pane says the same words. Where Look and what the core says of what is made spoke of the document meaning what is typeset, they say *what is typeset* (*det som brekkes om*), or *here*; where *the document* now reads rightly as the whole, it stays.
3. **An element left out of what is typeset is not printed.** It stays in the document; the entry of its menu, its tooltip, the review of the change and the parts placed nowhere say *Not printed*, *No longer printed*, *Printed again* (*Skrives ikke ut*, *Skrives ikke lenger ut*, *Skrives ut igjen*), as the name that is no heading already did. A draft note, a highlight, a number of a line held and the contributors of an anonymous document are *not printed* too.
4. **What is brought in is a file.** *A document from a file…*, *A file into it…*, *Bringing the file in…*, *The file has changes that are tracked*; what the file becomes is the document or its elements. What the export makes is *the file* too (*Making the file…*).
5. **The files of the library of the type document are text files** (*Text file*, *Text files*; *Tekstfil*, *Tekstfiler*), as against PDF, Image and Other file; so is the filter of the dialog that chooses a file to bring in.
6. *Document type*, *Document properties* and *the document pane* keep their names. The names of formats are others': *OpenDocument*, and Zotero's *document preferences*. The projects whose work Glaukopis is made with, in the credits, and the Citation Style Language project are projects still.
7. **The glossary has the word**: *document* is the entry *project* was, and *typeset from here*, *printed*, *text file*, *export*, *import* and *bring in* say how the word is kept to one thing.

## Chosen in doing this, not asked about

- *Not printed* for the entry that leaves an element out, a state checked in the menu, rather than *Do not print*: Bokmål says it as the name that is no heading does, *Skrives ikke ut*.
- Look's choice of where its changes hold says *All that is typeset: { name }* and *Only { name }*; a setting there *In all that is typeset*; a change *Changed here*, and the top of Look *{ count } changes here*; the fonts *In what is typeset* and *Elsewhere in this document*. *The whole document: Chapter 3* would have been wrong where the typesetting starts at a chapter.
- A cross-reference to what is not typeset is said to be so (*refers to something that is not typeset*), not to be outside the document.
- What a file brought in takes in from other files (LaTeX's `\input` and the like) is said with *the file brought in* and *taken in*, and a picture not found is *not found where the file brought in says it is*.
- *The element would hold itself*, where a clone would hold itself, which said *the document*.
- The core's words of the synchronization's own documents on the server (the kind and the id of a document, as many documents as the server keeps) are left as they were: those documents are the writer's documents and the library and Snippets, and the sentences are true of them.
- The button *Document* in the bar of a side, which shows the document pane, is left as it is.
- The glossary's entry *document settings* is *Document properties*, the name the window has.

## Consequences

- The guide, the scripts that find a button by its English words, and the other languages follow from this branch.
- The names in the code are changed later (the owner's word).
