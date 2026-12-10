# Snippets, which was the notebook: what is collected outside all documents, each thing a snippet (record 0101).

## The place in the row, and the page

notebook-title = Snippets
notebook-notes = Snippets
notebook-note = Snippet
notebook-search = Search the snippets
notebook-search-clear = Clear the search
notebook-new-note = New snippet
notebook-add-files = Add files…
notebook-add-files-title = Add files to Snippets
notebook-empty = No snippets yet
    .text = Collect here whatever turns up, outside all documents: words, images and files, each a snippet that keeps where it came from.
notebook-unreadable = The snippets could not be read
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = The snippets were written by a later version of Glaukopis. Update Glaukopis to open them.
# Shown in place of the snippets the first time they are opened in this version, while a round of the synchronization is waited for, so that they are made into elements from what the other computers wrote.
notebook-waiting = Waiting for your other computers
notebook-waiting-open = Open without waiting
notebook-nothing-found = No snippets found
notebook-empty-note = Empty snippet
# What a stack is called that has no name.
notebook-stack = Stack
notebook-resize-list = Width of the list of snippets
notebook-choose = Choose a snippet, or make a new one
notebook-selected = { $count } snippets selected
notebook-deleted = { $count ->
    [one] Snippet deleted
   *[other] { $count } snippets deleted
}
notebook-redo = Redo
notebook-name = Name
notebook-write = Write, or paste what you have found
notebook-went-text = text
notebook-went-quotation = quotation
notebook-went-figure = image
notebook-went-reference = reference
notebook-went-file = file
notebook-went-element = element
# How a folder is shown: as its surface, or as a list.
notebook-shown-as = Shown as
notebook-surface = Surface
notebook-list = List
notebook-close-note = Close the snippet
notebook-resize-note = Width of the snippet
notebook-box-empty = No snippets in this folder
# What came from outside has arrived: from the plugin for Firefox, the window a thing is written in by itself, a cut of the screen, a phone.
notebook-arrived = Added to the Inbox
notebook-arrived-from = Added to the Inbox: { $title }
notebook-arrived-many = { $count ->
    [one] One thing added to the Inbox
   *[other] { $count } things added to the Inbox
}

## A snippet and its text

# The first folder of Snippets, named so in the copy of Snippets written as Org until it is given a name.
notebook-org-first-box = Unsorted

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Open { $name }
notebook-file-not-here = The file is not on this device

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Some files could not be taken in

# Words selected in a file read in Glaukopis, or a part of a page marked, sent to Snippets as a new snippet.
notebook-from-file-added = Added to Snippets
notebook-from-file-not-added = Could not be added to Snippets

# A picture pasted or dropped into the text of a snippet, which holds text only, made a snippet of its own beside it.
notebook-picture-beside = The picture is a snippet of its own

## Sources

notebook-source-none = No source
# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° E
notebook-source-west = { $degrees }° W

notebook-sources = Sources
notebook-source = Source
notebook-source-sort = What it is
notebook-source-web = Web page
notebook-source-reference = Reference
notebook-source-other = Other
notebook-source-url = Address
notebook-source-page-title = Title
notebook-source-choose-reference = Choose a reference…
notebook-source-place = Place
notebook-source-words = Where it came from
notebook-source-file-name = Name
notebook-source-file-changed = Last changed
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Taken
notebook-source-file-where = Where
notebook-source-make-reference = Make a reference
notebook-source-in-library = In the library:
notebook-source-passages = Taken from it
notebook-source-changed = Changed since it was taken. It read:
notebook-source-bring-back = Bring back
notebook-source-own-words = My own words
# A source that is an element of another document, which this was copied from (record 0142).
notebook-source-element-line = { $name }, in { $project }
notebook-source-element-project = Document
notebook-source-element = Element
notebook-source-copied = Copied

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = From
notebook-about = About
notebook-source-add = Add a source
# Of a web page: the day it was read.
notebook-source-read = Read
notebook-about-made = Collected
# The way a snippet came: one of notebook-way-….
notebook-about-way = Came
# Of a snippet imported from another program: the program.
notebook-about-program = Program
notebook-about-device = Device
notebook-about-writer = Collected by
# Of a thing shared on a phone: the app it came from.
notebook-about-app = App
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = Window
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title } ({ $program })
notebook-about-camera = Camera
# Of an image: its width and height in pixels.
notebook-about-pixels = Size
# Of a photograph: which way the camera was held.
notebook-about-turned = Turned
notebook-about-caption = Caption
notebook-way-written = Written here
notebook-way-pasted = Pasted
notebook-way-file = A file
notebook-way-selection = Selection in Firefox
notebook-way-area = Part of a page in Firefox
notebook-way-image = Image in Firefox
notebook-way-page = Page in Firefox
notebook-way-window = Window of a snippet
notebook-way-shared = Shared on a phone
notebook-way-camera = Camera of a phone
notebook-way-screen = Cut from the screen
notebook-way-read = Read in a file
notebook-way-import = Imported

## Folders and tags (the folders are the boxes of the code: record 0159)

notebook-all-notes = All snippets
notebook-boxes = Folders
# The first folder, where everything lands, until it is given a name.
notebook-box-unsorted = Unsorted
notebook-box-new = New folder
notebook-box-name = Name of the folder
notebook-box-receives = Receive snippets here
# On the row of the folder that receives what comes from outside (a snippet from the plugin, a cut of the screen, what a phone shares): one word beside its name, which marks it as that folder.
notebook-box-receiving = Receives
notebook-box-delete-title = Delete { $name }?
notebook-box-delete-message = { $count ->
    [one] The snippet in it goes to { $first }.
   *[other] The { $count } snippets in it go to { $first }.
}
notebook-move-to = Move to
notebook-tags = Tags
notebook-tag-name = Name of the tag
notebook-tag-remove = Remove from all snippets
notebook-tag-remove-title = Remove { $tag } from all snippets?
notebook-tag-remove-message = { $count ->
    [one] One snippet has it.
   *[other] { $count } snippets have it.
}
notebook-tag-merge-title = Rename { $from } to { $to }?
notebook-tag-merge-message = { $from } and { $to } will be one tag.
notebook-tags-off = Show all, whatever their tags
# The field under the name of a snippet, where a tag is added.
notebook-tag-add = Add a tag
notebook-tag-take-away = Remove { $tag }
# The button beside a tag in the filter, which opens its menu.
notebook-tag-menu = More for { $tag }
notebook-tags-offered = Tags
notebook-join = Join
notebook-joined = { $count } snippets joined

## The surface

notebook-surface-new-note-here = New snippet here

## Stacks (docs/plans/snippets-and-stacks.md, stage 2)

# The command that makes one stack of the snippets and stacks selected; notebook-stack is the name of a stack that has none.
notebook-make-stack = Stack
notebook-take-apart = Take apart
notebook-take-out = Take out of the stack
notebook-stack-fold = Fold
notebook-stack-unfold = Unfold
notebook-stack-menu = Menu
notebook-stack-count = { $count ->
    [one] One snippet
   *[other] { $count } snippets
}
notebook-stack-deleted = { $count ->
    [one] Stack deleted
   *[other] { $count } stacks deleted
}
# Snippets and stacks deleted together.
notebook-deleted-together = { $count } snippets and stacks deleted
# A snippet in a list that is searched or filtered, which lies in a stack.
notebook-in-stack = In { $name }
# A stack shown at the right: the stacks it lies in, and its folder.
notebook-stack-path = Where the stack lies
notebook-stack-name = Name of the stack
notebook-stack-empty = Nothing in this stack

## Finding, and starting texts

# How the list of snippets is sorted, in a menu at a button beside the filters: what it is sorted by, then which way.
notebook-sort = Sort
notebook-sort-made = By date collected
notebook-sort-name = By name
notebook-sort-newest = Newest first
notebook-sort-oldest = Oldest first
notebook-sort-a-z = A to Z
notebook-sort-z-a = Z to A

# The filters of the list, in a window at a button beside the field that finds.
notebook-filters = Filter
notebook-filters-on = { $count ->
    [one] Filter: { $count } on
   *[other] Filter: { $count } on
}
notebook-filter-kind = Type
notebook-filter-kind-all = All
notebook-filter-text = Text
notebook-filter-image = Image
notebook-filter-link = A link to another snippet
notebook-filter-collected = Collected
notebook-filter-from = From
notebook-filter-to = To
notebook-filter-came = From
notebook-filter-web = A web page
notebook-filter-reference = A reference
notebook-filter-file-source = A file
notebook-filter-other = Other
notebook-filter-no-source = No source
notebook-filter-unseen = Not looked at
notebook-filter-clear = Clear the filters
notebook-nothing-passes = No snippet in view passes the filters.
# A snippet taken in that has not been looked at: the dot before its name.
notebook-unseen = Not looked at
# Words read in the images of snippets, kept for finding.
notebook-read-text = Read the text
notebook-read-again = Read again
notebook-text-read = Text read
notebook-reading = { $count ->
    [one] Reading { $name }…
   *[other] Reading { $name } ({ $done } of { $count })…
}
notebook-reading-stop = Stop
notebook-read-done = { $count ->
    [one] The text of the image is read
   *[other] The text of { $count } images is read
}
notebook-read-failed = The text of { $name } could not be read
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = Make text of it
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (text)
notebook-made-text = { $count ->
    [one] A text snippet is made
   *[other] { $count } text snippets are made
}
notebook-made-text-none = No words were read in these images
notebook-make-pdf = Make a PDF
notebook-making-pdf = { $count ->
    [one] Making a PDF of { $name }…
   *[other] Making a PDF of { $name } ({ $done } of { $count })…
}
notebook-pdf-made = { $count ->
    [one] A PDF of one page is made
   *[other] A PDF of { $count } pages is made
}
notebook-pdf-without-words = It has no words under its pages: Tesseract, which reads them, is not installed.
notebook-pdf-failed-pages = { $count ->
    [one] The words of one page could not be read.
   *[other] The words of { $count } pages could not be read.
}
notebook-pdf-left-out = { $count ->
    [one] One snippet could not be made a page.
   *[other] { $count } snippets could not be made pages.
}
notebook-pdf-failed = No PDF could be made of { $name }

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Without its details
notebook-without-details-done = The snippet shows { $name }
notebook-without-details-nothing = The file says nothing of itself to take out
notebook-without-details-failed = The copy without its details could not be made
# Starting texts: a new snippet that begins with lines given.
notebook-new-note-from = New snippet from a starting text
# In the menu of the + of Snippets: a part of the screen cut as an image snippet (record 0164).
notebook-starts = Starting texts…
notebook-starts-title = Starting texts
notebook-start-new = New
notebook-start-unnamed = Unnamed
notebook-start-name = Name
notebook-start-lines = Lines
notebook-start-kind = Its lines are
notebook-start-up = Move up
notebook-start-down = Move down
notebook-start-none = No starting texts yet.
notebook-start-delete-title = Delete { $name }?
notebook-start-delete-message = The snippets begun from it stay as they are.

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are snippets (notebook-import-done).
notebook-import = Import notes…
notebook-import-title = Import notes
notebook-import-folder = A folder…
notebook-import-file = A file…
notebook-import-programs = A folder from Obsidian, Joplin, Notion, Bear, Google Keep or OneNote, or of Markdown and text; a file from Evernote (.enex) or OneNote (.one), or one Markdown file.
notebook-import-choose-folder = Choose a folder of notes
notebook-import-choose-file = Choose a file of notes
notebook-import-filter = Notes
notebook-import-kind = { $kind ->
    [obsidian] Notes from Obsidian
    [joplin] Notes from Joplin
    [notion] Notes from Notion
    [bear] Notes from Bear
    [evernote] Notes from Evernote
    [keep] Notes from Google Keep
    [onenote] Notes from OneNote
   *[markdown] Markdown and text files
}
notebook-import-count = { $count ->
    [one] One note
   *[other] { $count } notes
}
notebook-import-files = { $count ->
    [0] no pictures or files
    [one] one picture or file
   *[other] { $count } pictures and files
}
notebook-import-none = No notes were found here.
notebook-import-to-know = To know
notebook-import-unread = This could not be read as notes.
notebook-import-do = Import
notebook-import-reading = Reading { $done } of { $count }: { $name }
notebook-import-stop = Stop
notebook-import-done = { $count ->
    [one] One snippet imported into { $box }
   *[other] { $count } snippets imported into { $box }
}
notebook-import-nothing = Nothing was found to import
notebook-import-problems = { $count ->
    [one] One thing could not be read: { $first }
   *[other] { $count } things could not be read: { $first }
}

## The list in the document pane, and what goes into a text

notebook-between = Between the sides and the snippets
notebook-pane-find = Find a snippet
notebook-pane-open = Open Snippets
notebook-pane-unread = The snippets could not be read
notebook-pane-empty = No snippets yet
notebook-pane-nothing-found = No snippet holds these words
notebook-pane-drag = Drag a snippet or a stack among the elements, or into a text.
notebook-pane-put-into-text = Put into the text
# A text snippet put into the text as paragraphs of the kind Quotation, with the citation of its sources.
notebook-pane-put-quotation = Put in as a quotation
notebook-pane-open-note = Open in Snippets
notebook-pane-a-picture = An image
# A source made a reference of the library, as what was taken from it went into a text.
notebook-pane-reference-made = Added to the library: { $title }
notebook-pane-reference-not-made = { $source } could not be added to the library
notebook-pane-picture-not-moved = { $name } could not be put among the library's files
notebook-pane-file-not-into-text = A file does not go into a text
notebook-pane-not-into-text = The snippet could not be put into the text
notebook-pane-not-into-map = The snippets could not be put into the map
notebook-into-snippets-failed = The elements could not be put into Snippets

## The window in which a thing is written by itself, Quick document (record 0109): what is written goes to the Inbox as a document

notebook-note-window-placeholder = Write a quick document
notebook-note-window-send = To the Inbox
notebook-note-window-add-file = Add a file…
# A button in the row of the window: takes away everything written in it, so that it is empty. Undo brings it back.
notebook-note-window-clear = Clear
notebook-note-window-not-sent = It could not be put in the Inbox
# Said in a window that stays when what was written in it is sent: the field is empty again.
notebook-note-window-sent = Sent to the Inbox

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [one] Put in Files
   *[other] { $count } files put in Files
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = { $name } could not be put in Files

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = Author
# When the page was published, as the page wrote it.
notebook-about-published = Published
# The name of the website.
notebook-about-site = Site
notebook-about-language = Language
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = Address of the words
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = Address of the image

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-snippets = Pages to Snippets…
notebook-pages-title = Pages of “{ $name }” to Snippets
# Under the title of the dialog.
notebook-pages-beside = A stack is made, a snippet to each page.
notebook-pages-range = Pages
notebook-pages-counting = Counting the pages…
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [one] All, one page
   *[other] All { $count } pages
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = From
notebook-pages-to = to
notebook-pages-resolution = Resolution, in dots to the inch
# Under the resolution.
notebook-pages-scans = A page that is a scan keeps the image it is.
notebook-pages-go = Make the stack
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Making pictures of the pages of “{ $name }”…
notebook-pages-progress = Making pictures of the pages of “{ $name }”, page { $done } of { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Page { $number }
# The message when the stack is made.
notebook-pages-made = { $count ->
    [one] A stack of one page is made
   *[other] A stack of { $count } pages is made
}
notebook-pages-left-out = { $count ->
    [one] One page could not be drawn.
   *[other] { $count } pages could not be drawn.
}
notebook-pages-failed = The pages of “{ $name }” could not be made a stack

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = Edit
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = The image is edited

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = The image is split in two

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = Split the pages…
notebook-split-pages-title = Split the pages of “{ $name }”
notebook-split-pages-title-selected = Split the pages of the images selected
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = the images selected
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = { $split } of { $count } to be split
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [one] One not sure
   *[other] { $count } not sure
}
notebook-split-pages-not-sure = Not sure where the fold is
notebook-split-pages-alike = Same place for all
notebook-split-pages-order = Order of the pages
notebook-split-pages-left-first = Left page first
notebook-split-pages-right-first = Right page first
notebook-split-pages-cut-away = Cut away
notebook-split-pages-cut-none = None
notebook-split-pages-cut-little = A little
notebook-split-pages-cut-more = More
notebook-split-pages-go = Split
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = Split this image
notebook-split-pages-large = Show large
notebook-split-pages-back = Back to all the images
notebook-split-pages-previous = The image before
notebook-split-pages-next = The image after
notebook-split-pages-images = The images
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = Looking for the folds in “{ $name }”, image { $done } of { $count }
notebook-split-working = Splitting the pages of “{ $name }”, image { $done } of { $count }
notebook-split-failed = The pages of “{ $name }” could not be split
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name } (pages)
notebook-split-pages-stack = Pages
notebook-split-made = { $count ->
    [one] A stack of one page is made
   *[other] A stack of { $count } pages is made
}
notebook-split-left-whole = { $count ->
    [one] One image could not be split, and lies in it whole.
   *[other] { $count } images could not be split, and lie in it whole.
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = Straighten each page

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = Editing the images of “{ $name }”, image { $done } of { $count }
notebook-edit-all-failed = The images of “{ $name }” could not be edited
notebook-edit-all-done = { $count ->
    [one] One image is edited
   *[other] { $count } images are edited
}
notebook-edit-all-left = { $count ->
    [one] One image could not be edited, and is as it was.
   *[other] { $count } images could not be edited, and are as they were.
}
# In the menu of what is chosen on the surface of Snippets: it lies there no more, and is kept where it was.
notebook-remove-from-surface = Remove from surface
# In the middle of the surface of Snippets where nothing lies on it.
notebook-surface-empty = Drag snippets and stacks here from the list.
# A stack shown at the right of the page, as a stack, as text or as a diagram.
notebook-stack-as-stack = Stack
notebook-stack-as-text = Text
notebook-stack-as-diagram = Diagram

## Snippets converted into the Inbox, asked at the first start of a version that has no Snippets (`notebook/converting.ts`)

notebook-converting-title = Snippets becomes the Inbox
# $count is how many snippets and stacks there are.
notebook-converting-message = { $count ->
    [one] What comes from outside is a document now, in the folder Inbox. The one thing in Snippets is made a document there.
   *[other] What comes from outside is a document now, in the folder Inbox. The { $count } snippets and stacks in Snippets are made documents there: a snippet a document, a stack a document with its snippets as elements.
}
notebook-converting-not-kept = Their tags, the starting texts, the associations between snippets and where they lay on the surface are not kept. Every text, picture and source is.
notebook-converting-looking = Reading Snippets
notebook-converting-waiting = Waiting for your other computers, so that nothing is converted twice
notebook-converting-go-on = Convert without waiting
notebook-converting-going = Converting Snippets: { $done } of { $count }
