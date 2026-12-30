# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = Dokumenta kunne ikkje lesast

## The view of a document

project-open-failed = Dokumentet kunne ikkje opnast
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Dokumentet kunne ikkje opnast.
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Dette dokumentet er skrive av ein nyare versjon av Glaukopis. Oppdater Glaukopis for å opne det.
# Said where a document has images or tables with captions as an earlier version wrote them.
project-earlier = Dette dokumentet er skrive av ein tidlegare versjon av Glaukopis og er ikkje konvertert, så det kan ikkje opnast. Ingenting i det er endra.
# The same on a phone, which converts nothing.
project-earlier-phone = Dette dokumentet er skrive av ein tidlegare versjon av Glaukopis. Opne det på ei datamaskin først.
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Dokument frå ein tidlegare versjon
project-shaping-message = { $count ->
    [one] Eit dokument er laga av ein tidlegare versjon av Glaukopis. Det blir no konvertert til denne versjonen, og dokumentet slik det var, blir teke vare på blant dei tidlegare versjonane av det.
   *[other] { $count } dokument er laga av ein tidlegare versjon av Glaukopis. Dei blir no konverterte til denne versjonen, og kvart dokument slik det var, blir teke vare på blant dei tidlegare versjonane av det.
}
project-shaping-convert = Konverter
project-shaping-quit = Avslutt
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = Ser gjennom dokumenta
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = Konverterer dokumenta: { $done } av { $count }
# Said in the otherwise empty window before the documents are converted, where the writer has more computers that are synchronized: what they have sent is fetched first. Beside it stands "Convert without waiting".
project-shaping-waiting = Ventar på dei andre datamaskinene dine, så ikkje noko av det dei har sendt, blir utelate
# Said after the converting, over a list of the names of the documents that could not be converted. "Try again" and "Go on" are the two buttons.
project-shaping-failed-title = { $count ->
    [one] Eit dokument kunne ikkje konverterast
   *[other] { $count } dokument kunne ikkje konverterast
}
project-shaping-failed-message = { $count ->
    [one] Det er teke vare på slik det var, og blir prøvd igjen når det blir opna.
   *[other] Dei er tekne vare på slik dei var, og kvart av dei blir prøvd igjen når det blir opna.
}
project-shaping-go-on = Hald fram
project-fetching = Hentar dokumentet
project-fetching-on-the-way = Det er på veg frå tenaren.
project-not-saved = Ikkje lagra
# Said where a document that is shown no longer cannot be written to the disk.
project-kept-open = Dei siste endringane i «{ $name }» kunne ikkje lagrast. Det blir verande ope til dei er lagra.
project-redo = Gjer om
project-view-this = Vising av dette dokumentet
project-diagram = Diagram
project-text = Tekst
project-one-at-a-time = Eitt om gongen
project-side-by-side = Delt vising
# The menu of the Split view button: what the second side shows.
project-beside-this = Dette elementet, som diagram og tekst
project-beside-element = Eit anna element …
project-beside-project = Eit anna dokument …
project-beside-element-title = Ved sida av: vel eit element
project-beside-show = Vis ved sida av
project-beside-title = Ved sida av: vel eit dokument
project-close-side = Lukk visinga
project-references = Referansar
project-pictures = Bilete
project-side-tabs = Kva dokumentpanelet viser
project-between-maps = Mellom dei to visingane
project-between-pictures = Mellom sidene i vindauget og bileta
project-between-references = Mellom sidene i vindauget og dokumentpanelet

## When the sharing ends from the other side

project-unshared = Dokumentet er ikkje lenger delt
project-unshared-this = Dette dokumentet er ikkje lenger delt
project-left-out = Du er ikkje lenger med i samarbeidet
project-unshared-unfetched = Det var ikkje henta enno, så ingenting av det er på denne datamaskina.
project-unshared-not-removed = Dokumentet var ikkje henta, og kunne ikkje takast bort frå lista over dokument
project-unshared-kept = Den som delte det, har teke det bort frå tenaren. Du held på dokumentet slik det er no, og kan arbeide vidare med det på eiga hand.
project-left-out-kept = Du held på dokumentet slik det er no, og kan arbeide vidare med det på eiga hand. Det dei andre skriv etter dette, når ikkje fram til deg.
project-understood = Forstått

## Files dropped on the document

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

## The bar over a document: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Utan namn
project-where = Kvar du er
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Opp til «{ $name }» · Alt+Shift+Pil opp
# Up to the element over the one in view: the arrow before the path over a side, the item in the menu of the element in view, and the small round button by it in the diagram.
project-leave-map = Opp til «{ $name }»
# The owl before the name of the document itself, in the first pane: up to all the documents.
# The sign of a document, read aloud, where it is shared.
project-badge-shared = { $name }, delt av deg
project-badge-joined = { $name }, som du har blitt med i
# Said over the other pane while elements of one document are dragged over it.
project-copy-to-project = Kopier til «{ $name }»
project-move-to-project = Flytt til «{ $name }»
project-document-into = Ei fil inn i det …
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Kvar det kom frå …
project-from-title = Kvar «{ $name }» kom frå
project-copied-to = Kopiert til «{ $name }»
project-moved-to = Flytta til «{ $name }»
project-other-projects = Andre dokument
project-send-failed = Kunne ikkje skrive i «{ $project }». Ingenting vart endra her.
project-send-no-element = Elementet er ikkje lenger i det dokumentet.

## What is done to elements, in the diagram and in the text

project-write-text = Skriv teksten
project-associate = Knyt til …
project-leave-out = Blir ikkje skrive ut
# Of an element that is in no running text, and is printed where a box on the pages shows it: in its menu, and where it stands.
project-only-in-boxes = Berre i boksar
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Namnet som overskrift
project-printed-usual = Slik dokumentet seier
project-printed-yes = Blir vist
project-printed-no = Blir ikkje vist
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = Sett som
# Of the top of a project: a part is put in under it.
project-insert-part = Del
project-set-as-stands = Slik det står
project-set-as-levels = Nivå
project-set-as-others = Andre delar
project-set-as-more = Fleire …
project-set-as-own = Ein eigen del …
project-set-as-own-title = Ein eigen del
project-set-as-own-called = Namn
project-set-as-own-create = Opprett
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = Nummer
project-number-usual = Slik dokumentet har det
project-number-yes = Med nummer
project-number-no = Utan nummer
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = Kopier til
project-cut = Klipp ut
project-join = Slå saman
project-joined = { $count } element er slått saman
project-cut-not-removed = Det som vart klipt ut, vart lima inn, men kunne ikkje takast bort frå dokumentet det kom frå
project-copy = Kopier
# Pasting what was copied under the element the menu is of.
project-paste-under = Lim inn under
project-move-to = Flytt til
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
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
project-tidy-branch = Rydd i denne greina
project-place-automatically = Plasser automatisk
project-itself-stays = Sjølve dokumentet blir ståande
project-itself-stays-detail = Slett dokumentet frå lista.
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
project-left-out-of-document = Blir ikkje skrive ut

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = Sitert
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = Brukt
# The second choice of both lists.
project-all = Alle
project-nothing-found = Ingenting funne
project-edit-reference = Rediger referansen …
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Legg til referansar
project-which-references = Kva referansar
project-search-references = Søk i referansane
project-library-empty = Ingen referansar enno
project-library-empty-hint = Legg til ein referanse, eller importer dei du har.
project-no-references = Ingen referansar enno
project-no-references-hint = Det du viser til medan du skriv, står her. For å vise til ei kjelde, vel Vis til over teksten, eller skriv @.
project-cited-in-heading = Sitert i
project-not-cited = Ikkje sitert i dette dokumentet.
project-references-drag = Dra ein referanse inn i ein tekst for å vise til den der, eller til eit element for å vise til den på slutten av teksten.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } i dette dokumentet er ikkje blant referansane dine.
   *[other] { $count } i dette dokumentet er ikkje blant referansane dine.
}
project-open-picture = Opne …
project-put-into-text = Set det inn i teksten
project-add-pictures = Legg til bilete frå filer
project-which-pictures = Kva bilete
project-search-pictures = Søk i bileta
project-a-picture = Eit bilete
project-not-on-computer = Ikkje på denne datamaskina
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = Inga skildring
project-no-pictures = Ingen bilete enno
project-no-pictures-hint = Bileta i tekstane i dokumentet står her. Alle bileta blant filene dine står under Alle.
project-pictures-drag = Dra eit bilete inn i ein tekst for å setje det inn der, eller til eit element for å setje det inn på slutten av teksten.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } i dette dokumentet er ikkje på denne datamaskina.
   *[other] { $count } i dette dokumentet er ikkje på denne datamaskina.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } element
   *[other] { $count } element
}
# One of the others who work on a shared document is at an element.
project-other-here = { $name } er her
project-link-placeholder = Ord
project-link-label = Orda på assosiasjonen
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
copy-original-unknown = Det er ikkje kjent om originalen er endra sidan den vart kopiert: kopien vart laga før slikt vart teke vare på.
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
# The words of the drafts and of what is done, in a document.
status-words-written = { $count ->
    [one] { $count } ord skrive
   *[other] { $count } ord skrivne
}
status-progress = Framdrift

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Meir av stien
project-switch-sides = Byt om sidene

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Dokument
project-badge-offline = tenaren kan ikkje nåast
project-badge-refused = tenaren tek ikkje imot dei siste endringane

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Skriv ut …
project-bar-export = Eksporter …
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = Skriv ut som hefte …
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Bryt om sidene …

## Fewer words, stage 2 (agent "chrome")

project-add-child = Legg til underelement
project-add-sibling = Legg til element på same nivå
project-delete-promote = Slett og flytt underelementa opp
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = Slett, hald på teksten
project-delete-keep-all = Slett, hald på teksten og underelementa
project-delete-with = Slett med underelementa

## A file shown in a side of the window (2026-10-26).

project-show-file = Vis fila
# Where a work has several files: one item for each, by its name.
project-show-file-named = Vis «{ $name }»
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Dokumentet på den andre sida

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = Det er ingen bilete blant filene dine
project-library-no-images-hint = Legg til bilete frå filer, eller slepp dei på ein tekst.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Fanene til dokumentet
project-beside-surface = Ei flate

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = Bryt om herifrå
# In the same menu: what is written in a new box on the pages goes in this element. Checked where it does.
project-new-texts-here = Nye tekstar her
# The sign of such an element, in the path, the list and the diagram.
project-the-document = Bryt om herifrå
