# The documents: the list of them, and what is done with them.

home-join = Join a shared document
home-from-document = Import a document…
home-new = New document

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = More
home-search = Find a document
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Search in
home-search-last = Search the last document
home-search-none = No document has that name.
home-list-none = There are no documents.

## Folders of documents

home-new-folder = New folder
home-folder-rename-title = Rename folder
home-folder-name-placeholder = Folder name
home-folder-name-missing = Give the folder a name.
home-menu-move = Move to folder
home-menu-out = Out of folders
home-folder-open-at-start = Unfolded at start
home-folder-delete-title = Delete the folder “{ $name }”?
home-folder-delete-message = The folders and documents in it are kept: they move up to where the folder was.
home-folder-delete-confirm = Delete folder
home-folder-failed = That could not be done with the folder
home-moved-to = “{ $name }” was moved to { $folder }
home-moved-out = “{ $name }” is in no folder now
home-move-failed = The document could not be moved

## The pane at the left, which shows one of three lists

home-lists = Documents, references and files
home-list-documents = Documents
home-list-references = References
home-list-files = Files
home-pane = The list of documents
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = The list
home-pane-between = Between the list and the view
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = It is open now
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Open beside
home-enter-beside = Enter beside
home-enter = Enter
home-open = Open
home-close = Close
home-new-menu = New document, folder, or join or open one
home-start-recent = Last opened
home-fold = Fold
home-unfold = Unfold
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = It could not be read
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = Nothing in it yet

## The owl map: the documents drawn around the owl, the folders as plain labels

# The button that shows all of the map at once.
# On a folder of the map: its documents are hidden, or shown.
# The map itself, as a list read aloud.
# The corner of a card that opens the document, and of a folder that shows it at the centre of the map.
# The corner of the folder at the centre: up to what holds it.
# The menus of the map and of a folder on it: a new one made here, its name written in place.
home-owl-new-project = New document here
home-owl-new-folder = New folder here
# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = A document of all the documents…
home-map-title = A document of all the documents
home-map-about = A new document: the folders as elements, and under each folder the documents in it.
home-map-name-default = Documents
home-map-what = What the document holds
home-map-names = Only the names
home-map-names-hint = An element for each document, with its description as its text.
home-map-everything = With everything in them
home-map-everything-hint = Under each document all its elements, with their names and texts.
home-map-note = The citations keep their references. A cross-reference to an image, a table or a part points at nothing in the new document, and comments stay behind.
home-map-reading = Reading “{ $name }”…
home-map-working = Making the document…
home-map-make = Make the document
home-map-failed = The document could not be made

## When there are none yet

home-welcome = Welcome to Glaukopis
home-welcome-text = An ideas-oriented writing program
home-begin = Begin a document

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = More for { $name }
home-deleted-projects = { $count ->
    [one] { $count } deleted document
   *[other] { $count } deleted documents
}

## The menu of a document

home-menu-rename = Rename…
home-menu-duplicate = Duplicate…
home-menu-history = Earlier versions…
home-menu-save-file = Export as a file…
home-menu-save-org = Export as Org…

## Naming a document

home-rename-title = Rename document
home-duplicate-title = Duplicate document
home-name = Name
home-name-placeholder = Name
home-name-missing = Give the document a name.
home-create = Create
home-duplicate = Duplicate
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, copy
home-failed = That did not work.

## Deleting a document

home-delete-title = Delete “{ $name }”?
home-delete-message = The document is moved to the trash of Glaukopis, from which it can be brought back. Your references are not touched.
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = The document is moved to the trash of Glaukopis on your computers, from which it can be brought back.
home-delete-owner = The document is moved to the trash of Glaukopis, from which it can be brought back. It stays on the server and with those you share it with; to take it off the server, open it and stop sharing it first.
home-delete-member = The document is moved to the trash of Glaukopis, from which it can be brought back. The others keep theirs.
home-delete-confirm = Delete document
home-deleted = “{ $name }” was moved to the trash
home-delete-failed = The document could not be deleted

## The trash

home-trash-title = Deleted documents
home-trash-none = There are none.
home-deleted-ago = Deleted { $ago }
home-restore = Bring back
home-restored = “{ $name }” is back among the documents
home-restore-failed = The document could not be brought back
home-purge = Remove for good
home-purge-title = Remove “{ $name }” for good?
home-purge-message = What the document holds cannot be brought back after this. Your references are not touched.
home-purge-failed = The document could not be removed

## Earlier versions of a document

home-history-title = Earlier versions
home-history-about = Of “{ $name }”. A version is opened as a document of its own; this one stays as it is.
home-history-none = None has been kept yet. A version is kept every now and then while you work: closely for what is recent, more sparsely for what is old.
home-history-open = Open a copy
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, as of { $day }
home-history-unread = The earlier versions could not be read
home-history-open-failed = That version could not be opened

## A document as one file

home-file-open = Import a Glaukopis file…
home-file-open-title = Import a Glaukopis file
# The kind of file, in the dialog that asks for one.
home-file-filter = Glaukopis document
home-file-save-title = Export the document as a file
home-file-saved = “{ $name }” was exported as a file
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = Export “{ $name }”
home-whence = Include sources and metadata
home-whence-export = Export
home-file-save-failed = The document could not be exported as a file
home-file-open-failed = The document file could not be imported
home-file-opened = “{ $name }” was made of the file
home-file-opened-added = “{ $name }” was made of the file. { $count ->
    [one] One work was
   *[other] { $count } works were
} added to your references.
home-file-problems = { $count ->
    [one] One work could not be brought in among your references. It is cited as it was in the file.
   *[other] { $count } works could not be brought in among your references. They are cited as they were in the file.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Cited works
home-file-references-about = Before “{ $name }” is made: you have these works among your references, but not as they are in the file.
home-file-in-file = In the file
home-file-same-id = Differs from your reference
home-file-merged = Among your references, merged into this one
home-file-what-to-do = Action
home-file-keep-library = Keep yours
home-file-take-file = Take the file’s
home-file-keep-both = Keep both
home-file-cite-library = Cite yours
home-file-add-another = Add the file’s as another work
home-file-same = { $count ->
    [one] One work is among your references as it is in the file.
   *[other] { $count } works are among your references as they are in the file.
}
home-file-added = { $count ->
    [one] One work is not among your references, and is added to them.
   *[other] { $count } works are not among your references, and are added to them.
}
home-file-make = Make the document

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Import an Org file…
home-org-open-title = Import an Org file
# The kind of file, in the dialog that asks for one.
home-org-filter = Org file
home-org-open-failed = The Org file could not be imported
# Said after an Org file was imported that cites works by keys that none of the references has.
home-org-loose = { $count ->
    [one] It has one loose citation.
   *[other] It has { $count } loose citations.
}
home-org-save-title = Choose the folder to export the document as Org in
# Asked where the folder has files of the same names; $files: project.org, references.bib.
home-org-replace-title = Replace { $files }?
home-org-replace-message = The folder has this already, and it will be lost.
home-org-replace = Replace
home-org-saved = “{ $name }” was exported as Org
home-org-save-failed = The document could not be exported as Org

## Changes of the home undone and done again
home-redo = Redo
# What was undone, as the message of the change said it.
home-undone = Undone: { $what }
home-undo-failed = That could not be undone

## What a change of the home says, with a way back
home-renamed = “{ $old }” is now called “{ $name }”
home-project-made = “{ $name }” was made
home-folder-made = The folder “{ $name }” was made
home-moved-many-to = { $count ->
    [one] { $count } thing was moved to { $folder }
   *[other] { $count } things were moved to { $folder }
}
home-moved-many-out = { $count ->
    [one] { $count } thing is in no folder now
   *[other] { $count } things are in no folder now
}
home-folder-deleted = The folder “{ $name }” was deleted; what was in it moved up
home-deleted-many = { $count ->
    [one] { $count } thing was deleted
   *[other] { $count } things were deleted
}
home-not-in-trash = The document is no longer in the trash.
home-folders-delete-title = { $count ->
    [one] Delete { $count } folder?
   *[other] Delete { $count } folders?
}
home-folders-delete-message = The folders and documents in them are kept: they move up to where the folders were.
home-folders-delete-confirm = Delete folders
home-delete-many-title = { $count ->
    [one] Delete { $count } document?
   *[other] Delete { $count } documents?
}
home-delete-many-message = The documents are moved to the trash of Glaukopis, from which they can be brought back. Your references are not touched.
home-delete-many-message-phone = The documents are moved to the trash of Glaukopis on your computers, from which they can be brought back.
home-delete-many-shared = The documents are moved to the trash of Glaukopis, from which they can be brought back. Those you share stay on the server and with the others.
home-delete-many-confirm = Delete documents

## The path over a side (stage 4 of the list, the path and the window as it was left)
# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Share…

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = Import a mind map…
home-mindmap-open-title = Import a mind map
home-mindmap-filter = Mind map (Freeplane, FreeMind, XMind)
home-mindmap-open-failed = The mind map could not be imported
home-menu-save-mindmap = Export as a mind map…
home-mindmap-save-title = Export the document as a mind map
home-mindmap-filter-freeplane = Freeplane and FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = “{ $name }” was exported as a mind map
home-mindmap-save-failed = The document could not be exported as a mind map
home-mindmap-not-a-map = “{ $name }” is not a mind map of Freeplane, FreeMind or XMind.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = Some of what the mind map holds has no place in a document, and was left out:
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = Some of what the document holds has no place in a mind map, and was left out:
home-mindmap-left-out-images = { $count ->
    [one] One image
   *[other] { $count } images
}
home-mindmap-left-out-pictures = { $count ->
    [one] One image in a text; its caption was kept
   *[other] { $count } images in texts; their captions were kept
}
home-mindmap-left-out-clouds = { $count ->
    [one] One cloud
   *[other] { $count } clouds
}
home-mindmap-left-out-summaries = { $count ->
    [one] One summary
   *[other] { $count } summaries
}
home-mindmap-left-out-boundaries = { $count ->
    [one] One boundary
   *[other] { $count } boundaries
}
home-mindmap-left-out-hyperlinks = { $count ->
    [one] One link to a web page or a file
   *[other] { $count } links to web pages or files
}
home-mindmap-left-out-icons = { $count ->
    [one] One icon or marker that Glaukopis does not know
   *[other] { $count } icons or markers that Glaukopis does not know
}
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = { $count ->
    [one] One attribute other than Kind, Time and Left out
   *[other] { $count } attributes other than Kind, Time and Left out
}
home-mindmap-left-out-labels = { $count ->
    [one] One label after the first, which became the part
   *[other] { $count } labels after the first, which became the part
}
home-mindmap-left-out-times = { $count ->
    [one] One time that could not be read
   *[other] { $count } times that could not be read
}
home-mindmap-left-out-associations = { $count ->
    [one] One association to a topic that is not there
   *[other] { $count } associations to topics that are not there
}
home-mindmap-left-out-references = { $count ->
    [one] One reference to an image, a table or a part, which has nothing to point to there
   *[other] { $count } references to images, tables or parts, which have nothing to point to there
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Favourites
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = Sort
home-sort-name = By name
home-sort-changed = By date changed
home-sort-a-z = A to Z
home-sort-z-a = Z to A
home-sort-newest = Newest first
home-sort-oldest = Oldest first
home-favourite-add = Add to favourites
home-favourite-remove = Remove from favourites

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = New window
home-open-window = Open in a new window

## A document, or elements of one, dropped on the row of another document or of one of its elements

# Asked before a whole document is moved into another. $name is the document dragged, $into the document it was dropped in.
home-into-title = Move “{ $name }” into “{ $into }”?
home-into-message = It becomes an element there, with all that stands under it, and is no longer a document of its own. The document goes to the trash, from which it can be brought back.
home-into-confirm = Move
# Said where a shared document was dragged into another: it is not moved.
home-into-shared-title = “{ $name }” cannot be moved into another document
home-into-shared-message = It is shared, and others write in it. Hold Ctrl while you drag to copy it.
# Said after it was done, with Undo. $name is a document or an element, $into a document.
home-moved-into = “{ $name }” was moved into “{ $into }”
home-copied-into = “{ $name }” was copied into “{ $into }”
home-moved-many-into = { $count } elements were moved into “{ $into }”
home-copied-many-into = { $count } elements were copied into “{ $into }”

## The Inbox: the folder that is always there, in which what comes from outside is put as documents

home-inbox = Inbox
# In the menu of the Inbox and of each folder in it, ticked on the one that receives what comes from outside.
home-receive-here = Receive here
# On the row of the folder that receives.
home-receives = Receives
# Said after elements were dropped on a folder, with Undo: each is a document of its own there.
home-document-of = “{ $name }” is a document in { $folder } now
home-documents-of = { $count } documents were made in { $folder }
# In the menu of a folder: files of this computer are made documents in it, text and images; any other file goes to Files.
home-add-files = Add files…
# The title of the system's dialog in which the files are chosen.
home-add-files-title = Add files
# In the menu of the Inbox: the notes of another program, each made a document.
home-import-notes = Import notes…
