# Text read from PDFs and pictures by Tesseract: in the dialog of files
# brought in, in the files of a reference, in the store of pictures, and in
# the settings. See locales/README.md.

## Reading

ocr-filter = PDF-uri și imagini
ocr-no-tesseract = Tesseract, care citește textul din imagini, nu este instalat sau nu a putut fi găsit. Instalați-l cu gestionarul de pachete al sistemului, cu datele limbilor pe care le citiți (pe Arch: tesseract și tesseract-data-eng, tesseract-data-ron și așa mai departe), sau spuneți în setări unde este.
ocr-failed = Textul nu s-a putut citi.
ocr-looking = Se examinează { $file }…
ocr-about-picture = Textul se citește din imagine.
# Where the pages of a PDF are pictures of too few dots to the inch to be read well.
ocr-low-resolution = Paginile sunt imagini cu { $dpi ->
    [one] { $dpi } punct
    [few] { $dpi } puncte
   *[other] { $dpi } de puncte
} pe inch: prea puține ca literele lor să se citească bine, orice s-ar alege.
ocr-low-resolution-text = O nouă citire nu va îmbunătăți textul pe care îl are PDF-ul.

ocr-trying = Se citește pagina { $page }…
ocr-tried-nothing = Nu s-a citit niciun text la pagina { $label }.
ocr-tried-blocks = { $count ->
    [one] Arată blocul de text
    [few] Arată cele { $count } blocuri de text
   *[other] Arată cele { $count } de blocuri de text
}
ocr-tried-blocks-hint = Blocurile de text găsite de Tesseract, numerotate în ordinea în care le citește. Două coloane luate drept una, sau note luate în text, se citesc în ordinea greșită: altă așezare a paginii le poate despărți.

ocr-read = Citește textul
ocr-read-pages = { $count ->
    [one] Citește o pagină
    [few] Citește { $count } pagini
   *[other] Citește { $count } de pagini
}
ocr-read-text-pages = Ia paginile care au text
ocr-take-text = Ia textul
ocr-reading = Se citește { $file }…
ocr-reading-pages = { $total ->
    [one] { $done } din { $total } pagină citită
    [few] { $done } din { $total } pagini citite
   *[other] { $done } din { $total } de pagini citite
}
ocr-reading-hint = O pagină ia câteva secunde.

## How the text is read: what to try when a reading goes badly

ocr-how-dpi = Rezoluție (dpi)
ocr-how-layout = Așezarea paginii
ocr-how-layout-auto = Automată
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
ocr-language-vertical = { $language }, pe verticală

## A PDF of the library made searchable

ocr-searchable-button = Fă-l căutabil…
ocr-searchable-title = Fă PDF-ul căutabil
ocr-searchable-damaged = PDF-ul nu s-a putut desface ca să fie modificat: poate fi stricat. Textul lui poate fi totuși adus într-un document ca elemente.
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
ocr-searchable-poorly = { $count ->
    [one] O pagină s-a citit prost: { $pages }.
    [few] { $count } pagini s-au citit prost: { $pages }.
   *[other] { $count } de pagini s-au citit prost: { $pages }.
} Încercați o pagină cu altă limbă, sau cu modelul Fraktur pentru literele gotice.

## A PDF of the library read into a document, as a tree of elements

ocr-map-title = Importă-i textul
ocr-map-into = În documentul
ocr-map-new-project = Un document nou, numit după el
ocr-map-make = Importă
ocr-map-making = Se importă…
ocr-map-failed = Elementele nu s-au putut face.

## The text of a picture of the store

ocr-picture-title = Textul din imagine
ocr-picture-empty = Nu s-a găsit niciun text în imagine.
ocr-picture-copy = Copiază
ocr-picture-copied = Textul este copiat
ocr-picture-copy-failed = Textul nu s-a putut copia
ocr-picture-map = Fă din el un element

## Tesseract in the settings

ocr-settings-looking = Se caută…
ocr-settings-missing = Nu s-a găsit. Este nevoie de el ca să se citească text din scanări și imagini. Instalați tesseract cu gestionarul de pachete al sistemului, cu datele limbilor pe care le citiți (pe Arch: tesseract-data-ron pentru română, tesseract-data-eng pentru engleză, tesseract-data-grc pentru greaca veche, …), sau spuneți mai jos unde este.
# The Tesseract found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
ocr-settings-needs-newer-system = Programul Tesseract găsit are nevoie de macOS { $least } sau mai nou. Este nevoie de el numai ca să se citească text din scanări și imagini.
ocr-settings-by-itself = Găsit automat
ocr-settings-where = Locul lui Tesseract
ocr-settings-look-failed = Tesseract nu a putut fi căutat
ocr-settings-title = Recunoașterea optică a caracterelor (OCR)
ocr-settings-has-none = Nu are datele niciunei limbi: importați una mai jos, sau instalați una cu gestionarul de pachete al sistemului, precum tesseract-data-ron.
ocr-settings-first = Limba sau limbile OCR implicite
ocr-settings-how = Setările OCR implicite
ocr-settings-languages = Limbi OCR
ocr-settings-languages-hint = Glaukopis folosește Tesseract pentru OCR. Fișierele de limbă pe care le importați aici se folosesc în locul celor pe care le aveți poate instalate în sistem.
ocr-source-system = Sistem
ocr-source-imported = Importat
ocr-settings-not-found = Tesseract nu a fost găsit. Spuneți unde este la Programe, mai jos.

## What becomes of the text a PDF has (the same in every dialog that reads one).

ocr-text-title = Textul din PDF

## What is found of the text a PDF has, and what can be done with it (ADR 0044).

ocr-text-scheme-greek-names = Greaca este păstrată ca numele de glife din { $fonts } și se poate transforma în litere grecești.
ocr-text-scheme-expert-names = Capităluțele și cifrele de stil vechi din { $fonts } sunt păstrate după nume și se pot transforma în literele și cifrele lor.
ocr-text-scheme-beta-code = Greaca este scrisă în Beta Code și se poate transforma în litere grecești.
ocr-text-page = Pagina { $label }
ocr-text-page-none = Niciun text pe această pagină: se citește dintr-o imagine a ei.
ocr-text-rest-failed = Paginile de după acestea nu s-au putut citi.
ocr-searchable-make-readable = Fă-l lizibil
ocr-searchable-readable-done = { $count ->
    [one] Textul din PDF se poate citi acum: un font și-a primit literele
    [few] Textul din PDF se poate citi acum: { $count } fonturi și-au primit literele
   *[other] Textul din PDF se poate citi acum: { $count } de fonturi și-au primit literele
}

## The shape of the pages, and scripts whose letters look alike (ADR 0045).

ocr-shape = Păstrează forma paginilor
ocr-shape-hint = Titluri, rânduri păstrate ca rânduri, numere pe margine, iar colontitlurile omise. Oprit, paginile devin paragrafe simple.
# How a PDF read with its shape kept becomes elements: the PDF's own tree, or an element for each page.
ocr-structure = Elemente
ocr-structure-headings = După titlurile lui
ocr-page-marks = Marchează unde începe fiecare pagină
ocr-page-marks-hint = Numărul paginii, acolo unde a început.
# What is made of a PDF that was read, asked after the reading: the same reading made anew.
ocr-made-title = Structură
ocr-made-headings = { $count ->
    [0] Nu s-au găsit titluri
    [one] După singurul lui titlu
    [few] După cele { $count } titluri ale lui
   *[other] După cele { $count } de titluri ale lui
}
ocr-made-pages = { $count ->
    [one] După singura lui pagină
    [few] După cele { $count } pagini ale lui
   *[other] După cele { $count } de pagini ale lui
}
ocr-made-failed = Elementele nu s-au putut face din nou
# The outline shown before a PDF read by its headings is made into elements.
ocr-outline-title = Previzualizare
ocr-outline-all = Arată toate cele { $count }

# The styles of text that recur beside the body, shown after the reading, for the writer to say what each is.
ocr-styles-title = Stiluri găsite
ocr-styles-about = { $count ->
    [one] Un stil de text revine pe lângă textul de bază. Spuneți ce este, sau lăsați-l ca text.
    [few] { $count } stiluri de text revin pe lângă textul de bază. Spuneți ce este fiecare, sau lăsați-le ca text.
   *[other] { $count } de stiluri de text revin pe lângă textul de bază. Spuneți ce este fiecare, sau lăsați-le ca text.
}
# How often a style found occurs: "12 times on 9 pages".
ocr-styles-often = { $count ->
    [one] O dată
    [few] De { $count } ori
   *[other] De { $count } de ori
} pe { $pages ->
    [one] o pagină
    [few] { $pages } pagini
   *[other] { $pages } de pagini
}
ocr-styles-own = Un tip propriu…
ocr-styles-own-name = Numele tipului
# The first guess of the name of a kind of your own: the look of the style in words, put together as "{ $look } text", "Smaller italic text", "Indented text", or for lines kept as lines, "{ $look } lines kept", "Lines kept". $kept is yes for lines kept, where a language bends the words of the look by it.
ocr-style-guess = { $kept ->
    [yes] rânduri păstrate { $look }
   *[other] text { $look }
}
ocr-style-indented = { $kept ->
    [yes] retrase
   *[other] retras
}
ocr-style-smaller = { $kept ->
    [yes] mai mici
   *[other] mai mic
}
ocr-style-larger = { $kept ->
    [yes] mai mari
   *[other] mai mare
}
ocr-style-bold = { $kept ->
    [yes] aldine
   *[other] aldin
}
ocr-style-italic = { $kept ->
    [yes] cursive
   *[other] cursiv
}
# A style that differs from the body only by its font.
ocr-style-family = Text în { $family }
ocr-style-other = Alt text
# A script among the languages chosen, as it stands in the warning below: "the Greek script is read together with the Latin".
ocr-script = { $script ->
    [Greek] greacă
    [Cyrillic] chirilică
   *[Latin] latină
}
# $alike: the letters that look alike, in pairs, the first script's first: "ϲ c, ο o, ν v".
ocr-languages-scripts-alike = Scrierea { $a } se citește împreună cu cea { $b }: literele care seamănă în cele două ({ $alike }) se citesc adesea unele drept altele, și cuvinte întregi ies greșit. Pentru o singură scriere, scoateți-le pe celelalte.

## The strip of the pages of a PDF, drawn small, to choose a page from.

ocr-strip = Paginile
ocr-strip-page = Pagina { $number }
# A page that could not be drawn, where nothing more is said of why.
ocr-strip-page-failed = Nedesenată
# $from and $to: the first and the last of the pages, counted from one, that were to be drawn together.
ocr-strip-failed = Paginile { $from }–{ $to } nu s-au putut desena.

# The panes of the workbench: the picture of the page in view, the text the
# PDF has for it, what Tesseract read of it with the page's trials, and the
# column of the reading settings beside them. The panes' titles and their
# lines on a page without text are ocr-text-page, ocr-text-title and
# ocr-text-page-none above; the blocks drawn on the picture, ocr-tried-blocks.

ocr-settings-heading = Setări OCR
# The button under the reading settings: the page in view is read with them.
ocr-settings-try = Încearcă pagina { $page }
# A trial's settings said in a line, where no language was chosen: Tesseract then reads English.
ocr-settings-said-no-language = Engleză (implicit)
# A trial's settings said in a line, where the page was made black and white before it was read.
ocr-settings-said-contrast = Alb-negru
# How large the picture of the page is shown: the whole page in the pane, or its own size, or twice that.
ocr-picture-size = Mărimea imaginii
ocr-picture-fit = Întreagă
ocr-picture-actual = 100 %
ocr-picture-double = 200 %
# The alternative text of the picture of the page in view.
ocr-picture-alt = Pagina { $label }
ocr-pane-translated = Descifrează numele de glife
ocr-pane-sound = Se citește ca text
ocr-pane-poor = Text ilizibil
ocr-pane-tesseract = Text OCR
ocr-pane-try-hint = Apăsați „Încearcă pagina { $page }” ca să citiți această pagină cu setările de alături.
# How sure Tesseract was of a page tried, in one line: "Page 40: Low confidence (73%) · 89 of 251 words unsure". Low is under 80, good up to 89, high from 90.
ocr-tried-page = Pagina { $label }:
ocr-confidence-low = Siguranță scăzută ({ $confidence } %)
ocr-confidence-good = Siguranță bună ({ $confidence } %)
ocr-confidence-high = Siguranță mare ({ $confidence } %)
ocr-tried-unsure = { $unsure ->
    [0] niciun cuvânt nesigur
   *[other] { $words ->
        [one] { $unsure } din { $words } cuvânt nesigur
        [few] { $unsure } din { $words } cuvinte nesigure
       *[other] { $unsure } din { $words } de cuvinte nesigure
    }
}
ocr-tried-low-hint = Sub 80 %: încercați altă limbă, modelul Fraktur pentru literele gotice, sau altă așezare a paginii.
# The tooltip of a word Tesseract was unsure of.
ocr-pane-unsure-word = Citit cu o siguranță de { $confidence } %
# Said after the line over the settings, where the pages selected are read in different ways: a change holds for all of them.
ocr-settings-scope-differ = (citite în moduri diferite)
# Over the list of the page's trials, each said by the settings it was read with.
ocr-trials = Încercată cu
ocr-trial-confidence = { $confidence } %
ocr-trial-nothing = Nu s-a citit nimic
ocr-trial-use = Folosește aceste setări

# The pages of the workbench

# The line over the strip of pages says what each page gets: the text the PDF has, or what Tesseract reads.
ocr-pages-said-pdf = { $pages ->
    [one] Pagina ia textul pe care îl are PDF-ul.
    [few] Toate cele { $pages } pagini iau textul pe care îl are PDF-ul.
   *[other] Toate cele { $pages } de pagini iau textul pe care îl are PDF-ul.
}
ocr-pages-said-read = { $pages ->
    [one] Pagina se citește cu Tesseract.
    [few] Toate cele { $pages } pagini se citesc cu Tesseract.
   *[other] Toate cele { $pages } de pagini se citesc cu Tesseract.
}
ocr-pages-said-both = { $pdf ->
    [one] O pagină ia textul pe care îl are PDF-ul;
    [few] { $pdf } pagini iau textul pe care îl are PDF-ul;
   *[other] { $pdf } de pagini iau textul pe care îl are PDF-ul;
} { $read ->
    [one] una se citește cu Tesseract.
    [few] { $read } se citesc cu Tesseract.
   *[other] { $read } se citesc cu Tesseract.
}
# Where Tesseract is not installed, and pages are to be read.
ocr-pages-said-unreadable = { $pages ->
    [one] Pagina nu se poate citi: Tesseract nu este instalat.
    [few] Niciuna dintre cele { $pages } pagini nu se poate citi: Tesseract nu este instalat.
   *[other] Niciuna dintre cele { $pages } de pagini nu se poate citi: Tesseract nu este instalat.
}
ocr-pages-said-both-unreadable = { $pdf ->
    [one] O pagină ia textul pe care îl are PDF-ul;
    [few] { $pdf } pagini iau textul pe care îl are PDF-ul;
   *[other] { $pdf } de pagini iau textul pe care îl are PDF-ul;
} { $read ->
    [one] una nu se poate citi fără Tesseract.
    [few] { $read } nu se pot citi fără Tesseract.
   *[other] { $read } nu se pot citi fără Tesseract.
}
ocr-pages-said-picture = Textul se citește din imagine.
ocr-pages-said-picture-unreadable = Textul imaginii nu se poate citi fără Tesseract.
# What the actions beside it hold for: every page, or those selected ($pages: "pages 39–120", as ocr-pages-selection says them).
ocr-pages-scope-all = { $pages ->
    [one] Pentru pagină
    [few] Pentru toate cele { $pages } pagini
   *[other] Pentru toate cele { $pages } de pagini
}
ocr-pages-scope = Pentru { $pages }
# Pages selected, as they stand in a sentence: "page 280", "pages 3–5, 9".
ocr-pages-selection = { $count ->
    [one] pagina { $pages }
    [few] paginile { $pages }
   *[other] paginile { $pages }
}
ocr-pages-all = Toate paginile
ocr-pages-pdf = Textul din PDF
ocr-pages-pdf-hint = Aceste pagini iau textul pe care îl are PDF-ul. Paginile fără text se citesc oricum.
ocr-pages-read = Citește cu Tesseract
ocr-pages-read-hint = Aceste pagini se citesc din nou din imagini ale lor, orice text ar avea.
ocr-pages-decide = Hotărăște după calitatea textului
ocr-pages-decide-hint = Pagină cu pagină: textul care se citește ca text se ia; cel care nu se citește așa, și paginile fără text, se citesc.

# The mark in the corner of a page in the strip, saying what it gets.
ocr-strip-source-pdf = PDF
ocr-strip-source-read = Citită
ocr-strip-source-pdf-hint = Ia textul pe care îl are PDF-ul.
ocr-strip-source-read-hint = Se citește cu Tesseract.
ocr-strip-poor = Text ilizibil
# The band over a stretch of pages read alike: its languages, the resolution where it is not 300, the layout where it is told, and black and white.
ocr-strip-band-none = Engleză (implicit)
ocr-strip-band-dpi = { $dpi } dpi
# Black and white, in short.
ocr-strip-band-contrast = Alb-negru
ocr-strip-band-hint = { $count ->
    [one] Pagina { $from }: { $said }
    [few] Paginile { $from }–{ $to }: { $said }
   *[other] Paginile { $from }–{ $to }: { $said }
}

# The summary of a reading, as the dialog opens: what the file is, said in parts joined by commas.
ocr-summary-pages = { $pages ->
    [one] O pagină
    [few] { $pages } pagini
   *[other] { $pages } de pagini
}
ocr-summary-scanned = scanat la { $dpi } dpi
ocr-summary-no-text = { $pages ->
    [one] fără text propriu
    [few] fără text propriu
   *[other] fără text propriu
}
ocr-summary-text-all = { $pages ->
    [one] cu text propriu
    [few] toate cu text propriu
   *[other] toate cu text propriu
}
ocr-summary-text-some = { $with ->
    [one] una dintre ele cu text propriu
    [few] { $with } dintre ele cu text propriu
   *[other] { $with } dintre ele cu text propriu
}
ocr-summary-poor = { $poor ->
    [one] dintre care una nu se citește ca text
    [few] dintre care { $poor } nu se citesc ca text
   *[other] dintre care { $poor } nu se citesc ca text
}
ocr-summary-poor-all = care nu se citește ca text
# Over the choice of what every page takes.
ocr-summary-whole = Sursa textului
ocr-summary-mixed = Aleasă pagină cu pagină. O alegere aici se aplică din nou la fiecare pagină.
# Under the reading settings, where no page is to be read with Tesseract.
ocr-summary-idle = Nicio pagină nu se citește cu Tesseract.
ocr-summary-pages-open = Vezi paginile și încearcă-le…
ocr-summary-picture-open = Încearc-o…
ocr-summary-back = Înapoi la rezumat

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Tesseract's Fraktur model, among the languages of the text: named for the type it reads, then for the language it was trained on.
ocr-language-fraktur-german = Fraktur (litere gotice), germană
# Glaukopis's own Fraktur model: Tesseract's, taught æ, ø and å on Norwegian books; it reads Danish as well.
ocr-language-fraktur-norwegian = Fraktur (litere gotice), norvegiană și daneză
# Under the languages of the text, where a model of Gothic type is installed and neither Norwegian nor Danish is chosen.
ocr-languages-fraktur-hint = Cărțile cu litere gotice, cum au fost adesea cele norvegiene, daneze, suedeze și germane înainte de aproximativ 1900, se citesc cu Fraktur (litere gotice), germană, aleasă prima sau singură, oricare le-ar fi limba. Nu cunoaște æ, ø și å; cărțile norvegiene și daneze se citesc cu Fraktur (litere gotice), norvegiană și daneză, care le cunoaște.
# The same, where Norwegian or Danish is chosen.
ocr-languages-fraktur-hint-dan = Cărțile norvegiene și daneze cu litere gotice, cum au fost multe înainte de aproximativ 1900, se citesc cu Fraktur (litere gotice), norvegiană și daneză, aleasă prima sau singură, oricare ar fi limbile de lângă ea: cunoaște æ, ø și å, pe care cea germană nu le cunoaște.
