# What the core says of references brought in from elsewhere, in English.
# See locales/README.md.

## Where the references came from, as the list of them says: "3 references in pasted text".

core-import-pasted = ve vloženém textu
core-import-files = { $count ->
    [one] v { $count } souboru
    [few] ve { $count } souborech
   *[other] v { $count } souborech
}

## Files of BibTeX and BibLaTeX.

core-import-file-not-found = Soubor „{ $name }“ nebyl nalezen.
core-import-empty-entry = Řádek { $line }: záznam „{ $key }“ je prázdný a byl vynechán.
# Where in a file a reference that has no key was found.
core-import-origin-line = řádek { $line }
core-import-origin-key-line = { $key }, řádek { $line }

## What went wrong as the references were taken in, each after the reference
## it concerns: Nagy 1979 “The Best of the Achaeans”.

core-import-title = „{ $title }“
core-import-merge-gone = { $reference }: záznam, s nímž se měl sloučit, už tu není

## PDF files.

core-import-not-a-pdf = { $name } není PDF.
# The service is a name: Crossref, DataCite.
core-import-details-from = Údaje pocházejí ze služby { $service }.
core-import-number-unknown = V souboru bylo nalezeno číslo, ale databáze o něm nic nevědí; údaje jsou ze souboru samého a je třeba je zkontrolovat.
core-import-databases-failed = Databází se nepodařilo zeptat ({ $error }); údaje jsou ze souboru samého a je třeba je zkontrolovat.

## Zotero.

core-import-zotero-my-library = Moje knihovna
core-import-zotero-group = Skupina { $id }
core-import-zotero-the-library = knihovna { $id } v Zoteru
core-import-zotero-own-library = vlastní knihovna uživatele v Zoteru
core-import-zotero-the-collection = sbírka { $key } v Zoteru
core-import-zotero-unknown-base = Soubor „{ $name }“ nebyl nalezen. Zotero na něj odkazuje ze složky, kterou si samo zvolilo a která zde není známa.
core-import-zotero-empty-item = Položka { $key } v Zoteru je prázdná a byla vynechána.
core-import-zotero-alone = { $count ->
    [one] { $count } soubor či poznámka nepatří v Zoteru k žádnému záznamu a byl vynechán.
    [few] { $count } soubory či poznámky nepatří v Zoteru k žádnému záznamu a byly vynechány.
   *[other] { $count } souborů či poznámek nepatří v Zoteru k žádnému záznamu a bylo vynecháno.
}
# The role is Zotero's own name for it: "recipient", "reviewed author".
core-import-zotero-not-a-field = Zotero uvádí { $name } jako { $role }, pro což BibLaTeX nemá pole. Jméno bylo vynecháno.
core-import-zotero-collaborator = Zotero uvádí { $name } v roli { $role }, pro niž BibLaTeX nemá pole. Jméno bylo zařazeno mezi spolupracovníky a role se neuchovala.
core-import-zotero-collaborator-unnamed = Zotero uvádí { $name } v roli, kterou nijak nenazývá, a BibLaTeX pro ni nemá pole. Jméno bylo zařazeno mezi spolupracovníky.
core-import-zotero-left-out = Pole Zotera „{ $field }“ nemá v BibLaTeXu protějšek a bylo vynecháno: { $value }

## Zotero's database.

core-import-zotero-no-database = databáze Zotera ({ $file }) v { $path }
core-import-zotero-copying = kopírování { $path } do dočasné složky
core-import-zotero-locked = Zotero drží { $path } zamčené, dokud běží, takže je nelze přečíst. Zavřete Zotero a importujte znovu
core-import-zotero-empty = soubor je prázdný
core-import-zotero-disturbed = Zotero do své databáze zapisovalo, zatímco byla čtena. Pokud něco chybí, zavřete Zotero a importujte znovu.
core-import-zotero-backup-read = Databázi Zotera nelze přečíst ({ $error }). Místo ní byla přečtena její záloha { $backup }: co se v Zoteru změnilo od pořízení zálohy, chybí.
core-import-zotero-backup-read-locked = Zotero drží svou databázi zamčenou, dokud běží, takže ji nelze přečíst. Místo ní byla přečtena její záloha, { $backup }: chybí, co se v Zoteru změnilo od jejího vytvoření. Chcete-li přečíst samu databázi, zavřete Zotero a importujte znovu.
core-import-zotero-not-a-database = { $path } není databáze Zotera.
core-import-zotero-unreadable = Databáze Zotera má podobu, kterou zde nelze přečíst: { $what }. Pokud ji zapsala stará verze Zotera, stačí ji jednou otevřít v aktuální verzi a bude převedena.
core-import-zotero-unreadable-version = Databáze Zotera má podobu, kterou zde nelze přečíst (verze { $version } databáze Zotera): { $what }. Pokud ji zapsala stará verze Zotera, stačí ji jednou otevřít v aktuální verzi a bude převedena.
core-import-zotero-no-table = chybí tabulka „{ $table }“
core-import-zotero-no-column = tabulka „{ $table }“ nemá sloupec „{ $column }“
# What is lacking where a table is not there: one of the six below.
core-import-zotero-no-optional = Databáze Zotera nemá tabulku „{ $table }“ v podobě, která je zde známa: { $consequence }.
core-import-zotero-no-bin = položky v koši Zotera nelze odlišit od ostatních
core-import-zotero-no-collections = sbírky nebyly přečteny
core-import-zotero-no-attachments = přiložené soubory nebyly přečteny
core-import-zotero-no-notes = poznámky nebyly přečteny
core-import-zotero-no-keywords = klíčová slova nebyla přečtena
core-import-zotero-no-group-names = názvy skupinových knihoven nejsou známy

## PDF files, as they are read for a reference.

core-import-pdf-empty = Soubor „{ $name }“ je prázdný.
core-import-pdf-not-a-pdf = Soubor „{ $name }“ není PDF.
core-import-pdf-not-started = „{ $name }“ nelze přečíst, protože nelze spustit proces, v němž by se četlo: { $message }
core-import-pdf-unreadable = Soubor nelze přečíst: je poškozený, chráněný heslem nebo příliš velký.
core-import-pdf-scan = Soubor nemá textovou vrstvu: je to sken.
core-import-pdf-from-file = Údaje jsou ze souboru samého, ne z katalogu, a je třeba je zkontrolovat.
core-import-pdf-from-metadata = V souboru nebylo nalezeno DOI ani ISBN; údaje jsou z metadat souboru a je třeba je zkontrolovat.
core-import-pdf-unknown = V souboru nebylo nalezeno DOI ani ISBN a jeho metadata neříkají, co to je: údaje je třeba vyplnit.

## Tables, from files of text and of sheets.

core-import-table-too-large = Soubor má { $size } MB. Tabulka se čte ze souboru nejvýše o { $most } MB.
core-import-table-kinds = Tabulky se čtou z CSV a jiného textu s hodnotami oddělenými čárkami, středníky nebo tabulátory a ze sešitů LibreOffice (.ods) a Excelu (.xlsx, .xls).
core-import-table-empty = V souboru nic není.
# The rows are a number, or where the counting was given up, the message below.
core-import-table-rows = Tabulka má { $rows } řádků. Tabulka v textu jich může mít nejvýše { $most }: není to tabulkový procesor.
core-import-table-columns = Tabulka má { $columns } sloupců. Tabulka v textu jich může mít nejvýše { $most }: není to tabulkový procesor.
core-import-table-more-than = více než { $count }

## Files brought in, to become documents.

core-import-document-stopped = Čtení bylo zastaveno.
core-import-pdfs-stopped = Zjišťování, co soubory jsou, bylo zastaveno. Nic nebylo přidáno.
core-import-document-kind = „{ $file }“ není soubor typu, který lze načíst. Načíst lze Word (DOCX), OpenDocument (ODT), Markdown, HTML, LaTeX, RTF, EPUB, Org, reStructuredText, Typst a prostý text.
core-import-document-too-large = „{ $file }“ je větší než 50 MB, což je víc, než lze načíst.
core-import-document-too-deep = „{ $file }“ nelze načíst: jeho části jsou do sebe vnořeny hlouběji, než lze přečíst, tedy víc než několik set úrovní. Stránku uloženou z webu lze zkusit uložit znovu jako prosté HTML, nebo její text zkopírovat do nového dokumentu.
# The kind is the kind of file: Word (DOCX), plain text.
core-import-document-unreadable = „{ $file }“ nelze přečíst jako { $kind }. Může být poškozený, nebo jiného typu, než říká jeho název. Pandoc, který jej čte, řekl: { $message }
core-import-document-pandoc-unreadable = co Pandoc udělal z „{ $file }“, nelze přečíst: { $error }
# The title of a document made of a file that has none, nor a name.
core-import-document-untitled = Bez názvu
core-import-document-plain-text = prostý text
core-import-document-notebook = sešit Jupyter

## What the one who brings a file in should know of it.

core-import-document-found = { $count ->
    [one] { $made ->
        [all] Byla nalezena { $count } citace, která ještě není přiřazena k některému z vašich záznamů; vytvořil ji citační manažer. Stojí v textu tak, jak byla napsána, a lze ji projít, až bude soubor načten, i později.
       *[none] Byla nalezena { $count } citace, která ještě není přiřazena k některému z vašich záznamů. Stojí v textu tak, jak byla napsána, a lze ji projít, až bude soubor načten, i později.
    }
    [few] { $made ->
        [all] Byly nalezeny { $count } citace, které ještě nejsou přiřazeny k vašim záznamům; všechny vytvořil citační manažer. Stojí v textu tak, jak byly napsány, a lze je projít, až bude soubor načten, i později.
        [some] Byly nalezeny { $count } citace, které ještě nejsou přiřazeny k vašim záznamům; { $some } z nich vytvořil citační manažer. Stojí v textu tak, jak byly napsány, a lze je projít, až bude soubor načten, i později.
       *[none] Byly nalezeny { $count } citace, které ještě nejsou přiřazeny k vašim záznamům. Stojí v textu tak, jak byly napsány, a lze je projít, až bude soubor načten, i později.
    }
   *[other] { $made ->
        [all] Bylo nalezeno { $count } citací, které ještě nejsou přiřazeny k vašim záznamům; všechny vytvořil citační manažer. Stojí v textu tak, jak byly napsány, a lze je projít, až bude soubor načten, i později.
        [some] Bylo nalezeno { $count } citací, které ještě nejsou přiřazeny k vašim záznamům; { $some } z nich vytvořil citační manažer. Stojí v textu tak, jak byly napsány, a lze je projít, až bude soubor načten, i později.
       *[none] Bylo nalezeno { $count } citací, které ještě nejsou přiřazeny k vašim záznamům. Stojí v textu tak, jak byly napsány, a lze je projít, až bude soubor načten, i později.
    }
}
core-import-document-endnote = { $count ->
    [one] { $count } citace vytvořená EndNotem je načtena jako text, který zobrazuje, a není mezi nepřiřazenými citacemi: co EndNote o dílech říká, nelze přečíst.
    [few] { $count } citace vytvořené EndNotem jsou načteny jako text, který zobrazují, a nejsou mezi nepřiřazenými citacemi: co EndNote o dílech říká, nelze přečíst.
   *[other] { $count } citací vytvořených EndNotem je načteno jako text, který zobrazují, a není mezi nepřiřazenými citacemi: co EndNote o dílech říká, nelze přečíst.
}
core-import-document-bookmarks = { $count ->
    [one] Soubor má { $count } citaci v záložce a nelze přečíst, co cituje: zůstává jen jako text. Zotero ukládá citace jinak, když se to zvolí v jeho nastavení dokumentu.
    [few] Soubor má { $count } citace v záložkách a nelze přečíst, co citují: zůstávají jen jako text. Zotero ukládá citace jinak, když se to zvolí v jeho nastavení dokumentu.
   *[other] Soubor má { $count } citací v záložkách a nelze přečíst, co citují: zůstávají jen jako text. Zotero ukládá citace jinak, když se to zvolí v jeho nastavení dokumentu.
}
core-import-document-bibliography = Soubor má bibliografii pod nadpisem „{ $heading }“. Načte se jako text, stejně jako vše ostatní. Glaukopis vytvoří vlastní bibliografii z toho, co se cituje.
core-import-document-bibliography-made = Soubor má bibliografii, kterou vytvořil jeho citační manažer. Načte se jako text, stejně jako vše ostatní. Glaukopis vytvoří vlastní bibliografii z toho, co se cituje.
core-import-document-tracked = Soubor má sledované změny. Text je načten tak, jak stojí po přijetí všech.
core-import-document-comments = Soubor má komentáře na okraji, které jsou vynechány.
core-import-document-heading-notes = { $count ->
    [one] Poznámka k nadpisu stojí na začátku textu pod ním: nadpis poznámku mít nemůže.
    [few] { $count } poznámky k nadpisům stojí na začátku textu pod nimi: nadpis poznámku mít nemůže.
   *[other] { $count } poznámek k nadpisům stojí na začátku textu pod nimi: nadpis poznámku mít nemůže.
}
core-import-document-headings = { $count ->
    [one] { $count } nadpis v citátu, seznamu nebo tabulce je načten jako odstavec tučně.
    [few] { $count } nadpisy v citátu, seznamu nebo tabulce jsou načteny jako odstavce tučně.
   *[other] { $count } nadpisů v citátu, seznamu nebo tabulce je načteno jako odstavce tučně.
}
core-import-document-rules = { $count ->
    [one] { $count } vodorovná čára je vynechána.
    [few] { $count } vodorovné čáry jsou vynechány.
   *[other] { $count } vodorovných čar je vynecháno.
}
core-import-document-raw = { $count ->
    [one] { $count } úsek kódu HTML nebo TeX je vynechán.
    [few] { $count } úseky kódu HTML nebo TeX jsou vynechány.
   *[other] { $count } úseků kódu HTML nebo TeX je vynecháno.
}
core-import-document-pictures-wanting = { $count ->
    [one] { $count } obrázek, který soubor obsahuje, není v přečteném textu a je vynechán. Může stát v záhlaví či zápatí stránek, nebo v kresbě.
    [few] { $count } obrázky, které soubor obsahuje, nejsou v přečteném textu a jsou vynechány. Mohou stát v záhlaví či zápatí stránek, nebo v kresbě.
   *[other] { $count } obrázků, které soubor obsahuje, není v přečteném textu a je vynecháno. Mohou stát v záhlaví či zápatí stránek, nebo v kresbě.
}

## A picture of a file brought in that is left out, and why.

core-import-document-picture-left-out = Obrázek „{ $name }“ je vynechán: { $why }.
core-import-document-picture-kind = je typu, který se nečte ({ $kind })
core-import-document-picture-not-read = není to obrázek typu, který se čte
core-import-document-picture-unreadable = nelze jej přečíst
core-import-document-picture-network = je na síti a odtud se nic nestahuje
core-import-document-picture-not-taken-out = nelze jej ze souboru vyjmout
core-import-document-picture-outside = není v souboru, ale jinde v tomto počítači, a odtud se nebere
core-import-document-picture-outside-folder = je mimo složku načítaného souboru a čtou se jen soubory z této složky a jejích podsložek
core-import-document-picture-not-found = nebyl nalezen tam, kde načítaný soubor říká, že je
core-import-document-picture-too-large = je větší než 50 MB
core-import-document-picture-file-unreadable = soubor nelze přečíst

## What a file brought in takes in from other files (LaTeX's \input, the includes
## of reStructuredText, Org, AsciiDoc and Typst), and what was left out.
## $name is the file as the file brought in names it.

core-import-document-include-outside = Vkládaný soubor „{ $name }“ je mimo složku načítaného souboru a byl vynechán: čtou se jen soubory z této složky a jejích podsložek.
core-import-document-include-not-found = Vkládaný soubor „{ $name }“ nebyl ve složce načítaného souboru nalezen a byl vynechán.
core-import-document-include-network = Vkládaný soubor „{ $name }“ je na síti, odkud se nic nestahuje: byl vynechán.
core-import-document-include-unreadable = Vkládaný soubor „{ $name }“ nelze přečíst jako text (UTF-8) a byl vynechán.
core-import-document-include-circle = Soubor „{ $name }“ vkládá sám sebe, přes soubory, které vkládá; byl přečten jednou.
core-import-document-include-too-deep = Soubor „{ $name }“ byl vynechán: vkládané soubory vkládají další do větší hloubky než { $count }.
core-import-document-include-too-large = Soubor „{ $name }“ byl vynechán: s vkládanými soubory by měl víc než 50 MB.
# A Typst module imported as a whole (#import "file.typ" or #import "file.typ" as name).
core-import-document-include-module = Soubor Typst „{ $name }“ se importuje jako celek, pod vlastním názvem, což se zde nečte; byl vynechán. Co se z něj importuje jménem, se čte.

## A file of text that is neither UTF-8 nor UTF-16, brought in as references, a document or a table.

# $name is the name of the file.
core-import-read-as-western = „{ $name }“ není zapsán v UTF-8 ani v UTF-16 a byl přečten jako západoevropský (Windows-1252). Písmena jiných abeced mohla vyjít špatně: chcete-li mít jistotu, uložte soubor jako UTF-8 a načtěte ho znovu.
