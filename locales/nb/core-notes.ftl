# What the core says of notes brought into Snippets from other programs, in English.
# See locales/README.md.

## Looking at what is to be read.

# $name is the folder or the file chosen.
core-notes-nothing-found = «{ $name }» inneholder ingen notater som Glaukopis leser: ingen filer med Markdown eller tekst (.md, .markdown, .txt), ingen eksport fra Evernote (.enex), ingen notater fra Google Keep (.json) og ingen inndeling fra OneNote (.one).
# $message says why Pandoc cannot be used.
core-notes-without-pandoc = Notatene som er skrevet i Markdown, leses av Pandoc, og kan ikke leses nå: { $message }
core-notes-evernote-links = Eksporten fra Evernote sier ikke hvilket notat en lenke fører til: ordene i slike lenker beholdes, lenkene mellom notatene gjør det ikke.
# $count is how many pages hold handwriting or drawings.
core-notes-onenote-ink = { $count ->
    [one] Én side inneholder håndskrift eller tegninger, som ikke leses.
   *[other] { $count } sider inneholder håndskrift eller tegninger, som ikke leses.
}

## Reading.

core-notes-stopped = Lesingen av notatene ble stoppet.
# $name is the note's name, or its file; $message says what went wrong.
core-notes-unreadable = Notatet «{ $name }» kunne ikke leses: { $message }
# $note is the note's name; $name the picture or file; $why one of the reasons below, or another.
core-notes-picture-left-out = I notatet «{ $note }» er «{ $name }» utelatt: { $why }.
core-notes-file-unreadable = filen kunne ikke leses
core-notes-picture-outside = den ligger utenfor mappen som leses, og bare filene i den mappen og under den hentes inn
core-notes-picture-not-found = den ble ikke funnet i det som leses
core-notes-too-large = «{ $file }» er større enn Glaukopis leser, og er utelatt.
core-notes-evernote-unreadable = «{ $file }» kunne ikke leses som en eksport fra Evernote: { $message }
# $file is a file of OneNote, or a page of one; $message says what went wrong.
core-notes-onenote-unreadable = «{ $file }» kunne ikke leses som en fil fra OneNote: { $message }
core-notes-onenote-broke = «{ $file }» kunne ikke leses som en fil fra OneNote: lesingen av den brøt av.
core-notes-onenote-not-started = Filene fra OneNote kunne ikke leses, fordi ingen prosess kunne startes for å lese dem i: { $message }
# $why is one of the two reasons below, or another.
core-notes-onenote-given-up = Lesingen av filene fra OneNote ble gitt opp: { $why }
core-notes-onenote-time = det tok for lang tid
core-notes-onenote-memory = det tok mer minne enn det får
core-notes-onenote-not-stored = OneNote hadde ikke lagret den i filen
core-notes-encrypted = { $count ->
    [one] { $count } notat inneholder tekst som Evernote holder kryptert. Den teksten ble utelatt.
   *[other] { $count } notater inneholder tekst som Evernote holder kryptert. Den teksten ble utelatt.
}
