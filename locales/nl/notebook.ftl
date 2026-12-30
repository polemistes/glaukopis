# Snippets, which was the notebook: what is collected outside all documents, each thing a snippet (record 0101).

## What is said of it, and of what arrives

notebook-title = Knipsels
# Said where what waits to be taken in could not be made documents.
notebook-unreadable = Wat is binnengekomen, kon niet worden gelezen
# Said under notebook-unreadable of a text written in the window Quick document, by an earlier version or a later one: no document is made of it, and it is tried again at the next start.
notebook-note-unreadable = Een snel document bevat iets wat deze versie van Glaukopis niet kan lezen. Het is bewaard, en er is niets in gewijzigd.
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = De knipsels zijn geschreven met een latere versie van Glaukopis. Werk Glaukopis bij om ze te openen.
notebook-redo = Opnieuw
notebook-name = Naam
notebook-write = Schrijf, of plak wat je hebt gevonden
# What came from outside has arrived: from the plugin for Firefox, the window a thing is written in by itself, a cut of the screen, a phone.
notebook-arrived = Toegevoegd aan de Inbox
notebook-arrived-from = Toegevoegd aan de Inbox: { $title }
notebook-arrived-many = { $count ->
    [one] Eén item toegevoegd aan de Inbox
   *[other] { $count } items toegevoegd aan de Inbox
}

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = { $name } openen
notebook-file-not-here = Het bestand staat niet op dit apparaat

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Sommige bestanden konden niet worden opgenomen

# Words selected in a file read in Glaukopis, or a part of a page marked, could not be made a document in the Inbox.
notebook-from-file-not-added = Kon niet aan de Inbox worden toegevoegd

## Sources

# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° Z
notebook-source-east = { $degrees }° O
notebook-source-west = { $degrees }° W

notebook-source-reference = Referentie
notebook-source-url = Adres
notebook-source-page-title = Titel
notebook-source-place = Plaats
notebook-source-words = Bron
notebook-source-file-name = Naam
notebook-source-file-changed = Laatst gewijzigd
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Genomen
notebook-source-file-where = Waar
notebook-source-element-project = Document
notebook-source-element = Element
notebook-source-copied = Gekopieerd

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Van
notebook-about = Over
# Of a web page: the day it was read.
notebook-source-read = Gelezen
# The way a snippet came: one of notebook-way-….
notebook-about-way = Via
# Of a snippet imported from another program: the program.
notebook-about-program = Programma
notebook-about-device = Apparaat
notebook-about-writer = Verzameld door
# Of a thing shared on a phone: the app it came from.
notebook-about-app = App
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = Venster
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title } ({ $program })
notebook-about-camera = Camera
# Of an image: its width and height in pixels.
notebook-about-pixels = Grootte
# Of a photograph: which way the camera was held.
notebook-about-turned = Gedraaid
notebook-about-caption = Bijschrift
notebook-way-written = Hier geschreven
notebook-way-pasted = Geplakt
notebook-way-file = Een bestand
notebook-way-selection = Selectie in Firefox
notebook-way-area = Deel van een pagina in Firefox
notebook-way-image = Afbeelding in Firefox
notebook-way-page = Pagina in Firefox
notebook-way-window = Snel document
notebook-way-shared = Gedeeld op een telefoon
notebook-way-camera = Camera van een telefoon
notebook-way-screen = Uit het scherm geknipt
notebook-way-read = In een bestand gelezen
notebook-way-import = Geïmporteerd

## Folders and tags (the folders are the boxes of the code: record 0159)

## The words read in pictures, and what is made of them

# Words read in the images of snippets, kept for finding.
notebook-read-text = De tekst lezen
notebook-reading = { $count ->
    [one] { $name } wordt gelezen…
   *[other] { $name } wordt gelezen ({ $done } van { $count })…
}
notebook-reading-stop = Stoppen
notebook-read-done = { $count ->
    [one] De tekst van de afbeelding is gelezen
   *[other] De tekst van { $count } afbeeldingen is gelezen
}
notebook-read-failed = De tekst van { $name } kon niet worden gelezen
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = Omzetten in tekst
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (tekst)
notebook-made-text-none = In deze afbeeldingen zijn geen woorden gelezen
notebook-make-pdf = Een PDF maken
notebook-making-pdf = { $count ->
    [one] Er wordt een PDF van { $name } gemaakt…
   *[other] Er wordt een PDF van { $name } gemaakt ({ $done } van { $count })…
}
notebook-pdf-made = { $count ->
    [one] Er is een PDF van één pagina gemaakt
   *[other] Er is een PDF van { $count } pagina's gemaakt
}
notebook-pdf-without-words = Er staan geen woorden onder de pagina's: Tesseract, dat ze leest, is niet geïnstalleerd.
notebook-pdf-failed-pages = { $count ->
    [one] De woorden van één pagina konden niet worden gelezen.
   *[other] De woorden van { $count } pagina's konden niet worden gelezen.
}
notebook-pdf-failed = Van { $name } kon geen PDF worden gemaakt

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Metagegevens verwijderen
notebook-without-details-nothing = Geen metagegevens om te verwijderen
notebook-without-details-failed = De metagegevens konden niet worden verwijderd

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are documents (notebook-import-done).
notebook-import-title = Notities importeren
notebook-import-folder = Een map…
notebook-import-file = Een bestand…
notebook-import-programs = Een map uit Obsidian, Joplin, Notion, Bear, Google Keep of OneNote, of met Markdown en tekst; een bestand uit Evernote (.enex) of OneNote (.one), of één Markdown-bestand.
notebook-import-choose-folder = Kies een map met notities
notebook-import-choose-file = Kies een bestand met notities
notebook-import-filter = Notities
notebook-import-kind = { $kind ->
    [obsidian] Notities uit Obsidian
    [joplin] Notities uit Joplin
    [notion] Notities uit Notion
    [bear] Notities uit Bear
    [evernote] Notities uit Evernote
    [keep] Notities uit Google Keep
    [onenote] Notities uit OneNote
   *[markdown] Markdown- en tekstbestanden
}
notebook-import-count = { $count ->
    [one] Eén notitie
   *[other] { $count } notities
}
notebook-import-files = { $count ->
    [0] geen afbeeldingen of bestanden
    [one] één afbeelding of bestand
   *[other] { $count } afbeeldingen en bestanden
}
notebook-import-none = Hier zijn geen notities gevonden.
notebook-import-to-know = Opmerkingen vooraf
notebook-import-unread = Dit kon niet als notities worden gelezen.
notebook-import-do = Importeren
notebook-import-reading = { $done } van { $count } gelezen: { $name }
# While a document is made of each note that was read.
notebook-import-making = De documenten worden gemaakt…
notebook-import-stop = Stoppen
notebook-import-done = { $count ->
    [one] Eén document geïmporteerd in { $folder }
   *[other] { $count } documenten geïmporteerd in { $folder }
}
notebook-import-nothing = Er is niets gevonden om te importeren
notebook-import-problems = { $count ->
    [one] Eén item kon niet worden gelezen: { $first }
   *[other] { $count } items konden niet worden gelezen: { $first }
}

## The files of what was taken in, put among the library's

notebook-pane-picture-not-moved = { $name } kon niet tussen de bestanden worden gezet

## The window in which a thing is written by itself, Quick document (record 0109): what is written goes to the Inbox as a document

# The title of the window.
notebook-note-window-title = Snel document
notebook-note-window-placeholder = Schrijf een snel document
notebook-note-window-send = Naar de Inbox
notebook-note-window-add-file = Een bestand toevoegen…
# A button in the row of the window: takes away everything written in it, so that it is empty. Undo brings it back.
notebook-note-window-clear = Leegmaken
notebook-note-window-not-sent = Het kon niet in de Inbox worden gezet
# Said in a window that stays when what was written in it is sent: the field is empty again.
notebook-note-window-sent = Naar de Inbox gestuurd

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [one] In Bestanden gezet
   *[other] { $count } bestanden in Bestanden gezet
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = { $name } kon niet in Bestanden worden gezet

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = Auteur
# When the page was published, as the page wrote it.
notebook-about-published = Gepubliceerd
# The name of the website.
notebook-about-site = Site
notebook-about-language = Taal
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = Adres van de woorden
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = Adres van de afbeelding

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-inbox = Pagina's naar de Inbox…
notebook-pages-title = Pagina's van ‘{ $name }’ naar de Inbox
# Under the title of the dialog.
notebook-pages-beside = Er wordt een document gemaakt, met een element voor elke pagina.
notebook-pages-range = Pagina's
notebook-pages-counting = De pagina's worden geteld…
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [one] Alle, één pagina
   *[other] Alle { $count } pagina's
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = Van
notebook-pages-to = tot en met
notebook-pages-resolution = Resolutie (dpi)
# Under the resolution.
notebook-pages-scans = Gescande pagina's houden hun oorspronkelijke afbeelding.
notebook-pages-go = Het document maken
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Er worden afbeeldingen van de pagina's van ‘{ $name }’ gemaakt…
notebook-pages-progress = Er worden afbeeldingen van de pagina's van ‘{ $name }’ gemaakt, pagina { $done } van { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Pagina { $number }
# The message when the document is made.
notebook-pages-made = { $count ->
    [one] Er is een document van één pagina gemaakt
   *[other] Er is een document van { $count } pagina's gemaakt
}
notebook-pages-left-out = { $count ->
    [one] Eén pagina kon niet worden getekend.
   *[other] { $count } pagina's konden niet worden getekend.
}
notebook-pages-failed = Van de pagina's van ‘{ $name }’ kon geen document worden gemaakt

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = Bewerken
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = De afbeelding is bewerkt

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = De afbeelding is in tweeën gesplitst

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = De pagina's splitsen…
notebook-split-pages-title = De pagina's van ‘{ $name }’ splitsen
notebook-split-pages-title-selected = De pagina's van de geselecteerde afbeeldingen splitsen
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = de geselecteerde afbeeldingen
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = { $split } van { $count } te splitsen
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [one] Eén niet zeker
   *[other] { $count } niet zeker
}
notebook-split-pages-not-sure = Niet zeker waar de vouw is
notebook-split-pages-alike = Dezelfde plaats voor alle
notebook-split-pages-order = Volgorde van de pagina's
notebook-split-pages-left-first = Linkerpagina eerst
notebook-split-pages-right-first = Rechterpagina eerst
notebook-split-pages-cut-away = Wegsnijden
notebook-split-pages-cut-none = Niets
notebook-split-pages-cut-little = Een beetje
notebook-split-pages-cut-more = Meer
notebook-split-pages-go = Splitsen
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = Deze afbeelding splitsen
notebook-split-pages-large = Groot tonen
notebook-split-pages-back = Terug naar alle afbeeldingen
notebook-split-pages-previous = De vorige afbeelding
notebook-split-pages-next = De volgende afbeelding
notebook-split-pages-images = De afbeeldingen
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = De vouwen in ‘{ $name }’ worden gezocht, afbeelding { $done } van { $count }
notebook-split-working = De pagina's van ‘{ $name }’ worden gesplitst, afbeelding { $done } van { $count }
notebook-split-failed = De pagina's van ‘{ $name }’ konden niet worden gesplitst
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name } (pagina's)
notebook-split-pages-stack = Pagina's
notebook-split-left-whole = { $count ->
    [one] Eén afbeelding kon niet worden gesplitst, en staat er in haar geheel in.
   *[other] { $count } afbeeldingen konden niet worden gesplitst, en staan er in hun geheel in.
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = Elke pagina rechtzetten

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = De afbeeldingen van ‘{ $name }’ worden bewerkt, afbeelding { $done } van { $count }
notebook-edit-all-failed = De afbeeldingen van ‘{ $name }’ konden niet worden bewerkt
notebook-edit-all-done = { $count ->
    [one] Eén afbeelding is bewerkt
   *[other] { $count } afbeeldingen zijn bewerkt
}
notebook-edit-all-left = { $count ->
    [one] Eén afbeelding kon niet worden bewerkt, en is zoals ze was.
   *[other] { $count } afbeeldingen konden niet worden bewerkt, en zijn zoals ze waren.
}

## Snippets converted into the Inbox, asked at the first start of a version that has no Snippets (`notebook/converting.ts`)

notebook-converting-title = Knipsels wordt de Inbox
# $count is how many snippets and stacks there are.
notebook-converting-message = { $count ->
    [one] Wat van buiten komt, is nu een document in de map Inbox. Van het ene item in Knipsels wordt daar een document gemaakt.
   *[other] Wat van buiten komt, is nu een document in de map Inbox. Van de { $count } knipsels en stapels in Knipsels worden daar documenten gemaakt: van een knipsel een document, van een stapel een document met zijn knipsels als elementen.
}
notebook-converting-not-kept = Hun tags, de beginteksten, de verbindingen tussen knipsels en waar ze op het werkvlak lagen, blijven niet bewaard. Elke tekst, afbeelding en bron wel.
notebook-converting-looking = Knipsels wordt gelezen
notebook-converting-waiting = Er wordt gewacht op je andere computers, zodat niets twee keer wordt omgezet
notebook-converting-go-on = Omzetten zonder te wachten
notebook-converting-going = Knipsels wordt omgezet: { $done } van { $count }
# Said after the converting, over a list of the names of the snippets and stacks that could not be made documents.
notebook-converting-failed-title = { $count ->
    [one] Eén item in Knipsels kon niet worden omgezet
   *[other] { $count } items in Knipsels konden niet worden omgezet
}
notebook-converting-failed-message = Knipsels blijft op deze computer zoals het was.
