# What the core says of text read from PDFs and pictures, in English.
# See locales/README.md.

## What a file is.

ocr-kind-pdf = PDF
ocr-numbers-of-lines = Rânduri
ocr-numbers-of-pages = Pagini
ocr-no-headings = Nu s-a găsit niciun titlu: paginile sunt elementele.
ocr-kind-picture = Imagine

## When text cannot be read.

ocr-stopped = Citirea a fost oprită.
ocr-no-language = Tesseract nu are date pentru limba „{ $language }”.
ocr-no-languages = Tesseract nu are date pentru nicio limbă. Importați una din Setări › Programe sau instalați una cu gestionarul de pachete al sistemului, precum tesseract-data-eng pe Arch.
ocr-not-pdf = „{ $file }” nu este un PDF.
ocr-no-pages = „{ $file }” nu are pagini.
ocr-locked = „{ $file }” este blocat cu o parolă, iar paginile lui nu se pot desena.
ocr-unreadable = „{ $file }” nu s-a putut citi ca PDF. Poate fi stricat.
ocr-page-not-drawn = Pagina { $page } nu s-a putut desena.
ocr-no-such-page = PDF-ul nu are pagina { $page }: are { $pages }.
ocr-reading-gone = Citirea nu mai este păstrată: citiți fișierul din nou.
ocr-picture-unreadable = Imaginea nu s-a putut citi: { $message }
ocr-not-made = Tesseract nu a făcut { $path }.
ocr-not-made-said = Tesseract nu a făcut { $path }. A spus: { $message }
ocr-drawing = Un desen (SVG) nu are în el nicio imagine din care să se citească text.
ocr-child-time = Citirea fișierului „{ $file }” a durat mai mult decât are voie și a fost oprită. Fișierul poate fi stricat, sau făcut într-un fel care nu se poate citi.
ocr-child-memory = Citirea fișierului „{ $file }” a luat mai multă memorie decât are voie și a fost oprită. Fișierul poate fi stricat, sau făcut într-un fel care nu se poate citi.
ocr-child-failed = „{ $file }” nu s-a putut citi: { $message }
ocr-child-not-started = „{ $file }” nu s-a putut citi, fiindcă nu s-a putut porni niciun proces care să-l citească: { $message }

## Making a PDF searchable.

ocr-searchable-locked = PDF-ul este blocat și nu poate primi text căutabil. Textul lui poate fi totuși adus într-un document ca elemente.
ocr-searchable-unreadable = PDF-ul nu a putut primi text căutabil: { $message }
ocr-not-whole = la recitire, ce s-a făcut nu era întreg, așa că nu a fost păstrat.

## What the one who reads a PDF should know, before the elements are made.

ocr-remark-failed = Pagina { $page } nu s-a putut citi: { $message }
ocr-remark-more-failed = { $count ->
    [one] Încă o pagină nu s-a putut citi.
    [few] Încă { $count } pagini nu s-au putut citi.
   *[other] Încă { $count } de pagini nu s-au putut citi.
}
ocr-remark-empty = Nu s-a găsit niciun text.
ocr-remark-poorly = { $count ->
    [one] O pagină s-a citit prost: { $pages }. Altă limbă, modelul Fraktur pentru literele gotice sau altă așezare a paginii o pot citi mai bine; încercați-o înainte de a o citi din nou.
    [few] { $count } pagini s-au citit prost: { $pages }. Altă limbă, modelul Fraktur pentru literele gotice sau altă așezare a paginii le pot citi mai bine; încercați o pagină înainte de a le citi din nou pe toate.
   *[other] { $count } de pagini s-au citit prost: { $pages }. Altă limbă, modelul Fraktur pentru literele gotice sau altă așezare a paginii le pot citi mai bine; încercați o pagină înainte de a le citi din nou pe toate.
}

## What a reading of a PDF came to (ADR 0044).

ocr-remark-counts = { $read ->
    [0] Nicio pagină citită de Tesseract
    [one] O pagină citită de Tesseract
    [few] { $read } pagini citite de Tesseract
   *[other] { $read } de pagini citite de Tesseract
}, { $taken ->
    [0] niciuna luată din textul propriu al PDF-ului
    [one] una luată din textul propriu al PDF-ului
    [few] { $taken } luate din textul propriu al PDF-ului
   *[other] { $taken } luate din textul propriu al PDF-ului
}, { $failed ->
    [0] niciuna care să nu se fi putut citi.
    [one] una care nu s-a putut citi.
    [few] { $failed } care nu s-au putut citi.
   *[other] { $failed } care nu s-au putut citi.
}
# Stands in the element in the place of a page that could not be read.
ocr-page-failed-line = [Această pagină nu s-a putut citi: { $message }]
ocr-why-no-tesseract = Tesseract, care citește textul din imagini, nu este instalat.

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Under pages read poorly, where the language read was once set in Gothic type, and neither Norwegian nor Danish was read.
ocr-remark-fraktur = Cărțile cu litere gotice, cum au fost multe cărți norvegiene, daneze, suedeze și germane înainte de aproximativ 1900, se citesc cu Fraktur (litere gotice), germană, aleasă prima sau singură, oricare le-ar fi limba. Nu cunoaște æ, ø și å și le citește ca e, o și a.
# The same, where Norwegian or Danish was read: the Fraktur model of Glaukopis's server that knows æ, ø and å.
ocr-remark-fraktur-dan = Cărțile norvegiene și daneze cu litere gotice, cum au fost multe înainte de aproximativ 1900, se citesc cu Fraktur (litere gotice), norvegiană și daneză, importată de pe serverul lui Glaukopis și aleasă prima sau singură, oricare ar fi limbile de lângă ea: cunoaște æ, ø și å, pe care cea germană nu le cunoaște.

# Making a PDF of a stack: none of its images or texts could be made a page.
ocr-book-no-pages = Din nimic nu s-a putut face o pagină.
