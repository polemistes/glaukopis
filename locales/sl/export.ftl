# The export of a document as a file, and its printing, in sl. See locales/README.md.

# The name of an exported file, where the map has none.
export-file-name = dokument
export-title = Izvozi
export-kind = Vrsta datoteke
export-docx-about = Kar zahteva večina založb in revij
export-odt-about = Za LibreOffice Writer in druge
export-latex-about = Za stavljenje z LuaLaTeXom ali XeLaTeXom
export-markdown-about = Navadno besedilo, z navedbami kot ključi
export-html = Spletna stran
export-html-about = Ena datoteka, za branje v brskalniku
export-epub = E-knjiga
export-epub-about = EPUB, za e-bralnike in aplikacije, ki jih berejo; besedilo postavi bralnik
export-biblatex = Ohrani navedbe kot ukaze BibLaTeXa
export-biblatex-hint = Viri se zapišejo v datoteko .bib ob dokumentu. Slog navajanja je potem tisti slog BibLaTeXa, ki je izbranemu najbližji.
# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Izvozi kot { $kind }
export-run = Izvozi…
export-working = Izdelava dokumenta…
export-failed = Dokumenta ni bilo mogoče narediti.
export-stop = Ustavi
export-stopped = Izdelava je bila ustavljena. Nobena datoteka ni bila zapisana.
# Under the name of the file that was made: another file made with it.
export-also = z { $file }
export-missing = { $count ->
    [one] { $count } navedeno delo ni bilo najdeno in je v besedilu označeno.
    [two] { $count } navedeni deli nista bili najdeni in sta v besedilu označeni.
    [few] { $count } navedena dela niso bila najdena in so v besedilu označena.
   *[other] { $count } navedenih del ni bilo najdenih in so v besedilu označena.
}
export-show-in-folder = Pokaži v mapi
export-open-failed = Datoteke ni bilo mogoče odpreti
export-folder-failed = Mape ni bilo mogoče odpreti
export-another = Izvozi še enega
