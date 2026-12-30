# What the core says of text read from PDFs and pictures, in English.
# See locales/README.md.

## What a file is.

ocr-kind-pdf = PDF
ocr-numbers-of-lines = Regels
ocr-numbers-of-pages = Pagina's
ocr-no-headings = Er is geen kop gevonden: de pagina's zijn de elementen.
ocr-kind-picture = Afbeelding

## When text cannot be read.

ocr-stopped = Het lezen is gestopt.
ocr-no-language = Tesseract heeft geen gegevens voor de taal ‘{ $language }’.
ocr-no-languages = Tesseract heeft voor geen enkele taal gegevens. Importeer er een onder Instellingen › Programma's, of installeer er een met het pakketbeheer van je systeem, zoals tesseract-data-nld op Arch.
ocr-not-pdf = ‘{ $file }’ is geen PDF.
ocr-no-pages = ‘{ $file }’ heeft geen pagina's.
ocr-locked = ‘{ $file }’ is met een wachtwoord vergrendeld, en zijn pagina's kunnen niet worden getekend.
ocr-unreadable = ‘{ $file }’ kon niet als PDF worden gelezen. Het is misschien beschadigd.
ocr-page-not-drawn = Pagina { $page } kon niet worden getekend.
ocr-no-such-page = De PDF heeft geen pagina { $page }: hij heeft er { $pages }.
ocr-reading-gone = Wat is gelezen, is niet meer bewaard: lees het bestand opnieuw.
ocr-picture-unreadable = De afbeelding kon niet worden gelezen: { $message }
ocr-not-made = Tesseract heeft { $path } niet gemaakt.
ocr-not-made-said = Tesseract heeft { $path } niet gemaakt en zei: { $message }
ocr-drawing = Een tekening (SVG) heeft geen afbeelding in zich om tekst uit te lezen.
ocr-child-time = Het lezen van ‘{ $file }’ duurde langer dan is toegestaan, en is gestopt. Het bestand is misschien beschadigd, of gemaakt op een manier die niet kan worden gelezen.
ocr-child-memory = Het lezen van ‘{ $file }’ gebruikte meer geheugen dan is toegestaan, en is gestopt. Het bestand is misschien beschadigd, of gemaakt op een manier die niet kan worden gelezen.
ocr-child-failed = ‘{ $file }’ kon niet worden gelezen: { $message }
ocr-child-not-started = ‘{ $file }’ kon niet worden gelezen, omdat er geen proces kon worden gestart om het in te lezen: { $message }

## Making a PDF searchable.

ocr-searchable-locked = De PDF is vergrendeld en kan niet doorzoekbaar worden gemaakt. De tekst ervan kan nog wel als elementen in een document worden binnengehaald.
ocr-searchable-unreadable = De PDF kon niet doorzoekbaar worden gemaakt: { $message }
ocr-not-whole = wat is gemaakt, kwam niet heel terug bij het teruglezen, en is niet bewaard.

## What the one who reads a PDF should know, before the elements are made.

ocr-remark-failed = Pagina { $page } kon niet worden gelezen: { $message }
ocr-remark-more-failed = { $count ->
    [one] Nog één pagina kon niet worden gelezen.
   *[other] Nog { $count } pagina's konden niet worden gelezen.
}
ocr-remark-empty = Er is geen tekst gevonden.
ocr-remark-poorly = { $count ->
    [one] Eén pagina is slecht gelezen: { $pages }. Een andere taal, het Fraktur-model voor gotische letters, of een andere indeling leest die misschien beter; probeer dat voordat je de pagina opnieuw leest.
   *[other] { $count } pagina's zijn slecht gelezen: { $pages }. Een andere taal, het Fraktur-model voor gotische letters, of een andere indeling leest ze misschien beter; probeer één pagina voordat je ze alle opnieuw leest.
}

## What a reading of a PDF came to (ADR 0044).

ocr-remark-counts = { $read ->
    [0] Geen pagina gelezen door Tesseract
    [one] Eén pagina gelezen door Tesseract
   *[other] { $read } pagina's gelezen door Tesseract
}, { $taken ->
    [0] geen overgenomen uit de eigen tekst van de PDF
    [one] één overgenomen uit de eigen tekst van de PDF
   *[other] { $taken } overgenomen uit de eigen tekst van de PDF
}, { $failed ->
    [0] geen die niet kon worden gelezen.
    [one] één die niet kon worden gelezen.
   *[other] { $failed } die niet konden worden gelezen.
}
# Stands in the element in the place of a page that could not be read.
ocr-page-failed-line = [Deze pagina kon niet worden gelezen: { $message }]
ocr-why-no-tesseract = Tesseract, dat tekst in afbeeldingen leest, is niet geïnstalleerd.

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Under pages read poorly, where the language read was once set in Gothic type, and neither Norwegian nor Danish was read.
ocr-remark-fraktur = Boeken in gotische letter, zoals veel Noorse, Deense, Zweedse en Duitse voor ongeveer 1900 waren, worden gelezen met Fraktur (gotische letter), Duits, als eerste of als enige gekozen, wat hun taal ook is. Het kent geen æ, ø of å, en leest ze als e, o en a.
# The same, where Norwegian or Danish was read: the Fraktur model of Glaukopis's server that knows æ, ø and å.
ocr-remark-fraktur-dan = Noorse en Deense boeken in gotische letter, zoals er voor ongeveer 1900 veel waren, worden gelezen met Fraktur (gotische letter), Noors en Deens, geïmporteerd van de server van Glaukopis en als eerste of als enige gekozen, wat de talen ernaast ook zijn: het kent æ, ø en å, wat het Duitse niet doet.

# Making a PDF of a stack: none of its images or texts could be made a page.
ocr-book-no-pages = Van niets kon een pagina worden gemaakt.
