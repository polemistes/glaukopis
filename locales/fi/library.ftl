# The library: the references, the form they are written in, and what
# brings them in, in English. The fields and types of the form are in
# fields.ftl. See locales/README.md.

## The form of a reference.

library-form-often-used = Usein käytetyt
library-form-add-field = Lisää kenttä
library-form-citation-key = Viiteavain
# In the empty field of the citation key: what it is given if nothing is written.
library-form-key-made = tehdään kirjoittajasta ja vuodesta
library-form-date-problem = Kirjoita aika muodossa 1979, 1979-05 tai 1979-05-12; aikaväli muodossa 1979/1985.
library-form-remove-field = Poista { $field }
# A button at a title: it is written in small letters but for its first word.
library-form-sentence = Virkkeen tapaan

## The people of a reference, with the name of their field: “Author: family name”.

library-names-kept-whole = Yksi kenttä
library-names-prefix-suffix = Etuliite ja jälkiliite
library-names-move-up = Siirrä ylös
library-names-move-down = Siirrä alas
library-names-more = Muut toiminnot
library-names-name = Nimi
library-names-name-of = { $role }: nimi
library-names-family = Sukunimi
library-names-family-of = { $role }: sukunimi
library-names-given = Etunimet
library-names-given-of = { $role }: etunimet
library-names-prefix = Etuliite
library-names-prefix-of = { $role }: etuliite
library-names-suffix = Jälkiliite
library-names-suffix-of = { $role }: jälkiliite
# The button under a field of names. Its own words, not the field's label
# put in small letters, which is wrong in a language that writes nouns with
# a capital.
library-names-add = Lisää nimi
library-names-add-of = { $role }: lisää nimi

## Words for references, wherever they are shown.

library-untitled = Nimetön
library-no-author = Ei kirjoittajaa
library-no-title = Ei nimekettä
library-in-library = Lähteissäsi

## Why a reference is taken for another: “the same DOI and the same file”.

library-reason-doi = sama DOI
library-reason-isbn = sama ISBN
library-reason-identical = täysin samat tiedot
# How far the title, the author and the year agree: the same, like (titles
# that differ in a few letters or a subtitle, an author in common, years a
# year apart), or none (one of them says nothing of it).
library-reason-alike = { $title ->
    [same] { $author ->
        [same] { $year ->
            [same] sama nimeke, kirjoittaja ja vuosi
            [like] sama nimeke ja kirjoittaja, vuoden ero
           *[none] sama nimeke ja kirjoittaja, vuosi vain toisessa
        }
        [like] { $year ->
            [same] sama nimeke ja vuosi, yhteinen kirjoittaja
            [like] sama nimeke, yhteinen kirjoittaja, vuoden ero
           *[none] sama nimeke, yhteinen kirjoittaja, vuosi vain toisessa
        }
       *[none] { $year ->
            [same] sama nimeke ja vuosi, kirjoittaja vain toisessa
            [like] sama nimeke, vuoden ero, kirjoittaja vain toisessa
           *[none] sama nimeke, kirjoittaja ja vuosi vain toisessa
        }
    }
   *[like] { $author ->
        [same] { $year ->
            [same] sama kirjoittaja ja vuosi, samankaltainen nimeke
            [like] sama kirjoittaja, samankaltainen nimeke, vuoden ero
           *[none] sama kirjoittaja, samankaltainen nimeke, vuosi vain toisessa
        }
        [like] { $year ->
            [same] sama vuosi, samankaltainen nimeke, yhteinen kirjoittaja
            [like] samankaltainen nimeke, yhteinen kirjoittaja, vuoden ero
           *[none] samankaltainen nimeke, yhteinen kirjoittaja, vuosi vain toisessa
        }
       *[none] { $year ->
            [same] sama vuosi, samankaltainen nimeke, kirjoittaja vain toisessa
            [like] samankaltainen nimeke, vuoden ero, kirjoittaja vain toisessa
           *[none] samankaltainen nimeke, kirjoittaja ja vuosi vain toisessa
        }
    }
}
library-reason-file = sama tiedosto
library-reason-name = samankaltainen nimi
library-reason-first-page = ensimmäinen sivu täsmää
library-reason-folder = kansiossa, jolla on samankaltainen nimi
library-reason-searched = palveluista, nimekkeen perusteella
library-reason-words = hakusanojen perusteella
# Several reasons: those before the last, set apart by commas, and the last.
library-reasons = { $others } ja { $last }

## The size of a file.

library-size-bytes = { $size } t
library-size-kilobytes = { $size } kt
library-size-megabytes = { $size } Mt

## What may be in the library already, while a reference is written.

library-duplicate-certain = Sinulla on jo tämä lähde.
library-duplicate-probable = Sinulla on ehkä jo tämä lähde.
library-duplicate-use = Käytä tätä

## Duplicates in the library.

library-duplicates-title = Kaksoiskappaleet
library-duplicates-count = { $count ->
    [one] { $count } lähde näyttää olevan mukana moneen kertaan
   *[other] { $count } lähdettä näyttää olevan mukana moneen kertaan
}
library-duplicates-none = Ei kaksoiskappaleita
    .text = Mikään lähde ei näytä olevan mukana moneen kertaan.
library-duplicates-no-more = Ei enää kaksoiskappaleita
    .text = Yhdistettyjen lähteiden lähdeviitteet viittaavat nyt säilytettyihin.
library-duplicates-how = Kun lähteistä tehdään yksi, säilytettävä saa muilta sen, mitä siltä puuttuu, ja pitää omansa siinä, missä ne eroavat. Niiden tiedostot ja kokoelmat kootaan yhteen, ja se, mikä viittaa niihin, viittaa säilytettyyn.
library-duplicates-same = Sama
library-duplicates-probably-same = Todennäköisesti sama
library-duplicates-keep-which = Säilytettävä
library-duplicates-kept = Säilytetään
library-duplicates-different = Eivät kaksoiskappaleita
library-duplicates-merge = Yhdistä
library-duplicates-merging = Yhdistetään…
library-duplicates-failed = Lähteistä ei voitu etsiä kaksoiskappaleita
library-duplicates-merge-failed = Niitä ei voitu yhdistää

## Importing references: what a file holds, against what the library has.

library-import = Tuo
library-import-title = Tuo lähteitä
# What is imported, and from where: a file, Zotero.
library-import-subtitle = { $count ->
    [one] { $count } lähde · { $source }
   *[other] { $count } lähdettä · { $source }
}
library-import-review = { $count ->
    [one] { $count } lähde, joka sinulla ehkä jo on
   *[other] { $count } lähdettä, jotka sinulla ehkä jo on
}
library-import-new = { $count ->
    [one] { $count } uusi lähde
   *[other] { $count } uutta lähdettä
}
library-import-complete = { $count ->
    [one] { $count } lähde, joka sinulla jo on, saa lisää tietoja
   *[other] { $count } lähdettä, jotka sinulla jo on, saa lisää tietoja
}
library-import-known = { $count ->
    [one] { $count } lähde, joka sinulla jo on
   *[other] { $count } lähdettä, jotka sinulla jo on
}
library-import-repeated = { $count ->
    [one] { $count } lähde toistuu tuotavassa
   *[other] { $count } lähdettä toistuu tuotavassa
}
# The fields a reference of the library would be given: “Would gain: Publisher, Place”.
library-import-would-gain = Saisi: { $fields }
library-import-gains-file = Tiedosto
library-import-gains-zotero = Zoteron avain
library-import-what-to-do = Mitä tehdään
library-import-merge = Sama teos: täydennä omaani
library-import-skip = Sama teos: jätä omani ennalleen
library-import-add = Eri teos: lisää se
# One answer for every candidate in the same case: “For all 16 that are the same: …”.
library-import-all-certain = Kaikille { $count } lähteelle, jotka ovat samoja:
library-import-all-probable = Kaikille { $count } lähteelle, jotka ovat todennäköisesti samoja:
library-import-all-merge = Täydennä omiani
library-import-all-skip = Jätä omani ennalleen
library-import-all-add = Lisää ne silti
library-import-more = …ja { $count } muuta.
library-import-unread = { $count ->
    [one] Tiedostosta jäi lukematta { $count } osa
   *[other] Tiedostosta jäi lukematta { $count } osaa
}
library-import-importing = Tuodaan…
# How many are to be added, completed and left out: “3 to add, 1 to complete, 2 left out”.
library-import-counts = Lisätään { $add }{ $merge ->
        [0] {""}
       *[other] , täydennetään { $merge }
    }{ $skip ->
        [0] {""}
       *[other] , jätetään pois { $skip }
    }
library-import-failed = Tuonti epäonnistui.

## The library: the list of references, and what can be done with them.

library-references = Lähteet
library-unread = Lähteitä ei voitu lukea
library-all-references = Kaikki lähteet
library-count = { $count ->
    [one] { $count } lähde
   *[other] { $count } lähdettä
}
library-selected = { $count ->
    [one] { $count } lähde valittu
   *[other] { $count } lähdettä valittu
}
library-selected-of = { $count ->
    [one] { $selected } / { $count } lähde valittu
   *[other] { $selected } / { $count } lähdettä valittu
}
library-new-reference = Uusi lähde
library-search = Etsi
library-search-in = Etsi kokoelmasta { $name }
library-search-clear = Tyhjennä haku
library-sort = Lajittele
library-sort-author = Kirjoittajan mukaan
library-sort-year = Vuoden mukaan
library-sort-title = Nimekkeen mukaan
library-sort-added = Lisäyspäivän mukaan
library-sort-modified = Muutospäivän mukaan
# Which way the references are sorted, under what they are sorted by: the words fit what that is.
library-sort-a-z = A–Ö
library-sort-z-a = Ö–A
library-sort-newest = Uusin ensin
library-sort-oldest = Vanhin ensin

## The filters, beside the search: what kind of publication, who published it, and when.

library-filters = Suodata
library-filters-on = { $count ->
    [one] Suodata: { $count } käytössä
   *[other] Suodata: { $count } käytössä
}
library-filter-kind = Tyyppi
library-filter-publisher = Kustantaja
library-filter-publisher-hint = Osa nimestä
library-filter-any-publisher = Mikä tahansa kustantaja
library-filter-year = Vuosi
library-filter-from = Alkaen
library-filter-to = Päättyen
library-filter-clear = Tyhjennä suodattimet
library-filter-nothing-here = Tässä ei ole mitään suodatettavaa.
# When the filters let nothing through.
library-nothing-passes = Yksikään näkyvissä oleva lähde ei läpäise suodattimia.
library-import-export = Tuonti ja vienti
library-paste = Liitä lähteitä…
library-add-pdfs = Lisää PDF-tiedostoja…
library-import-zotero = Tuo Zoterosta…
library-find-duplicates = Etsi kaksoiskappaleet…
library-map-library = Kaikki lähteet elementteinä…
library-map-collection = ”{ $name }” elementteinä…
library-export-library = Vie kaikki lähteet…
library-export-collection = Vie ”{ $name }”…
library-export-one = Vie…
library-export-many = { $count ->
    [one] Vie { $count } lähde…
   *[other] Vie { $count } lähdettä…
}
library-export-title = Vie lähteitä
# What a file of exported references is called, before it is given a name.
library-export-file-references = lähteet
library-export-file-library = lähteet
library-exported = { $count ->
    [one] { $count } lähde viety
   *[other] { $count } lähdettä viety
}
library-export-failed = Vienti epäonnistui
library-empty = Ei vielä lähteitä
    .text = Tänne lisäämäsi lähteet ovat käytettävissä kaikissa asiakirjoissasi. Aloita yhdestä, tai tuo ne, jotka sinulla jo on.
library-collection-empty = Tässä kokoelmassa ei ole vielä mitään
    .text = Vedä lähteitä tänne, tai lisää uusi.
library-nothing-found = Mitään ei löytynyt
    .text = Missään lähteessä ei ole kaikkia näitä sanoja.
library-open-file = Avaa tiedosto
library-file-open-failed = Tiedostoa ei voitu avata
library-add-to-collection = Lisää kokoelmaan
library-remove-from = Poista kokoelmasta ”{ $name }”
# Copying references as the usual reference style writes them in a bibliography.
library-copy = Kopioi
library-copy-key = Kopioi viiteavain
library-copied-key = Kopioitu ”{ $key }”
library-copy-biblatex = Kopioi BibLaTeXina
library-copied = Kopioitu
library-copy-failed = Mitään ei kopioitu
# Said under "Nothing was copied": the reference style made nothing of what was to be copied.
library-copy-nothing-written = Viitetyyli ei kirjoittanut mitään.
library-delete-one-title = Poistetaanko ”{ $name }”?
library-delete-many-title = { $count ->
    [one] Poistetaanko { $count } lähde?
   *[other] Poistetaanko { $count } lähdettä?
}
# $projects is the number of documents that cite what is deleted, which keep copies of their own.
library-delete-one-message = Lähde poistetaan, myös kaikista kokoelmista.{ $projects ->
        [0] {""}
        [one] {" "}Siihen viitataan yhdessä asiakirjassa, joka säilyttää siitä kopion.
       *[other] {" "}Siihen viitataan { $projects } asiakirjassa, jotka säilyttävät siitä kopion.
    }
library-delete-many-message = Ne poistetaan, myös kaikista kokoelmista.{ $projects ->
        [0] {""}
        [one] {" "}Yksi asiakirja, joka viittaa joihinkin niistä, säilyttää niistä kopion.
       *[other] {" "}{ $projects } asiakirjaa, jotka viittaavat joihinkin niistä, säilyttävät niistä kopion.
    }
# Said after the message above, where what is deleted has files.
library-delete-files = { $files ->
        [one] Poistettavaan kuuluu yksi tiedosto. Se jää tiedostojesi joukkoon, jollet poista sitäkin.
       *[other] Poistettavaan kuuluu { $files } tiedostoa. Ne jäävät tiedostojesi joukkoon, jollet poista niitäkin.
    } Tiedosto, joka on myös toisella lähteellä, säilyy joka tapauksessa.
library-delete-keep-files = Poista, säilytä tiedostot
library-delete-failed = Lähteitä ei voitu poistaa
library-not-done = Sitä ei voitu tehdä

## Collections.

library-collections = Kokoelmat
# The documents that cite a work, in its pane.
library-cited-in = Viitataan asiakirjoissa
library-not-cited = Ei viitata missään asiakirjassa.
library-cited-reading = Luetaan asiakirjoja…
library-collections-hint = Kokoelmat keräävät yhteen jonkin aiheen tai työn lähteet. Lähde voi olla niin monessa kuin haluat.
library-collection-new = Uusi kokoelma
library-collection-new-inside = Uusi kokoelma sisälle
library-collection-new-under = Uusi kokoelma kokoelmaan ”{ $name }”
library-collection-move-to = Siirrä kokoelmaan
library-collection-name = Kokoelman nimi
library-collection-name-failed = Kokoelmaa ei voitu nimetä
library-collection-expand = Laajenna
library-collection-collapse = Kutista
library-collection-to-top = Siirrä ylimmälle tasolle
library-collection-move-failed = Kokoelmaa ei voitu siirtää
library-collection-added = { $count ->
    [one] { $count } lähde lisätty kokoelmaan ”{ $name }”
   *[other] { $count } lähdettä lisätty kokoelmaan ”{ $name }”
}
library-collection-already = On jo kokoelmassa ”{ $name }”
library-collection-delete = Poista kokoelma
library-collection-delete-title = Poistetaanko kokoelma ”{ $name }”?
# The number is that of the collections inside the one that is deleted.
library-collection-delete-message = { $inside ->
    [0] Itse lähteet säilyvät.
   *[other] Myös sen sisällä olevat kokoelmat poistetaan. Itse lähteet säilyvät.
}
library-collection-delete-failed = Kokoelmaa ei voitu poistaa
library-collection-count = { $count ->
    [one] { $count } kokoelma
   *[other] { $count } kokoelmaa
}

## The library, or a collection, as elements: a tree of elements at the top of a document, new or chosen.

library-map-title-library = Kaikki lähteet elementteinä
library-map-title-collection = Kokoelma elementteinä
# The name a document made of the whole library is given.
library-map-library-name = Lähteet
library-map-name = Nimi
library-map-name-hint = Ylimmän elementin ja sitä varten tehtävän uuden asiakirjan nimi.
library-map-into = Asiakirjaan
library-map-new-project = Uusi asiakirja, jolla on sen nimi
library-map-what-library = Kokoelmista tulee elementtejä, sisäkkäin niin kuin ne ovat, ja jokaisesta lähteestä elementti kokoelmansa alle, tekstinään lähdeviite siihen. Lähteet, jotka eivät ole missään kokoelmassa, tulevat ylimmälle tasolle.
library-map-what-collection = Sen sisällä olevista kokoelmista tulee elementtejä, sisäkkäin niin kuin ne ovat, ja jokaisesta lähteestä elementti kokoelmansa alle, tekstinään lähdeviite siihen.
# What they are made of, under the number of them.
library-map-collections = { $count ->
    [one] Kokoelma
   *[other] Kokoelmaa
}
library-map-references = { $count ->
    [one] Lähde
   *[other] Lähdettä
}
library-map-nothing = Lähteitä, joista tehdä elementtejä, ei ole.
library-map-make = Tee elementit
library-map-making = Tehdään elementtejä…
library-map-failed = Elementtejä ei voitu tehdä.

## Bringing references in, from anywhere in the application.

library-files = { $count ->
    [one] { $count } tiedosto
   *[other] { $count } tiedostoa
}
library-open-failed = Lähdettä ei voitu avata
library-known = { $count ->
    [one] Sinulla on se jo
   *[other] Sinulla on ne jo
}
library-nothing-to-import = Ei mitään tuotavaa
library-none-found = Lähteitä ei löytynyt.
library-import-kinds = Lähteitä luetaan .bib-tiedostoista ja tehdään PDF-tiedostoista.
library-filter-bib = BibLaTeX ja BibTeX
library-filter-all = Kaikki tiedostot
library-files-read-failed = { $count ->
    [one] Tiedostoa ei voitu lukea
   *[other] Tiedostoja ei voitu lukea
}
library-text-read-failed = Tekstiä ei voitu lukea
library-add-pdfs-title = Lisää PDF-tiedostoja
library-pdfs-working = { $count ->
    [one] Selvitetään, mikä tiedosto on…
   *[other] Selvitetään, mitä nämä { $count } tiedostoa ovat…
}
# While PDF files are found out about, one after another.
library-pdfs-progress = { $done } / { $count }: { $name }
library-stop = Keskeytä
# What came of an import, as a list: “3 references added, 1 completed, 2 files stored”.
library-imported-added = { $count ->
    [one] { $count } lähde lisätty
   *[other] { $count } lähdettä lisätty
}
library-imported-completed = { $count } täydennetty
library-imported-skipped = { $count } oli sinulla jo
library-imported-files = { $count ->
    [one] { $count } tiedosto tallennettu
   *[other] { $count } tiedostoa tallennettu
}
library-imported-nothing = Mitään ei muutettu
library-paste-title = Liitä lähteitä
library-paste-subtitle = BibLaTeX tai BibTeX, niin monta merkintää kuin haluat
library-paste-continue = Jatka
library-source-label = BibLaTeX-lähdekoodi

## Importing from Zotero.

library-zotero-title = Tuo Zoterosta
# The file is the database of Zotero, zotero.sqlite, shown as code.
library-zotero-not-found = Zoteroa ei löytynyt tältä tietokoneelta paikoista, joissa se tavallisesti säilyttää tietojaan. Jos se säilyttää niitä muualla, näytä missä: kansio, jossa on { $file }.
library-zotero-lead = Tuotava kopioidaan tänne tiedostoineen. Zoteroa vain luetaan, eikä siinä muuteta mitään; se voi olla sillä välin käynnissä.
library-zotero-look = Etsi Zoteroa tältä tietokoneelta
library-zotero-choose = Zoteron tietokansio
library-zotero-none-there = Siellä ei ole Zoteroa.
library-zotero-unread = Zoteroa ei voitu lukea.
# Looking in the places where Zotero usually keeps its data failed; the reason is shown under it.
library-zotero-find-failed = Paikkoja, joissa Zotero tavallisesti säilyttää tietojaan, ei voitu käydä läpi. Jos tiedät, missä se säilyttää niitä, näytä missä.
library-zotero-collections-unread = Kokoelmia ei voitu lukea, joten kaikki tuodaan: { $reason }
library-zotero-library = Kirjasto
# A library of Zotero, with the number of its references.
library-zotero-library-option = { $name } ({ $count })
library-zotero-my-library = Oma kirjasto
library-zotero-what = Mitä tuodaan
library-zotero-everything = Kaikki
library-zotero-with-files = Myös liitetyt tiedostot
library-zotero-with-notes = Myös muistiinpanot selityksinä
library-zotero-elsewhere = Muu paikka…
library-zotero-show-where = Näytä missä…
library-zotero-reading = Luetaan…
library-zotero-read = { $count ->
    [0] Lue
    [one] Lue { $count } lähde
   *[other] Lue { $count } lähdettä
}

## Writing a reference.

library-dialog-edit = Muokkaa lähdettä
library-dialog-add = Lisää lähde
library-dialog-back = Takaisin lomakkeeseen
library-dialog-open-failed = Lähdettä ei voitu avata.
library-dialog-save-failed = Lähdettä ei voitu tallentaa.
# The entry as BibLaTeX, as against the form.
library-source = Lähdekoodi
library-source-unread = Lähdekoodia ei voitu lukea.

## A reference, beside the list.

library-pane-label = Lähde
library-pane-more = Muut toiminnot
library-pane-saved = Tallennettu
library-pane-editing = Muokataan…
library-pane-not-saved = Ei tallennettu
library-pane-unread = Lähdettä ei voitu lukea.
library-pane-save-failed = Muutoksia ei voitu tallentaa.
library-pane-files = Tiedostot
library-pane-attach = Liitä
library-pane-attach-title = Liitä tiedostoja
library-pane-attach-failed = Tiedostoa ei voitu liittää
library-pane-attach-many-title = { $count ->
    [one] Liitetäänkö { $count } tiedosto lähteeseen ”{ $title }”?
   *[other] Liitetäänkö { $count } tiedostoa lähteeseen ”{ $title }”?
}
library-pane-attach-many-message = Kustakin tulee tämän lähteen tiedosto. Jos haluat antaa monta tiedostoa kunkin omalle lähteelleen, käy ne läpi tiedostoissa.
library-pane-attach-many = { $count ->
    [one] Liitä { $count } tiedosto
   *[other] Liitä { $count } tiedostoa
}
library-pane-add-files = Lisää tiedostoista…
library-pane-add-files-title = Lisää tiedostoja lähteeseen ”{ $title }”
library-pane-unassign-all = Irrota kaikki { $count } tästä lähteestä
library-pane-unassign-all-title = { $count ->
    [one] Irrotetaanko { $count } tiedosto lähteestä ”{ $title }”?
   *[other] Irrotetaanko kaikki { $count } tiedostoa lähteestä ”{ $title }”?
}
library-pane-unassign-all-message = Ne jäävät tiedostojesi joukkoon, mistä ne löytyvät ja mistä ne voi antaa muille lähteille. Ne poistetaan vain sieltä.
library-pane-unassign-all-confirm = { $count ->
    [one] Irrota { $count } tiedosto
   *[other] Irrota { $count } tiedostoa
}
# Of a file that is attached, and not where it should be.
library-pane-missing = puuttuu
library-pane-no-files = Ei tiedostoja. Liitä PDF, tai pudota sellainen tähän.
library-pane-detach-failed = Tiedostoa ei voitu irrottaa
library-pane-unassign = Irrota tästä lähteestä
library-pane-unassign-title = Irrotetaanko ”{ $name }” tästä lähteestä?
library-pane-unassign-message = Se jää tiedostojesi joukkoon, mistä se löytyy ja mistä sen voi antaa toiselle lähteelle. Se poistetaan vain sieltä.
library-pane-leave-collection = Poista kokoelmasta { $name }
library-pane-duplicate = Monista
library-pane-edit-source = Muokkaa lähdekoodia…
library-pane-source-subtitle = BibLaTeX
library-pane-source-failed = Lähdekoodia ei voitu näyttää
library-pane-added = Lisätty { $date }
library-pane-added-changed = Lisätty { $added } · muutettu { $changed }

## Looking up a reference.

library-lookup-placeholder = Hae: DOI, ISBN tai nimekkeen ja kirjoittajan sanoja
library-lookup-label = Hae lähteen tiedot
library-lookup-failed = Mitään ei voitu hakea.
# Where the reference came from: a service such as Crossref.
library-lookup-filled = Täytetty tiedoilla palvelusta { $source }.
library-lookup-filled-empty = Palvelusta { $source } täytettiin vain vielä tyhjinä olleet kentät, koska olit sillä välin kirjoittanut muihin.
library-lookup-fill-all = Täytä kaikki, mitä siinä on
library-lookup-others = { $count ->
    [one] { $count } muu tietue
   *[other] { $count } muuta tietuetta
}
library-lookup-scope = Tyyppi
library-lookup-any = Mikä tahansa
library-lookup-books = Kirjat
library-lookup-articles = Artikkelit
library-lookup-none = Mitään ei löytynyt. Vähemmillä sanoilla voi löytyä enemmän: kirjoittajan sukunimi ja sana tai kaksi nimekkeestä.
# What was asked for: a DOI, an ISBN, a number of arXiv or of PubMed.
library-lookup-unknown = Tätä tunnusta ei tunneta sieltä, mistä kysyttiin: { $kind ->
        [doi] DOI
        [isbn] ISBN
        [arxiv] arXivin numero
       *[pmid] PubMedin numero
    }. Lähteen voi kirjoittaa käsin alle.

## What the writer writes about a work.

library-notes = Muistiinpanot
library-notes-yours = Omat muistiinpanosi
library-notes-on-work = Muistiinpanosi tästä teoksesta
library-notes-read = Lue muistiinpanosi
library-notes-write = Kirjoita muistiinpano
library-notes-write-on-work = Kirjoita muistiinpano tästä teoksesta
library-notes-not-in-library = Lähde, jota sinulla ei ole
library-notes-this-project = Tässä asiakirjassa
library-notes-all-projects = Kaikissa asiakirjoissa
library-notes-keep-for-all = Säilytä kaikkia asiakirjoja varten
library-notes-write-for-all = Kirjoita kaikkia asiakirjoja varten
library-notes-carried = Lähde tuli asiakirjan mukana, eikä se ole omiesi joukossa. Tähän kirjoitettu on kaikilla, joilla asiakirja on.
library-notes-kept = Säilytetään lähteen yhteydessä. Se kulkee teokseen viittaavan asiakirjan mukana.
library-notes-unread = Muistiinpanojasi ei voitu lukea
library-notes-unsaved = Muistiinpanoasi ei voitu säilyttää

## The switch at the head of the library: its references, Snippets, which stands in the library's place too, and its files.

## The columns of the library, which can be dragged wider or narrower.

library-resize-detail = Muuta ruudun kokoa

## Fewer words, stage 2 (agent "chrome")

# Importing a file of references: .bib, BibLaTeX or BibTeX.
library-import-bibtex = Tuo Bib(La)TeX…

# The files of a reference in its pane (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
