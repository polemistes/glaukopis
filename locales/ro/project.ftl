# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = Documentele nu s-au putut citi

## The view of a document

project-open-failed = Documentul nu s-a putut deschide
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Documentul nu s-a putut deschide.
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Acest document a fost scris de o versiune mai nouă a lui Glaukopis. Actualizați Glaukopis ca să-l deschideți.
# Said where a document has images or tables with captions as an earlier version wrote them.
project-earlier = Acest document este cum l-a scris o versiune anterioară a lui Glaukopis și nu a fost convertit, așa că nu se poate deschide. Nu se schimbă nimic în el.
# The same on a phone, which converts nothing.
project-earlier-phone = Acest document a fost scris de o versiune anterioară a lui Glaukopis. Deschideți-l întâi pe un calculator.
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Documente dintr-o versiune anterioară
project-shaping-message = { $count ->
    [one] Un document a fost făcut de o versiune anterioară a lui Glaukopis. Se convertește acum la această versiune și se păstrează cum era printre versiunile lui anterioare.
    [few] { $count } documente au fost făcute de o versiune anterioară a lui Glaukopis. Se convertesc acum la această versiune, și fiecare se păstrează cum era printre versiunile lui anterioare.
   *[other] { $count } de documente au fost făcute de o versiune anterioară a lui Glaukopis. Se convertesc acum la această versiune, și fiecare se păstrează cum era printre versiunile lui anterioare.
}
project-shaping-convert = Convertește
project-shaping-quit = Ieși
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = Se cercetează documentele
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = Se convertesc documentele: { $done } din { $count }
# Said in the otherwise empty window before the documents are converted, where the writer has more computers that are synchronized: what they have sent is fetched first. Beside it stands "Convert without waiting".
project-shaping-waiting = Se așteaptă celelalte calculatoare ale dumneavoastră, ca nimic din ce au trimis să nu fie omis
# Said after the converting, over a list of the names of the documents that could not be converted. "Try again" and "Go on" are the two buttons.
project-shaping-failed-title = { $count ->
    [one] Un document nu s-a putut converti
    [few] { $count } documente nu s-au putut converti
   *[other] { $count } de documente nu s-au putut converti
}
project-shaping-failed-message = { $count ->
    [one] Se păstrează cum era și se încearcă din nou când este deschis.
    [few] Se păstrează cum erau, și fiecare se încearcă din nou când este deschis.
   *[other] Se păstrează cum erau, și fiecare se încearcă din nou când este deschis.
}
project-shaping-go-on = Mergi mai departe
project-fetching = Se descarcă documentul
project-fetching-on-the-way = Este pe drum de la server.
project-not-saved = Nesalvat
# Said where a document that is shown no longer cannot be written to the disk.
project-kept-open = Ultimele modificări din „{ $name }” nu s-au putut salva. Rămâne deschis până când se salvează.
project-redo = Refă acțiunea
project-view-this = Vederea acestui document
project-diagram = Diagramă
project-text = Text
project-one-at-a-time = Una pe rând
project-side-by-side = Vedere împărțită
# The menu of the Split view button: what the second side shows.
project-beside-this = Acest element, ca diagramă și text
project-beside-element = Alt element…
project-beside-project = Alt document…
project-beside-element-title = Alături: alegeți un element
project-beside-show = Arată alături
project-beside-title = Alături: alegeți un document
project-close-side = Închide vederea
project-references = Referințe
project-pictures = Imagini
project-side-tabs = Ce arată panoul documentului
project-between-maps = Între cele două panouri
project-between-pictures = Între panouri și imagini
project-between-references = Între panouri și panoul documentului

## When the sharing ends from the other side

project-unshared = Documentul nu mai este partajat
project-unshared-this = Acest document nu mai este partajat
project-left-out = Nu mai sunteți printre colaboratori
project-unshared-unfetched = Nu fusese descărcat, așa că nu este nimic din el pe acest calculator.
project-unshared-not-removed = Documentul nu fusese descărcat și nu s-a putut scoate din lista documentelor
project-unshared-kept = Cel care l-a partajat l-a luat de pe server. Păstrați documentul așa cum este acum și puteți lucra mai departe la el pe cont propriu.
project-left-out-kept = Păstrați documentul așa cum este acum și puteți lucra mai departe la el pe cont propriu. Ce scriu ceilalți de acum încolo nu ajunge la dumneavoastră.
project-understood = Am înțeles

## Files dropped on the document

project-drop-picture = Trageți o imagine pe elementul căruia îi aparține
project-cited-in = { $count ->
    [one] Referința este citată în „{ $name }”
    [few] { $count } referințe sunt citate în „{ $name }”
   *[other] { $count } de referințe sunt citate în „{ $name }”
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [one] Referința este citată în „element”
    [few] { $count } referințe sunt citate în „element”
   *[other] { $count } de referințe sunt citate în „element”
}

## The bar over a document: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Fără titlu
project-where = Unde sunteți
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Sus la „{ $name }” · Alt+Shift+Săgeată sus
# Up to the element over the one in view: the arrow before the path over a side, the item in the menu of the element in view, and the small round button by it in the diagram.
project-leave-map = Sus la „{ $name }”
# The owl before the name of the document itself, in the first pane: up to all the documents.
# The sign of a document, read aloud, where it is shared.
project-badge-shared = { $name }, partajat de dumneavoastră
project-badge-joined = { $name }, partajat cu dumneavoastră
# Said over the other pane while elements of one document are dragged over it.
project-copy-to-project = Copiază în „{ $name }”
project-move-to-project = Mută în „{ $name }”
project-document-into = Un fișier în el…
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = De unde a venit…
project-from-title = De unde a venit „{ $name }”
project-copied-to = Copiat în „{ $name }”
project-moved-to = Mutat în „{ $name }”
project-other-projects = Alte documente
project-send-failed = Nu s-a putut scrie în „{ $project }”. Aici nu s-a schimbat nimic.
project-send-no-element = Elementul nu mai este în acel document.

## What is done to elements, in the diagram and in the text

project-write-text = Scrie-i textul
project-associate = Asociază cu…
project-leave-out = Nu se tipărește
# Of an element that is in no running text, and is printed where a box on the pages shows it: in its menu, and where it stands.
project-only-in-boxes = Numai în casete
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Numele ca titlu
project-printed-usual = Cum spune documentul
project-printed-yes = Arătat
project-printed-no = Nearătat
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = Setează ca
# Of the top of a project: a part is put in under it.
project-insert-part = Parte
project-set-as-stands = Cum stă
project-set-as-levels = Niveluri
project-set-as-others = Alte părți
project-set-as-more = Mai multe…
project-set-as-own = O parte proprie…
project-set-as-own-title = O parte proprie
project-set-as-own-called = Nume
project-set-as-own-create = Creează
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = Număr
project-number-usual = Cum are documentul
project-number-yes = Cu număr
project-number-no = Fără număr
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = Copiază în
project-cut = Taie
project-join = Unește
project-joined = { $count ->
    [one] { $count } element unit
    [few] { $count } elemente unite
   *[other] { $count } de elemente unite
}
project-cut-not-removed = Ce s-a tăiat a fost lipit, dar nu s-a putut scoate din documentul din care a venit
project-copy = Copiază
# Pasting what was copied under the element the menu is of.
project-paste-under = Lipește sub el
project-move-to = Mută în
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
project-choose-where = Alege unde…
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [one] Copiază „{ $name }” în
    [few] Copiază { $count } elemente în
   *[other] Copiază { $count } de elemente în
}
project-pick-move-title = { $count ->
    [one] Mută „{ $name }” în
    [few] Mută { $count } elemente în
   *[other] Mută { $count } de elemente în
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = Copiază aici
project-pick-move = Mută aici
project-pick-find = Găsește un element după nume
project-pick-none = Niciun element nu are acest nume
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = Un element nu poate intra în el însuși, nici în ce este sub el
project-tidy-branch = Ordonează această ramură
project-place-automatically = Așază automat
project-itself-stays = Documentul însuși rămâne
project-itself-stays-detail = Ștergeți documentul din listă.
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] „{ $name }” a fost șters
    [one] „{ $name }” a fost șters, cu { $under } element de sub el
    [few] „{ $name }” a fost șters, cu { $under } elemente de sub el
   *[other] „{ $name }” a fost șters, cu { $under } de elemente de sub el
}
project-deleted-many = { $count ->
    [one] { $count } element șters
    [few] { $count } elemente șterse
   *[other] { $count } de elemente șterse
}

project-delete-busy-title = Cineva scrie aici
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $names } { $count ->
    [one] este
    [few] sunt
   *[other] sunt
} la lucru în ce s-ar șterge. Ce se scrie acolo acum s-ar pierde odată cu el și nu s-ar mai putea readuce.
project-delete-busy-confirm = Șterge oricum

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = Element
project-name-placeholder = Nume
project-write-here = Scrieți aici. Tastați @ ca să citați.
project-words = { $count ->
    [one] { $count } cuvânt
    [few] { $count } cuvinte
   *[other] { $count } de cuvinte
}
project-read-on = Dublu clic ca să citiți mai departe
project-left-out-of-document = Nu se tipărește

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = Citate
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = Folosite
# The second choice of both lists.
project-all = Toate
project-nothing-found = Nu s-a găsit nimic
project-edit-reference = Modifică referința…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Adaugă referințe
project-which-references = Ce referințe
project-search-references = Caută referințe
project-library-empty = Nicio referință încă
project-library-empty-hint = Adăugați o referință, sau importați-le pe cele pe care le aveți.
project-no-references = Nicio referință încă
project-no-references-hint = Ce citați în timp ce scrieți apare aici. Ca să citați, alegeți Citează deasupra textului sau tastați @.
project-cited-in-heading = Citată în
project-not-cited = Nu este citată în acest document.
project-references-drag = Trageți o referință într-un text ca să o citați acolo, sau pe un element ca să o citați la sfârșitul textului lui.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
    [one] Una din acest document nu este printre referințele dumneavoastră.
    [few] { $count } din acest document nu sunt printre referințele dumneavoastră.
   *[other] { $count } din acest document nu sunt printre referințele dumneavoastră.
}
project-open-picture = Deschide…
project-put-into-text = Pune-o în text
project-add-pictures = Adaugă imagini din fișiere
project-which-pictures = Ce imagini
project-search-pictures = Caută imagini
project-a-picture = O imagine
project-not-on-computer = Nu este pe acest calculator
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = Fără descriere
project-no-pictures = Nicio imagine încă
project-no-pictures-hint = Imaginile din textele documentului apar aici. Fiecare imagine dintre fișierele dumneavoastră este la Toate.
project-pictures-drag = Trageți o imagine într-un text ca să o puneți acolo, sau pe un element ca să o puneți la sfârșitul textului lui.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] Una din acest document nu este pe acest calculator.
    [few] { $count } din acest document nu sunt pe acest calculator.
   *[other] { $count } din acest document nu sunt pe acest calculator.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } element
    [few] { $count } elemente
   *[other] { $count } de elemente
}
# One of the others who work on a shared document is at an element.
project-other-here = { $name } este aici
project-link-placeholder = Cuvinte
project-link-label = Cuvintele asocierii
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Săgeată
project-link-arrow-none = Fără
# An arrow that points at the element named.
project-link-arrow-to = Spre „{ $name }”
project-link-arrow-both = În ambele sensuri
project-link-colour = Culoare
project-link-colour-none = Fără

## A copy and its original.
copy-title = Copia și originalul ei
copy-from = Copiat din „{ $name }”
copy-original-changed = Originalul s-a schimbat de când a fost copiat, sau de când a fost văzut ultima dată.
copy-original-same = Originalul este așa cum era când a fost copiat.
copy-original-unknown = Nu se știe dacă originalul s-a schimbat de când a fost copiat: copia a fost făcută înainte să se păstreze asta.
copy-original-gone = Originalul nu mai există.
copy-how-shown = Mai jos, tăiat, este ce are numai originalul, iar marcat, ce are numai această copie.
copy-alike = Numele și textele lor sunt la fel. Pot să se deosebească în ce nu este cuvânt: citări, imagini, marcaje.
copy-only-original = Numai în original
copy-only-copy = Numai în această copie
copy-go = Mergi la original
copy-seen = Păstrează această copie cum este
copy-take = Ia numele și textul originalului
copy-changed-mark = Originalul s-a schimbat de când a fost copiat acesta
copy-compare = Compară cu originalul…
copy-copied-from = Copiat din „{ $name }”
copy-copied-from-changed = Copiat din „{ $name }”, care s-a schimbat de atunci

## How far the writing of an element has come, as its writer says.
status = Stare
status-idea = Idee
status-draft = Ciornă
status-done = Gata
status-none = Fără stare
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count ->
    [one] { $count } cuvânt
    [few] { $count } cuvinte
   *[other] { $count } de cuvinte
}
status-count-idea = { $count ->
    [one] { $count } idee
    [few] { $count } idei
   *[other] { $count } de idei
}
status-count-draft = { $count ->
    [one] { $count } ciornă
    [few] { $count } ciorne
   *[other] { $count } de ciorne
}
status-count-done = { $count ->
    [one] una gata
    [few] { $count } gata
   *[other] { $count } gata
}
# The words of the drafts and of what is done, in a document.
status-words-written = { $count ->
    [one] { $count } cuvânt scris
    [few] { $count } cuvinte scrise
   *[other] { $count } de cuvinte scrise
}
status-progress = Progres

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Mai mult din cale
project-switch-sides = Schimbă panourile între ele

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Document
project-badge-offline = serverul nu poate fi contactat
project-badge-refused = serverul nu primește ultimele modificări

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Tipărește…
project-bar-export = Exportă…
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = Tipărește ca broșură…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Se paginează…

## Fewer words, stage 2 (agent "chrome")

project-add-child = Adaugă un element copil
project-add-sibling = Adaugă un element frate
project-delete-promote = Șterge și urcă subelementele
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = Șterge, păstrează textul
project-delete-keep-all = Șterge, păstrează textul și subelementele
project-delete-with = Șterge cu subelementele

## A file shown in a side of the window (2026-10-26).

project-show-file = Arată fișierul
# Where a work has several files: one item for each, by its name.
project-show-file-named = Arată „{ $name }”
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Documentul din celălalt panou

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = Nu sunt imagini printre fișierele dumneavoastră
project-library-no-images-hint = Adăugați imagini din fișiere, sau trageți-le pe un text.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Filele documentului
project-beside-surface = O suprafață

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = Paginează de aici
# In the same menu: what is written in a new box on the pages goes in this element. Checked where it does.
project-new-texts-here = Textele noi aici
# The sign of such an element, in the path, the list and the diagram.
project-the-document = Paginează de aici
