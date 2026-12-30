# What the core says of notes brought into Snippets from other programs, in English.
# See locales/README.md.

## Looking at what is to be read.

# $name is the folder or the file chosen.
core-notes-nothing-found = En «{ $name }» no hay notas que Glaukopis lea: ni archivos de Markdown o de texto (.md, .markdown, .txt), ni una exportación de Evernote (.enex), ni notas de Google Keep (.json), ni secciones de OneNote (.one).
# $message says why Pandoc cannot be used.
core-notes-without-pandoc = Las notas escritas en Markdown las lee Pandoc, y ahora no se pueden leer: { $message }
core-notes-evernote-links = La exportación de Evernote no dice a qué nota lleva un enlace: se conservan las palabras de esos enlaces, pero no los enlaces entre las notas.
# $count is how many pages hold handwriting or drawings.
core-notes-onenote-ink = { $count ->
    [one] Una página tiene escritura a mano o dibujos, que no se leen.
    [many] { $count } de páginas tienen escritura a mano o dibujos, que no se leen.
   *[other] { $count } páginas tienen escritura a mano o dibujos, que no se leen.
}

## Reading.

core-notes-stopped = Se detuvo la lectura de las notas.
# $name is the note's name, or its file; $message says what went wrong.
core-notes-unreadable = No se pudo leer la nota «{ $name }»: { $message }
# $note is the note's name; $name the picture or file; $why one of the reasons below, or another.
core-notes-picture-left-out = En la nota «{ $note }», «{ $name }» se deja fuera: { $why }.
core-notes-file-unreadable = no se pudo leer el archivo
core-notes-picture-outside = está fuera de la carpeta que se lee, y solo se toman los archivos de esa carpeta y de las que contiene
core-notes-picture-not-found = no se encontró en lo que se lee
core-notes-too-large = «{ $file }» es más grande de lo que Glaukopis lee, y se deja fuera.
core-notes-evernote-unreadable = No se pudo leer «{ $file }» como una exportación de Evernote: { $message }
# $file is a file of OneNote, or a page of one; $message says what went wrong.
core-notes-onenote-unreadable = No se pudo leer «{ $file }» como un archivo de OneNote: { $message }
core-notes-onenote-broke = No se pudo leer «{ $file }» como un archivo de OneNote: la lectura se interrumpió.
core-notes-onenote-not-started = No se pudieron leer los archivos de OneNote, porque no se pudo iniciar un proceso en que leerlos: { $message }
# $why is one of the two reasons below, or another.
core-notes-onenote-given-up = Se abandonó la lectura de los archivos de OneNote: { $why }
core-notes-onenote-time = tardaba demasiado
core-notes-onenote-memory = ocupaba más memoria de la permitida
core-notes-onenote-not-stored = OneNote no había guardado su contenido en el archivo
core-notes-encrypted = { $count ->
    [one] { $count } nota tiene texto que Evernote guarda cifrado. Ese texto se dejó fuera.
    [many] { $count } de notas tienen texto que Evernote guarda cifrado. Ese texto se dejó fuera.
   *[other] { $count } notas tienen texto que Evernote guarda cifrado. Ese texto se dejó fuera.
}
