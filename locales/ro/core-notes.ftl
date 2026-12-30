# What the core says of notes brought into Snippets from other programs, in English.
# See locales/README.md.

## Looking at what is to be read.

# $name is the folder or the file chosen.
core-notes-nothing-found = „{ $name }” nu cuprinde note pe care să le citească Glaukopis: niciun fișier Markdown sau text (.md, .markdown, .txt), niciun export din Evernote (.enex), nicio notă din Google Keep (.json) și nicio secțiune din OneNote (.one).
# $message says why Pandoc cannot be used.
core-notes-without-pandoc = Notele scrise în Markdown sunt citite de Pandoc și nu se pot citi acum: { $message }
core-notes-evernote-links = Exportul din Evernote nu spune la ce notă duce un link: cuvintele unor asemenea linkuri se păstrează, linkurile dintre note nu.
# $count is how many pages hold handwriting or drawings.
core-notes-onenote-ink = { $count ->
    [one] O pagină cuprinde scris de mână sau desene, care nu se citesc.
    [few] { $count } pagini cuprind scris de mână sau desene, care nu se citesc.
   *[other] { $count } de pagini cuprind scris de mână sau desene, care nu se citesc.
}

## Reading.

core-notes-stopped = Citirea notelor a fost oprită.
# $name is the note's name, or its file; $message says what went wrong.
core-notes-unreadable = Nota „{ $name }” nu s-a putut citi: { $message }
# $note is the note's name; $name the picture or file; $why one of the reasons below, or another.
core-notes-picture-left-out = În nota „{ $note }”, „{ $name }” este lăsat afară: { $why }.
core-notes-file-unreadable = fișierul nu s-a putut citi
core-notes-picture-outside = se află în afara dosarului care se citește, și se iau numai fișierele din acel dosar și de sub el
core-notes-picture-not-found = nu a fost găsit în ce se citește
core-notes-too-large = „{ $file }” este mai mare decât citește Glaukopis și este lăsat afară.
core-notes-evernote-unreadable = „{ $file }” nu s-a putut citi ca export din Evernote: { $message }
# $file is a file of OneNote, or a page of one; $message says what went wrong.
core-notes-onenote-unreadable = „{ $file }” nu s-a putut citi ca fișier OneNote: { $message }
core-notes-onenote-broke = „{ $file }” nu s-a putut citi ca fișier OneNote: citirea lui s-a întrerupt.
core-notes-onenote-not-started = Fișierele OneNote nu s-au putut citi, fiindcă nu s-a putut porni niciun proces care să le citească: { $message }
# $why is one of the two reasons below, or another.
core-notes-onenote-given-up = Citirea fișierelor OneNote a fost abandonată: { $why }
core-notes-onenote-time = a durat prea mult
core-notes-onenote-memory = a luat mai multă memorie decât are voie
core-notes-onenote-not-stored = OneNote nu l-a păstrat în fișier
core-notes-encrypted = { $count ->
    [one] { $count } notă cuprinde text pe care Evernote îl ține criptat. Acel text a fost lăsat afară.
    [few] { $count } note cuprind text pe care Evernote îl ține criptat. Acel text a fost lăsat afară.
   *[other] { $count } de note cuprind text pe care Evernote îl ține criptat. Acel text a fost lăsat afară.
}
