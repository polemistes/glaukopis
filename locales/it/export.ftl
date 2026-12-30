# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = documento
export-title = Esporta
export-kind = Tipo di file
export-pdf-about = Com'è stampato
export-docx-about = Ciò che chiedono quasi tutti gli editori e le riviste
export-odt-about = Per LibreOffice Writer e altri
export-latex-about = Da comporre con LuaLaTeX o XeLaTeX
export-markdown-about = Testo semplice, con le citazioni come chiavi
export-html = Pagina web
export-html-about = Un solo file, da leggere in un browser
export-epub = E-book
export-epub-about = EPUB, per i lettori di e-book e le app che li leggono; il testo lo impagina il lettore
export-biblatex = Tieni le citazioni come comandi di BibLaTeX
export-biblatex-hint = I riferimenti sono scritti in un file .bib accanto al documento. Lo stile di citazione è allora quello di BibLaTeX più vicino a quello scelto.

## What of the pages goes into a file for Word or Writer, a row for each thing.

export-look = Aspetto
export-as-design = Come l'impaginazione
# Every style by its name, and nothing said of how it looks.
export-plain = Semplice
export-page = Formato della pagina e margini
export-as-pages = Come sulle pagine
export-not-said = Non indicato
export-edges = Intestazione e piè di pagina
export-none = Niente
export-breaks = Interruzioni di pagina
export-columns = Colonne
export-columns-one = Una
export-fields = Campi
export-as-fields = Come campi
export-as-words = Come parole
export-notes = Note a margine
export-as-footnotes = Come note a piè di pagina
export-in-frames = In cornici
# What boxes show on the pages that the text does not hold.
export-boxes = Cornici
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = Vicino al testo
# Each as paragraphs of the text.
export-boxes-text = Nel testo
export-annotations = Annotazioni
export-left-out = Lascia fuori
export-in-line = Nella riga
# The lines are counted by the program that opens the file.
export-counted-word = Numeri di riga di Word
export-counted-writer = Numeri di riga di Writer
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = Posto nella riga
export-before = Prima
export-after = Dopo
export-set-off = Separati da
export-tab = Tabulazione
export-spaces = { $count ->
    [one] 1 spazio
    [many] { $count } spazi
   *[other] { $count } spazi
}
# The choices saved under a name, one for each who receives files.
export-set = Gruppo di scelte
export-set-none = Gruppi
export-set-save = Salva come…
export-set-name = Nome

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Esporta come { $kind }
export-run = Esporta…
export-working = Creazione del documento…
export-failed = Il documento non si è potuto creare.
export-stop = Ferma
export-stopped = La creazione è stata fermata. Nessun file è stato scritto.
# Under the name of the file that was made: another file made with it.
export-also = con { $file }
export-missing = { $count ->
    [one] Un'opera citata non è stata trovata, ed è segnata nel testo.
    [many] { $count } opere citate non sono state trovate, e sono segnate nel testo.
   *[other] { $count } opere citate non sono state trovate, e sono segnate nel testo.
}
export-show-in-folder = Mostra nella cartella
export-open-failed = Il file non si è potuto aprire
export-folder-failed = La cartella non si è potuta aprire
export-another = Esporta un altro
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Preparazione di una pagina per la stampa…
    [many] Preparazione di { $count } pagine per la stampa…
   *[other] Preparazione di { $count } pagine per la stampa…
}
export-print-failed = Le pagine non si sono potute stampare

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = Fatto per
# to be read on a screen and printed on one's own printer;
export-pdf-screen = Uno schermo
# to be printed on a printing press, in its inks;
export-pdf-press = Una macchina da stampa
# to be kept in an archive, unchanged for years.
export-pdf-archive = Un archivio
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = Macchina da stampa
# Offset on coated paper, the usual in Europe.
export-press-coated = Carta patinata
export-press-coated-older = Carta patinata, standard precedente
export-press-uncoated = Carta non patinata
export-press-uncoated-older = Carta non patinata, standard precedente
export-press-yellowish = Carta non patinata giallognola
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = Offset a bobina, carta patinata
export-press-lightweight = Offset a bobina, carta patinata leggera
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = Rotocalco, carta da rivista
export-press-newsprint = Carta da giornale
export-press-newsprint-america = Carta da giornale, Nord America
export-press-coated-america = Carta patinata, Nord America
export-press-web-america = Offset a bobina, Nord America
export-press-web-america-lower = Offset a bobina, qualità inferiore, Nord America
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = Con Glaukopis
# Over the profiles of presses the writer added, which the document carries.
export-press-added = Aggiunti
# A profile is the file in which a printer says how their press prints.
export-press-add = Aggiungi un profilo…
export-press-add-title = Aggiungi il profilo di una macchina da stampa
# The kind of file in the dialog that asks for one.
export-press-filter = Profili di colore
export-press-add-failed = Il profilo non si è potuto aggiungere.
export-marks-cut = Crocini di taglio
export-marks-folds = Segni di piega
export-black-over = Nero in sovrastampa
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Abbondanza: { $mm } mm
export-past-none = Nessuna abbondanza
export-lacks-looking = Esame delle pagine…
export-lacks-failed = Le pagine non si sono potute esaminare.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [one] Pagina { $pages }
    [many] Pagine { $pages }
   *[other] Pagine { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }: un'immagine, { $name }, ha { $dots } punti per pollice, e una macchina da stampa ne chiede { $asked }.
export-lack-not-sharp-nameless = { $pages }: un'immagine ha { $dots } punti per pollice, e una macchina da stampa ne chiede { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }: qualcosa raggiunge { $sides } della pagina, dove non c'è abbondanza.
export-lack-edge-nowhere = { $pages }: qualcosa raggiunge { $sides } della pagina, e le pagine non hanno abbondanza.
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages }: delle parole stanno a meno di { $mm } mm dal taglio della pagina ({ $sides }), e possono essere tagliate.
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = Pagina { $page }: la cornice di «{ $name }» non mostra tutto il suo testo.
export-short-element-things = Pagina { $page }: la cornice di «{ $name }» non mostra tutto ciò che contiene.
# $kind: what the box has: table, formula or picture.
export-short-figure = Pagina { $page }: { $kind ->
    [table] una tabella
    [formula] una formula
   *[picture] un'immagine
} in «{ $name }» non entra nella sua cornice.
export-short-figure-nameless = Pagina { $page }: { $kind ->
    [table] una tabella
    [formula] una formula
   *[picture] un'immagine
} non entra nella sua cornice.
export-short-box = Pagina { $page }: una cornice non mostra tutto ciò che contiene.
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = Pagina { $page }: { $kind ->
    [table] una tabella
    [formula] una formula
    [picture] un'immagine
   *[text] del testo
} in «{ $name }» sporge oltre il fondo della pagina.
export-short-past-nameless = Pagina { $page }: { $kind ->
    [table] una tabella
    [formula] una formula
    [picture] un'immagine
   *[text] del testo
} sporge oltre il fondo della pagina.
export-short-past-turned = Pagina { $page }: una tabella ruotata in «{ $name }» sporge oltre il lato della pagina.
export-short-past-turned-nameless = Pagina { $page }: una tabella ruotata sporge oltre il lato della pagina.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = Pagina { $page }: un'equazione in «{ $name }» è più larga della sua cornice, e ne sporge di lato.
export-short-past-wide-nameless = Pagina { $page }: un'equazione è più larga della sua cornice, e ne sporge di lato.
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = Non tutto sarà stampato
export-short-print = Stampa comunque
export-side-top = il bordo superiore
export-side-foot = il bordo inferiore
export-side-left = il bordo sinistro
export-side-right = il bordo destro
# The edge away from the spine, of a page that faces another.
export-side-outer = il bordo esterno

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = Un opuscolo
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = Stampalo fronte e retro, girando il foglio sul lato corto.
export-booklet-title = Stampa come opuscolo
export-booklet-paper = Carta
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } mm
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = Sposta le pagine interne verso la piega
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = Per un opuscolo che si rifila dopo averlo pinzato.
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = Indica con
export-booklet-weight = Grammatura
export-booklet-thickness = Spessore
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = g/m²
export-booklet-setting = Composizione delle pagine…
export-booklet-failed = Le pagine non si sono potute comporre.
# What the booklet comes to.
export-booklet-sheets = { $sheets ->
    [one] { $pages ->
        [one] Una pagina su un foglio
        [many] { $pages } pagine su un foglio
       *[other] { $pages } pagine su un foglio
    }
    [many] { $pages } pagine su { $sheets } fogli
   *[other] { $pages } pagine su { $sheets } fogli
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = Le pagine sono ridotte al { $percent }% della loro dimensione, per stare in mezzo foglio.
export-booklet-empty = { $count ->
    [one] Una pagina vuota alla fine.
    [many] { $count } pagine vuote alla fine.
   *[other] { $count } pagine vuote alla fine.
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = Le pagine più interne sono spostate di { $mm } mm verso la piega.
export-booklet-printer = La stampante stampa
export-booklet-printer-both = Fronte e retro
export-booklet-printer-one = Su un solo lato
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = Nella finestra della stampante, stampa fronte e retro, girando sul lato corto.
export-booklet-fronts-first = Si stampano prima i fronti dei fogli, poi i retri.
export-booklet-print = Stampa…
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = I fronti sono stampati. Gira la pila di fogli, e rimettila nella stampante.
export-booklet-print-backs = Stampa i retri…
