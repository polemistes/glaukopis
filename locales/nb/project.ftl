# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = Dokumentene kunne ikke leses

## The view of a document

project-open-failed = Dokumentet kunne ikke åpnes
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Dokumentet kunne ikke åpnes.
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Dette dokumentet er skrevet av en nyere versjon av Glaukopis. Oppdater Glaukopis for å åpne det.
# Said where a document has images or tables with captions as an earlier version wrote them.
project-earlier = Dette dokumentet er skrevet av en tidligere versjon av Glaukopis og er ikke konvertert, så det kan ikke åpnes. Ingenting i det er endret.
# The same on a phone, which converts nothing.
project-earlier-phone = Dette dokumentet er skrevet av en tidligere versjon av Glaukopis. Åpne det på en datamaskin først.
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Dokumenter fra en tidligere versjon
project-shaping-message = { $count ->
    [one] Et dokument er laget av en tidligere versjon av Glaukopis. Det konverteres nå til denne versjonen, og dokumentet slik det var, tas vare på blant de tidligere versjonene av det.
   *[other] { $count } dokumenter er laget av en tidligere versjon av Glaukopis. De konverteres nå til denne versjonen, og hvert dokument slik det var, tas vare på blant de tidligere versjonene av det.
}
project-shaping-convert = Konverter
project-shaping-quit = Avslutt
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = Ser gjennom dokumentene
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = Konverterer dokumentene: { $done } av { $count }
# Said in the otherwise empty window before the documents are converted, where the writer has more computers that are synchronized: what they have sent is fetched first. Beside it stands "Convert without waiting".
project-shaping-waiting = Venter på de andre datamaskinene dine, så ikke noe av det de har sendt, blir utelatt
# Said after the converting, over a list of the names of the documents that could not be converted. "Try again" and "Go on" are the two buttons.
project-shaping-failed-title = { $count ->
    [one] Et dokument kunne ikke konverteres
   *[other] { $count } dokumenter kunne ikke konverteres
}
project-shaping-failed-message = { $count ->
    [one] Det er tatt vare på slik det var, og prøves igjen når det åpnes.
   *[other] De er tatt vare på slik de var, og hvert av dem prøves igjen når det åpnes.
}
project-shaping-go-on = Fortsett
project-fetching = Henter dokumentet
project-fetching-on-the-way = Det er på vei fra serveren.
project-not-saved = Ikke lagret
# Said where a document that is shown no longer cannot be written to the disk.
project-kept-open = De siste endringene i «{ $name }» kunne ikke lagres. Det forblir åpent til de er lagret.
project-redo = Gjør om
project-view-this = Visning av dette dokumentet
project-diagram = Diagram
project-text = Tekst
project-one-at-a-time = Ett om gangen
project-side-by-side = Delt visning
# The menu of the Split view button: what the second side shows.
project-beside-this = Dette elementet, som diagram og tekst
project-beside-element = Et annet element …
project-beside-project = Et annet dokument …
project-beside-element-title = Ved siden av: velg et element
project-beside-show = Vis ved siden av
project-beside-title = Ved siden av: velg et dokument
project-close-side = Lukk visningen
project-references = Referanser
project-pictures = Bilder
project-side-tabs = Hva dokumentpanelet viser
project-between-maps = Mellom de to visningene
project-between-pictures = Mellom sidene og bildene
project-between-references = Mellom sidene og dokumentpanelet

## When the sharing ends from the other side

project-unshared = Dokumentet er ikke lenger delt
project-unshared-this = Dette dokumentet er ikke lenger delt
project-left-out = Du er ikke lenger med i samarbeidet
project-unshared-unfetched = Det var ikke hentet ennå, så ingenting av det er på denne datamaskinen.
project-unshared-not-removed = Dokumentet var ikke hentet, og kunne ikke fjernes fra listen over dokumenter
project-unshared-kept = Den som delte det, har tatt det bort fra serveren. Du beholder dokumentet slik det er nå, og kan arbeide videre med det på egen hånd.
project-left-out-kept = Du beholder dokumentet slik det er nå, og kan arbeide videre med det på egen hånd. Det de andre skriver etter dette, når ikke fram til deg.
project-understood = Forstått

## Files dropped on the document

project-drop-picture = Slipp bildet på elementet det hører til
project-cited-in = { $count ->
    [one] Det er vist til referansen i «{ $name }»
   *[other] Det er vist til { $count } referanser i «{ $name }»
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [one] Det er vist til referansen i elementet
   *[other] Det er vist til { $count } referanser i elementet
}

## The bar over a document: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Uten navn
project-where = Hvor du er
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
project-document-into = En fil inn i det …
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Hvor det kom fra …
project-from-title = Hvor «{ $name }» kom fra
project-copied-to = Kopiert til «{ $name }»
project-moved-to = Flyttet til «{ $name }»
project-other-projects = Andre dokumenter
project-send-failed = Kunne ikke skrive i «{ $project }». Her er ingenting endret.
project-send-no-element = Elementet er ikke lenger i det dokumentet.

## What is done to elements, in the diagram and in the text

project-write-text = Skriv teksten
project-associate = Knytt til …
project-leave-out = Skrives ikke ut
# Of an element that is in no running text, and is printed where a box on the pages shows it: in its menu, and where it stands.
project-only-in-boxes = Bare i bokser
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Navnet som overskrift
project-printed-usual = Slik dokumentet sier
project-printed-yes = Vises
project-printed-no = Vises ikke
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = Sett som
# Of the top of a project: a part is put in under it.
project-insert-part = Del
project-set-as-stands = Slik det står
project-set-as-levels = Nivåer
project-set-as-others = Andre deler
project-set-as-more = Flere …
project-set-as-own = En egen del …
project-set-as-own-title = En egen del
project-set-as-own-called = Navn
project-set-as-own-create = Opprett
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = Nummer
project-number-usual = Slik dokumentet har det
project-number-yes = Med nummer
project-number-no = Uten nummer
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = Kopier til
project-cut = Klipp ut
project-join = Slå sammen
project-joined = { $count } elementer er slått sammen
project-cut-not-removed = Det som ble klippet ut, ble limt inn, men kunne ikke tas bort fra dokumentet det kom fra
project-copy = Kopier
# Pasting what was copied under the element the menu is of.
project-paste-under = Lim inn under
project-move-to = Flytt til
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
project-choose-where = Velg hvor …
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [one] Kopier «{ $name }» til
   *[other] Kopier { $count } elementer til
}
project-pick-move-title = { $count ->
    [one] Flytt «{ $name }» til
   *[other] Flytt { $count } elementer til
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = Kopier hit
project-pick-move = Flytt hit
project-pick-find = Finn et element etter navn
project-pick-none = Ingen elementer har det navnet
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = Et element kan ikke legges i seg selv eller i det som står under det
project-tidy-branch = Rydd i denne grenen
project-place-automatically = Plasser automatisk
project-itself-stays = Selve dokumentet blir stående
project-itself-stays-detail = Slett dokumentet fra listen.
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] «{ $name }» ble slettet
    [one] «{ $name }» ble slettet, sammen med { $under } element under det
   *[other] «{ $name }» ble slettet, sammen med { $under } elementer under det
}
project-deleted-many = { $count ->
    [one] { $count } element ble slettet
   *[other] { $count } elementer ble slettet
}

project-delete-busy-title = Noen skriver her
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $names } { $count ->
    [one] arbeider
   *[other] arbeider
} i det som ville bli slettet. Det som skrives der nå, ville gå tapt sammen med det, og kan ikke hentes tilbake.
project-delete-busy-confirm = Slett likevel

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = Element
project-name-placeholder = Navn
project-write-here = Skriv her. Skriv @ for å henvise til en kilde.
project-words = { $count } ord
project-read-on = Dobbeltklikk for å lese videre
project-left-out-of-document = Skrives ikke ut

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = Sitert
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = Brukt
# The second choice of both lists.
project-all = Alle
project-nothing-found = Ingenting funnet
project-edit-reference = Rediger referansen …
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Legg til referanser
project-which-references = Hvilke referanser
project-search-references = Søk i referansene
project-library-empty = Ingen referanser ennå
project-library-empty-hint = Legg til en referanse, eller importer dem du har.
project-no-references = Ingen referanser ennå
project-no-references-hint = Det du viser til mens du skriver, står her. For å vise til en kilde, velg Henvis over teksten, eller skriv @.
project-cited-in-heading = Sitert i
project-not-cited = Ikke sitert i dette dokumentet.
project-references-drag = Dra en referanse inn i en tekst for å henvise til den der, eller til et element for å henvise til den på slutten av teksten.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count } i dette dokumentet er ikke blant referansene dine.
project-open-picture = Åpne …
project-put-into-text = Sett det inn i teksten
project-add-pictures = Legg til bilder fra filer
project-which-pictures = Hvilke bilder
project-search-pictures = Søk i bildene
project-a-picture = Et bilde
project-not-on-computer = Ikke på denne datamaskinen
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = Ingen beskrivelse
project-no-pictures = Ingen bilder ennå
project-no-pictures-hint = Bildene i tekstene i dokumentet står her. Alle bildene blant filene dine står under Alle.
project-pictures-drag = Dra et bilde inn i en tekst for å sette det inn der, eller til et element for å sette det inn på slutten av teksten.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count } i dette dokumentet er ikke på denne datamaskinen.

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } element
   *[other] { $count } elementer
}
# One of the others who work on a shared document is at an element.
project-other-here = { $name } er her
project-link-placeholder = Ord
project-link-label = Ordene på assosiasjonen
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Pil
project-link-arrow-none = Ingen
# An arrow that points at the element named.
project-link-arrow-to = Til «{ $name }»
project-link-arrow-both = Begge veier
project-link-colour = Farge
project-link-colour-none = Ingen

## A copy and its original.
copy-title = Kopien og originalen
copy-from = Kopiert fra «{ $name }»
copy-original-changed = Originalen er endret siden den ble kopiert, eller siden det sist ble sett.
copy-original-same = Originalen er som den var da den ble kopiert.
copy-original-unknown = Det er ikke kjent om originalen er endret siden den ble kopiert: kopien ble laget før slikt ble tatt vare på.
copy-original-gone = Originalen finnes ikke lenger.
copy-how-shown = Nedenfor står det bare originalen har, strøket over, og det bare denne kopien har, markert.
copy-alike = Navnene og tekstene er like. De kan være ulike i det som ikke er ord: kildehenvisninger, bilder, markeringer.
copy-only-original = Bare i originalen
copy-only-copy = Bare i denne kopien
copy-go = Gå til originalen
copy-seen = Behold kopien som den er
copy-take = Ta over originalens navn og tekst
copy-changed-mark = Originalen er endret siden dette ble kopiert
copy-compare = Sammenlign med originalen …
copy-copied-from = Kopiert fra «{ $name }»
copy-copied-from-changed = Kopiert fra «{ $name }», som er endret siden

## How far the writing of an element has come, as its writer says.
status = Status
status-idea = Idé
status-draft = Utkast
status-done = Ferdig
status-none = Ingen status
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count } ord
status-count-idea = { $count ->
    [one] { $count } idé
   *[other] { $count } idéer
}
status-count-draft = { $count } utkast
status-count-done = { $count } ferdig
# The words of the drafts and of what is done, in a document.
status-words-written = { $count } ord skrevet
status-progress = Fremdrift

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Mer av stien
project-switch-sides = Bytt om sidene

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Dokument
project-badge-offline = serveren kan ikke nås
project-badge-refused = serveren tar ikke imot de siste endringene

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Skriv ut …
project-bar-export = Eksporter …
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = Skriv ut som hefte …
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Bryter om sidene …

## Fewer words, stage 2 (agent "chrome")

project-add-child = Legg til underelement
project-add-sibling = Legg til element på samme nivå
project-delete-promote = Slett og flytt underelementene opp
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = Slett, behold teksten
project-delete-keep-all = Slett, behold teksten og underelementene
project-delete-with = Slett med underelementer

## A file shown in a side of the window (2026-10-26).

project-show-file = Vis filen
# Where a work has several files: one item for each, by its name.
project-show-file-named = Vis «{ $name }»
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Dokumentet på den andre siden

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = Det er ingen bilder blant filene dine
project-library-no-images-hint = Legg til bilder fra filer, eller slipp dem på en tekst.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Dokumentets faner
project-beside-surface = En flate

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = Brekk om herfra
# In the same menu: what is written in a new box on the pages goes in this element. Checked where it does.
project-new-texts-here = Nye tekster her
# The sign of such an element, in the path, the list and the diagram.
project-the-document = Brekk om herfra
