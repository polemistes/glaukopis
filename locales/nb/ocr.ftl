# Text read from PDFs and pictures by Tesseract: in the dialog of files
# brought in, in the files of a reference, in the store of pictures, and in
# the settings. See locales/README.md.

## Reading

ocr-filter = PDF-er og bilder
ocr-no-tesseract = Tesseract, som leser tekst i bilder, er ikke installert eller ble ikke funnet. Installer det med pakkebehandleren på systemet ditt, sammen med dataene for språkene du leser (på Arch: tesseract og tesseract-data-eng, tesseract-data-nor og så videre), eller oppgi i innstillingene hvor det er.
ocr-failed = Teksten kunne ikke leses.
ocr-looking = Ser på { $file } …
ocr-about-picture = Teksten leses fra bildet.
# Where the pages of a PDF are pictures of too few dots to the inch to be read well.
ocr-low-resolution = Sidene er bilder med { $dpi } punkter per tomme: for få til at bokstavene kan leses godt, uansett hva som velges.
ocr-low-resolution-text = Å lese dem på nytt vil ikke gjøre teksten PDF-en har, bedre.

ocr-trying = Leser side { $page } …
ocr-tried-nothing = Ingen tekst ble lest på side { $label }.
ocr-tried-blocks = { $count ->
    [one] Vis tekstblokken
   *[other] Vis de { $count } tekstblokkene
}
ocr-tried-blocks-hint = Tekstblokkene Tesseract fant, nummerert i den rekkefølgen den leser dem. To spalter tatt som én, eller noter tatt inn i teksten, leses i feil rekkefølge: et annet oppsett av siden kan skille dem.

ocr-read = Les teksten
ocr-read-pages = { $count ->
    [one] Les én side
   *[other] Les { $count } sider
}
ocr-read-text-pages = Ta sidene som har tekst
ocr-take-text = Ta teksten
ocr-reading = Leser { $file } …
ocr-reading-pages = { $done } av { $total } sider lest
ocr-reading-hint = En side tar noen sekunder.

## How the text is read: what to try when a reading goes badly

ocr-how-dpi = Oppløsning (dpi)
ocr-how-layout = Sidens oppsett
ocr-how-layout-auto = Automatisk
ocr-how-layout-column = Én spalte
ocr-how-layout-block = Én tekstblokk
ocr-how-layout-sparse = Spredt tekst
ocr-how-contrast = Svart-hvitt
ocr-how-hint = Det som kan prøves når en lesing går dårlig: høyere oppløsning for liten skrift, én spalte der spalter blandes sammen, én tekstblokk for ett enkelt avsnitt, og svart-hvitt for trykk som er svakt eller ujevnt.

## The languages of the text

ocr-languages = Språk i teksten
ocr-languages-hint = Det mest sannsynlige først. Hvert språk til gjør lesingen langsommere, og ikke alltid bedre.
ocr-language-add = Legg til et språk …
ocr-language-remove = Ta bort { $language }
# A script rather than a language: "Latin script".
ocr-language-script = { $script }-skrift
ocr-language-fraktur = { $language }, fraktur
ocr-language-old = { $language }, eldre
ocr-language-vertical = { $language }, loddrett

## A PDF of the library made searchable

ocr-searchable-button = Gjør søkbar …
ocr-searchable-title = Gjør PDF-en søkbar
ocr-searchable-damaged = PDF-en kunne ikke tas fra hverandre for å endres: den kan være skadet. Teksten kan likevel tas inn i et dokument som elementer.
ocr-searchable-make = Gjør søkbar
ocr-searchable-done = { $count ->
    [one] PDF-en er søkbar: én side ble lest
   *[other] PDF-en er søkbar: { $count } sider ble lest
}
ocr-searchable-failed = { $count ->
    [one] Én side kunne ikke leses.
   *[other] { $count } sider kunne ikke leses.
}
ocr-searchable-poorly = { $count ->
    [one] Én side ble lest dårlig: { $pages }.
   *[other] { $count } sider ble lest dårlig: { $pages }.
} Prøv en side med et annet språk, eller med frakturmodellen for gotisk skrift.

## A PDF of the library read into a document, as a tree of elements

ocr-map-title = Importer teksten
ocr-map-into = Inn i dokumentet
ocr-map-new-project = Et nytt dokument, oppkalt etter den
ocr-map-make = Importer
ocr-map-making = Importerer …
ocr-map-failed = Elementene kunne ikke lages.

## The text of a picture of the store

ocr-picture-title = Teksten i bildet
ocr-picture-empty = Ingen tekst ble funnet i bildet.
ocr-picture-copy = Kopier
ocr-picture-copied = Teksten er kopiert
ocr-picture-copy-failed = Teksten kunne ikke kopieres
ocr-picture-map = Lag et element av den

## Tesseract in the settings

ocr-settings-looking = Leter …
ocr-settings-missing = Ikke funnet. Trengs for å lese tekst fra skannede sider og bilder. Installer tesseract med pakkebehandleren på systemet ditt, sammen med dataene for språkene du leser (tesseract-data-eng for engelsk på Arch, tesseract-data-nor for norsk, tesseract-data-grc for gammelgresk, …), eller oppgi nedenfor hvor det er.
# The Tesseract found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
ocr-settings-needs-newer-system = Tesseract-programmet som ble funnet, krever macOS { $least } eller nyere. Det trengs bare for å lese tekst i skanninger og bilder.
ocr-settings-by-itself = Funnet automatisk
ocr-settings-where = Plassering av Tesseract
ocr-settings-look-failed = Det gikk ikke å lete etter Tesseract
ocr-settings-title = Optisk tegngjenkjenning (OCR)
ocr-settings-has-none = Det har ikke dataene for noe språk: importer ett nedenfor, eller installer ett med pakkebehandleren på systemet, for eksempel tesseract-data-eng.
ocr-settings-first = Standardspråk for OCR
ocr-settings-how = Standardinnstillinger for OCR
ocr-settings-languages = Språk for OCR
ocr-settings-languages-hint = Glaukopis bruker Tesseract til OCR. Språkfilene du importerer her, brukes i stedet for dem du kan ha installert på systemet ditt.
ocr-source-system = System
ocr-source-imported = Importert
ocr-settings-not-found = Tesseract ble ikke funnet. Oppgi hvor det er, under Programmer nedenfor.

## What becomes of the text a PDF has (the same in every dialog that reads one).

ocr-text-title = PDF-tekst

## What is found of the text a PDF has, and what can be done with it (ADR 0044).

ocr-text-scheme-greek-names = Gresken er lagret som tegnnavnene i { $fonts }, og kan gjøres om til greske bokstaver.
ocr-text-scheme-expert-names = Kapitéler og gammeldagse tall i { $fonts } er lagret ved navn, og kan gjøres om til bokstavene og sifrene sine.
ocr-text-scheme-beta-code = Gresk er skrevet i Beta Code, og kan gjøres om til greske bokstaver.
ocr-text-page = Side { $label }
ocr-text-page-none = Ingen tekst på denne siden: den leses fra et bilde av den.
ocr-text-rest-failed = Sidene etter disse kunne ikke leses.
ocr-searchable-make-readable = Gjør lesbar
ocr-searchable-readable-done = { $count ->
    [one] Teksten i PDF-en er lesbar nå: én skrift fikk bokstavene sine
   *[other] Teksten i PDF-en er lesbar nå: { $count } skrifter fikk bokstavene sine
}

## The shape of the pages, and scripts whose letters look alike (ADR 0045).

ocr-shape = Behold formen på sidene
ocr-shape-hint = Overskrifter, linjer som beholdes som linjer, numre i margen, og kolumnetitlene utelatt. Er det slått av, blir sidene vanlige avsnitt.
# How a PDF read with its shape kept becomes elements: the PDF's own tree, or an element for each page.
ocr-structure = Elementer
ocr-structure-headings = Etter overskriftene
ocr-page-marks = Merk hvor hver side begynner
ocr-page-marks-hint = Sidetallet, der siden begynte.
# What is made of a PDF that was read, asked after the reading: the same reading made anew.
ocr-made-title = Struktur
ocr-made-headings = { $count ->
    [0] Ingen overskrifter funnet
    [one] Etter den ene overskriften
   *[other] Etter de { $count } overskriftene
}
ocr-made-pages = { $count ->
    [one] Etter den ene siden
   *[other] Etter de { $count } sidene
}
ocr-made-failed = Elementene kunne ikke lages på nytt
# The outline shown before a PDF read by its headings is made into elements.
ocr-outline-title = Forhåndsvisning
ocr-outline-all = Vis alle { $count }

# The styles of text that recur beside the body, shown after the reading, for the writer to say what each is.
ocr-styles-title = Stiler funnet
ocr-styles-about = { $count ->
    [one] Én tekststil går igjen ved siden av brødteksten. Si hva den er, eller la den være tekst.
   *[other] { $count } tekststiler går igjen ved siden av brødteksten. Si hva hver av dem er, eller la dem være tekst.
}
# How often a style found occurs: "12 times on 9 pages".
ocr-styles-often = { $count ->
    [one] Én gang
   *[other] { $count } ganger
} på { $pages ->
    [one] én side
   *[other] { $pages } sider
}
ocr-styles-own = En egen type …
ocr-styles-own-name = Navn på typen
# The first guess of the name of a kind of your own: the look of the style in words, put together as "{ $look } text", "Smaller italic text", "Indented text", or for lines kept as lines, "{ $look } lines kept", "Lines kept". $kept is yes for lines kept, where a language bends the words of the look by it.
ocr-style-guess = { $kept ->
    [yes] { $look } linjer
   *[other] { $look } tekst
}
ocr-style-indented = { $kept ->
    [yes] innrykkede
   *[other] innrykket
}
ocr-style-smaller = { $kept ->
   *[other] mindre
}
ocr-style-larger = { $kept ->
   *[other] større
}
ocr-style-bold = { $kept ->
    [yes] halvfete
   *[other] halvfet
}
ocr-style-italic = { $kept ->
    [yes] kursive
   *[other] kursiv
}
# A style that differs from the body only by its font.
ocr-style-family = Tekst i { $family }
ocr-style-other = Annen tekst
# A script among the languages chosen, as it stands in the warning below: "the Greek script is read together with the Latin".
ocr-script = { $script ->
    [Greek] greske
    [Cyrillic] kyrilliske
   *[Latin] latinske
}
# $alike: the letters that look alike, in pairs, the first script's first: "ϲ c, ο o, ν v".
ocr-languages-scripts-alike = Det { $a } alfabetet leses sammen med det { $b }: bokstaver som ligner hverandre i de to ({ $alike }), forveksles ofte, og hele ord blir feil. Ta bort de andre hvis teksten bare har ett alfabet.

## The strip of the pages of a PDF, drawn small, to choose a page from.

ocr-strip = Sidene
ocr-strip-page = Side { $number }
# A page that could not be drawn, where nothing more is said of why.
ocr-strip-page-failed = Ikke tegnet
# $from and $to: the first and the last of the pages, counted from one, that were to be drawn together.
ocr-strip-failed = Side { $from }–{ $to } kunne ikke tegnes.

# The panes of the workbench: the picture of the page in view, the text the
# PDF has for it, what Tesseract read of it with the page's trials, and the
# column of the reading settings beside them. The panes' titles and their
# lines on a page without text are ocr-text-page, ocr-text-title and
# ocr-text-page-none above; the blocks drawn on the picture, ocr-tried-blocks.

ocr-settings-heading = OCR-innstillinger
# The button under the reading settings: the page in view is read with them.
ocr-settings-try = Prøv side { $page }
# A trial's settings said in a line, where no language was chosen: Tesseract then reads English.
ocr-settings-said-no-language = Engelsk (standard)
# A trial's settings said in a line, where the page was made black and white before it was read.
ocr-settings-said-contrast = svart-hvitt
# How large the picture of the page is shown: the whole page in the pane, or its own size, or twice that.
ocr-picture-size = Størrelsen på bildet
ocr-picture-fit = Hele siden
ocr-picture-actual = 100 %
ocr-picture-double = 200 %
# The alternative text of the picture of the page in view.
ocr-picture-alt = Side { $label }
ocr-pane-translated = Dekod glyfnavn
ocr-pane-sound = Lesbar tekst
ocr-pane-poor = Uleselig tekst
ocr-pane-tesseract = OCR-tekst
ocr-pane-try-hint = Trykk «Prøv side { $page }» for å lese denne siden med innstillingene ved siden av.
# How sure Tesseract was of a page tried, in one line: "Page 40: Low confidence (73%) · 89 of 251 words unsure". Low is under 80, good up to 89, high from 90.
ocr-tried-page = Side { $label }:
ocr-confidence-low = Lav sikkerhet ({ $confidence } %)
ocr-confidence-good = God sikkerhet ({ $confidence } %)
ocr-confidence-high = Høy sikkerhet ({ $confidence } %)
ocr-tried-unsure = { $unsure ->
    [0] ingen usikre ord
   *[other] { $unsure } av { $words } ord usikre
}
ocr-tried-low-hint = Under 80 %: prøv et annet språk, frakturmodellen for gotisk skrift eller et annet oppsett av siden.
# The tooltip of a word Tesseract was unsure of.
ocr-pane-unsure-word = Lest med en sikkerhet på { $confidence } %
# Said after the line over the settings, where the pages selected are read in different ways: a change holds for all of them.
ocr-settings-scope-differ = (leses på ulike måter)
# Over the list of the page's trials, each said by the settings it was read with.
ocr-trials = Prøvd med
ocr-trial-confidence = { $confidence } %
ocr-trial-nothing = Ingenting lest
ocr-trial-use = Bruk disse innstillingene

# The pages of the workbench

# The line over the strip of pages says what each page gets: the text the PDF has, or what Tesseract reads.
ocr-pages-said-pdf = { $pages ->
    [one] Siden tar teksten PDF-en har.
   *[other] Alle de { $pages } sidene tar teksten PDF-en har.
}
ocr-pages-said-read = { $pages ->
    [one] Siden leses med Tesseract.
   *[other] Alle de { $pages } sidene leses med Tesseract.
}
ocr-pages-said-both = { $pdf ->
    [one] Én side tar teksten PDF-en har;
   *[other] { $pdf } sider tar teksten PDF-en har;
} { $read ->
    [one] én leses med Tesseract.
   *[other] { $read } leses med Tesseract.
}
# Where Tesseract is not installed, and pages are to be read.
ocr-pages-said-unreadable = { $pages ->
    [one] Siden kan ikke leses: Tesseract er ikke installert.
   *[other] Ingen av de { $pages } sidene kan leses: Tesseract er ikke installert.
}
ocr-pages-said-both-unreadable = { $pdf ->
    [one] Én side tar teksten PDF-en har;
   *[other] { $pdf } sider tar teksten PDF-en har;
} { $read ->
    [one] én kan ikke leses uten Tesseract.
   *[other] { $read } kan ikke leses uten Tesseract.
}
ocr-pages-said-picture = Teksten leses fra bildet.
ocr-pages-said-picture-unreadable = Teksten i bildet kan ikke leses uten Tesseract.
# What the actions beside it hold for: every page, or those selected ($pages: "pages 39–120", as ocr-pages-selection says them).
ocr-pages-scope-all = { $pages ->
    [one] For siden
   *[other] For alle de { $pages } sidene
}
ocr-pages-scope = For { $pages }
# Pages selected, as they stand in a sentence: "page 280", "pages 3–5, 9".
ocr-pages-selection = { $count ->
    [one] side { $pages }
   *[other] sidene { $pages }
}
ocr-pages-all = Alle sidene
ocr-pages-pdf = PDF-ens tekst
ocr-pages-pdf-hint = Disse sidene tar teksten PDF-en har. Sider uten tekst leses likevel.
ocr-pages-read = Les med Tesseract
ocr-pages-read-hint = Disse sidene leses på nytt fra bilder av dem, uansett hvilken tekst de har.
ocr-pages-decide = Avgjør etter hvor god teksten er
ocr-pages-decide-hint = Side for side: tekst som er lesbar, brukes som den er; tekst som ikke er det, og sider uten tekst, leses med Tesseract.

# The mark in the corner of a page in the strip, saying what it gets.
ocr-strip-source-pdf = PDF
ocr-strip-source-read = Leses
ocr-strip-source-pdf-hint = Tar teksten PDF-en har.
ocr-strip-source-read-hint = Leses med Tesseract.
ocr-strip-poor = Uleselig tekst
# The band over a stretch of pages read alike: its languages, the resolution where it is not 300, the layout where it is told, and black and white.
ocr-strip-band-none = Engelsk (standard)
ocr-strip-band-dpi = { $dpi } dpi
# Black and white, in short.
ocr-strip-band-contrast = S/H
ocr-strip-band-hint = { $count ->
    [one] Side { $from }: { $said }
   *[other] Sidene { $from }–{ $to }: { $said }
}

# The summary of a reading, as the dialog opens: what the file is, said in parts joined by commas.
ocr-summary-pages = { $pages ->
    [one] Én side
   *[other] { $pages } sider
}
ocr-summary-scanned = skannet med { $dpi } dpi
ocr-summary-no-text = { $pages ->
    [one] uten egen tekst
   *[other] uten egen tekst
}
ocr-summary-text-all = { $pages ->
    [one] med egen tekst
   *[other] alle med egen tekst
}
ocr-summary-text-some = { $with ->
    [one] én av dem med egen tekst
   *[other] { $with } av dem med egen tekst
}
ocr-summary-poor = { $poor ->
    [one] hvorav én ikke har lesbar tekst
   *[other] hvorav { $poor } ikke har lesbar tekst
}
ocr-summary-poor-all = som ikke er lesbar
# Over the choice of what every page takes.
ocr-summary-whole = Tekstkilde
ocr-summary-mixed = Valgt side for side. Et valg her gjelder alle sidene igjen.
# Under the reading settings, where no page is to be read with Tesseract.
ocr-summary-idle = Ingen side leses med Tesseract.
ocr-summary-pages-open = Se på sidene og prøv dem …
ocr-summary-picture-open = Prøv det …
ocr-summary-back = Tilbake til oversikten

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Tesseract's Fraktur model, among the languages of the text: named for the type it reads, then for the language it was trained on.
ocr-language-fraktur-german = Fraktur (gotisk skrift), tysk
# Glaukopis's own Fraktur model: Tesseract's, taught æ, ø and å on Norwegian books; it reads Danish as well.
ocr-language-fraktur-norwegian = Fraktur (gotisk skrift), norsk og dansk
# Under the languages of the text, where a model of Gothic type is installed and neither Norwegian nor Danish is chosen.
ocr-languages-fraktur-hint = Bøker trykt med gotisk skrift, slik norske, danske, svenske og tyske bøker ofte ble før omkring 1900, leses med Fraktur (gotisk skrift), tysk, valgt først eller alene, uansett språk. Den kjenner ikke æ, ø og å; norske og danske bøker leses med Fraktur (gotisk skrift), norsk og dansk, som gjør det.
# The same, where Norwegian or Danish is chosen.
ocr-languages-fraktur-hint-dan = Norske og danske bøker trykt med gotisk skrift, slik mange ble før omkring 1900, leses med Fraktur (gotisk skrift), norsk og dansk, valgt først eller alene, uansett hvilke språk som står ved siden av: den kjenner æ, ø og å, som den tyske ikke gjør.
