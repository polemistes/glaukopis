# What the core says of notes brought into Snippets from other programs, in English.
# See locales/README.md.

## Looking at what is to be read.

# $name is the folder or the file chosen.
core-notes-nothing-found = „{ $name }” nie zawiera notatek, które Glaukopis czyta: ani plików Markdown lub tekstowych (.md, .markdown, .txt), ani eksportu z Evernote (.enex), ani notatek Google Keep (.json), ani sekcji OneNote (.one).
# $message says why Pandoc cannot be used.
core-notes-without-pandoc = Notatki pisane w Markdownie czyta Pandoc, a teraz nie da się ich odczytać: { $message }
core-notes-evernote-links = Eksport z Evernote nie mówi, do której notatki prowadzi odnośnik: słowa takich odnośników zostają, połączenia między notatkami nie.
# $count is how many pages hold handwriting or drawings.
core-notes-onenote-ink = { $count ->
    [one] Jedna strona zawiera pismo odręczne lub rysunki, których się nie czyta.
    [few] { $count } strony zawierają pismo odręczne lub rysunki, których się nie czyta.
    [many] { $count } stron zawiera pismo odręczne lub rysunki, których się nie czyta.
   *[other] { $count } stron zawiera pismo odręczne lub rysunki, których się nie czyta.
}

## Reading.

core-notes-stopped = Czytanie notatek zostało przerwane.
# $name is the note's name, or its file; $message says what went wrong.
core-notes-unreadable = Nie udało się odczytać notatki „{ $name }”: { $message }
# $note is the note's name; $name the picture or file; $why one of the reasons below, or another.
core-notes-picture-left-out = W notatce „{ $note }” pominięto „{ $name }”: { $why }.
core-notes-file-unreadable = nie udało się odczytać pliku
core-notes-picture-outside = leży poza czytanym folderem, a przyjmuje się tylko pliki z tego folderu i spod niego
core-notes-picture-not-found = nie znaleziono tego w tym, co jest czytane
core-notes-too-large = „{ $file }” jest większy, niż Glaukopis czyta, więc został pominięty.
core-notes-evernote-unreadable = Nie udało się odczytać „{ $file }” jako eksportu z Evernote: { $message }
# $file is a file of OneNote, or a page of one; $message says what went wrong.
core-notes-onenote-unreadable = Nie udało się odczytać „{ $file }” jako pliku OneNote: { $message }
core-notes-onenote-broke = Nie udało się odczytać „{ $file }” jako pliku OneNote: czytanie się urwało.
core-notes-onenote-not-started = Nie udało się odczytać plików OneNote, bo nie dało się uruchomić procesu, który by je czytał: { $message }
# $why is one of the two reasons below, or another.
core-notes-onenote-given-up = Zaniechano czytania plików OneNote: { $why }
core-notes-onenote-time = trwało to zbyt długo
core-notes-onenote-memory = zajęło to więcej pamięci, niż wolno
core-notes-onenote-not-stored = OneNote nie zapisał tego w pliku
core-notes-encrypted = { $count ->
    [one] { $count } notatka zawiera tekst, który Evernote trzyma zaszyfrowany. Ten tekst pominięto.
    [few] { $count } notatki zawierają tekst, który Evernote trzyma zaszyfrowany. Ten tekst pominięto.
    [many] { $count } notatek zawiera tekst, który Evernote trzyma zaszyfrowany. Ten tekst pominięto.
   *[other] { $count } notatek zawiera tekst, który Evernote trzyma zaszyfrowany. Ten tekst pominięto.
}
