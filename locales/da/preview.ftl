# The typesetting pane, and the making of documents: the pages as the
# document is set, with its Look beside them, and the export.

## The head of the typesetting pane.

# The last among the reference styles, which opens the search for more.
preview-style-more = Flere stile…
# Shows in the text the element whose place in the pages is looked at.
preview-go-to-text = Gå til dette sted i teksten
# Moves the pages to where the element the text is at begins.
preview-show-text = Vis, hvor teksten er
preview-hide = Skjul ombrydningen
# The name of the program is Pandoc, Typst or LaTeX.
preview-program-missing = { $program } er ikke installeret
preview-programs-needed = Forhåndsvisning og eksport laves med Pandoc og Typst. Installer dem med dit systems pakkehåndtering, eller sig i indstillingerne, hvor de er.
preview-look-again = Se efter igen
preview-looking-failed = Der kunne ikke ledes efter programmerne
preview-reading-failed = Referencestilene, udseenderne og dokumenttyperne kunne ikke læses
preview-failed = Forhåndsvisningen kunne ikke laves
preview-failed-message = Forhåndsvisningen kunne ikke laves.
# A page of the preview, as it is told to those who cannot see it.
preview-page = Side { $number }
# The name of an exported file, where the element has no name.
preview-file-name = dokument

## At the foot of the preview: how long the document is, and what there is to remark.

preview-pages = { $count ->
    [one] { $count } side
   *[other] { $count } sider
}
preview-words = { $count ->
    [one] { $count } ord
   *[other] { $count } ord
}
# The words of the text, and the most the template allows.
preview-words-of = { $limit ->
    [one] { $count } af { $limit } ord
   *[other] { $count } af { $limit } ord
}
# The words of the text and of its notes together.
preview-words-with-notes = { $count } med noter
preview-remarks-count = { $count ->
    [one] { $count } bemærkning
   *[other] { $count } bemærkninger
}
preview-remarks = Bemærkninger
preview-remarks-font = Skrift
preview-font-missing = { $font } er ikke installeret.
# The first name is that of the font the layout asks for; this is of the one used in its place.
preview-font-substitute = { $font } bruges i stedet, her i forhåndsvisningen og i en PDF, der laves. I et dokument, der eksporteres til Word, LibreOffice eller LaTeX, nævnes skriften, som den er sat i Udseende, og den er der for den, der åbner dokumentet og har den.
preview-remarks-references = Referencer
# In bold, and the next follows it in the same sentence.
preview-works-missing = { $count ->
    [one] { $count } citeret værk blev ikke fundet,
   *[other] { $count } citerede værker blev ikke fundet,
}
preview-works-missing-where = hverken i dit bibliotek eller i projektet. De er markeret i teksten.
# Over what Pandoc and Typst said while they made the document.
preview-remarks-warnings = Sagt, mens dokumentet blev lavet
# Over the elements of which a frame of an arrangement was given more than it has room for; each is pressed to go to it.
preview-remarks-too-much = Mere, end der er plads til i en ramme
preview-too-much-unnamed = Et element uden navn

## The export: the kinds of file a document is made as.

preview-export = Eksporter
preview-export-kind = Filtype
preview-export-pdf-about = Som forhåndsvisningen viser det
preview-export-pdflatex = PDF, sat med LaTeX
preview-export-pdflatex-about = Det samme dokument, sat af LaTeX. Det tager lidt længere tid.
preview-export-docx-about = Det, de fleste forlag og tidsskrifter beder om
preview-export-odt-about = Til LibreOffice Writer og andre
preview-export-latex-about = Til at sættes med LuaLaTeX eller XeLaTeX
preview-export-markdown-about = Ren tekst, med kildehenvisningerne som nøgler
preview-export-html = Webside
preview-export-html-about = Én fil, til at læses i en browser
preview-export-epub = E-bog
preview-export-epub-about = EPUB, til e-bogslæsere og de apps, der læser dem; læseren sætter teksten
preview-export-latex-missing = Dette kræver LaTeX, som ikke blev fundet. Det installeres som TeX Live.
preview-export-biblatex = Behold kildehenvisningerne som BibLaTeX-kommandoer
preview-export-biblatex-hint = Referencerne skrives til en .bib-fil ved siden af dokumentet. Referencestilen bliver så den i BibLaTeX, der ligger nærmest den valgte.
# The title of the window where the file is named; the kind is PDF, Word, and so on.
preview-export-as = Eksporter som { $kind }
preview-export-run = Eksporter…
preview-export-working = Laver dokumentet…
preview-export-failed = Dokumentet kunne ikke laves.
preview-export-stop = Stop
preview-export-stopped = Arbejdet blev standset. Ingen fil blev skrevet.
# Under the name of the file that was made: another file made with it.
preview-export-also = med { $file }
preview-export-missing = { $count ->
    [one] Ét citeret værk blev ikke fundet og er markeret i teksten.
   *[other] { $count } citerede værker blev ikke fundet og er markeret i teksten.
}
preview-export-show-in-folder = Vis i mappen
preview-export-open-failed = Filen kunne ikke åbnes
preview-export-folder-failed = Mappen kunne ikke åbnes
preview-export-another = Eksporter en til

## What a line of a page is: the chip at the edge of the page that names the
## line the pointer rests on and opens Look at it, and its switch at the foot.

# On the chip: what the line is.
preview-what-text = Tekst
# A heading, by its level: Heading 1, Heading 2.
preview-what-heading = Overskrift { $level }
preview-what-note = Note
preview-what-bibliography = Litteraturliste
preview-what-figure = Figur
preview-what-table = Tabel
preview-what-front = Titelblad
# What the chip does, as it is told to those who cannot see it; what the line is: Quotation, Heading 1.
preview-what-open = Hvordan »{ $what }« ser ud…
# The switch at the foot of the preview, while the chips are not shown and while they are.
preview-chips = Navngiv sidens linjer
preview-chips-off = Hold op med at navngive linjerne

preview-what-page = Side
preview-what-header = Sidehoved
preview-what-footer = Sidefod

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The pane where the document is set into pages, with its Look beside them.
preview-title = Ombrydning

## The settings in plain words, stage 2: the zoom of the typesetting pane.

# The button of the zoom and the first choice of its menu: the pages as wide as the pane.
preview-zoom-fit = Tilpas til bredden
# The button of the zoom and the choices of its menu: the size of the pages against their size on paper.
preview-zoom = { $percent } %
# What the button of the zoom is, as it is told to those who cannot see it.
preview-zoom-label = Zoom

## Printing (docs/plans/printing.md, record 0075).

# The button in the head of the typesetting pane that prints the document through the system's dialog.
preview-print = Udskriv…
# Told while the pages are fetched for printing, before the system's dialog opens.
preview-print-preparing = { $count ->
    [one] Forbereder én side til udskrivning…
   *[other] Forbereder { $count } sider til udskrivning…
}
preview-print-failed = Siderne kunne ikke udskrives
