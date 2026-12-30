# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = Soubory
files-all = Všechny soubory
files-file = Soubor
files-unread = Soubory nelze přečíst
files-count = { $count ->
    [one] { $count } soubor
    [few] { $count } soubory
   *[other] { $count } souborů
}
files-shown-of = { $shown } z { $count ->
    [one] { $count } souboru
    [few] { $count } souborů
   *[other] { $count } souborů
}
files-selected-of = Vybráno { $selected } z { $count }
files-selected = { $count ->
    [one] Vybrán { $count } soubor
    [few] Vybrány { $count } soubory
   *[other] Vybráno { $count } souborů
}

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = Typ souboru
files-kind-pdf = PDF
files-kind-picture = Obrázek
files-kind-document = Textový soubor
files-kind-font = Písmo
files-kind-other = Jiný soubor

## Taking in.

files-add = Přidat soubory…
files-add-title = Přidat soubory
files-add-folder = Přidat složku…
files-add-folder-title = Přidat složku
files-more = Další způsoby přidání
files-taking-in = { $count ->
    [one] Přidává se soubor…
    [few] Přidávají se { $count } soubory a složky…
   *[other] Přidává se { $count } souborů a složek…
}
files-taking-in-progress = Přidává se { $done } z { $count }: { $name }
files-taken-in = { $count ->
    [one] Přidán jeden soubor
    [few] Přidány { $count } soubory
   *[other] Přidáno { $count } souborů
}
files-same = { $count ->
    [one] { $count } už tu byl
    [few] { $count } už tu byly
   *[other] { $count } už tu bylo
}
files-folders-made = { $count ->
    [one] vytvořena jedna složka
    [few] vytvořeny { $count } složky
   *[other] vytvořeno { $count } složek
}
files-problems = { $count ->
    [one] jeden nelze přečíst
    [few] { $count } nelze přečíst
   *[other] { $count } nelze přečíst
}
files-taken-none = Nic nebylo přidáno
files-take-in-failed = Soubory nelze přidat

## Empty, searched and filtered.

files-empty = Zatím žádné soubory
files-empty-text = Přidejte soubory nebo složku, nebo je sem přetáhněte. Uchová se každý typ souboru a složka si ponechá složky, které v ní jsou.
files-folder-empty = V této složce nic není
files-folder-empty-text = Přetáhněte sem soubory z počítače nebo z jiné složky.
files-search = Hledat v souborech
files-search-in = Hledat ve složce „{ $name }“
files-search-clear = Vymazat hledání
files-nothing-found = Nic nenalezeno
files-nothing-found-text = Žádný soubor nemá tato slova v názvu ani ve svém záznamu.
files-nothing-passes = Filtrům zde neodpovídá žádný soubor.
files-filters = Filtr
files-filters-on = { $count ->
    [one] Filtr: zapnut jeden
    [few] Filtr: zapnuty { $count }
   *[other] Filtr: zapnuto { $count }
}
files-filter-kind = Typ
files-filter-all = Všechny typy
files-filter-pdf = PDF
files-filter-picture = Obrázky
files-filter-document = Textové soubory
files-filter-font = Písma
files-filter-other = Jiné soubory
files-filter-unassigned = Jen nepřiřazené
files-filter-search-all = Hledat ve všech složkách
# A row of a type over the folders, with no file of it.
files-type-empty = Žádné soubory tohoto typu
files-filter-clear = Zrušit filtry
files-sort = Řadit
files-sort-name = Podle názvu
files-sort-reference = Podle záznamu
files-sort-added = Podle data přidání
files-sort-size = Podle velikosti
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = Od A do Z
files-sort-z-a = Od Z do A
files-sort-newest = Od nejnovějších
files-sort-oldest = Od nejstarších
files-sort-largest = Od největších
files-sort-smallest = Od nejmenších
files-sort-pdfs-first = Nejprve PDF
files-sort-others-first = Nejprve jiné soubory

## The list.

files-no-reference = Bez záznamu
files-missing = chybí
files-reveal = Zobrazit ve správci souborů
files-move = Přesunout…
files-move-to = Přesunout do
files-move-failed = Soubor nelze přesunout
files-at-top = Nejvyšší úroveň

## Folders.

files-folders = Složky
files-folders-hint = Složky udržují soubory v pořádku: každý soubor má jedno místo. Přidaná složka si ponechá složky, které v ní jsou.
files-folder-new = Nová složka
files-folder-new-in = Nová složka v „{ $name }“
files-folder-new-inside = Nová složka uvnitř
files-folder-name = Název složky
files-folder-name-failed = Složku nelze pojmenovat
files-folder-move-to = Přesunout do
files-folder-to-top = Na nejvyšší úroveň
files-folder-move-failed = Složku nelze přesunout
files-folder-expand = Otevřít
files-folder-collapse = Zavřít
files-folder-delete = Smazat složku
files-folder-delete-title = Smazat složku „{ $name }“?
files-folder-delete-empty = Složka je prázdná.
files-folder-delete-subfolders = { $count ->
    [one] Složka obsahuje jednu podsložku. Co se s ní má stát?
    [few] Složka obsahuje { $count } podsložky. Co se s nimi má stát?
   *[other] Složka obsahuje { $count } podsložek. Co se s nimi má stát?
}
files-folder-move-up = Přesunout o úroveň výš
files-folder-delete-all-under = Smazat všechny složky pod touto
files-folder-delete-files = { $count ->
    [one] Složka obsahuje jeden soubor. Co se s ním má stát?
    [few] Složka obsahuje { $count } soubory. Co se s nimi má stát?
   *[other] Složka obsahuje { $count } souborů. Co se s nimi má stát?
}
files-folder-delete-files-under = { $count ->
    [one] Složka a složky pod ní obsahují jeden soubor. Co se s ním má stát?
    [few] Složka a složky pod ní obsahují { $count } soubory. Co se s nimi má stát?
   *[other] Složka a složky pod ní obsahují { $count } souborů. Co se s nimi má stát?
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [one] Jeden z nich patří k záznamu, který by o něj přišel.
    [few] { $count } z nich patří k záznamům, které by o ně přišly.
   *[other] { $count } z nich patří k záznamům, které by o ně přišly.
}
files-folder-files-to-parent = Přesunout do nadřazené složky
files-folder-files-delete = Smazat
files-folder-delete-failed = Složku nelze smazat

## The pane of a file.

files-name = Název
files-references = Záznamy
files-unassigned = Nepřiřazený: soubor nepatří k žádnému záznamu.
files-assign = Přiřadit k záznamu…
files-assign-title = Přiřadit „{ $name }“ k záznamu
files-assign-failed = Soubor nelze přiřadit
files-unassign = Odebrat ze záznamu „{ $name }“
files-unassign-failed = Soubor nelze ze záznamu odebrat
files-about = Podrobnosti o souboru
files-size = Velikost souboru
files-pages = Stránky
# $text is one of the three below.
files-pdf-pages = { $count ->
    [one] { $count } stránka · { $text }
    [few] { $count } stránky · { $text }
   *[other] { $count } stránek · { $text }
}
files-pdf-has-text = s textem
files-pdf-no-text = bez textu
# Shown as the pages of a PDF that could not be looked at; the reason is what the reading said.
files-pdf-unread = nelze přečíst: { $reason }
files-pdf-some-text = { $count ->
    [one] jedna stránka bez textu
    [few] { $count } stránky bez textu
   *[other] { $count } stránek bez textu
}
files-added = Přidáno
files-origin = Původ
files-searchable = Učinit prohledávatelným…
files-read-into = Importovat jeho text…
files-read-text = Číst text…
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = Kopie bez metadat
files-without-details-done = Uchováno jako { $name }
files-without-details-nothing = Žádná metadata k odstranění
files-without-details-failed = Metadata nelze odstranit
files-bring-in = Načíst jako prvky…
files-rename-failed = Soubor nelze přejmenovat

## Removing.

files-remove = Odebrat
files-remove-title = Odebrat „{ $name }“?
files-remove-message = Soubor se smaže.
files-remove-message-assigned = { $count ->
    [one] Soubor patří k záznamu { $names }, který o něj přijde. Soubor se smaže.
    [few] Soubor patří k { $count } záznamům, { $names }, které o něj přijdou. Soubor se smaže.
   *[other] Soubor patří k { $count } záznamům, { $names }, které o něj přijdou. Soubor se smaže.
}
files-remove-many-title = { $count ->
    [one] Odebrat { $count } soubor?
    [few] Odebrat { $count } soubory?
   *[other] Odebrat { $count } souborů?
}
files-remove-many-message = Soubory se smažou.
files-remove-many-assigned = { $count ->
    [one] Jeden z nich patří k záznamu, který o něj přijde. Soubory se smažou.
    [few] { $count } z nich patří k záznamům, které o ně přijdou. Soubory se smažou.
   *[other] { $count } z nich patří k záznamům, které o ně přijdou. Soubory se smažou.
}
files-remove-failed = Soubor nelze odebrat
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = { $count ->
    [one] Jedna složka tím zůstane prázdná.
    [few] { $count } složky tím zůstanou prázdné.
   *[other] { $count } složek tím zůstane prázdných.
}
files-remove-with-folders = Odebrat i s prázdnými složkami
files-remove-keep-folders = Odebrat, složky ponechat
files-removing = { $count ->
    [one] Odebírá se { $count } soubor…
    [few] Odebírají se { $count } soubory…
   *[other] Odebírá se { $count } souborů…
}
files-removed = { $count ->
    [0] Žádný soubor nebyl odebrán
    [one] Jeden soubor odebrán
    [few] { $count } soubory odebrány
   *[other] { $count } souborů odebráno
}
files-removed-folders = { $count ->
    [one] a s nimi jedna prázdná složka
    [few] a s nimi { $count } prázdné složky
   *[other] a s nimi { $count } prázdných složek
}
# When references are deleted: their files go too, unless another reference has them.
files-remove-with-files = Smazat i se soubory

## Choosing a reference.

files-choose-reference = Vyberte záznam
files-choose-search = Hledat podle autora, názvu nebo roku
files-choose-references = Záznamy
files-choose-none = Žádný záznam tato slova nemá.
files-choose-empty = Zatím nemáte žádné záznamy.
files-choose-more = { $count ->
    [one] … a { $count } další: najdete ho hledáním
    [few] … a { $count } další: najdete je hledáním
   *[other] … a { $count } dalších: najdete je hledáním
}
files-choose-files = Soubory
files-choose-files-search = Hledat podle názvu nebo podle díla, k němuž soubor patří
files-choose-files-none = Žádný soubor neodpovídá
files-choose-add = { $count ->
    [0] Přidat soubory
    [one] Přidat jeden soubor
    [few] Přidat { $count } soubory
   *[other] Přidat { $count } souborů
}
files-added-to = { $count ->
    [one] Jeden soubor přidán k záznamu „{ $title }“
    [few] { $count } soubory přidány k záznamu „{ $title }“
   *[other] { $count } souborů přidáno k záznamu „{ $title }“
}
files-choose-new = Nový záznam…
files-choose = Vybrat

## Nothing selected.

files-none-selected = Není vybrán žádný soubor
files-none-selected-text = Vyberte soubor a uvidíte podrobnosti o něm.
# $name is the folder in view, or “All files”.
files-tally = { $name }: { $count ->
    [one] jeden soubor
    [few] { $count } soubory
   *[other] { $count } souborů
}, { $unassigned } bez záznamu

## The going-through: files given to their references.

files-go-through-head = Přiřadit soubory k záznamům…
files-go-through-chosen = { $count ->
    [one] Projít ho…
    [few] Projít tyto { $count }…
   *[other] Projít těchto { $count }…
}
files-go-through-nothing = Každý soubor zde patří k nějakému záznamu
files-folder-go-through = Projít nepřiřazené soubory…
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = { $count ->
    [one] Jeden soubor zde nepatří k žádnému záznamu.
    [few] { $count } soubory zde nepatří k žádnému záznamu.
   *[other] { $count } souborů zde nepatří k žádnému záznamu.
}
files-unassigned-go = Projít je…
files-unassigned-hide = Skrýt
files-going-title = Přiřazení souborů k záznamům
files-going-subtitle = { $count ->
    [one] Jeden soubor
    [few] { $count } soubory
   *[other] { $count } souborů
}
files-going-finding = { $count ->
    [one] Zjišťuje se, co soubor je…
    [few] Zjišťuje se, co { $count } soubory jsou…
   *[other] Zjišťuje se, co { $count } souborů je…
}
files-going-progress = { $done } z { $count }: { $name }
files-going-finding-hint = V každém souboru se hledá identifikátor a název díla, přečte se název souboru a jeho první stránka se porovná s vašimi záznamy. Co se zjistí, uchová se, dokud je aplikace otevřená.
files-going-stop = Zastavit
files-going-failed = Nelze zjistit, co soubory jsou
files-going-all-certain = { $count ->
    [one] Jeden nalezený s jistotou:
    [few] Všechny { $count } nalezené s jistotou:
   *[other] Všech { $count } nalezených s jistotou:
}
files-going-all-probable = { $count ->
    [one] Jeden nalezený s velkou pravděpodobností:
    [few] Všechny { $count } nalezené s velkou pravděpodobností:
   *[other] Všech { $count } nalezených s velkou pravděpodobností:
}
files-going-all-new = { $count ->
    [one] Jeden nový, ze služeb:
    [few] Všechny { $count } nové, ze služeb:
   *[other] Všech { $count } nových, ze služeb:
}
files-going-all-nothing = { $count ->
    [one] Jeden, k němuž se nic nenašlo:
    [few] { $count }, k nimž se nic nenašlo:
   *[other] { $count }, k nimž se nic nenašlo:
}
files-going-this-new = Nový záznam
files-going-show-all = { $count ->
    [one] Zobrazit { $count }
    [few] Zobrazit všechny { $count }
   *[other] Zobrazit všech { $count }
}
files-going-what = Záznam pro { $name }
files-going-this = Tento
files-going-other = Jiný…
files-going-new = Nový záznam…
files-going-later = Později
files-going-certain = jistý
files-going-probable = pravděpodobný
files-going-which = Navržený záznam
# $origin is where the description comes from: a service, or the file.
files-going-lookup = Nový záznam · zdroj: { $origin }
files-going-nothing = Nic nenalezeno
files-going-chosen = Vybraný
files-going-made-here = Vytvořený zde
files-going-none = Žádný ze souborů nelze projít.
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [one] Na jeden soubor nedošlo. Zůstane, jak je, na jindy.
    [few] Na { $count } soubory nedošlo. Zůstanou, jak jsou, na jindy.
   *[other] Na { $count } souborů nedošlo. Zůstanou, jak jsou, na jindy.
}
files-going-counts = { $assign } k přiřazení, { $later } později
files-going-done = { $count ->
    [0] Není co přiřadit
    [one] Přiřadit jeden soubor k jeho záznamu
    [few] Přiřadit { $count } soubory k jejich záznamům
   *[other] Přiřadit { $count } souborů k jejich záznamům
}
files-going-applying = Soubory se přiřazují k záznamům…
files-going-source = Soubory
files-going-assigned = { $count ->
    [0] Žádný soubor nebyl přiřazen
    [one] Jeden soubor přiřazen
    [few] { $count } soubory přiřazeny
   *[other] { $count } souborů přiřazeno
}
files-going-made = { $count ->
    [one] jeden nový záznam
    [few] { $count } nové záznamy
   *[other] { $count } nových záznamů
}
files-going-later-count = { $count ->
    [one] { $count } zůstal na později
    [few] { $count } zůstaly na později
   *[other] { $count } zůstalo na později
}
files-going-undo = Zpět
files-going-undone = { $count ->
    [0] Žádný soubor nebyl vzat zpět
    [one] Jeden soubor vzat zpět
    [few] { $count } soubory vzaty zpět
   *[other] { $count } souborů vzato zpět
}
files-going-undone-made = { $count ->
    [one] jeden nový záznam odebrán
    [few] { $count } nové záznamy odebrány
   *[other] { $count } nových záznamů odebráno
}
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = { $count ->
    [one] Zpět: jeden soubor přiřazený k záznamu
    [few] Zpět: { $count } soubory přiřazené k záznamům
   *[other] Zpět: { $count } souborů přiřazených k záznamům
}

## Exporting.

files-export-folder-title = Vyberte složku, do níž se má exportovat
files-export-title = { $count ->
    [one] Exportovat jeden soubor
    [few] Exportovat { $count } soubory
   *[other] Exportovat { $count } souborů
}
files-export-all-what = Každý soubor se zapíše do složky, kterou vyberete v dalším kroku, pod názvem svého záznamu, Autor Rok - Název, nebo pod vlastním, kde záznam nemá; vaše složky se v ní stanou složkami.
files-export-folder-what = Soubory složky se zapíšou do té, kterou vyberete v dalším kroku, pod názvy svých záznamů, nebo pod vlastními, kde záznam nemají; složky pod ní se v ní stanou složkami.
files-export-files-what = { $count ->
    [one] Soubor se zapíše do složky, kterou vyberete v dalším kroku, pod názvem svého záznamu, nebo pod vlastním, kde záznam nemá.
    [few] Soubory se zapíšou do složky, kterou vyberete v dalším kroku, pod názvy svých záznamů, nebo pod vlastními, kde záznam nemají.
   *[other] Soubory se zapíšou do složky, kterou vyberete v dalším kroku, pod názvy svých záznamů, nebo pod vlastními, kde záznam nemají.
}
files-export-bib = Se souborem references.bib
files-export-bib-hint = Díla, k nimž soubory patří, každé s uvedením svých souborů tam, kde jsou zapsány, takže Zotero nebo JabRef přečte složku celou.
files-export-go = Vybrat složku…
files-exporting = { $count ->
    [one] Exportuje se soubor…
    [few] Exportují se { $count } soubory…
   *[other] Exportuje se { $count } souborů…
}
files-exporting-progress = Exportuje se { $done } z { $count }: { $name }
files-exported = { $count ->
    [0] Žádný soubor nebyl exportován
    [one] Jeden soubor exportován
    [few] { $count } soubory exportovány
   *[other] { $count } souborů exportováno
}
files-exported-folders = { $count ->
    [one] jedna složka
    [few] { $count } složky
   *[other] { $count } složek
}
files-exported-bib = se souborem references.bib
files-exported-stopped = zastaveno, zbývá { $count }
files-exported-show = Zobrazit
files-export-failed = Soubory nelze exportovat
files-reveal-failed = Složku nelze zobrazit
files-export = Exportovat…
files-export-chosen = { $count ->
    [one] Exportovat { $count }…
    [few] Exportovat tyto { $count }…
   *[other] Exportovat těchto { $count }…
}
files-export-all = Exportovat všechny soubory…

## A file shown in a side of the window (2026-10-26).

files-show = Přidat na karty dokumentu…
files-open-elsewhere = Otevřít v jiném programu

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = Prohlížet
files-rename = Přejmenovat
# The tooltip of the file's name at the head of its pane.
files-rename-hint = Přejmenujete dvojím stisknutím nebo F2
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = Otevřít v programu { $program }
files-open-with = Otevřít pomocí…
# The title of the window in which the program is chosen as a file.
files-open-with-title = Čím otevřít „{ $name }“
# What the window offers to choose, on macOS.
files-open-with-programs = Aplikace
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = Jiný program…
files-open-with-system = Výchozí v systému

# One place for files: images are files of the library (ADR 0070).
files-add-images = Přidat obrázky…
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [one] „{ $name }“ je mezi soubory
    [few] { $count } obrázky jsou mezi soubory
   *[other] { $count } obrázků je mezi soubory
}

# One place for files, the view (ADR 0070).
files-view = Zobrazení
files-as-list = Seznam
files-as-grid = Miniatury
files-size-small = Malé
files-size-medium = Střední
files-size-large = Velké
files-include-subfolders = Včetně podsložek
files-sort-kind = Podle typu
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = Použito v
files-used-figure = Obrázek v dokumentu „{ $project }“
files-used-figures = { $count ->
    [one] Obrázek v { $count } dokumentu
    [few] Obrázek ve { $count } dokumentech
   *[other] Obrázek v { $count } dokumentech
}
files-used-font = Písmo v dokumentu „{ $project }“
files-used-fonts = { $count ->
    [one] Písmo v { $count } dokumentu
    [few] Písmo ve { $count } dokumentech
   *[other] Písmo v { $count } dokumentech
}
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = Profil tiskového stroje v dokumentu „{ $project }“
files-used-profiles = { $count ->
    [one] Profil tiskového stroje v { $count } dokumentu
    [few] Profil tiskového stroje ve { $count } dokumentech
   *[other] Profil tiskového stroje v { $count } dokumentech
}
files-used-nowhere = Zatím nepoužito
files-pixels-label = Rozlišení
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = Popis
files-preview-none = Pro tento typ souboru není náhled
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = Vytvořeno z
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
    [one] Je to obrázek v jednom dokumentu, kde na jeho místě nebude nic.
    [few] Je to obrázek ve { $count } dokumentech, kde na jeho místě nebude nic.
   *[other] Je to obrázek v { $count } dokumentech, kde na jeho místě nebude nic.
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
    [one] Je jím sázen jeden dokument, který bude vypadat jinak tam, kde písmo není nainstalováno.
    [few] Jsou jím sázeny { $count } dokumenty, které budou vypadat jinak tam, kde písmo není nainstalováno.
   *[other] Je jím sázeno { $count } dokumentů, které budou vypadat jinak tam, kde písmo není nainstalováno.
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
    [one] Je to profil tiskového stroje, pro nějž se exportuje jeden dokument, a bez něj to nepůjde.
    [few] Je to profil tiskového stroje, pro nějž se exportují { $count } dokumenty, a bez něj to nepůjde.
   *[other] Je to profil tiskového stroje, pro nějž se exportuje { $count } dokumentů, a bez něj to nepůjde.
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
    [one] Jsou mezi nimi obrázky v jednom dokumentu, kde na jejich místě nebude nic.
    [few] Jsou mezi nimi obrázky ve { $count } dokumentech, kde na jejich místě nebude nic.
   *[other] Jsou mezi nimi obrázky v { $count } dokumentech, kde na jejich místě nebude nic.
}
files-remove-many-used-font = { $count ->
    [one] Je mezi nimi písmo, jímž je sázen jeden dokument, a ten bude vypadat jinak tam, kde není nainstalováno.
    [few] Jsou mezi nimi písma, jimiž jsou sázeny { $count } dokumenty, a ty budou vypadat jinak tam, kde nejsou nainstalována.
   *[other] Jsou mezi nimi písma, jimiž je sázeno { $count } dokumentů, a ty budou vypadat jinak tam, kde nejsou nainstalována.
}
files-remove-many-used-profile = { $count ->
    [one] Je mezi nimi profil tiskového stroje, pro nějž se exportuje jeden dokument, a bez něj to nepůjde.
    [few] Jsou mezi nimi profily tiskových strojů, pro něž se exportují { $count } dokumenty, a bez nich to nepůjde.
   *[other] Jsou mezi nimi profily tiskových strojů, pro něž se exportuje { $count } dokumentů, a bez nich to nepůjde.
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = Kopie z něj vytvořené

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = Žádný dokument, kam přidat
files-added-to-tabs = Přidáno na karty dokumentu „{ $project }“
files-already-in-tabs = Už je na kartách dokumentu „{ $project }“
files-show-tabs = Zobrazit
files-name-by-reference = Pojmenovat podle záznamu
files-name-by-references = Pojmenovat podle záznamů
files-named = { $count ->
    [one] Jeden soubor pojmenován podle záznamu
    [few] { $count } soubory pojmenovány podle záznamů
   *[other] { $count } souborů pojmenováno podle záznamů
}
files-named-kept = { $count ->
    [one] Jeden soubor bez záznamu si ponechal název
    [few] { $count } soubory bez záznamu si ponechaly názvy
   *[other] { $count } souborů bez záznamu si ponechalo názvy
}
files-named-none = Názvy už podle záznamů byly

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = Kopírovat
files-copy-chosen = { $count ->
    [one] Kopírovat { $count }
    [few] Kopírovat tyto { $count }
   *[other] Kopírovat těchto { $count }
}
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [one] Kopírovat obrázek
    [few] Kopírovat { $count } obrázky
   *[other] Kopírovat { $count } obrázků
}
files-copied = { $count ->
    [one] Zkopírováno
    [few] { $count } soubory zkopírovány
   *[other] { $count } souborů zkopírováno
}
files-copy-failed = Soubor nelze zkopírovat

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = Zmenšit…
files-smaller-title = Zmenšit „{ $name }“
# Under the title of the dialog.
files-smaller-beside = Vedle něj se vytvoří nový soubor.
files-smaller-resolution = Rozlišení (dpi)
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = Beze změny
# How good the JPEG of each image is made.
files-smaller-quality = Kvalita
files-smaller-high = Vysoká
files-smaller-medium = Střední
files-smaller-low = Nízká
files-smaller-colour = Barva
files-smaller-grey = Šedá
files-smaller-black-white = Černobílá
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = Přibližně { $before } → { $after }
files-smaller-trying = Zkouší se…
files-smaller-no-images = Nemá žádné obrázky.
files-smaller-none = Nic by se nezmenšilo.
files-smaller-go = Zmenšit
# In the line at the foot of the window, while it is made.
files-smaller-working = Zmenšuje se „{ $name }“…
files-smaller-progress = Zmenšuje se „{ $name }“, obrázek { $done } z { $count }
# The message when it is made: the size before, and the size after.
files-smaller-made = Zmenšeno: { $before } → { $after }
files-smaller-left = { $count ->
    [one] Jeden obrázek zůstal, jak byl
    [few] { $count } obrázky zůstaly, jak byly
   *[other] { $count } obrázků zůstalo, jak bylo
}
files-smaller-nothing = V „{ $name }“ nelze nic zmenšit
files-smaller-failed = „{ $name }“ nelze zmenšit

## The reference of one file, and the services searched by title (record 0156).

files-find = Najít jeho záznam…
files-find-title = Záznam souboru „{ $name }“
files-find-finding = Hledá se záznam…
files-find-read = Přečteno v souboru
files-find-read-title = Název
files-find-read-people = Osoby
files-find-read-year = Rok
files-find-read-number = Číslo
files-find-read-nothing = Nic se v něm nedalo přečíst.
files-find-proposals = Návrhy
files-find-words = Hledat
files-find-search = Hledat
files-find-stop = Zastavit
files-find-this = Tento
files-find-other = Jiný záznam…
files-find-new = Nový záznam
files-find-given = Přiřazeno k záznamu { $reference }
files-find-failed = Záznam nelze najít
files-find-give-failed = Soubor nelze přiřadit k záznamu
files-proposed-searched = Nový záznam · zdroj: { $source }, podle názvu
files-proposed-words = Nový záznam · zdroj: { $source }, podle hledaných slov
files-proposed-sent = Hledáno: { $words }
files-going-search-titles = Hledat podle názvu, kde se číslo nenajde
files-going-searching = Hledá se podle názvu…

## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = Vyčistit soubor…
# The same, for several PDFs at once.
files-unclutter-many = Vyčistit soubory…
files-without-title = Kopie „{ $name }“ bez…
# Under the title of the window.
files-without-beside = Vedle něj se vytvoří nový soubor.
files-without-reading = Čte se…
files-without-nothing = Neobsahuje nic, co by šlo vyjmout.
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = Komentáře a anotace
files-without-kind-repeated = Opakované obrázky
files-without-kind-links = Odkazy
files-without-kind-bookmarks = Záložky
files-without-kind-attached = Připojené soubory
files-without-kind-forms = Formuláře
files-without-kind-scripts = Skripty
files-without-kind-thumbnails = Miniatury
files-without-kind-about = Metadata
files-without-kind-programs = Data aplikací
files-without-kind-unseen = Skrytá textová vrstva
# How many of each kind there are.
files-without-count-comments = { $count ->
    [one] 1 komentář
    [few] { $count } komentáře
   *[other] { $count } komentářů
}
files-without-count-links = { $count ->
    [one] 1 odkaz
    [few] { $count } odkazy
   *[other] { $count } odkazů
}
files-without-count-bookmarks = { $count ->
    [one] 1 záložka
    [few] { $count } záložky
   *[other] { $count } záložek
}
files-without-count-attached = { $count ->
    [one] 1 soubor
    [few] { $count } soubory
   *[other] { $count } souborů
}
files-without-count-forms = { $count ->
    [one] 1 pole
    [few] { $count } pole
   *[other] { $count } polí
}
files-without-count-scripts = { $count ->
    [one] 1 skript
    [few] { $count } skripty
   *[other] { $count } skriptů
}
files-without-count-thumbnails = { $count ->
    [one] na 1 stránce
    [few] na { $count } stránkách
   *[other] na { $count } stránkách
}
files-without-count-programs = { $count ->
    [one] na 1 místě
    [few] na { $count } místech
   *[other] na { $count } místech
}
files-without-count-unseen = { $count ->
    [one] na 1 stránce
    [few] na { $count } stránkách
   *[other] na { $count } stránkách
}
# Of a picture repeated: on how many pages it is drawn.
files-without-on-pages = { $count ->
    [one] na 1 stránce
    [few] na { $count } stránkách
   *[other] na { $count } stránkách
}
# What stands for a picture repeated: its size in pixels.
files-without-picture-alt = Obrázek { $width } × { $height }
files-without-signed = PDF je podepsané; kopie nebude.
files-without-filled = S formuláři se odstraní i vyplněné hodnoty.
# What the copy comes to: the size now, and the size after.
files-without-comes-to = Přibližně { $before } → { $after }
files-without-go = Vytvořit kopii
# In the line at the foot of the window, while it is made.
files-without-working = Vytváří se kopie „{ $name }“…
files-without-progress = Vytváří se kopie „{ $name }“, stránka { $done } z { $count }
# The message when it is made: the size before, and the size after.
files-without-made = Kopie vytvořena: { $before } → { $after }
files-without-failed = Kopii „{ $name }“ nelze vytvořit

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = Každý nový soubor se vytvoří vedle svého PDF. Žádný se neodebere.
files-many-stop = Zastavit
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = Zastaveno po { $done } z { $count }
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [one] 1 soubor nelze přečíst
    [few] { $count } soubory nelze přečíst
   *[other] { $count } souborů nelze přečíst
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [one] Vytvořený soubor byl odebrán
    [few] { $count } vytvořené soubory byly odebrány
   *[other] { $count } vytvořených souborů bylo odebráno
}
files-many-undo-failed = Vytvořené soubory nelze odebrat
files-smaller-many-title = Zmenšit { $count } PDF
# While what each comes to is found, one file after another.
files-smaller-many-trying = Zkouší se { $done } z { $count }: { $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → přibližně { $after }
files-smaller-many-no-images = Žádné obrázky
files-smaller-many-not-tried = Nevyzkoušeno
# A fold of the list: the files that would be less than a tenth smaller.
files-smaller-many-little = { $count ->
    [one] 1 soubor, kde se ušetří málo
    [few] { $count } soubory, kde se ušetří málo
   *[other] { $count } souborů, kde se ušetří málo
}
# Under the list: the files ticked, what they are together, and about what they come to.
files-smaller-many-sum = { $count ->
    [one] 1 soubor, { $before } → přibližně { $after }
    [few] { $count } soubory, { $before } → přibližně { $after }
   *[other] { $count } souborů, { $before } → přibližně { $after }
}
files-smaller-many-go = Zmenšit ({ $count })
files-smaller-many-unread = Nelze zjistit, jak velké soubory budou
# In the line at the foot of the window, while they are made.
files-smaller-many-working = { $count ->
    [one] Zmenšuje se { $count } PDF…
    [few] Zmenšují se { $count } PDF…
   *[other] Zmenšuje se { $count } PDF…
}
files-smaller-many-progress = Zmenšuje se { $done } z { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [one] 1 soubor zmenšen: { $before } → { $after }
    [few] { $count } soubory zmenšeny: { $before } → { $after }
   *[other] { $count } souborů zmenšeno: { $before } → { $after }
}
files-smaller-many-left = { $count ->
    [one] 1 se nezmenšil a nový soubor nedostal
    [few] { $count } se nezmenšily a nový soubor nedostaly
   *[other] { $count } se nezmenšilo a nový soubor nedostalo
}
files-smaller-many-not-made = { $count ->
    [one] 1 nelze zmenšit
    [few] { $count } nelze zmenšit
   *[other] { $count } nelze zmenšit
}
files-smaller-many-nothing = Nic nelze zmenšit
files-smaller-many-failed = Soubory nelze zmenšit
files-without-many-title = Kopie { $count } PDF bez…
# While what each file holds is read, one file after another.
files-without-many-reading = Čte se { $done } z { $count }: { $name }
# After how many of a kind there are, over many files: in how many files.
files-without-in-files = { $count ->
    [one] v 1 souboru
    [few] ve { $count } souborech
   *[other] v { $count } souborech
}
# Under the pictures repeated, where more files have them than are shown.
files-without-many-more = { $count ->
    [one] 1 další soubor
    [few] { $count } další soubory
   *[other] { $count } dalších souborů
}
files-without-many-signed = { $count ->
    [one] 1 soubor je podepsaný; jeho kopie nebude.
    [few] { $count } soubory jsou podepsané; jejich kopie nebudou.
   *[other] { $count } souborů je podepsaných; jejich kopie nebudou.
}
files-without-many-filled = { $count ->
    [one] V 1 souboru zmizí s formulářem i to, co v něm bylo vyplněno.
    [few] Ve { $count } souborech zmizí s formulářem i to, co v něm bylo vyplněno.
   *[other] V { $count } souborech zmizí s formulářem i to, co v něm bylo vyplněno.
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [one] 1 soubor, { $before } → přibližně { $after }
    [few] { $count } soubory, { $before } → přibližně { $after }
   *[other] { $count } souborů, { $before } → přibližně { $after }
}
files-without-many-go = Vytvořit kopie ({ $count })
files-without-many-unread = Nelze přečíst, co soubory obsahují
# In the line at the foot of the window, while they are made.
files-without-many-working = { $count ->
    [one] Vytváří se { $count } kopie…
    [few] Vytvářejí se { $count } kopie…
   *[other] Vytváří se { $count } kopií…
}
files-without-many-progress = Vytváří se kopie, { $done } z { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [one] 1 kopie vytvořena: { $before } → { $after }
    [few] { $count } kopie vytvořeny: { $before } → { $after }
   *[other] { $count } kopií vytvořeno: { $before } → { $after }
}
files-without-many-not-made = { $count ->
    [one] 1 kopii nelze vytvořit
    [few] { $count } kopie nelze vytvořit
   *[other] { $count } kopií nelze vytvořit
}
files-without-many-nothing = Žádnou kopii nelze vytvořit
files-without-many-failed = Kopie nelze vytvořit

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = Složka
files-column-name = Název souboru
files-column-size = Velikost
files-column-reference = Záznam
files-column-added = Datum přidání
files-column-kind = Typ
files-columns = Sloupce
files-sort-folder = Podle složky

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = Zobrazit položky
files-thing-hide = Skrýt položky
files-thing-show-page = Zobrazit na stránce
files-thing-page = Stránka { $page }
files-thing-more = { $count ->
    [one] a 1 další
    [few] a { $count } další
   *[other] a { $count } dalších
}
files-thing-none = Nic z toho nelze přečíst.
files-thing-untitled = Bez názvu
files-thing-empty = Prázdné
# The kinds of comments and markings.
files-thing-note = Poznámka
files-thing-highlight = Zvýraznění
files-thing-underline = Podtržené
files-thing-struckOut = Přeškrtnuté
files-thing-text = Text na stránce
files-thing-line = Čára
files-thing-shape = Tvar
files-thing-drawing = Kresba
files-thing-stamp = Razítko
files-thing-marking = Anotace
# Where a link leads.
files-thing-to-page = Na stránku { $page }
files-thing-to-named = Na místo „{ $name }“ v souboru
files-thing-to-file = Do souboru { $name }
files-thing-to-nowhere = Neznámý cíl
# Where a script runs.
files-thing-runs-opening = Při otevření souboru
files-thing-runs-name = Pod názvem „{ $name }“
files-thing-runs-field = U pole „{ $name }“
files-thing-runs-page = Při otevření nebo zavření stránky { $page }
files-thing-runs-marking = U anotace na stránce { $page }
files-thing-runs-document = Při zavření, uložení nebo tisku souboru
files-thing-runs-other = Jinde v souboru
