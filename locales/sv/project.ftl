# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = Dokumenten kunde inte läsas

## The view of a document

project-open-failed = Dokumentet kunde inte öppnas
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Dokumentet kunde inte öppnas.
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Det här dokumentet skrevs av en senare version av Glaukopis. Uppdatera Glaukopis för att öppna det.
# Said where a document has images or tables with captions as an earlier version wrote them.
project-earlier = Det här dokumentet är som en tidigare version av Glaukopis skrev det, och har inte konverterats, så det kan inte öppnas. Inget i det ändras.
# The same on a phone, which converts nothing.
project-earlier-phone = Det här dokumentet skrevs av en tidigare version av Glaukopis. Öppna det på en dator först.
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Dokument från en tidigare version
project-shaping-message = { $count ->
    [one] Ett dokument skapades av en tidigare version av Glaukopis. Det konverteras nu till den här versionen, och sparas så som det var bland sina tidigare versioner.
   *[other] { $count } dokument skapades av en tidigare version av Glaukopis. De konverteras nu till den här versionen, och vart och ett sparas så som det var bland sina tidigare versioner.
}
project-shaping-convert = Konvertera
project-shaping-quit = Avsluta
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = Går igenom dokumenten
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = Konverterar dokumenten: { $done } av { $count }
# Said in the otherwise empty window before the documents are converted, where the writer has more computers that are synchronized: what they have sent is fetched first. Beside it stands "Convert without waiting".
project-shaping-waiting = Väntar på dina andra datorer, så att inget som de har skickat blir utelämnat
# Said after the converting, over a list of the names of the documents that could not be converted. "Try again" and "Go on" are the two buttons.
project-shaping-failed-title = { $count ->
    [one] Ett dokument kunde inte konverteras
   *[other] { $count } dokument kunde inte konverteras
}
project-shaping-failed-message = { $count ->
    [one] Det behålls som det var, och försöket görs om när det öppnas.
   *[other] De behålls som de var, och försöket görs om när vart och ett öppnas.
}
project-shaping-go-on = Fortsätt
project-fetching = Hämtar dokumentet
project-fetching-on-the-way = Det är på väg från servern.
project-not-saved = Inte sparat
# Said where a document that is shown no longer cannot be written to the disk.
project-kept-open = De senaste ändringarna i ”{ $name }” kunde inte sparas. Det förblir öppet tills de har sparats.
project-redo = Gör om
project-view-this = Det här dokumentets vy
project-diagram = Diagram
project-text = Text
project-one-at-a-time = En i taget
project-side-by-side = Delad vy
# The menu of the Split view button: what the second side shows.
project-beside-this = Det här elementet, som diagram och text
project-beside-element = Ett annat element…
project-beside-project = Ett annat dokument…
project-beside-element-title = Bredvid: välj ett element
project-beside-show = Visa bredvid
project-beside-title = Bredvid: välj ett dokument
project-close-side = Stäng vyn
project-references = Referenser
project-pictures = Bilder
project-side-tabs = Vad dokumentpanelen visar
project-between-maps = Mellan de två sidorna
project-between-pictures = Mellan fönstrets sidor och bilderna
project-between-references = Mellan fönstrets sidor och dokumentpanelen

## When the sharing ends from the other side

project-unshared = Dokumentet delas inte längre
project-unshared-this = Det här dokumentet delas inte längre
project-left-out = Du är inte längre bland medarbetarna
project-unshared-unfetched = Det hade inte hämtats, så inget av det finns på den här datorn.
project-unshared-not-removed = Dokumentet hade inte hämtats, och kunde inte tas bort från dokumentlistan
project-unshared-kept = Den som delade det har tagit bort det från servern. Du behåller dokumentet som det är nu, och kan arbeta vidare med det på egen hand.
project-left-out-kept = Du behåller dokumentet som det är nu, och kan arbeta vidare med det på egen hand. Det de andra skriver efter detta når inte dig.
project-understood = Uppfattat

## Files dropped on the document

project-drop-picture = Släpp en bild på det element den hör till
project-cited-in = { $count ->
    [one] ”{ $name }” hänvisar nu till referensen
   *[other] ”{ $name }” hänvisar nu till { $count } referenser
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [one] Elementet hänvisar nu till referensen
   *[other] Elementet hänvisar nu till { $count } referenser
}

## The bar over a document: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Utan titel
project-where = Var du är
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Upp till ”{ $name }” · Alt+Skift+↑
# Up to the element over the one in view: the arrow before the path over a side, the item in the menu of the element in view, and the small round button by it in the diagram.
project-leave-map = Upp till ”{ $name }”
# The owl before the name of the document itself, in the first pane: up to all the documents.
# The sign of a document, read aloud, where it is shared.
project-badge-shared = { $name }, delat av dig
project-badge-joined = { $name }, som du gått med i
# Said over the other pane while elements of one document are dragged over it.
project-copy-to-project = Kopiera till ”{ $name }”
project-move-to-project = Flytta till ”{ $name }”
project-document-into = Hämta in en fil i det…
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Varifrån det kom…
project-from-title = Varifrån ”{ $name }” kom
project-copied-to = Kopierat till ”{ $name }”
project-moved-to = Flyttat till ”{ $name }”
project-other-projects = Andra dokument
project-send-failed = Det gick inte att skriva i ”{ $project }”. Inget ändrades här.
project-send-no-element = Elementet finns inte längre i det dokumentet.

## What is done to elements, in the diagram and in the text

project-write-text = Skriv dess text
project-associate = Associera med…
project-leave-out = Skrivs inte ut
# Of an element that is in no running text, and is printed where a box on the pages shows it: in its menu, and where it stands.
project-only-in-boxes = Bara i rutor
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Namnet som rubrik
project-printed-usual = Som dokumentet säger
project-printed-yes = Visas
project-printed-no = Visas inte
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = Sätt som
# Of the top of a project: a part is put in under it.
project-insert-part = Del
project-set-as-stands = Som det står
project-set-as-levels = Nivåer
project-set-as-others = Andra delar
project-set-as-more = Mer…
project-set-as-own = En egen del…
project-set-as-own-title = En egen del
project-set-as-own-called = Namn
project-set-as-own-create = Skapa
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = Nummer
project-number-usual = Som dokumentet har det
project-number-yes = Med nummer
project-number-no = Utan nummer
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = Kopiera till
project-cut = Klipp ut
project-join = Slå ihop
project-joined = { $count } element slogs ihop
project-cut-not-removed = Det som klipptes ut klistrades in, men kunde inte tas bort från dokumentet det kom från
project-copy = Kopiera
# Pasting what was copied under the element the menu is of.
project-paste-under = Klistra in under det
project-move-to = Flytta till
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
project-choose-where = Välj var…
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [one] Kopiera ”{ $name }” till
   *[other] Kopiera { $count } element till
}
project-pick-move-title = { $count ->
    [one] Flytta ”{ $name }” till
   *[other] Flytta { $count } element till
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = Kopiera hit
project-pick-move = Flytta hit
project-pick-find = Hitta ett element efter namn
project-pick-none = Inget element heter så
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = Ett element kan inte läggas i sig självt, eller i det som står under det
project-tidy-branch = Snygga till den här grenen
project-place-automatically = Placera automatiskt
project-itself-stays = Själva dokumentet blir kvar
project-itself-stays-detail = Radera dokumentet från listan.
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] ”{ $name }” raderades
    [one] ”{ $name }” raderades, med { $under } element under sig
   *[other] ”{ $name }” raderades, med { $under } element under sig
}
project-deleted-many = { $count ->
    [one] { $count } element raderat
   *[other] { $count } element raderade
}

project-delete-busy-title = Någon skriver här
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $names } { $count ->
    [one] arbetar
   *[other] arbetar
} i det som skulle raderas. Det som skrivs där nu skulle gå förlorat med det, och kan inte återställas.
project-delete-busy-confirm = Radera ändå

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = Element
project-name-placeholder = Namn
project-write-here = Skriv här. Skriv @ för att hänvisa.
project-words = { $count ->
    [one] { $count } ord
   *[other] { $count } ord
}
project-read-on = Dubbelklicka för att läsa vidare
project-left-out-of-document = Skrivs inte ut

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = Hänvisade till
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = Använda
# The second choice of both lists.
project-all = Alla
project-nothing-found = Inget hittat
project-edit-reference = Redigera referensen…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Lägg till referenser
project-which-references = Vilka referenser
project-search-references = Sök referenser
project-library-empty = Inga referenser än
project-library-empty-hint = Lägg till en referens, eller importera dem du har.
project-no-references = Inga referenser än
project-no-references-hint = Det du hänvisar till medan du skriver listas här. För att hänvisa, välj Hänvisa över texten, eller skriv @.
project-cited-in-heading = Hänvisningar i
project-not-cited = Det här dokumentet hänvisar inte till den.
project-references-drag = Dra en referens in i en text för att hänvisa till den där, eller till ett element för att hänvisa till den i slutet av dess text.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } i det här dokumentet finns inte bland dina referenser.
   *[other] { $count } i det här dokumentet finns inte bland dina referenser.
}
project-open-picture = Öppna…
project-put-into-text = Sätt in den i texten
project-add-pictures = Lägg till bilder från filer
project-which-pictures = Vilka bilder
project-search-pictures = Sök bilder
project-a-picture = En bild
project-not-on-computer = Inte på den här datorn
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = Ingen beskrivning
project-no-pictures = Inga bilder än
project-no-pictures-hint = Bilderna i dokumentets texter listas här. Varje bild bland dina filer finns under Alla.
project-pictures-drag = Dra en bild in i en text för att sätta den där, eller till ett element för att sätta den i slutet av dess text.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } i det här dokumentet finns inte på den här datorn.
   *[other] { $count } i det här dokumentet finns inte på den här datorn.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } element
   *[other] { $count } element
}
# One of the others who work on a shared document is at an element.
project-other-here = { $name } är här
project-link-placeholder = Ord
project-link-label = Associationens ord
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Pil
project-link-arrow-none = Ingen
# An arrow that points at the element named.
project-link-arrow-to = Till ”{ $name }”
project-link-arrow-both = Åt båda hållen
project-link-colour = Färg
project-link-colour-none = Ingen

## A copy and its original.
copy-title = Kopian och dess original
copy-from = Kopierat från ”{ $name }”
copy-original-changed = Originalet har ändrats sedan det kopierades, eller sedan det senast sågs.
copy-original-same = Originalet är som det var när det kopierades.
copy-original-unknown = Om originalet har ändrats sedan det kopierades är inte känt: kopian gjordes innan sådant sparades.
copy-original-gone = Originalet finns inte längre.
copy-how-shown = Nedan står genomstruket det som bara originalet har, och märkt det som bara den här kopian har.
copy-alike = Deras namn och texter är lika. De kan skilja sig i det som inte är ord: källhänvisningar, bilder, märkning.
copy-only-original = Bara i originalet
copy-only-copy = Bara i den här kopian
copy-go = Gå till originalet
copy-seen = Behåll den här kopian som den är
copy-take = Ta originalets namn och text
copy-changed-mark = Originalet har ändrats sedan det här kopierades
copy-compare = Jämför med originalet…
copy-copied-from = Kopierat från ”{ $name }”
copy-copied-from-changed = Kopierat från ”{ $name }”, som har ändrats sedan dess

## How far the writing of an element has come, as its writer says.
status = Status
status-idea = Idé
status-draft = Utkast
status-done = Klar
status-none = Ingen status
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count ->
    [one] { $count } ord
   *[other] { $count } ord
}
status-count-idea = { $count ->
    [one] { $count } idé
   *[other] { $count } idéer
}
status-count-draft = { $count ->
    [one] { $count } utkast
   *[other] { $count } utkast
}
status-count-done = { $count } klara
# The words of the drafts and of what is done, in a document.
status-words-written = { $count ->
    [one] { $count } ord skrivet
   *[other] { $count } ord skrivna
}
status-progress = Framsteg

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Mer av sökvägen
project-switch-sides = Byt plats på sidorna

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Dokument
project-badge-offline = servern kan inte nås
project-badge-refused = servern tar inte emot de senaste ändringarna

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Skriv ut…
project-bar-export = Exportera…
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = Skriv ut som ett häfte…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Bryter om sidorna…

## Fewer words, stage 2 (agent "chrome")

project-add-child = Lägg till underelement
project-add-sibling = Lägg till element på samma nivå
project-delete-promote = Radera och flytta upp underelementen
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = Radera, behåll texten
project-delete-keep-all = Radera, behåll texten och underelementen
project-delete-with = Radera med underelementen

## A file shown in a side of the window (2026-10-26).

project-show-file = Visa filen
# Where a work has several files: one item for each, by its name.
project-show-file-named = Visa ”{ $name }”
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Den andra sidans dokument

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = Det finns inga bilder bland dina filer
project-library-no-images-hint = Lägg till bilder från filer, eller släpp dem på en text.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Dokumentets flikar
project-beside-surface = En yta

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = Bryt om härifrån
# In the same menu: what is written in a new box on the pages goes in this element. Checked where it does.
project-new-texts-here = Nya texter hit
# The sign of such an element, in the path, the list and the diagram.
project-the-document = Bryt om härifrån
