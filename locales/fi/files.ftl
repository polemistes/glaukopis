# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = Tiedostot
files-all = Kaikki tiedostot
files-file = Tiedosto
files-unread = Tiedostoja ei voitu lukea
files-count = { $count ->
    [one] { $count } tiedosto
   *[other] { $count } tiedostoa
}
files-shown-of = { $shown } / { $count ->
    [one] { $count } tiedosto
   *[other] { $count } tiedostoa
}
files-selected-of = { $selected } / { $count } valittu
files-selected = { $count ->
    [one] { $count } tiedosto valittu
   *[other] { $count } tiedostoa valittu
}

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = Tiedostotyyppi
files-kind-pdf = PDF
files-kind-picture = Kuva
files-kind-document = Tekstitiedosto
files-kind-font = Fontti
files-kind-other = Muu tiedosto

## Taking in.

files-add = Lisää tiedostoja…
files-add-title = Lisää tiedostoja
files-add-folder = Lisää kansio…
files-add-folder-title = Lisää kansio
files-more = Muita tapoja lisätä
files-taking-in = { $count ->
    [one] Lisätään tiedostoa…
   *[other] Lisätään { $count } tiedostoa ja kansiota…
}
files-taking-in-progress = Lisätään { $done } / { $count }: { $name }
files-taken-in = { $count ->
    [one] Yksi tiedosto lisätty
   *[other] { $count } tiedostoa lisätty
}
files-same = { $count } oli jo siellä
files-folders-made = { $count ->
    [one] yksi kansio tehty
   *[other] { $count } kansiota tehty
}
files-problems = { $count ->
    [one] yhtä ei voitu lukea
   *[other] { $count } ei voitu lukea
}
files-taken-none = Mitään ei lisätty
files-take-in-failed = Tiedostoja ei voitu lisätä

## Empty, searched and filtered.

files-empty = Ei vielä tiedostoja
files-empty-text = Lisää tiedostoja tai kansio, tai pudota ne tähän. Kaikentyyppiset tiedostot säilytetään, ja kansio säilyttää sisällään olevat kansiot.
files-folder-empty = Tässä kansiossa ei ole mitään
files-folder-empty-text = Pudota tiedostoja tähän, tai vedä niitä tänne toisesta kansiosta.
files-search = Etsi tiedostoista
files-search-in = Etsi kansiosta { $name }
files-search-clear = Tyhjennä haku
files-nothing-found = Mitään ei löytynyt
files-nothing-found-text = Näitä sanoja ei ole minkään tiedoston nimessä eikä sen lähteessä.
files-nothing-passes = Yksikään tiedosto täällä ei läpäise suodattimia.
files-filters = Suodata
files-filters-on = { $count ->
    [one] Suodata: yksi käytössä
   *[other] Suodata: { $count } käytössä
}
files-filter-kind = Tyyppi
files-filter-all = Kaikki tyypit
files-filter-pdf = PDF:t
files-filter-picture = Kuvat
files-filter-document = Tekstitiedostot
files-filter-font = Fontit
files-filter-other = Muut tiedostot
files-filter-unassigned = Vain ilman lähdettä olevat
files-filter-search-all = Etsi kaikista kansioista
# A row of a type over the folders, with no file of it.
files-type-empty = Ei tämäntyyppisiä tiedostoja
files-filter-clear = Tyhjennä suodattimet
files-sort = Lajittele
files-sort-name = Nimen mukaan
files-sort-reference = Lähteen mukaan
files-sort-added = Lisäyspäivän mukaan
files-sort-size = Koon mukaan
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = A–Ö
files-sort-z-a = Ö–A
files-sort-newest = Uusin ensin
files-sort-oldest = Vanhin ensin
files-sort-largest = Suurin ensin
files-sort-smallest = Pienin ensin
files-sort-pdfs-first = PDF:t ensin
files-sort-others-first = Muut tiedostot ensin

## The list.

files-no-reference = Ei lähdettä
files-missing = puuttuu
files-reveal = Näytä tiedostonhallinnassa
files-move = Siirrä…
files-move-to = Siirrä kansioon
files-move-failed = Tiedostoa ei voitu siirtää
files-at-top = Ylin taso

## Folders.

files-folders = Kansiot
files-folders-hint = Kansiot pitävät tiedostot järjestyksessä: kullakin tiedostolla on yksi paikka. Lisätty kansio säilyttää sisällään olevat kansiot.
files-folder-new = Uusi kansio
files-folder-new-in = Uusi kansio kansioon { $name }
files-folder-new-inside = Uusi kansio sisälle
files-folder-name = Kansion nimi
files-folder-name-failed = Kansiota ei voitu nimetä
files-folder-move-to = Siirrä kansioon
files-folder-to-top = Ylimmälle tasolle
files-folder-move-failed = Kansiota ei voitu siirtää
files-folder-expand = Avaa
files-folder-collapse = Sulje
files-folder-delete = Poista kansio
files-folder-delete-title = Poistetaanko kansio ”{ $name }”?
files-folder-delete-empty = Kansio on tyhjä.
files-folder-delete-subfolders = { $count ->
    [one] Kansiossa on yksi alikansio. Mitä sille tehdään?
   *[other] Kansiossa on { $count } alikansiota. Mitä niille tehdään?
}
files-folder-move-up = Siirrä yksi taso ylöspäin
files-folder-delete-all-under = Poista kaikki tämän alla olevat kansiot
files-folder-delete-files = { $count ->
    [one] Kansiossa on yksi tiedosto. Mitä sille tehdään?
   *[other] Kansiossa on { $count } tiedostoa. Mitä niille tehdään?
}
files-folder-delete-files-under = { $count ->
    [one] Kansiossa ja sen alla olevissa kansioissa on yksi tiedosto. Mitä sille tehdään?
   *[other] Kansiossa ja sen alla olevissa kansioissa on { $count } tiedostoa. Mitä niille tehdään?
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [one] Yksi niistä kuuluu lähteeseen, joka menettäisi sen.
   *[other] { $count } niistä kuuluu lähteisiin, jotka menettäisivät ne.
}
files-folder-files-to-parent = Pane yläkansioon
files-folder-files-delete = Poista
files-folder-delete-failed = Kansiota ei voitu poistaa

## The pane of a file.

files-name = Nimi
files-references = Lähteet
files-unassigned = Ilman lähdettä: tiedosto ei kuulu mihinkään lähteeseen.
files-assign = Liitä lähteeseen…
files-assign-title = Liitä ”{ $name }” lähteeseen
files-assign-failed = Tiedostoa ei voitu liittää
files-unassign = Irrota lähteestä ”{ $name }”
files-unassign-failed = Tiedostoa ei voitu irrottaa lähteestä
files-about = Tiedoston tiedot
files-size = Tiedoston koko
files-pages = Sivut
# $text is one of the three below.
files-pdf-pages = { $count ->
    [one] { $count } sivu · { $text }
   *[other] { $count } sivua · { $text }
}
files-pdf-has-text = sisältää tekstiä
files-pdf-no-text = ei tekstiä
# Shown as the pages of a PDF that could not be looked at; the reason is what the reading said.
files-pdf-unread = ei voitu lukea: { $reason }
files-pdf-some-text = { $count ->
    [one] yksi sivu ilman tekstiä
   *[other] { $count } sivua ilman tekstiä
}
files-added = Lisätty
files-origin = Peräisin
files-searchable = Tee haettavaksi…
files-read-into = Tuo sen teksti…
files-read-text = Lue teksti…
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = Kopio ilman metatietoja
files-without-details-done = Säilytetty nimellä { $name }
files-without-details-nothing = Ei poistettavia metatietoja
files-without-details-failed = Metatietoja ei voitu poistaa
files-bring-in = Tuo elementteinä…
files-rename-failed = Tiedostoa ei voitu nimetä uudelleen

## Removing.

files-remove = Poista
files-remove-title = Poistetaanko ”{ $name }”?
files-remove-message = Tiedosto poistetaan.
files-remove-message-assigned = { $count ->
    [one] Tiedosto kuuluu lähteeseen, joka menettää sen: { $names }. Se poistetaan.
   *[other] Tiedosto kuuluu { $count } lähteeseen, jotka menettävät sen: { $names }. Se poistetaan.
}
files-remove-many-title = { $count ->
    [one] Poistetaanko { $count } tiedosto?
   *[other] Poistetaanko { $count } tiedostoa?
}
files-remove-many-message = Tiedostot poistetaan.
files-remove-many-assigned = { $count ->
    [one] Yksi niistä kuuluu lähteeseen, joka menettää sen. Ne poistetaan.
   *[other] { $count } niistä kuuluu lähteisiin, jotka menettävät ne. Ne poistetaan.
}
files-remove-failed = Tiedostoa ei voitu poistaa
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = { $count ->
    [one] Yksi kansio jää sen vuoksi tyhjäksi.
   *[other] { $count } kansiota jää sen vuoksi tyhjiksi.
}
files-remove-with-folders = Poista, myös tyhjät kansiot
files-remove-keep-folders = Poista, säilytä kansiot
files-removing = { $count ->
    [one] Poistetaan { $count } tiedosto…
   *[other] Poistetaan { $count } tiedostoa…
}
files-removed = { $count ->
    [0] Yhtään tiedostoa ei poistettu
    [one] Yksi tiedosto poistettu
   *[other] { $count } tiedostoa poistettu
}
files-removed-folders = { $count ->
    [one] lisäksi yksi tyhjä kansio
   *[other] lisäksi { $count } tyhjää kansiota
}
# When references are deleted: their files go too, unless another reference has them.
files-remove-with-files = Poista tiedostoineen

## Choosing a reference.

files-choose-reference = Valitse lähde
files-choose-search = Etsi kirjoittajalla, nimekkeellä tai vuodella
files-choose-references = Lähteet
files-choose-none = Näitä sanoja ei ole missään lähteessä.
files-choose-empty = Sinulla ei ole vielä lähteitä.
files-choose-more = … ja { $count } muuta: löydät ne etsimällä
files-choose-files = Tiedostot
files-choose-files-search = Etsi nimellä tai teoksella, johon tiedosto kuuluu
files-choose-files-none = Ei osumia tiedostoissa
files-choose-add = { $count ->
    [0] Lisää tiedostoja
    [one] Lisää yksi tiedosto
   *[other] Lisää { $count } tiedostoa
}
files-added-to = { $count ->
    [one] Yksi tiedosto lisätty lähteeseen ”{ $title }”
   *[other] { $count } tiedostoa lisätty lähteeseen ”{ $title }”
}
files-choose-new = Uusi lähde…
files-choose = Valitse

## Nothing selected.

files-none-selected = Tiedostoa ei ole valittu
files-none-selected-text = Näet tiedoston tiedot valitsemalla sen.
# $name is the folder in view, or “All files”.
files-tally = { $name }: { $count ->
    [one] yksi tiedosto
   *[other] { $count } tiedostoa
}, { $unassigned } ilman lähdettä

## The going-through: files given to their references.

files-go-through-head = Liitä tiedostoja lähteisiin…
files-go-through-chosen = { $count ->
    [one] Käy se läpi…
   *[other] Käy nämä { $count } läpi…
}
files-go-through-nothing = Kaikki täällä olevat tiedostot kuuluvat johonkin lähteeseen
files-folder-go-through = Käy läpi ilman lähdettä olevat tiedostot…
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = { $count ->
    [one] Yksi täällä oleva tiedosto ei kuulu mihinkään lähteeseen.
   *[other] { $count } täällä olevaa tiedostoa ei kuulu mihinkään lähteeseen.
}
files-unassigned-go = Käy ne läpi…
files-unassigned-hide = Piilota tämä
files-going-title = Liitä tiedostoja lähteisiin
files-going-subtitle = { $count ->
    [one] Yksi tiedosto
   *[other] { $count } tiedostoa
}
files-going-finding = { $count ->
    [one] Selvitetään, mikä tiedosto on…
   *[other] Selvitetään, mitä nämä { $count } tiedostoa ovat…
}
files-going-progress = { $done } / { $count }: { $name }
files-going-finding-hint = Jokaisesta tiedostosta luetaan tunniste ja nimeke, sen nimi luetaan, ja sen ensimmäistä sivua verrataan lähteisiisi. Selvitetty säilyy niin kauan kuin sovellus on auki.
files-going-stop = Keskeytä
files-going-failed = Ei voitu selvittää, mitä tiedostot ovat
files-going-all-certain = { $count ->
    [one] Yksi varmasti löytynyt:
   *[other] Kaikki { $count } varmasti löytynyttä:
}
files-going-all-probable = { $count ->
    [one] Yksi todennäköisesti löytynyt:
   *[other] Kaikki { $count } todennäköisesti löytynyttä:
}
files-going-all-new = { $count ->
    [one] Yksi uusi, palveluista:
   *[other] Kaikki { $count } uutta, palveluista:
}
files-going-all-nothing = { $count ->
    [one] Yksi, jolle ei löytynyt mitään:
   *[other] { $count }, joille ei löytynyt mitään:
}
files-going-this-new = Uusi lähde
files-going-show-all = Näytä kaikki { $count }
files-going-what = Lähde tiedostolle { $name }
files-going-this = Tämä
files-going-other = Toinen…
files-going-new = Uusi lähde…
files-going-later = Myöhemmin
files-going-certain = varma
files-going-probable = todennäköinen
files-going-which = Ehdotettu lähde
# $origin is where the description comes from: a service, or the file.
files-going-lookup = Uusi lähde · peräisin: { $origin }
files-going-nothing = Mitään ei löytynyt
files-going-chosen = Valittu
files-going-made-here = Tehty täällä
files-going-none = Yhtään tiedostoa ei voitu käydä läpi.
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [one] Yhtä tiedostoa ei katsottu. Se jää ennalleen toiseen kertaan.
   *[other] { $count } tiedostoa ei katsottu. Ne jäävät ennalleen toiseen kertaan.
}
files-going-counts = { $assign } liitettävänä, { $later } myöhemmin
files-going-done = { $count ->
    [0] Ei mitään liitettävää
    [one] Liitä yksi tiedosto lähteeseensä
   *[other] Liitä { $count } tiedostoa lähteisiinsä
}
files-going-applying = Liitetään tiedostoja lähteisiinsä…
files-going-source = Tiedostot
files-going-assigned = { $count ->
    [0] Yhtään tiedostoa ei liitetty
    [one] Yksi tiedosto liitetty
   *[other] { $count } tiedostoa liitetty
}
files-going-made = { $count ->
    [one] yksi uusi lähde
   *[other] { $count } uutta lähdettä
}
files-going-later-count = { $count } jätetty myöhemmäksi
files-going-undo = Kumoa
files-going-undone = { $count ->
    [0] Yhtään tiedostoa ei irrotettu
    [one] Yksi tiedosto irrotettu
   *[other] { $count } tiedostoa irrotettu
}
files-going-undone-made = { $count ->
    [one] yksi uusi lähde poistettu
   *[other] { $count } uutta lähdettä poistettu
}
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = { $count ->
    [one] Kumoa: yksi tiedosto liitetty lähteeseensä
   *[other] Kumoa: { $count } tiedostoa liitetty lähteisiinsä
}

## Exporting.

files-export-folder-title = Valitse kansio, johon viedään
files-export-title = { $count ->
    [one] Vie yksi tiedosto
   *[other] Vie { $count } tiedostoa
}
files-export-all-what = Jokainen tiedosto kirjoitetaan seuraavaksi valittavaan kansioon lähteensä nimellä, Kirjoittaja Vuosi - Nimeke, tai omalla nimellään, jos lähdettä ei ole; kansioistasi tulee kansioita sen sisään.
files-export-folder-what = Kansion tiedostot kirjoitetaan seuraavaksi valittavaan kansioon lähteidensä nimillä, tai omilla nimillään, jos lähdettä ei ole; sen alla olevista kansioista tulee kansioita sen sisään.
files-export-files-what = { $count ->
    [one] Tiedosto kirjoitetaan seuraavaksi valittavaan kansioon lähteensä nimellä, tai omalla nimellään, jos lähdettä ei ole.
   *[other] Tiedostot kirjoitetaan seuraavaksi valittavaan kansioon lähteidensä nimillä, tai omilla nimillään, jos lähdettä ei ole.
}
files-export-bib = Mukana references.bib
files-export-bib-hint = Teokset, joihin tiedostot kuuluvat, kukin tiedostojensa nimien ja paikkojen kanssa, jotta Zotero tai JabRef lukee koko kansion.
files-export-go = Valitse kansio…
files-exporting = { $count ->
    [one] Viedään tiedostoa…
   *[other] Viedään { $count } tiedostoa…
}
files-exporting-progress = Viedään { $done } / { $count }: { $name }
files-exported = { $count ->
    [0] Yhtään tiedostoa ei viety
    [one] Yksi tiedosto viety
   *[other] { $count } tiedostoa viety
}
files-exported-folders = { $count ->
    [one] yksi kansio
   *[other] { $count } kansiota
}
files-exported-bib = mukana references.bib
files-exported-stopped = keskeytettiin, kun jäljellä oli { $count }
files-exported-show = Näytä
files-export-failed = Tiedostoja ei voitu viedä
files-reveal-failed = Kansiota ei voitu näyttää
files-export = Vie…
files-export-chosen = Vie nämä { $count }…
files-export-all = Vie kaikki tiedostot…

## A file shown in a side of the window (2026-10-26).

files-show = Lisää asiakirjan välilehtiin…
files-open-elsewhere = Avaa toisessa ohjelmassa

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = Näytä
files-rename = Nimeä uudelleen
# The tooltip of the file's name at the head of its pane.
files-rename-hint = Nimeä uudelleen kaksoisnapsauttamalla tai painamalla F2
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = Avaa ohjelmassa { $program }
files-open-with = Avaa ohjelmalla…
# The title of the window in which the program is chosen as a file.
files-open-with-title = Millä ohjelmalla avataan ”{ $name }”?
# What the window offers to choose, on macOS.
files-open-with-programs = Ohjelmat
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = Muu ohjelma…
files-open-with-system = Järjestelmän oletus

# One place for files: images are files of the library (ADR 0070).
files-add-images = Lisää kuvia…
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [one] ”{ $name }” on tiedostojen joukossa
   *[other] { $count } kuvaa on tiedostojen joukossa
}

# One place for files, the view (ADR 0070).
files-view = Näkymä
files-as-list = Luettelo
files-as-grid = Pienoiskuvat
files-size-small = Pieni
files-size-medium = Keskikokoinen
files-size-large = Suuri
files-include-subfolders = Myös alikansiot
files-sort-kind = Tyypin mukaan
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = Käytössä
files-used-figure = Kuvana asiakirjassa { $project }
files-used-figures = Kuvana { $count } asiakirjassa
files-used-font = Fonttina asiakirjassa { $project }
files-used-fonts = Fonttina { $count } asiakirjassa
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = Painokoneen profiilina asiakirjassa { $project }
files-used-profiles = Painokoneen profiilina { $count } asiakirjassa
files-used-nowhere = Ei vielä käytössä
files-pixels-label = Tarkkuus
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = Kuvaus
files-preview-none = Tälle tiedostotyypille ei ole esikatselua
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = Tehty tiedostosta
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
    [one] Se on kuvana asiakirjassa, jossa sen tilalla ei sitten näy mitään.
   *[other] Se on kuvana { $count } asiakirjassa, joissa sen tilalla ei sitten näy mitään.
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
    [one] Yksi asiakirja on ladottu sillä, ja se näyttää toisenlaiselta, jos fonttia ei ole asennettu.
   *[other] { $count } asiakirjaa on ladottu sillä, ja ne näyttävät toisenlaisilta, jos fonttia ei ole asennettu.
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
    [one] Se on sen painokoneen profiili, jolle yksi asiakirja viedään, eikä vienti onnistu ilman sitä.
   *[other] Se on sen painokoneen profiili, jolle { $count } asiakirjaa viedään, eikä vienti onnistu ilman sitä.
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
    [one] Joukossa on kuvia, jotka ovat asiakirjassa; niiden tilalla ei sitten näy mitään.
   *[other] Joukossa on kuvia, jotka ovat { $count } asiakirjassa; niiden tilalla ei sitten näy mitään.
}
files-remove-many-used-font = { $count ->
    [one] Yksi asiakirja on ladottu joukossa olevalla fontilla, ja se näyttää toisenlaiselta, jos fonttia ei ole asennettu.
   *[other] { $count } asiakirjaa on ladottu joukossa olevilla fonteilla, ja ne näyttävät toisenlaisilta, jos fontteja ei ole asennettu.
}
files-remove-many-used-profile = { $count ->
    [one] Joukossa on sen painokoneen profiili, jolle yksi asiakirja viedään, eikä vienti onnistu ilman sitä.
   *[other] Joukossa on niiden painokoneiden profiileja, joille { $count } asiakirjaa viedään, eikä vienti onnistu ilman niitä.
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = Siitä tehdyt kopiot

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = Ei asiakirjaa, johon lisätä
files-added-to-tabs = Lisätty asiakirjan { $project } välilehtiin
files-already-in-tabs = On jo asiakirjan { $project } välilehdissä
files-show-tabs = Näytä
files-name-by-reference = Nimeä lähteen mukaan
files-name-by-references = Nimeä lähteiden mukaan
files-named = { $count ->
    [one] Yksi tiedosto nimetty lähteensä mukaan
   *[other] { $count } tiedostoa nimetty lähteidensä mukaan
}
files-named-kept = { $count ->
    [one] Yksi tiedosto, jolla ei ole lähdettä, säilytti nimensä
   *[other] { $count } tiedostoa, joilla ei ole lähdettä, säilytti nimensä
}
files-named-none = Nimet olivat jo lähteiden mukaiset

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = Kopioi
files-copy-chosen = Kopioi nämä { $count }
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [one] Kopioi kuva
   *[other] Kopioi { $count } kuvaa
}
files-copied = { $count ->
    [one] Kopioitu
   *[other] { $count } tiedostoa kopioitu
}
files-copy-failed = Tiedostoa ei voitu kopioida

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = Pienennä…
files-smaller-title = Pienennä ”{ $name }”
# Under the title of the dialog.
files-smaller-beside = Uusi tiedosto tehdään sen viereen.
files-smaller-resolution = Tarkkuus (dpi)
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = Ennallaan
# How good the JPEG of each image is made.
files-smaller-quality = Laatu
files-smaller-high = Korkea
files-smaller-medium = Keskitaso
files-smaller-low = Matala
files-smaller-colour = Väri
files-smaller-grey = Harmaa
files-smaller-black-white = Mustavalkoinen
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = Noin { $before } → { $after }
files-smaller-trying = Kokeillaan…
files-smaller-no-images = Siinä ei ole kuvia.
files-smaller-none = Mikään ei pienenisi.
files-smaller-go = Pienennä
# In the line at the foot of the window, while it is made.
files-smaller-working = Pienennetään ”{ $name }”…
files-smaller-progress = Pienennetään ”{ $name }”, kuva { $done } / { $count }
# The message when it is made: the size before, and the size after.
files-smaller-made = Pienennetty: { $before } → { $after }
files-smaller-left = { $count ->
    [one] Yksi kuva jätettiin ennalleen
   *[other] { $count } kuvaa jätettiin ennalleen
}
files-smaller-nothing = Tiedostossa ”{ $name }” ei ollut mitään pienennettävää
files-smaller-failed = Tiedostoa ”{ $name }” ei voitu pienentää

## The reference of one file, and the services searched by title (record 0156).

files-find = Etsi sen lähde…
files-find-title = Tiedoston ”{ $name }” lähde
files-find-finding = Etsitään lähdettä…
files-find-read = Luettu tiedostosta
files-find-read-title = Nimeke
files-find-read-people = Henkilöt
files-find-read-year = Vuosi
files-find-read-number = Numero
files-find-read-nothing = Siitä ei voitu lukea mitään.
files-find-proposals = Ehdotukset
files-find-words = Hakusanat
files-find-search = Etsi
files-find-stop = Keskeytä
files-find-this = Tämä
files-find-other = Toinen lähde…
files-find-new = Uusi lähde
files-find-given = Liitetty lähteeseen { $reference }
files-find-failed = Lähdettä ei löytynyt
files-find-give-failed = Tiedostoa ei voitu liittää lähteeseen
files-proposed-searched = Uusi lähde · { $source }, nimekkeen perusteella
files-proposed-words = Uusi lähde · { $source }, hakusanojen perusteella
files-proposed-sent = Haettu sanoilla: { $words }
files-going-search-titles = Hae nimekkeellä, kun numeroa ei löydy
files-going-searching = Haetaan nimekkeellä…

## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = Siivoa tiedosto…
# The same, for several PDFs at once.
files-unclutter-many = Siivoa tiedostot…
files-without-title = Kopio tiedostosta ”{ $name }” ilman…
# Under the title of the window.
files-without-beside = Uusi tiedosto tehdään sen viereen.
files-without-reading = Luetaan…
files-without-nothing = Siinä ei ole mitään, minkä voisi poistaa.
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = Kommentit ja merkinnät
files-without-kind-repeated = Toistuvat kuvat
files-without-kind-links = Linkit
files-without-kind-bookmarks = Kirjanmerkit
files-without-kind-attached = Liitetiedostot
files-without-kind-forms = Lomakkeet
files-without-kind-scripts = Komentosarjat
files-without-kind-thumbnails = Pienoiskuvat
files-without-kind-about = Metatiedot
files-without-kind-programs = Ohjelmien tiedot
files-without-kind-unseen = Näkymätön tekstikerros
# How many of each kind there are.
files-without-count-comments = { $count ->
    [one] 1 kommentti
   *[other] { $count } kommenttia
}
files-without-count-links = { $count ->
    [one] 1 linkki
   *[other] { $count } linkkiä
}
files-without-count-bookmarks = { $count ->
    [one] 1 kirjanmerkki
   *[other] { $count } kirjanmerkkiä
}
files-without-count-attached = { $count ->
    [one] 1 tiedosto
   *[other] { $count } tiedostoa
}
files-without-count-forms = { $count ->
    [one] 1 kenttä
   *[other] { $count } kenttää
}
files-without-count-scripts = { $count ->
    [one] 1 komentosarja
   *[other] { $count } komentosarjaa
}
files-without-count-thumbnails = { $count ->
    [one] 1 sivulla
   *[other] { $count } sivulla
}
files-without-count-programs = { $count ->
    [one] 1 paikassa
   *[other] { $count } paikassa
}
files-without-count-unseen = { $count ->
    [one] 1 sivulla
   *[other] { $count } sivulla
}
# Of a picture repeated: on how many pages it is drawn.
files-without-on-pages = { $count ->
    [one] 1 sivulla
   *[other] { $count } sivulla
}
# What stands for a picture repeated: its size in pixels.
files-without-picture-alt = Kuva, { $width } × { $height }
files-without-signed = PDF on allekirjoitettu; kopio ei ole.
files-without-filled = Täytetyt arvot poistetaan lomakkeiden mukana.
# What the copy comes to: the size now, and the size after.
files-without-comes-to = Noin { $before } → { $after }
files-without-go = Tee kopio
# In the line at the foot of the window, while it is made.
files-without-working = Tehdään kopiota tiedostosta ”{ $name }”…
files-without-progress = Tehdään kopiota tiedostosta ”{ $name }”, sivu { $done } / { $count }
# The message when it is made: the size before, and the size after.
files-without-made = Kopio tehty: { $before } → { $after }
files-without-failed = Tiedostosta ”{ $name }” ei voitu tehdä kopiota

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = Kukin uusi tiedosto tehdään PDF:nsä viereen. Mitään ei poisteta.
files-many-stop = Keskeytä
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = Keskeytetty: { $done } / { $count } valmiina
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [one] 1 tiedostoa ei voitu lukea
   *[other] { $count } tiedostoa ei voitu lukea
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [one] Tehty tiedosto poistettiin
   *[other] { $count } tehtyä tiedostoa poistettiin
}
files-many-undo-failed = Tehtyjä tiedostoja ei voitu poistaa
files-smaller-many-title = { $count ->
    [one] Pienennä { $count } PDF
   *[other] Pienennä { $count } PDF:ää
}
# While what each comes to is found, one file after another.
files-smaller-many-trying = Kokeillaan { $done } / { $count }: { $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → noin { $after }
files-smaller-many-no-images = Ei kuvia
files-smaller-many-not-tried = Ei kokeiltu
# A fold of the list: the files that would be less than a tenth smaller.
files-smaller-many-little = { $count ->
    [one] 1 tiedosto, jossa on vain vähän voitettavaa
   *[other] { $count } tiedostoa, joissa on vain vähän voitettavaa
}
# Under the list: the files ticked, what they are together, and about what they come to.
files-smaller-many-sum = { $count ->
    [one] 1 tiedosto, { $before } → noin { $after }
   *[other] { $count } tiedostoa, { $before } → noin { $after }
}
files-smaller-many-go = Pienennä ({ $count })
files-smaller-many-unread = Tiedostojen tulevaa kokoa ei voitu selvittää
# In the line at the foot of the window, while they are made.
files-smaller-many-working = { $count ->
    [one] Pienennetään { $count } PDF…
   *[other] Pienennetään { $count } PDF:ää…
}
files-smaller-many-progress = Pienennetään { $done } / { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [one] 1 tiedosto pienennetty: { $before } → { $after }
   *[other] { $count } tiedostoa pienennetty: { $before } → { $after }
}
files-smaller-many-left = { $count ->
    [one] 1 ei pienentynyt eikä saanut uutta tiedostoa
   *[other] { $count } ei pienentynyt eikä saanut uutta tiedostoa
}
files-smaller-many-not-made = { $count ->
    [one] 1 tiedostoa ei voitu pienentää
   *[other] { $count } tiedostoa ei voitu pienentää
}
files-smaller-many-nothing = Mitään ei voitu pienentää
files-smaller-many-failed = Tiedostoja ei voitu pienentää
files-without-many-title = { $count ->
    [one] Kopio { $count } PDF:stä ilman…
   *[other] Kopiot { $count } PDF:stä ilman…
}
# While what each file holds is read, one file after another.
files-without-many-reading = Luetaan { $done } / { $count }: { $name }
# After how many of a kind there are, over many files: in how many files.
files-without-in-files = { $count ->
    [one] 1 tiedostossa
   *[other] { $count } tiedostossa
}
# Under the pictures repeated, where more files have them than are shown.
files-without-many-more = { $count ->
    [one] 1 tiedosto lisää
   *[other] { $count } tiedostoa lisää
}
files-without-many-signed = { $count ->
    [one] 1 tiedosto on allekirjoitettu; sen kopio ei ole.
   *[other] { $count } tiedostoa on allekirjoitettu; niiden kopiot eivät ole.
}
files-without-many-filled = { $count ->
    [one] Täytetyt tiedot poistuvat lomakkeen mukana 1 tiedostosta.
   *[other] Täytetyt tiedot poistuvat lomakkeen mukana { $count } tiedostosta.
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [one] 1 tiedosto, { $before } → noin { $after }
   *[other] { $count } tiedostoa, { $before } → noin { $after }
}
files-without-many-go = Tee kopiot ({ $count })
files-without-many-unread = Tiedostojen sisältöä ei voitu lukea
# In the line at the foot of the window, while they are made.
files-without-many-working = { $count ->
    [one] Tehdään { $count } kopio…
   *[other] Tehdään { $count } kopiota…
}
files-without-many-progress = Tehdään kopiota { $done } / { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [one] 1 kopio tehty: { $before } → { $after }
   *[other] { $count } kopiota tehty: { $before } → { $after }
}
files-without-many-not-made = { $count ->
    [one] 1 kopiota ei voitu tehdä
   *[other] { $count } kopiota ei voitu tehdä
}
files-without-many-nothing = Yhtään kopiota ei voitu tehdä
files-without-many-failed = Kopioita ei voitu tehdä

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = Kansio
files-column-name = Tiedostonimi
files-column-size = Koko
files-column-reference = Lähde
files-column-added = Lisäyspäivä
files-column-kind = Tyyppi
files-columns = Sarakkeet
files-sort-folder = Kansion mukaan

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = Näytä kohteet
files-thing-hide = Piilota kohteet
files-thing-show-page = Näytä sivulla
files-thing-page = Sivu { $page }
files-thing-more = { $count ->
    [one] ja 1 muu
   *[other] ja { $count } muuta
}
files-thing-none = Siitä ei voitu lukea mitään.
files-thing-untitled = Ei nimeä
files-thing-empty = Tyhjä
# The kinds of comments and markings.
files-thing-note = Huomautus
files-thing-highlight = Korostus
files-thing-underline = Alleviivattu
files-thing-struckOut = Yliviivattu
files-thing-text = Teksti sivulla
files-thing-line = Viiva
files-thing-shape = Muoto
files-thing-drawing = Piirros
files-thing-stamp = Leima
files-thing-marking = Merkintä
# Where a link leads.
files-thing-to-page = Sivulle { $page }
files-thing-to-named = Tiedoston kohtaan ”{ $name }”
files-thing-to-file = Tiedostoon { $name }
files-thing-to-nowhere = Tuntematon kohde
# Where a script runs.
files-thing-runs-opening = Kun tiedosto avataan
files-thing-runs-name = Nimellä ”{ $name }”
files-thing-runs-field = Kentässä ”{ $name }”
files-thing-runs-page = Kun sivu { $page } avataan tai suljetaan
files-thing-runs-marking = Sivun { $page } merkinnässä
files-thing-runs-document = Kun tiedosto suljetaan, tallennetaan tai tulostetaan
files-thing-runs-other = Muualla tiedostossa
