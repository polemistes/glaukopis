# What the core says of notes brought into Snippets from other programs, in English.
# See locales/README.md.

## Looking at what is to be read.

# $name is the folder or the file chosen.
core-notes-nothing-found = „{ $name }“ neobsahuje žádné poznámky, které Glaukopis čte: žádné soubory s Markdownem nebo textem (.md, .markdown, .txt), žádný export z Evernotu (.enex), žádné poznámky z Google Keepu (.json) a žádný oddíl z OneNotu (.one).
# $message says why Pandoc cannot be used.
core-notes-without-pandoc = Poznámky napsané v Markdownu čte Pandoc a teď je nelze přečíst: { $message }
core-notes-evernote-links = Export z Evernotu neříká, na kterou poznámku odkaz vede: slova takových odkazů zůstala, odkazy mezi poznámkami ne.
# $count is how many pages hold handwriting or drawings.
core-notes-onenote-ink = { $count ->
    [one] Jedna stránka obsahuje rukopis nebo kresby, které se nečtou.
    [few] { $count } stránky obsahují rukopis nebo kresby, které se nečtou.
   *[other] { $count } stránek obsahuje rukopis nebo kresby, které se nečtou.
}

## Reading.

core-notes-stopped = Čtení poznámek bylo zastaveno.
# $name is the note's name, or its file; $message says what went wrong.
core-notes-unreadable = Poznámku „{ $name }“ nelze přečíst: { $message }
# $note is the note's name; $name the picture or file; $why one of the reasons below, or another.
core-notes-picture-left-out = V poznámce „{ $note }“ je „{ $name }“ vynecháno: { $why }.
core-notes-file-unreadable = soubor nelze přečíst
core-notes-picture-outside = leží mimo čtenou složku a přidávají se jen soubory z této složky a jejích podsložek
core-notes-picture-not-found = nebylo to nalezeno v tom, co se čte
core-notes-too-large = „{ $file }“ je větší, než Glaukopis čte, a je vynecháno.
core-notes-evernote-unreadable = „{ $file }“ nelze přečíst jako export z Evernotu: { $message }
# $file is a file of OneNote, or a page of one; $message says what went wrong.
core-notes-onenote-unreadable = „{ $file }“ nelze přečíst jako soubor OneNotu: { $message }
core-notes-onenote-broke = „{ $file }“ nelze přečíst jako soubor OneNotu: jeho čtení se přerušilo.
core-notes-onenote-not-started = Soubory OneNotu nelze přečíst, protože nelze spustit proces, v němž by se četly: { $message }
# $why is one of the two reasons below, or another.
core-notes-onenote-given-up = Od čtení souborů OneNotu bylo upuštěno: { $why }
core-notes-onenote-time = trvalo příliš dlouho
core-notes-onenote-memory = potřebovalo víc paměti, než smí
core-notes-onenote-not-stored = OneNote to do souboru neuložil
core-notes-encrypted = { $count ->
    [one] { $count } poznámka obsahuje text, který Evernote uchovává zašifrovaný. Tento text byl vynechán.
    [few] { $count } poznámky obsahují text, který Evernote uchovává zašifrovaný. Tento text byl vynechán.
   *[other] { $count } poznámek obsahuje text, který Evernote uchovává zašifrovaný. Tento text byl vynechán.
}
