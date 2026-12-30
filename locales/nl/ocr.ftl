# Text read from PDFs and pictures by Tesseract: in the dialog of files
# brought in, in the files of a reference, in the store of pictures, and in
# the settings. See locales/README.md.

## Reading

ocr-filter = PDF's en afbeeldingen
ocr-no-tesseract = Tesseract, dat tekst in afbeeldingen leest, is niet geïnstalleerd of kon niet worden gevonden. Installeer het met de pakketbeheerder van je systeem, met de gegevens van de talen die je leest (op Arch: tesseract en tesseract-data-nld, tesseract-data-eng enzovoort), of zeg in de instellingen waar het staat.
ocr-failed = De tekst kon niet worden gelezen.
ocr-looking = { $file } wordt bekeken…
ocr-about-picture = De tekst wordt uit de afbeelding gelezen.
# Where the pages of a PDF are pictures of too few dots to the inch to be read well.
ocr-low-resolution = De pagina's zijn afbeeldingen van { $dpi } punten per inch: te weinig om de letters goed te lezen, wat er ook wordt gekozen.
ocr-low-resolution-text = Opnieuw lezen maakt de tekst die de PDF heeft niet beter.

ocr-trying = Pagina { $page } wordt gelezen…
ocr-tried-nothing = Op pagina { $label } is geen tekst gelezen.
ocr-tried-blocks = { $count ->
    [one] Het tekstblok tonen
   *[other] De { $count } tekstblokken tonen
}
ocr-tried-blocks-hint = De tekstblokken die Tesseract heeft gevonden, genummerd in de volgorde waarin het ze leest. Twee kolommen die als één zijn genomen, of noten die in de tekst zijn beland, worden in de verkeerde volgorde gelezen: een andere indeling kan ze scheiden.

ocr-read = De tekst lezen
ocr-read-pages = { $count ->
    [one] Eén pagina lezen
   *[other] { $count } pagina's lezen
}
ocr-read-text-pages = De pagina's met tekst overnemen
ocr-take-text = De tekst overnemen
ocr-reading = { $file } wordt gelezen…
ocr-reading-pages = { $done } van { $total } pagina's gelezen
ocr-reading-hint = Een pagina duurt een paar seconden.

## How the text is read: what to try when a reading goes badly

ocr-how-dpi = Resolutie (dpi)
ocr-how-layout = Indeling van de pagina
ocr-how-layout-auto = Automatisch
ocr-how-layout-column = Eén kolom
ocr-how-layout-block = Eén blok tekst
ocr-how-layout-sparse = Verspreide tekst
ocr-how-contrast = Zwart-wit
ocr-how-hint = Wat te proberen als het lezen slecht gaat: een hogere resolutie voor kleine letters, één kolom waar kolommen door elkaar raken, één blok tekst voor een enkele alinea, en zwart-wit voor druk die vaag of ongelijk is.

## The languages of the text

ocr-languages = Talen van de tekst
ocr-languages-hint = De waarschijnlijkste eerst. Elke taal erbij maakt het lezen trager, en niet altijd beter.
ocr-language-add = Een taal toevoegen…
ocr-language-remove = { $language } weghalen
# A script rather than a language: "Latin script".
ocr-language-script = Schrift: { $script }
ocr-language-fraktur = { $language }, fraktuur
ocr-language-old = { $language }, ouder
ocr-language-vertical = { $language }, verticaal

## A PDF of the library made searchable

ocr-searchable-button = Doorzoekbaar maken…
ocr-searchable-title = De PDF doorzoekbaar maken
ocr-searchable-damaged = De PDF kon niet uit elkaar worden gehaald om te worden veranderd: hij is misschien beschadigd. De tekst ervan kan nog wel als elementen in een document worden binnengehaald.
ocr-searchable-make = Doorzoekbaar maken
ocr-searchable-done = { $count ->
    [one] De PDF is doorzoekbaar: één pagina is gelezen
   *[other] De PDF is doorzoekbaar: { $count } pagina's zijn gelezen
}
ocr-searchable-failed = { $count ->
    [one] Eén pagina kon niet worden gelezen.
   *[other] { $count } pagina's konden niet worden gelezen.
}
ocr-searchable-poorly = { $count ->
    [one] Eén pagina is slecht gelezen: { $pages }.
   *[other] { $count } pagina's zijn slecht gelezen: { $pages }.
} Probeer een pagina met een andere taal, of met het Fraktur-model voor gotische letters.

## A PDF of the library read into a document, as a tree of elements

ocr-map-title = De tekst ervan importeren
ocr-map-into = In het document
ocr-map-new-project = Een nieuw document, ernaar genoemd
ocr-map-make = Importeren
ocr-map-making = Importeren…
ocr-map-failed = De elementen konden niet worden gemaakt.

## The text of a picture of the store

ocr-picture-title = De tekst in de afbeelding
ocr-picture-empty = Er is geen tekst in de afbeelding gevonden.
ocr-picture-copy = Kopiëren
ocr-picture-copied = De tekst is gekopieerd
ocr-picture-copy-failed = De tekst kon niet worden gekopieerd
ocr-picture-map = Er een element van maken

## Tesseract in the settings

ocr-settings-looking = Zoeken…
ocr-settings-missing = Niet gevonden. Nodig om tekst uit scans en afbeeldingen te lezen. Installeer tesseract met de pakketbeheerder van je systeem, met de gegevens van de talen die je leest (tesseract-data-nld voor Nederlands op Arch, tesseract-data-eng voor Engels, tesseract-data-grc voor Oudgrieks, …), of zeg hieronder waar het staat.
# The Tesseract found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
ocr-settings-needs-newer-system = De gevonden versie van Tesseract vereist macOS { $least } of nieuwer. Tesseract is alleen nodig om tekst in scans en afbeeldingen te lezen.
ocr-settings-by-itself = Automatisch gevonden
ocr-settings-where = Locatie van Tesseract
ocr-settings-look-failed = Er kon niet naar Tesseract worden gezocht
ocr-settings-title = Tekstherkenning (OCR)
ocr-settings-has-none = Het heeft van geen enkele taal gegevens: importeer er hieronder een, of installeer er een met de pakketbeheerder van je systeem, zoals tesseract-data-nld.
ocr-settings-first = Standaardtalen voor tekstherkenning
ocr-settings-how = Standaardinstellingen voor tekstherkenning
ocr-settings-languages = Talen voor tekstherkenning
ocr-settings-languages-hint = Glaukopis gebruikt Tesseract voor de tekstherkenning. Taalbestanden die je hier importeert, worden gebruikt in plaats van de taalbestanden die misschien op je systeem zijn geïnstalleerd.
ocr-source-system = Systeem
ocr-source-imported = Geïmporteerd
ocr-settings-not-found = Tesseract is niet gevonden. Zeg hieronder, onder Programma's, waar het staat.

## What becomes of the text a PDF has (the same in every dialog that reads one).

ocr-text-title = Tekst van de PDF

## What is found of the text a PDF has, and what can be done with it (ADR 0044).

ocr-text-scheme-greek-names = Het Grieks is opgeslagen als de glyfnamen van { $fonts }, en kan tot Griekse letters worden gemaakt.
ocr-text-scheme-expert-names = Klein kapitaal en mediëvalcijfers van { $fonts } zijn op naam opgeslagen, en kunnen tot hun letters en cijfers worden gemaakt.
ocr-text-scheme-beta-code = Het Grieks is in Beta Code geschreven, en kan tot Griekse letters worden gemaakt.
ocr-text-page = Pagina { $label }
ocr-text-page-none = Geen tekst op deze pagina: ze wordt van een afbeelding ervan gelezen.
ocr-text-rest-failed = De pagina's na deze konden niet worden gelezen.
ocr-searchable-make-readable = Leesbaar maken
ocr-searchable-readable-done = { $count ->
    [one] De tekst van de PDF is nu leesbaar: één lettertype heeft zijn letters gekregen
   *[other] De tekst van de PDF is nu leesbaar: { $count } lettertypen hebben hun letters gekregen
}

## The shape of the pages, and scripts whose letters look alike (ADR 0045).

ocr-shape = De vorm van de pagina's behouden
ocr-shape-hint = Koppen, regels die regels blijven, nummers in de marge, en de kopregels weggelaten. Uitgezet worden de pagina's gewone alinea's.
# How a PDF read with its shape kept becomes elements: the PDF's own tree, or an element for each page.
ocr-structure = Elementen
ocr-structure-headings = Naar de koppen
ocr-page-marks = Aangeven waar elke pagina begint
ocr-page-marks-hint = Het nummer van de pagina, waar ze begon.
# What is made of a PDF that was read, asked after the reading: the same reading made anew.
ocr-made-title = Structuur
ocr-made-headings = { $count ->
    [0] Geen koppen gevonden
    [one] Naar de ene kop
   *[other] Naar de { $count } koppen
}
ocr-made-pages = { $count ->
    [one] Naar de ene pagina
   *[other] Naar de { $count } pagina's
}
ocr-made-failed = De elementen konden niet opnieuw worden gemaakt
# The outline shown before a PDF read by its headings is made into elements.
ocr-outline-title = Voorbeeld
ocr-outline-all = Alle { $count } tonen

# The styles of text that recur beside the body, shown after the reading, for the writer to say what each is.
ocr-styles-title = Gevonden stijlen
ocr-styles-about = { $count ->
    [one] Eén tekststijl komt naast de hoofdtekst telkens terug. Geef aan wat het is, of laat het gewone tekst blijven.
   *[other] { $count } tekststijlen komen naast de hoofdtekst telkens terug. Geef van elk aan wat het is, of laat ze gewone tekst blijven.
}
# How often a style found occurs: "12 times on 9 pages".
ocr-styles-often = { $count ->
    [one] Eenmaal
   *[other] { $count } keer
} op { $pages ->
    [one] één pagina
   *[other] { $pages } pagina's
}
ocr-styles-own = Een eigen soort…
ocr-styles-own-name = Naam van de soort
# The first guess of the name of a kind of your own: the look of the style in words, put together as "{ $look } text", "Smaller italic text", "Indented text", or for lines kept as lines, "{ $look } lines kept", "Lines kept". $kept is yes for lines kept, where a language bends the words of the look by it.
ocr-style-guess = { $kept ->
    [yes] { $look } regels behouden
   *[other] { $look } tekst
}
ocr-style-indented = { $kept ->
   *[other] ingesprongen
}
ocr-style-smaller = { $kept ->
   *[other] kleinere
}
ocr-style-larger = { $kept ->
   *[other] grotere
}
ocr-style-bold = { $kept ->
   *[other] vette
}
ocr-style-italic = { $kept ->
   *[other] cursieve
}
# A style that differs from the body only by its font.
ocr-style-family = Tekst in { $family }
ocr-style-other = Andere tekst
# A script among the languages chosen, as it stands in the warning below: "the Greek script is read together with the Latin".
ocr-script = { $script ->
    [Greek] Griekse
    [Cyrillic] cyrillische
   *[Latin] Latijnse
}
# $alike: the letters that look alike, in pairs, the first script's first: "ϲ c, ο o, ν v".
ocr-languages-scripts-alike = Het { $a } schrift wordt samen met het { $b } gelezen: letters die in beide op elkaar lijken ({ $alike }), worden vaak als de andere gelezen, en hele woorden komen er verkeerd uit. Haal voor één schrift de andere talen weg.

## The strip of the pages of a PDF, drawn small, to choose a page from.

ocr-strip = De pagina's
ocr-strip-page = Pagina { $number }
# A page that could not be drawn, where nothing more is said of why.
ocr-strip-page-failed = Niet getekend
# $from and $to: the first and the last of the pages, counted from one, that were to be drawn together.
ocr-strip-failed = Pagina's { $from }–{ $to } konden niet worden getekend.

# The panes of the workbench: the picture of the page in view, the text the
# PDF has for it, what Tesseract read of it with the page's trials, and the
# column of the reading settings beside them. The panes' titles and their
# lines on a page without text are ocr-text-page, ocr-text-title and
# ocr-text-page-none above; the blocks drawn on the picture, ocr-tried-blocks.

ocr-settings-heading = Instellingen voor tekstherkenning
# The button under the reading settings: the page in view is read with them.
ocr-settings-try = Pagina { $page } proberen
# A trial's settings said in a line, where no language was chosen: Tesseract then reads English.
ocr-settings-said-no-language = Engels (standaard)
# A trial's settings said in a line, where the page was made black and white before it was read.
ocr-settings-said-contrast = Z/W
# How large the picture of the page is shown: the whole page in the pane, or its own size, or twice that.
ocr-picture-size = Grootte van de afbeelding
ocr-picture-fit = Passend
ocr-picture-actual = 100%
ocr-picture-double = 200%
# The alternative text of the picture of the page in view.
ocr-picture-alt = Pagina { $label }
ocr-pane-translated = Glyfnamen decoderen
ocr-pane-sound = Leesbare tekst
ocr-pane-poor = Onleesbare tekst
ocr-pane-tesseract = Herkende tekst
ocr-pane-try-hint = Druk op ‘Pagina { $page } proberen’ om deze pagina met de instellingen ernaast te lezen.
# How sure Tesseract was of a page tried, in one line: "Page 40: Low confidence (73%) · 89 of 251 words unsure". Low is under 80, good up to 89, high from 90.
ocr-tried-page = Pagina { $label }:
ocr-confidence-low = Lage zekerheid ({ $confidence }%)
ocr-confidence-good = Goede zekerheid ({ $confidence }%)
ocr-confidence-high = Hoge zekerheid ({ $confidence }%)
ocr-tried-unsure = { $unsure ->
    [0] geen woord onzeker
   *[other] { $unsure } van { $words } woorden onzeker
}
ocr-tried-low-hint = Onder 80%: probeer een andere taal, het Fraktur-model voor gotische letters, of een andere indeling.
# The tooltip of a word Tesseract was unsure of.
ocr-pane-unsure-word = Gelezen met een zekerheid van { $confidence }%
# Said after the line over the settings, where the pages selected are read in different ways: a change holds for all of them.
ocr-settings-scope-differ = (op verschillende manieren gelezen)
# Over the list of the page's trials, each said by the settings it was read with.
ocr-trials = Geprobeerd met
ocr-trial-confidence = { $confidence }%
ocr-trial-nothing = Niets gelezen
ocr-trial-use = Deze instellingen gebruiken

# The pages of the workbench

# The line over the strip of pages says what each page gets: the text the PDF has, or what Tesseract reads.
ocr-pages-said-pdf = { $pages ->
    [one] De pagina krijgt de tekst die de PDF heeft.
   *[other] Alle { $pages } pagina's krijgen de tekst die de PDF heeft.
}
ocr-pages-said-read = { $pages ->
    [one] De pagina wordt met Tesseract gelezen.
   *[other] Alle { $pages } pagina's worden met Tesseract gelezen.
}
ocr-pages-said-both = { $pdf ->
    [one] Eén pagina krijgt de tekst die de PDF heeft;
   *[other] { $pdf } pagina's krijgen de tekst die de PDF heeft;
} { $read ->
    [one] één wordt met Tesseract gelezen.
   *[other] { $read } worden met Tesseract gelezen.
}
# Where Tesseract is not installed, and pages are to be read.
ocr-pages-said-unreadable = { $pages ->
    [one] De pagina kan niet worden gelezen: Tesseract is niet geïnstalleerd.
   *[other] Geen van de { $pages } pagina's kan worden gelezen: Tesseract is niet geïnstalleerd.
}
ocr-pages-said-both-unreadable = { $pdf ->
    [one] Eén pagina krijgt de tekst die de PDF heeft;
   *[other] { $pdf } pagina's krijgen de tekst die de PDF heeft;
} { $read ->
    [one] één kan niet zonder Tesseract worden gelezen.
   *[other] { $read } kunnen niet zonder Tesseract worden gelezen.
}
ocr-pages-said-picture = De tekst wordt uit de afbeelding gelezen.
ocr-pages-said-picture-unreadable = De tekst van de afbeelding kan niet zonder Tesseract worden gelezen.
# What the actions beside it hold for: every page, or those selected ($pages: "pages 39–120", as ocr-pages-selection says them).
ocr-pages-scope-all = { $pages ->
    [one] Voor de pagina
   *[other] Voor alle { $pages } pagina's
}
ocr-pages-scope = Voor { $pages }
# Pages selected, as they stand in a sentence: "page 280", "pages 3–5, 9".
ocr-pages-selection = { $count ->
    [one] pagina { $pages }
   *[other] pagina's { $pages }
}
ocr-pages-all = Alle pagina's
ocr-pages-pdf = De tekst van de PDF
ocr-pages-pdf-hint = Deze pagina's krijgen de tekst die de PDF heeft. Pagina's zonder tekst worden toch gelezen.
ocr-pages-read = Met Tesseract lezen
ocr-pages-read-hint = Deze pagina's worden opnieuw gelezen van afbeeldingen ervan, welke tekst ze ook hebben.
ocr-pages-decide = Naar de kwaliteit van de tekst
ocr-pages-decide-hint = Pagina voor pagina: leesbare tekst wordt overgenomen; pagina's met onleesbare tekst en pagina's zonder tekst worden gelezen.

# The mark in the corner of a page in the strip, saying what it gets.
ocr-strip-source-pdf = PDF
ocr-strip-source-read = Lezen
ocr-strip-source-pdf-hint = Krijgt de tekst die de PDF heeft.
ocr-strip-source-read-hint = Wordt met Tesseract gelezen.
ocr-strip-poor = Onleesbare tekst
# The band over a stretch of pages read alike: its languages, the resolution where it is not 300, the layout where it is told, and black and white.
ocr-strip-band-none = Engels (standaard)
ocr-strip-band-dpi = { $dpi } dpi
# Black and white, in short.
ocr-strip-band-contrast = Z/W
ocr-strip-band-hint = { $count ->
    [one] Pagina { $from }: { $said }
   *[other] Pagina's { $from }–{ $to }: { $said }
}

# The summary of a reading, as the dialog opens: what the file is, said in parts joined by commas.
ocr-summary-pages = { $pages ->
    [one] Eén pagina
   *[other] { $pages } pagina's
}
ocr-summary-scanned = gescand met { $dpi } dpi
ocr-summary-no-text = { $pages ->
    [one] zonder eigen tekst
   *[other] zonder eigen tekst
}
ocr-summary-text-all = { $pages ->
    [one] met eigen tekst
   *[other] alle met eigen tekst
}
ocr-summary-text-some = { $with ->
    [one] één ervan met eigen tekst
   *[other] { $with } ervan met eigen tekst
}
ocr-summary-poor = { $poor ->
    [one] waarvan één met onleesbare tekst
   *[other] waarvan { $poor } met onleesbare tekst
}
ocr-summary-poor-all = die onleesbaar is
# Over the choice of what every page takes.
ocr-summary-whole = Bron van de tekst
ocr-summary-mixed = Per pagina gekozen. Een keuze hier geldt weer voor elke pagina.
# Under the reading settings, where no page is to be read with Tesseract.
ocr-summary-idle = Geen pagina wordt met Tesseract gelezen.
ocr-summary-pages-open = De pagina's bekijken en proberen…
ocr-summary-picture-open = Proberen…
ocr-summary-back = Terug naar de samenvatting

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Tesseract's Fraktur model, among the languages of the text: named for the type it reads, then for the language it was trained on.
ocr-language-fraktur-german = Fraktur (gotische letter), Duits
# Glaukopis's own Fraktur model: Tesseract's, taught æ, ø and å on Norwegian books; it reads Danish as well.
ocr-language-fraktur-norwegian = Fraktur (gotische letter), Noors en Deens
# Under the languages of the text, where a model of Gothic type is installed and neither Norwegian nor Danish is chosen.
ocr-languages-fraktur-hint = Boeken in gotische letter, zoals Noorse, Deense, Zweedse en Duitse voor ongeveer 1900 vaak waren, worden gelezen met Fraktur (gotische letter), Duits, als eerste of als enige gekozen, wat hun taal ook is. Het kent geen æ, ø of å; Noorse en Deense boeken worden gelezen met Fraktur (gotische letter), Noors en Deens, dat die wel kent.
# The same, where Norwegian or Danish is chosen.
ocr-languages-fraktur-hint-dan = Noorse en Deense boeken in gotische letter, zoals er voor ongeveer 1900 veel waren, worden gelezen met Fraktur (gotische letter), Noors en Deens, als eerste of als enige gekozen, wat de talen ernaast ook zijn: het kent æ, ø en å, wat het Duitse niet doet.
