# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = document
export-title = Exportă
export-kind = Tip de fișier
export-pdf-about = Așa cum se tipărește
export-docx-about = Ce cer cele mai multe edituri și reviste
export-odt-about = Pentru LibreOffice Writer și altele
export-latex-about = De paginat cu LuaLaTeX sau XeLaTeX
export-markdown-about = Text simplu, cu citările drept chei
export-html = Pagină web
export-html-about = Un singur fișier, de citit într-un browser
export-epub = Carte electronică
export-epub-about = EPUB, pentru cititoarele de cărți electronice și aplicațiile care le citesc; textul îl așază aparatul sau aplicația
export-biblatex = Păstrează citările drept comenzi BibLaTeX
export-biblatex-hint = Referințele se scriu într-un fișier .bib lângă fișier. Stilul de citare este atunci cel din BibLaTeX cel mai apropiat de cel ales.

## What of the pages goes into a file for Word or Writer, a row for each thing.

export-look = Aspect
export-as-design = Ca în machetă
# Every style by its name, and nothing said of how it looks.
export-plain = Simplu
export-page = Mărimea paginii și marginile
export-as-pages = Ca pe pagini
export-not-said = Nespus
export-edges = Antet și subsol
export-none = Fără
export-breaks = Sfârșituri de pagină
export-columns = Coloane
export-columns-one = Una
export-fields = Câmpuri
export-as-fields = Drept câmpuri
export-as-words = Ca text
export-notes = Notele de pe margine
export-as-footnotes = Ca note de subsol
export-in-frames = În cadre
# What boxes show on the pages that the text does not hold.
export-boxes = Casete
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = Lângă text
# Each as paragraphs of the text.
export-boxes-text = În text
export-annotations = Adnotări
export-left-out = Omise
export-in-line = În rând
# The lines are counted by the program that opens the file.
export-counted-word = Numerele rândurilor din Word
export-counted-writer = Numerele rândurilor din Writer
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = Locul în rând
export-before = Înainte
export-after = După
export-set-off = Despărțit prin
export-tab = Tabulator
export-spaces = { $count ->
    [one] 1 spațiu
    [few] { $count } spații
   *[other] { $count } de spații
}
# The choices saved under a name, one for each who receives files.
export-set = Set de alegeri
export-set-none = Seturi
export-set-save = Salvează ca…
export-set-name = Nume

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Exportă ca { $kind }
export-run = Exportă…
export-working = Se face fișierul…
export-failed = Fișierul nu s-a putut face.
export-stop = Oprește
export-stopped = Crearea fișierului a fost oprită. Nu s-a scris niciun fișier.
# Under the name of the file that was made: another file made with it.
export-also = cu { $file }
export-missing = { $count ->
    [one] O lucrare citată nu a fost găsită și este marcată în text.
    [few] { $count } lucrări citate nu au fost găsite și sunt marcate în text.
   *[other] { $count } de lucrări citate nu au fost găsite și sunt marcate în text.
}
export-show-in-folder = Arată în dosar
export-open-failed = Fișierul nu s-a putut deschide
export-folder-failed = Dosarul nu s-a putut deschide
export-another = Exportă altul
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Se pregătește o pagină pentru tipărire…
    [few] Se pregătesc { $count } pagini pentru tipărire…
   *[other] Se pregătesc { $count } de pagini pentru tipărire…
}
export-print-failed = Paginile nu s-au putut tipări

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = Făcut pentru
# to be read on a screen and printed on one's own printer;
export-pdf-screen = Ecran
# to be printed on a printing press, in its inks;
export-pdf-press = Tipografie
# to be kept in an archive, unchanged for years.
export-pdf-archive = Arhivă
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = Tipar
# Offset on coated paper, the usual in Europe.
export-press-coated = Hârtie cretată
export-press-coated-older = Hârtie cretată, standard mai vechi
export-press-uncoated = Hârtie necretată
export-press-uncoated-older = Hârtie necretată, standard mai vechi
export-press-yellowish = Hârtie necretată gălbuie
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = Offset în rolă, hârtie cretată
export-press-lightweight = Offset în rolă, hârtie cretată ușoară
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = Rotogravură, hârtie de revistă
export-press-newsprint = Hârtie de ziar
export-press-newsprint-america = Hârtie de ziar, America de Nord
export-press-coated-america = Hârtie cretată, America de Nord
export-press-web-america = Offset în rolă, America de Nord
export-press-web-america-lower = Offset în rolă, calitate mai slabă, America de Nord
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = Cu Glaukopis
# Over the profiles of presses the writer added, which the document carries.
export-press-added = Adăugate
# A profile is the file in which a printer says how their press prints.
export-press-add = Adaugă un profil…
export-press-add-title = Adaugă profilul unei tipografii
# The kind of file in the dialog that asks for one.
export-press-filter = Profiluri de culoare
export-press-add-failed = Profilul nu s-a putut adăuga.
export-marks-cut = Semne de tăiere
export-marks-folds = Semne de pliere
export-black-over = Supratipărește negrul
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Bleed: { $mm } mm
export-past-none = Fără bleed
export-lacks-looking = Se verifică paginile…
export-lacks-failed = Paginile nu s-au putut verifica.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [one] Pagina { $pages }
    [few] Paginile { $pages }
   *[other] Paginile { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }: o imagine, { $name }, are { $dots ->
    [one] { $dots } punct
    [few] { $dots } puncte
   *[other] { $dots } de puncte
} pe inch, iar o tipografie cere { $asked }.
export-lack-not-sharp-nameless = { $pages }: o imagine are { $dots ->
    [one] { $dots } punct
    [few] { $dots } puncte
   *[other] { $dots } de puncte
} pe inch, iar o tipografie cere { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }: ceva ajunge până la { $sides } a paginii, unde nu este bleed.
export-lack-edge-nowhere = { $pages }: ceva ajunge până la { $sides } a paginii, iar paginile nu au bleed.
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages }: sunt cuvinte la mai puțin de { $mm } mm de { $sides } a paginii, unde se taie, și pot fi tăiate.
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = Pagina { $page }: caseta cu „{ $name }” nu îi arată tot textul.
export-short-element-things = Pagina { $page }: caseta cu „{ $name }” nu arată tot ce este în ea.
# $kind: what the box has: table, formula or picture.
export-short-figure = Pagina { $page }: { $kind ->
    [table] un tabel
    [formula] o formulă
   *[picture] o imagine
} din „{ $name }” nu încape în caseta sa.
export-short-figure-nameless = Pagina { $page }: { $kind ->
    [table] un tabel
    [formula] o formulă
   *[picture] o imagine
} nu încape în caseta sa.
export-short-box = Pagina { $page }: o casetă nu arată tot ce este în ea.
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = Pagina { $page }: { $kind ->
    [table] un tabel
    [formula] o formulă
    [picture] o imagine
   *[text] un text
} din „{ $name }” trece de marginea de jos a paginii.
export-short-past-nameless = Pagina { $page }: { $kind ->
    [table] un tabel
    [formula] o formulă
    [picture] o imagine
   *[text] un text
} trece de marginea de jos a paginii.
export-short-past-turned = Pagina { $page }: un tabel rotit din „{ $name }” trece de marginea laterală a paginii.
export-short-past-turned-nameless = Pagina { $page }: un tabel rotit trece de marginea laterală a paginii.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = Pagina { $page }: o ecuație din „{ $name }” este mai lată decât caseta ei și trece de marginea casetei.
export-short-past-wide-nameless = Pagina { $page }: o ecuație este mai lată decât caseta ei și trece de marginea casetei.
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = Nu se tipărește tot
export-short-print = Tipărește oricum
export-side-top = latura de sus
export-side-foot = latura de jos
export-side-left = latura din stânga
export-side-right = latura din dreapta
# The edge away from the spine, of a page that faces another.
export-side-outer = latura exterioară

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = Broșură
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = Tipăriți-l pe ambele fețe, cu întoarcere pe latura scurtă.
export-booklet-title = Tipărește ca broșură
export-booklet-paper = Hârtie
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } mm
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = Mută paginile dinăuntru spre pliu
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = Pentru o broșură care se taie după ce este capsată.
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = Se indică prin
export-booklet-weight = Gramaj
export-booklet-thickness = Grosime
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = g/m²
export-booklet-setting = Se paginează…
export-booklet-failed = Paginile nu s-au putut pagina.
# What the booklet comes to.
export-booklet-sheets = { $sheets ->
    [one] { $pages ->
        [one] O pagină pe o foaie
        [few] { $pages } pagini pe o foaie
       *[other] { $pages } de pagini pe o foaie
    }
    [few] { $pages ->
        [one] O pagină pe { $sheets } foi
        [few] { $pages } pagini pe { $sheets } foi
       *[other] { $pages } de pagini pe { $sheets } foi
    }
   *[other] { $pages ->
        [one] O pagină pe { $sheets } de foi
        [few] { $pages } pagini pe { $sheets } de foi
       *[other] { $pages } de pagini pe { $sheets } de foi
    }
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = Paginile se micșorează la { $percent } % din mărimea lor, ca să încapă pe jumătate de foaie.
export-booklet-empty = { $count ->
    [one] O pagină goală la sfârșit.
    [few] { $count } pagini goale la sfârșit.
   *[other] { $count } de pagini goale la sfârșit.
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = Paginile cele mai dinăuntru se mută cu { $mm } mm spre pliu.
export-booklet-printer = Imprimanta tipărește
export-booklet-printer-both = Pe ambele fețe
export-booklet-printer-one = Pe o singură față
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = În fereastra imprimantei, tipăriți pe ambele fețe, cu întoarcere pe latura scurtă.
export-booklet-fronts-first = Se tipăresc întâi fețele foilor, apoi versourile lor.
export-booklet-print = Tipărește…
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = Fețele sunt tipărite. Întoarceți teancul și puneți-l din nou în imprimantă.
export-booklet-print-backs = Tipărește versourile…
