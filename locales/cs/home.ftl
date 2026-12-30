# The documents: the list of them, and what is done with them.

home-join = Připojit se ke sdílenému dokumentu
home-from-document = Importovat dokument…
home-new = Nový dokument

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = Další
home-search = Najít dokument
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = Hledat v
home-search-last = Hledat v posledním dokumentu
home-search-none = Žádný dokument se tak nejmenuje.
home-list-none = Nejsou žádné dokumenty.

## Folders of documents

home-new-folder = Nová složka
home-folder-rename-title = Přejmenovat složku
home-folder-name-placeholder = Název složky
home-folder-name-missing = Dejte složce název.
home-menu-move = Přesunout do složky
home-menu-out = Mimo složky
home-folder-open-at-start = Při spuštění rozbalená
home-folder-delete-title = Smazat složku „{ $name }“?
home-folder-delete-message = Složky a dokumenty v ní zůstanou: přesunou se o úroveň výš, tam, kde byla složka.
home-folder-delete-confirm = Smazat složku
home-folder-failed = To se se složkou nepodařilo
home-moved-to = „{ $name }“ byl přesunut do složky „{ $folder }“
home-moved-out = „{ $name }“ teď není v žádné složce
home-move-failed = Dokument nelze přesunout

## The pane at the left, which shows one of three lists

home-lists = Dokumenty, záznamy a soubory
home-list-documents = Dokumenty
home-list-references = Záznamy
home-list-files = Soubory
home-pane = Seznam dokumentů
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = Seznam
home-pane-between = Mezi seznamem a zobrazením
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = Teď je otevřený
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = Otevřít vedle
home-enter-beside = Vstoupit vedle
home-enter = Vstoupit
home-open = Otevřít
home-close = Zavřít
home-new-menu = Nový dokument či složka, připojit se nebo otevřít
home-start-recent = Naposledy otevřené
home-fold = Sbalit
home-unfold = Rozbalit
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = Nelze ho přečíst
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = Zatím v něm nic není

## The owl map: the documents drawn around the owl, the folders as plain labels

# The button that shows all of the map at once.
# On a folder of the map: its documents are hidden, or shown.
# The map itself, as a list read aloud.
# The corner of a card that opens the document, and of a folder that shows it at the centre of the map.
# The corner of the folder at the centre: up to what holds it.
# The menus of the map and of a folder on it: a new one made here, its name written in place.
home-owl-new-project = Nový dokument zde
home-owl-new-folder = Nová složka zde

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = Dokument ze všech dokumentů…
home-map-title = Dokument ze všech dokumentů
home-map-about = Nový dokument: složky jako prvky a pod každou složkou dokumenty v ní.
home-map-name-default = Dokumenty
home-map-what = Co dokument obsahuje
home-map-names = Jen názvy
home-map-names-hint = Prvek pro každý dokument, s jeho popisem jako textem.
home-map-everything = Se vším, co je v nich
home-map-everything-hint = Pod každým dokumentem všechny jeho prvky, s názvy a texty.
home-map-note = Citace si ponechají své záznamy. Křížový odkaz na obrázek, tabulku nebo součást v novém dokumentu nemíří na nic a komentáře zůstanou, kde byly.
home-map-reading = Čte se „{ $name }“…
home-map-working = Vytváří se dokument…
home-map-make = Vytvořit dokument
home-map-failed = Dokument nelze vytvořit

## When there are none yet

home-welcome = Vítejte v Glaukopis
home-welcome-text = Program pro psaní, který vychází z myšlenek
home-begin = Začít dokument

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = Další pro { $name }
home-deleted-projects = { $count ->
    [one] { $count } smazaný dokument
    [few] { $count } smazané dokumenty
   *[other] { $count } smazaných dokumentů
}

## The menu of a document

home-menu-rename = Přejmenovat…
home-menu-duplicate = Duplikovat…
home-menu-history = Dřívější verze…
home-menu-save-file = Exportovat jako soubor…
home-menu-save-org = Exportovat jako Org…

## Naming a document

home-rename-title = Přejmenovat dokument
home-duplicate-title = Duplikovat dokument
home-name = Název
home-name-placeholder = Název
home-name-missing = Dejte dokumentu název.
home-create = Vytvořit
home-duplicate = Duplikovat
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }, kopie
home-failed = To se nepodařilo.

## Deleting a document

home-delete-title = Smazat „{ $name }“?
home-delete-message = Dokument se přesune do koše Glaukopis, odkud ho lze vrátit. Vašich záznamů se to nedotkne.
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = Dokument se přesune do koše Glaukopis ve vašich počítačích, odkud ho lze vrátit.
home-delete-owner = Dokument se přesune do koše Glaukopis, odkud ho lze vrátit. Zůstane na serveru a u těch, s nimiž ho sdílíte; chcete-li ho ze serveru odebrat, nejprve ho otevřete a ukončete sdílení.
home-delete-member = Dokument se přesune do koše Glaukopis, odkud ho lze vrátit. Ostatní si své ponechají.
home-delete-confirm = Smazat dokument
home-deleted = „{ $name }“ byl přesunut do koše
home-delete-failed = Dokument nelze smazat

## The trash

home-trash-title = Smazané dokumenty
home-trash-none = Žádné nejsou.
home-deleted-ago = Smazáno { $ago }
home-restore = Vrátit
home-restored = „{ $name }“ je zpět mezi dokumenty
home-restore-failed = Dokument nelze vrátit
home-purge = Odstranit nadobro
home-purge-title = Odstranit „{ $name }“ nadobro?
home-purge-message = Co dokument obsahuje, už potom nebude možné vrátit. Vašich záznamů se to nedotkne.
home-purge-failed = Dokument nelze odstranit

## Earlier versions of a document

home-history-title = Dřívější verze
home-history-about = Dokumentu „{ $name }“. Verze se otevře jako samostatný dokument; tento zůstane, jak je.
home-history-none = Zatím není žádná uchována. Verze se při práci čas od času uchovává: hustě pro nedávné, řidčeji pro staré.
home-history-open = Otevřít kopii
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }, ke dni { $day }
home-history-unread = Dřívější verze nelze přečíst
home-history-open-failed = Tuto verzi nelze otevřít

## A document as one file

home-file-open = Importovat soubor Glaukopis…
home-file-open-title = Importovat soubor Glaukopis
# The kind of file, in the dialog that asks for one.
home-file-filter = Dokument Glaukopis
home-file-save-title = Exportovat dokument jako soubor
home-file-saved = „{ $name }“ byl exportován jako soubor
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = Exportovat „{ $name }“
home-whence = Včetně zdrojů a metadat
home-whence-export = Exportovat
home-file-save-failed = Dokument nelze exportovat jako soubor
home-file-open-failed = Soubor dokumentu nelze importovat
home-file-opened = Ze souboru byl vytvořen dokument „{ $name }“
home-file-opened-added = Ze souboru byl vytvořen dokument „{ $name }“. K vašim záznamům { $count ->
    [one] bylo přidáno jedno dílo
    [few] byla přidána { $count } díla
   *[other] bylo přidáno { $count } děl
}.
home-file-problems = { $count ->
    [one] Jedno dílo nelze zařadit mezi vaše záznamy. Cituje se, jak bylo v souboru.
    [few] { $count } díla nelze zařadit mezi vaše záznamy. Citují se, jak byla v souboru.
   *[other] { $count } děl nelze zařadit mezi vaše záznamy. Citují se, jak byla v souboru.
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = Citovaná díla
home-file-references-about = Než vznikne dokument „{ $name }“: tato díla mezi svými záznamy máte, ale ne taková, jaká jsou v souboru.
home-file-in-file = V souboru
home-file-same-id = Liší se od vašeho záznamu
home-file-merged = Mezi vašimi záznamy, sloučeno s tímto
home-file-what-to-do = Akce
home-file-keep-library = Ponechat vaše
home-file-take-file = Převzít ze souboru
home-file-keep-both = Ponechat obě
home-file-cite-library = Citovat vaše
home-file-add-another = Přidat ze souboru jako další dílo
home-file-same = { $count ->
    [one] Jedno dílo je mezi vašimi záznamy stejné jako v souboru.
    [few] { $count } díla jsou mezi vašimi záznamy stejná jako v souboru.
   *[other] { $count } děl je mezi vašimi záznamy stejných jako v souboru.
}
home-file-added = { $count ->
    [one] Jedno dílo mezi vašimi záznamy není a přidá se k nim.
    [few] { $count } díla mezi vašimi záznamy nejsou a přidají se k nim.
   *[other] { $count } děl mezi vašimi záznamy není a přidá se k nim.
}
home-file-make = Vytvořit dokument

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Importovat soubor Org…
home-org-open-title = Importovat soubor Org
# The kind of file, in the dialog that asks for one.
home-org-filter = Soubor Org
home-org-open-failed = Soubor Org nelze importovat
# Said after an Org file was imported that cites works by keys that none of the references has.
home-org-loose = { $count ->
    [one] Má jednu nepřiřazenou citaci.
    [few] Má { $count } nepřiřazené citace.
   *[other] Má { $count } nepřiřazených citací.
}
home-org-save-title = Vyberte složku, do níž se má dokument exportovat jako Org
# Asked where the folder has files of the same names; $files: project.org, references.bib.
home-org-replace-title = Nahradit { $files }?
home-org-replace-message = Ve složce už to je a dosavadní obsah se ztratí.
home-org-replace = Nahradit
home-org-saved = „{ $name }“ byl exportován jako Org
home-org-save-failed = Dokument nelze exportovat jako Org

## Changes of the home undone and done again
home-redo = Znovu
# What was undone, as the message of the change said it.
home-undone = Vráceno zpět: { $what }
home-undo-failed = To nelze vrátit zpět

## What a change of the home says, with a way back
home-renamed = „{ $old }“ se teď jmenuje „{ $name }“
home-project-made = Dokument „{ $name }“ byl vytvořen
home-folder-made = Složka „{ $name }“ byla vytvořena
home-moved-many-to = { $count ->
    [one] { $count } položka byla přesunuta do složky „{ $folder }“
    [few] { $count } položky byly přesunuty do složky „{ $folder }“
   *[other] { $count } položek bylo přesunuto do složky „{ $folder }“
}
home-moved-many-out = { $count ->
    [one] { $count } položka teď není v žádné složce
    [few] { $count } položky teď nejsou v žádné složce
   *[other] { $count } položek teď není v žádné složce
}
home-folder-deleted = Složka „{ $name }“ byla smazána; co v ní bylo, je o úroveň výš
home-deleted-many = { $count ->
    [one] { $count } položka byla smazána
    [few] { $count } položky byly smazány
   *[other] { $count } položek bylo smazáno
}
home-not-in-trash = Dokument už v koši není.
home-folders-delete-title = { $count ->
    [one] Smazat { $count } složku?
    [few] Smazat { $count } složky?
   *[other] Smazat { $count } složek?
}
home-folders-delete-message = Složky a dokumenty v nich zůstanou: přesunou se o úroveň výš, tam, kde byly složky.
home-folders-delete-confirm = Smazat složky
home-delete-many-title = { $count ->
    [one] Smazat { $count } dokument?
    [few] Smazat { $count } dokumenty?
   *[other] Smazat { $count } dokumentů?
}
home-delete-many-message = Dokumenty se přesunou do koše Glaukopis, odkud je lze vrátit. Vašich záznamů se to nedotkne.
home-delete-many-message-phone = Dokumenty se přesunou do koše Glaukopis ve vašich počítačích, odkud je lze vrátit.
home-delete-many-shared = Dokumenty se přesunou do koše Glaukopis, odkud je lze vrátit. Ty, které sdílíte, zůstanou na serveru a u ostatních.
home-delete-many-confirm = Smazat dokumenty

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = Sdílet…

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = Importovat myšlenkovou mapu…
home-mindmap-open-title = Importovat myšlenkovou mapu
home-mindmap-filter = Myšlenková mapa (Freeplane, FreeMind, XMind)
home-mindmap-open-failed = Myšlenkovou mapu nelze importovat
home-menu-save-mindmap = Exportovat jako myšlenkovou mapu…
home-mindmap-save-title = Exportovat dokument jako myšlenkovou mapu
home-mindmap-filter-freeplane = Freeplane a FreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = „{ $name }“ byl exportován jako myšlenková mapa
home-mindmap-save-failed = Dokument nelze exportovat jako myšlenkovou mapu
home-mindmap-not-a-map = „{ $name }“ není myšlenková mapa Freeplane, FreeMind ani XMind.
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = Něco z toho, co myšlenková mapa obsahuje, nemá v dokumentu místo a bylo vynecháno:
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = Něco z toho, co dokument obsahuje, nemá v myšlenkové mapě místo a bylo vynecháno:
home-mindmap-left-out-images = { $count ->
    [one] Jeden obrázek
    [few] { $count } obrázky
   *[other] { $count } obrázků
}
home-mindmap-left-out-pictures = { $count ->
    [one] Jeden obrázek v textu; jeho popisek zůstal
    [few] { $count } obrázky v textech; jejich popisky zůstaly
   *[other] { $count } obrázků v textech; jejich popisky zůstaly
}
home-mindmap-left-out-clouds = { $count ->
    [one] Jeden oblak
    [few] { $count } oblaky
   *[other] { $count } oblaků
}
home-mindmap-left-out-summaries = { $count ->
    [one] Jedno shrnutí
    [few] { $count } shrnutí
   *[other] { $count } shrnutí
}
home-mindmap-left-out-boundaries = { $count ->
    [one] Jedno ohraničení
    [few] { $count } ohraničení
   *[other] { $count } ohraničení
}
home-mindmap-left-out-hyperlinks = { $count ->
    [one] Jeden odkaz na webovou stránku nebo soubor
    [few] { $count } odkazy na webové stránky nebo soubory
   *[other] { $count } odkazů na webové stránky nebo soubory
}
home-mindmap-left-out-icons = { $count ->
    [one] Jedna ikona nebo značka, kterou Glaukopis nezná
    [few] { $count } ikony nebo značky, které Glaukopis nezná
   *[other] { $count } ikon nebo značek, které Glaukopis nezná
}
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = { $count ->
    [one] Jeden atribut jiný než Kind, Time a Left out
    [few] { $count } atributy jiné než Kind, Time a Left out
   *[other] { $count } atributů jiných než Kind, Time a Left out
}
home-mindmap-left-out-labels = { $count ->
    [one] Jeden štítek po prvním, z něhož se stala součást
    [few] { $count } štítky po prvním, z něhož se stala součást
   *[other] { $count } štítků po prvním, z něhož se stala součást
}
home-mindmap-left-out-times = { $count ->
    [one] Jeden čas, který nelze přečíst
    [few] { $count } časy, které nelze přečíst
   *[other] { $count } časů, které nelze přečíst
}
home-mindmap-left-out-associations = { $count ->
    [one] Jedno spojení s tématem, které tam není
    [few] { $count } spojení s tématy, která tam nejsou
   *[other] { $count } spojení s tématy, která tam nejsou
}
home-mindmap-left-out-references = { $count ->
    [one] Jeden odkaz na obrázek, tabulku nebo součást, který tam nemá na co mířit
    [few] { $count } odkazy na obrázky, tabulky nebo součásti, které tam nemají na co mířit
   *[other] { $count } odkazů na obrázky, tabulky nebo součásti, které tam nemají na co mířit
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = Oblíbené
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = Řadit
home-sort-name = Podle názvu
home-sort-changed = Podle data změny
home-sort-a-z = Od A do Z
home-sort-z-a = Od Z do A
home-sort-newest = Od nejnovějších
home-sort-oldest = Od nejstarších
home-favourite-add = Přidat k oblíbeným
home-favourite-remove = Odebrat z oblíbených

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = Nové okno
home-open-window = Otevřít v novém okně

## A document, or elements of one, dropped on the row of another document or of one of its elements

# Asked before a whole document is moved into another. $name is the document dragged, $into the document it was dropped in.
home-into-title = Přesunout „{ $name }“ do dokumentu „{ $into }“?
home-into-message = Stane se tam prvkem se vším, co je pod ním, a samostatným dokumentem už nebude. Dokument se přesune do koše, odkud ho lze vrátit.
home-into-confirm = Přesunout
# Said where a shared document was dragged into another: it is not moved.
home-into-shared-title = „{ $name }“ nelze přesunout do jiného dokumentu
home-into-shared-message = Je sdílený a píší v něm i ostatní. Chcete-li ho zkopírovat, držte při přetahování Ctrl.
# Said after it was done, with Undo. $name is a document or an element, $into a document.
home-moved-into = „{ $name }“ přesunuto do dokumentu „{ $into }“
home-copied-into = „{ $name }“ zkopírováno do dokumentu „{ $into }“
home-moved-many-into = { $count ->
    [one] { $count } prvek byl přesunut do dokumentu „{ $into }“
    [few] { $count } prvky byly přesunuty do dokumentu „{ $into }“
   *[other] { $count } prvků bylo přesunuto do dokumentu „{ $into }“
}
home-copied-many-into = { $count ->
    [one] { $count } prvek byl zkopírován do dokumentu „{ $into }“
    [few] { $count } prvky byly zkopírovány do dokumentu „{ $into }“
   *[other] { $count } prvků bylo zkopírováno do dokumentu „{ $into }“
}

## The Inbox: the folder that is always there, in which what comes from outside is put as documents

home-inbox = Příchozí
# In the menu of the Inbox and of each folder in it, ticked on the one that receives what comes from outside.
home-receive-here = Přijímat zde
# On the row of the folder that receives.
home-receives = Přijímá
# Said after elements were dropped on a folder, with Undo: each is a document of its own there.
home-document-of = „{ $name }“ je teď dokument ve složce „{ $folder }“
home-documents-of = { $count ->
    [one] Ve složce „{ $folder }“ byl vytvořen { $count } dokument
    [few] Ve složce „{ $folder }“ byly vytvořeny { $count } dokumenty
   *[other] Ve složce „{ $folder }“ bylo vytvořeno { $count } dokumentů
}
# In the menu of a folder: files of this computer are made documents in it, text and images; any other file goes to Files.
home-add-files = Přidat soubory…
# The title of the system's dialog in which the files are chosen.
home-add-files-title = Přidat soubory
# In the menu of the Inbox: the notes of another program, each made a document.
home-import-notes = Importovat poznámky…
