# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = dokument
export-title = Eksporter
export-kind = Filtype
export-pdf-about = Slik det skrives ut
export-docx-about = Det de fleste forlag og tidsskrifter ber om
export-odt-about = For LibreOffice Writer og andre
export-latex-about = For LuaLaTeX eller XeLaTeX
export-markdown-about = Ren tekst, med kildehenvisningene som nøkler
export-html = Nettside
export-html-about = Én fil som leses i en nettleser
export-epub = E-bok
export-epub-about = EPUB, for lesebrett og appene som leser dem; leseren setter teksten
export-biblatex = Behold kildehenvisningene som BibLaTeX-kommandoer
export-biblatex-hint = Referansene skrives til en .bib-fil ved siden av filen. Referansestilen blir da den i BibLaTeX som ligger nærmest den som er valgt.

## What of the pages goes into a file for Word or Writer, a row for each thing.

export-look = Utseende
export-as-design = Som utformingen
# Every style by its name, and nothing said of how it looks.
export-plain = Enkelt
export-page = Sidestørrelse og marger
export-as-pages = Som på sidene
export-not-said = Ikke angitt
export-edges = Topp- og bunntekst
export-none = Ingen
export-breaks = Sideskift
export-columns = Spalter
export-columns-one = Én
export-fields = Felt
export-as-fields = Som felt
export-as-words = Som ord
export-notes = Noter i margen
export-as-footnotes = Som fotnoter
export-in-frames = I rammer
# What boxes show on the pages that the text does not hold.
export-boxes = Bokser
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = Ved teksten
# Each as paragraphs of the text.
export-boxes-text = I teksten
export-annotations = Merknader
export-left-out = Utelates
export-in-line = I linjen
# The lines are counted by the program that opens the file.
export-counted-word = Linjenumrene i Word
export-counted-writer = Linjenumrene i Writer
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = Plassering i linjen
export-before = Foran
export-after = Etter
export-set-off = Atskilt med
export-tab = Tabulator
export-spaces = { $count ->
    [one] 1 mellomrom
   *[other] { $count } mellomrom
}
# The choices saved under a name, one for each who receives files.
export-set = Lagrede valg
export-set-none = Lagrede valg
export-set-save = Lagre som …
export-set-name = Navn

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Eksporter som { $kind }
export-run = Eksporter …
export-working = Lager filen …
export-failed = Filen kunne ikke lages.
export-stop = Stopp
export-stopped = Eksporten ble stoppet. Ingen fil ble skrevet.
# Under the name of the file that was made: another file made with it.
export-also = med { $file }
export-missing = { $count ->
    [one] Ett verk det vises til, ble ikke funnet, og er merket i teksten.
   *[other] { $count } verk det vises til, ble ikke funnet, og er merket i teksten.
}
export-show-in-folder = Vis i mappen
export-open-failed = Filen kunne ikke åpnes
export-folder-failed = Mappen kunne ikke åpnes
export-another = Eksporter en til
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Gjør klar én side for utskrift …
   *[other] Gjør klar { $count } sider for utskrift …
}
export-print-failed = Sidene kunne ikke skrives ut

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = Laget for
# to be read on a screen and printed on one's own printer;
export-pdf-screen = En skjerm
# to be printed on a printing press, in its inks;
export-pdf-press = Et trykkeri
# to be kept in an archive, unchanged for years.
export-pdf-archive = Et arkiv
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = Trykkpresse
# Offset on coated paper, the usual in Europe.
export-press-coated = Bestrøket papir
export-press-coated-older = Bestrøket papir, eldre standard
export-press-uncoated = Ubestrøket papir
export-press-uncoated-older = Ubestrøket papir, eldre standard
export-press-yellowish = Ubestrøket gulnet papir
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = Rulleoffset, bestrøket papir
export-press-lightweight = Rulleoffset, lett bestrøket papir
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = Dyptrykk, magasinpapir
export-press-newsprint = Avispapir
export-press-newsprint-america = Avispapir, Nord-Amerika
export-press-coated-america = Bestrøket papir, Nord-Amerika
export-press-web-america = Rulleoffset, Nord-Amerika
export-press-web-america-lower = Rulleoffset, lavere kvalitet, Nord-Amerika
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = Med Glaukopis
# Over the profiles of presses the writer added, which the document carries.
export-press-added = Lagt til
# A profile is the file in which a printer says how their press prints.
export-press-add = Legg til en profil …
export-press-add-title = Legg til profilen for en trykkpresse
# The kind of file in the dialog that asks for one.
export-press-filter = Fargeprofiler
export-press-add-failed = Profilen kunne ikke legges til.
export-marks-cut = Skjæremerker
export-marks-folds = Falsemerker
export-black-over = Overtrykk svart
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Utfallende: { $mm } mm
export-past-none = Ikke utfallende
export-lacks-looking = Ser gjennom sidene …
export-lacks-failed = Det gikk ikke å se gjennom sidene.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [one] Side { $pages }
   *[other] Sidene { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }: et bilde, { $name }, har { $dots } punkter per tomme, og et trykkeri ber om { $asked }.
export-lack-not-sharp-nameless = { $pages }: et bilde har { $dots } punkter per tomme, og et trykkeri ber om { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }: noe når { $sides } av siden, der den ikke er utfallende.
export-lack-edge-nowhere = { $pages }: noe når { $sides } av siden, og sidene er ikke utfallende.
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages }: ord står nærmere enn { $mm } mm fra { $sides } av siden, der den skjæres, og kan bli skåret av.
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = Side { $page }: boksen med «{ $name }» viser ikke all teksten sin.
export-short-element-things = Side { $page }: boksen med «{ $name }» viser ikke alt som er i den.
# $kind: what the box has: table, formula or picture.
export-short-figure = Side { $page }: { $kind ->
    [table] en tabell
    [formula] en formel
   *[picture] et bilde
} i «{ $name }» får ikke plass i boksen sin.
export-short-figure-nameless = Side { $page }: { $kind ->
    [table] en tabell
    [formula] en formel
   *[picture] et bilde
} får ikke plass i boksen sin.
export-short-box = Side { $page }: en boks viser ikke alt som er i den.
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = Side { $page }: { $kind ->
    [table] en tabell
    [formula] en formel
    [picture] et bilde
   *[text] tekst
} i «{ $name }» står nedenfor bunnen av siden.
export-short-past-nameless = Side { $page }: { $kind ->
    [table] en tabell
    [formula] en formel
    [picture] et bilde
   *[text] tekst
} står nedenfor bunnen av siden.
export-short-past-turned = Side { $page }: en tabell som er lagt på tvers i «{ $name }», går ut over kanten av siden.
export-short-past-turned-nameless = Side { $page }: en tabell som er lagt på tvers, går ut over kanten av siden.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = Side { $page }: en ligning i «{ $name }» er bredere enn boksen sin, og går ut over kanten av den.
export-short-past-wide-nameless = Side { $page }: en ligning er bredere enn boksen sin, og går ut over kanten av den.
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = Ikke alt skrives ut
export-short-print = Skriv ut likevel
export-side-top = toppen
export-side-foot = bunnen
export-side-left = venstre side
export-side-right = høyre side
# The edge away from the spine, of a page that faces another.
export-side-outer = ytre side

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = Et hefte
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = Skriv det ut på begge sider, vendt langs kortsiden.
export-booklet-title = Skriv ut som hefte
export-booklet-paper = Papir
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } mm
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = Flytt de innerste sidene mot falsen
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = For et hefte som skjæres etter at det er stiftet.
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = Oppgitt som
export-booklet-weight = Vekt
export-booklet-thickness = Tykkelse
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = g/m²
export-booklet-setting = Bryter om sidene …
export-booklet-failed = Sidene kunne ikke brytes om.
# What the booklet comes to.
export-booklet-sheets = { $sheets ->
    [one] { $pages ->
        [one] Én side på ett ark
       *[other] { $pages } sider på ett ark
    }
   *[other] { $pages } sider på { $sheets } ark
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = Sidene gjøres mindre, til { $percent } % av størrelsen, så de får plass på et halvt ark.
export-booklet-empty = { $count ->
    [one] Én tom side til slutt.
   *[other] { $count } tomme sider til slutt.
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = De innerste sidene flyttes { $mm } mm mot falsen.
export-booklet-printer = Skriveren skriver ut
export-booklet-printer-both = På begge sider
export-booklet-printer-one = På én side
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = I skriverens dialog: skriv ut på begge sider, vendt langs kortsiden.
export-booklet-fronts-first = Forsidene av arkene skrives ut først, så baksidene.
export-booklet-print = Skriv ut …
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = Forsidene er skrevet ut. Snu bunken, og legg den i skriveren igjen.
export-booklet-print-backs = Skriv ut baksidene …
