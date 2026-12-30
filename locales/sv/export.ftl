# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = dokument
export-title = Exportera
export-kind = Filtyp
export-pdf-about = Som det skrivs ut
export-docx-about = Vad de flesta förlag och tidskrifter begär
export-odt-about = För LibreOffice Writer och andra
export-latex-about = För att sättas med LuaLaTeX eller XeLaTeX
export-markdown-about = Ren text, med källhänvisningarna som nycklar
export-html = Webbsida
export-html-about = En fil, att läsas i en webbläsare
export-epub = E-bok
export-epub-about = EPUB, för läsplattor och apparna som läser dem; läsaren sätter texten
export-biblatex = Behåll källhänvisningarna som BibLaTeX-kommandon
export-biblatex-hint = Referenserna skrivs till en .bib-fil bredvid filen. Referensstilen blir då den i BibLaTeX som ligger närmast den valda.

## What of the pages goes into a file for Word or Writer, a row for each thing.

export-look = Utseende
export-as-design = Som utformningen
# Every style by its name, and nothing said of how it looks.
export-plain = Enkelt
export-page = Sidstorlek och marginaler
export-as-pages = Som på sidorna
export-not-said = Anges inte
export-edges = Sidhuvud och sidfot
export-none = Inget
export-breaks = Sidbrytningar
export-columns = Spalter
export-columns-one = En
export-fields = Fält
export-as-fields = Som fält
export-as-words = Som ord
export-notes = Noter i marginalen
export-as-footnotes = Som fotnoter
export-in-frames = I ramar
# What boxes show on the pages that the text does not hold.
export-boxes = Rutor
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = Nära texten
# Each as paragraphs of the text.
export-boxes-text = I texten
export-annotations = Anmärkningar
export-left-out = Utelämnas
export-in-line = I raden
# The lines are counted by the program that opens the file.
export-counted-word = Words radnummer
export-counted-writer = Writers radnummer
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = Plats i raden
export-before = Före
export-after = Efter
export-set-off = Skiljs av med
export-tab = Tabb
export-spaces = { $count ->
    [one] 1 mellanslag
   *[other] { $count } mellanslag
}
# The choices saved under a name, one for each who receives files.
export-set = Uppsättning av val
export-set-none = Uppsättningar
export-set-save = Spara som…
export-set-name = Namn

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Exportera som { $kind }
export-run = Exportera…
export-working = Skapar filen…
export-failed = Filen kunde inte skapas.
export-stop = Stoppa
export-stopped = Arbetet avbröts. Ingen fil skrevs.
# Under the name of the file that was made: another file made with it.
export-also = med { $file }
export-missing = { $count ->
    [one] Ett verk som det hänvisas till hittades inte, och är märkt i texten.
   *[other] { $count } verk som det hänvisas till hittades inte, och är märkta i texten.
}
export-show-in-folder = Visa i mappen
export-open-failed = Filen kunde inte öppnas
export-folder-failed = Mappen kunde inte öppnas
export-another = Exportera ett till
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Förbereder en sida för utskrift…
   *[other] Förbereder { $count } sidor för utskrift…
}
export-print-failed = Sidorna kunde inte skrivas ut

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = Görs för
# to be read on a screen and printed on one's own printer;
export-pdf-screen = En skärm
# to be printed on a printing press, in its inks;
export-pdf-press = En tryckpress
# to be kept in an archive, unchanged for years.
export-pdf-archive = Ett arkiv
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = Tryckpress
# Offset on coated paper, the usual in Europe.
export-press-coated = Bestruket papper
export-press-coated-older = Bestruket papper, äldre standard
export-press-uncoated = Obestruket papper
export-press-uncoated-older = Obestruket papper, äldre standard
export-press-yellowish = Obestruket gulaktigt papper
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = Rulloffset, bestruket papper
export-press-lightweight = Rulloffset, bestruket lättviktspapper
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = Djuptryck, magasinspapper
export-press-newsprint = Tidningspapper
export-press-newsprint-america = Tidningspapper, Nordamerika
export-press-coated-america = Bestruket papper, Nordamerika
export-press-web-america = Rulloffset, Nordamerika
export-press-web-america-lower = Rulloffset, lägre kvalitet, Nordamerika
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = Med Glaukopis
# Over the profiles of presses the writer added, which the document carries.
export-press-added = Tillagda
# A profile is the file in which a printer says how their press prints.
export-press-add = Lägg till en profil…
export-press-add-title = Lägg till en tryckprofil
# The kind of file in the dialog that asks for one.
export-press-filter = Färgprofiler
export-press-add-failed = Profilen kunde inte läggas till.
export-marks-cut = Skärmärken
export-marks-folds = Falsmärken
export-black-over = Övertryck svart
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Utfall: { $mm } mm
export-past-none = Inget utfall
export-lacks-looking = Går igenom sidorna…
export-lacks-failed = Sidorna kunde inte gås igenom.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [one] Sida { $pages }
   *[other] Sidorna { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }: en bild, { $name }, har { $dots } punkter per tum, och en tryckpress kräver { $asked }.
export-lack-not-sharp-nameless = { $pages }: en bild har { $dots } punkter per tum, och en tryckpress kräver { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }: något når ut till { $sides } på sidan, där det inte finns något utfall.
export-lack-edge-nowhere = { $pages }: något når ut till { $sides } på sidan, och sidorna har inget utfall.
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages }: ord står inom { $mm } mm från { $sides } på sidan, där den skärs, och kan bli avskurna.
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = Sida { $page }: rutan med ”{ $name }” visar inte hela sin text.
export-short-element-things = Sida { $page }: rutan med ”{ $name }” visar inte allt som finns i den.
# $kind: what the box has: table, formula or picture.
export-short-figure = Sida { $page }: { $kind ->
    [table] en tabell
    [formula] en formel
   *[picture] en bild
} i ”{ $name }” får inte plats i sin ruta.
export-short-figure-nameless = Sida { $page }: { $kind ->
    [table] en tabell
    [formula] en formel
   *[picture] en bild
} får inte plats i sin ruta.
export-short-box = Sida { $page }: en ruta visar inte allt som finns i den.
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = Sida { $page }: { $kind ->
    [table] en tabell
    [formula] en formel
    [picture] en bild
   *[text] text
} i ”{ $name }” sticker ut nedanför sidans nederkant.
export-short-past-nameless = Sida { $page }: { $kind ->
    [table] en tabell
    [formula] en formel
    [picture] en bild
   *[text] text
} sticker ut nedanför sidans nederkant.
export-short-past-turned = Sida { $page }: en tabell i ”{ $name }” som är roterad 90° går utanför sidans kant.
export-short-past-turned-nameless = Sida { $page }: en tabell som är roterad 90° går utanför sidans kant.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = Sida { $page }: en ekvation i ”{ $name }” är bredare än sin ruta, och går utanför dess kant.
export-short-past-wide-nameless = Sida { $page }: en ekvation är bredare än sin ruta, och går utanför dess kant.
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = Allt skrivs inte ut
export-short-print = Skriv ut ändå
export-side-top = överkanten
export-side-foot = nederkanten
export-side-left = vänsterkanten
export-side-right = högerkanten
# The edge away from the spine, of a page that faces another.
export-side-outer = ytterkanten

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = Ett häfte
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = Skriv ut det på båda sidor, vänt längs kortsidan.
export-booklet-title = Skriv ut som ett häfte
export-booklet-paper = Papper
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } mm
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = Flytta de inre sidorna mot falsen
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = För ett häfte som skärs efter häftningen.
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = Ange med
export-booklet-weight = Vikt
export-booklet-thickness = Tjocklek
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = g/m²
export-booklet-setting = Bryter om sidorna…
export-booklet-failed = Sidorna kunde inte brytas om.
# What the booklet comes to.
export-booklet-sheets = { $sheets ->
    [one] { $pages ->
        [one] En sida på ett ark
       *[other] { $pages } sidor på ett ark
    }
   *[other] { $pages } sidor på { $sheets } ark
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = Sidorna förminskas till { $percent } % av sin storlek, för att få plats på halva arket.
export-booklet-empty = { $count ->
    [one] En tom sida i slutet.
   *[other] { $count } tomma sidor i slutet.
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = De innersta sidorna flyttas { $mm } mm mot falsen.
export-booklet-printer = Skrivaren skriver ut
export-booklet-printer-both = På båda sidor
export-booklet-printer-one = På en sida
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = Välj utskrift på båda sidor, vänt längs kortsidan, i skrivarens dialogruta.
export-booklet-fronts-first = Arkens framsidor skrivs ut först, sedan deras baksidor.
export-booklet-print = Skriv ut…
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = Framsidorna är utskrivna. Vänd på bunten, och lägg den i skrivaren igen.
export-booklet-print-backs = Skriv ut baksidorna…
