# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = Dokumenty nelze přečíst

## The view of a document

project-open-failed = Dokument nelze otevřít
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = Dokument nelze otevřít.
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = Tento dokument byl zapsán novější verzí Glaukopis. Chcete-li ho otevřít, aktualizujte Glaukopis.
# Said where a document has images or tables with captions as an earlier version wrote them.
project-earlier = Tento dokument je v podobě, jakou zapsala dřívější verze Glaukopis, a nebyl převeden, takže ho nelze otevřít. Nic se v něm nemění.
# The same on a phone, which converts nothing.
project-earlier-phone = Tento dokument byl zapsán dřívější verzí Glaukopis. Nejprve ho otevřete v počítači.
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = Dokumenty z dřívější verze
project-shaping-message = { $count ->
    [one] Jeden dokument vznikl v dřívější verzi Glaukopis. Teď se převede do této verze a v dosavadní podobě se uchová mezi svými dřívějšími verzemi.
    [few] { $count } dokumenty vznikly v dřívější verzi Glaukopis. Teď se převedou do této verze a každý se v dosavadní podobě uchová mezi svými dřívějšími verzemi.
   *[other] { $count } dokumentů vzniklo v dřívější verzi Glaukopis. Teď se převedou do této verze a každý se v dosavadní podobě uchová mezi svými dřívějšími verzemi.
}
project-shaping-convert = Převést
project-shaping-quit = Ukončit
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = Procházejí se dokumenty
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = Převádějí se dokumenty: { $done } z { $count }
# Said in the otherwise empty window before the documents are converted, where the writer has more computers that are synchronized: what they have sent is fetched first. Beside it stands "Convert without waiting".
project-shaping-waiting = Čeká se na vaše ostatní počítače, aby se nevynechalo nic, co odeslaly
# Said after the converting, over a list of the names of the documents that could not be converted. "Try again" and "Go on" are the two buttons.
project-shaping-failed-title = { $count ->
    [one] Jeden dokument nelze převést
    [few] { $count } dokumenty nelze převést
   *[other] { $count } dokumentů nelze převést
}
project-shaping-failed-message = { $count ->
    [one] Zůstal, jak byl, a převod se zkusí znovu, až ho otevřete.
    [few] Zůstaly, jak byly, a u každého se převod zkusí znovu, až ho otevřete.
   *[other] Zůstaly, jak byly, a u každého se převod zkusí znovu, až ho otevřete.
}
project-shaping-go-on = Pokračovat
project-fetching = Stahuje se dokument
project-fetching-on-the-way = Je na cestě ze serveru.
project-not-saved = Neuloženo
# Said where a document that is shown no longer cannot be written to the disk.
project-kept-open = Poslední změny v dokumentu „{ $name }“ nelze uložit. Zůstane otevřený, dokud uloženy nebudou.
project-redo = Znovu
project-view-this = Zobrazení tohoto dokumentu
project-diagram = Diagram
project-text = Text
project-one-at-a-time = Po jedné
project-side-by-side = Rozdělené zobrazení
# The menu of the Split view button: what the second side shows.
project-beside-this = Tento prvek, jako diagram a text
project-beside-element = Jiný prvek…
project-beside-project = Jiný dokument…
project-beside-element-title = Vedle: vyberte prvek
project-beside-show = Zobrazit vedle
project-beside-title = Vedle: vyberte dokument
project-close-side = Zavřít zobrazení
project-references = Záznamy
project-pictures = Obrázky
project-side-tabs = Co panel dokumentu ukazuje
project-between-maps = Mezi oběma podokny
project-between-pictures = Mezi podokny a obrázky
project-between-references = Mezi podokny a panelem dokumentu

## When the sharing ends from the other side

project-unshared = Dokument už není sdílen
project-unshared-this = Tento dokument už není sdílen
project-left-out = Už nejste mezi spolupracovníky
project-unshared-unfetched = Nebyl stažen, takže z něj v tomto počítači nic není.
project-unshared-not-removed = Dokument nebyl stažen a nelze ho odebrat ze seznamu dokumentů
project-unshared-kept = Ten, kdo ho sdílel, ho ze serveru odebral. Dokument si ponecháte, jak je teď, a můžete na něm dál pracovat sami.
project-left-out-kept = Dokument si ponecháte, jak je teď, a můžete na něm dál pracovat sami. Co ostatní napíší potom, se k vám nedostane.
project-understood = Rozumím

## Files dropped on the document

project-drop-picture = Přetáhněte obrázek na prvek, k němuž patří
project-cited-in = { $count ->
    [one] Záznam je citován v „{ $name }“
    [few] { $count } záznamy jsou citovány v „{ $name }“
   *[other] { $count } záznamů je citováno v „{ $name }“
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [one] Záznam je citován v „prvku“
    [few] { $count } záznamy jsou citovány v „prvku“
   *[other] { $count } záznamů je citováno v „prvku“
}

## The bar over a document: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = Bez názvu
project-where = Kde jste
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = Nahoru do „{ $name }“ · Alt+Shift+Nahoru
# Up to the element over the one in view: the arrow before the path over a side, the item in the menu of the element in view, and the small round button by it in the diagram.
project-leave-map = Nahoru do „{ $name }“
# The owl before the name of the document itself, in the first pane: up to all the documents.
# The sign of a document, read aloud, where it is shared.
project-badge-shared = { $name }, sdílíte vy
project-badge-joined = { $name }, jste připojeni
# Said over the other pane while elements of one document are dragged over it.
project-copy-to-project = Kopírovat do dokumentu „{ $name }“
project-move-to-project = Přesunout do dokumentu „{ $name }“
project-document-into = Načíst do něj soubor…
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = Odkud pochází…
project-from-title = Odkud pochází „{ $name }“
project-copied-to = Zkopírováno do „{ $name }“
project-moved-to = Přesunuto do „{ $name }“
project-other-projects = Jiné dokumenty
project-send-failed = Do dokumentu „{ $project }“ nelze zapsat. Zde se nic nezměnilo.
project-send-no-element = Prvek už v onom dokumentu není.

## What is done to elements, in the diagram and in the text

project-write-text = Psát jeho text
project-associate = Spojit s…
project-leave-out = Netiskne se
# Of an element that is in no running text, and is printed where a box on the pages shows it: in its menu, and where it stands.
project-only-in-boxes = Jen v rámečcích
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = Název jako nadpis
project-printed-usual = Podle dokumentu
project-printed-yes = Zobrazit
project-printed-no = Nezobrazit
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = Sázet jako
# Of the top of a project: a part is put in under it.
project-insert-part = Součást
project-set-as-stands = Podle místa ve stromu
project-set-as-levels = Úrovně
project-set-as-others = Jiné součásti
project-set-as-more = Další…
project-set-as-own = Vlastní součást…
project-set-as-own-title = Vlastní součást
project-set-as-own-called = Název
project-set-as-own-create = Vytvořit
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = Číslo
project-number-usual = Podle dokumentu
project-number-yes = S číslem
project-number-no = Bez čísla
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = Kopírovat do
project-cut = Vyjmout
project-join = Sloučit
project-joined = { $count ->
    [one] { $count } prvek sloučen
    [few] { $count } prvky sloučeny
   *[other] { $count } prvků sloučeno
}
project-cut-not-removed = Vyjmuté bylo vloženo, ale z dokumentu, z něhož pochází, je nelze odebrat
project-copy = Kopírovat
# Pasting what was copied under the element the menu is of.
project-paste-under = Vložit pod něj
project-move-to = Přesunout do
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
project-choose-where = Vybrat kam…
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [one] Kam kopírovat „{ $name }“
    [few] Kam kopírovat { $count } prvky
   *[other] Kam kopírovat { $count } prvků
}
project-pick-move-title = { $count ->
    [one] Kam přesunout „{ $name }“
    [few] Kam přesunout { $count } prvky
   *[other] Kam přesunout { $count } prvků
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = Kopírovat sem
project-pick-move = Přesunout sem
project-pick-find = Najít prvek podle názvu
project-pick-none = Žádný prvek se tak nejmenuje
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = Prvek nelze vložit do sebe ani do toho, co je pod ním
project-tidy-branch = Uspořádat tuto větev
project-place-automatically = Umístit automaticky
project-itself-stays = Sám dokument zůstane
project-itself-stays-detail = Dokument smažte ze seznamu.
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] „{ $name }“ byl smazán
    [one] „{ $name }“ byl smazán s { $under } prvkem pod ním
    [few] „{ $name }“ byl smazán se { $under } prvky pod ním
   *[other] „{ $name }“ byl smazán s { $under } prvky pod ním
}
project-deleted-many = { $count ->
    [one] { $count } prvek smazán
    [few] { $count } prvky smazány
   *[other] { $count } prvků smazáno
}

project-delete-busy-title = Někdo tu píše
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $names } { $count ->
    [one] právě pracuje
    [few] právě pracují
   *[other] právě pracují
} v tom, co by bylo smazáno. Co se tam teď píše, by se s tím ztratilo a nešlo by to vrátit.
project-delete-busy-confirm = Přesto smazat

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = Prvek
project-name-placeholder = Název
project-write-here = Pište sem. Citovat lze napsáním @.
project-words = { $count ->
    [one] { $count } slovo
    [few] { $count } slova
   *[other] { $count } slov
}
project-read-on = Dvojklikem čtěte dál
project-left-out-of-document = Netiskne se

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = Citované
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = Použité
# The second choice of both lists.
project-all = Vše
project-nothing-found = Nic nenalezeno
project-edit-reference = Upravit záznam…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = Přidat záznamy
project-which-references = Které záznamy
project-search-references = Hledat záznamy
project-library-empty = Zatím žádné záznamy
project-library-empty-hint = Přidejte záznam, nebo importujte ty, které máte.
project-no-references = Zatím žádné záznamy
project-no-references-hint = Co při psaní citujete, je uvedeno zde. Chcete-li citovat, zvolte Citovat nad textem, nebo napište @.
project-cited-in-heading = Citován v
project-not-cited = V tomto dokumentu není citován.
project-references-drag = Přetáhněte záznam do textu, abyste ho tam citovali, nebo na prvek, abyste ho citovali na konci jeho textu.
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
    [one] { $count } v tomto dokumentu není mezi vašimi záznamy.
    [few] { $count } v tomto dokumentu nejsou mezi vašimi záznamy.
   *[other] { $count } v tomto dokumentu není mezi vašimi záznamy.
}
project-open-picture = Otevřít…
project-put-into-text = Vložit do textu
project-add-pictures = Přidat obrázky ze souborů
project-which-pictures = Které obrázky
project-search-pictures = Hledat obrázky
project-a-picture = Obrázek
project-not-on-computer = Není v tomto počítači
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = Bez popisu
project-no-pictures = Zatím žádné obrázky
project-no-pictures-hint = Zde jsou uvedeny obrázky z textů dokumentu. Všechny obrázky mezi vašimi soubory jsou pod Vše.
project-pictures-drag = Přetáhněte obrázek do textu, aby se tam vložil, nebo na prvek, aby se vložil na konec jeho textu.
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
    [one] { $count } v tomto dokumentu není v tomto počítači.
    [few] { $count } v tomto dokumentu nejsou v tomto počítači.
   *[other] { $count } v tomto dokumentu není v tomto počítači.
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = { $count ->
    [one] { $count } prvek
    [few] { $count } prvky
   *[other] { $count } prvků
}
# One of the others who work on a shared document is at an element.
project-other-here = { $name } je zde
project-link-placeholder = Slova
project-link-label = Slova spojení
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = Šipka
project-link-arrow-none = Žádná
# An arrow that points at the element named.
project-link-arrow-to = K prvku „{ $name }“
project-link-arrow-both = Oběma směry
project-link-colour = Barva
project-link-colour-none = Žádná

## A copy and its original.
copy-title = Kopie a její originál
copy-from = Zkopírováno z „{ $name }“
copy-original-changed = Originál se od zkopírování, nebo od posledního nahlédnutí, změnil.
copy-original-same = Originál je, jaký byl při zkopírování.
copy-original-unknown = Zda se originál od zkopírování změnil, není známo: kopie vznikla dřív, než se to začalo uchovávat.
copy-original-gone = Originál už není.
copy-how-shown = Níže je přeškrtnuto, co má jen originál, a označeno, co má jen tato kopie.
copy-alike = Jejich názvy a texty jsou shodné. Mohou se lišit v tom, co nejsou slova: v citacích, obrázcích, vyznačení.
copy-only-original = Jen v originálu
copy-only-copy = Jen v této kopii
copy-go = Přejít k originálu
copy-seen = Ponechat tuto kopii, jak je
copy-take = Převzít název a text originálu
copy-changed-mark = Originál se od zkopírování změnil
copy-compare = Porovnat s originálem…
copy-copied-from = Zkopírováno z „{ $name }“
copy-copied-from-changed = Zkopírováno z „{ $name }“, originál se od té doby změnil

## How far the writing of an element has come, as its writer says.
status = Stav
status-idea = Nápad
status-draft = Koncept
status-done = Hotovo
status-none = Bez stavu
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count ->
    [one] { $count } slovo
    [few] { $count } slova
   *[other] { $count } slov
}
status-count-idea = { $count ->
    [one] { $count } nápad
    [few] { $count } nápady
   *[other] { $count } nápadů
}
status-count-draft = { $count ->
    [one] { $count } koncept
    [few] { $count } koncepty
   *[other] { $count } konceptů
}
status-count-done = { $count } hotovo
# The words of the drafts and of what is done, in a document.
status-words-written = { $count ->
    [one] { $count } slovo napsáno
    [few] { $count } slova napsána
   *[other] { $count } slov napsáno
}
status-progress = Postup

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = Další část cesty
project-switch-sides = Prohodit podokna

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = Dokument
project-badge-offline = server není dostupný
project-badge-refused = server nepřijímá poslední změny

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = Tisknout…
project-bar-export = Exportovat…
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = Tisknout jako brožuru…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = Sázejí se stránky…

## Fewer words, stage 2 (agent "chrome")

project-add-child = Přidat podprvek
project-add-sibling = Přidat sousední prvek
project-delete-promote = Smazat a podprvky posunout výš
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = Smazat, ponechat text
project-delete-keep-all = Smazat, ponechat text a podprvky
project-delete-with = Smazat i s podprvky

## A file shown in a side of the window (2026-10-26).

project-show-file = Zobrazit soubor
# Where a work has several files: one item for each, by its name.
project-show-file-named = Zobrazit „{ $name }“
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = Dokument druhého podokna

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = Mezi vašimi soubory nejsou žádné obrázky
project-library-no-images-hint = Přidejte obrázky ze souborů, nebo je přetáhněte do textu.

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = Karty dokumentu
project-beside-surface = Nástěnka

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = Sázet odtud
# In the same menu: what is written in a new box on the pages goes in this element. Checked where it does.
project-new-texts-here = Nové texty sem
# The sign of such an element, in the path, the list and the diagram.
project-the-document = Sází se odtud
