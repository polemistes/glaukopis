# The documents: the list of them, and what is done with them.

home-join = Alătură-te unui document partajat
home-from-document = Importă un document…
home-new = Document nou

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Mai mult
home-search = Găsește un document
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Caută în
home-search-last = Caută în ultimul document
home-search-none = Niciun document nu are acest nume.
home-list-none = Nu există documente.

## Folders of documents

home-new-folder = Dosar nou
home-folder-rename-title = Redenumește dosarul
home-folder-name-placeholder = Numele dosarului
home-folder-name-missing = Dați dosarului un nume.
home-menu-move = Mută în dosar
home-menu-out = Scoate din dosare
home-folder-open-at-start = Desfăcut la pornire
home-folder-delete-title = Ștergeți dosarul „{ $name }”?
home-folder-delete-message = Dosarele și documentele din el se păstrează: urcă acolo unde era dosarul.
home-folder-delete-confirm = Șterge dosarul
home-folder-failed = Asta nu s-a putut face cu dosarul
home-moved-to = „{ $name }” a fost mutat în { $folder }
home-moved-out = „{ $name }” nu mai este în niciun dosar
home-move-failed = Documentul nu s-a putut muta

## The pane at the left, which shows one of three lists

home-lists = Documente, referințe și fișiere
home-list-documents = Documente
home-list-references = Referințe
home-list-files = Fișiere
home-pane = Lista documentelor
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = Lista
home-pane-between = Între listă și vedere
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = Este deschis acum
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Deschide alături
home-enter-beside = Intră alături
home-enter = Intră
home-open = Deschide
home-close = Închide
home-new-menu = Document nou, dosar nou, alăturare sau deschidere
home-start-recent = Deschise ultima dată
home-fold = Strânge
home-unfold = Desfă
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = Nu s-a putut citi
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = Nimic în el încă

## The owl map: the documents drawn around the owl, the folders as plain labels

# The button that shows all of the map at once.
# On a folder of the map: its documents are hidden, or shown.
# The map itself, as a list read aloud.
# The corner of a card that opens the document, and of a folder that shows it at the centre of the map.
# The corner of the folder at the centre: up to what holds it.
# The menus of the map and of a folder on it: a new one made here, its name written in place.
home-owl-new-project = Document nou aici
home-owl-new-folder = Dosar nou aici

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Un document al tuturor documentelor…
home-map-title = Un document al tuturor documentelor
home-map-about = Un document nou: dosarele ca elemente, iar sub fiecare dosar documentele din el.
home-map-name-default = Documente
home-map-what = Ce cuprinde documentul
home-map-names = Numai numele
home-map-names-hint = Un element pentru fiecare document, cu descrierea lui ca text.
home-map-everything = Cu tot ce este în ele
home-map-everything-hint = Sub fiecare document toate elementele lui, cu numele și textele lor.
home-map-note = Citările își păstrează referințele. O trimitere la o imagine, un tabel sau o parte nu arată spre nimic în documentul nou, iar comentariile rămân în urmă.
home-map-reading = Se citește „{ $name }”…
home-map-working = Se face documentul…
home-map-make = Fă documentul
home-map-failed = Documentul nu s-a putut face

## When there are none yet

home-welcome = Bun venit la Glaukopis
home-welcome-text = Un program de scris care pornește de la idei
home-begin = Începeți un document

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Mai mult pentru { $name }
home-deleted-projects = { $count ->
    [one] { $count } document șters
    [few] { $count } documente șterse
   *[other] { $count } de documente șterse
}

## The menu of a document

home-menu-rename = Redenumește…
home-menu-duplicate = Duplică…
home-menu-history = Versiuni anterioare…
home-menu-save-file = Exportă ca fișier…
home-menu-save-org = Exportă ca Org…

## Naming a document

home-rename-title = Redenumește documentul
home-duplicate-title = Duplică documentul
home-name = Nume
home-name-placeholder = Nume
home-name-missing = Dați documentului un nume.
home-create = Creează
home-duplicate = Duplică
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, copie
home-failed = Nu a mers.

## Deleting a document

home-delete-title = Ștergeți „{ $name }”?
home-delete-message = Documentul se mută în coșul lui Glaukopis, de unde poate fi readus. Referințele dumneavoastră nu sunt atinse.
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = Documentul se mută în coșul lui Glaukopis de pe calculatoarele dumneavoastră, de unde poate fi readus.
home-delete-owner = Documentul se mută în coșul lui Glaukopis, de unde poate fi readus. Rămâne pe server și la cei cu care îl partajați; ca să-l luați de pe server, deschideți-l și opriți mai întâi partajarea.
home-delete-member = Documentul se mută în coșul lui Glaukopis, de unde poate fi readus. Ceilalți îl păstrează pe al lor.
home-delete-confirm = Șterge documentul
home-deleted = „{ $name }” a fost mutat în coș
home-delete-failed = Documentul nu s-a putut șterge

## The trash

home-trash-title = Documente șterse
home-trash-none = Nu este niciunul.
home-deleted-ago = Șters { $ago }
home-restore = Readu
home-restored = „{ $name }” este din nou printre documente
home-restore-failed = Documentul nu s-a putut readuce
home-purge = Șterge definitiv
home-purge-title = Ștergeți definitiv „{ $name }”?
home-purge-message = Ce cuprinde documentul nu mai poate fi readus după aceasta. Referințele dumneavoastră nu sunt atinse.
home-purge-failed = Documentul nu s-a putut șterge definitiv

## Earlier versions of a document

home-history-title = Versiuni anterioare
home-history-about = Ale documentului „{ $name }”. O versiune se deschide ca document de sine stătător; acesta rămâne cum este.
home-history-none = Nu s-a păstrat încă niciuna. O versiune se păstrează din când în când în timp ce lucrați: des pentru ce este recent, mai rar pentru ce este vechi.
home-history-open = Deschide o copie
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, la { $day }
home-history-unread = Versiunile anterioare nu s-au putut citi
home-history-open-failed = Acea versiune nu s-a putut deschide

## A document as one file

home-file-open = Importă un fișier Glaukopis…
home-file-open-title = Importă un fișier Glaukopis
# The kind of file, in the dialog that asks for one.
home-file-filter = Document Glaukopis
home-file-save-title = Exportă documentul ca fișier
home-file-saved = „{ $name }” a fost exportat ca fișier
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = Exportă „{ $name }”
home-whence = Include sursele și metadatele
home-whence-export = Exportă
home-file-save-failed = Documentul nu s-a putut exporta ca fișier
home-file-open-failed = Fișierul de document nu s-a putut importa
home-file-opened = Din fișier s-a făcut „{ $name }”
home-file-opened-added = Din fișier s-a făcut „{ $name }”. { $count ->
    [one] O lucrare a fost adăugată
    [few] { $count } lucrări au fost adăugate
   *[other] { $count } de lucrări au fost adăugate
} la referințele dumneavoastră.
home-file-problems = { $count ->
    [one] O lucrare nu s-a putut aduce printre referințele dumneavoastră. Este citată cum era în fișier.
    [few] { $count } lucrări nu s-au putut aduce printre referințele dumneavoastră. Sunt citate cum erau în fișier.
   *[other] { $count } de lucrări nu s-au putut aduce printre referințele dumneavoastră. Sunt citate cum erau în fișier.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Lucrări citate
home-file-references-about = Înainte de a se face „{ $name }”: aveți aceste lucrări printre referințele dumneavoastră, dar nu cum sunt în fișier.
home-file-in-file = În fișier
home-file-same-id = Se deosebește de referința dumneavoastră
home-file-merged = Printre referințele dumneavoastră, unită cu aceasta
home-file-what-to-do = Acțiune
home-file-keep-library = Păstreaz-o pe a mea
home-file-take-file = Ia-o pe cea din fișier
home-file-keep-both = Păstrează-le pe amândouă
home-file-cite-library = Citeaz-o pe a mea
home-file-add-another = Adaug-o pe cea din fișier ca altă lucrare
home-file-same = { $count ->
    [one] O lucrare este printre referințele dumneavoastră cum este în fișier.
    [few] { $count } lucrări sunt printre referințele dumneavoastră cum sunt în fișier.
   *[other] { $count } de lucrări sunt printre referințele dumneavoastră cum sunt în fișier.
}
home-file-added = { $count ->
    [one] O lucrare nu este printre referințele dumneavoastră și se adaugă la ele.
    [few] { $count } lucrări nu sunt printre referințele dumneavoastră și se adaugă la ele.
   *[other] { $count } de lucrări nu sunt printre referințele dumneavoastră și se adaugă la ele.
}
home-file-make = Fă documentul

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Importă un fișier Org…
home-org-open-title = Importă un fișier Org
# The kind of file, in the dialog that asks for one.
home-org-filter = Fișier Org
home-org-open-failed = Fișierul Org nu s-a putut importa
# Said after an Org file was imported that cites works by keys that none of the references has.
home-org-loose = { $count ->
    [one] Are o citare nelegată.
    [few] Are { $count } citări nelegate.
   *[other] Are { $count } de citări nelegate.
}
home-org-save-title = Alegeți dosarul în care să se exporte documentul ca Org
# Asked where the folder has files of the same names; $files: project.org, references.bib.
home-org-replace-title = Înlocuiți { $files }?
home-org-replace-message = Există deja în dosar, iar ce este acolo se va pierde.
home-org-replace = Înlocuiește
home-org-saved = „{ $name }” a fost exportat ca Org
home-org-save-failed = Documentul nu s-a putut exporta ca Org

## Changes of the home undone and done again
home-redo = Refă acțiunea
# What was undone, as the message of the change said it.
home-undone = Anulat: { $what }
home-undo-failed = Acțiunea nu s-a putut anula

## What a change of the home says, with a way back
home-renamed = „{ $old }” se numește acum „{ $name }”
home-project-made = „{ $name }” a fost făcut
home-folder-made = Dosarul „{ $name }” a fost făcut
home-moved-many-to = { $count ->
    [one] Un lucru a fost mutat în { $folder }
    [few] { $count } lucruri au fost mutate în { $folder }
   *[other] { $count } de lucruri au fost mutate în { $folder }
}
home-moved-many-out = { $count ->
    [one] Un lucru nu mai este în niciun dosar
    [few] { $count } lucruri nu mai sunt în niciun dosar
   *[other] { $count } de lucruri nu mai sunt în niciun dosar
}
home-folder-deleted = Dosarul „{ $name }” a fost șters; ce era în el a urcat
home-deleted-many = { $count ->
    [one] Un lucru a fost șters
    [few] { $count } lucruri au fost șterse
   *[other] { $count } de lucruri au fost șterse
}
home-not-in-trash = Documentul nu mai este în coș.
home-folders-delete-title = { $count ->
    [one] Ștergeți { $count } dosar?
    [few] Ștergeți { $count } dosare?
   *[other] Ștergeți { $count } de dosare?
}
home-folders-delete-message = Dosarele și documentele din ele se păstrează: urcă acolo unde erau dosarele.
home-folders-delete-confirm = Șterge dosarele
home-delete-many-title = { $count ->
    [one] Ștergeți { $count } document?
    [few] Ștergeți { $count } documente?
   *[other] Ștergeți { $count } de documente?
}
home-delete-many-message = Documentele se mută în coșul lui Glaukopis, de unde pot fi readuse. Referințele dumneavoastră nu sunt atinse.
home-delete-many-message-phone = Documentele se mută în coșul lui Glaukopis de pe calculatoarele dumneavoastră, de unde pot fi readuse.
home-delete-many-shared = Documentele se mută în coșul lui Glaukopis, de unde pot fi readuse. Cele pe care le partajați rămân pe server și la ceilalți.
home-delete-many-confirm = Șterge documentele

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Partajează…

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = Importă o hartă mentală…
home-mindmap-open-title = Importă o hartă mentală
home-mindmap-filter = Hartă mentală (Freeplane, FreeMind, XMind)
home-mindmap-open-failed = Harta mentală nu s-a putut importa
home-menu-save-mindmap = Exportă ca hartă mentală…
home-mindmap-save-title = Exportă documentul ca hartă mentală
home-mindmap-filter-freeplane = Freeplane și FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = „{ $name }” a fost exportat ca hartă mentală
home-mindmap-save-failed = Documentul nu s-a putut exporta ca hartă mentală
home-mindmap-not-a-map = „{ $name }” nu este o hartă mentală Freeplane, FreeMind sau XMind.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = O parte din ce cuprinde harta mentală nu are loc într-un document și a fost omisă:
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = O parte din ce cuprinde documentul nu are loc într-o hartă mentală și a fost omisă:
home-mindmap-left-out-images = { $count ->
    [one] O imagine
    [few] { $count } imagini
   *[other] { $count } de imagini
}
home-mindmap-left-out-pictures = { $count ->
    [one] O imagine dintr-un text; legenda ei a fost păstrată
    [few] { $count } imagini din texte; legendele lor au fost păstrate
   *[other] { $count } de imagini din texte; legendele lor au fost păstrate
}
home-mindmap-left-out-clouds = { $count ->
    [one] Un nor
    [few] { $count } nori
   *[other] { $count } de nori
}
home-mindmap-left-out-summaries = { $count ->
    [one] Un sumar
    [few] { $count } sumare
   *[other] { $count } de sumare
}
home-mindmap-left-out-boundaries = { $count ->
    [one] Un contur
    [few] { $count } contururi
   *[other] { $count } de contururi
}
home-mindmap-left-out-hyperlinks = { $count ->
    [one] Un link la o pagină web sau la un fișier
    [few] { $count } linkuri la pagini web sau fișiere
   *[other] { $count } de linkuri la pagini web sau fișiere
}
home-mindmap-left-out-icons = { $count ->
    [one] O pictogramă sau un marcaj pe care Glaukopis nu îl cunoaște
    [few] { $count } pictograme sau marcaje pe care Glaukopis nu le cunoaște
   *[other] { $count } de pictograme sau marcaje pe care Glaukopis nu le cunoaște
}
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = { $count ->
    [one] Un atribut în afară de Kind, Time și Left out
    [few] { $count } atribute în afară de Kind, Time și Left out
   *[other] { $count } de atribute în afară de Kind, Time și Left out
}
home-mindmap-left-out-labels = { $count ->
    [one] O etichetă de după prima, care a devenit partea
    [few] { $count } etichete de după prima, care a devenit partea
   *[other] { $count } de etichete de după prima, care a devenit partea
}
home-mindmap-left-out-times = { $count ->
    [one] Un timp care nu s-a putut citi
    [few] { $count } timpuri care nu s-au putut citi
   *[other] { $count } de timpuri care nu s-au putut citi
}
home-mindmap-left-out-associations = { $count ->
    [one] O asociere cu un subiect care nu este acolo
    [few] { $count } asocieri cu subiecte care nu sunt acolo
   *[other] { $count } de asocieri cu subiecte care nu sunt acolo
}
home-mindmap-left-out-references = { $count ->
    [one] O trimitere la o imagine, un tabel sau o parte, care nu are la ce să arate acolo
    [few] { $count } trimiteri la imagini, tabele sau părți, care nu au la ce să arate acolo
   *[other] { $count } de trimiteri la imagini, tabele sau părți, care nu au la ce să arate acolo
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Favorite
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = Ordonează
home-sort-name = După nume
home-sort-changed = După data modificării
home-sort-a-z = De la A la Z
home-sort-z-a = De la Z la A
home-sort-newest = Cele mai noi întâi
home-sort-oldest = Cele mai vechi întâi
home-favourite-add = Adaugă la favorite
home-favourite-remove = Scoate din favorite

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = Fereastră nouă
home-open-window = Deschide într-o fereastră nouă

## A document, or elements of one, dropped on the row of another document or of one of its elements

# Asked before a whole document is moved into another. $name is the document dragged, $into the document it was dropped in.
home-into-title = Mutați „{ $name }” în „{ $into }”?
home-into-message = Devine un element acolo, cu tot ce stă sub el, și nu mai este un document de sine stătător. Documentul merge în coș, de unde poate fi readus.
home-into-confirm = Mută
# Said where a shared document was dragged into another: it is not moved.
home-into-shared-title = „{ $name }” nu se poate muta în alt document
home-into-shared-message = Este partajat, și alții scriu în el. Țineți apăsat Ctrl în timp ce trageți, ca să-l copiați.
# Said after it was done, with Undo. $name is a document or an element, $into a document.
home-moved-into = „{ $name }” a fost mutat în „{ $into }”
home-copied-into = „{ $name }” a fost copiat în „{ $into }”
home-moved-many-into = { $count ->
    [one] { $count } element a fost mutat în „{ $into }”
    [few] { $count } elemente au fost mutate în „{ $into }”
   *[other] { $count } de elemente au fost mutate în „{ $into }”
}
home-copied-many-into = { $count ->
    [one] { $count } element a fost copiat în „{ $into }”
    [few] { $count } elemente au fost copiate în „{ $into }”
   *[other] { $count } de elemente au fost copiate în „{ $into }”
}

## The Inbox: the folder that is always there, in which what comes from outside is put as documents

home-inbox = Primite
# In the menu of the Inbox and of each folder in it, ticked on the one that receives what comes from outside.
home-receive-here = Primește aici
# On the row of the folder that receives.
home-receives = Primește
# Said after elements were dropped on a folder, with Undo: each is a document of its own there.
home-document-of = „{ $name }” este acum un document în { $folder }
home-documents-of = { $count ->
    [one] S-a făcut { $count } document în { $folder }
    [few] S-au făcut { $count } documente în { $folder }
   *[other] S-au făcut { $count } de documente în { $folder }
}
# In the menu of a folder: files of this computer are made documents in it, text and images; any other file goes to Files.
home-add-files = Adaugă fișiere…
# The title of the system's dialog in which the files are chosen.
home-add-files-title = Adaugă fișiere
# In the menu of the Inbox: the notes of another program, each made a document.
home-import-notes = Importă note…
