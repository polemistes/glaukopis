# A project: its view, the bar over the map, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = Prosjekta kunne ikkje lesast

## The view of a project

project-open-failed = Prosjektet kunne ikkje opnast
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Prosjektet kunne ikkje opnast.
# Said in the place of a project that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Dette prosjektet er skrive av ein nyare versjon av Glaukopis. Oppdater Glaukopis for å opne det.
# Asked at the start, before anything else is shown, where projects made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Prosjekt frå ein tidlegare versjon
project-shaping-message = { $count ->
    [one] Eit prosjekt er laga av ein tidlegare versjon av Glaukopis. Det blir konvertert til denne versjonen no, og slik det var, blir det teke vare på mellom dei tidlegare versjonane sine.
   *[other] { $count } prosjekt er laga av ein tidlegare versjon av Glaukopis. Dei blir konverterte til denne versjonen no, og slik dei var, blir dei tekne vare på mellom dei tidlegare versjonane sine.
}
project-shaping-convert = Konverter
project-shaping-quit = Avslutt
# Said in the otherwise empty window at the start, while the projects are read to see whether any was made by an earlier version.
project-shaping-looking = Ser gjennom prosjekta
# Said in the otherwise empty window while the projects are converted: how many are done, of how many.
project-shaping-converting = Konverterer prosjekta: { $done } av { $count }
# Said after the start where a project made by an earlier version could not be read or converted.
project-shaped-failed = { $count ->
    [one] Eit prosjekt laga av ein tidlegare versjon kunne ikkje oppdaterast. Det blir prøvd att ved neste start.
   *[other] { $count } prosjekt laga av ein tidlegare versjon kunne ikkje oppdaterast. Dei blir prøvde att ved neste start.
}
project-back = Tilbake til prosjekta
project-fetching = Hentar prosjektet
project-fetching-offline = Tenaren kan ikkje nåast. Prosjektet blir henta når det lèt seg gjere.
project-fetching-on-the-way = Det er på veg frå tenaren.
project-name = Namnet på prosjektet
project-rename = Gi prosjektet nytt namn
project-not-saved = Ikkje lagra
project-redo = Gjer om
project-view-this = Vising av dette kartet
project-diagram = Diagram
project-text = Tekst
project-surface = Flate
project-one-at-a-time = Eitt om gongen
project-side-by-side = Delt vising
# The menu of the Split view button: what the second side shows.
project-beside-this = Dette elementet, som diagram og tekst
project-beside-element = Eit anna element …
project-beside-project = Eit anna prosjekt …
project-beside-element-title = Ved sida av: vel eit element
project-beside-show = Vis ved sida av
project-beside-title = Ved sida av: vel eit prosjekt
project-beside-subtitle = Eit prosjekt, eller eit element i treet til det, som skal visast ved sida av dette
project-close-side = Lukk visinga
project-references = Referansar
project-pictures = Bilete
project-side-tabs = Kva dokumentpanelet viser
project-side-map = Kart
project-between-maps = Mellom dei to karta
project-between-preview = Mellom sidene i vindauget og ombrekkinga
project-between-pictures = Mellom sidene i vindauget og bileta
project-between-references = Mellom sidene i vindauget og dokumentpanelet

## When the sharing ends from the other side

project-unshared = Prosjektet er ikkje lenger delt
project-unshared-this = Dette prosjektet er ikkje lenger delt
project-left-out = Du er ikkje lenger med i samarbeidet
project-unshared-unfetched = Det var ikkje henta enno, så ingenting av det er på denne datamaskina.
project-unshared-not-removed = Prosjektet var ikkje henta, og kunne ikkje takast bort frå lista over prosjekt
project-unshared-kept = Den som delte det, har teke det bort frå tenaren. Du held på prosjektet slik det er no, og kan arbeide vidare med det på eiga hand.
project-left-out-kept = Du held på prosjektet slik det er no, og kan arbeide vidare med det på eiga hand. Det dei andre skriv etter dette, når ikkje fram til deg.
project-understood = Forstått

## Files dropped on the project

project-drop-picture = Slepp biletet på elementet det høyrer til
project-cited-in = { $count ->
    [one] Det er vist til referansen i «{ $name }»
   *[other] Det er vist til { $count } referansar i «{ $name }»
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [one] Det er vist til referansen i elementet
   *[other] Det er vist til { $count } referansar i elementet
}

## The bar over the map: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Utan namn
project-where = Kvar du er
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Opp til «{ $name }» · Alt+Shift+Pil opp
# The small round button by the element in view, in the diagram and the text: up to the element over it.
project-leave-map = Opp til «{ $name }»
# The owl before the name of the project itself, in the first pane: up to all the projects.
# The sign of a project, read aloud, where it is shared.
project-badge-shared = { $name }, delt av deg
project-badge-joined = { $name }, som du har blitt med i
# Two projects side by side.
project-beside-failed = Prosjektet kunne ikkje opnast ved sida av dette
project-beside-no-comments = Kommentarane høyrer til prosjektet du opna: opne det andre for seg sjølv for å kommentere i det
# Said over the other pane while elements of one project are dragged over it.
project-copy-to-project = Kopier til «{ $name }»
project-move-to-project = Flytt til «{ $name }»
project-document-into = Eit dokument inn i det …
project-drop-on-map = Slepp på eit kart for å flytte dit · hald Ctrl for å kopiere
project-open-beside = Opne ved sida av
project-open-beside-hint = To kart side om side, for å flytte element mellom dei
# The count is of those found in the element in view, and under it.
project-found-hint = { $count } å gå gjennom og gjere til kjeldetilvisingar
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Kvar det kom frå …
project-from-title = Kvar «{ $name }» kom frå
project-copied-to = Kopiert til «{ $name }»
project-moved-to = Flytta til «{ $name }»
project-other-projects = Andre prosjekt
project-send-failed = Kunne ikkje skrive i «{ $project }». Ingenting vart endra her.
project-send-no-element = Elementet er ikkje lenger i det prosjektet.

## What is done to elements, in the diagram and in the text

project-write-text = Skriv teksten
project-associate = Knyt til …
project-leave-out = Utelat frå dokumentet
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Namnet som overskrift
project-printed-usual = Slik dokumentet seier
project-printed-yes = Blir skrive ut
project-printed-no = Blir ikkje skrive ut
# The arrangement of the element's pages (record 0153): as the document says, or one that comes with the program.
project-arrangement = Sideinndeling
project-arrangement-usual = Slik dokumentet seier
# Copying or moving elements to the project itself, to one of its trees, or to another project.
project-copy-to = Kopier til
project-cut = Klipp ut
project-join = Slå saman
project-joined = { $count } element er slått saman
project-cut-not-removed = Det som vart klipt ut, vart lima inn, men kunne ikkje takast bort frå prosjektet det kom frå
project-copy = Kopier
# Pasting what was copied under the element the menu is of.
project-paste-under = Lim inn under
project-move-to = Flytt til
# Opening a dialog with the tree of the project, to choose where the elements go: first in Copy to and Move to.
project-choose-where = Vel kvar …
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [one] Kopier «{ $name }» til
   *[other] Kopier { $count } element til
}
project-pick-move-title = { $count ->
    [one] Flytt «{ $name }» til
   *[other] Flytt { $count } element til
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = Kopier hit
project-pick-move = Flytt hit
project-pick-find = Finn eit element etter namn
project-pick-none = Ingen element har det namnet
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = Eit element kan ikkje leggjast i seg sjølv eller i det som står under det
project-pick-loop = Dokumentet ville innehalde seg sjølv
project-tidy-branch = Rydd i denne greina
project-place-automatically = Plasser automatisk
project-itself-stays = Sjølve prosjektet blir ståande
project-itself-stays-detail = Slett prosjektet frå lista.
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] «{ $name }» vart sletta
    [one] «{ $name }» vart sletta, saman med { $under } element under det
   *[other] «{ $name }» vart sletta, saman med { $under } element under det
}
project-deleted-many = { $count ->
    [one] { $count } element vart sletta
   *[other] { $count } element vart sletta
}

project-delete-busy-title = Nokon skriv her
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $names } { $count ->
    [one] arbeider
   *[other] arbeider
} i det som ville bli sletta. Det som blir skrive der no, ville gå tapt saman med det, og kan ikkje hentast tilbake.
project-delete-busy-confirm = Slett likevel

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = Element
project-name-placeholder = Namn
project-write-here = Skriv her. Skriv @ for å vise til ei kjelde.
project-words = { $count ->
    [one] { $count } ord
   *[other] { $count } ord
}
project-read-on = Dobbeltklikk for å lese vidare
project-left-out-of-document = Utelate frå dokumentet

## The panels at the side: the references and the pictures

# The two choices of the references: those the project cites anywhere in it, or every one of the library.
project-references-cited = Sitert
# The two choices of the images: those the figures of the project show, or every one of the library.
project-pictures-used = Brukt
# The second choice of both lists.
project-all = Alle
project-nothing-found = Ingenting funne
project-edit-reference = Rediger referansen …
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Legg til referansar
project-which-references = Kva referansar
project-search-references = Søk i referansane
project-library-empty = Biblioteket ditt er tomt
project-library-empty-hint = Legg til ein referanse, eller importer dei du har.
project-no-references = Ingen referansar enno
project-no-references-hint = Det du viser til medan du skriv, står her. For å vise til ei kjelde, vel Vis til over teksten, eller skriv @.
project-cited-in-heading = Sitert i
project-not-cited = Ikkje sitert i dette prosjektet.
project-references-drag = Dra ein referanse inn i ein tekst for å vise til den der, eller til eit element for å vise til den på slutten av teksten.
# The count is of the references the project cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } i dette prosjektet er ikkje i biblioteket ditt.
   *[other] { $count } i dette prosjektet er ikkje i biblioteket ditt.
}
project-open-picture = Opne …
project-put-into-text = Set det inn i teksten
project-add-pictures = Legg til bilete frå filer
project-which-pictures = Kva bilete
project-search-pictures = Søk i bileta
project-a-picture = Eit bilete
project-not-on-computer = Ikkje på denne datamaskina
project-nothing-said = Ingenting er skrive om det enno
project-no-pictures = Ingen bilete enno
project-no-pictures-hint = Bileta i figurane i prosjektet står her. Alle bileta i biblioteket står under Alle.
project-pictures-drag = Dra eit bilete inn i ein tekst for å lage ein figur av det der, eller til eit element for å setje det inn på slutten av teksten.
project-pictures-absent-project = { $count ->
    [one] { $count } i dette prosjektet er ikkje på denne datamaskina.
   *[other] { $count } i dette prosjektet er ikkje på denne datamaskina.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } element
   *[other] { $count } element
}
# One of the others who work on a shared project is at an element.
project-other-here = { $name } er her
project-link-placeholder = Korleis dei heng saman
project-link-label = Merkelapp på assosiasjonen
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Pil
project-link-arrow-none = Inga
# An arrow that points at the element named.
project-link-arrow-to = Til «{ $name }»
project-link-arrow-both = Begge vegar
project-link-colour = Farge
project-link-colour-none = Ingen

## A copy and its original.
copy-title = Kopien og originalen
copy-from = Kopiert frå «{ $name }»
copy-original-changed = Originalen er endra sidan den vart kopiert, eller sidan det sist vart sett.
copy-original-same = Originalen er som den var då den vart kopiert.
copy-original-unknown = Om originalen er endra sidan den vart kopiert, er ikkje kjent: kopien vart laga før det vart teke vare på.
copy-original-gone = Originalen finst ikkje lenger.
copy-how-shown = Nedanfor står det berre originalen har, gjennomstreka, og det berre denne kopien har, merkt.
copy-alike = Namna og tekstane er like. Dei kan vere ulike i det som ikkje er ord: kjeldetilvisingar, bilete, merke.
copy-only-original = Berre i originalen
copy-only-copy = Berre i denne kopien
copy-go = Gå til originalen
copy-seen = Hald på kopien som den er
copy-take = Ta over namnet og teksten til originalen
copy-changed-mark = Originalen er endra sidan dette vart kopiert
copy-compare = Samanlikn med originalen …
copy-copied-from = Kopiert frå «{ $name }»
copy-copied-from-changed = Kopiert frå «{ $name }», som er endra sidan

## How far the writing of an element has come, as its writer says.
status = Status
status-idea = Idé
status-draft = Utkast
status-done = Ferdig
status-none = Ingen status
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count ->
    [one] { $count } ord
   *[other] { $count } ord
}
status-count-idea = { $count ->
    [one] { $count } idé
   *[other] { $count } idear
}
status-count-draft = { $count ->
    [one] { $count } utkast
   *[other] { $count } utkast
}
status-count-done = { $count } ferdig
# The words of the drafts and of what is done, in a map.
status-words-written = { $count ->
    [one] { $count } ord skrive
   *[other] { $count } ord skrivne
}
status-progress = Kor langt kartet er kome

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all projects.
project-all-projects-menu = Alle prosjekta
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Meir av stien
project-switch-sides = Byt om sidene

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-typesetting = Ombrekking
project-bar-document = Dokument
project-badge-offline = tenaren kan ikkje nåast
project-badge-refused = tenaren tek ikkje imot dei siste endringane

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Skriv ut …
project-bar-export = Eksporter …
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Bryt om sidene …

## Fewer words, stage 2 (agent "chrome"): the clone, which has nothing of its own but its name.

project-clone-other = Klon av eit anna element …
# The submenu of a clone, and the mark of a clone in the diagram: the original's name.
project-clone-of = Klon av «{ $name }»
project-clone-choose = Vel eit anna element …
project-clone-go = Gå til originalen
project-clone-none = Ikkje lenger ein klon
# The dialog with the tree of the project, choosing the original of a clone.
project-pick-clone-title = Kva element skal klonast inn i «{ $name }»?
project-pick-clone = Klon det
project-pick-clone-self = Eit element kan ikkje vere ein klon av seg sjølv
project-add-child = Legg til underelement
project-add-sibling = Legg til element på same nivå
project-delete-promote = Slett og flytt underelementa opp
project-delete-with = Slett med underelementa

## A file shown in a side of the window (2026-10-26).

project-show-file = Vis fila
# Where a work has several files: one item for each, by its name.
project-show-file-named = Vis «{ $name }»
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Dokumentet på den andre sida

project-library-no-images = Biblioteket har ingen bilete
project-library-no-images-hint = Legg til bilete frå filer, eller slepp dei på ein tekst.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Fanene til prosjektet

# The element marked as the document (docs/plans/the-document-marked-in-the-tree.md).
# In the menu of an element; checked on the element that is the document, where choosing it takes the mark off.
project-make-document = Gjer dette til dokumentet
# The sign of the element marked as the document, in the path, the list and the head of the typesetting pane.
project-the-document = Dokumentet
