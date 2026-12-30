# What the core says of text read from PDFs and pictures, in English.
# See locales/README.md.

## What a file is.

ocr-kind-pdf = PDF
ocr-numbers-of-lines = Linjer
ocr-numbers-of-pages = Sider
ocr-no-headings = Inga overskrift vart funnen: sidene er elementa.
ocr-kind-picture = Bilete

## When text cannot be read.

ocr-stopped = Lesinga vart stoppa.
ocr-no-language = Tesseract har ikkje data for språket «{ $language }».
ocr-no-languages = Tesseract har ikkje data for noko språk. Importer eitt under Innstillingar › Program, eller installer eitt med pakkehandsamaren på systemet ditt, til dømes tesseract-data-eng på Arch.
ocr-not-pdf = «{ $file }» er ikkje ein PDF.
ocr-no-pages = «{ $file }» har ingen sider.
ocr-locked = «{ $file }» er låst med passord, og sidene kan ikkje teiknast.
ocr-unreadable = «{ $file }» kunne ikkje lesast som PDF. Fila kan vere skadd.
ocr-page-not-drawn = Side { $page } kunne ikkje teiknast.
ocr-no-such-page = PDF-en har inga side { $page }: den har { $pages }.
ocr-reading-gone = Lesinga er ikkje lenger teken vare på: les fila på nytt.
ocr-picture-unreadable = Biletet kunne ikkje lesast: { $message }
ocr-not-made = Tesseract laga ikkje { $path }.
ocr-not-made-said = Tesseract laga ikkje { $path }. Meldinga var: { $message }
ocr-drawing = Ei teikning (SVG) har ikkje noko bilete å lese tekst frå.
ocr-child-time = Det tok for lang tid å lese «{ $file }», og lesinga vart stoppa. Fila kan vere skadd, eller laga slik at den ikkje kan lesast.
ocr-child-memory = Det kravde for mykje minne å lese «{ $file }», og lesinga vart stoppa. Fila kan vere skadd, eller laga slik at den ikkje kan lesast.
ocr-child-failed = «{ $file }» kunne ikkje lesast: { $message }
ocr-child-not-started = «{ $file }» kunne ikkje lesast, fordi ingen prosess kunne startast for å lese den: { $message }

## Making a PDF searchable.

ocr-searchable-locked = PDF-en er låst, og kan ikkje gjerast søkbar. Teksten kan likevel hentast inn i eit dokument som element.
ocr-searchable-unreadable = PDF-en kunne ikkje gjerast søkbar: { $message }
ocr-not-whole = det som vart laga, kunne ikkje lesast heilt inn att, og vart ikkje teke vare på.

## What the one who reads a PDF should know, before the elements are made.

ocr-remark-failed = Side { $page } kunne ikkje lesast: { $message }
ocr-remark-more-failed = { $count ->
    [one] Éi side til kunne ikkje lesast.
   *[other] { $count } sider til kunne ikkje lesast.
}
ocr-remark-empty = Ingen tekst vart funnen.
ocr-remark-poorly = { $count ->
    [one] Éi side vart lesen dårleg: { $pages }. Eit anna språk, frakturmodellen for gotisk skrift eller eit anna oppsett av sida kan lese den betre; prøv den før du les den på nytt.
   *[other] { $count } sider vart lesne dårleg: { $pages }. Eit anna språk, frakturmodellen for gotisk skrift eller eit anna oppsett av sida kan lese dei betre; prøv ei side før du les alle på nytt.
}

## What a reading of a PDF came to (ADR 0044).

ocr-remark-counts = { $read ->
    [0] Inga side lesen av Tesseract
    [one] Éi side lesen av Tesseract
   *[other] { $read } sider lesne av Tesseract
}, { $taken ->
    [0] ingen tekne frå teksten PDF-en har sjølv
    [one] éi teken frå teksten PDF-en har sjølv
   *[other] { $taken } tekne frå teksten PDF-en har sjølv
}, { $failed ->
    [0] ingen som ikkje kunne lesast.
    [one] éi som ikkje kunne lesast.
   *[other] { $failed } som ikkje kunne lesast.
}
# Stands in the element in the place of a page that could not be read.
ocr-page-failed-line = [Denne sida kunne ikkje lesast: { $message }]
ocr-why-no-tesseract = Tesseract, som les tekst i bilete, er ikkje installert.

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Under pages read poorly, where the language read was once set in Gothic type, and neither Norwegian nor Danish was read.
ocr-remark-fraktur = Bøker i gotisk skrift, slik mange norske, danske, svenske og tyske bøker var før kring 1900, blir lesne med Fraktur (gotisk skrift), tysk, vald først eller åleine, same kva språk dei er på. Den kjenner ikkje æ, ø og å, og les dei som e, o og a.
# The same, where Norwegian or Danish was read: the Fraktur model of Glaukopis's server that knows æ, ø and å.
ocr-remark-fraktur-dan = Norske og danske bøker i gotisk skrift, slik mange var før kring 1900, blir lesne med Fraktur (gotisk skrift), norsk og dansk, importert frå tenaren til Glaukopis og vald først eller åleine, same kva språk som står ved sida av: den kjenner æ, ø og å, og det gjer ikkje den tyske.

# Making a PDF of a stack: none of its images or texts could be made a page.
ocr-book-no-pages = Ingenting kunne gjerast til ei side.
