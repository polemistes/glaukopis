# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = document
export-title = Exporteren
export-kind = Soort bestand
export-pdf-about = Zoals het wordt afgedrukt
export-docx-about = Wat de meeste uitgevers en tijdschriften vragen
export-odt-about = Voor LibreOffice Writer en andere
export-latex-about = Om te zetten met LuaLaTeX of XeLaTeX
export-markdown-about = Platte tekst, met de verwijzingen als sleutels
export-html = Webpagina
export-html-about = Eén bestand, te lezen in een browser
export-epub = E-boek
export-epub-about = EPUB, voor e-readers en de apps die ze lezen; de lezer zet de tekst
export-biblatex = De verwijzingen als opdrachten van BibLaTeX houden
export-biblatex-hint = De referenties worden naar een .bib-bestand naast het document geschreven. De citeerstijl is dan die van BibLaTeX die het dichtst bij de gekozen stijl ligt.

## What of the pages goes into a file for Word or Writer, a row for each thing.

export-look = Vormgeving
export-as-design = Zoals het ontwerp
# Every style by its name, and nothing said of how it looks.
export-plain = Eenvoudig
export-page = Paginaformaat en marges
export-as-pages = Zoals op de pagina's
export-not-said = Niet opgegeven
export-edges = Koptekst en voettekst
export-none = Geen
export-breaks = Pagina-einden
export-columns = Kolommen
export-columns-one = Eén
export-fields = Velden
export-as-fields = Als velden
export-as-words = Als woorden
export-notes = Noten in de marge
export-as-footnotes = Als voetnoten
export-in-frames = In frames
# What boxes show on the pages that the text does not hold.
export-boxes = Kaders
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = Bij de tekst
# Each as paragraphs of the text.
export-boxes-text = In de tekst
export-annotations = Kanttekeningen
export-left-out = Weggelaten
export-in-line = In de regel
# The lines are counted by the program that opens the file.
export-counted-word = Regelnummers van Word
export-counted-writer = Regelnummers van Writer
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = Plaats in de regel
export-before = Ervoor
export-after = Erna
export-set-off = Gescheiden door
export-tab = Tab
export-spaces = { $count ->
    [one] 1 spatie
   *[other] { $count } spaties
}
# The choices saved under a name, one for each who receives files.
export-set = Set keuzes
export-set-none = Sets
export-set-save = Opslaan als…
export-set-name = Naam

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Exporteren als { $kind }
export-run = Exporteren…
export-working = Het document wordt gemaakt…
export-failed = Het document kon niet worden gemaakt.
export-stop = Stoppen
export-stopped = Het maken is gestopt. Er is geen bestand geschreven.
# Under the name of the file that was made: another file made with it.
export-also = met { $file }
export-missing = { $count ->
    [one] Eén geciteerd werk is niet gevonden, en is in de tekst gemarkeerd.
   *[other] { $count } geciteerde werken zijn niet gevonden, en zijn in de tekst gemarkeerd.
}
export-show-in-folder = In de map tonen
export-open-failed = Het bestand kon niet worden geopend
export-folder-failed = De map kon niet worden geopend
export-another = Nog een exporteren
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Eén pagina wordt klaargemaakt voor het afdrukken…
   *[other] { $count } pagina's worden klaargemaakt voor het afdrukken…
}
export-print-failed = De pagina's konden niet worden afgedrukt

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = Gemaakt voor
# to be read on a screen and printed on one's own printer;
export-pdf-screen = Een scherm
# to be printed on a printing press, in its inks;
export-pdf-press = Een drukpers
# to be kept in an archive, unchanged for years.
export-pdf-archive = Een archief
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = Drukpers
# Offset on coated paper, the usual in Europe.
export-press-coated = Gestreken papier
export-press-coated-older = Gestreken papier, oudere norm
export-press-uncoated = Ongestreken papier
export-press-uncoated-older = Ongestreken papier, oudere norm
export-press-yellowish = Ongestreken gelig papier
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = Rotatieoffset, gestreken papier
export-press-lightweight = Rotatieoffset, lichtgewicht gestreken papier
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = Diepdruk, tijdschriftpapier
export-press-newsprint = Krantenpapier
export-press-newsprint-america = Krantenpapier, Noord-Amerika
export-press-coated-america = Gestreken papier, Noord-Amerika
export-press-web-america = Rotatieoffset, Noord-Amerika
export-press-web-america-lower = Rotatieoffset, mindere kwaliteit, Noord-Amerika
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = Met Glaukopis
# Over the profiles of presses the writer added, which the document carries.
export-press-added = Toegevoegd
# A profile is the file in which a printer says how their press prints.
export-press-add = Een profiel toevoegen…
export-press-add-title = Het profiel van een drukpers toevoegen
# The kind of file in the dialog that asks for one.
export-press-filter = Kleurprofielen
export-press-add-failed = Het profiel kon niet worden toegevoegd.
export-marks-cut = Snijtekens
export-marks-folds = Vouwtekens
export-black-over = Zwart overdrukken
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Afloop: { $mm } mm
export-past-none = Geen afloop
export-lacks-looking = De pagina's worden bekeken…
export-lacks-failed = De pagina's konden niet worden bekeken.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [one] Pagina { $pages }
   *[other] Pagina's { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }: een afbeelding, { $name }, heeft { $dots } punten per inch, en een drukpers vraagt er { $asked }.
export-lack-not-sharp-nameless = { $pages }: een afbeelding heeft { $dots } punten per inch, en een drukpers vraagt er { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }: iets reikt tot aan { $sides } van de pagina, waar geen afloop is.
export-lack-edge-nowhere = { $pages }: iets reikt tot aan { $sides } van de pagina, en de pagina's hebben geen afloop.
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages }: er staan woorden binnen { $mm } mm van { $sides } van de pagina, waar wordt gesneden, en ze kunnen worden afgesneden.
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = Pagina { $page }: het kader van ‘{ $name }’ toont niet al zijn tekst.
export-short-element-things = Pagina { $page }: het kader van ‘{ $name }’ toont niet alles wat erin staat.
# $kind: what the box has: table, formula or picture.
export-short-figure = Pagina { $page }: { $kind ->
    [table] een tabel
    [formula] een formule
   *[picture] een afbeelding
} in ‘{ $name }’ past niet in haar kader.
export-short-figure-nameless = Pagina { $page }: { $kind ->
    [table] een tabel
    [formula] een formule
   *[picture] een afbeelding
} past niet in haar kader.
export-short-box = Pagina { $page }: een kader toont niet alles wat erin staat.
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = Pagina { $page }: { $kind ->
    [table] een tabel
    [formula] een formule
    [picture] een afbeelding
   *[text] tekst
} in ‘{ $name }’ steekt onder de pagina uit.
export-short-past-nameless = Pagina { $page }: { $kind ->
    [table] een tabel
    [formula] een formule
    [picture] een afbeelding
   *[text] tekst
} steekt onder de pagina uit.
export-short-past-turned = Pagina { $page }: een gedraaide tabel in ‘{ $name }’ steekt opzij uit de pagina.
export-short-past-turned-nameless = Pagina { $page }: een gedraaide tabel steekt opzij uit de pagina.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = Pagina { $page }: een vergelijking in ‘{ $name }’ is breder dan haar kader, en steekt opzij uit.
export-short-past-wide-nameless = Pagina { $page }: een vergelijking is breder dan haar kader, en steekt opzij uit.
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = Niet alles wordt afgedrukt
export-short-print = Toch afdrukken
export-side-top = de bovenkant
export-side-foot = de onderkant
export-side-left = de linkerkant
export-side-right = de rechterkant
# The edge away from the spine, of a page that faces another.
export-side-outer = de buitenkant

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = Een boekje
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = Druk het aan beide zijden af, omgeslagen langs de korte kant.
export-booklet-title = Als boekje afdrukken
export-booklet-paper = Papier
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } mm
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = De binnenste pagina's naar de vouw verschuiven
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = Voor een boekje dat wordt afgesneden nadat het is geniet.
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = Opgeven als
export-booklet-weight = Gewicht
export-booklet-thickness = Dikte
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = g/m²
export-booklet-setting = De pagina's worden opgemaakt…
export-booklet-failed = De pagina's konden niet worden opgemaakt.
# What the booklet comes to.
export-booklet-sheets = { $sheets ->
    [one] { $pages ->
        [one] Eén pagina op één vel
       *[other] { $pages } pagina's op één vel
    }
   *[other] { $pages } pagina's op { $sheets } vellen
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = De pagina's worden verkleind tot { $percent }% van hun grootte, zodat ze op een half vel passen.
export-booklet-empty = { $count ->
    [one] Eén lege pagina aan het eind.
   *[other] { $count } lege pagina's aan het eind.
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = De binnenste pagina's worden { $mm } mm naar de vouw verschoven.
export-booklet-printer = De printer drukt af
export-booklet-printer-both = Aan beide zijden
export-booklet-printer-one = Aan één zijde
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = Kies in het venster van de printer voor afdrukken aan beide zijden, omgeslagen langs de korte kant.
export-booklet-fronts-first = De voorkanten van de vellen worden eerst afgedrukt, daarna de achterkanten.
export-booklet-print = Afdrukken…
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = De voorkanten zijn afgedrukt. Draai de stapel om, en leg hem weer in de printer.
export-booklet-print-backs = De achterkanten afdrukken…
