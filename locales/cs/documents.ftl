# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Soubor k načtení
documents-filter = Textové soubory
documents-filter-all = Všechny soubory
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = Importovat do prvku „{ $name }“
documents-title-element = Importovat do tohoto prvku
documents-title-project = Importovat dokument
documents-reading = Čte se { $file }…
documents-no-pandoc = Soubory tohoto druhu čte Pandoc, který není nainstalován nebo nebyl nalezen. Kde je, lze říci v nastavení.
documents-unread = Soubor nelze přečíst.
documents-title = Název
# What a document made of a file is called when the file has no title.
documents-untitled = Bez názvu

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = Typ dokumentu
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = Nadpis { $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = Vynechat čísla ({ $count })
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = bez názvu

## What the file holds, under the number of each.

documents-parts = { $count ->
    [one] Součást
    [few] Součásti
   *[other] Součástí
}
documents-words = { $count ->
    [one] Slovo
    [few] Slova
   *[other] Slov
}
documents-notes = { $count ->
    [one] Poznámka
    [few] Poznámky
   *[other] Poznámek
}
documents-figures = { $count ->
    [one] Obrázek
    [few] Obrázky
   *[other] Obrázků
}
documents-tables = { $count ->
    [one] Tabulka
    [few] Tabulky
   *[other] Tabulek
}
documents-equations = { $count ->
    [one] Rovnice
    [few] Rovnice
   *[other] Rovnic
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = Díla z vašich záznamů jsou citována { $cited ->
        [1] jednou
        [2] dvakrát
       *[other] { $cited }krát
    }.
documents-cited-not-in-library = Díla, která mezi vašimi záznamy nejsou, jsou citována { $missing ->
        [1] jednou
        [2] dvakrát
       *[other] { $missing }krát
    }.
documents-cited-both = Díla z vašich záznamů jsou citována { $cited ->
        [1] jednou
        [2] dvakrát
       *[other] { $cited }krát
    }, díla, která mezi nimi nejsou, { $missing ->
        [1] jednou
        [2] dvakrát
       *[other] { $missing }krát
    }.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] Byla nalezena jedna citace.
    [few] Byly nalezeny { $count } citace.
   *[other] Bylo nalezeno { $count } citací.
}
documents-found-made = { $count ->
    [one] Byla nalezena jedna citace, vytvořená citačním manažerem.
    [few] Byly nalezeny { $count } citace, všechny vytvořené citačním manažerem.
   *[other] Bylo nalezeno { $count } citací, všechny vytvořené citačním manažerem.
}
documents-found-some-made = { $count ->
    [one] Byla nalezena { $count } citace, { $made } z nich vytvořená citačním manažerem.
    [few] Byly nalezeny { $count } citace, { $made } z nich vytvořené citačním manažerem.
   *[other] Bylo nalezeno { $count } citací, { $made } z nich vytvořených citačním manažerem.
}
documents-at-once = Převést citace ze Zotera, jejichž díla jsou mezi vašimi záznamy
documents-go-through-element = Projít citace, až bude soubor načten
documents-go-through-project = Projít citace, až bude dokument vytvořen

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Poznámky
documents-making = Načítá se soubor…
documents-make-element = Importovat
documents-make-project = Vytvořit dokument
documents-failed = Soubor nelze načíst.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Z prvku „{ $name }“
