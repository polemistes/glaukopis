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
export-press = Trykkpresse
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
export-press-add-title = Legg til profilen for en trykkpresse
# Filtypen i vinduet som ber om en.
export-press-filter = Fargeprofiler
export-press-add-failed = Profilen kunne ikke legges til.
export-marks-cut = Skjæremerker
export-marks-folds = Falsemerker
export-black-over = Overtrykk svart
# $mm: hvor langt, i millimeter, slik utformingen av sidene har det.
export-past = Utfallende: { $mm } mm
export-past-none = Ikke utfallende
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
export-lack-edge = { $pages }: noe når { $sides } av siden, der den ikke er utfallende.
export-lack-edge-nowhere = { $pages }: noe når { $sides } av siden, og sidene er ikke utfallende.
# Ord står ut over en kant av siden der den skjæres, eller nærmere den enn $mm millimeter; $sides som over.
export-lack-words = { $pages }: ord står nærmere enn { $mm } mm fra { $sides } av siden, der den skjæres, og kan bli skåret av.
# En boks på sidene som ikke har plass til alt som er i den, en linje hver, sagt før et dokument skrives ut eller skrives som PDF; $page: sidens nummer slik det trykkes; $name: elementet i boksen, eller det et bilde, en tabell eller en formel er skrevet i.
export-short-element = Side { $page }: boksen med «{ $name }» viser ikke all teksten sin.
export-short-element-things = Side { $page }: boksen med «{ $name }» viser ikke alt som er i den.
# $kind: det boksen har: table (tabell), formula (formel) eller picture (bilde).
export-short-figure = Side { $page }: { $kind ->
    [table] en tabell
    [formula] en formel
   *[picture] et bilde
} i «{ $name }» får ikke plass i boksen sin.
export-short-figure-nameless = Side { $page }: { $kind ->
    [table] en tabell
    [formula] en formel
   *[picture] et bilde
} får ikke plass i boksen sin.
export-short-box = Side { $page }: en boks viser ikke alt som er i den.
# Noe av den løpende teksten som ikke har plass på noen side og står nedenfor bunnen av den, eller en tabell snudd på siden som står utenfor siden; $kind: table (tabell), formula (formel), picture (bilde) eller text (tekst); $name: elementet det er skrevet i.
export-short-past = Side { $page }: { $kind ->
    [table] en tabell
    [formula] en formel
    [picture] et bilde
   *[text] tekst
} i «{ $name }» står nedenfor bunnen av siden.
export-short-past-nameless = Side { $page }: { $kind ->
    [table] en tabell
    [formula] en formel
    [picture] et bilde
   *[text] tekst
} står nedenfor bunnen av siden.
export-short-past-turned = Side { $page }: en tabell snudd på siden i «{ $name }» står utenfor siden.
export-short-past-turned-nameless = Side { $page }: en tabell snudd på siden står utenfor siden.
# Om en ligning som er bredere enn boksen den står i, og ikke skal gjøres mindre.
export-short-past-wide = Side { $page }: en ligning i «{ $name }» er bredere enn boksen sin, og står utenfor siden av den.
export-short-past-wide-nameless = Side { $page }: en ligning er bredere enn boksen sin, og står utenfor siden av den.
# Spurt før et dokument skrives ut der bokser ikke viser alt som er i dem; det som er utelatt, skrives ikke ut.
export-short-title = Ikke alt skrives ut
export-short-print = Skriv ut likevel
export-side-top = toppen
export-side-foot = bunnen
export-side-left = venstre side
export-side-right = høyre side
# Kanten bort fra ryggen, på en side som står overfor en annen.
export-side-outer = ytre side

# Et hefte: sidene to på hvert ark på begge sider, i den rekkefølgen arkene brettes én gang, det ene inni det andre, og
# stiftes gjennom brettet. Skrives ut på egen skriver fra Mer i linjen på en side, og lages som PDF.
# Det fjerde en PDF lages for: et hefte, som skal skrives ut et annet sted.
export-pdf-booklet = Et hefte
# Under det, der en PDF lages for et hefte.
export-pdf-booklet-sides = Skriv det ut på begge sider, vendt langs kortsiden.
export-booklet-title = Skriv ut som hefte
export-booklet-paper = Papir
# Et papir i skriveren som ikke har noe navn, etter størrelsen; $width og $height i millimeter.
export-booklet-paper-size = { $width } × { $height } mm
# Sidene på de indre arkene flyttes mot brettet, med tykkelsen av arkene rundt dem.
export-booklet-move = Flytt de innerste sidene mot brettet
# Under det: når det trengs. Et hefte som ikke skjæres, trenger ikke noe flyttet.
export-booklet-move-when = For et hefte som skjæres etter at det er stiftet.
# Hvordan tykkelsen på papiret oppgis: feltet ved siden av er vekten eller tykkelsen.
export-booklet-by = Oppgitt som
export-booklet-weight = Vekt
export-booklet-thickness = Tykkelse
# Gram per kvadratmeter, slik en pakke papir oppgir vekten.
export-booklet-grams = g/m²
export-booklet-setting = Bryter om sidene …
export-booklet-failed = Sidene kunne ikke brytes om.
# Hva heftet blir.
export-booklet-sheets = { $sheets ->
    [one] { $pages ->
        [one] Én side på ett ark
       *[other] { $pages } sider på ett ark
    }
   *[other] { $pages } sider på { $sheets } ark
}
# $percent: hvor store sidene skrives ut, av sin egen størrelse.
export-booklet-smaller = Sidene gjøres mindre, til { $percent } % av størrelsen, så de får plass på et halvt ark.
export-booklet-empty = { $count ->
    [one] Én tom side til slutt.
   *[other] { $count } tomme sider til slutt.
}
# $mm: hvor langt, i millimeter; sidene på arkene lenger ute flyttes mindre.
export-booklet-moved = De innerste sidene flyttes { $mm } mm mot brettet.
export-booklet-printer = Skriveren skriver ut
export-booklet-printer-both = På begge sider
export-booklet-printer-one = På én side
# Sies før systemets dialog åpnes, der skriveren skriver ut på begge sider.
export-booklet-both-sides = I skriverens dialog: skriv ut på begge sider, vendt langs kortsiden.
export-booklet-fronts-first = Forsidene av arkene skrives ut først, så baksidene.
export-booklet-print = Skriv ut …
# Mellom forsidene og baksidene, på en skriver som skriver ut på én side.
export-booklet-turn = Forsidene er skrevet ut. Snu bunken, og legg den i skriveren igjen.
export-booklet-print-backs = Skriv ut baksidene …
