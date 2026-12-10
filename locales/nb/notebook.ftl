# Snutter, som var notatblokken: det som samles utenfor alle dokumenter, hver ting en snutt (record 0101).

## Plassen i raden, og siden

notebook-title = Snutter
notebook-notes = Snutter
notebook-note = Snutt
notebook-search = Søk i snuttene
notebook-search-clear = Tøm søket
notebook-new-note = Ny snutt
notebook-add-files = Legg til filer …
notebook-add-files-title = Legg til filer i Snutter
notebook-empty = Ingen snutter ennå
    .text = Samle her det du kommer over, utenfor alle dokumenter: ord, bilder og filer, hver en snutt som husker hvor den kom fra.
notebook-unreadable = Snuttene kunne ikke leses
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = Snuttene er skrevet av en nyere versjon av Glaukopis. Oppdater Glaukopis for å åpne dem.
# Shown in place of the snippets the first time they are opened in this version, while a round of the synchronization is waited for, so that they are made into elements from what the other computers wrote.
notebook-waiting = Venter på de andre datamaskinene dine
notebook-waiting-open = Åpne uten å vente
notebook-nothing-found = Fant ingen snutter
notebook-empty-note = Tom snutt
notebook-stack = Bunke
notebook-resize-list = Bredden på listen over snutter
notebook-choose = Velg en snutt, eller lag en ny
notebook-selected = { $count } snutter valgt
notebook-deleted = { $count ->
    [one] Snutten er slettet
   *[other] { $count } snutter er slettet
}
notebook-redo = Gjør om
notebook-name = Navn
notebook-write = Skriv, eller lim inn det du har funnet
notebook-went-text = tekst
notebook-went-quotation = sitat
notebook-went-figure = bilde
notebook-went-reference = referanse
notebook-went-file = fil
notebook-went-element = element
notebook-shown-as = Vises som
notebook-surface = Flate
notebook-list = Liste
notebook-close-note = Lukk snutten
notebook-resize-note = Bredden på snutten
notebook-box-empty = Ingen snutter i denne mappen
notebook-arrived = Lagt i innboksen
notebook-arrived-from = Lagt i innboksen: { $title }
notebook-arrived-many = { $count ->
    [one] Én ting lagt i innboksen
   *[other] { $count } ting lagt i innboksen
}

## En snutt og teksten i den

# Den første mappen i Snutter, kalt slik i kopien av Snutter skrevet som Org til den får et navn.
notebook-org-first-box = Usortert

notebook-file-open-named = Åpne { $name }
notebook-file-not-here = Filen er ikke på denne enheten

notebook-files-not-taken = Noen filer kunne ikke tas inn

notebook-from-file-added = Lagt i Snutter
notebook-from-file-not-added = Kunne ikke legges i Snutter

# A picture pasted or dropped into the text of a snippet, which holds text only, made a snippet of its own beside it.
notebook-picture-beside = Bildet er en egen snutt

## Kilder

notebook-source-none = Ingen kilde
notebook-source-north = { $degrees }° N
notebook-source-south = { $degrees }° S
notebook-source-east = { $degrees }° Ø
notebook-source-west = { $degrees }° V

notebook-sources = Kilder
notebook-source = Kilde
notebook-source-sort = Hva det er
notebook-source-web = Nettside
notebook-source-reference = Referanse
notebook-source-other = Annet
notebook-source-url = Adresse
notebook-source-page-title = Tittel
notebook-source-choose-reference = Velg en referanse …
notebook-source-place = Sted
notebook-source-words = Hvor det kom fra
notebook-source-file-name = Navn
notebook-source-file-changed = Sist endret
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = Tatt
notebook-source-file-where = Hvor
notebook-source-make-reference = Lag en referanse
notebook-source-in-library = I biblioteket:
notebook-source-passages = Tatt fra den
notebook-source-changed = Endret siden det ble tatt. Det lød:
notebook-source-bring-back = Hent tilbake
notebook-source-own-words = Mine egne ord
notebook-source-element-line = { $name }, i { $project }
notebook-source-element-project = Dokument
notebook-source-element = Element
notebook-source-copied = Kopiert

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = Fra
notebook-about = Om
notebook-source-add = Legg til en kilde
# Of a web page: the day it was read.
notebook-source-read = Lest
notebook-about-made = Samlet
# The way a snippet came: one of notebook-way-….
notebook-about-way = Kom
# Of a snippet imported from another program: the program.
notebook-about-program = Program
notebook-about-device = Enhet
notebook-about-writer = Samlet av
# Of a thing shared on a phone: the app it came from.
notebook-about-app = App
notebook-about-window = Vindu
notebook-about-window-of = { $title } ({ $program })
notebook-about-camera = Kamera
# Of an image: its width and height in pixels.
notebook-about-pixels = Størrelse
# Of a photograph: which way the camera was held.
notebook-about-turned = Snudd
notebook-about-caption = Bildetekst
notebook-way-written = Skrevet her
notebook-way-pasted = Limt inn
notebook-way-file = En fil
notebook-way-selection = Utvalg i Firefox
notebook-way-area = Del av en side i Firefox
notebook-way-image = Bilde i Firefox
notebook-way-page = Side i Firefox
notebook-way-window = Vindu for en snutt
notebook-way-shared = Delt på en telefon
notebook-way-camera = Kamera på en telefon
notebook-way-screen = Klippet fra skjermen
notebook-way-read = Lest i en fil
notebook-way-import = Importert

## Mapper og merkelapper

notebook-all-notes = Alle snutter
notebook-boxes = Mapper
notebook-box-unsorted = Usortert
notebook-box-new = Ny mappe
notebook-box-name = Navn på mappen
notebook-box-receives = Motta snutter her
# På raden til mappen som tar imot det som kommer utenfra (en snutt fra tillegget, et utklipp av skjermen, det en telefon deler): ett ord ved siden av navnet, som merker den som den mappen.
notebook-box-receiving = Mottar
notebook-box-delete-title = Slette { $name }?
notebook-box-delete-message = { $count ->
    [one] Snutten i den går til { $first }.
   *[other] De { $count } snuttene i den går til { $first }.
}
notebook-move-to = Flytt til
notebook-tags = Merkelapper
notebook-tag-name = Navn på merkelappen
notebook-tag-remove = Fjern fra alle snutter
notebook-tag-remove-title = Fjerne { $tag } fra alle snutter?
notebook-tag-remove-message = { $count ->
    [one] Én snutt har den.
   *[other] { $count } snutter har den.
}
notebook-tag-merge-title = Gi { $from } navnet { $to }?
notebook-tag-merge-message = { $from } og { $to } blir én merkelapp.
notebook-tags-off = Vis alle, uansett merkelapper
notebook-tag-add = Legg til en merkelapp
notebook-tag-take-away = Fjern { $tag }
# Knappen ved en merkelapp i filteret, som åpner menyen dens.
notebook-tag-menu = Flere valg for { $tag }
notebook-tags-offered = Merkelapper
notebook-join = Slå sammen
notebook-joined = { $count } snutter er slått sammen

## Flaten

notebook-surface-new-note-here = Ny snutt her

## Bunker (docs/plans/snippets-and-stacks.md, stage 2)

notebook-make-stack = Lag bunke
notebook-take-apart = Løs opp
notebook-take-out = Ta ut av bunken
notebook-stack-fold = Fold sammen
notebook-stack-unfold = Fold ut
notebook-stack-menu = Meny
notebook-stack-count = { $count ->
    [one] Én snutt
   *[other] { $count } snutter
}
notebook-stack-deleted = { $count ->
    [one] Bunken er slettet
   *[other] { $count } bunker er slettet
}
notebook-deleted-together = { $count } snutter og bunker er slettet
notebook-in-stack = I { $name }
notebook-stack-path = Hvor bunken ligger
notebook-stack-name = Navnet på bunken
notebook-stack-empty = Ingenting i denne bunken

## Å finne, og starttekster

# How the list of snippets is sorted, in a menu at a button beside the filters.
notebook-sort = Sorter
notebook-sort-made = Etter dato samlet
notebook-sort-name = Etter navn
notebook-sort-newest = Nyeste først
notebook-sort-oldest = Eldste først
notebook-sort-a-z = A til Å
notebook-sort-z-a = Å til A

notebook-filters = Filtrer
notebook-filters-on = { $count ->
    [one] Filter: { $count } på
   *[other] Filter: { $count } på
}
notebook-filter-kind = Type
notebook-filter-kind-all = Alle
notebook-filter-text = Tekst
notebook-filter-image = Bilde
notebook-filter-link = En lenke til en annen snutt
notebook-filter-collected = Samlet
notebook-filter-from = Fra
notebook-filter-to = Til
notebook-filter-came = Fra
notebook-filter-web = En nettside
notebook-filter-reference = En referanse
notebook-filter-file-source = En fil
notebook-filter-other = Annet
notebook-filter-no-source = Ingen kilde
notebook-filter-unseen = Ikke sett på
notebook-filter-clear = Fjern filtrene
notebook-nothing-passes = Ingen snutter i oversikten slipper gjennom filtrene.
notebook-unseen = Ikke sett på
notebook-read-text = Les teksten
notebook-read-again = Les på nytt
notebook-text-read = Lest tekst
notebook-reading = { $count ->
    [one] Leser { $name } …
   *[other] Leser { $name } ({ $done } av { $count }) …
}
notebook-reading-stop = Stopp
notebook-read-done = { $count ->
    [one] Teksten i bildet er lest
   *[other] Teksten i { $count } bilder er lest
}
notebook-read-failed = Teksten i { $name } kunne ikke leses
notebook-make-text = Lag tekst av det
notebook-text-of-image = { $name } (tekst)
notebook-made-text = { $count ->
    [one] En tekstsnutt er laget
   *[other] { $count } tekstsnutter er laget
}
notebook-made-text-none = Det ble ikke lest noen ord i disse bildene
notebook-make-pdf = Lag en PDF
notebook-making-pdf = { $count ->
    [one] Lager en PDF av { $name } …
   *[other] Lager en PDF av { $name } ({ $done } av { $count }) …
}
notebook-pdf-made = { $count ->
    [one] En PDF på én side er laget
   *[other] En PDF på { $count } sider er laget
}
notebook-pdf-without-words = Den har ingen ord under sidene: Tesseract, som leser dem, er ikke installert.
notebook-pdf-failed-pages = { $count ->
    [one] Ordene på én side kunne ikke leses.
   *[other] Ordene på { $count } sider kunne ikke leses.
}
notebook-pdf-left-out = { $count ->
    [one] Én snutt kunne ikke gjøres til en side.
   *[other] { $count } snutter kunne ikke gjøres til sider.
}
notebook-pdf-failed = Det kunne ikke lages noen PDF av { $name }

notebook-without-details = Uten opplysningene i fila
notebook-without-details-done = Snutten viser { $name }
notebook-without-details-nothing = Fila sier ikke noe om seg selv som kan tas ut
notebook-without-details-failed = Kopien uten opplysningene i fila kunne ikke lages
notebook-new-note-from = Ny snutt fra en starttekst
notebook-starts = Starttekster …
notebook-starts-title = Starttekster
notebook-start-new = Ny
notebook-start-unnamed = Uten navn
notebook-start-name = Navn
notebook-start-lines = Linjer
notebook-start-kind = Linjene er
notebook-start-up = Flytt opp
notebook-start-down = Flytt ned
notebook-start-none = Ingen starttekster ennå.
notebook-start-delete-title = Slette { $name }?
notebook-start-delete-message = Snuttene som ble begynt fra den, blir stående som de er.

## Notater fra andre programmer

notebook-import = Importer notater…
notebook-import-title = Importer notater
notebook-import-folder = En mappe…
notebook-import-file = En fil…
notebook-import-programs = En mappe fra Obsidian, Joplin, Notion, Bear, Google Keep eller OneNote, eller med Markdown og tekst; en fil fra Evernote (.enex) eller OneNote (.one), eller én Markdown-fil.
notebook-import-choose-folder = Velg en mappe med notater
notebook-import-choose-file = Velg en fil med notater
notebook-import-filter = Notater
notebook-import-kind = { $kind ->
    [obsidian] Notater fra Obsidian
    [joplin] Notater fra Joplin
    [notion] Notater fra Notion
    [bear] Notater fra Bear
    [evernote] Notater fra Evernote
    [keep] Notater fra Google Keep
    [onenote] Notater fra OneNote
   *[markdown] Markdown- og tekstfiler
}
notebook-import-count = { $count ->
    [one] Ett notat
   *[other] { $count } notater
}
notebook-import-files = { $count ->
    [0] ingen bilder eller filer
    [one] ett bilde eller én fil
   *[other] { $count } bilder og filer
}
notebook-import-none = Fant ingen notater her.
notebook-import-to-know = Verdt å vite
notebook-import-unread = Dette kunne ikke leses som notater.
notebook-import-do = Importer
notebook-import-reading = Leser { $done } av { $count }: { $name }
notebook-import-stop = Stopp
notebook-import-done = { $count ->
    [one] Én snutt importert til { $box }
   *[other] { $count } snutter importert til { $box }
}
notebook-import-nothing = Fant ingenting å importere
notebook-import-problems = { $count ->
    [one] Én ting kunne ikke leses: { $first }
   *[other] { $count } ting kunne ikke leses: { $first }
}

## Listen i dokumentpanelet, og det som går inn i en tekst

notebook-between = Mellom sidene og snuttene
notebook-pane-find = Finn en snutt
notebook-pane-open = Åpne Snutter
notebook-pane-unread = Snuttene kunne ikke leses
notebook-pane-empty = Ingen snutter ennå
notebook-pane-nothing-found = Ingen snutter har disse ordene
notebook-pane-drag = Dra en snutt eller en bunke inn blant elementene, eller inn i en tekst.
notebook-pane-put-into-text = Sett inn i teksten
# A text snippet put into the text as paragraphs of the kind Quotation, with the citation of its sources.
notebook-pane-put-quotation = Sett inn som sitat
notebook-pane-open-note = Åpne i Snutter
notebook-pane-a-picture = Et bilde
notebook-pane-reference-made = Lagt til i biblioteket: { $title }
notebook-pane-reference-not-made = { $source } kunne ikke legges til i biblioteket
notebook-pane-picture-not-moved = { $name } kunne ikke legges blant filene i biblioteket
notebook-pane-file-not-into-text = En fil kan ikke settes inn i en tekst
notebook-pane-not-into-text = Snutten kunne ikke settes inn i teksten
notebook-pane-not-into-map = Snuttene kunne ikke settes inn i kartet
notebook-into-snippets-failed = Elementene kunne ikke legges i Snutter

## The window in which a thing is written by itself, Quick document (record 0109): what is written goes to the Inbox as a document

notebook-note-window-placeholder = Skriv et hurtigdokument
notebook-note-window-send = Til innboksen
notebook-note-window-clear = Tøm
notebook-note-window-add-file = Legg til en fil …
notebook-note-window-not-sent = Det kunne ikke legges i innboksen
# Said in a window that stays when what was written in it is sent: the field is empty again.
notebook-note-window-sent = Sendt til innboksen

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [one] Lagt i Filer
   *[other] { $count } filer lagt i Filer
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = { $name } kunne ikke legges i Filer

## The plugin

notebook-about-author = Forfatter
notebook-about-published = Publisert
notebook-about-site = Nettsted
notebook-about-language = Språk
notebook-about-doi = DOI
notebook-about-back = Adressen til ordene
notebook-about-image = Adressen til bildet

## Sidene i en PDF gjort til en bunke (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, trinn 3)

notebook-pages-to-snippets = Sider til Snutter …
notebook-pages-title = Sidene i «{ $name }» til Snutter
notebook-pages-beside = Det lages en bunke, med en snutt for hver side.
notebook-pages-range = Sider
notebook-pages-counting = Teller sidene …
notebook-pages-all = { $count ->
    [one] Alle, én side
   *[other] Alle { $count } sidene
}
notebook-pages-from = Fra
notebook-pages-to = til
notebook-pages-resolution = Oppløsning, i punkter per tomme
notebook-pages-scans = En side som er en skanning, beholder bildet den er.
notebook-pages-go = Lag bunken
notebook-pages-working = Lager bilder av sidene i «{ $name }» …
notebook-pages-progress = Lager bilder av sidene i «{ $name }», side { $done } av { $count }
notebook-page-named = Side { $number }
notebook-pages-made = { $count ->
    [one] En bunke med én side er laget
   *[other] En bunke med { $count } sider er laget
}
notebook-pages-left-out = { $count ->
    [one] Én side kunne ikke tegnes.
   *[other] { $count } sider kunne ikke tegnes.
}
notebook-pages-failed = Sidene i «{ $name }» kunne ikke gjøres til en bunke

## Bildet i en snutt redigert (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, trinn 3)

notebook-edit-image = Rediger
notebook-image-edited = Bildet er redigert

# En bildesnutt delt i to (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, trinn 4).
notebook-image-split = Bildet er delt i to

# Bildene i en bunke delt sammen (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, trinn 5).
notebook-split-pages = Del sidene …
notebook-split-pages-title = Del sidene i «{ $name }»
notebook-split-pages-title-selected = Del sidene i de valgte bildene
notebook-split-selected = de valgte bildene
notebook-split-pages-to-split = { $split } av { $count } deles
notebook-split-pages-unsure = { $count ->
    [one] Én usikker
   *[other] { $count } usikre
}
notebook-split-pages-not-sure = Usikker på hvor bretten er
notebook-split-pages-alike = Samme sted for alle
notebook-split-pages-order = Rekkefølgen på sidene
notebook-split-pages-left-first = Venstre side først
notebook-split-pages-right-first = Høyre side først
notebook-split-pages-cut-away = Skjær bort
notebook-split-pages-cut-none = Ingenting
notebook-split-pages-cut-little = Litt
notebook-split-pages-cut-more = Mer
notebook-split-pages-go = Del
notebook-split-pages-mark = Del dette bildet
notebook-split-pages-large = Vis stort
notebook-split-pages-back = Tilbake til alle bildene
notebook-split-pages-previous = Bildet før
notebook-split-pages-next = Bildet etter
notebook-split-pages-images = Bildene
notebook-split-looking = Leter etter bretten i «{ $name }», bilde { $done } av { $count }
notebook-split-working = Deler sidene i «{ $name }», bilde { $done } av { $count }
notebook-split-failed = Sidene i «{ $name }» kunne ikke deles
notebook-split-pages-stack-named = { $name } (sider)
notebook-split-pages-stack = Sider
notebook-split-made = { $count ->
    [one] En bunke med én side er laget
   *[other] En bunke med { $count } sider er laget
}
notebook-split-left-whole = { $count ->
    [one] Ett bilde kunne ikke deles, og ligger der helt.
   *[other] { $count } bilder kunne ikke deles, og ligger der helt.
}

# Å rette opp hver side i en bunke som deles (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, trinn 7).
notebook-split-pages-straighten = Rett opp hver side

# Én redigering for alle bildene i en bunke (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, senere trinn 8).
# Linjen nederst i vinduet mens bildene redigeres.
notebook-edit-all-working = Redigerer bildene i «{ $name }», bilde { $done } av { $count }
notebook-edit-all-failed = Bildene i «{ $name }» kunne ikke redigeres
notebook-edit-all-done = { $count ->
    [one] Ett bilde er redigert
   *[other] { $count } bilder er redigert
}
notebook-edit-all-left = { $count ->
    [one] Ett bilde kunne ikke redigeres og er som det var.
   *[other] { $count } bilder kunne ikke redigeres og er som de var.
}
notebook-remove-from-surface = Fjern fra flaten
notebook-surface-empty = Dra snutter og bunker hit fra listen.
notebook-stack-as-stack = Bunke
notebook-stack-as-text = Tekst
notebook-stack-as-diagram = Diagram

## Snippets converted into the Inbox, asked at the first start of a version that has no Snippets (`notebook/converting.ts`)

notebook-converting-title = Snutter blir innboksen
# $count is how many snippets and stacks there are.
notebook-converting-message = { $count ->
    [one] Det som kommer utenfra, er et dokument nå, i mappen Innboks. Den ene tingen i Snutter blir et dokument der.
   *[other] Det som kommer utenfra, er et dokument nå, i mappen Innboks. De { $count } snuttene og bunkene i Snutter blir dokumenter der: en snutt et dokument, en bunke et dokument med snuttene som elementer.
}
notebook-converting-not-kept = Merkelappene, starttekstene, assosiasjonene mellom snutter og hvor de lå på flaten, blir ikke med. Hver tekst, hvert bilde og hver kilde blir det.
notebook-converting-looking = Leser Snutter
notebook-converting-waiting = Venter på de andre datamaskinene dine, så ingenting konverteres to ganger
notebook-converting-go-on = Konverter uten å vente
notebook-converting-going = Konverterer Snutter: { $done } av { $count }
