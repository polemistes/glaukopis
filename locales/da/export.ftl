# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = dokument
export-title = Eksporter
export-kind = Filtype
export-pdf-about = Som det udskrives
export-docx-about = Det, de fleste forlag og tidsskrifter beder om
export-odt-about = Til LibreOffice Writer og andre
export-latex-about = Til at sættes med LuaLaTeX eller XeLaTeX
export-markdown-about = Ren tekst, med kildehenvisningerne som nøgler
export-html = Webside
export-html-about = Én fil, til at læses i en browser
export-epub = E-bog
export-epub-about = EPUB, til e-bogslæsere og de apps, der læser dem; læseren sætter teksten
export-biblatex = Behold kildehenvisningerne som BibLaTeX-kommandoer
export-biblatex-hint = Referencerne skrives til en .bib-fil ved siden af dokumentet. Referencestilen bliver så den i BibLaTeX, der ligger nærmest den valgte.

## What of the pages goes into a file for Word or Writer, a row for each thing.

export-look = Udseende
export-as-design = Som designet
# Every style by its name, and nothing said of how it looks.
export-plain = Enkelt
export-page = Sidestørrelse og margener
export-as-pages = Som på siderne
export-not-said = Angives ikke
export-edges = Sidehoved og sidefod
export-none = Ingen
export-breaks = Sideskift
export-columns = Spalter
export-columns-one = Én
export-fields = Felter
export-as-fields = Som felter
export-as-words = Som ord
export-notes = Noter i margenen
export-as-footnotes = Som fodnoter
export-in-frames = I rammer
# What boxes show on the pages that the text does not hold.
export-boxes = Bokse
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = Nær teksten
# Each as paragraphs of the text.
export-boxes-text = I teksten
export-annotations = Bemærkninger
export-left-out = Udelades
export-in-line = I linjen
# The lines are counted by the program that opens the file.
export-counted-word = Words linjenumre
export-counted-writer = Writers linjenumre
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = Plads i linjen
export-before = Før
export-after = Efter
export-set-off = Adskilt med
export-tab = Tabulator
export-spaces = { $count ->
    [one] 1 mellemrum
   *[other] { $count } mellemrum
}
# The choices saved under a name, one for each who receives files.
export-set = Sæt af valg
export-set-none = Sæt
export-set-save = Gem som…
export-set-name = Navn

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Eksporter som { $kind }
export-run = Eksporter…
export-working = Laver dokumentet…
export-failed = Dokumentet kunne ikke laves.
export-stop = Stop
export-stopped = Arbejdet blev standset. Ingen fil blev skrevet.
# Under the name of the file that was made: another file made with it.
export-also = med { $file }
export-missing = { $count ->
    [one] Ét citeret værk blev ikke fundet og er markeret i teksten.
   *[other] { $count } citerede værker blev ikke fundet og er markeret i teksten.
}
export-show-in-folder = Vis i mappen
export-open-failed = Filen kunne ikke åbnes
export-folder-failed = Mappen kunne ikke åbnes
export-another = Eksporter en til
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Forbereder én side til udskrivning…
   *[other] Forbereder { $count } sider til udskrivning…
}
export-print-failed = Siderne kunne ikke udskrives

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = Lavet til
# to be read on a screen and printed on one's own printer;
export-pdf-screen = En skærm
# to be printed on a printing press, in its inks;
export-pdf-press = En trykpresse
# to be kept in an archive, unchanged for years.
export-pdf-archive = Et arkiv
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = Trykpresse
# Offset on coated paper, the usual in Europe.
export-press-coated = Bestrøget papir
export-press-coated-older = Bestrøget papir, ældre standard
export-press-uncoated = Ubestrøget papir
export-press-uncoated-older = Ubestrøget papir, ældre standard
export-press-yellowish = Ubestrøget gulligt papir
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = Rulleoffset, bestrøget papir
export-press-lightweight = Rulleoffset, let bestrøget papir
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = Dybtryk, magasinpapir
export-press-newsprint = Avispapir
export-press-newsprint-america = Avispapir, Nordamerika
export-press-coated-america = Bestrøget papir, Nordamerika
export-press-web-america = Rulleoffset, Nordamerika
export-press-web-america-lower = Rulleoffset, lavere kvalitet, Nordamerika
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = Med Glaukopis
# Over the profiles of presses the writer added, which the document carries.
export-press-added = Tilføjet
# A profile is the file in which a printer says how their press prints.
export-press-add = Tilføj en profil…
export-press-add-title = Tilføj en trykpresses profil
# The kind of file in the dialog that asks for one.
export-press-filter = Farveprofiler
export-press-add-failed = Profilen kunne ikke tilføjes.
export-marks-cut = Skæremærker
export-marks-folds = Falsemærker
export-black-over = Overtryk sort
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Beskæringstillæg: { $mm } mm
export-past-none = Intet beskæringstillæg
export-lacks-looking = Ser siderne igennem…
export-lacks-failed = Siderne kunne ikke ses igennem.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [one] Side { $pages }
   *[other] Side { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }: et billede, { $name }, har { $dots } punkter pr. tomme, og en trykpresse kræver { $asked }.
export-lack-not-sharp-nameless = { $pages }: et billede har { $dots } punkter pr. tomme, og en trykpresse kræver { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }: noget når ud til { $sides } af siden, hvor der ikke er noget beskæringstillæg.
export-lack-edge-nowhere = { $pages }: noget når ud til { $sides } af siden, og siderne har intet beskæringstillæg.
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages }: ord står inden for { $mm } mm fra { $sides } af siden, hvor den skæres, og kan blive skåret af.
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = Side { $page }: boksen med »{ $name }« viser ikke al sin tekst.
export-short-element-things = Side { $page }: boksen med »{ $name }« viser ikke alt, hvad der er i den.
# $kind: what the box has: table, formula or picture.
export-short-figure = Side { $page }: { $kind ->
    [table] en tabel
    [formula] en formel
   *[picture] et billede
} i »{ $name }« har ikke plads i sin boks.
export-short-figure-nameless = Side { $page }: { $kind ->
    [table] en tabel
    [formula] en formel
   *[picture] et billede
} har ikke plads i sin boks.
export-short-box = Side { $page }: en boks viser ikke alt, hvad der er i den.
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = Side { $page }: { $kind ->
    [table] en tabel
    [formula] en formel
    [picture] et billede
   *[text] tekst
} i »{ $name }« rækker ud over bunden af siden.
export-short-past-nameless = Side { $page }: { $kind ->
    [table] en tabel
    [formula] en formel
    [picture] et billede
   *[text] tekst
} rækker ud over bunden af siden.
export-short-past-turned = Side { $page }: en roteret tabel i »{ $name }« rækker ud over sidens kant.
export-short-past-turned-nameless = Side { $page }: en roteret tabel rækker ud over sidens kant.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = Side { $page }: en ligning i »{ $name }« er bredere end sin boks og rækker ud over dens kant.
export-short-past-wide-nameless = Side { $page }: en ligning er bredere end sin boks og rækker ud over dens kant.
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = Ikke alt udskrives
export-short-print = Udskriv alligevel
export-side-top = den øverste kant
export-side-foot = den nederste kant
export-side-left = den venstre kant
export-side-right = den højre kant
# The edge away from the spine, of a page that faces another.
export-side-outer = den ydre kant

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = Et hæfte
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = Udskriv det på begge sider, vendt langs den korte kant.
export-booklet-title = Udskriv som hæfte
export-booklet-paper = Papir
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } mm
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = Ryk de indre sider ind mod falsen
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = Til et hæfte, der skæres til, efter at det er hæftet.
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = Angiv efter
export-booklet-weight = Vægt
export-booklet-thickness = Tykkelse
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = g/m²
export-booklet-setting = Ombryder siderne…
export-booklet-failed = Siderne kunne ikke ombrydes.
# What the booklet comes to.
export-booklet-sheets = { $sheets ->
    [one] { $pages ->
        [one] Én side på ét ark
       *[other] { $pages } sider på ét ark
    }
   *[other] { $pages } sider på { $sheets } ark
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = Siderne gøres mindre, til { $percent } % af deres størrelse, så de passer til det halve ark.
export-booklet-empty = { $count ->
    [one] Én tom side til sidst.
   *[other] { $count } tomme sider til sidst.
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = De inderste sider rykkes { $mm } mm ind mod falsen.
export-booklet-printer = Printeren udskriver
export-booklet-printer-both = På begge sider
export-booklet-printer-one = På én side
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = Vælg i printerens dialog at udskrive på begge sider, vendt langs den korte kant.
export-booklet-fronts-first = Arkenes forsider udskrives først, derefter deres bagsider.
export-booklet-print = Udskriv…
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = Forsiderne er udskrevet. Vend stakken, og læg den i printeren igen.
export-booklet-print-backs = Udskriv bagsiderne…
