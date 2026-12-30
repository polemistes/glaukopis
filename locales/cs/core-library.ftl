# What the core says of the library of references, in English.
# See locales/README.md.

## The authors of a reference, as the lists show them.

core-library-two-names = { $first } a { $second }
core-library-three-names = { $first }, { $second } a { $third }
core-library-et-al = { $first } et al.
# The names of the editors, where a work has editors and no authors.
core-library-edited = { $count ->
    [one] { $names } (ed.)
    [few] { $names } (eds.)
   *[other] { $names } (eds.)
}

## Reading the library, and a reference as it is typed.

# A fault in the file of the library, and the line it is on.
core-library-line = řádek { $line }: { $message }
core-library-line-sentence = Řádek { $line }: { $message }.
core-library-key-changed = klíč „{ $from }“ byl změněn na „{ $to }“
core-library-no-entry = Není tu žádný záznam. Záznam začíná znakem @ a svým typem, například @book{"{"}klíč, …{"}"}.
core-library-many-entries = { $count ->
    [one] Je tu { $count } záznam; očekává se jeden.
    [few] Jsou tu { $count } záznamy; očekává se jeden.
   *[other] Je tu { $count } záznamů; očekává se jeden.
}

## Changing a reference.

core-library-bad-key = „{ $key }“ nelze použít jako citační klíč.
core-library-key-letters = Citační klíč smí obsahovat jen písmena, číslice a - _ : . Zkuste „{ $key }“.
core-library-key-taken = Citační klíč „{ $key }“ se už používá.
core-library-no-type = Záznam nemá typ publikace.
core-library-not-a-type = „{ $kind }“ není typ publikace.
core-library-merge-itself = Záznam nelze sloučit sám se sebou.

## What was not found, shown after "not found: ".

core-library-the-reference = záznam
core-library-the-stored-file = uložený soubor { $path }
core-library-the-file = soubor { $path }
core-library-file-is-program = „{ $name }“ je program nebo skript. Glaukopis žádné programy nespouští, takže se neotevře.
core-library-the-collection = sbírka
core-library-the-collection-to-put-in = sbírka, do níž má být vložen
core-library-the-collection-to-move-to = sbírka, do níž má být přesunut

## Collections.

core-library-collection-needs-name = Sbírka potřebuje název.
core-library-collection-exists = Sbírka s názvem „{ $name }“ tu už je.
core-library-collection-in-itself = Sbírku nelze vložit do ní samé.

## The files of references.

core-library-not-in-library = „{ $path }“ není cesta v rámci vašich souborů
core-library-not-a-file = { $path } není soubor

## The files of the library and their folders.

core-library-the-file-of-library = soubor
core-library-the-folder = složka
core-library-needs-name = Je potřeba název.
core-library-name-too-long = Ten název je příliš dlouhý.
core-library-folder-in-itself = Složku nelze vložit do ní samé.
# Why a file was not given to the reference chosen for it, when files are gone through.
core-library-assign-file-gone = Jeden soubor nebyl přiřazen ke svému záznamu: už není mezi vašimi soubory.
core-library-assign-reference-gone = „{ $name }“ nebyl přiřazen ke svému záznamu: záznam už nemáte.
core-library-assign-stored-gone = „{ $name }“ nebyl přiřazen ke svému záznamu: soubor už není tam, kde byl uchováván, { $path }.
# The library file has bytes that are not UTF-8, as an editor that saves in Latin-1 writes them; $aside is the name of the copy kept in the same folder.
core-library-not-utf8 = { $path } obsahuje písmena, která nejsou v UTF-8, jak je zapisuje editor, který ukládá v jiném kódování. Čtou se jako � a tak se i zapíšou; soubor v původní podobě je uchován jako { $aside } v téže složce.

# One place for files (ADR 0070).
# A file of a kind that has no thumbnail, or one that could not be read for it; the interface shows the kind's icon instead.
core-library-no-small = tento typ souboru se nezobrazuje jako miniatura
# An image of the old store of pictures whose file was not there when it was taken into the library.
core-library-picture-missing = „{ $name }“ nebyl zařazen mezi soubory: jeho soubor chybí.
# An image of the old store of pictures whose file does not hold what its name says.
core-library-picture-not-itself = „{ $name }“ nebyl zařazen mezi soubory: jeho soubor není ten obrázek, kterým byl.
# Bookmarks in a file (sources in tabs, 2026-10-29).
core-library-too-many-bookmarks = Soubor může mít nejvýše { $most } záložek.
core-library-bookmark-no-place = Záložka musí být u některé stránky souboru.
