# Text read from PDFs and pictures by Tesseract: in the dialog of files
# brought in, in the files of a reference, in the store of pictures, and in
# the settings. See locales/README.md.

## Reading

ocr-filter = PDF's en afbeeldingen
ocr-no-tesseract = Tesseract, dat tekst in afbeeldingen leest, is niet geïnstalleerd of kon niet worden gevonden. Installeer het met de pakketbeheerder van je systeem, met de gegevens van de talen die je leest (op Arch: tesseract en tesseract-data-nld, tesseract-data-eng enzovoort), of zeg in de instellingen waar het staat.
ocr-failed = De tekst kon niet worden gelezen.
ocr-looking = { $file } wordt bekeken…
ocr-about-picture = De tekst wordt uit de afbeelding gelezen.

ocr-read = De tekst lezen
ocr-read-text-pages = De pagina's met tekst overnemen
ocr-take-text = De tekst overnemen
ocr-reading = { $file } wordt gelezen…
ocr-reading-pages = { $done } van { $total } pagina's gelezen
ocr-reading-hint = Een pagina duurt een paar seconden. Annuleren stopt het lezen.

## How the text is read: what to try when a reading goes badly

ocr-how-dpi = Resolutie, in punten per inch
ocr-how-layout = Indeling van de pagina
ocr-how-layout-auto = Zoals Tesseract het inschat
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
ocr-language-vertical = { $language }, verticaal geschreven

## A PDF of the library made searchable

ocr-searchable-button = Doorzoekbaar maken…
ocr-searchable-title = De PDF doorzoekbaar maken
ocr-searchable-damaged = De PDF kon niet uit elkaar worden gehaald om te worden veranderd: hij is misschien beschadigd. Zijn tekst kan wel als mindmap in een project worden binnengehaald.
ocr-searchable-make = Doorzoekbaar maken
ocr-searchable-done = { $count ->
    [one] De PDF is doorzoekbaar: één pagina is gelezen
   *[other] De PDF is doorzoekbaar: { $count } pagina's zijn gelezen
}
ocr-searchable-failed = { $count ->
    [one] Eén pagina kon niet worden gelezen.
   *[other] { $count } pagina's konden niet worden gelezen.
}

## A PDF of the library read into a document, as a tree of elements

ocr-map-title = Een mindmap van de tekst
ocr-map-into = In het project
ocr-map-new-project = Een nieuw project, ernaar genoemd
ocr-map-making = De mindmap wordt gemaakt…
ocr-map-failed = De mindmap kon niet worden gemaakt.

## The text of a picture of the store

ocr-picture-title = De tekst in de afbeelding
ocr-picture-empty = Er is geen tekst in de afbeelding gevonden.
ocr-picture-copy = Kopiëren
ocr-picture-copied = De tekst is gekopieerd
ocr-picture-map = Er een mindmap van maken

## Tesseract in the settings

ocr-settings-looking = Zoeken…
ocr-settings-missing = Niet gevonden. Nodig om tekst uit scans en afbeeldingen te lezen. Installeer tesseract met de pakketbeheerder van je systeem, met de gegevens van de talen die je leest (tesseract-data-nld voor Nederlands op Arch, tesseract-data-eng voor Engels, tesseract-data-grc voor Oudgrieks, …), of zeg hieronder waar het staat.
ocr-settings-by-itself = Vanzelf gevonden
ocr-settings-where = Waar Tesseract staat
ocr-settings-look-failed = Er kon niet naar Tesseract worden gezocht
ocr-settings-has-none = Het heeft van geen enkele taal gegevens: installeer die van een taal, zoals tesseract-data-nld.
ocr-settings-first = Eerst lezen in
ocr-settings-how = Hoe tekst eerst wordt gelezen

## What becomes of the text a PDF has (the same in every dialog that reads one).

## What is found of the text a PDF has, and what can be done with it (ADR 0044).

## The shape of the pages, and scripts whose letters look alike (ADR 0045).

## The strip of the pages of a PDF, drawn small, to choose a page from.

# The panes of the workbench: the picture of the page in view, the text the
# PDF has for it, what Tesseract read of it with the page's trials, and the
# column of the reading settings beside them. The panes' titles and their
# lines on a page without text are ocr-text-page, ocr-text-title and
# ocr-text-page-none above; the blocks drawn on the picture, ocr-tried-blocks.

# The pages of the workbench

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.
