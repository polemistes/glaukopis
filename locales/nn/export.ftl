# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = dokument
export-title = Eksporter
export-kind = Filtype
export-pdf-about = Slik det blir skrive ut
export-docx-about = Det dei fleste forlag og tidsskrift ber om
export-odt-about = For LibreOffice Writer og andre
export-latex-about = For LuaLaTeX eller XeLaTeX
export-markdown-about = Rein tekst, med kjeldetilvisingane som nøklar
export-html = Nettside
export-html-about = Éi fil som blir lesen i ein nettlesar
export-epub = E-bok
export-epub-about = EPUB, for lesebrett og appane som les dei; lesaren set teksten
export-biblatex = Hald på kjeldetilvisingane som BibLaTeX-kommandoar
export-biblatex-hint = Referansane blir skrivne til ei .bib-fil ved sida av fila. Referansestilen blir då den i BibLaTeX som ligg nærast den som er vald.

## What of the pages goes into a file for Word or Writer, a row for each thing.

export-look = Utsjånad
export-as-design = Som utforminga
# Every style by its name, and nothing said of how it looks.
export-plain = Enkelt
export-page = Sidestorleik og margar
export-as-pages = Som på sidene
export-not-said = Ikkje oppgitt
export-edges = Topp- og botntekst
export-none = Ingen
export-breaks = Sideskift
export-columns = Spalter
export-columns-one = Éi
export-fields = Felt
export-as-fields = Som felt
export-as-words = Som ord
export-notes = Notar i margen
export-as-footnotes = Som fotnotar
export-in-frames = I rammer
# What boxes show on the pages that the text does not hold.
export-boxes = Boksar
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = Ved teksten
# Each as paragraphs of the text.
export-boxes-text = I teksten
export-annotations = Merknader
export-left-out = Blir utelatne
export-in-line = I linja
# The lines are counted by the program that opens the file.
export-counted-word = Linjenumra i Word
export-counted-writer = Linjenumra i Writer
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = Plassering i linja
export-before = Framfor
export-after = Etter
export-set-off = Skilt med
export-tab = Tabulator
export-spaces = { $count ->
    [one] 1 mellomrom
   *[other] { $count } mellomrom
}
# The choices saved under a name, one for each who receives files.
export-set = Lagra val
export-set-none = Lagra val
export-set-save = Lagre som …
export-set-name = Namn

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Eksporter som { $kind }
export-run = Eksporter …
export-working = Lagar fila …
export-failed = Fila kunne ikkje lagast.
export-stop = Stopp
export-stopped = Eksporten vart stoppa. Inga fil vart skriven.
# Under the name of the file that was made: another file made with it.
export-also = med { $file }
export-missing = { $count ->
    [one] Eitt verk det blir vist til, vart ikkje funne, og er merkt i teksten.
   *[other] { $count } verk det blir vist til, vart ikkje funne, og er merkte i teksten.
}
export-show-in-folder = Vis i mappa
export-open-failed = Fila kunne ikkje opnast
export-folder-failed = Mappa kunne ikkje opnast
export-another = Eksporter eit til
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Førebur éi side for utskrift …
   *[other] Førebur { $count } sider for utskrift …
}
export-print-failed = Sidene kunne ikkje skrivast ut

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = Laga for
# to be read on a screen and printed on one's own printer;
export-pdf-screen = Ein skjerm
# to be printed on a printing press, in its inks;
export-pdf-press = Eit trykkeri
# to be kept in an archive, unchanged for years.
export-pdf-archive = Eit arkiv
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = Trykkpresse
# Offset on coated paper, the usual in Europe.
export-press-coated = Bestroke papir
export-press-coated-older = Bestroke papir, eldre standard
export-press-uncoated = Ubestroke papir
export-press-uncoated-older = Ubestroke papir, eldre standard
export-press-yellowish = Ubestroke gulna papir
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = Rulleoffset, bestroke papir
export-press-lightweight = Rulleoffset, lett bestroke papir
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = Djuptrykk, magasinpapir
export-press-newsprint = Avispapir
export-press-newsprint-america = Avispapir, Nord-Amerika
export-press-coated-america = Bestroke papir, Nord-Amerika
export-press-web-america = Rulleoffset, Nord-Amerika
export-press-web-america-lower = Rulleoffset, lågare kvalitet, Nord-Amerika
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = Med Glaukopis
# Over the profiles of presses the writer added, which the document carries.
export-press-added = Lagde til
# A profile is the file in which a printer says how their press prints.
export-press-add = Legg til ein profil …
export-press-add-title = Legg til profilen for ei trykkpresse
# The kind of file in the dialog that asks for one.
export-press-filter = Fargeprofilar
export-press-add-failed = Profilen kunne ikkje leggjast til.
export-marks-cut = Skjeremerke
export-marks-folds = Falsemerke
export-black-over = Overtrykk svart
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Utfallande: { $mm } mm
export-past-none = Ikkje utfallande
export-lacks-looking = Ser gjennom sidene …
export-lacks-failed = Det gjekk ikkje å sjå gjennom sidene.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [one] Side { $pages }
   *[other] Sidene { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }: eit bilete, { $name }, har { $dots } punkt per tomme, og eit trykkeri ber om { $asked }.
export-lack-not-sharp-nameless = { $pages }: eit bilete har { $dots } punkt per tomme, og eit trykkeri ber om { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }: noko når { $sides } av sida, der den ikkje er utfallande.
export-lack-edge-nowhere = { $pages }: noko når { $sides } av sida, og sidene er ikkje utfallande.
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages }: ord står nærare enn { $mm } mm frå { $sides } av sida, der den blir skoren, og kan bli skorne av.
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = Side { $page }: boksen med «{ $name }» viser ikkje all teksten sin.
export-short-element-things = Side { $page }: boksen med «{ $name }» viser ikkje alt som er i den.
# $kind: what the box has: table, formula or picture.
export-short-figure = Side { $page }: { $kind ->
    [table] ein tabell
    [formula] ein formel
   *[picture] eit bilete
} i «{ $name }» får ikkje plass i boksen sin.
export-short-figure-nameless = Side { $page }: { $kind ->
    [table] ein tabell
    [formula] ein formel
   *[picture] eit bilete
} får ikkje plass i boksen sin.
export-short-box = Side { $page }: ein boks viser ikkje alt som er i den.
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = Side { $page }: { $kind ->
    [table] ein tabell
    [formula] ein formel
    [picture] eit bilete
   *[text] tekst
} i «{ $name }» står nedanfor botnen av sida.
export-short-past-nameless = Side { $page }: { $kind ->
    [table] ein tabell
    [formula] ein formel
    [picture] eit bilete
   *[text] tekst
} står nedanfor botnen av sida.
export-short-past-turned = Side { $page }: ein tabell som er lagd på tvers i «{ $name }», går ut over kanten av sida.
export-short-past-turned-nameless = Side { $page }: ein tabell som er lagd på tvers, går ut over kanten av sida.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = Side { $page }: ei likning i «{ $name }» er breiare enn boksen sin, og går ut over kanten av den.
export-short-past-wide-nameless = Side { $page }: ei likning er breiare enn boksen sin, og går ut over kanten av den.
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = Ikkje alt blir skrive ut
export-short-print = Skriv ut likevel
export-side-top = toppen
export-side-foot = botnen
export-side-left = venstre side
export-side-right = høgre side
# The edge away from the spine, of a page that faces another.
export-side-outer = ytre side

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = Eit hefte
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = Skriv det ut på begge sider, vend langs kortsida.
export-booklet-title = Skriv ut som hefte
export-booklet-paper = Papir
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } mm
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = Flytt dei inste sidene mot falsen
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = For eit hefte som blir skore etter at det er stifta.
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = Oppgitt som
export-booklet-weight = Vekt
export-booklet-thickness = Tjukkleik
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = g/m²
export-booklet-setting = Bryt om sidene …
export-booklet-failed = Sidene kunne ikkje brytast om.
# What the booklet comes to.
export-booklet-sheets = { $sheets ->
    [one] { $pages ->
        [one] Éi side på eitt ark
       *[other] { $pages } sider på eitt ark
    }
   *[other] { $pages } sider på { $sheets } ark
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = Sidene blir gjorde mindre, til { $percent } % av storleiken, så dei får plass på eit halvt ark.
export-booklet-empty = { $count ->
    [one] Éi tom side til slutt.
   *[other] { $count } tomme sider til slutt.
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = Dei inste sidene blir flytta { $mm } mm mot falsen.
export-booklet-printer = Skrivaren skriv ut
export-booklet-printer-both = På begge sider
export-booklet-printer-one = På éi side
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = I dialogen til skrivaren: skriv ut på begge sider, vend langs kortsida.
export-booklet-fronts-first = Framsidene av arka blir skrivne ut først, så baksidene.
export-booklet-print = Skriv ut …
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = Framsidene er skrivne ut. Snu bunken, og legg den i skrivaren igjen.
export-booklet-print-backs = Skriv ut baksidene …
