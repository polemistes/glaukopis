# What the core says of the library of references, in English.
# See locales/README.md.

## The authors of a reference, as the lists show them.

core-library-two-names = { $first } y { $second }
core-library-three-names = { $first }, { $second } y { $third }
core-library-et-al = { $first } et al.
# The names of the editors, where a work has editors and no authors.
core-library-edited = { $count ->
    [one] { $names } (ed.)
    [many] { $names } (eds.)
   *[other] { $names } (eds.)
}

## Reading the library, and a reference as it is typed.

# A fault in the file of the library, and the line it is on.
core-library-line = línea { $line }: { $message }
core-library-line-sentence = Línea { $line }: { $message }.
core-library-key-changed = la clave «{ $from }» se cambió a «{ $to }»
core-library-no-entry = Aquí no hay ninguna entrada. Una entrada empieza con @ y su tipo, como en @book{"{"}clave, …{"}"}.
core-library-many-entries = Aquí hay { $count } entradas; se espera una.

## Changing a reference.

core-library-bad-key = «{ $key }» no se puede usar como clave de cita.
core-library-key-letters = Una clave de cita solo puede tener letras, dígitos y - _ : . Pruebe con «{ $key }».
core-library-key-taken = La clave de cita «{ $key }» ya está en uso.
core-library-no-type = La referencia no tiene tipo de publicación.
core-library-not-a-type = «{ $kind }» no es un tipo de publicación.
core-library-merge-itself = Una entrada no se puede fusionar consigo misma.

## What was not found, shown after "not found: ".

core-library-the-reference = la referencia
core-library-the-stored-file = el archivo almacenado { $path }
core-library-the-file = el archivo { $path }
core-library-file-is-program = «{ $name }» es un programa o un script. Glaukopis no inicia programas, y no se abre.
core-library-the-collection = la colección
core-library-the-collection-to-put-in = la colección en la que ponerla
core-library-the-collection-to-move-to = la colección a la que moverla

## Collections.

core-library-collection-needs-name = Una colección necesita un nombre.
core-library-collection-exists = Aquí ya hay una colección llamada «{ $name }».
core-library-collection-in-itself = Una colección no se puede poner dentro de sí misma.

## The files of references.

core-library-not-in-library = «{ $path }» no es una ruta entre los archivos
core-library-not-a-file = { $path } no es un archivo

## The files of the library and their folders.

core-library-the-file-of-library = el archivo
core-library-the-folder = la carpeta
core-library-needs-name = Hace falta un nombre.
core-library-name-too-long = Ese nombre es demasiado largo.
core-library-folder-in-itself = Una carpeta no se puede poner dentro de sí misma.
# Why a file was not given to the reference chosen for it, when files are gone through.
core-library-assign-file-gone = Un archivo no se asignó a su referencia: ya no está entre sus archivos.
core-library-assign-reference-gone = «{ $name }» no se asignó a su referencia: ya no tiene esa referencia.
core-library-assign-stored-gone = «{ $name }» no se asignó a su referencia: el archivo ya no está donde se guardaba, { $path }.
# The library file has bytes that are not UTF-8, as an editor that saves in Latin-1 writes them; $aside is the name of the copy kept in the same folder.
core-library-not-utf8 = { $path } tiene letras que no están en UTF-8, como las escribe un editor que guarda en otra codificación. Se leen como �, y así se escribirán; el archivo tal como estaba se conserva como { $aside } en la misma carpeta.

# One place for files (ADR 0070).
# A file of a kind that has no thumbnail, or one that could not be read for it; the interface shows the kind's icon instead.
core-library-no-small = este tipo de archivo no se muestra en pequeño
# An image of the old store of pictures whose file was not there when it was taken into the library.
core-library-picture-missing = «{ $name }» no se incorporó a los archivos: falta su archivo.
# An image of the old store of pictures whose file does not hold what its name says.
core-library-picture-not-itself = «{ $name }» no se incorporó a los archivos: su archivo no es la imagen que era.
# Bookmarks in a file (sources in tabs, 2026-10-29).
core-library-too-many-bookmarks = Un archivo guarda como mucho { $most } marcadores.
core-library-bookmark-no-place = Un marcador tiene que estar en una página del archivo.
