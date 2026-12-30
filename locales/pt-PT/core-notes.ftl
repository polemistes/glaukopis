# What the core says of notes brought into Snippets from other programs, in English.
# See locales/README.md.

## Looking at what is to be read.

# $name is the folder or the file chosen.
core-notes-nothing-found = «{ $name }» não contém notas que o Glaukopis leia: nem ficheiros de Markdown ou de texto (.md, .markdown, .txt), nem uma exportação do Evernote (.enex), nem notas do Google Keep (.json), nem uma secção do OneNote (.one).
# $message says why Pandoc cannot be used.
core-notes-without-pandoc = As notas escritas em Markdown são lidas pelo Pandoc, e não podem agora ser lidas: { $message }
core-notes-evernote-links = A exportação do Evernote não diz a que nota uma ligação leva: guardam-se as palavras dessas ligações, mas não as ligações entre as notas.
# $count is how many pages hold handwriting or drawings.
core-notes-onenote-ink = { $count ->
    [one] Uma página contém escrita à mão ou desenhos, que não se leem.
    [many] { $count } páginas contêm escrita à mão ou desenhos, que não se leem.
   *[other] { $count } páginas contêm escrita à mão ou desenhos, que não se leem.
}

## Reading.

core-notes-stopped = A leitura das notas foi interrompida.
# $name is the note's name, or its file; $message says what went wrong.
core-notes-unreadable = Não foi possível ler a nota «{ $name }»: { $message }
# $note is the note's name; $name the picture or file; $why one of the reasons below, or another.
core-notes-picture-left-out = Na nota «{ $note }», «{ $name }» fica de fora: { $why }.
core-notes-file-unreadable = não foi possível ler o ficheiro
core-notes-picture-outside = está fora da pasta que se lê, e só se tomam os ficheiros dessa pasta e abaixo dela
core-notes-picture-not-found = não foi encontrado no que se lê
core-notes-too-large = «{ $file }» é maior do que o Glaukopis lê, e fica de fora.
core-notes-evernote-unreadable = Não foi possível ler «{ $file }» como exportação do Evernote: { $message }
# $file is a file of OneNote, or a page of one; $message says what went wrong.
core-notes-onenote-unreadable = Não foi possível ler «{ $file }» como ficheiro do OneNote: { $message }
core-notes-onenote-broke = Não foi possível ler «{ $file }» como ficheiro do OneNote: a leitura interrompeu-se.
core-notes-onenote-not-started = Não foi possível ler os ficheiros do OneNote, porque não se conseguiu iniciar um processo em que os ler: { $message }
# $why is one of the two reasons below, or another.
core-notes-onenote-given-up = Desistiu-se de ler os ficheiros do OneNote: { $why }
core-notes-onenote-time = demorou demasiado
core-notes-onenote-memory = ocupou mais memória do que pode
core-notes-onenote-not-stored = o OneNote não o tinha guardado no ficheiro
core-notes-encrypted = { $count ->
    [one] { $count } nota contém texto que o Evernote guarda cifrado. Esse texto ficou de fora.
    [many] { $count } notas contêm texto que o Evernote guarda cifrado. Esse texto ficou de fora.
   *[other] { $count } notas contêm texto que o Evernote guarda cifrado. Esse texto ficou de fora.
}
