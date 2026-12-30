# What the core says of the library of references, in English.
# See locales/README.md.

## The authors of a reference, as the lists show them.

core-library-two-names = { $first } og { $second }
core-library-three-names = { $first }, { $second } og { $third }
core-library-et-al = { $first } mfl.
# The names of the editors, where a work has editors and no authors.
core-library-edited = { $count ->
    [one] { $names } (red.)
   *[other] { $names } (red.)
}

## Reading the library, and a reference as it is typed.

# A fault in the file of the library, and the line it is on.
core-library-line = linje { $line }: { $message }
core-library-line-sentence = Linje { $line }: { $message }.
core-library-key-changed = nøkkelen «{ $from }» ble endret til «{ $to }»
core-library-no-entry = Her er det ingen oppføring. En oppføring begynner med @ og typen, som i @book{"{"}nøkkel, …{"}"}.
core-library-many-entries = { $count ->
    [one] Her er det én oppføring; én var ventet.
   *[other] Her er det { $count } oppføringer; én var ventet.
}

## Changing a reference.

core-library-bad-key = «{ $key }» kan ikke brukes som nøkkel.
core-library-key-letters = En nøkkel kan bare inneholde bokstaver, sifre og - _ : . Prøv «{ $key }».
core-library-key-taken = Nøkkelen «{ $key }» er allerede i bruk.
core-library-no-type = Referansen har ingen publikasjonstype.
core-library-not-a-type = «{ $kind }» er ikke en publikasjonstype.
core-library-merge-itself = En oppføring kan ikke slås sammen med seg selv.

## What was not found, shown after "not found: ".

core-library-the-reference = referansen
core-library-the-stored-file = den lagrede filen { $path }
core-library-the-file = filen { $path }
core-library-file-is-program = «{ $name }» er et program eller et skript. Glaukopis starter ingen programmer, og det åpnes ikke.
core-library-the-collection = samlingen
core-library-the-collection-to-put-in = samlingen den skulle legges i
core-library-the-collection-to-move-to = samlingen den skulle flyttes til

## Collections.

core-library-collection-needs-name = En samling må ha et navn.
core-library-collection-exists = Det finnes allerede en samling som heter «{ $name }» her.
core-library-collection-in-itself = En samling kan ikke legges inni seg selv.

## The files of references.

core-library-not-in-library = «{ $path }» er ikke en sti blant filene
core-library-not-a-file = { $path } er ikke en fil

## The files of the library and their folders.

core-library-the-file-of-library = filen
core-library-the-folder = mappen
core-library-needs-name = Det trengs et navn.
core-library-name-too-long = Det navnet er for langt.
core-library-folder-in-itself = En mappe kan ikke legges i seg selv.
# Why a file was not given to the reference chosen for it, when files are gone through.
core-library-assign-file-gone = En fil ble ikke gitt til referansen sin: den er ikke lenger blant filene dine.
core-library-assign-reference-gone = «{ $name }» ble ikke gitt til referansen sin: du har ikke lenger referansen.
core-library-assign-stored-gone = «{ $name }» ble ikke gitt til referansen sin: filen er ikke lenger der den ble lagret, { $path }.
# The library file has bytes that are not UTF-8, as an editor that saves in Latin-1 writes them; $aside is the name of the copy kept in the same folder.
core-library-not-utf8 = { $path } har bokstaver som ikke er i UTF-8, slik et redigeringsprogram som lagrer i en annen tegnkoding skriver dem. De leses som �, og blir skrevet slik; filen slik den var, er tatt vare på som { $aside } i samme mappe.

# One place for files (ADR 0070).
# A file of a kind that has no thumbnail, or one that could not be read for it; the interface shows the kind's icon instead.
core-library-no-small = denne filtypen vises ikke i liten størrelse
# An image of the old store of pictures whose file was not there when it was taken into the library.
core-library-picture-missing = «{ $name }» ble ikke tatt inn blant filene: filen mangler.
# An image of the old store of pictures whose file does not hold what its name says.
core-library-picture-not-itself = «{ $name }» ble ikke tatt inn blant filene: filen er ikke bildet den var.
# Bookmarks in a file (sources in tabs, 2026-10-29).
core-library-too-many-bookmarks = En fil kan ha høyst { $most } bokmerker.
core-library-bookmark-no-place = Et bokmerke må stå ved en side i filen.
