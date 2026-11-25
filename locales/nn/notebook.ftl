# Snippets, which was the notebook: what is collected outside all projects, each thing a snippet (record 0101).

## The place in the row, and the page

notebook-title = Snuttar
notebook-notes = Snuttar
notebook-note = Snutt
notebook-search = Søk i snuttane
notebook-search-clear = Tøm søket
notebook-new-note = Ny snutt
notebook-add-files = Legg til filer …
notebook-add-files-title = Legg til filer i Snuttar
notebook-empty = Ingen snuttar enno
    .text = Samle her det du kjem over, utanfor alle prosjekt: ord, bilete og filer, kvar ein snutt som hugsar kvar den kom frå.
notebook-unreadable = Snuttane kunne ikkje lesast
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Snuttane er skrivne av ein nyare versjon av Glaukopis. Oppdater Glaukopis for å opne dei.
notebook-nothing-found = Ingen snuttar funne
notebook-empty-note = Tom snutt
# What a stack is called that has no name.
notebook-stack = Bunke
notebook-resize-list = Breidda på lista over snuttar
notebook-choose = Vel ein snutt, eller lag ein ny
notebook-selected = { $count } snuttar valde
notebook-deleted = { $count ->
    [one] Snutten er sletta
   *[other] { $count } snuttar er sletta
}
notebook-redo = Gjer om
notebook-name = Namn
notebook-write = Skriv, eller lim inn det du har funne
# What became of a snippet: "Used in ‹project› · quotation".
notebook-went = Kva det vart til
notebook-used-in = Brukt i
notebook-went-text = tekst
notebook-went-quotation = sitat
notebook-went-figure = bilete
notebook-went-reference = referanse
notebook-went-file = fil
notebook-went-element = element
# How a box is shown: as its surface, or as a list.
notebook-shown-as = Vist som
notebook-surface = Flate
notebook-list = Liste
notebook-close-note = Lukk snutten
notebook-resize-column = Breidda på boksane
notebook-resize-note = Breidda på snutten
notebook-box-empty = Ingen snuttar i denne boksen
# What the plugin for Firefox handed over has arrived.
notebook-arrived = Lagt i Snuttar
notebook-arrived-from = Lagt i Snuttar: { $title }
notebook-arrived-many = { $count ->
    [one] Éi ting lagt i Snuttar
   *[other] { $count } ting lagt i Snuttar
}

## A snippet and its text

# The first box of Snippets, named so in the copy of Snippets written as Org until it is given a name.
notebook-org-first-box = Usortert

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = Opne { $name }
notebook-file-not-here = Fila er ikkje på denne eininga

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = Nokre filer kunne ikkje takast inn

# Words selected in a file read in Glaukopis, or a part of a page marked, sent to Snippets as a new snippet.
notebook-from-file-added = Lagt i Snuttar
notebook-from-file-not-added = Kunne ikkje leggjast i Snuttar

# A picture pasted or dropped into the text of a snippet, which holds text only, made a snippet of its own beside it.
notebook-picture-beside = Biletet er ein eigen snutt

## Sources

notebook-source-none = Inga kjelde
# Where a photograph was taken, in degrees.
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° Ø
notebook-source-west = { $degrees }° V

notebook-sources = Kjelder
notebook-source = Kjelde
notebook-source-sort = Kva det er
notebook-source-web = Nettside
notebook-source-reference = Referanse
notebook-source-other = Anna
notebook-source-url = Adresse
notebook-source-page-title = Tittel
notebook-source-choose-reference = Vel ein referanse …
notebook-source-place = Stad
notebook-source-words = Kvar det kom frå
notebook-source-file-name = Namn
notebook-source-file-changed = Sist endra
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Teke
notebook-source-file-where = Kvar
notebook-source-make-reference = Lag ein referanse
notebook-source-in-library = I biblioteket:
notebook-source-passages = Teke frå den
notebook-source-changed = Endra sidan det vart teke inn. Det stod:
notebook-source-bring-back = Hent tilbake
notebook-source-own-words = Mine eigne ord

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Frå
notebook-about = Om
notebook-source-add = Legg til ei kjelde
# Of a web page: the day it was read.
notebook-source-read = Lese
notebook-about-made = Samla
# The way a snippet came: one of notebook-way-….
notebook-about-way = Kom
# Of a snippet imported from another program: the program.
notebook-about-program = Program
notebook-about-device = Eining
notebook-about-writer = Samla av
# Of a thing shared on a phone: the app it came from.
notebook-about-app = App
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
notebook-way-window = Vindauge for ein snutt
notebook-way-shared = Delt på ein telefon
notebook-way-camera = Kamera på ein telefon
notebook-way-read = Lese i ei fil
notebook-way-import = Importert

## Boxes and tags

notebook-all-notes = Alle snuttar
notebook-boxes = Boksar
# The first box, where everything lands, until it is given a name.
notebook-box-unsorted = Usortert
notebook-box-new = Ny boks
notebook-box-name = Namn på boksen
notebook-box-receives = Snuttar utanfrå kjem hit
notebook-box-delete-title = Slette { $name }?
notebook-box-delete-message = { $count ->
    [one] Snutten i boksen går til { $first }.
   *[other] Dei { $count } snuttane i boksen går til { $first }.
}
notebook-move-to = Flytt til
notebook-tags = Merkelappar
notebook-tag-name = Namn på merkelappen
notebook-tag-remove = Fjern frå alle snuttar
notebook-tag-remove-title = Fjerne { $tag } frå alle snuttar?
notebook-tag-remove-message = { $count ->
    [one] Éin snutt har den.
   *[other] { $count } snuttar har den.
}
notebook-tag-merge-title = Gi { $from } namnet { $to }?
notebook-tag-merge-message = { $from } og { $to } blir éin merkelapp.
notebook-tags-off = Vis alle, uansett merkelappar
# The field under the name of a snippet, where a tag is added.
notebook-tag-add = Legg til ein merkelapp
notebook-tag-take-away = Fjern { $tag }
notebook-tags-offered = Merkelappar
notebook-join = Slå saman
notebook-joined = { $count } snuttar er slått saman
notebook-divide = Del opp

## The surface

notebook-surface-of-box = Flata i boksen
notebook-surface-not-placed = Ikkje plassert enno
notebook-surface-empty-note = Tom snutt
notebook-surface-new-note-here = Ny snutt her
notebook-surface-show-all = Vis alt
notebook-surface-link-handle = Dra til ein annan snutt for å lenkje dei saman

## Stacks (docs/plans/snippets-and-stacks.md, stage 2)

# The command that makes one stack of the snippets and stacks selected; notebook-stack is the name of a stack that has none.
notebook-make-stack = Lag bunke
notebook-take-apart = Løys opp
notebook-stack-fold = Brett saman
notebook-stack-unfold = Brett ut
notebook-stack-menu = Meny
notebook-stack-count = { $count ->
    [one] Éin snutt
   *[other] { $count } snuttar
}
notebook-stack-deleted = { $count ->
    [one] Bunken er sletta
   *[other] { $count } bunkar er sletta
}
# Snippets and stacks deleted together.
notebook-deleted-together = { $count } snuttar og bunkar er sletta
# A snippet in a list that is searched or filtered, which lies in a stack.
notebook-in-stack = I { $name }
# A stack opened alone: the way back, and where it lies.
notebook-stack-back = Tilbake
notebook-stack-path = Kvar bunken ligg
notebook-stack-name = Namnet på bunken
notebook-stack-empty = Ingenting i denne bunken

## Finding, and starting texts

# How the list of snippets is sorted, in a menu at a button beside the filters.
notebook-sort = Sorter
notebook-sort-made = Nyaste først
notebook-sort-name = Etter namn

# The filters of the list, in a window at a button beside the field that finds.
notebook-filters = Filtrer
notebook-filters-on = { $count ->
    [one] Filter: { $count } på
   *[other] Filter: { $count } på
}
notebook-filter-kind = Type
notebook-filter-kind-all = Alle
notebook-filter-text = Tekst
notebook-filter-image = Bilete
notebook-filter-link = Ei lenkje til ein annan snutt
notebook-filter-collected = Samla
notebook-filter-from = Frå
notebook-filter-to = Til
notebook-filter-came = Frå
notebook-filter-web = Ei nettside
notebook-filter-reference = Ein referanse
notebook-filter-file-source = Ei fil
notebook-filter-other = Anna
notebook-filter-no-source = Inga kjelde
notebook-filter-unseen = Ikkje sett på
notebook-filter-use = Brukt
notebook-filter-use-all = Alle
notebook-filter-used = Brukt i eit prosjekt
notebook-filter-unused = Ikkje brukt
notebook-filter-clear = Fjern filtera
notebook-nothing-passes = Ingen av snuttane som er viste, slepp gjennom filtera.
# A snippet taken in that has not been looked at: the dot before its name.
notebook-unseen = Ikkje sett på
# Words read in the images of snippets, kept for finding.
notebook-read-text = Les teksten
notebook-read-again = Les på nytt
notebook-text-read = Lesen tekst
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
notebook-made-text = { $count ->
    [one] Ein tekstsnutt er laga
   *[other] { $count } tekstsnuttar er laga
}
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
notebook-pdf-left-out = { $count ->
    [one] Eitt bilete kunne ikkje gjerast til ei side.
   *[other] { $count } bilete kunne ikkje gjerast til sider.
}
notebook-pdf-failed = Det kunne ikkje lagast nokon PDF av { $name }

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = Utan opplysningane i fila
notebook-without-details-done = Snutten viser { $name }
notebook-without-details-nothing = Fila seier ikkje noko om seg sjølv som kan takast ut
notebook-without-details-failed = Kopien utan opplysningane i fila kunne ikkje lagast
# Starting texts: a new snippet that begins with lines given.
notebook-new-note-from = Ny snutt frå ein starttekst
notebook-starts = Starttekstar …
notebook-starts-title = Starttekstar
notebook-start-new = Ny
notebook-start-unnamed = Utan namn
notebook-start-name = Namn
notebook-start-lines = Linjer
notebook-start-kind = Linjene er
notebook-start-up = Flytt opp
notebook-start-down = Flytt ned
notebook-start-none = Ingen starttekstar enno.
notebook-start-delete-title = Slette { $name }?
notebook-start-delete-message = Snuttane som er byrja frå den, blir ståande som dei er.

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

notebook-between = Mellom sidene og snuttane
notebook-pane-find = Finn ein snutt
notebook-pane-open = Opne Snuttar
notebook-pane-unread = Snuttane kunne ikkje lesast
notebook-pane-empty = Ingen snuttar enno
notebook-pane-nothing-found = Ingen snutt har desse orda
notebook-pane-drag = Dra ein snutt eller ein bunke inn mellom elementa, eller inn i ein tekst.
notebook-pane-used = Brukt i dette prosjektet
notebook-pane-put-into-text = Set inn i teksten
# A text snippet put into the text as paragraphs of the kind Quotation, with the citation of its sources.
notebook-pane-put-quotation = Set inn som sitat
notebook-pane-open-note = Opne i Snuttar
notebook-pane-a-picture = Eit bilete
# A source made a reference of the library, as what was taken from it went into a text.
notebook-pane-reference-made = Lagt til i biblioteket: { $title }
notebook-pane-reference-not-made = { $source } kunne ikkje leggjast til i biblioteket
notebook-pane-picture-not-moved = { $name } kunne ikkje leggjast blant filene i biblioteket
notebook-pane-file-not-into-text = Ei fil kan ikkje setjast inn i ein tekst
notebook-pane-not-into-text = Snutten kunne ikkje setjast inn i teksten
notebook-pane-not-into-map = Snuttane kunne ikkje setjast inn i kartet

## The window of a snippet of its own (record 0109)

notebook-note-window-placeholder = Skriv ein snutt
notebook-note-window-send = Til Snuttar
notebook-note-window-add-file = Legg til ei fil …
# A button in the row of the window of a snippet: takes away everything written in the snippet, so that it is empty. Undo brings it back.
notebook-note-window-clear = Tøm snutten
notebook-note-window-not-sent = Snutten kunne ikkje leggjast i Snuttar
# Said in a window of a snippet that stays when its snippet is sent, as on a phone, whose one window cannot go: the field is empty again.
notebook-note-window-sent = Snutten er sendt til Snuttar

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
