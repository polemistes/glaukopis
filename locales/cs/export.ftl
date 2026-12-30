# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = dokument
export-title = Export
export-kind = Typ souboru
export-pdf-about = Jak se tiskne
export-docx-about = Co žádá většina nakladatelů a časopisů
export-odt-about = Pro LibreOffice Writer a jiné
export-latex-about = K vysázení LuaLaTeXem nebo XeLaTeXem
export-markdown-about = Prostý text, s citacemi jako klíči
export-html = Webová stránka
export-html-about = Jeden soubor, ke čtení v prohlížeči
export-epub = E-kniha
export-epub-about = EPUB, pro čtečky a aplikace, které je čtou; text sází čtečka
export-biblatex = Ponechat citace jako příkazy BibLaTeXu
export-biblatex-hint = Záznamy se zapíší do souboru .bib vedle vytvořeného souboru. Citační styl je pak ten styl BibLaTeXu, který je zvolenému nejblíž.

## What of the pages goes into a file for Word or Writer, a row for each thing.

export-look = Vzhled
export-as-design = Podle dokumentu
# Every style by its name, and nothing said of how it looks.
export-plain = Prostý
export-page = Velikost stránky a okraje
export-as-pages = Jako na stránkách
export-not-said = Neuvádět
export-edges = Záhlaví a zápatí
export-none = Žádné
export-breaks = Konce stránek
export-columns = Sloupce
export-columns-one = Jeden
export-fields = Pole
export-as-fields = Jako pole
export-as-words = Jako slova
export-notes = Poznámky na okraji
export-as-footnotes = Jako poznámky pod čarou
export-in-frames = V rámcích
# What boxes show on the pages that the text does not hold.
export-boxes = Rámečky
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = Poblíž textu
# Each as paragraphs of the text.
export-boxes-text = V textu
export-annotations = Marginálie
export-left-out = Vynechat
export-in-line = V řádku
# The lines are counted by the program that opens the file.
export-counted-word = Čísla řádků z Wordu
export-counted-writer = Čísla řádků z Writeru
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = Místo v řádku
export-before = Před
export-after = Za
export-set-off = Oddělit pomocí
export-tab = Tabulátoru
export-spaces = { $count ->
    [one] 1 mezery
    [few] { $count } mezer
   *[other] { $count } mezer
}
# The choices saved under a name, one for each who receives files.
export-set = Sada voleb
export-set-none = Sady
export-set-save = Uložit jako…
export-set-name = Název

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Exportovat jako { $kind }
export-run = Exportovat…
export-working = Vytváří se soubor…
export-failed = Soubor nelze vytvořit.
export-stop = Zastavit
export-stopped = Vytváření bylo zastaveno. Žádný soubor nebyl zapsán.
# Under the name of the file that was made: another file made with it.
export-also = s { $file }
export-missing = { $count ->
    [one] Jedno citované dílo nebylo nalezeno a je v textu označeno.
    [few] { $count } citovaná díla nebyla nalezena a jsou v textu označena.
   *[other] { $count } citovaných děl nebylo nalezeno a jsou v textu označena.
}
export-show-in-folder = Zobrazit ve složce
export-open-failed = Soubor nelze otevřít
export-folder-failed = Složku nelze otevřít
export-another = Exportovat další
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = { $count ->
    [one] Jedna stránka se připravuje k tisku…
    [few] { $count } stránky se připravují k tisku…
   *[other] { $count } stránek se připravuje k tisku…
}
export-print-failed = Stránky nelze vytisknout

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = Určeno pro
# to be read on a screen and printed on one's own printer;
export-pdf-screen = Obrazovku
# to be printed on a printing press, in its inks;
export-pdf-press = Tiskový stroj
# to be kept in an archive, unchanged for years.
export-pdf-archive = Archiv
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = Tiskový stroj
# Offset on coated paper, the usual in Europe.
export-press-coated = Natíraný papír
export-press-coated-older = Natíraný papír, starší norma
export-press-uncoated = Nenatíraný papír
export-press-uncoated-older = Nenatíraný papír, starší norma
export-press-yellowish = Nenatíraný nažloutlý papír
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = Kotoučový ofset, natíraný papír
export-press-lightweight = Kotoučový ofset, lehký natíraný papír
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = Hlubotisk, časopisecký papír
export-press-newsprint = Novinový papír
export-press-newsprint-america = Novinový papír, Severní Amerika
export-press-coated-america = Natíraný papír, Severní Amerika
export-press-web-america = Kotoučový ofset, Severní Amerika
export-press-web-america-lower = Kotoučový ofset, nižší třída, Severní Amerika
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = Dodané s Glaukopis
# Over the profiles of presses the writer added, which the document carries.
export-press-added = Přidané
# A profile is the file in which a printer says how their press prints.
export-press-add = Přidat profil…
export-press-add-title = Přidat profil tiskového stroje
# The kind of file in the dialog that asks for one.
export-press-filter = Barevné profily
export-press-add-failed = Profil nelze přidat.
export-marks-cut = Ořezové značky
export-marks-folds = Značky ohybu
export-black-over = Přetiskovat černou
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = Spadávka: { $mm } mm
export-past-none = Bez spadávky
export-lacks-looking = Procházejí se stránky…
export-lacks-failed = Stránky nelze projít.
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
    [one] Stránka { $pages }
    [few] Stránky { $pages }
   *[other] Stránky { $pages }
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }: obrázek { $name } má rozlišení { $dots } bodů na palec, tiskový stroj vyžaduje { $asked }.
export-lack-not-sharp-nameless = { $pages }: obrázek má rozlišení { $dots } bodů na palec, tiskový stroj vyžaduje { $asked }.
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }: něco sahá na hranu stránky ({ $sides }), kde není spadávka.
export-lack-edge-nowhere = { $pages }: něco sahá na hranu stránky ({ $sides }), a stránky nemají spadávku.
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages }: slova stojí méně než { $mm } mm od hrany stránky ({ $sides }), kde se ořezává, a mohou být uříznuta.
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = Stránka { $page }: rámeček „{ $name }“ neukazuje celý svůj text.
export-short-element-things = Stránka { $page }: rámeček „{ $name }“ neukazuje vše, co v něm je.
# $kind: what the box has: table, formula or picture.
export-short-figure = Stránka { $page }: { $kind ->
    [table] tabulka
    [formula] vzorec
   *[picture] obrázek
} v prvku „{ $name }“ se do svého rámečku nevejde.
export-short-figure-nameless = Stránka { $page }: { $kind ->
    [table] tabulka
    [formula] vzorec
   *[picture] obrázek
} se do svého rámečku nevejde.
export-short-box = Stránka { $page }: rámeček neukazuje vše, co v něm je.
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = Stránka { $page }: { $kind ->
    [table] tabulka
    [formula] vzorec
    [picture] obrázek
   *[text] text
} v prvku „{ $name }“ přesahuje dolní hranu stránky.
export-short-past-nameless = Stránka { $page }: { $kind ->
    [table] tabulka
    [formula] vzorec
    [picture] obrázek
   *[text] text
} přesahuje dolní hranu stránky.
export-short-past-turned = Stránka { $page }: tabulka otočená na bok v prvku „{ $name }“ přesahuje boční hranu stránky.
export-short-past-turned-nameless = Stránka { $page }: tabulka otočená na bok přesahuje boční hranu stránky.
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = Stránka { $page }: rovnice v prvku „{ $name }“ je širší než její rámeček a přesahuje jeho boční hranu.
export-short-past-wide-nameless = Stránka { $page }: rovnice je širší než její rámeček a přesahuje jeho boční hranu.
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = Netiskne se vše
export-short-print = Přesto vytisknout
export-side-top = nahoře
export-side-foot = dole
export-side-left = vlevo
export-side-right = vpravo
# The edge away from the spine, of a page that faces another.
export-side-outer = na vnější straně

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = Brožuru
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = Tiskněte oboustranně, s otočením podél kratší strany.
export-booklet-title = Tisknout jako brožuru
export-booklet-paper = Papír
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } mm
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = Posunout vnitřní stránky k ohybu
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = Pro brožuru, která se po sešití ořezává.
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = Určit podle
export-booklet-weight = Gramáž
export-booklet-thickness = Tloušťka
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = g/m²
export-booklet-setting = Sázejí se stránky…
export-booklet-failed = Stránky nelze vysázet.
# What the booklet comes to.
export-booklet-sheets = { $sheets ->
    [one] { $pages ->
        [one] Jedna stránka na jednom listu
        [few] { $pages } stránky na jednom listu
       *[other] { $pages } stránek na jednom listu
    }
    [few] { $pages ->
        [one] { $pages } stránka na { $sheets } listech
        [few] { $pages } stránky na { $sheets } listech
       *[other] { $pages } stránek na { $sheets } listech
    }
   *[other] { $pages ->
        [one] { $pages } stránka na { $sheets } listech
        [few] { $pages } stránky na { $sheets } listech
       *[other] { $pages } stránek na { $sheets } listech
    }
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = Stránky se zmenší na { $percent } % své velikosti, aby se vešly na polovinu listu.
export-booklet-empty = { $count ->
    [one] Jedna prázdná stránka na konci.
    [few] { $count } prázdné stránky na konci.
   *[other] { $count } prázdných stránek na konci.
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = Nejvnitřnější stránky se posunou o { $mm } mm k ohybu.
export-booklet-printer = Tiskárna tiskne
export-booklet-printer-both = Oboustranně
export-booklet-printer-one = Jednostranně
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = V dialogu tiskárny zvolte oboustranný tisk s otočením podél kratší strany.
export-booklet-fronts-first = Nejprve se tisknou přední strany listů, potom zadní.
export-booklet-print = Tisknout…
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = Přední strany jsou vytištěny. Otočte stoh a vložte ho znovu do tiskárny.
export-booklet-print-backs = Vytisknout zadní strany…
