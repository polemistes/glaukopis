# The library: the references, the form they are written in, and what
# brings them in, in English. The fields and types of the form are in
# fields.ftl. See locales/README.md.

## The form of a reference.

library-form-often-used = Často užívaná
library-form-add-field = Přidat pole
library-form-citation-key = Citační klíč
# In the empty field of the citation key: what it is given if nothing is written.
library-form-key-made = vytvoří se z autora a roku
library-form-date-problem = Datum pište jako 1979, 1979-05 nebo 1979-05-12; rozmezí jako 1979/1985.
library-form-remove-field = Odebrat pole { $field }
# A button at a title: it is written in small letters but for its first word.
library-form-sentence = Velké jen první písmeno

## The people of a reference, with the name of their field: “Author: family name”.

library-names-kept-whole = Jedno pole
library-names-prefix-suffix = Předpona a přípona
library-names-move-up = Posunout výš
library-names-move-down = Posunout níž
library-names-more = Další
library-names-name = Jméno
library-names-name-of = { $role }: jméno
library-names-family = Příjmení
library-names-family-of = { $role }: příjmení
library-names-given = Křestní jména
library-names-given-of = { $role }: křestní jména
library-names-prefix = Předpona
library-names-prefix-of = { $role }: předpona
library-names-suffix = Přípona
library-names-suffix-of = { $role }: přípona
# The button under a field of names. Its own words, not the field's label
# put in small letters, which is wrong in a language that writes nouns with
# a capital.
library-names-add = Přidat jméno
library-names-add-of = { $role }: přidat jméno

## Words for references, wherever they are shown.

library-untitled = Bez názvu
library-no-author = Bez autora
library-no-title = Bez názvu
library-in-library = Mezi vašimi záznamy

## Why a reference is taken for another: “the same DOI and the same file”.

library-reason-doi = stejné DOI
library-reason-isbn = stejné ISBN
library-reason-identical = totožné údaje
# How far the title, the author and the year agree: the same, like (titles
# that differ in a few letters or a subtitle, an author in common, years a
# year apart), or none (one of them says nothing of it).
library-reason-alike = { $title ->
    [same] { $author ->
        [same] { $year ->
            [same] stejný název, autor i rok
            [like] stejný název a autor, rok o jeden jiný
           *[none] stejný název a autor, rok jen u jednoho
        }
        [like] { $year ->
            [same] stejný název a rok a společný autor
            [like] stejný název, společný autor, rok o jeden jiný
           *[none] stejný název, společný autor, rok jen u jednoho
        }
       *[none] { $year ->
            [same] stejný název a rok, autor jen u jednoho
            [like] stejný název, rok o jeden jiný, autor jen u jednoho
           *[none] stejný název, autor a rok jen u jednoho
        }
    }
   *[like] { $author ->
        [same] { $year ->
            [same] stejný autor a rok a podobný název
            [like] stejný autor, podobný název, rok o jeden jiný
           *[none] stejný autor, podobný název, rok jen u jednoho
        }
        [like] { $year ->
            [same] stejný rok, podobný název, společný autor
            [like] podobný název, společný autor, rok o jeden jiný
           *[none] podobný název, společný autor, rok jen u jednoho
        }
       *[none] { $year ->
            [same] stejný rok, podobný název, autor jen u jednoho
            [like] podobný název, rok o jeden jiný, autor jen u jednoho
           *[none] podobný název, autor a rok jen u jednoho
        }
    }
}
library-reason-file = stejný soubor
library-reason-name = jmenuje se podle něj
library-reason-first-page = shoduje se první stránka
library-reason-folder = ve složce, která se jmenuje podle něj
library-reason-searched = ze služeb, podle názvu
library-reason-words = z hledaných slov
# Several reasons: those before the last, set apart by commas, and the last.
library-reasons = { $others } a { $last }

## The size of a file.

library-size-bytes = { $size } B
library-size-kilobytes = { $size } kB
library-size-megabytes = { $size } MB

## What may be in the library already, while a reference is written.

library-duplicate-certain = Tento záznam už máte.
library-duplicate-probable = Tento záznam už možná máte.
library-duplicate-use = Použít tento

## Duplicates in the library.

library-duplicates-title = Duplicity
library-duplicates-count = { $count ->
    [one] { $count } záznam tu je zřejmě vícekrát
    [few] { $count } záznamy tu jsou zřejmě vícekrát
   *[other] { $count } záznamů tu je zřejmě vícekrát
}
library-duplicates-none = Žádné duplicity
    .text = Žádný záznam tu zřejmě není vícekrát.
library-duplicates-no-more = Žádné další duplicity
    .text = Citace sloučených záznamů teď citují ty, které byly ponechány.
library-duplicates-how = Když se záznamy slučují v jeden, ten, který ponecháte, dostane od ostatních, co mu chybí, a kde se liší, ponechá si své. Jejich soubory a sbírky se spojí a co je cituje, cituje ponechaný.
library-duplicates-same = Stejné
library-duplicates-probably-same = Pravděpodobně stejné
library-duplicates-keep-which = Který ponechat
library-duplicates-kept = Ponechán
library-duplicates-different = Nejsou to duplicity
library-duplicates-merge = Sloučit
library-duplicates-merging = Slučují se…
library-duplicates-failed = V záznamech nelze hledat duplicity
library-duplicates-merge-failed = Nelze je sloučit

## Importing references: what a file holds, against what the library has.

library-import = Importovat
library-import-title = Importovat záznamy
# What is imported, and from where: a file, Zotero.
library-import-subtitle = { $count ->
    [one] { $count } záznam { $source }
    [few] { $count } záznamy { $source }
   *[other] { $count } záznamů { $source }
}
library-import-review = { $count ->
    [one] { $count } záznam, který už možná máte
    [few] { $count } záznamy, které už možná máte
   *[other] { $count } záznamů, které už možná máte
}
library-import-new = { $count ->
    [one] { $count } nový záznam
    [few] { $count } nové záznamy
   *[other] { $count } nových záznamů
}
library-import-complete = { $count ->
    [one] { $count } záznam, který už máte, získá údaje
    [few] { $count } záznamy, které už máte, získají údaje
   *[other] { $count } záznamů, které už máte, získá údaje
}
library-import-known = { $count ->
    [one] { $count } záznam, který už máte
    [few] { $count } záznamy, které už máte
   *[other] { $count } záznamů, které už máte
}
library-import-repeated = { $count ->
    [one] { $count } záznam se v importu opakuje
    [few] { $count } záznamy se v importu opakují
   *[other] { $count } záznamů se v importu opakuje
}
# The fields a reference of the library would be given: “Would gain: Publisher, Place”.
library-import-would-gain = Získal by: { $fields }
library-import-gains-file = Soubor
library-import-gains-zotero = Klíč v Zoteru
library-import-what-to-do = Co udělat
library-import-merge = Stejné dílo: doplnit ten, který mám
library-import-skip = Stejné dílo: ponechat můj, jak je
library-import-add = Jiné dílo: přidat je
# One answer for every candidate in the same case: “For all 16 that are the same: …”.
library-import-all-certain = { $count ->
    [one] Pro { $count }, který je stejný:
    [few] Pro všechny { $count }, které jsou stejné:
   *[other] Pro všech { $count }, které jsou stejné:
}
library-import-all-probable = { $count ->
    [one] Pro { $count }, který je pravděpodobně stejný:
    [few] Pro všechny { $count }, které jsou pravděpodobně stejné:
   *[other] Pro všech { $count }, které jsou pravděpodobně stejné:
}
library-import-all-merge = Doplnit ty, které mám
library-import-all-skip = Ponechat mé, jak jsou
library-import-all-add = Přesto je všechny přidat
library-import-more = { $count ->
    [one] …a { $count } další.
    [few] …a { $count } další.
   *[other] …a { $count } dalších.
}
library-import-unread = { $count ->
    [one] { $count } část souboru nelze přečíst
    [few] { $count } části souboru nelze přečíst
   *[other] { $count } částí souboru nelze přečíst
}
library-import-importing = Importuje se…
# How many are to be added, completed and left out: “3 to add, 1 to complete, 2 left out”.
library-import-counts = { $add } k přidání{ $merge ->
        [0] {""}
       *[other] , { $merge } k doplnění
    }{ $skip ->
        [0] {""}
       *[other] , { $skip } vynecháno
    }
library-import-failed = Import se nezdařil.

## The library: the list of references, and what can be done with them.

library-references = Záznamy
library-unread = Záznamy nelze přečíst
library-all-references = Všechny záznamy
library-count = { $count ->
    [one] { $count } záznam
    [few] { $count } záznamy
   *[other] { $count } záznamů
}
library-selected = { $count ->
    [one] { $count } vybraný záznam
    [few] { $count } vybrané záznamy
   *[other] { $count } vybraných záznamů
}
library-selected-of = { $count ->
    [one] { $selected } z { $count } záznamu vybráno
    [few] { $selected } z { $count } záznamů vybráno
   *[other] { $selected } z { $count } záznamů vybráno
}
library-new-reference = Nový záznam
library-search = Hledat
library-search-in = Hledat v { $name }
library-search-clear = Vymazat hledání
library-sort = Řadit
library-sort-author = Podle autora
library-sort-year = Podle roku
library-sort-title = Podle názvu
library-sort-added = Podle data přidání
library-sort-modified = Podle data změny
# Which way the references are sorted, under what they are sorted by: the words fit what that is.
library-sort-a-z = Od A do Z
library-sort-z-a = Od Z do A
library-sort-newest = Od nejnovějších
library-sort-oldest = Od nejstarších

## The filters, beside the search: what kind of publication, who published it, and when.

library-filters = Filtr
library-filters-on = { $count ->
    [one] Filtr: { $count } zapnutý
    [few] Filtr: { $count } zapnuté
   *[other] Filtr: { $count } zapnutých
}
library-filter-kind = Typ
library-filter-publisher = Nakladatel
library-filter-publisher-hint = Část názvu
library-filter-any-publisher = Kterýkoli nakladatel
library-filter-year = Rok
library-filter-from = Od
library-filter-to = Do
library-filter-clear = Zrušit filtry
library-filter-nothing-here = Zde není co filtrovat.
# When the filters let nothing through.
library-nothing-passes = Žádný zobrazený záznam filtry neprojde.
library-import-export = Import a export
library-paste = Vložit záznamy…
library-add-pdfs = Přidat soubory PDF…
library-import-zotero = Importovat ze Zotera…
library-find-duplicates = Najít duplicity…
library-map-library = Všechny záznamy jako prvky…
library-map-collection = „{ $name }“ jako prvky…
library-export-library = Exportovat všechny záznamy…
library-export-collection = Exportovat „{ $name }“…
library-export-one = Exportovat…
library-export-many = { $count ->
    [one] Exportovat { $count } záznam…
    [few] Exportovat { $count } záznamy…
   *[other] Exportovat { $count } záznamů…
}
library-export-title = Exportovat záznamy
# What a file of exported references is called, before it is given a name.
library-export-file-references = zaznamy
library-export-file-library = zaznamy
library-exported = { $count ->
    [one] { $count } záznam exportován
    [few] { $count } záznamy exportovány
   *[other] { $count } záznamů exportováno
}
library-export-failed = Export se nezdařil
library-empty = Zatím žádné záznamy
    .text = Záznamy, které sem přidáte, jsou k dispozici ve všech vašich dokumentech. Začněte jedním, nebo načtěte ty, které už máte.
library-collection-empty = V této sbírce zatím nic není
    .text = Přetáhněte sem záznamy, nebo přidejte nový.
library-nothing-found = Nic nenalezeno
    .text = Žádný záznam neobsahuje všechna tato slova.
library-open-file = Otevřít soubor
library-file-open-failed = Soubor nelze otevřít
library-add-to-collection = Přidat do sbírky
library-remove-from = Odebrat ze sbírky „{ $name }“
# Copying references as the usual reference style writes them in a bibliography.
library-copy = Kopírovat
library-copy-key = Kopírovat citační klíč
library-copied-key = Zkopírováno „{ $key }“
library-copy-biblatex = Kopírovat jako BibLaTeX
library-copied = Zkopírováno
library-copy-failed = Nic nebylo zkopírováno
# Said under "Nothing was copied": the reference style made nothing of what was to be copied.
library-copy-nothing-written = Citační styl nic nenapsal.
library-delete-one-title = Smazat „{ $name }“?
library-delete-many-title = { $count ->
    [one] Smazat { $count } záznam?
    [few] Smazat { $count } záznamy?
   *[other] Smazat { $count } záznamů?
}
# $projects is the number of documents that cite what is deleted, which keep copies of their own.
library-delete-one-message = Záznam se smaže a zmizí ze všech sbírek.{ $projects ->
        [0] {""}
        [one] {" "}Je citován v jednom dokumentu, který si uchová jeho kopii.
        [few] {" "}Je citován ve { $projects } dokumentech, které si uchovají jeho kopii.
       *[other] {" "}Je citován v { $projects } dokumentech, které si uchovají jeho kopii.
    }
library-delete-many-message = Smažou se a zmizí ze všech sbírek.{ $projects ->
        [0] {""}
        [one] {" "}Dokument, který některé z nich cituje, si uchová jejich kopii.
        [few] {" "}{ $projects } dokumenty, které některé z nich citují, si uchovají jejich kopii.
       *[other] {" "}{ $projects } dokumentů, které některé z nich citují, si uchová jejich kopii.
    }
# Said after the message above, where what is deleted has files.
library-delete-files = { $files ->
        [one] K tomu, co se maže, patří jeden soubor. Zůstane mezi vašimi soubory, pokud ho nesmažete také.
        [few] K tomu, co se maže, patří { $files } soubory. Zůstanou mezi vašimi soubory, pokud je nesmažete také.
       *[other] K tomu, co se maže, patří { $files } souborů. Zůstanou mezi vašimi soubory, pokud je nesmažete také.
    } Soubor, který má i jiný záznam, zůstane v každém případě.
library-delete-keep-files = Smazat, soubory ponechat
library-delete-failed = Záznamy nelze smazat
library-not-done = To se nepodařilo

## Collections.

library-collections = Sbírky
# The documents that cite a work, in its pane.
library-cited-in = Citován v
library-not-cited = Není citován v žádném dokumentu.
library-cited-reading = Čtou se dokumenty…
library-collections-hint = Sbírky shromažďují záznamy k tématu nebo k práci. Záznam může být v libovolném počtu sbírek.
library-collection-new = Nová sbírka
library-collection-new-inside = Nová sbírka uvnitř
library-collection-new-under = Nová sbírka ve sbírce „{ $name }“
library-collection-move-to = Přesunout do
library-collection-name = Název sbírky
library-collection-name-failed = Sbírku nelze pojmenovat
library-collection-expand = Rozbalit
library-collection-collapse = Sbalit
library-collection-to-top = Přesunout na nejvyšší úroveň
library-collection-move-failed = Sbírku nelze přesunout
library-collection-added = { $count ->
    [one] { $count } záznam přidán do „{ $name }“
    [few] { $count } záznamy přidány do „{ $name }“
   *[other] { $count } záznamů přidáno do „{ $name }“
}
library-collection-already = Už je v „{ $name }“
library-collection-delete = Smazat sbírku
library-collection-delete-title = Smazat sbírku „{ $name }“?
# The number is that of the collections inside the one that is deleted.
library-collection-delete-message = { $inside ->
    [0] Samotné záznamy zůstanou.
   *[other] Sbírky uvnitř ní se smažou také. Samotné záznamy zůstanou.
}
library-collection-delete-failed = Sbírku nelze smazat
library-collection-count = { $count ->
    [one] { $count } sbírka
    [few] { $count } sbírky
   *[other] { $count } sbírek
}

## The library, or a collection, as elements: a tree of elements at the top of a document, new or chosen.

library-map-title-library = Všechny záznamy jako prvky
library-map-title-collection = Sbírka jako prvky
# The name a document made of the whole library is given.
library-map-library-name = Záznamy
library-map-name = Název
library-map-name-hint = Název nejvyššího prvku a nového dokumentu, který se pro něj vytvoří.
library-map-into = Do dokumentu
library-map-new-project = Nový dokument, pojmenovaný podle něj
library-map-what-library = Ze sbírek se stanou prvky se stejným vnořením a z každého záznamu prvek pod jeho sbírkou, jehož textem je citace záznamu. Záznamy, které nejsou v žádné sbírce, budou na nejvyšší úrovni.
library-map-what-collection = Ze sbírek uvnitř ní se stanou prvky se stejným vnořením a z každého záznamu prvek pod jeho sbírkou, jehož textem je citace záznamu.
# What they are made of, under the number of them.
library-map-collections = { $count ->
    [one] Sbírka
    [few] Sbírky
   *[other] Sbírek
}
library-map-references = { $count ->
    [one] Záznam
    [few] Záznamy
   *[other] Záznamů
}
library-map-nothing = Nejsou žádné záznamy, z nichž by šlo udělat prvky.
library-map-make = Vytvořit prvky
library-map-making = Vytvářejí se prvky…
library-map-failed = Prvky nelze vytvořit.

## Bringing references in, from anywhere in the application.

library-files = { $count ->
    [one] { $count } soubor
    [few] { $count } soubory
   *[other] { $count } souborů
}
library-open-failed = Záznam nelze otevřít
library-known = { $count ->
    [one] Už ho máte
    [few] Už je máte
   *[other] Už je máte
}
library-nothing-to-import = Není co importovat
library-none-found = Žádné záznamy nebyly nalezeny.
library-import-kinds = Záznamy se čtou ze souborů .bib a vytvářejí ze souborů PDF.
library-filter-bib = BibLaTeX a BibTeX
library-filter-all = Všechny soubory
library-files-read-failed = { $count ->
    [one] Soubor nelze přečíst
    [few] Soubory nelze přečíst
   *[other] Soubory nelze přečíst
}
library-text-read-failed = Text nelze přečíst
library-add-pdfs-title = Přidat soubory PDF
library-pdfs-working = { $count ->
    [one] Zjišťuje se, co soubor je…
    [few] Zjišťuje se, co { $count } soubory jsou…
   *[other] Zjišťuje se, co { $count } souborů je…
}
# While PDF files are found out about, one after another.
library-pdfs-progress = { $done } z { $count }: { $name }
library-stop = Zastavit
# What came of an import, as a list: “3 references added, 1 completed, 2 files stored”.
library-imported-added = { $count ->
    [one] { $count } záznam přidán
    [few] { $count } záznamy přidány
   *[other] { $count } záznamů přidáno
}
library-imported-completed = { $count ->
    [one] { $count } doplněn
    [few] { $count } doplněny
   *[other] { $count } doplněno
}
library-imported-skipped = { $count } už jste měli
library-imported-files = { $count ->
    [one] { $count } soubor uložen
    [few] { $count } soubory uloženy
   *[other] { $count } souborů uloženo
}
library-imported-nothing = Nic se nezměnilo
library-paste-title = Vložit záznamy
library-paste-subtitle = BibLaTeX nebo BibTeX, libovolný počet záznamů
library-paste-continue = Pokračovat
library-source-label = Zdroj BibLaTeX

## Importing from Zotero.

library-zotero-title = Importovat ze Zotera
# The file is the database of Zotero, zotero.sqlite, shown as code.
library-zotero-not-found = V tomto počítači nebylo nalezeno žádné Zotero na místech, kde obvykle má svá data. Má-li je jinde, ukažte kde: složku, v níž je { $file }.
library-zotero-lead = Co se importuje, zkopíruje se sem i se soubory. Zotero se jen čte a nic se v něm nemění; může mezitím běžet.
library-zotero-look = Hledat Zotero v tomto počítači
library-zotero-choose = Datová složka Zotera
library-zotero-none-there = Tam žádné Zotero není.
library-zotero-unread = Zotero nelze přečíst.
# Looking in the places where Zotero usually keeps its data failed; the reason is shown under it.
library-zotero-find-failed = Místa, kde Zotero obvykle uchovává svá data, nelze projít. Víte-li, kde je uchovává, ukažte kde.
library-zotero-collections-unread = Sbírky nelze přečíst, takže se importuje vše: { $reason }
library-zotero-library = Knihovna
# A library of Zotero, with the number of its references.
library-zotero-library-option = { $name } ({ $count })
library-zotero-my-library = Moje knihovna
library-zotero-what = Co importovat
library-zotero-everything = Vše
library-zotero-with-files = S přiloženými soubory
library-zotero-with-notes = S poznámkami, jako anotacemi
library-zotero-elsewhere = Jiné místo…
library-zotero-show-where = Ukázat kde…
library-zotero-reading = Čte se…
library-zotero-read = { $count ->
    [0] Načíst
    [one] Načíst { $count } záznam
    [few] Načíst { $count } záznamy
   *[other] Načíst { $count } záznamů
}

## Writing a reference.

library-dialog-edit = Upravit záznam
library-dialog-add = Přidat záznam
library-dialog-back = Zpět k formuláři
library-dialog-open-failed = Záznam nelze otevřít.
library-dialog-save-failed = Záznam nelze uložit.
# The entry as BibLaTeX, as against the form.
library-source = Zdroj
library-source-unread = Zdroj nelze přečíst.

## A reference, beside the list.

library-pane-label = Záznam
library-pane-more = Další
library-pane-saved = Uloženo
library-pane-editing = Upravuje se…
library-pane-not-saved = Neuloženo
library-pane-unread = Záznam nelze přečíst.
library-pane-save-failed = Změny nelze uložit.
library-pane-files = Soubory
library-pane-attach = Přiložit
library-pane-attach-title = Přiložit soubory
library-pane-attach-failed = Soubor nelze přiložit
library-pane-attach-many-title = { $count ->
    [one] Připojit { $count } soubor k záznamu „{ $title }“?
    [few] Připojit { $count } soubory k záznamu „{ $title }“?
   *[other] Připojit { $count } souborů k záznamu „{ $title }“?
}
library-pane-attach-many-message = Každý se stane souborem tohoto záznamu. Chcete-li mnoha souborům přiřadit každému jeho vlastní záznam, projděte je mezi soubory.
library-pane-attach-many = { $count ->
    [one] Připojit { $count } soubor
    [few] Připojit { $count } soubory
   *[other] Připojit { $count } souborů
}
library-pane-add-files = Přidat ze Souborů…
library-pane-add-files-title = Přidat soubory k záznamu „{ $title }“
library-pane-unassign-all = { $count ->
    [one] Odebrat { $count } z tohoto záznamu
    [few] Odebrat všechny { $count } z tohoto záznamu
   *[other] Odebrat všech { $count } z tohoto záznamu
}
library-pane-unassign-all-title = { $count ->
    [one] Odebrat { $count } soubor ze záznamu „{ $title }“?
    [few] Odebrat všechny { $count } soubory ze záznamu „{ $title }“?
   *[other] Odebrat všech { $count } souborů ze záznamu „{ $title }“?
}
library-pane-unassign-all-message = Zůstanou mezi vašimi soubory, kde je lze najít a přiřadit jiným záznamům. Mažou se jen odtamtud.
library-pane-unassign-all-confirm = { $count ->
    [one] Odebrat { $count } soubor
    [few] Odebrat { $count } soubory
   *[other] Odebrat { $count } souborů
}
# Of a file that is attached, and not where it should be.
library-pane-missing = chybí
library-pane-no-files = Žádné soubory. Přiložte PDF, nebo je sem přetáhněte.
library-pane-detach-failed = Soubor nelze odebrat
library-pane-unassign = Odebrat z tohoto záznamu
library-pane-unassign-title = Odebrat „{ $name }“ z tohoto záznamu?
library-pane-unassign-message = Zůstane mezi vašimi soubory, kde ho lze najít a přiřadit jinému záznamu. Maže se jen odtamtud.
library-pane-leave-collection = Odebrat ze sbírky { $name }
library-pane-duplicate = Duplikovat
library-pane-edit-source = Upravit zdroj…
library-pane-source-subtitle = BibLaTeX
library-pane-source-failed = Zdroj nelze zobrazit
library-pane-added = Přidáno { $date }
library-pane-added-changed = Přidáno { $added } · změněno { $changed }

## Looking up a reference.

library-lookup-placeholder = Dohledat: DOI, ISBN, nebo slova z názvu a autor
library-lookup-label = Dohledat záznam
library-lookup-failed = Nic se nepodařilo dohledat.
# Where the reference came from: a service such as Crossref.
library-lookup-filled = Vyplněno ze služby { $source }.
library-lookup-filled-empty = Ze služby { $source } byla vyplněna jen pole, která byla ještě prázdná, protože do ostatních jste mezitím psali.
library-lookup-fill-all = Vyplnit vše, co má
library-lookup-others = { $count ->
    [one] { $count } další záznam
    [few] { $count } další záznamy
   *[other] { $count } dalších záznamů
}
library-lookup-scope = Typ
library-lookup-any = Cokoli
library-lookup-books = Knihy
library-lookup-articles = Články
library-lookup-none = Nic nebylo nalezeno. Méně slov může najít víc: příjmení autora a slovo či dvě z názvu.
# What was asked for: a DOI, an ISBN, a number of arXiv or of PubMed.
library-lookup-unknown = O tomto { $kind ->
        [doi] DOI
        [isbn] ISBN
        [arxiv] čísle arXivu
       *[pmid] čísle PubMedu
    } není tam, kde se hledalo, nic známo. Záznam lze zadat ručně níže.

## What the writer writes about a work.

library-notes = Poznámky
library-notes-yours = Vaše poznámky
library-notes-on-work = Vaše poznámky k tomuto dílu
library-notes-read = Číst vaše poznámky
library-notes-write = Napsat poznámku
library-notes-write-on-work = Napsat poznámku k tomuto dílu
library-notes-not-in-library = Záznam, který nemáte
library-notes-this-project = V tomto dokumentu
library-notes-all-projects = Ve všech dokumentech
library-notes-keep-for-all = Ponechat pro všechny dokumenty
library-notes-write-for-all = Psát pro všechny dokumenty
library-notes-carried = Záznam přišel s dokumentem a není mezi vašimi. Co je zde napsáno, mají všichni, kdo mají dokument.
library-notes-kept = Uchováno se záznamem. Jde s dokumentem, který dílo cituje.
library-notes-unread = Vaše poznámky nelze přečíst
library-notes-unsaved = Vaši poznámku nelze uchovat

## The switch at the head of the library: its references, Snippets, which stands in the library's place too, and its files.

## The columns of the library, which can be dragged wider or narrower.

library-resize-detail = Změnit velikost podokna

## Fewer words, stage 2 (agent "chrome")

# Importing a file of references: .bib, BibLaTeX or BibTeX.
library-import-bibtex = Importovat Bib(La)TeX…

# The files of a reference in its pane (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
