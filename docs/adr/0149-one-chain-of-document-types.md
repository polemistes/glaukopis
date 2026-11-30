# 0149 — One chain of document types

Date: 2026-11-30. Status: built the same day; the owner chose, when asked, that no look and no reference style is chosen by itself (proposal 15 of the plan), that the plain document is the writer's to change in the place of the default look and the default style (proposal 16), and that nothing made before is converted ("Start fresh"). Stage 10 of `docs/plans/a-general-writing-program.md`. Changes 0038 (a template, a layout and a style apart), 0042 (a document's changes over its layout) and 0119 (*Look taken from*), in part.

## Context

- The owner, 2026-11-29: how a document is made to look is "too inflexible and at the same time it is complicated and obscure"; where the document types and Look cannot hold a new kind of document, they are refined.
- There were two catalogues: 52 document types (`resources/templates/`), each naming a look and a reference style and setting a few things over the look, and 43 looks (`resources/formats/`), each a whole file of about a hundred settings, 36 of them journals, publishers and style guides from which the types of those were made by a script. A document took its type, else a look chosen by itself, a reference style chosen by itself, and the writer's defaults for each from the settings; a type of the writer's own was two files, its look a whole copy that followed nothing.

## Decision

1. **A document type is the only named thing.** Each says in `look` what it has otherwise than the type it is based on, path by path as a document's changes are kept, the reference style (`style`) among the rest; the plain document says everything. What a type comes to is the bare settings of the core with the looks of the chain laid over each other from the plain document down (`Templates::comes_to`, `templates/chain.rs`); a base that cannot be found is the plain document. What everything that makes a document is handed is the same `DocumentFormat` as before.
2. **The looks are gone as a catalogue**: `resources/formats/`, the commands `formats_*`, the folder `formats/` of the writer's data and its map in the home. The type files were made once from what each came to, field for field (the test `each_type_comes_to_what_it_came_to` holds them to it, against `templates/come-to.json`). The look *Manuscript*, which no type named, is a type of its own under *Other*.
3. **No look and no reference style is chosen by itself.** The reference style is a setting of Look, a document's change like any other. *Look taken from* gives way to ***Look as in…***, which takes what another type comes to into the document as its own changes, in one step of undo; the document keeps its type and its parts.
4. **The plain document is the writer's to change.** *Edit* on it in the chooser edits it in Look as a type of the writer's own is edited, every change written into the writer's changes of it, kept as `plain.json` among their own types (holding only `look`), and so following them to their other computers; *Reset* beside it takes them away. Every type that does not say otherwise follows it. *Settings › New documents* keeps *Default document type*; *Default look* and *Default citation style* are gone, and references copied are written in the plain document's style.
5. **A type of the writer's own is its base and what it has otherwise**: *Save as document type…* makes one based on the type in use, with the document's changes as its look; *Save to* lays them over what it had. A project keeps copies of it and of the writer's own types it is based on; on a computer without them the interface lays the copies down the chain over what the first type it has comes to.

## Chosen in the building, to be told

- The chooser names a type's reference style where it has one of its own otherwise than the plain document, and on the plain document itself; a journal that names its own style still brings the row of the reference style among Look's first rows.
- *Look as in…* is a list of the types by their groups that chooses nothing: it acts, and stands at *—* again.
- *Default document type* has no *none*: the plain document stands for it.
- A shared project shows what its type does not say as each writer's plain document has it, as it showed each writer's default look before.

## What is lost

Told as the standing rule asks, and decided by the owner: the writer's own document types and looks made before are not read in the new shape and are gone from the list (their files stay on disk, unread; a project's copy of an old own type is read as its base, the plain document where it says none); a document that chose a look or a reference style by itself takes its type's. What documents changed in Look stays.

## What was tried

- `crates/core/src/templates/chain.rs`: every type comes to what it came to; the writer's changes of the plain document hold for those that follow and not for one that says otherwise, and go with *Reset*; a type of the writer's own follows its base; every path of every type's look is a setting there is, within bounds, with a reference style that exists.
- `src/lib/preview/documents.test.ts`: a project's copies laid down their chain; the style from the document's changes. `look/changes.test.ts`: the style is a change; changes laid over changes.
- `e2e/document-types.mjs` (new): the style a change and Reset; *Look as in… Manuscript*; *Edit* on the plain document, a font written into `plain.json`, followed by an article and not by Manuscript, *Reset* in the chooser; no default look or style in the settings. `look`, `templates`, `one-form` and `preview` changed to the new shape; `figures`, `language-of-passage`, `line-numbers`, `without-details`, `editors` and `languages` run.
