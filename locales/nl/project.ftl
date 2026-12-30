# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = De documenten konden niet worden gelezen

## The view of a document

project-open-failed = Het document kon niet worden geopend
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Het document kon niet worden geopend.
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Dit document is geschreven met een latere versie van Glaukopis. Werk Glaukopis bij om het te openen.
# Said where a document has images or tables with captions as an earlier version wrote them.
project-earlier = Dit document staat er nog zoals een eerdere versie van Glaukopis het heeft geschreven en is niet omgezet, dus het kan niet worden geopend. Er is niets in gewijzigd.
# The same on a phone, which converts nothing.
project-earlier-phone = Dit document is geschreven met een eerdere versie van Glaukopis. Open het eerst op een computer.
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Documenten uit een eerdere versie
project-shaping-message = { $count ->
    [one] Een document is gemaakt met een eerdere versie van Glaukopis. Het wordt nu omgezet naar deze versie, en blijft zoals het was bewaard bij zijn eerdere versies.
   *[other] { $count } documenten zijn gemaakt met een eerdere versie van Glaukopis. Ze worden nu omgezet naar deze versie, en elk blijft zoals het was bewaard bij zijn eerdere versies.
}
project-shaping-convert = Omzetten
project-shaping-quit = Afsluiten
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = De documenten worden doorgekeken
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = De documenten worden omgezet: { $done } van { $count }
# Said in the otherwise empty window before the documents are converted, where the writer has more computers that are synchronized: what they have sent is fetched first. Beside it stands "Convert without waiting".
project-shaping-waiting = Er wordt gewacht op je andere computers, zodat niets van wat ze hebben gestuurd wordt overgeslagen
# Said after the converting, over a list of the names of the documents that could not be converted. "Try again" and "Go on" are the two buttons.
project-shaping-failed-title = { $count ->
    [one] Een document kon niet worden omgezet
   *[other] { $count } documenten konden niet worden omgezet
}
project-shaping-failed-message = { $count ->
    [one] Het is bewaard zoals het was, en wordt opnieuw geprobeerd wanneer het wordt geopend.
   *[other] Ze zijn bewaard zoals ze waren, en elk wordt opnieuw geprobeerd wanneer het wordt geopend.
}
project-shaping-go-on = Doorgaan
project-fetching = Het document wordt opgehaald
project-fetching-on-the-way = Het is onderweg van de server.
project-not-saved = Niet opgeslagen
# Said where a document that is shown no longer cannot be written to the disk.
project-kept-open = De laatste wijzigingen in ‘{ $name }’ konden niet worden opgeslagen. Het blijft open tot dat is gelukt.
project-redo = Opnieuw
project-view-this = Weergave van dit document
project-diagram = Diagram
project-text = Tekst
project-one-at-a-time = Eén tegelijk
project-side-by-side = Gesplitste weergave
# The menu of the Split view button: what the second side shows.
project-beside-this = Dit element, als diagram en tekst
project-beside-element = Een ander element…
project-beside-project = Een ander document…
project-beside-element-title = Ernaast: kies een element
project-beside-show = Ernaast tonen
project-beside-title = Ernaast: kies een document
project-close-side = Weergave sluiten
project-references = Referenties
project-pictures = Afbeeldingen
project-side-tabs = Wat het documentpaneel toont
project-between-maps = Tussen de twee kanten
project-between-pictures = Tussen de kanten en de afbeeldingen
project-between-references = Tussen de kanten en het documentpaneel

## When the sharing ends from the other side

project-unshared = Het document wordt niet meer gedeeld
project-unshared-this = Dit document wordt niet meer gedeeld
project-left-out = Je hoort niet meer bij de medewerkers
project-unshared-unfetched = Het was nog niet opgehaald, dus er is niets van op deze computer.
project-unshared-not-removed = Het document was nog niet opgehaald, en kon niet uit de lijst van documenten worden gehaald
project-unshared-kept = Degene die het deelde, heeft het van de server gehaald. Je houdt het document zoals het nu is, en kunt er zelf verder aan werken.
project-left-out-kept = Je houdt het document zoals het nu is, en kunt er zelf verder aan werken. Wat de anderen hierna schrijven, bereikt je niet.
project-understood = Begrepen

## Files dropped on the document

project-drop-picture = Laat een afbeelding vallen op het element waar ze bij hoort
project-cited-in = { $count ->
    [one] De referentie wordt geciteerd in ‘{ $name }’
   *[other] { $count } referenties worden geciteerd in ‘{ $name }’
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [one] De referentie wordt geciteerd in ‘het element’
   *[other] { $count } referenties worden geciteerd in ‘het element’
}

## The bar over a document: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Zonder titel
project-where = Waar je bent
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Omhoog naar ‘{ $name }’ · Alt+Shift+Omhoog
# Up to the element over the one in view: the arrow before the path over a side, the item in the menu of the element in view, and the small round button by it in the diagram.
project-leave-map = Omhoog naar ‘{ $name }’
# The owl before the name of the document itself, in the first pane: up to all the documents.
# The sign of a document, read aloud, where it is shared.
project-badge-shared = { $name }, door jou gedeeld
project-badge-joined = { $name }, waaraan je deelneemt
# Said over the other pane while elements of one document are dragged over it.
project-copy-to-project = Kopiëren naar ‘{ $name }’
project-move-to-project = Verplaatsen naar ‘{ $name }’
project-document-into = Een bestand erin…
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Herkomst…
project-from-title = Herkomst van ‘{ $name }’
project-copied-to = Gekopieerd naar ‘{ $name }’
project-moved-to = Verplaatst naar ‘{ $name }’
project-other-projects = Andere documenten
project-send-failed = Er kon niet in ‘{ $project }’ worden geschreven. Hier is niets gewijzigd.
project-send-no-element = Het element staat niet meer in dat document.

## What is done to elements, in the diagram and in the text

project-write-text = De tekst schrijven
project-associate = Verbinden met…
project-leave-out = Niet afgedrukt
# Of an element that is in no running text, and is printed where a box on the pages shows it: in its menu, and where it stands.
project-only-in-boxes = Alleen in kaders
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Naam als kop
project-printed-usual = Zoals het document zegt
project-printed-yes = Getoond
project-printed-no = Niet getoond
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = Opmaken als
# Of the top of a project: a part is put in under it.
project-insert-part = Onderdeel
project-set-as-stands = Zoals het staat
project-set-as-levels = Niveaus
project-set-as-others = Andere onderdelen
project-set-as-more = Meer…
project-set-as-own = Een eigen onderdeel…
project-set-as-own-title = Een eigen onderdeel
project-set-as-own-called = Naam
project-set-as-own-create = Aanmaken
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = Nummer
project-number-usual = Zoals het document het heeft
project-number-yes = Met een nummer
project-number-no = Zonder nummer
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = Kopiëren naar
project-cut = Knippen
project-join = Samenvoegen
project-joined = { $count } elementen samengevoegd
project-cut-not-removed = Wat was geknipt, is geplakt, maar kon niet worden weggehaald uit het document waar het vandaan kwam
project-copy = Kopiëren
# Pasting what was copied under the element the menu is of.
project-paste-under = Eronder plakken
project-move-to = Verplaatsen naar
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
project-choose-where = Kiezen waarheen…
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [one] ‘{ $name }’ kopiëren naar
   *[other] { $count } elementen kopiëren naar
}
project-pick-move-title = { $count ->
    [one] ‘{ $name }’ verplaatsen naar
   *[other] { $count } elementen verplaatsen naar
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = Hierheen kopiëren
project-pick-move = Hierheen verplaatsen
project-pick-find = Een element op naam zoeken
project-pick-none = Geen element heeft die naam
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = Een element kan niet in zichzelf, of in wat eronder staat
project-tidy-branch = Deze tak opruimen
project-place-automatically = Automatisch plaatsen
project-itself-stays = Het document zelf blijft
project-itself-stays-detail = Wis het document in de lijst.
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] ‘{ $name }’ is gewist
    [one] ‘{ $name }’ is gewist, met { $under } element eronder
   *[other] ‘{ $name }’ is gewist, met { $under } elementen eronder
}
project-deleted-many = { $count ->
    [one] { $count } element gewist
   *[other] { $count } elementen gewist
}

project-delete-busy-title = Iemand schrijft hier
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $names } { $count ->
    [one] is
   *[other] zijn
} aan het werk in wat gewist zou worden. Wat daar nu wordt geschreven, zou ermee verloren gaan en kan niet worden teruggehaald.
project-delete-busy-confirm = Toch wissen

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = Element
project-name-placeholder = Naam
project-write-here = Schrijf hier. Typ @ om te citeren.
project-words = { $count ->
    [one] { $count } woord
   *[other] { $count } woorden
}
project-read-on = Dubbelklik om verder te lezen
project-left-out-of-document = Niet afgedrukt

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = Geciteerd
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = Gebruikt
# The second choice of both lists.
project-all = Alle
project-nothing-found = Niets gevonden
project-edit-reference = De referentie bewerken…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Referenties toevoegen
project-which-references = Welke referenties
project-search-references = Referenties zoeken
project-library-empty = Nog geen referenties
project-library-empty-hint = Voeg een referentie toe, of importeer die je hebt.
project-no-references = Nog geen referenties
project-no-references-hint = Wat je tijdens het schrijven citeert, staat hier. Kies Citeren boven de tekst, of typ @, om te citeren.
project-cited-in-heading = Geciteerd in
project-not-cited = Niet geciteerd in dit document.
project-references-drag = Sleep een referentie in een tekst om die daar te citeren, of op een element om die aan het eind van de tekst ervan te citeren.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } in dit document staat niet tussen je referenties.
   *[other] { $count } in dit document staan niet tussen je referenties.
}
project-open-picture = Openen…
project-put-into-text = In de tekst zetten
project-add-pictures = Afbeeldingen uit bestanden toevoegen
project-which-pictures = Welke afbeeldingen
project-search-pictures = Afbeeldingen zoeken
project-a-picture = Een afbeelding
project-not-on-computer = Niet op deze computer
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = Geen beschrijving
project-no-pictures = Nog geen afbeeldingen
project-no-pictures-hint = Hier staan de afbeeldingen uit de teksten van het document. Alle afbeeldingen van je bestanden staan onder Alle.
project-pictures-drag = Sleep een afbeelding in een tekst om die daar te plaatsen, of op een element om die aan het eind van de tekst ervan te plaatsen.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } in dit document staat niet op deze computer.
   *[other] { $count } in dit document staan niet op deze computer.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } element
   *[other] { $count } elementen
}
# One of the others who work on a shared document is at an element.
project-other-here = { $name } is hier
project-link-placeholder = Woorden
project-link-label = Woorden van de verbinding
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Pijl
project-link-arrow-none = Geen
# An arrow that points at the element named.
project-link-arrow-to = Naar ‘{ $name }’
project-link-arrow-both = Beide kanten op
project-link-colour = Kleur
project-link-colour-none = Geen

## A copy and its original.
copy-title = De kopie en het origineel
copy-from = Gekopieerd van ‘{ $name }’
copy-original-changed = Het origineel is veranderd sinds het is gekopieerd, of sinds dat voor het laatst is bekeken.
copy-original-same = Het origineel is zoals het was toen het werd gekopieerd.
copy-original-unknown = Of het origineel is veranderd sinds het is gekopieerd, is niet bekend: de kopie is gemaakt voordat dat werd bijgehouden.
copy-original-gone = Het origineel is er niet meer.
copy-how-shown = Hieronder staat doorgehaald wat alleen het origineel heeft, en gemarkeerd wat alleen deze kopie heeft.
copy-alike = Hun namen en teksten zijn gelijk. Ze kunnen verschillen in wat geen woorden zijn: verwijzingen, afbeeldingen, tekenopmaak.
copy-only-original = Alleen in het origineel
copy-only-copy = Alleen in deze kopie
copy-go = Naar het origineel gaan
copy-seen = Deze kopie houden zoals ze is
copy-take = De naam en tekst van het origineel overnemen
copy-changed-mark = Het origineel is veranderd sinds dit is gekopieerd
copy-compare = Vergelijken met het origineel…
copy-copied-from = Gekopieerd van ‘{ $name }’
copy-copied-from-changed = Gekopieerd van ‘{ $name }’, dat sindsdien is veranderd

## How far the writing of an element has come, as its writer says.
status = Status
status-idea = Idee
status-draft = Concept
status-done = Klaar
status-none = Geen status
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count ->
    [one] { $count } woord
   *[other] { $count } woorden
}
status-count-idea = { $count ->
    [one] { $count } idee
   *[other] { $count } ideeën
}
status-count-draft = { $count ->
    [one] { $count } concept
   *[other] { $count } concepten
}
status-count-done = { $count } klaar
# The words of the drafts and of what is done, in a document.
status-words-written = { $count ->
    [one] { $count } woord geschreven
   *[other] { $count } woorden geschreven
}
status-progress = Voortgang

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Meer van het pad
project-switch-sides = Kanten omwisselen

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Document
project-badge-offline = de server is niet te bereiken
project-badge-refused = de server neemt de laatste wijzigingen niet aan

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Afdrukken…
project-bar-export = Exporteren…
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = Als boekje afdrukken…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = De pagina's worden opgemaakt…

## Fewer words, stage 2 (agent "chrome")

project-add-child = Onderliggend element toevoegen
project-add-sibling = Nevenelement toevoegen
project-delete-promote = Wissen, subelementen een niveau omhoog
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = Wissen, de tekst behouden
project-delete-keep-all = Wissen, de tekst en de subelementen behouden
project-delete-with = Wissen met subelementen

## A file shown in a side of the window (2026-10-26).

project-show-file = Het bestand tonen
# Where a work has several files: one item for each, by its name.
project-show-file-named = ‘{ $name }’ tonen
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Het document van de andere kant

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = Er staan geen afbeeldingen tussen je bestanden
project-library-no-images-hint = Voeg afbeeldingen uit bestanden toe, of laat ze op een tekst vallen.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = De tabbladen van het document
project-beside-surface = Een werkvlak

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = Vanaf hier opmaken
# In the same menu: what is written in a new box on the pages goes in this element. Checked where it does.
project-new-texts-here = Nieuwe teksten hier
# The sign of such an element, in the path, the list and the diagram.
project-the-document = Vanaf hier opgemaakt
