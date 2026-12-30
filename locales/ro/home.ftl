# The documents: the list of them, and what is done with them.

home-join = Alătură-te unui proiect partajat
home-from-document = Un proiect dintr-un document…
home-new = Proiect nou

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Mai mult
home-search = Găsește un proiect
home-search-none = Niciun proiect nu are acest nume.
home-list-none = Nu există proiecte.

## Folders of documents

home-new-folder = Dosar nou
home-folder-rename-title = Redenumește dosarul
home-folder-name-placeholder = Ce cuprinde dosarul
home-folder-name-missing = Dați dosarului un nume.
home-menu-move = Mută în dosar
home-menu-out = Afară din dosare
home-folder-delete-title = Ștergeți dosarul „{ $name }”?
home-folder-delete-message = Dosarele și proiectele din el se păstrează: urcă acolo unde era dosarul.
home-folder-delete-confirm = Șterge dosarul
home-folder-failed = Asta nu s-a putut face cu dosarul
home-moved-to = „{ $name }” a fost mutat în { $folder }
home-moved-out = „{ $name }” nu mai este în niciun dosar
home-move-failed = Proiectul nu s-a putut muta

## The pane at the left, which shows one of three lists

## The owl map: the documents drawn around the owl, the folders as plain labels

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = O hartă a proiectelor…
home-map-title = O hartă a proiectelor
home-map-about = Un proiect nou, cu o singură hartă: dosarele ca elemente, iar sub fiecare dosar proiectele din el.
home-map-name-default = Proiecte
home-map-what = Ce cuprinde harta
home-map-names = Numai numele
home-map-names-hint = Un element pentru fiecare proiect, cu descrierea lui ca text.
home-map-everything = Cu tot ce este în ele
home-map-everything-hint = Sub fiecare proiect hărțile lui, iar sub fiecare hartă toate elementele ei, cu numele și textele lor.
home-map-note = Citările își păstrează referințele. O trimitere la o figură sau la o parte nu arată spre nimic în proiectul nou, iar comentariile rămân în urmă.
home-map-reading = Se citește „{ $name }”…
home-map-working = Se face harta…
home-map-make = Fă harta
home-map-failed = Harta proiectelor nu s-a putut face

## When there are none yet

home-welcome = Bun venit la Glaukopis
home-begin = Începeți un proiect

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Mai mult pentru { $name }
home-deleted-projects = { $count ->
    [one] { $count } proiect șters
    [few] { $count } proiecte șterse
   *[other] { $count } de proiecte șterse
}

## The menu of a document

home-menu-rename = Redenumește…
home-menu-duplicate = Dublează…
home-menu-history = Versiuni anterioare…

## Naming a document

home-rename-title = Redenumește proiectul
home-duplicate-title = Dublează proiectul
home-name = Nume
home-name-placeholder = Titlul de lucru al cărții sau al articolului
home-name-missing = Dați proiectului un nume.
home-create = Creează
home-duplicate = Dublează
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, copie
home-failed = Nu a mers.

## Deleting a document

home-delete-title = Ștergeți „{ $name }”?
home-delete-message = Proiectul se mută în coșul lui Glaukopis, de unde poate fi readus. Referințele dumneavoastră nu sunt atinse.
home-delete-owner = Proiectul se mută în coșul lui Glaukopis, de unde poate fi readus. Rămâne pe server și la cei cu care îl partajați; ca să-l luați de pe server, deschideți-l și opriți mai întâi partajarea.
home-delete-member = Proiectul se mută în coșul lui Glaukopis, de unde poate fi readus. Ceilalți îl păstrează pe al lor.
home-delete-confirm = Șterge proiectul
home-deleted = „{ $name }” a fost mutat în coș
home-delete-failed = Proiectul nu s-a putut șterge

## The trash

home-trash-title = Proiecte șterse
home-trash-none = Nu este niciunul.
home-deleted-ago = Șters { $ago }
home-restore = Readu
home-restored = „{ $name }” este din nou printre proiecte
home-restore-failed = Proiectul nu s-a putut readuce
home-purge = Scoate pentru totdeauna
home-purge-title = Scoateți „{ $name }” pentru totdeauna?
home-purge-message = Ce cuprinde proiectul nu mai poate fi readus după aceasta. Referințele dumneavoastră nu sunt atinse.
home-purge-failed = Proiectul nu s-a putut scoate

## Earlier versions of a document

home-history-title = Versiuni anterioare
home-history-about = Ale lui „{ $name }”. O versiune se deschide ca proiect de sine stătător; acesta rămâne cum este.
home-history-none = Nu s-a păstrat încă niciuna. O versiune se păstrează din când în când în timp ce lucrați: des pentru ce este recent, mai rar pentru ce este vechi.
home-history-open = Deschide o copie
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, la { $day }
home-history-unread = Versiunile anterioare nu s-au putut citi
home-history-open-failed = Acea versiune nu s-a putut deschide

## A document as one file

## A document as Org: its readable copy in a folder, and a new document made of an Org file

## Changes of the home undone and done again

## What a change of the home says, with a way back

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

## A document, or elements of one, dropped on the row of another document or of one of its elements

## The Inbox: the folder that is always there, in which what comes from outside is put as documents
