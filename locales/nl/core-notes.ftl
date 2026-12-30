# What the core says of notes brought into Snippets from other programs, in English.
# See locales/README.md.

## Looking at what is to be read.

# $name is the folder or the file chosen.
core-notes-nothing-found = ‘{ $name }’ bevat geen notities die Glaukopis leest: geen bestanden met Markdown of tekst (.md, .markdown, .txt), geen export van Evernote (.enex), geen notities van Google Keep (.json), en geen sectie van OneNote (.one).
# $message says why Pandoc cannot be used.
core-notes-without-pandoc = De notities die in Markdown zijn geschreven, worden door Pandoc gelezen, en kunnen nu niet worden gelezen: { $message }
core-notes-evernote-links = De export van Evernote zegt niet naar welke notitie een link leidt: de woorden van zulke links blijven behouden, de links tussen de notities niet.
# $count is how many pages hold handwriting or drawings.
core-notes-onenote-ink = { $count ->
    [one] Eén pagina bevat handschrift of tekeningen, die niet worden gelezen.
   *[other] { $count } pagina's bevatten handschrift of tekeningen, die niet worden gelezen.
}

## Reading.

core-notes-stopped = Het lezen van de notities is gestopt.
# $name is the note's name, or its file; $message says what went wrong.
core-notes-unreadable = De notitie ‘{ $name }’ kon niet worden gelezen: { $message }
# $note is the note's name; $name the picture or file; $why one of the reasons below, or another.
core-notes-picture-left-out = In de notitie ‘{ $note }’ is ‘{ $name }’ weggelaten: { $why }.
core-notes-file-unreadable = het bestand kon niet worden gelezen
core-notes-picture-outside = het ligt buiten de map die wordt gelezen, en alleen de bestanden in die map en daaronder worden opgenomen
core-notes-picture-not-found = het is niet gevonden in wat wordt gelezen
core-notes-too-large = ‘{ $file }’ is groter dan Glaukopis leest, en is weggelaten.
core-notes-evernote-unreadable = ‘{ $file }’ kon niet als export van Evernote worden gelezen: { $message }
# $file is a file of OneNote, or a page of one; $message says what went wrong.
core-notes-onenote-unreadable = ‘{ $file }’ kon niet als bestand van OneNote worden gelezen: { $message }
core-notes-onenote-broke = ‘{ $file }’ kon niet als bestand van OneNote worden gelezen: het lezen ervan brak af.
core-notes-onenote-not-started = De bestanden van OneNote konden niet worden gelezen, omdat er geen proces kon worden gestart om ze in te lezen: { $message }
# $why is one of the two reasons below, or another.
core-notes-onenote-given-up = Het lezen van de bestanden van OneNote is opgegeven: { $why }
core-notes-onenote-time = het duurde te lang
core-notes-onenote-memory = het gebruikte meer geheugen dan is toegestaan
core-notes-onenote-not-stored = OneNote had het niet in het bestand opgeslagen
core-notes-encrypted = { $count ->
    [one] { $count } notitie bevat tekst die Evernote versleuteld bewaart. Die tekst is weggelaten.
   *[other] { $count } notities bevatten tekst die Evernote versleuteld bewaart. Die tekst is weggelaten.
}
