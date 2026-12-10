# Snippets, which was the notebook: what is collected outside all projects, each thing a snippet (record 0101).

## The place in the row, and the page

notebook-title = Snuttar
notebook-add-files = Legg til filer …
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Snuttane er skrivne av ein nyare versjon av Glaukopis. Oppdater Glaukopis for å opne dei.
notebook-redo = Gjer om
notebook-name = Namn
notebook-write = Skriv, eller lim inn det du har funne

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Opne { $name }
notebook-file-not-here = Fila er ikkje på denne eininga

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Nokre filer kunne ikkje takast inn

# Words selected in a file read in Glaukopis, or a part of a page marked, sent to Snippets as a new snippet.
notebook-from-file-added = Lagt i Snuttar
notebook-from-file-not-added = Kunne ikkje leggjast i Snuttar

## Sources

notebook-source-none = Inga kjelde
# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° Ø
notebook-source-west = { $degrees }° V

notebook-sources = Kjelder
notebook-source-reference = Referanse
notebook-source-url = Adresse
notebook-source-page-title = Tittel
notebook-source-place = Stad
notebook-source-words = Kvar det kom frå
notebook-source-file-name = Namn
notebook-source-file-changed = Sist endra
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Teke
notebook-source-file-where = Kvar
# A source that is an element of another project, which this was copied from (record 0142).
notebook-source-element-line = { $name }, i { $project }
notebook-source-element-project = Prosjekt
notebook-source-element = Element
notebook-source-copied = Kopiert

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Frå
notebook-about = Om
# Of a web page: the day it was read.
notebook-source-read = Lese
# The way a snippet came: one of notebook-way-….
notebook-about-way = Kom
# Of a snippet imported from another program: the program.
notebook-about-program = Program
notebook-about-device = Eining
notebook-about-writer = Samla av
# Of a thing shared on a phone: the app it came from.
notebook-about-app = App
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = Vindauge
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title } ({ $program })
notebook-about-camera = Kamera
# Of an image: its width and height in pixels.
notebook-about-pixels = Storleik
# Of a photograph: which way the camera was held.
notebook-about-turned = Snudd
notebook-about-caption = Bilettekst
notebook-way-written = Skrive her
notebook-way-pasted = Lima inn
notebook-way-file = Ei fil
notebook-way-selection = Utval i Firefox
notebook-way-area = Del av ei side i Firefox
notebook-way-image = Bilete i Firefox
notebook-way-page = Side i Firefox
notebook-way-shared = Delt på ein telefon
notebook-way-camera = Kamera på ein telefon
notebook-way-screen = Klipt ut frå skjermen
notebook-way-read = Lese i ei fil
notebook-way-import = Importert

## Folders and tags (the folders are the boxes of the code: record 0159)

# The first folder, where everything lands, until it is given a name.
notebook-box-unsorted = Usortert
# The field under the name of a snippet, where a tag is added.
notebook-tag-add = Legg til ein merkelapp
notebook-tag-take-away = Fjern { $tag }
notebook-tags-offered = Merkelappar

## Finding, and starting texts

# Words read in the images of snippets, kept for finding.
notebook-read-text = Les teksten
notebook-reading = { $count ->
    [one] Les { $name } …
   *[other] Les { $name } ({ $done } av { $count }) …
}
notebook-reading-stop = Stopp
notebook-read-done = { $count ->
    [one] Teksten i biletet er lesen
   *[other] Teksten i { $count } bilete er lesen
}
notebook-read-failed = Teksten i { $name } kunne ikkje lesast
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = Lag tekst av det
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (tekst)
notebook-made-text-none = Det vart ikkje lese nokre ord i desse bileta
notebook-make-pdf = Lag ein PDF
notebook-making-pdf = { $count ->
    [one] Lagar ein PDF av { $name } …
   *[other] Lagar ein PDF av { $name } ({ $done } av { $count }) …
}
notebook-pdf-made = { $count ->
    [one] Ein PDF på éi side er laga
   *[other] Ein PDF på { $count } sider er laga
}
notebook-pdf-without-words = Den har ingen ord under sidene: Tesseract, som les dei, er ikkje installert.
notebook-pdf-failed-pages = { $count ->
    [one] Orda på éi side kunne ikkje lesast.
   *[other] Orda på { $count } sider kunne ikkje lesast.
}
notebook-pdf-failed = Det kunne ikkje lagast nokon PDF av { $name }

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Utan opplysningane i fila
notebook-without-details-nothing = Fila seier ikkje noko om seg sjølv som kan takast ut
notebook-without-details-failed = Kopien utan opplysningane i fila kunne ikkje lagast

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are snippets (notebook-import-done).
notebook-import = Importer notat …
notebook-import-title = Importer notat
notebook-import-folder = Ei mappe …
notebook-import-file = Ei fil …
notebook-import-programs = Ei mappe frå Obsidian, Joplin, Notion, Bear, Google Keep eller OneNote, eller med Markdown og tekst; ei fil frå Evernote (.enex) eller OneNote (.one), eller éi Markdown-fil.
notebook-import-choose-folder = Vel ei mappe med notat
notebook-import-choose-file = Vel ei fil med notat
notebook-import-filter = Notat
notebook-import-kind = { $kind ->
    [obsidian] Notat frå Obsidian
    [joplin] Notat frå Joplin
    [notion] Notat frå Notion
    [bear] Notat frå Bear
    [evernote] Notat frå Evernote
    [keep] Notat frå Google Keep
    [onenote] Notat frå OneNote
   *[markdown] Markdown- og tekstfiler
}
notebook-import-count = { $count ->
    [one] Eitt notat
   *[other] { $count } notat
}
notebook-import-files = { $count ->
    [0] ingen bilete eller filer
    [one] eitt bilete eller éi fil
   *[other] { $count } bilete og filer
}
notebook-import-none = Ingen notat vart funne her.
notebook-import-to-know = Verdt å vite
notebook-import-unread = Dette kunne ikkje lesast som notat.
notebook-import-do = Importer
notebook-import-reading = Les { $done } av { $count }: { $name }
notebook-import-stop = Stopp
notebook-import-done = { $count ->
    [one] Éin snutt importert til { $box }
   *[other] { $count } snuttar importert til { $box }
}
notebook-import-nothing = Ingenting å importere vart funne
notebook-import-problems = { $count ->
    [one] Éi ting kunne ikkje lesast: { $first }
   *[other] { $count } ting kunne ikkje lesast: { $first }
}

## The list in the document pane, and what goes into a text

notebook-pane-a-picture = Eit bilete
notebook-pane-picture-not-moved = { $name } kunne ikkje leggjast blant filene i biblioteket

## The window of a snippet of its own (record 0109)

notebook-note-window-add-file = Legg til ei fil …

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [one] Lagt i Filer
   *[other] { $count } filer lagde i Filer
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = { $name } kunne ikkje leggjast i Filer

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = Forfattar
# When the page was published, as the page wrote it.
notebook-about-published = Publisert
# The name of the website.
notebook-about-site = Nettstad
notebook-about-language = Språk
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = Adressa til orda
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = Adressa til biletet

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-snippets = Sider til Snuttar …
notebook-pages-title = Sidene i «{ $name }» til Snuttar
# Under the title of the dialog.
notebook-pages-beside = Det blir laga ein bunke, med ein snutt for kvar side.
notebook-pages-range = Sider
notebook-pages-counting = Tel sidene …
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [one] Alle, éi side
   *[other] Alle { $count } sidene
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = Frå
notebook-pages-to = til
notebook-pages-resolution = Oppløysing, i punkt per tomme
# Under the resolution.
notebook-pages-scans = Ei side som er ei skanning, blir verande slik biletet er.
notebook-pages-go = Lag bunken
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = Lagar bilete av sidene i «{ $name }» …
notebook-pages-progress = Lagar bilete av sidene i «{ $name }», side { $done } av { $count }
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = Side { $number }
# The message when the stack is made.
notebook-pages-made = { $count ->
    [one] Ein bunke på éi side er laga
   *[other] Ein bunke på { $count } sider er laga
}
notebook-pages-left-out = { $count ->
    [one] Éi side kunne ikkje teiknast.
   *[other] { $count } sider kunne ikkje teiknast.
}
notebook-pages-failed = Sidene i «{ $name }» kunne ikkje gjerast om til ein bunke

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = Rediger
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = Biletet er redigert

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = Biletet er delt i to

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = Del sidene …
notebook-split-pages-title = Del sidene i «{ $name }»
notebook-split-pages-title-selected = Del sidene i bileta som er valde
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = bileta som er valde
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = { $split } av { $count } skal delast
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [one] Éin usikker
   *[other] { $count } usikre
}
notebook-split-pages-not-sure = Usikker på kvar falsen er
notebook-split-pages-alike = Same stad for alle
notebook-split-pages-order = Rekkjefølgja på sidene
notebook-split-pages-left-first = Venstre side først
notebook-split-pages-right-first = Høgre side først
notebook-split-pages-cut-away = Skjer bort
notebook-split-pages-cut-none = Ingenting
notebook-split-pages-cut-little = Litt
notebook-split-pages-cut-more = Meir
notebook-split-pages-go = Del
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = Del dette biletet
notebook-split-pages-large = Vis stort
notebook-split-pages-back = Tilbake til alle bileta
notebook-split-pages-previous = Biletet før
notebook-split-pages-next = Biletet etter
notebook-split-pages-images = Bileta
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = Leitar etter falsane i «{ $name }», bilete { $done } av { $count }
notebook-split-working = Delar sidene i «{ $name }», bilete { $done } av { $count }
notebook-split-failed = Sidene i «{ $name }» kunne ikkje delast
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name } (sider)
notebook-split-pages-stack = Sider
notebook-split-left-whole = { $count ->
    [one] Eitt bilete kunne ikkje delast, og ligg heilt i den.
   *[other] { $count } bilete kunne ikkje delast, og ligg heile i den.
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = Rett opp kvar side

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = Redigerer bileta i «{ $name }», bilete { $done } av { $count }
notebook-edit-all-failed = Bileta i «{ $name }» kunne ikkje redigerast
notebook-edit-all-done = { $count ->
    [one] Eitt bilete er redigert
   *[other] { $count } bilete er redigerte
}
notebook-edit-all-left = { $count ->
    [one] Eitt bilete kunne ikkje redigerast, og er som det var.
   *[other] { $count } bilete kunne ikkje redigerast, og er som dei var.
}
