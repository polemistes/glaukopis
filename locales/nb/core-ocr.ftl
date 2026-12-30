# What the core says of text read from PDFs and pictures, in English.
# See locales/README.md.

## What a file is.

ocr-kind-pdf = PDF
ocr-numbers-of-lines = Linjer
ocr-numbers-of-pages = Sider
ocr-no-headings = Ingen overskrift ble funnet: sidene er elementene.
ocr-kind-picture = Bilde

## When text cannot be read.

ocr-stopped = Lesingen ble stoppet.
ocr-no-language = Tesseract har ikke data for språket «{ $language }».
ocr-no-languages = Tesseract har ikke data for noe språk. Importer ett under Innstillinger › Programmer, eller installer ett med pakkebehandleren på systemet, for eksempel tesseract-data-eng på Arch.
ocr-not-pdf = «{ $file }» er ikke en PDF.
ocr-no-pages = «{ $file }» har ingen sider.
ocr-locked = «{ $file }» er låst med passord, og sidene kan ikke tegnes.
ocr-unreadable = «{ $file }» kunne ikke leses som PDF. Den kan være skadet.
ocr-page-not-drawn = Side { $page } kunne ikke tegnes.
ocr-no-such-page = PDF-en har ingen side { $page }: den har { $pages }.
ocr-reading-gone = Lesingen er ikke lenger tatt vare på: les filen på nytt.
ocr-picture-unreadable = Bildet kunne ikke leses: { $message }
ocr-not-made = Tesseract laget ikke { $path }.
ocr-not-made-said = Tesseract laget ikke { $path }. Meldingen var: { $message }
ocr-drawing = En tegning (SVG) har ikke noe bilde å lese tekst fra.
ocr-child-time = Det tok for lang tid å lese «{ $file }», og lesingen ble stoppet. Filen kan være skadet, eller laget slik at den ikke kan leses.
ocr-child-memory = Det krevde for mye minne å lese «{ $file }», og lesingen ble stoppet. Filen kan være skadet, eller laget slik at den ikke kan leses.
ocr-child-failed = «{ $file }» kunne ikke leses: { $message }
ocr-child-not-started = «{ $file }» kunne ikke leses, fordi ingen prosess kunne startes for å lese den: { $message }

## Making a PDF searchable.

ocr-searchable-locked = PDF-en er låst, og kan ikke gjøres søkbar. Teksten kan likevel tas inn i et dokument som elementer.
ocr-searchable-unreadable = PDF-en kunne ikke gjøres søkbar: { $message }
ocr-not-whole = det som ble laget, kunne ikke leses helt igjen, og ble ikke beholdt.

## What the one who reads a PDF should know, before the elements are made.

ocr-remark-failed = Side { $page } kunne ikke leses: { $message }
ocr-remark-more-failed = { $count ->
    [one] Én side til kunne ikke leses.
   *[other] { $count } sider til kunne ikke leses.
}
ocr-remark-empty = Ingen tekst ble funnet.
ocr-remark-poorly = { $count ->
    [one] Én side ble lest dårlig: { $pages }. Et annet språk, frakturmodellen for gotisk skrift eller et annet oppsett av siden kan lese den bedre; prøv den før du leser den på nytt.
   *[other] { $count } sider ble lest dårlig: { $pages }. Et annet språk, frakturmodellen for gotisk skrift eller et annet oppsett av siden kan lese dem bedre; prøv en side før du leser alle på nytt.
}

## What a reading of a PDF came to (ADR 0044).

ocr-remark-counts = { $read ->
    [0] Ingen side lest av Tesseract
    [one] Én side lest av Tesseract
   *[other] { $read } sider lest av Tesseract
}, { $taken ->
    [0] ingen tatt fra PDF-ens egen tekst
    [one] én tatt fra PDF-ens egen tekst
   *[other] { $taken } tatt fra PDF-ens egen tekst
}, { $failed ->
    [0] ingen som ikke kunne leses.
    [one] én som ikke kunne leses.
   *[other] { $failed } som ikke kunne leses.
}
# Stands in the element in the place of a page that could not be read.
ocr-page-failed-line = [Denne siden kunne ikke leses: { $message }]
ocr-why-no-tesseract = Tesseract, som leser tekst i bilder, er ikke installert.

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Under pages read poorly, where the language read was once set in Gothic type, and neither Norwegian nor Danish was read.
ocr-remark-fraktur = Bøker med gotisk skrift, slik mange norske, danske, svenske og tyske bøker hadde før omkring 1900, leses med Fraktur (gotisk skrift), tysk, valgt først eller alene, uansett språk. Den kjenner ikke æ, ø og å, og leser dem som e, o og a.
# The same, where Norwegian or Danish was read: the Fraktur model of Glaukopis's server that knows æ, ø and å.
ocr-remark-fraktur-dan = Norske og danske bøker med gotisk skrift, slik mange hadde før omkring 1900, leses med Fraktur (gotisk skrift), norsk og dansk, hentet fra serveren til Glaukopis og valgt først eller alene, uansett hvilke språk som står ved siden av: den kjenner æ, ø og å, og det gjør ikke den tyske.

# Making a PDF of a stack: none of its images or texts could be made a page.
ocr-book-no-pages = Ingenting kunne gjøres til en side.
