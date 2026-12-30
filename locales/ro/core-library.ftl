# What the core says of the library of references, in English.
# See locales/README.md.

## The authors of a reference, as the lists show them.

core-library-two-names = { $first } și { $second }
core-library-three-names = { $first }, { $second } și { $third }
core-library-et-al = { $first } et al.
# The names of the editors, where a work has editors and no authors.
core-library-edited = { $count ->
    [one] { $names } (ed.)
    [few] { $names } (eds.)
   *[other] { $names } (eds.)
}

## Reading the library, and a reference as it is typed.

# A fault in the file of the library, and the line it is on.
core-library-line = rândul { $line }: { $message }
core-library-line-sentence = Rândul { $line }: { $message }.
core-library-key-changed = cheia „{ $from }” a fost schimbată în „{ $to }”
core-library-no-entry = Nu este nicio intrare aici. O intrare începe cu @ și tipul ei, ca în @book{"{"}cheie, …{"}"}.
core-library-many-entries = { $count ->
    [one] Este o intrare aici; se aștepta una.
    [few] Sunt { $count } intrări aici; se aștepta una.
   *[other] Sunt { $count } de intrări aici; se aștepta una.
}

## Changing a reference.

core-library-bad-key = „{ $key }” nu poate fi folosit drept cheie de citare.
core-library-key-letters = O cheie de citare poate avea numai litere, cifre și - _ : . Încercați „{ $key }”.
core-library-key-taken = Cheia de citare „{ $key }” este deja folosită.
core-library-no-type = Referința nu are tip de publicație.
core-library-not-a-type = „{ $kind }” nu este un tip de publicație.
core-library-merge-itself = O intrare nu poate fi unită cu ea însăși.

## What was not found, shown after "not found: ".

core-library-the-reference = referința
core-library-the-stored-file = fișierul păstrat { $path }
core-library-the-file = fișierul { $path }
core-library-file-is-program = „{ $name }” este un program sau un script. Glaukopis nu pornește programe, așa că nu este deschis.
core-library-the-collection = colecția
core-library-the-collection-to-put-in = colecția în care să fie pusă
core-library-the-collection-to-move-to = colecția în care să fie mutată

## Collections.

core-library-collection-needs-name = O colecție are nevoie de un nume.
core-library-collection-exists = Există deja aici o colecție numită „{ $name }”.
core-library-collection-in-itself = O colecție nu poate fi pusă înăuntrul ei însăși.

## The files of references.

core-library-not-in-library = „{ $path }” nu este o cale dintre fișiere
core-library-not-a-file = { $path } nu este un fișier

## The files of the library and their folders.

core-library-the-file-of-library = fișierul
core-library-the-folder = dosarul
core-library-needs-name = Este nevoie de un nume.
core-library-name-too-long = Numele acesta este prea lung.
core-library-folder-in-itself = Un dosar nu poate fi pus în el însuși.
# Why a file was not given to the reference chosen for it, when files are gone through.
core-library-assign-file-gone = Un fișier nu a fost atribuit referinței lui: nu mai este printre fișierele dumneavoastră.
core-library-assign-reference-gone = „{ $name }” nu a fost atribuit referinței lui: nu mai aveți referința.
core-library-assign-stored-gone = „{ $name }” nu a fost atribuit referinței lui: fișierul nu mai este unde se păstra, { $path }.
# The library file has bytes that are not UTF-8, as an editor that saves in Latin-1 writes them; $aside is the name of the copy kept in the same folder.
core-library-not-utf8 = { $path } are litere care nu sunt în UTF-8, cum le scrie un editor care salvează în altă codificare. Se citesc ca � și așa vor fi scrise; fișierul cum era se păstrează ca { $aside } în același dosar.

# One place for files (ADR 0070).
# A file of a kind that has no thumbnail, or one that could not be read for it; the interface shows the kind's icon instead.
core-library-no-small = acest tip de fișier nu se arată în mic
# An image of the old store of pictures whose file was not there when it was taken into the library.
core-library-picture-missing = „{ $name }” nu a fost preluată printre fișiere: fișierul ei lipsește.
# An image of the old store of pictures whose file does not hold what its name says.
core-library-picture-not-itself = „{ $name }” nu a fost preluată printre fișiere: fișierul ei nu este imaginea care era.
# Bookmarks in a file (sources in tabs, 2026-10-29).
core-library-too-many-bookmarks = { $most ->
    [one] Un fișier păstrează cel mult { $most } semn de carte.
    [few] Un fișier păstrează cel mult { $most } semne de carte.
   *[other] Un fișier păstrează cel mult { $most } de semne de carte.
}
core-library-bookmark-no-place = Un semn de carte trebuie să fie la o pagină a fișierului.
