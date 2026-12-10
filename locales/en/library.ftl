# The library: the references, the form they are written in, and what
# brings them in, in English. The fields and types of the form are in
# fields.ftl. See locales/README.md.

## The form of a reference.

library-form-often-used = Often used
library-form-add-field = Add field
library-form-citation-key = Citation key
# In the empty field of the citation key: what it is given if nothing is written.
library-form-key-made = made from author and year
library-form-date-problem = Write a date as 1979, 1979-05 or 1979-05-12; a range as 1979/1985.
library-form-remove-field = Remove { $field }

## The people of a reference, with the name of their field: “Author: family name”.

library-names-kept-whole = Institution or other name kept whole
library-names-prefix-suffix = Prefix and suffix
library-names-move-up = Move up
library-names-move-down = Move down
library-names-more = More for this name
library-names-name = Name
library-names-name-of = { $role }: name
library-names-family = Family name
library-names-family-of = { $role }: family name
library-names-given = Given names
library-names-given-of = { $role }: given names
library-names-prefix = Prefix: van, de la
library-names-prefix-of = { $role }: prefix
library-names-suffix = Suffix: Jr., III
library-names-suffix-of = { $role }: suffix
# The button under a field of names. Its own words, not the field's label
# put in small letters, which is wrong in a language that writes nouns with
# a capital.
library-names-add = Add a name
library-names-add-of = { $role }: add a name

## Words for references, wherever they are shown.

library-untitled = Untitled
library-no-author = No author
library-no-title = No title
library-in-library = In your library

## Why a reference is taken for another: “the same DOI and the same file”.

library-reason-doi = the same DOI
library-reason-isbn = the same ISBN
library-reason-identical = alike in all that tells one work from another
# How far the title, the author and the year agree: the same, like (titles
# that differ in a few letters or a subtitle, an author in common, years a
# year apart), or none (one of them says nothing of it).
library-reason-alike = { $title ->
    [same] { $author ->
        [same] { $year ->
            [same] the same title, author and year
            [like] the same title and author, a year apart
           *[none] the same title and author, the year on one of them only
        }
        [like] { $year ->
            [same] the same title and year, and an author in common
            [like] the same title, an author in common, a year apart
           *[none] the same title, an author in common, the year on one of them only
        }
       *[none] { $year ->
            [same] the same title and year, the author on one of them only
            [like] the same title, a year apart, the author on one of them only
           *[none] the same title, the author and year on one of them only
        }
    }
   *[like] { $author ->
        [same] { $year ->
            [same] the same author and year, and a title like it
            [like] the same author, a title like it, a year apart
           *[none] the same author, a title like it, the year on one of them only
        }
        [like] { $year ->
            [same] the same year, a title like it, an author in common
            [like] a title like it, an author in common, a year apart
           *[none] a title like it, an author in common, the year on one of them only
        }
       *[none] { $year ->
            [same] the same year, a title like it, the author on one of them only
            [like] a title like it, a year apart, the author on one of them only
           *[none] a title like it, the author and year on one of them only
        }
    }
}
library-reason-file = the same file
library-reason-name = named like it
library-reason-first-page = the first page agrees
library-reason-folder = in a folder named like it
library-reason-searched = from the services, by its title
library-reason-words = from the words searched
# Several reasons: those before the last, set apart by commas, and the last.
library-reasons = { $others } and { $last }

## The size of a file.

library-size-bytes = { $size } B
library-size-kilobytes = { $size } kB
library-size-megabytes = { $size } MB

## What may be in the library already, while a reference is written.

library-duplicate-certain = This is already in your library.
library-duplicate-probable = This may already be in your library.
library-duplicate-use = Use this one

## Duplicates in the library.

library-duplicates-title = Duplicates
library-duplicates-count = { $count ->
    [one] { $count } reference seems to be in the library more than once
   *[other] { $count } references seem to be in the library more than once
}
library-duplicates-none = No duplicates
    .text = No reference seems to be in the library more than once.
library-duplicates-no-more = No more duplicates
    .text = Citations of the references that were merged now cite the ones that were kept.
library-duplicates-how = When references are made one, the one you keep is given what it lacks from the others, and keeps its own where they differ. Their files and collections are brought together, and what cites them cites the one kept.
library-duplicates-same = The same
library-duplicates-probably-same = Probably the same
library-duplicates-keep-which = The one to keep
library-duplicates-kept = Kept
library-duplicates-different = They are different
library-duplicates-merge = Make them one
library-duplicates-merging = Making them one…
library-duplicates-failed = The library could not be searched for duplicates
library-duplicates-merge-failed = They could not be made one

## Importing references: what a file holds, against what the library has.

library-import = Import
library-import-title = Import references
# What is imported, and from where: a file, Zotero.
library-import-subtitle = { $count ->
    [one] { $count } reference in { $source }
   *[other] { $count } references in { $source }
}
library-import-review = { $count ->
    [one] { $count } reference may already be in your library
   *[other] { $count } references may already be in your library
}
library-import-new = { $count ->
    [one] { $count } new reference
   *[other] { $count } new references
}
library-import-complete = { $count ->
    [one] { $count } reference already in your library gains details
   *[other] { $count } references already in your library gain details
}
library-import-known = { $count ->
    [one] { $count } reference already in your library
   *[other] { $count } references already in your library
}
library-import-repeated = { $count ->
    [one] { $count } reference repeated within the import
   *[other] { $count } references repeated within the import
}
# The fields a reference of the library would be given: “Would gain: Publisher, Place”.
library-import-would-gain = Would gain: { $fields }
library-import-gains-file = File
library-import-gains-zotero = Its key in Zotero
library-import-what-to-do = What to do
library-import-merge = Same work: complete the one I have
library-import-skip = Same work: leave mine as it is
library-import-add = A different work: add it
# One answer for every candidate in the same case: “For all 16 that are the same: …”.
library-import-all-certain = For all { $count } that are the same:
library-import-all-probable = For all { $count } that are probably the same:
library-import-all-merge = Complete the ones I have
library-import-all-skip = Leave mine as they are
library-import-all-add = Add them all the same
library-import-more = …and { $count } more.
library-import-unread = { $count ->
    [one] { $count } part of the file could not be read
   *[other] { $count } parts of the file could not be read
}
library-import-importing = Importing…
# How many are to be added, completed and left out: “3 to add, 1 to complete, 2 left out”.
library-import-counts = { $add } to add{ $merge ->
        [0] {""}
       *[other] , { $merge } to complete
    }{ $skip ->
        [0] {""}
       *[other] , { $skip } left out
    }
library-import-failed = The import failed.

## The library: the list of references, and what can be done with them.

library-references = References
library-unread = The library could not be read
library-all-references = All references
library-count = { $count ->
    [one] { $count } reference
   *[other] { $count } references
}
library-selected = { $count ->
    [one] { $count } reference selected
   *[other] { $count } references selected
}
library-selected-of = { $count ->
    [one] { $selected } of { $count } reference selected
   *[other] { $selected } of { $count } references selected
}
library-new-reference = New reference
library-search = Search the library
library-search-in = Search in { $name }
library-search-clear = Clear the search
library-sort = Sort
library-sort-author = By author
library-sort-year = By year
library-sort-title = By title
library-sort-added = By date added
library-sort-modified = By date changed
# Which way the references are sorted, under what they are sorted by: the words fit what that is.
library-sort-a-z = A to Z
library-sort-z-a = Z to A
library-sort-newest = Newest first
library-sort-oldest = Oldest first

## The filters, beside the search: what kind of publication, who published it, and when.

library-filters = Filter
library-filters-on = { $count ->
    [one] Filter: { $count } on
   *[other] Filter: { $count } on
}
library-filter-kind = Type
library-filter-publisher = Publisher
library-filter-publisher-hint = Part of the name
library-filter-any-publisher = Any publisher
library-filter-year = Year
library-filter-from = From
library-filter-to = To
library-filter-clear = Clear the filters
library-filter-nothing-here = Nothing to filter here.
# When the filters let nothing through.
library-nothing-passes = No reference in view passes the filters.
library-import-export = Import and export
library-paste = Paste references…
library-add-pdfs = Add PDF files…
library-import-zotero = Import from Zotero…
library-find-duplicates = Find duplicates…
library-map-library = A map of the library…
library-map-collection = A map of “{ $name }”…
library-export-library = Export the library…
library-export-collection = Export “{ $name }”…
library-export-one = Export…
library-export-many = { $count ->
    [one] Export { $count } reference…
   *[other] Export { $count } references…
}
library-export-title = Export references
# What a file of exported references is called, before it is given a name.
library-export-file-references = references
library-export-file-library = library
library-exported = { $count ->
    [one] { $count } reference exported
   *[other] { $count } references exported
}
library-export-failed = The export failed
library-empty = Your library is empty
    .text = References you add here are available in all your documents. Begin with one, or bring in those you already have.
library-collection-empty = Nothing in this collection yet
    .text = Drag references here from the library, or add a new one.
library-nothing-found = Nothing found
    .text = No reference holds all of these words.
library-open-file = Open the file
library-file-open-failed = The file could not be opened
library-add-to-collection = Add to collection
library-remove-from = Remove from “{ $name }”
# Copying references as the usual reference style writes them in a bibliography.
library-copy = Copy
library-copy-key = Copy citation key
library-copied-key = Copied “{ $key }”
library-copy-biblatex = Copy as BibLaTeX
library-copied = Copied
library-copy-failed = Nothing was copied
# Said under "Nothing was copied": the reference style made nothing of what was to be copied.
library-copy-nothing-written = The reference style wrote nothing.
library-delete-one-title = Delete “{ $name }”?
library-delete-many-title = { $count ->
    [one] Delete { $count } reference?
   *[other] Delete { $count } references?
}
# $projects is the number of documents that cite what is deleted, which keep copies of their own.
library-delete-one-message = This removes the reference from your library and from every collection.{ $projects ->
        [0] {""}
        [one] {" "}It is cited in a document, which keeps a copy of it.
       *[other] {" "}It is cited in { $projects } documents, which keep a copy of it.
    }
library-delete-many-message = This removes them from your library and from every collection.{ $projects ->
        [0] {""}
        [one] {" "}A document that cites some of them keeps a copy of those.
       *[other] {" "}{ $projects } documents that cite some of them keep a copy of those.
    }
# Said after the message above, where what is deleted has files.
library-delete-files = { $files ->
        [one] One file belongs to what is deleted. It stays among the files of the library, unless you delete it too.
       *[other] { $files } files belong to what is deleted. They stay among the files of the library, unless you delete them too.
    } A file that another reference has stays all the same.
library-delete-keep-files = Delete, keep the files
library-delete-failed = The references could not be deleted
library-not-done = That could not be done

## Collections.

library-collections = Collections
# The documents that cite a work, in its pane.
library-cited-in = Cited in
library-not-cited = Not cited in any document.
library-cited-reading = Reading the documents…
library-collections-hint = Collections gather references for a subject or a piece of work. A reference can be in any number of them.
library-collection-new = New collection
library-collection-new-inside = New collection inside
library-collection-new-under = New collection in “{ $name }”
library-collection-move-to = Move to
library-collection-name = Name of the collection
library-collection-name-failed = The collection could not be named
library-collection-expand = Expand
library-collection-collapse = Collapse
library-collection-to-top = Move to the top level
library-collection-move-failed = The collection could not be moved
library-collection-added = { $count ->
    [one] { $count } reference added to “{ $name }”
   *[other] { $count } references added to “{ $name }”
}
library-collection-already = Already in “{ $name }”
library-collection-delete = Delete collection
library-collection-delete-title = Delete the collection “{ $name }”?
# The number is that of the collections inside the one that is deleted.
library-collection-delete-message = { $inside ->
    [0] The references stay in your library.
   *[other] The collections inside it are deleted as well. The references stay in your library.
}
library-collection-delete-failed = The collection could not be deleted
library-collection-count = { $count ->
    [one] { $count } collection
   *[other] { $count } collections
}

## A map of the library, or of a collection: a tree of elements at the top of a document, new or chosen.

library-map-title-library = A map of the library
library-map-title-collection = A map of a collection
# The name a document made of the whole library is given.
library-map-library-name = The library
library-map-name = Name
library-map-name-hint = The name of the element at the top of the map, and of a new document made for it.
library-map-into = Into the document
library-map-new-project = A new document, named after it
library-map-what-library = The collections become elements, nested as they are, and every reference an element under its collection, whose text is a citation of it. References in no collection stand at the top.
library-map-what-collection = The collections within it become elements, nested as they are, and every reference an element under its collection, whose text is a citation of it.
library-map-nothing = There are no references to put on the map.
library-map-make = Make the map
library-map-making = Making the map…
library-map-failed = The map could not be made.

## Bringing references in, from anywhere in the application.

library-files = { $count ->
    [one] { $count } file
   *[other] { $count } files
}
library-open-failed = The reference could not be opened
library-known = { $count ->
    [one] It is in your library already
   *[other] They are in your library already
}
library-nothing-to-import = Nothing to import
library-none-found = No references were found.
library-import-kinds = References are read from .bib files, and made of PDF files.
library-filter-bib = BibLaTeX and BibTeX
library-filter-all = All files
library-files-read-failed = { $count ->
    [one] The file could not be read
   *[other] The files could not be read
}
library-text-read-failed = The text could not be read
library-add-pdfs-title = Add PDF files
library-pdfs-working = { $count ->
    [one] Finding out what the file is…
   *[other] Finding out what { $count } files are…
}
# While PDF files are found out about, one after another.
library-pdfs-progress = { $done } of { $count }: { $name }
library-stop = Stop
# What came of an import, as a list: “3 references added, 1 completed, 2 files stored”.
library-imported-added = { $count ->
    [one] { $count } reference added
   *[other] { $count } references added
}
library-imported-completed = { $count } completed
library-imported-skipped = { $count } already in the library
library-imported-files = { $count ->
    [one] { $count } file stored
   *[other] { $count } files stored
}
library-imported-nothing = Nothing was changed
library-paste-title = Paste references
library-paste-subtitle = BibLaTeX or BibTeX, as many entries as you like
library-paste-continue = Continue
library-source-label = BibLaTeX source

## Importing from Zotero.

library-zotero-title = Import from Zotero
# The file is the database of Zotero, zotero.sqlite, shown as code.
library-zotero-not-found = No Zotero was found on this computer in the places where it usually keeps its data. If it keeps it elsewhere, show where: the folder that holds { $file }.
library-zotero-lead = What is imported is copied into your library, with its files. Zotero is only read, and nothing of it is changed; it may be running meanwhile.
library-zotero-choose = The data directory of Zotero
library-zotero-none-there = There is no Zotero there.
library-zotero-unread = Zotero could not be read.
# Looking in the places where Zotero usually keeps its data failed; the reason is shown under it.
library-zotero-find-failed = The places where Zotero usually keeps its data could not be looked through. If you know where it keeps it, show where.
library-zotero-collections-unread = The collections could not be read, so everything is imported: { $reason }
library-zotero-library = Library
# A library of Zotero, with the number of its references.
library-zotero-library-option = { $name } ({ $count })
library-zotero-my-library = My library
library-zotero-what = What to import
library-zotero-everything = Everything
library-zotero-with-files = With the files that are attached
library-zotero-with-notes = With the notes, as annotations
library-zotero-elsewhere = Another place…
library-zotero-show-where = Show where…
library-zotero-reading = Reading…
library-zotero-read = { $count ->
    [0] Read
    [one] Read { $count } reference
   *[other] Read { $count } references
}

## Writing a reference.

library-dialog-edit = Edit reference
library-dialog-add = Add reference
library-dialog-back = Back to the form
library-dialog-open-failed = The reference could not be opened.
library-dialog-save-failed = The reference could not be saved.
# The entry as BibLaTeX, as against the form.
library-source = Source
library-source-unread = The source could not be read.

## A reference, beside the list.

library-pane-label = Reference
library-pane-more = More
library-pane-saved = Saved
library-pane-editing = Editing…
library-pane-not-saved = Not saved
library-pane-unread = The reference could not be read.
library-pane-save-failed = The changes could not be saved.
library-pane-files = Files
library-pane-attach = Attach
library-pane-attach-title = Attach files
library-pane-attach-failed = The file could not be attached
library-pane-attach-many-title = Attach { $count } files to “{ $title }”?
library-pane-attach-many-message = Each becomes a file of this reference. To give many files each to its own reference, go through them among the files of the library.
library-pane-attach-many = Attach { $count } files
library-pane-add-files = Add files of the library…
library-pane-add-files-title = Add files of the library to “{ $title }”
library-pane-unassign-all = Remove all { $count } from this reference
library-pane-unassign-all-title = Remove all { $count } files from “{ $title }”?
library-pane-unassign-all-message = The files stay among the files of the library, where they can be found and given to other references. They are deleted only from there.
library-pane-unassign-all-confirm = Remove { $count } files
# Of a file that is attached, and not where it should be.
library-pane-missing = missing
library-pane-reveal = Show in the file manager
library-pane-reveal-failed = The folder could not be opened
library-pane-no-files = No files. Attach a PDF, or drop one here.
library-pane-detach-failed = The file could not be removed
library-pane-unassign = Remove from this reference
library-pane-unassign-title = Remove “{ $name }” from this reference?
library-pane-unassign-message = The file stays among the files of the library, where it can be found and given to another reference. It is deleted only from there.
library-pane-leave-collection = Remove from { $name }
library-pane-duplicate = Duplicate
library-pane-edit-source = Edit the source…
library-pane-source-subtitle = The entry as BibLaTeX. Most things are easier in the form.
library-pane-source-failed = The source could not be shown
library-pane-added = Added { $date }
library-pane-added-changed = Added { $added } · changed { $changed }

## Looking up a reference.

library-lookup-placeholder = Look it up: a DOI, an ISBN, or words of the title and the author
library-lookup-label = Look up a reference
library-lookup-failed = Nothing could be looked up.
# Where the reference came from: a service such as Crossref.
library-lookup-filled = Filled in from { $source }.
library-lookup-filled-empty = Only the fields that were still empty were filled in from { $source }, since you had written in the others meanwhile.
library-lookup-fill-all = Fill in all it has
library-lookup-others = { $count ->
    [one] { $count } other record
   *[other] { $count } other records
}
library-lookup-scope = What to look for
library-lookup-any = Anything
library-lookup-books = Books
library-lookup-articles = Articles
library-lookup-none = Nothing was found. Fewer words may find more: the family name of the author and a word or two of the title.
# What was asked for: a DOI, an ISBN, a number of arXiv or of PubMed.
library-lookup-unknown = Nothing is known of this { $kind ->
        [doi] DOI
        [isbn] ISBN
        [arxiv] arXiv number
       *[pmid] PubMed number
    } where it was asked for. The reference can be entered by hand below.

## What the writer writes about a work.

library-notes = Notes
library-notes-yours = Your notes
library-notes-on-work = Your notes on this work
library-notes-read = Read your notes
library-notes-write = Write a note
library-notes-write-on-work = Write a note on this work
library-notes-not-in-library = A reference that is not in your library
library-notes-this-project = In this document
library-notes-all-projects = In all documents
library-notes-keep-for-all = Keep it for all documents
library-notes-write-for-all = Write for all documents
library-notes-carried = The reference came with the document, and is not in your library. What is written here is with everyone who has the document.
library-notes-kept = Kept with the reference in your library. It goes with a document that cites the work.
library-notes-unread = Your notes could not be read
library-notes-unsaved = Your note could not be kept

## The switch at the head of the library: its references, Snippets, which stands in the library's place too, and its files.

library-switch = References or Files
library-switch-references = References
library-switch-files = Files

## The columns of the library, which can be dragged wider or narrower.

library-resize-side = Drag to make the collections or folders wider or narrower
library-resize-detail = Drag to make the pane at the right wider or narrower

## Fewer words, stage 2 (agent "chrome")

# Importing a file of references: .bib, BibLaTeX or BibTeX.
library-import-bibtex = Import Bib(La)TeX…

# The files of a reference in its pane (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
library-back-to-references = Back to the references
