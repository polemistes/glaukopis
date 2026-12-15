# Eksporten av et dokument som en fil, og utskriften av det, på bokmål. Se locales/README.md.

# Navnet på en eksportert fil der kartet ikke har noe.
export-file-name = dokument
export-title = Eksporter
export-kind = Filtype
export-pdf-about = Slik det skrives ut
export-docx-about = Det de fleste forlag og tidsskrifter ber om
export-odt-about = For LibreOffice Writer og andre
export-latex-about = Til å settes med LuaLaTeX eller XeLaTeX
export-markdown-about = Ren tekst, med kildehenvisningene som nøkler
export-html = Nettside
export-html-about = Én fil, til å leses i en nettleser
export-epub = E-bok
export-epub-about = EPUB, for lesebrett og appene som leser dem; leseren setter teksten
export-biblatex = Behold kildehenvisningene som BibLaTeX-kommandoer
export-biblatex-hint = Referansene skrives til en .bib-fil ved siden av filen. Referansestilen blir da den i BibLaTeX som ligger nærmest den som er valgt.
# Tittelen på vinduet der filen får navn; typen er PDF, Word og så videre.
export-as = Eksporter som { $kind }
export-run = Eksporter …
export-working = Lager filen …
export-failed = Filen kunne ikke lages.
export-stop = Stopp
export-stopped = Lagingen ble stoppet. Ingen fil ble skrevet.
# Under navnet på filen som ble laget: en annen fil som ble laget sammen med den.
export-also = med { $file }
export-missing = { $count ->
    [one] Ett verk det vises til, ble ikke funnet, og er merket i teksten.
   *[other] { $count } verk det vises til, ble ikke funnet, og er merket i teksten.
}
export-show-in-folder = Vis i mappen
export-open-failed = Filen kunne ikke åpnes
export-folder-failed = Mappen kunne ikke åpnes
export-another = Eksporter en til
export-print-preparing = { $count ->
    [one] Gjør klar én side for utskrift …
   *[other] Gjør klar { $count } sider for utskrift …
}
export-print-failed = Sidene kunne ikke skrives ut

# Hva en PDF lages for, spurt om der den eksporteres. Tre å velge mellom:
export-pdf-for = Laget for
# til å leses på en skjerm og skrives ut på egen skriver;
export-pdf-screen = En skjerm
# til å trykkes på et trykkeri, med fargene det trykker med;
export-pdf-press = Et trykkeri
# til å bevares i et arkiv, uendret i årevis.
export-pdf-archive = Et arkiv
# Trykkpressen en PDF lages for: hver etter hva den trykker på, med navnet på standarden etter i parentes.
export-press = Presse
# Offset på bestrøket papir, det vanlige i Europa.
export-press-coated = Bestrøket papir
export-press-coated-older = Bestrøket papir, eldre standard
export-press-uncoated = Ubestrøket papir
export-press-uncoated-older = Ubestrøket papir, eldre standard
export-press-yellowish = Ubestrøket gulnet papir
# Rulleoffset, en presse som trykker fra en rull, slik blader trykkes.
export-press-web = Rulleoffset, bestrøket papir
export-press-lightweight = Rulleoffset, lett bestrøket papir
# Dyptrykk på superkalandrert papir, slik blader trykkes.
export-press-supercalendered = Dyptrykk, magasinpapir
export-press-newsprint = Avispapir
export-press-newsprint-america = Avispapir, Nord-Amerika
export-press-coated-america = Bestrøket papir, Nord-Amerika
export-press-web-america = Rulleoffset, Nord-Amerika
export-press-web-america-lower = Rulleoffset, lavere kvalitet, Nord-Amerika
# Over trykkpressene som følger med Glaukopis, der profiler for presser er lagt til.
export-press-included = Med Glaukopis
# Over profilene for presser som skribenten la til, som dokumentet har med seg.
export-press-added = Lagt til
# En profil er filen der et trykkeri sier hvordan pressen deres trykker.
export-press-add = Legg til en profil …
export-press-add-title = Legg til profilen for en presse
# Filtypen i vinduet som ber om en.
export-press-filter = Fargeprofiler
export-press-add-failed = Profilen kunne ikke legges til.
export-marks-cut = Skjæremerker
export-marks-folds = Falsemerker
export-black-over = Svart trykkes over det som er under
# $mm: hvor langt, i millimeter, slik utformingen av sidene har det.
export-past = Trykt ut over kanten: { $mm } mm
export-past-none = Sidene trykkes ikke ut over kanten.
export-lacks-looking = Ser på sidene …
export-lacks-failed = Sidene kunne ikke ses på.
# Det et dokument mangler for et trykkeri, en linje hver, som begynner med sidene det står på; $pages: numrene deres, «4, 7–9».
export-lack-pages = { $count ->
    [one] Side { $pages }
   *[other] Sidene { $pages }
}
# $pages: «Side 4»; $name: navnet på bildets fil; $dots: hvor mange punkter per tomme det trykkes med; $asked: hvor mange et trykkeri ber om.
export-lack-not-sharp = { $pages }: et bilde, { $name }, har { $dots } punkter per tomme, og et trykkeri ber om { $asked }.
export-lack-not-sharp-nameless = { $pages }: et bilde har { $dots } punkter per tomme, og et trykkeri ber om { $asked }.
# $sides: kantene det når, «foten», «toppen, venstre side».
export-lack-edge = { $pages }: noe når { $sides } av siden og trykkes ikke ut over den.
export-lack-edge-nowhere = { $pages }: noe når { $sides } av siden, og sidene trykkes ikke ut over kanten.
export-side-top = toppen
export-side-foot = foten
export-side-left = venstre side
export-side-right = høyre side
# Kanten bort fra ryggen, på en side som står overfor en annen.
export-side-outer = ytre side
