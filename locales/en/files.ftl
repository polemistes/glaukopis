# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = Files
files-all = All files
files-file = File
files-unread = The files could not be read
files-count = { $count ->
    [one] { $count } file
   *[other] { $count } files
}
files-shown-of = { $shown } of { $count ->
    [one] { $count } file
   *[other] { $count } files
}
files-selected-of = { $selected } selected of { $count }
files-selected = { $count ->
    [one] { $count } file selected
   *[other] { $count } files selected
}

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = File type
files-kind-pdf = PDF
files-kind-picture = Image
files-kind-document = Text file
files-kind-font = Font
files-kind-other = Other file

## Taking in.

files-add = Add files…
files-add-title = Add files
files-add-folder = Add a folder…
files-add-folder-title = Add a folder
files-more = More ways to add
files-taking-in = { $count ->
    [one] Taking in a file…
   *[other] Taking in { $count } files and folders…
}
files-taking-in-progress = Taking in { $done } of { $count }: { $name }
files-taken-in = { $count ->
    [one] One file taken in
   *[other] { $count } files taken in
}
files-same = { $count } already there
files-folders-made = { $count ->
    [one] one folder made
   *[other] { $count } folders made
}
files-problems = { $count ->
    [one] one could not be read
   *[other] { $count } could not be read
}
files-taken-none = Nothing was taken in
files-take-in-failed = The files could not be taken in

## Empty, searched and filtered.

files-empty = No files yet
files-empty-text = Add files or a folder, or drop them here. Every type of file is kept, and a folder keeps the folders in it.
files-folder-empty = Nothing in this folder
files-folder-empty-text = Drop files here, or drag them here from another folder.
files-search = Search the files
files-search-in = Search in { $name }
files-search-clear = Clear search
files-nothing-found = Nothing found
files-nothing-found-text = No file has those words in its name, or in its reference.
files-nothing-passes = No file here passes the filters.
files-filters = Filter
files-filters-on = { $count ->
    [one] Filter: one is on
   *[other] Filter: { $count } are on
}
files-filter-kind = Type
files-filter-all = All types
files-filter-pdf = PDFs
files-filter-picture = Images
files-filter-document = Text files
files-filter-font = Fonts
files-filter-other = Other files
files-filter-unassigned = Unassigned only
files-filter-search-all = Search in all folders
# A row of a type over the folders, with no file of it.
files-type-empty = No files of this type
files-filter-clear = Clear the filters
files-sort = Sort
files-sort-name = By name
files-sort-reference = By reference
files-sort-added = By date added
files-sort-size = By size
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = A to Z
files-sort-z-a = Z to A
files-sort-newest = Newest first
files-sort-oldest = Oldest first
files-sort-largest = Largest first
files-sort-smallest = Smallest first
files-sort-pdfs-first = PDFs first
files-sort-others-first = Other files first

## The list.

files-no-reference = No reference
files-missing = missing
files-reveal = Show in the file manager
files-move = Move…
files-move-to = Move to
files-move-failed = The file could not be moved
files-at-top = Top level

## Folders.

files-folders = Folders
files-folders-hint = Folders keep the files in order: one place for each file. A folder that is added keeps the folders in it.
files-folder-new = New folder
files-folder-new-in = New folder in { $name }
files-folder-new-inside = New folder inside
files-folder-name = Name of the folder
files-folder-name-failed = The folder could not be named
files-folder-move-to = Move to
files-folder-to-top = To the top
files-folder-move-failed = The folder could not be moved
files-folder-expand = Open
files-folder-collapse = Close
files-folder-delete = Delete folder
files-folder-delete-title = Delete the folder “{ $name }”?
files-folder-delete-empty = The folder is empty.
files-folder-delete-subfolders = { $count ->
    [one] The folder contains one subfolder. What should happen to it?
   *[other] The folder contains { $count } subfolders. What should happen to these?
}
files-folder-move-up = Move up one level
files-folder-delete-all-under = Delete all folders under this one
files-folder-delete-files = { $count ->
    [one] The folder contains one file. What should happen to it?
   *[other] The folder contains { $count } files. What should happen to these?
}
files-folder-delete-files-under = { $count ->
    [one] The folder and the folders under it contain one file. What should happen to it?
   *[other] The folder and the folders under it contain { $count } files. What should happen to these?
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [one] One of them belongs to a reference, which would lose it.
   *[other] { $count } of them belong to references, which would lose them.
}
files-folder-files-to-parent = Place in parent folder
files-folder-files-delete = Delete
files-folder-delete-failed = The folder could not be deleted

## The pane of a file.

files-name = Name
files-references = References
files-unassigned = Unassigned: the file belongs to no reference.
files-assign = Assign to a reference…
files-assign-title = Assign “{ $name }” to a reference
files-assign-failed = The file could not be assigned
files-unassign = Take from “{ $name }”
files-unassign-failed = The file could not be taken from the reference
files-about = File details
files-size = File size
files-pages = Pages
# $text is one of the three below.
files-pdf-pages = { $count ->
    [one] { $count } page · { $text }
   *[other] { $count } pages · { $text }
}
files-pdf-has-text = has text
files-pdf-no-text = no text
# Shown as the pages of a PDF that could not be looked at; the reason is what the reading said.
files-pdf-unread = could not be read: { $reason }
files-pdf-some-text = { $count ->
    [one] one page without text
   *[other] { $count } pages without text
}
files-added = Added
files-origin = Came from
files-searchable = Make searchable…
files-read-into = Import the text as a map…
files-read-text = Read the text…
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = Copy without metadata
files-without-details-done = Kept as { $name }
files-without-details-nothing = No metadata to remove
files-without-details-failed = The metadata could not be removed
files-bring-in = Bring in as elements…
files-rename-failed = The file could not be renamed

## Removing.

files-remove = Remove
files-remove-title = Remove “{ $name }”?
files-remove-message = The file is deleted.
files-remove-message-assigned = { $count ->
    [one] The file belongs to { $names }, which loses it. It is deleted.
   *[other] The file belongs to { $count } references, { $names }, which lose it. It is deleted.
}
files-remove-many-title = Remove { $count } files?
files-remove-many-message = The files are deleted.
files-remove-many-assigned = { $count ->
    [one] One of them belongs to a reference, which loses it. They are deleted.
   *[other] { $count } of them belong to references, which lose them. They are deleted.
}
files-remove-failed = The file could not be removed
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = { $count ->
    [one] One folder is left empty by it.
   *[other] { $count } folders are left empty by it.
}
files-remove-with-folders = Remove, with the empty folders
files-remove-keep-folders = Remove, keep the folders
files-removing = Removing { $count } files…
files-removed = { $count ->
    [0] No file removed
    [one] One file removed
   *[other] { $count } files removed
}
files-removed-folders = { $count ->
    [one] one empty folder with them
   *[other] { $count } empty folders with them
}
# When references are deleted: their files go too, unless another reference has them.
files-remove-with-files = Delete with the files

## Choosing a reference.

files-choose-reference = Choose a reference
files-choose-search = Search by author, title or year
files-choose-references = References
files-choose-none = No reference has those words.
files-choose-empty = You have no references yet.
files-choose-more = … and { $count } more: search to find them
files-choose-files = Files
files-choose-files-search = Search by name, or by the work a file belongs to
files-choose-files-none = No matching files
files-choose-add = { $count ->
    [0] Add files
    [one] Add one file
   *[other] Add { $count } files
}
files-added-to = { $count ->
    [one] One file added to “{ $title }”
   *[other] { $count } files added to “{ $title }”
}
files-choose-new = New reference…
files-choose = Choose

## Nothing selected.

files-none-selected = No file selected
files-none-selected-text = Select a file to see its details.
# $name is the folder in view, or “All files”.
files-tally = { $name }: { $count ->
    [one] one file
   *[other] { $count } files
}, { $unassigned } without a reference

## The going-through: files given to their references.

files-go-through-head = Assign files to references…
files-go-through-chosen = { $count ->
    [one] Go through it…
   *[other] Go through these { $count }…
}
files-go-through-nothing = Every file here belongs to a reference
files-folder-go-through = Go through the unassigned files…
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = { $count ->
    [one] One file here belongs to no reference.
   *[other] { $count } files here belong to no reference.
}
files-unassigned-go = Go through them…
files-unassigned-hide = Hide this
files-going-title = Assign files to references
files-going-subtitle = { $count ->
    [one] One file
   *[other] { $count } files
}
files-going-finding = { $count ->
    [one] Finding out what the file is…
   *[other] Finding out what the { $count } files are…
}
files-going-progress = { $done } of { $count }: { $name }
files-going-finding-hint = Each file is read for an identifier and a title, its name is read, and its first page is compared with your references. What is found out is kept while the application is open.
files-going-stop = Stop
files-going-failed = What the files are could not be found out
files-going-all-certain = { $count ->
    [one] The one found for certain:
   *[other] All { $count } found for certain:
}
files-going-all-probable = { $count ->
    [one] The one found as probable:
   *[other] All { $count } found as probable:
}
files-going-all-new = { $count ->
    [one] The one new, from the services:
   *[other] All { $count } new, from the services:
}
files-going-all-nothing = { $count ->
    [one] The one with nothing found:
   *[other] The { $count } with nothing found:
}
files-going-this-new = New reference
files-going-show-all = Show all { $count }
files-going-what = Reference for { $name }
files-going-this = This one
files-going-other = Another…
files-going-new = New reference…
files-going-later = Later
files-going-certain = certain
files-going-probable = probable
files-going-which = Proposed reference
# $origin is where the description comes from: a service, or the file.
files-going-lookup = A new reference · from { $origin }
files-going-nothing = Nothing found
files-going-chosen = Chosen
files-going-made-here = Made here
files-going-none = None of the files could be gone through.
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [one] One file was not looked at. It stays as it is, for another time.
   *[other] { $count } files were not looked at. They stay as they are, for another time.
}
files-going-counts = { $assign } to assign, { $later } later
files-going-done = { $count ->
    [0] Nothing to give
    [one] Give one file to its reference
   *[other] Give { $count } files to their references
}
files-going-applying = Giving the files to their references…
files-going-source = The files
files-going-assigned = { $count ->
    [0] No file assigned
    [one] One file assigned
   *[other] { $count } files assigned
}
files-going-made = { $count ->
    [one] one new reference
   *[other] { $count } new references
}
files-going-later-count = { $count } left for later
files-going-undo = Undo
files-going-undone = { $count ->
    [0] No file taken back
    [one] One file taken back
   *[other] { $count } files taken back
}
files-going-undone-made = { $count ->
    [one] one new reference removed
   *[other] { $count } new references removed
}
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = { $count ->
    [one] Undo: one file given to its reference
   *[other] Undo: { $count } files given to their references
}

## Exporting.

files-export-folder-title = Choose the folder to export into
files-export-title = { $count ->
    [one] Export one file
   *[other] Export { $count } files
}
files-export-all-what = Every file is written into the folder you choose next, under the name of its reference, Author Year - Title, or its own where it has none; your folders become folders in it.
files-export-folder-what = The files of the folder are written into the one you choose next, under the names of their references, or their own where they have none; the folders under it become folders in it.
files-export-files-what = { $count ->
    [one] The file is written into the folder you choose next, under the name of its reference, or its own where it has none.
   *[other] The files are written into the folder you choose next, under the names of their references, or their own where they have none.
}
files-export-bib = With a references.bib
files-export-bib-hint = The works the files belong to, each naming its files where they are written, so that Zotero or JabRef reads the folder whole.
files-export-go = Choose the folder…
files-exporting = { $count ->
    [one] Exporting a file…
   *[other] Exporting { $count } files…
}
files-exporting-progress = Exporting { $done } of { $count }: { $name }
files-exported = { $count ->
    [0] No file exported
    [one] One file exported
   *[other] { $count } files exported
}
files-exported-folders = { $count ->
    [one] one folder
   *[other] { $count } folders
}
files-exported-bib = with a references.bib
files-exported-stopped = stopped with { $count } left
files-exported-show = Show
files-export-failed = The files could not be exported
files-reveal-failed = The folder could not be shown
files-export = Export…
files-export-chosen = Export these { $count }…
files-export-all = Export all files…

## A file shown in a side of the window (2026-10-26).

files-show = Add to a document's tabs…
files-open-elsewhere = Open in another program

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = View
files-rename = Rename
# The tooltip of the file's name at the head of its pane.
files-rename-hint = Press twice, or F2, to rename
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = Open in { $program }
files-open-with = Open with…
# The title of the window in which the program is chosen as a file.
files-open-with-title = Open “{ $name }” with
# What the window offers to choose, on macOS.
files-open-with-programs = Applications
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = Another program…
files-open-with-system = System default

# One place for files: images are files of the library (ADR 0070).
files-add-images = Add images…
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [one] “{ $name }” is among the files
   *[other] { $count } images are among the files
}

# One place for files, the view (ADR 0070).
files-view = View
files-as-list = List
files-as-grid = Thumbnails
files-size-small = Small
files-size-medium = Medium
files-size-large = Large
files-include-subfolders = Include subfolders
files-sort-kind = By type
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = Used in
files-used-figure = An image in { $project }
files-used-figures = An image in { $count } documents
files-used-font = A font in { $project }
files-used-fonts = A font in { $count } documents
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = A press profile in { $project }
files-used-profiles = A press profile in { $count } documents
files-used-nowhere = Not used yet
files-pixels-label = Resolution
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = Description
files-preview-none = No preview for this type of file
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = Made from
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
    [one] It is an image in a document, which will show nothing in its place.
   *[other] It is an image in { $count } documents, which will show nothing in its place.
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
    [one] A document is set in it, and will look otherwise where the font is not installed.
   *[other] { $count } documents are set in it, and will look otherwise where the font is not installed.
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
    [one] It is the profile of the press a document is exported for, which cannot be done without it.
   *[other] It is the profile of the press { $count } documents are exported for, which cannot be done without it.
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
    [one] Among them are images in a document, which will show nothing in their place.
   *[other] Among them are images in { $count } documents, which will show nothing in their place.
}
files-remove-many-used-font = { $count ->
    [one] A document is set in a font among them, and will look otherwise where the font is not installed.
   *[other] { $count } documents are set in fonts among them, and will look otherwise where the fonts are not installed.
}
files-remove-many-used-profile = { $count ->
    [one] Among them is the profile of the press a document is exported for, which cannot be done without it.
   *[other] Among them are profiles of the presses { $count } documents are exported for, which cannot be done without them.
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = Copies made from it

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = No document to add to
files-added-to-tabs = Added to the tabs of { $project }
files-already-in-tabs = Already in the tabs of { $project }
files-show-tabs = Show
files-name-by-reference = Name by the reference
files-name-by-references = Name by their references
files-named = { $count ->
    [one] One file named by its reference
   *[other] { $count } files named by their references
}
files-named-kept = { $count ->
    [one] One file of no reference kept its name
   *[other] { $count } files of no reference kept their names
}
files-named-none = The names were by their references already

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = Copy
files-copy-chosen = Copy these { $count }
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [one] Copy the image
   *[other] Copy the { $count } images
}
files-copied = { $count ->
    [one] Copied
   *[other] { $count } files copied
}
files-copy-failed = The file could not be copied

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = Make smaller…
files-smaller-title = Make “{ $name }” smaller
# Under the title of the dialog.
files-smaller-beside = A new file is made beside it.
files-smaller-resolution = Resolution (dpi)
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = Unchanged
# How good the JPEG of each image is made.
files-smaller-quality = Quality
files-smaller-high = High
files-smaller-medium = Medium
files-smaller-low = Low
files-smaller-colour = Colour
files-smaller-grey = Grey
files-smaller-black-white = Black and white
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = About { $before } → { $after }
files-smaller-trying = Trying…
files-smaller-no-images = It has no images.
files-smaller-none = Nothing would come out smaller.
files-smaller-go = Make smaller
# In the line at the foot of the window, while it is made.
files-smaller-working = Making “{ $name }” smaller…
files-smaller-progress = Making “{ $name }” smaller, image { $done } of { $count }
# The message when it is made: the size before, and the size after.
files-smaller-made = Made smaller: { $before } → { $after }
files-smaller-left = { $count ->
    [one] One image was left as it was
   *[other] { $count } images were left as they were
}
files-smaller-nothing = Nothing in “{ $name }” could be made smaller
files-smaller-failed = “{ $name }” could not be made smaller

## The reference of one file, and the services searched by title (record 0156).

files-find = Find its reference…
files-find-title = The reference of “{ $name }”
files-find-finding = Finding the reference…
files-find-read = Read in the file
files-find-read-title = Title
files-find-read-people = People
files-find-read-year = Year
files-find-read-number = Number
files-find-read-nothing = Nothing could be read in it.
files-find-proposals = Proposals
files-find-words = Search for
files-find-search = Search
files-find-stop = Stop
files-find-this = This one
files-find-other = Another reference…
files-find-new = New reference
files-find-given = Given to { $reference }
files-find-failed = The reference could not be found
files-find-give-failed = The file could not be given to the reference
files-proposed-searched = A new reference · from { $source }, by its title
files-proposed-words = A new reference · from { $source }, by the words searched
files-proposed-sent = Searched for: { $words }
files-going-search-titles = Search by title where no number is found
files-going-searching = Searching by title…
## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = Unclutter file…
# The same, for several PDFs at once.
files-unclutter-many = Unclutter files…
files-without-title = A copy of “{ $name }” without…
# Under the title of the window.
files-without-beside = A new file is made beside it.
files-without-reading = Reading…
files-without-nothing = It holds nothing that can be taken out.
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = Comments and markings
files-without-kind-repeated = Repeated images
files-without-kind-links = Links
files-without-kind-bookmarks = Bookmarks
files-without-kind-attached = Attached files
files-without-kind-forms = Forms
files-without-kind-scripts = Scripts
files-without-kind-thumbnails = Thumbnails
files-without-kind-about = Metadata
files-without-kind-programs = Application data
files-without-kind-unseen = Hidden text layer
# How many of each kind there are.
files-without-count-comments = { $count ->
    [one] 1 comment
   *[other] { $count } comments
}
files-without-count-links = { $count ->
    [one] 1 link
   *[other] { $count } links
}
files-without-count-bookmarks = { $count ->
    [one] 1 bookmark
   *[other] { $count } bookmarks
}
files-without-count-attached = { $count ->
    [one] 1 file
   *[other] { $count } files
}
files-without-count-forms = { $count ->
    [one] 1 field
   *[other] { $count } fields
}
files-without-count-scripts = { $count ->
    [one] 1 script
   *[other] { $count } scripts
}
files-without-count-thumbnails = { $count ->
    [one] on 1 page
   *[other] on { $count } pages
}
files-without-count-programs = { $count ->
    [one] in 1 place
   *[other] in { $count } places
}
files-without-count-unseen = { $count ->
    [one] on 1 page
   *[other] on { $count } pages
}
# Of a picture repeated: on how many pages it is drawn.
files-without-on-pages = { $count ->
    [one] on 1 page
   *[other] on { $count } pages
}
# What stands for a picture repeated: its size in pixels.
files-without-picture-alt = An image of { $width } × { $height }
files-without-signed = The PDF is signed; the copy is not.
files-without-filled = Filled-in values are removed with the forms.
# What the copy comes to: the size now, and the size after.
files-without-comes-to = About { $before } → { $after }
files-without-go = Make the copy
# In the line at the foot of the window, while it is made.
files-without-working = Making a copy of “{ $name }”…
files-without-progress = Making a copy of “{ $name }”, page { $done } of { $count }
# The message when it is made: the size before, and the size after.
files-without-made = Made a copy: { $before } → { $after }
files-without-failed = No copy of “{ $name }” could be made

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = Each new file is made beside its PDF. None is removed.
files-many-stop = Stop
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = Stopped after { $done } of { $count }
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [one] 1 file could not be read
   *[other] { $count } files could not be read
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [one] The file made was removed
   *[other] The { $count } files made were removed
}
files-many-undo-failed = The files made could not be removed
files-smaller-many-title = Make { $count } PDFs smaller
# While what each comes to is found, one file after another.
files-smaller-many-trying = Trying { $done } of { $count }: { $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → about { $after }
files-smaller-many-no-images = No images
files-smaller-many-not-tried = Not tried
# A fold of the list: the files that would be less than a tenth smaller.
files-smaller-many-little = { $count ->
    [one] 1 file with little to gain
   *[other] { $count } files with little to gain
}
# Under the list: the files ticked, what they are together, and about what they come to.
files-smaller-many-sum = { $count ->
    [one] 1 file, { $before } → about { $after }
   *[other] { $count } files, { $before } → about { $after }
}
files-smaller-many-go = Make smaller ({ $count })
files-smaller-many-unread = What the files come to could not be found
# In the line at the foot of the window, while they are made.
files-smaller-many-working = Making { $count } PDFs smaller…
files-smaller-many-progress = Making smaller, { $done } of { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [one] 1 file made smaller: { $before } → { $after }
   *[other] { $count } files made smaller: { $before } → { $after }
}
files-smaller-many-left = { $count ->
    [one] 1 was no smaller and got no new file
   *[other] { $count } were no smaller and got no new file
}
files-smaller-many-not-made = { $count ->
    [one] 1 could not be made smaller
   *[other] { $count } could not be made smaller
}
files-smaller-many-nothing = Nothing could be made smaller
files-smaller-many-failed = The files could not be made smaller
files-without-many-title = Copies of { $count } PDFs without…
# While what each file holds is read, one file after another.
files-without-many-reading = Reading { $done } of { $count }: { $name }
# After how many of a kind there are, over many files: in how many files.
files-without-in-files = { $count ->
    [one] in 1 file
   *[other] in { $count } files
}
# Under the pictures repeated, where more files have them than are shown.
files-without-many-more = { $count ->
    [one] 1 more file
   *[other] { $count } more files
}
files-without-many-signed = { $count ->
    [one] 1 file is signed; its copy is not.
   *[other] { $count } files are signed; their copies are not.
}
files-without-many-filled = { $count ->
    [one] What was filled in goes with the form, in 1 file.
   *[other] What was filled in goes with the form, in { $count } files.
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [one] 1 file, { $before } → about { $after }
   *[other] { $count } files, { $before } → about { $after }
}
files-without-many-go = Make the copies ({ $count })
files-without-many-unread = What the files hold could not be read
# In the line at the foot of the window, while they are made.
files-without-many-working = Making { $count } copies…
files-without-many-progress = Making a copy, { $done } of { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [one] 1 copy made: { $before } → { $after }
   *[other] { $count } copies made: { $before } → { $after }
}
files-without-many-not-made = { $count ->
    [one] 1 copy could not be made
   *[other] { $count } copies could not be made
}
files-without-many-nothing = No copy could be made
files-without-many-failed = The copies could not be made

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = Folder
files-column-name = File name
files-column-size = Size
files-column-reference = Reference
files-column-added = Date added
files-column-kind = Type
files-columns = Columns
files-sort-folder = By folder

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = Show items
files-thing-hide = Hide items
files-thing-show-page = Show on page
files-thing-page = Page { $page }
files-thing-more = { $count ->
    [one] and 1 more
   *[other] and { $count } more
}
files-thing-none = Nothing of it could be read.
files-thing-untitled = No name
files-thing-empty = Empty
# The kinds of comments and markings.
files-thing-note = Note
files-thing-highlight = Highlight
files-thing-underline = Underlined
files-thing-struckOut = Struck out
files-thing-text = Text on the page
files-thing-line = Line
files-thing-shape = Shape
files-thing-drawing = Drawing
files-thing-stamp = Stamp
files-thing-marking = Marking
# Where a link leads.
files-thing-to-page = To page { $page }
files-thing-to-named = To “{ $name }” in the file
files-thing-to-file = To the file { $name }
files-thing-to-nowhere = Unknown target
# Where a script runs.
files-thing-runs-opening = When the file opens
files-thing-runs-name = By the name “{ $name }”
files-thing-runs-field = At the field “{ $name }”
files-thing-runs-page = When page { $page } opens or closes
files-thing-runs-marking = At a marking on page { $page }
files-thing-runs-document = When the file is closed, saved or printed
files-thing-runs-other = Elsewhere in the file
