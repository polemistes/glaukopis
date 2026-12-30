# The documents: the list of them, and what is done with them.

home-join = Liity jaettuun asiakirjaan
home-from-document = Tuo asiakirja…
home-new = Uusi asiakirja

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Muut toiminnot
home-search = Etsi asiakirja
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Etsi kohteesta
home-search-last = Etsi viimeisimmästä asiakirjasta
home-search-none = Minkään asiakirjan nimi ei ole tuo.
home-list-none = Asiakirjoja ei ole.

## Folders of documents

home-new-folder = Uusi kansio
home-folder-rename-title = Nimeä kansio uudelleen
home-folder-name-placeholder = Kansion nimi
home-folder-name-missing = Anna kansiolle nimi.
home-menu-move = Siirrä kansioon
home-menu-out = Pois kansioista
home-folder-open-at-start = Laajennettuna käynnistettäessä
home-folder-delete-title = Poistetaanko kansio ”{ $name }”?
home-folder-delete-message = Siinä olevat kansiot ja asiakirjat säilyvät: ne siirtyvät ylös sinne, missä kansio oli.
home-folder-delete-confirm = Poista kansio
home-folder-failed = Kansiolle ei voitu tehdä sitä
home-moved-to = ”{ $name }” siirrettiin kansioon { $folder }
home-moved-out = ”{ $name }” ei ole nyt missään kansiossa
home-move-failed = Asiakirjaa ei voitu siirtää

## The pane at the left, which shows one of three lists

home-lists = Asiakirjat, lähteet ja tiedostot
home-list-documents = Asiakirjat
home-list-references = Lähteet
home-list-files = Tiedostot
home-pane = Asiakirjojen luettelo
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = Luettelo
home-pane-between = Luettelon ja näkymän välissä
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = Se on nyt auki
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Avaa viereen
home-enter-beside = Siirry sisään viereisessä ruudussa
home-enter = Siirry sisään
home-open = Avaa
home-close = Sulje
home-new-menu = Uusi asiakirja tai kansio, tai liity tai avaa
home-start-recent = Viimeksi avatut
home-fold = Kutista
home-unfold = Laajenna
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = Sitä ei voitu lukea
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = Siinä ei ole vielä mitään

## The owl map: the documents drawn around the owl, the folders as plain labels

# The button that shows all of the map at once.
# On a folder of the map: its documents are hidden, or shown.
# The map itself, as a list read aloud.
# The corner of a card that opens the document, and of a folder that shows it at the centre of the map.
# The corner of the folder at the centre: up to what holds it.
# The menus of the map and of a folder on it: a new one made here, its name written in place.
home-owl-new-project = Uusi asiakirja tähän
home-owl-new-folder = Uusi kansio tähän

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Kaikki asiakirjat yhdeksi asiakirjaksi…
home-map-title = Kaikki asiakirjat yhdeksi asiakirjaksi
home-map-about = Uusi asiakirja: kansiot elementteinä, ja kunkin kansion alla siinä olevat asiakirjat.
home-map-name-default = Asiakirjat
home-map-what = Asiakirjan sisältö
home-map-names = Vain nimet
home-map-names-hint = Elementti kustakin asiakirjasta, tekstinään sen kuvaus.
home-map-everything = Kaikki, mitä niissä on
home-map-everything-hint = Kunkin asiakirjan alla kaikki sen elementit nimineen ja teksteineen.
home-map-note = Lähdeviitteet säilyttävät lähteensä. Ristiviittaus kuvaan, taulukkoon tai osaan ei osoita uudessa asiakirjassa mihinkään, ja kommentit jäävät pois.
home-map-reading = Luetaan ”{ $name }”…
home-map-working = Tehdään asiakirjaa…
home-map-make = Tee asiakirja
home-map-failed = Asiakirjaa ei voitu tehdä

## When there are none yet

home-welcome = Tervetuloa Glaukopiiseen
home-welcome-text = Ajatuksista lähtevä kirjoitusohjelma
home-begin = Aloita asiakirja

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Muut toiminnot: { $name }
home-deleted-projects = { $count ->
    [one] { $count } poistettu asiakirja
   *[other] { $count } poistettua asiakirjaa
}

## The menu of a document

home-menu-rename = Nimeä uudelleen…
home-menu-duplicate = Monista…
home-menu-history = Aiemmat versiot…
home-menu-save-file = Vie tiedostona…
home-menu-save-org = Vie Org-muodossa…

## Naming a document

home-rename-title = Nimeä asiakirja uudelleen
home-duplicate-title = Monista asiakirja
home-name = Nimi
home-name-placeholder = Nimi
home-name-missing = Anna asiakirjalle nimi.
home-create = Luo
home-duplicate = Monista
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, kopio
home-failed = Se ei onnistunut.

## Deleting a document

home-delete-title = Poistetaanko ”{ $name }”?
home-delete-message = Asiakirja siirretään Glaukopiin roskakoriin, josta sen voi palauttaa. Lähteisiisi ei kosketa.
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = Asiakirja siirretään tietokoneillasi Glaukopiin roskakoriin, josta sen voi palauttaa.
home-delete-owner = Asiakirja siirretään Glaukopiin roskakoriin, josta sen voi palauttaa. Se säilyy palvelimella ja niillä, joille olet jakanut sen; jos haluat poistaa sen palvelimelta, avaa se ja lopeta ensin sen jakaminen.
home-delete-member = Asiakirja siirretään Glaukopiin roskakoriin, josta sen voi palauttaa. Muut säilyttävät omansa.
home-delete-confirm = Poista asiakirja
home-deleted = ”{ $name }” siirrettiin roskakoriin
home-delete-failed = Asiakirjaa ei voitu poistaa

## The trash

home-trash-title = Poistetut asiakirjat
home-trash-none = Niitä ei ole.
home-deleted-ago = Poistettu { $ago }
home-restore = Palauta
home-restored = ”{ $name }” on taas asiakirjojen joukossa
home-restore-failed = Asiakirjaa ei voitu palauttaa
home-purge = Poista lopullisesti
home-purge-title = Poistetaanko ”{ $name }” lopullisesti?
home-purge-message = Asiakirjan sisältöä ei voi palauttaa tämän jälkeen. Lähteisiisi ei kosketa.
home-purge-failed = Asiakirjaa ei voitu poistaa

## Earlier versions of a document

home-history-title = Aiemmat versiot
home-history-about = Asiakirjan ”{ $name }” versiot. Versio avataan omana asiakirjanaan; tämä pysyy ennallaan.
home-history-none = Yhtään ei ole vielä tallessa. Versio tallennetaan silloin tällöin, kun työskentelet: tuoreesta tiheään, vanhasta harvemmin.
home-history-open = Avaa kopio
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, { $day }
home-history-unread = Aiempia versioita ei voitu lukea
home-history-open-failed = Sitä versiota ei voitu avata

## A document as one file

home-file-open = Tuo Glaukopis-tiedosto…
home-file-open-title = Tuo Glaukopis-tiedosto
# The kind of file, in the dialog that asks for one.
home-file-filter = Glaukopis-asiakirja
home-file-save-title = Vie asiakirja tiedostona
home-file-saved = ”{ $name }” vietiin tiedostona
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = Vie ”{ $name }”
home-whence = Sisällytä lähdetiedot ja metatiedot
home-whence-export = Vie
home-file-save-failed = Asiakirjaa ei voitu viedä tiedostona
home-file-open-failed = Asiakirjatiedostoa ei voitu tuoda
home-file-opened = Tiedostosta tehtiin ”{ $name }”
home-file-opened-added = Tiedostosta tehtiin ”{ $name }”. { $count ->
    [one] Yksi teos lisättiin
   *[other] { $count } teosta lisättiin
} lähteisiisi.
home-file-problems = { $count ->
    [one] Yhtä teosta ei voitu tuoda lähteisiisi. Siihen viitataan niin kuin tiedostossa.
   *[other] { $count } teosta ei voitu tuoda lähteisiisi. Niihin viitataan niin kuin tiedostossa.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Viitatut teokset
home-file-references-about = Ennen kuin ”{ $name }” tehdään: nämä teokset ovat lähteissäsi, mutta eivät samanlaisina kuin tiedostossa.
home-file-in-file = Tiedostossa
home-file-same-id = Eroaa lähteestäsi
home-file-merged = Lähteissäsi, yhdistettynä tähän
home-file-what-to-do = Toimi
home-file-keep-library = Säilytä omasi
home-file-take-file = Ota tiedoston versio
home-file-keep-both = Säilytä molemmat
home-file-cite-library = Viittaa omaasi
home-file-add-another = Lisää tiedoston teos toisena teoksena
home-file-same = { $count ->
    [one] Yksi teos on lähteissäsi samanlaisena kuin tiedostossa.
   *[other] { $count } teosta on lähteissäsi samanlaisina kuin tiedostossa.
}
home-file-added = { $count ->
    [one] Yksi teos ei ole lähteissäsi, ja se lisätään niihin.
   *[other] { $count } teosta ei ole lähteissäsi, ja ne lisätään niihin.
}
home-file-make = Tee asiakirja

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Tuo Org-tiedosto…
home-org-open-title = Tuo Org-tiedosto
# The kind of file, in the dialog that asks for one.
home-org-filter = Org-tiedosto
home-org-open-failed = Org-tiedostoa ei voitu tuoda
# Said after an Org file was imported that cites works by keys that none of the references has.
home-org-loose = { $count ->
    [one] Siinä on yksi irrallinen lähdeviite.
   *[other] Siinä on { $count } irrallista lähdeviitettä.
}
home-org-save-title = Valitse kansio, johon asiakirja viedään Org-muodossa
# Asked where the folder has files of the same names; $files: project.org, references.bib.
home-org-replace-title = Korvataanko { $files }?
home-org-replace-message = Tämä on jo kansiossa, ja se menetetään.
home-org-replace = Korvaa
home-org-saved = ”{ $name }” vietiin Org-muodossa
home-org-save-failed = Asiakirjaa ei voitu viedä Org-muodossa

## Changes of the home undone and done again
home-redo = Tee uudelleen
# What was undone, as the message of the change said it.
home-undone = Kumottu: { $what }
home-undo-failed = Sitä ei voitu kumota

## What a change of the home says, with a way back
home-renamed = Asiakirjan ”{ $old }” nimi on nyt ”{ $name }”
home-project-made = ”{ $name }” tehtiin
home-folder-made = Kansio ”{ $name }” tehtiin
home-moved-many-to = { $count ->
    [one] { $count } kohde siirrettiin kansioon { $folder }
   *[other] { $count } kohdetta siirrettiin kansioon { $folder }
}
home-moved-many-out = { $count ->
    [one] { $count } kohde ei ole nyt missään kansiossa
   *[other] { $count } kohdetta ei ole nyt missään kansiossa
}
home-folder-deleted = Kansio ”{ $name }” poistettiin; sen sisältö siirtyi ylös
home-deleted-many = { $count ->
    [one] { $count } kohde poistettiin
   *[other] { $count } kohdetta poistettiin
}
home-not-in-trash = Asiakirja ei ole enää roskakorissa.
home-folders-delete-title = { $count ->
    [one] Poistetaanko { $count } kansio?
   *[other] Poistetaanko { $count } kansiota?
}
home-folders-delete-message = Niissä olevat kansiot ja asiakirjat säilyvät: ne siirtyvät ylös sinne, missä kansiot olivat.
home-folders-delete-confirm = Poista kansiot
home-delete-many-title = { $count ->
    [one] Poistetaanko { $count } asiakirja?
   *[other] Poistetaanko { $count } asiakirjaa?
}
home-delete-many-message = Asiakirjat siirretään Glaukopiin roskakoriin, josta ne voi palauttaa. Lähteisiisi ei kosketa.
home-delete-many-message-phone = Asiakirjat siirretään tietokoneillasi Glaukopiin roskakoriin, josta ne voi palauttaa.
home-delete-many-shared = Asiakirjat siirretään Glaukopiin roskakoriin, josta ne voi palauttaa. Jakamasi säilyvät palvelimella ja muilla.
home-delete-many-confirm = Poista asiakirjat

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Jaa…

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = Tuo miellekartta…
home-mindmap-open-title = Tuo miellekartta
home-mindmap-filter = Miellekartta (Freeplane, FreeMind, XMind)
home-mindmap-open-failed = Miellekarttaa ei voitu tuoda
home-menu-save-mindmap = Vie miellekarttana…
home-mindmap-save-title = Vie asiakirja miellekarttana
home-mindmap-filter-freeplane = Freeplane ja FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = ”{ $name }” vietiin miellekarttana
home-mindmap-save-failed = Asiakirjaa ei voitu viedä miellekarttana
home-mindmap-not-a-map = ”{ $name }” ei ole Freeplanen, FreeMindin eikä XMindin miellekartta.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = Osalle miellekartan sisällöstä ei ole paikkaa asiakirjassa, ja se jätettiin pois:
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = Osalle asiakirjan sisällöstä ei ole paikkaa miellekartassa, ja se jätettiin pois:
home-mindmap-left-out-images = { $count ->
    [one] Yksi kuva
   *[other] { $count } kuvaa
}
home-mindmap-left-out-pictures = { $count ->
    [one] Yksi kuva tekstissä; sen kuvateksti säilytettiin
   *[other] { $count } kuvaa teksteissä; niiden kuvatekstit säilytettiin
}
home-mindmap-left-out-clouds = { $count ->
    [one] Yksi pilvi
   *[other] { $count } pilveä
}
home-mindmap-left-out-summaries = { $count ->
    [one] Yksi yhteenveto
   *[other] { $count } yhteenvetoa
}
home-mindmap-left-out-boundaries = { $count ->
    [one] Yksi rajaus
   *[other] { $count } rajausta
}
home-mindmap-left-out-hyperlinks = { $count ->
    [one] Yksi linkki verkkosivuun tai tiedostoon
   *[other] { $count } linkkiä verkkosivuihin tai tiedostoihin
}
home-mindmap-left-out-icons = { $count ->
    [one] Yksi kuvake tai merkki, jota Glaukopis ei tunne
   *[other] { $count } kuvaketta tai merkkiä, joita Glaukopis ei tunne
}
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = { $count ->
    [one] Yksi muu attribuutti kuin Kind, Time ja Left out
   *[other] { $count } muuta attribuuttia kuin Kind, Time ja Left out
}
home-mindmap-left-out-labels = { $count ->
    [one] Yksi tunniste ensimmäisen jälkeen, josta tuli osa
   *[other] { $count } tunnistetta ensimmäisen jälkeen, josta tuli osa
}
home-mindmap-left-out-times = { $count ->
    [one] Yksi aika, jota ei voitu lukea
   *[other] { $count } aikaa, joita ei voitu lukea
}
home-mindmap-left-out-associations = { $count ->
    [one] Yksi yhteys aiheeseen, jota ei ole
   *[other] { $count } yhteyttä aiheisiin, joita ei ole
}
home-mindmap-left-out-references = { $count ->
    [one] Yksi viittaus kuvaan, taulukkoon tai osaan, jolla ei ole siellä kohdetta
   *[other] { $count } viittausta kuviin, taulukoihin tai osiin, joilla ei ole siellä kohdetta
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Suosikit
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = Lajittele
home-sort-name = Nimen mukaan
home-sort-changed = Muutospäivän mukaan
home-sort-a-z = A–Ö
home-sort-z-a = Ö–A
home-sort-newest = Uusin ensin
home-sort-oldest = Vanhin ensin
home-favourite-add = Lisää suosikkeihin
home-favourite-remove = Poista suosikeista

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = Uusi ikkuna
home-open-window = Avaa uudessa ikkunassa

## A document, or elements of one, dropped on the row of another document or of one of its elements

# Asked before a whole document is moved into another. $name is the document dragged, $into the document it was dropped in.
home-into-title = Siirretäänkö ”{ $name }” asiakirjaan ”{ $into }”?
home-into-message = Siitä tulee siellä elementti kaikkine alla olevineen, eikä se ole enää oma asiakirjansa. Asiakirja menee roskakoriin, josta sen voi palauttaa.
home-into-confirm = Siirrä
# Said where a shared document was dragged into another: it is not moved.
home-into-shared-title = Asiakirjaa ”{ $name }” ei voi siirtää toiseen asiakirjaan
home-into-shared-message = Se on jaettu, ja muut kirjoittavat siihen. Kopioi se pitämällä Ctrl painettuna, kun vedät.
# Said after it was done, with Undo. $name is a document or an element, $into a document.
home-moved-into = ”{ $name }” siirrettiin asiakirjaan ”{ $into }”
home-copied-into = ”{ $name }” kopioitiin asiakirjaan ”{ $into }”
home-moved-many-into = { $count ->
    [one] { $count } elementti siirrettiin asiakirjaan ”{ $into }”
   *[other] { $count } elementtiä siirrettiin asiakirjaan ”{ $into }”
}
home-copied-many-into = { $count ->
    [one] { $count } elementti kopioitiin asiakirjaan ”{ $into }”
   *[other] { $count } elementtiä kopioitiin asiakirjaan ”{ $into }”
}

## The Inbox: the folder that is always there, in which what comes from outside is put as documents

home-inbox = Saapuneet
# In the menu of the Inbox and of each folder in it, ticked on the one that receives what comes from outside.
home-receive-here = Ota vastaan tähän
# On the row of the folder that receives.
home-receives = Ottaa vastaan
# Said after elements were dropped on a folder, with Undo: each is a document of its own there.
home-document-of = ”{ $name }” on nyt asiakirja kansiossa { $folder }
home-documents-of = { $count ->
    [one] { $count } asiakirja tehtiin kansioon { $folder }
   *[other] { $count } asiakirjaa tehtiin kansioon { $folder }
}
# In the menu of a folder: files of this computer are made documents in it, text and images; any other file goes to Files.
home-add-files = Lisää tiedostoja…
# The title of the system's dialog in which the files are chosen.
home-add-files-title = Lisää tiedostoja
# In the menu of the Inbox: the notes of another program, each made a document.
home-import-notes = Tuo muistiinpanoja…
