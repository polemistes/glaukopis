# What the core says of the library of references, in English.
# See locales/README.md.

## The authors of a reference, as the lists show them.

core-library-two-names = { $first } e { $second }
core-library-three-names = { $first }, { $second } e { $third }
core-library-et-al = { $first } et al.
# The names of the editors, where a work has editors and no authors.
core-library-edited = { $count ->
    [one] { $names } (ed.)
    [many] { $names } (eds.)
   *[other] { $names } (eds.)
}

## Reading the library, and a reference as it is typed.

# A fault in the file of the library, and the line it is on.
core-library-line = linha { $line }: { $message }
core-library-line-sentence = Linha { $line }: { $message }.
core-library-key-changed = a chave «{ $from }» foi mudada para «{ $to }»
core-library-no-entry = Não há aqui nenhuma entrada. Uma entrada começa por @ e o seu tipo, como em @book{"{"}chave, …{"}"}.
core-library-many-entries = Há aqui { $count } entradas; espera-se uma.

## Changing a reference.

core-library-bad-key = «{ $key }» não pode servir de chave de citação.
core-library-key-letters = Uma chave de citação só pode ter letras, algarismos e - _ : . Experimente «{ $key }».
core-library-key-taken = A chave de citação «{ $key }» já está em uso.
core-library-no-type = A referência não tem tipo de publicação.
core-library-not-a-type = «{ $kind }» não é um tipo de publicação.
core-library-merge-itself = Uma entrada não pode ser fundida consigo mesma.

## What was not found, shown after "not found: ".

core-library-the-reference = a referência
core-library-the-stored-file = o ficheiro guardado { $path }
core-library-the-file = o ficheiro { $path }
core-library-file-is-program = «{ $name }» é um programa ou um script. O Glaukopis não inicia programas, e não o abre.
core-library-the-collection = a coleção
core-library-the-collection-to-put-in = a coleção onde a pôr
core-library-the-collection-to-move-to = a coleção para onde a mover

## Collections.

core-library-collection-needs-name = Uma coleção precisa de um nome.
core-library-collection-exists = Já há aqui uma coleção chamada «{ $name }».
core-library-collection-in-itself = Uma coleção não pode ser posta dentro de si mesma.

## The files of references.

core-library-not-in-library = «{ $path }» não é um caminho entre os ficheiros
core-library-not-a-file = { $path } não é um ficheiro

## The files of the library and their folders.

core-library-the-file-of-library = o ficheiro
core-library-the-folder = a pasta
core-library-needs-name = É preciso um nome.
core-library-name-too-long = Esse nome é demasiado longo.
core-library-folder-in-itself = Uma pasta não pode ser posta dentro de si mesma.
# Why a file was not given to the reference chosen for it, when files are gone through.
core-library-assign-file-gone = Um ficheiro não foi atribuído à sua referência: já não está entre os seus ficheiros.
core-library-assign-reference-gone = «{ $name }» não foi atribuído à sua referência: já não tem a referência.
core-library-assign-stored-gone = «{ $name }» não foi atribuído à sua referência: o ficheiro já não está onde estava guardado, { $path }.
# The library file has bytes that are not UTF-8, as an editor that saves in Latin-1 writes them; $aside is the name of the copy kept in the same folder.
core-library-not-utf8 = { $path } tem letras que não estão em UTF-8, como as escreve um editor que guarda noutra codificação. São lidas como �, e assim serão escritas; o ficheiro como estava fica guardado como { $aside } na mesma pasta.

# One place for files (ADR 0070).
# A file of a kind that has no thumbnail, or one that could not be read for it; the interface shows the kind's icon instead.
core-library-no-small = este tipo de ficheiro não se mostra em miniatura
# An image of the old store of pictures whose file was not there when it was taken into the library.
core-library-picture-missing = «{ $name }» não foi acrescentada aos ficheiros: falta o seu ficheiro.
# An image of the old store of pictures whose file does not hold what its name says.
core-library-picture-not-itself = «{ $name }» não foi acrescentada aos ficheiros: o seu ficheiro não é a imagem que era.
# Bookmarks in a file (sources in tabs, 2026-10-29).
core-library-too-many-bookmarks = Um ficheiro guarda no máximo { $most } marcadores.
core-library-bookmark-no-place = Um marcador tem de estar numa página do ficheiro.
