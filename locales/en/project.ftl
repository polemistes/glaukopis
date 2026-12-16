# A document: its view, the bar over the map, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = The documents could not be read

## The view of a document

project-open-failed = The document could not be opened
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = The document could not be opened.
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = This document was written by a later version of Glaukopis. Update Glaukopis to open it.
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Documents from an earlier version
project-shaping-message = { $count ->
    [one] A document was made by an earlier version of Glaukopis. It is converted to this version now, and kept as it was among its earlier versions.
   *[other] { $count } documents were made by an earlier version of Glaukopis. They are converted to this version now, and each is kept as it was among its earlier versions.
}
project-shaping-convert = Convert
project-shaping-quit = Quit
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = Looking through the documents
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = Converting the documents: { $done } of { $count }
# Said after the start where a document made by an earlier version could not be read or converted.
project-shaped-failed = { $count ->
    [one] A document made by an earlier version could not be updated. It is tried again at the next start.
   *[other] { $count } documents made by an earlier version could not be updated. They are tried again at the next start.
}
project-back = Back to the documents
project-fetching = Fetching the document
project-fetching-offline = The server cannot be reached. The document is fetched when it can be.
project-fetching-on-the-way = It is on its way from the server.
project-name = Name of the document
project-rename = Rename the document
project-not-saved = Not saved
project-redo = Redo
project-view-this = View of this map
project-diagram = Diagram
project-text = Text
project-one-at-a-time = One at a time
project-side-by-side = Split view
# The menu of the Split view button: what the second side shows.
project-beside-this = This element, as diagram and text
project-beside-element = Another element…
project-beside-project = Another document…
project-beside-element-title = Beside: choose an element
project-beside-show = Show beside
project-beside-title = Beside: choose a document
project-beside-subtitle = A document, or an element in its tree, to show beside this one
project-close-side = Close view
project-references = References
project-pictures = Images
project-side-tabs = What the document pane shows
project-side-map = Map
project-between-maps = Between the two maps
project-between-pictures = Between the sides and the images
project-between-references = Between the sides and the document pane

## When the sharing ends from the other side

project-unshared = The document is no longer shared
project-unshared-this = This document is no longer shared
project-left-out = You are no longer among the collaborators
project-unshared-unfetched = It had not been fetched, so there is nothing of it on this computer.
project-unshared-not-removed = The document had not been fetched, and could not be taken off the list of documents
project-unshared-kept = The one who shared it has taken it off the server. You keep the document as it is now, and can go on working on it on your own.
project-left-out-kept = You keep the document as it is now, and can go on working on it on your own. What the others write after this does not reach you.
project-understood = Understood

## Files dropped on the document

project-drop-picture = Drop an image on the element it belongs to
project-cited-in = { $count ->
    [one] The reference is cited in “{ $name }”
   *[other] { $count } references are cited in “{ $name }”
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [one] The reference is cited in “the element”
   *[other] { $count } references are cited in “the element”
}

## The bar over the map: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Untitled
project-where = Where you are
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Up to “{ $name }” · Alt+Shift+Up
# The small round button by the element in view, in the diagram and the text: up to the element over it.
project-leave-map = Up to “{ $name }”
# The owl before the name of the document itself, in the first pane: up to all the documents.
# The sign of a document, read aloud, where it is shared.
project-badge-shared = { $name }, shared by you
project-badge-joined = { $name }, joined
# Two documents side by side.
project-beside-failed = The document could not be opened beside this one
project-beside-no-comments = The comments are those of the document you opened: open the other on its own to comment in it
# Said over the other pane while elements of one document are dragged over it.
project-copy-to-project = Copy to “{ $name }”
project-move-to-project = Move to “{ $name }”
project-document-into = A file into it…
project-drop-on-map = Drop on a map to move there · hold Ctrl to copy
project-open-beside = Open beside
project-open-beside-hint = Two maps side by side, to move elements between them
# The count is of those found in the element in view, and under it.
project-found-hint = { $count } to go through, and make citations of
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Where it came from…
project-from-title = Where “{ $name }” came from
project-copied-to = Copied to “{ $name }”
project-moved-to = Moved to “{ $name }”
project-other-projects = Other documents
project-send-failed = Could not write in “{ $project }”. Nothing was changed here.
project-send-no-element = The element is no longer in that document.

## What is done to elements, in the diagram and in the text

project-write-text = Write its text
project-associate = Associate with…
project-leave-out = Not printed
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Name as a heading
project-printed-usual = As the document says
project-printed-yes = Printed
project-printed-no = Not printed
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = Set as
# Of the top of a project: a part is put in under it.
project-insert-part = Part
project-set-as-stands = As it stands
project-set-as-levels = Levels
project-set-as-others = Other parts
project-set-as-more = More…
project-set-as-own = A part of your own…
project-set-as-own-title = A part of your own
project-set-as-own-called = Called
project-set-as-own-placeholder = Interlude, Key terms…
project-set-as-own-create = Create
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = Number
project-number-usual = As the document has it
project-number-yes = With a number
project-number-no = Without a number
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = Copy to
project-cut = Cut
project-join = Join
project-joined = { $count } elements joined
project-cut-not-removed = What was cut was pasted, but could not be taken away from the document it came from
project-copy = Copy
# Pasting what was copied under the element the menu is of.
project-paste-under = Paste under it
project-move-to = Move to
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
project-choose-where = Choose where…
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [one] Copy “{ $name }” to
   *[other] Copy { $count } elements to
}
project-pick-move-title = { $count ->
    [one] Move “{ $name }” to
   *[other] Move { $count } elements to
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = Copy here
project-pick-move = Move here
project-pick-find = Find an element by name
project-pick-none = No element has that name
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = An element cannot go into itself, or into what is under it
project-pick-loop = The element would hold itself
project-tidy-branch = Tidy this branch
project-place-automatically = Place automatically
project-itself-stays = The document itself stays
project-itself-stays-detail = Delete the document from the list.
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] “{ $name }” was deleted
    [one] “{ $name }” was deleted, with { $under } element under it
   *[other] “{ $name }” was deleted, with { $under } elements under it
}
project-deleted-many = { $count ->
    [one] { $count } element deleted
   *[other] { $count } elements deleted
}

project-delete-busy-title = Someone is writing here
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $names } { $count ->
    [one] is
   *[other] are
} at work in what would be deleted. What is being written there now would be lost with it, and cannot be brought back.
project-delete-busy-confirm = Delete all the same

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = Element
project-name-placeholder = Name
project-write-here = Write here. Type @ to cite.
project-words = { $count ->
    [one] { $count } word
   *[other] { $count } words
}
project-read-on = Double-click to read on
project-left-out-of-document = Not printed

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = Cited
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = Used
# The second choice of both lists.
project-all = All
project-nothing-found = Nothing found
project-edit-reference = Edit the reference…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Add references
project-which-references = Which references
project-search-references = Search references
project-library-empty = Your library is empty
project-library-empty-hint = Add a reference, or import those you have.
project-no-references = No references yet
project-no-references-hint = What you cite while writing is listed here. To cite, choose Cite over the text, or type @.
project-cited-in-heading = Cited in
project-not-cited = Not cited in this document.
project-references-drag = Drag a reference into a text to cite it there, or onto an element to cite it at the end of its text.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } in this document is not in your library.
   *[other] { $count } in this document are not in your library.
}
project-open-picture = Open…
project-put-into-text = Put it into the text
project-add-pictures = Add images from files
project-which-pictures = Which images
project-search-pictures = Search images
project-a-picture = An image
project-not-on-computer = Not on this computer
project-nothing-said = Nothing is said of it yet
project-no-pictures = No images yet
project-no-pictures-hint = The images in the texts of the document are listed here. Every image of the library is under All.
project-pictures-drag = Drag an image into a text to put it there, or onto an element to put it at the end of its text.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } in this document is not on this computer.
   *[other] { $count } in this document are not on this computer.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } element
   *[other] { $count } elements
}
# One of the others who work on a shared document is at an element.
project-other-here = { $name } is here
project-link-placeholder = How they are related
project-link-label = Label of the association
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Arrow
project-link-arrow-none = None
# An arrow that points at the element named.
project-link-arrow-to = To “{ $name }”
project-link-arrow-both = Both ways
project-link-colour = Colour
project-link-colour-none = None

## A copy and its original.
copy-title = The copy and its original
copy-from = Copied from “{ $name }”
copy-original-changed = The original has changed since it was copied, or since that was last seen.
copy-original-same = The original is as it was when it was copied.
copy-original-unknown = Whether the original has changed since it was copied is not known: the copy was made before that was kept.
copy-original-gone = The original is no longer there.
copy-how-shown = Below, struck through, is what only the original has, and marked, what only this copy has.
copy-alike = Their names and texts are alike. They may differ in what is not words: citations, images, marks.
copy-only-original = Only in the original
copy-only-copy = Only in this copy
copy-go = Go to the original
copy-seen = Keep this copy as it is
copy-take = Take the original’s name and text
copy-changed-mark = The original has changed since this was copied
copy-compare = Compare with the original…
copy-copied-from = Copied from “{ $name }”
copy-copied-from-changed = Copied from “{ $name }”, which has changed since

## How far the writing of an element has come, as its writer says.
status = Status
status-idea = Idea
status-draft = Draft
status-done = Done
status-none = No status
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count ->
    [one] { $count } word
   *[other] { $count } words
}
status-count-idea = { $count ->
    [one] { $count } idea
   *[other] { $count } ideas
}
status-count-draft = { $count ->
    [one] { $count } draft
   *[other] { $count } drafts
}
status-count-done = { $count } done
# The words of the drafts and of what is done, in a map.
status-words-written = { $count ->
    [one] { $count } word written
   *[other] { $count } words written
}
status-progress = How far the map has come

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
project-all-projects-menu = All documents
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = More of the path
project-switch-sides = Switch sides

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Document
project-badge-offline = the server cannot be reached
project-badge-refused = the server does not take the latest changes

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Print…
project-bar-export = Export…
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = Print as a booklet…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Setting the pages…

## Fewer words, stage 2 (agent "chrome"): the clone, which has nothing of its own but its name.

project-clone-other = Clone other element…
# The submenu of a clone, and the mark of a clone in the diagram: the original's name.
project-clone-of = Clone of “{ $name }”
project-clone-choose = Choose another element…
project-clone-go = Go to the original
project-clone-none = No longer a clone
# The dialog with the tree of the document, choosing the original of a clone.
project-pick-clone-title = Clone which element into “{ $name }”?
project-pick-clone = Clone it
project-pick-clone-self = An element cannot be a clone of itself
project-add-child = Add child element
project-add-sibling = Add sibling element
project-delete-promote = Delete and promote sub-elements
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = Delete, keep the text
project-delete-keep-all = Delete, keep the text and the sub-elements
project-delete-with = Delete with sub-elements

## A file shown in a side of the window (2026-10-26).

project-show-file = Show the file
# Where a work has several files: one item for each, by its name.
project-show-file-named = Show “{ $name }”
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = The document of the other side

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = The library has no images
project-library-no-images-hint = Add images from files, or drop them on a text.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = The document's tabs

# The element the typesetting starts at (docs/plans/the-document-marked-in-the-tree.md).
# In the menu of an element; checked on the element the typesetting starts at, where choosing it takes the mark off.
project-make-document = Typeset from here
# The sign of the element the typesetting starts at, in the path, the list and the head of the typesetting pane.
project-the-document = Typeset from here
