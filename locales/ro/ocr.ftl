# Text read from PDFs and pictures by Tesseract: in the dialog of files
# brought in, in the files of a reference, in the store of pictures, and in
# the settings. See locales/README.md.

## Reading

ocr-filter = PDF-uri și imagini
ocr-no-tesseract = Tesseract, care citește textul din imagini, nu este instalat sau nu a putut fi găsit. Instalați-l cu gestionarul de pachete al sistemului, cu datele limbilor pe care le citiți (pe Arch: tesseract și tesseract-data-eng, tesseract-data-ron și așa mai departe), sau spuneți în setări unde este.
ocr-failed = Textul nu s-a putut citi.
ocr-looking = Se privește { $file }…
ocr-about-picture = Textul se citește din imagine.

ocr-read = Citește textul
ocr-read-text-pages = Ia paginile care au text
ocr-take-text = Ia textul
ocr-reading = Se citește { $file }…
ocr-reading-pages = { $total ->
    [one] { $done } din { $total } pagină citită
    [few] { $done } din { $total } pagini citite
   *[other] { $done } din { $total } de pagini citite
}
ocr-reading-hint = O pagină ia câteva secunde. Anulează oprește citirea.

## How the text is read: what to try when a reading goes badly

ocr-how-dpi = Rezoluția, în puncte pe inch
ocr-how-layout = Așezarea paginii
ocr-how-layout-auto = Cum socotește Tesseract
ocr-how-layout-column = O coloană
ocr-how-layout-block = Un bloc de text
ocr-how-layout-sparse = Text răzleț
ocr-how-contrast = Alb și negru
ocr-how-hint = Ce să încercați când o citire merge prost: o rezoluție mai mare pentru literele mici, o coloană acolo unde coloanele se încurcă, un bloc de text pentru un singur paragraf și alb și negru pentru un tipar șters sau neuniform.

## The languages of the text

ocr-languages = Limbile textului
ocr-languages-hint = Cea mai probabilă prima. Fiecare în plus face citirea mai înceată, și nu întotdeauna mai bună.
ocr-language-add = Adaugă o limbă…
ocr-language-remove = Scoate { $language }
# A script rather than a language: "Latin script".
ocr-language-script = scrierea { $script }
ocr-language-fraktur = { $language }, Fraktur
ocr-language-old = { $language }, mai veche
ocr-language-vertical = { $language }, scrisă pe verticală

## A PDF of the library made searchable

ocr-searchable-button = Fă-l căutabil…
ocr-searchable-title = Fă PDF-ul căutabil
ocr-searchable-damaged = PDF-ul nu s-a putut desface ca să fie modificat: poate fi stricat. Textul lui poate fi totuși adus într-un proiect ca hartă.
ocr-searchable-make = Fă-l căutabil
ocr-searchable-done = { $count ->
    [one] PDF-ul se poate căuta: s-a citit o pagină
    [few] PDF-ul se poate căuta: s-au citit { $count } pagini
   *[other] PDF-ul se poate căuta: s-au citit { $count } de pagini
}
ocr-searchable-failed = { $count ->
    [one] O pagină nu s-a putut citi.
    [few] { $count } pagini nu s-au putut citi.
   *[other] { $count } de pagini nu s-au putut citi.
}

## A PDF of the library read into a document, as a tree of elements

ocr-map-title = O hartă a textului
ocr-map-into = În proiectul
ocr-map-new-project = Un proiect nou, numit după el
ocr-map-making = Se face harta…
ocr-map-failed = Harta nu s-a putut face.

## The text of a picture of the store

ocr-picture-title = Textul din imagine
ocr-picture-empty = Nu s-a găsit niciun text în imagine.
ocr-picture-copy = Copiază
ocr-picture-copied = Textul este copiat
ocr-picture-map = Fă o hartă din el

## Tesseract in the settings

ocr-settings-looking = Se caută…
ocr-settings-missing = Nu s-a găsit. Este nevoie de el ca să se citească text din scanări și imagini. Instalați tesseract cu gestionarul de pachete al sistemului, cu datele limbilor pe care le citiți (pe Arch: tesseract-data-ron pentru română, tesseract-data-eng pentru engleză, tesseract-data-grc pentru greaca veche, …), sau spuneți mai jos unde este.
ocr-settings-by-itself = Găsit de la sine
ocr-settings-where = Unde este Tesseract
ocr-settings-look-failed = Tesseract nu a putut fi căutat
ocr-settings-has-none = Nu are datele niciunei limbi: instalați-le pe ale uneia, precum tesseract-data-ron.
ocr-settings-first = Se citește la început în
ocr-settings-how = Cum se citește textul la început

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
