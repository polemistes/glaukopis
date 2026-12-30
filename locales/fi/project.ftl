# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = Asiakirjoja ei voitu lukea

## The view of a document

project-open-failed = Asiakirjaa ei voitu avata
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Asiakirjaa ei voitu avata.
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Tämän asiakirjan on kirjoittanut Glaukopiin myöhempi versio. Avaa se päivittämällä Glaukopis.
# Said where a document has images or tables with captions as an earlier version wrote them.
project-earlier = Tämä asiakirja on sellaisena kuin Glaukopiin aiempi versio sen kirjoitti, eikä sitä ole muunnettu, joten sitä ei voi avata. Siinä ei ole muutettu mitään.
# The same on a phone, which converts nothing.
project-earlier-phone = Tämän asiakirjan on kirjoittanut Glaukopiin aiempi versio. Avaa se ensin tietokoneella.
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Aiemman version asiakirjat
project-shaping-message = { $count ->
    [one] Yksi asiakirja on tehty Glaukopiin aiemmalla versiolla. Se muunnetaan nyt tähän versioon, ja se säilytetään entisellään aiempien versioidensa joukossa.
   *[other] { $count } asiakirjaa on tehty Glaukopiin aiemmalla versiolla. Ne muunnetaan nyt tähän versioon, ja kukin säilytetään entisellään aiempien versioidensa joukossa.
}
project-shaping-convert = Muunna
project-shaping-quit = Lopeta
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = Käydään asiakirjoja läpi
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = Muunnetaan asiakirjoja: { $done } / { $count }
# Said in the otherwise empty window before the documents are converted, where the writer has more computers that are synchronized: what they have sent is fetched first. Beside it stands "Convert without waiting".
project-shaping-waiting = Odotetaan muita tietokoneitasi, jottei mitään niiden lähettämää jää pois
# Said after the converting, over a list of the names of the documents that could not be converted. "Try again" and "Go on" are the two buttons.
project-shaping-failed-title = { $count ->
    [one] Yhtä asiakirjaa ei voitu muuntaa
   *[other] { $count } asiakirjaa ei voitu muuntaa
}
project-shaping-failed-message = { $count ->
    [one] Se säilytetään entisellään, ja sitä yritetään uudelleen, kun se avataan.
   *[other] Ne säilytetään entisellään, ja kutakin yritetään uudelleen, kun se avataan.
}
project-shaping-go-on = Jatka
project-fetching = Haetaan asiakirjaa
project-fetching-on-the-way = Se on tulossa palvelimelta.
project-not-saved = Ei tallennettu
# Said where a document that is shown no longer cannot be written to the disk.
project-kept-open = Asiakirjan ”{ $name }” viimeisiä muutoksia ei voitu tallentaa. Se pysyy auki, kunnes ne on tallennettu.
project-redo = Tee uudelleen
project-view-this = Tämän asiakirjan näkymä
project-diagram = Kaavio
project-text = Teksti
project-one-at-a-time = Yksi kerrallaan
project-side-by-side = Jaettu näkymä
# The menu of the Split view button: what the second side shows.
project-beside-this = Tämä elementti kaaviona ja tekstinä
project-beside-element = Toinen elementti…
project-beside-project = Toinen asiakirja…
project-beside-element-title = Viereen: valitse elementti
project-beside-show = Näytä vieressä
project-beside-title = Viereen: valitse asiakirja
project-close-side = Sulje näkymä
project-references = Lähteet
project-pictures = Kuvat
project-side-tabs = Mitä asiakirjapaneeli näyttää
project-between-maps = Kahden puolen välissä
project-between-pictures = Puolten ja kuvien välissä
project-between-references = Puolten ja asiakirjapaneelin välissä

## When the sharing ends from the other side

project-unshared = Asiakirjaa ei enää jaeta
project-unshared-this = Tätä asiakirjaa ei enää jaeta
project-left-out = Et ole enää osallistujien joukossa
project-unshared-unfetched = Sitä ei ollut haettu, joten tällä tietokoneella ei ole siitä mitään.
project-unshared-not-removed = Asiakirjaa ei ollut haettu, eikä sitä voitu poistaa asiakirjojen luettelosta
project-unshared-kept = Sen jakaja on poistanut sen palvelimelta. Säilytät asiakirjan sellaisena kuin se nyt on, ja voit jatkaa sen parissa omin päin.
project-left-out-kept = Säilytät asiakirjan sellaisena kuin se nyt on, ja voit jatkaa sen parissa omin päin. Mitä muut kirjoittavat tämän jälkeen, ei tavoita sinua.
project-understood = Selvä

## Files dropped on the document

project-drop-picture = Pudota kuva elementtiin, johon se kuuluu
project-cited-in = { $count ->
    [one] Lähteeseen viitataan elementissä ”{ $name }”
   *[other] { $count } lähteeseen viitataan elementissä ”{ $name }”
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [one] Lähteeseen viitataan ”elementissä”
   *[other] { $count } lähteeseen viitataan ”elementissä”
}

## The bar over a document: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Nimetön
project-where = Missä olet
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Ylös elementtiin ”{ $name }” · Alt+Vaihto+Ylös
# Up to the element over the one in view: the arrow before the path over a side, the item in the menu of the element in view, and the small round button by it in the diagram.
project-leave-map = Ylös elementtiin ”{ $name }”
# The owl before the name of the document itself, in the first pane: up to all the documents.
# The sign of a document, read aloud, where it is shared.
project-badge-shared = { $name }, sinun jakamasi
project-badge-joined = { $name }, liitytty
# Said over the other pane while elements of one document are dragged over it.
project-copy-to-project = Kopioi asiakirjaan ”{ $name }”
project-move-to-project = Siirrä asiakirjaan ”{ $name }”
project-document-into = Tiedosto sen sisään…
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Mistä se on peräisin…
project-from-title = Mistä ”{ $name }” on peräisin
project-copied-to = Kopioitu asiakirjaan ”{ $name }”
project-moved-to = Siirretty asiakirjaan ”{ $name }”
project-other-projects = Muut asiakirjat
project-send-failed = Asiakirjaan ”{ $project }” ei voitu kirjoittaa. Täällä ei muutettu mitään.
project-send-no-element = Elementti ei ole enää siinä asiakirjassa.

## What is done to elements, in the diagram and in the text

project-write-text = Kirjoita sen teksti
project-associate = Luo yhteys elementtiin…
project-leave-out = Ei tulosteta
# Of an element that is in no running text, and is printed where a box on the pages shows it: in its menu, and where it stands.
project-only-in-boxes = Vain kehyksissä
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Nimi otsikkona
project-printed-usual = Niin kuin asiakirja sanoo
project-printed-yes = Näytetään
project-printed-no = Ei näytetä
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = Ladotaan osana
# Of the top of a project: a part is put in under it.
project-insert-part = Osa
project-set-as-stands = Sellaisenaan
project-set-as-levels = Tasot
project-set-as-others = Muut osat
project-set-as-more = Muut…
project-set-as-own = Oma osa…
project-set-as-own-title = Oma osa
project-set-as-own-called = Nimi
project-set-as-own-create = Luo
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = Numero
project-number-usual = Niin kuin asiakirjassa
project-number-yes = Numeroitu
project-number-no = Numeroimaton
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = Kopioi kohteeseen
project-cut = Leikkaa
project-join = Yhdistä
project-joined = { $count ->
    [one] { $count } elementti yhdistetty
   *[other] { $count } elementtiä yhdistetty
}
project-cut-not-removed = Leikattu liitettiin, mutta sitä ei voitu poistaa asiakirjasta, josta se tuli
project-copy = Kopioi
# Pasting what was copied under the element the menu is of.
project-paste-under = Liitä sen alle
project-move-to = Siirrä kohteeseen
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
project-choose-where = Valitse minne…
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [one] Minne ”{ $name }” kopioidaan
   *[other] Minne { $count } elementtiä kopioidaan
}
project-pick-move-title = { $count ->
    [one] Minne ”{ $name }” siirretään
   *[other] Minne { $count } elementtiä siirretään
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = Kopioi tähän
project-pick-move = Siirrä tähän
project-pick-find = Etsi elementti nimellä
project-pick-none = Minkään elementin nimi ei ole tuo
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = Elementti ei voi mennä itsensä sisään eikä sen alla olevaan
project-tidy-branch = Siisti tämä haara
project-place-automatically = Sijoita automaattisesti
project-itself-stays = Itse asiakirja jää
project-itself-stays-detail = Poista asiakirja luettelosta.
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] ”{ $name }” poistettiin
    [one] ”{ $name }” poistettiin, ja sen alta { $under } elementti
   *[other] ”{ $name }” poistettiin, ja sen alta { $under } elementtiä
}
project-deleted-many = { $count ->
    [one] { $count } elementti poistettu
   *[other] { $count } elementtiä poistettu
}

project-delete-busy-title = Joku kirjoittaa tässä
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $names } { $count ->
    [one] työskentelee
   *[other] työskentelevät
} poistettavassa. Se, mitä siihen juuri nyt kirjoitetaan, menetettäisiin samalla, eikä sitä voi palauttaa.
project-delete-busy-confirm = Poista silti

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = Elementti
project-name-placeholder = Nimi
project-write-here = Kirjoita tähän. Viittaa kirjoittamalla @.
project-words = { $count ->
    [one] { $count } sana
   *[other] { $count } sanaa
}
project-read-on = Jatka lukemista kaksoisnapsauttamalla
project-left-out-of-document = Ei tulosteta

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = Viitatut
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = Käytetyt
# The second choice of both lists.
project-all = Kaikki
project-nothing-found = Mitään ei löytynyt
project-edit-reference = Muokkaa lähdettä…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Lisää lähteitä
project-which-references = Mitkä lähteet
project-search-references = Etsi lähteistä
project-library-empty = Ei vielä lähteitä
project-library-empty-hint = Lisää lähde, tai tuo ne, jotka sinulla on.
project-no-references = Ei vielä lähteitä
project-no-references-hint = Tässä luetellaan se, mihin kirjoittaessasi viittaat. Viittaa valitsemalla tekstin yläpuolelta Viittaa tai kirjoittamalla @.
project-cited-in-heading = Viitataan elementeissä
project-not-cited = Ei viitata tässä asiakirjassa.
project-references-drag = Viittaa lähteeseen vetämällä se tekstiin, tai elementin tekstin lopussa vetämällä se elementin päälle.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } tämän asiakirjan lähde ei ole lähteissäsi.
   *[other] { $count } tämän asiakirjan lähdettä ei ole lähteissäsi.
}
project-open-picture = Avaa…
project-put-into-text = Pane se tekstiin
project-add-pictures = Lisää kuvia tiedostoista
project-which-pictures = Mitkä kuvat
project-search-pictures = Etsi kuvista
project-a-picture = Kuva
project-not-on-computer = Ei tällä tietokoneella
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = Ei kuvausta
project-no-pictures = Ei vielä kuvia
project-no-pictures-hint = Tässä luetellaan asiakirjan tekstien kuvat. Kaikki tiedostojesi kuvat ovat kohdassa Kaikki.
project-pictures-drag = Pane kuva tekstiin vetämällä se sinne, tai elementin tekstin loppuun vetämällä se elementin päälle.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } tämän asiakirjan kuva ei ole tällä tietokoneella.
   *[other] { $count } tämän asiakirjan kuvaa ei ole tällä tietokoneella.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } elementti
   *[other] { $count } elementtiä
}
# One of the others who work on a shared document is at an element.
project-other-here = { $name } on tässä
project-link-placeholder = Sanat
project-link-label = Yhteyden sanat
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Nuoli
project-link-arrow-none = Ei mitään
# An arrow that points at the element named.
project-link-arrow-to = Elementtiin ”{ $name }”
project-link-arrow-both = Molempiin suuntiin
project-link-colour = Väri
project-link-colour-none = Ei mitään

## A copy and its original.
copy-title = Kopio ja sen alkuperäinen
copy-from = Kopioitu elementistä ”{ $name }”
copy-original-changed = Alkuperäinen on muuttunut kopioimisen jälkeen, tai sen jälkeen, kun se viimeksi nähtiin.
copy-original-same = Alkuperäinen on sama kuin kopioitaessa.
copy-original-unknown = Ei tiedetä, onko alkuperäinen muuttunut kopioimisen jälkeen: kopio tehtiin ennen kuin sitä alettiin seurata.
copy-original-gone = Alkuperäistä ei enää ole.
copy-how-shown = Alla on yliviivattuna se, mikä on vain alkuperäisessä, ja merkittynä se, mikä on vain tässä kopiossa.
copy-alike = Niiden nimet ja tekstit ovat samat. Ne voivat erota siinä, mikä ei ole sanoja: lähdeviitteet, kuvat, merkinnät.
copy-only-original = Vain alkuperäisessä
copy-only-copy = Vain tässä kopiossa
copy-go = Siirry alkuperäiseen
copy-seen = Säilytä tämä kopio ennallaan
copy-take = Ota alkuperäisen nimi ja teksti
copy-changed-mark = Alkuperäinen on muuttunut kopioimisen jälkeen
copy-compare = Vertaa alkuperäiseen…
copy-copied-from = Kopioitu elementistä ”{ $name }”
copy-copied-from-changed = Kopioitu elementistä ”{ $name }”, joka on sen jälkeen muuttunut

## How far the writing of an element has come, as its writer says.
status = Tila
status-idea = Idea
status-draft = Luonnos
status-done = Valmis
status-none = Ei tilaa
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count ->
    [one] { $count } sana
   *[other] { $count } sanaa
}
status-count-idea = { $count ->
    [one] { $count } idea
   *[other] { $count } ideaa
}
status-count-draft = { $count ->
    [one] { $count } luonnos
   *[other] { $count } luonnosta
}
status-count-done = { $count } valmiina
# The words of the drafts and of what is done, in a document.
status-words-written = { $count ->
    [one] { $count } sana kirjoitettu
   *[other] { $count } sanaa kirjoitettu
}
status-progress = Edistyminen

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Muut polun osat
project-switch-sides = Vaihda puolta

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Asiakirja
project-badge-offline = palvelimeen ei saada yhteyttä
project-badge-refused = palvelin ei ota vastaan viimeisimpiä muutoksia

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Tulosta…
project-bar-export = Vie…
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = Tulosta vihkona…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Ladotaan sivuja…

## Fewer words, stage 2 (agent "chrome")

project-add-child = Lisää alielementti
project-add-sibling = Lisää rinnakkaiselementti
project-delete-promote = Poista ja nosta alielementit
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = Poista, säilytä teksti
project-delete-keep-all = Poista, säilytä teksti ja alielementit
project-delete-with = Poista alielementteineen

## A file shown in a side of the window (2026-10-26).

project-show-file = Näytä tiedosto
# Where a work has several files: one item for each, by its name.
project-show-file-named = Näytä ”{ $name }”
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Toisen puolen asiakirja

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = Tiedostoissasi ei ole kuvia
project-library-no-images-hint = Lisää kuvia tiedostoista, tai pudota niitä tekstiin.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Asiakirjan välilehdet
project-beside-surface = Pinta

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = Lado tästä
# In the same menu: what is written in a new box on the pages goes in this element. Checked where it does.
project-new-texts-here = Uudet tekstit tähän
# The sign of such an element, in the path, the list and the diagram.
project-the-document = Ladotaan tästä
