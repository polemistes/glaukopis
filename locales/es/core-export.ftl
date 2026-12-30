# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = La imagen «{ $name }» no está en este equipo, y se deja fuera.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] No se pudo poner el archivo de una imagen donde se hace el documento, y la imagen queda fuera de él: { $error }
    [many] No se pudieron poner los archivos de { $count } de imágenes donde se hace el documento, y las imágenes quedan fuera de él: { $error }
   *[other] No se pudieron poner los archivos de { $count } imágenes donde se hace el documento, y las imágenes quedan fuera de él: { $error }
}
core-export-cover-left-out = No se pudo poner la imagen de la cubierta donde se hace el libro, y el libro no tiene cubierta: { $error }
core-export-pages-uncounted = Algunas páginas no se cuentan. Este tipo de archivo cuenta todas las páginas, así que los números que siguen son más altos que en las páginas.
core-export-astray = { $count ->
    [one] Una remisión del texto apunta a algo que no se compone, o al número de algo que no lo tiene. Se compone como [?].
    [many] { $count } de remisiones del texto apuntan a lo que no se compone, o al número de lo que no lo tiene. Se componen como [?].
   *[other] { $count } remisiones del texto apuntan a lo que no se compone, o al número de lo que no lo tiene. Se componen como [?].
}
# What was left out of a file for Word or Writer by what was chosen: $name is what a numbering is called.
core-export-left-numbers = { $count ->
    [one] Un número de { $name } se deja fuera.
    [many] { $count } de números de { $name } se dejan fuera.
   *[other] { $count } números de { $name } se dejan fuera.
}
core-export-left-annotations = { $count ->
    [one] Una anotación se deja fuera.
    [many] { $count } de anotaciones se dejan fuera.
   *[other] { $count } anotaciones se dejan fuera.
}
core-export-left-boxes = { $count ->
    [one] Lo que un marco muestra en las páginas se deja fuera.
    [many] Lo que { $count } de marcos muestran en las páginas se deja fuera.
   *[other] Lo que { $count } marcos muestran en las páginas se deja fuera.
}
# Of a numbering of the lines as they fall on the pages; $name: what it is called.
core-export-left-lines = Los números de { $name } se dejan fuera.
# A numbering without a name, by what it numbers.
core-export-numbers-passages = Pasajes
core-export-numbers-paragraphs = Párrafos
core-export-numbers-lines = Líneas
core-export-numbers-page-lines = Líneas de la página
core-export-numbers-places = Lugares del texto
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count ->
    [one] Un texto del documento no se envió, y no se conserva.
    [many] { $count } de textos del documento no se enviaron, y no se conservan.
   *[other] { $count } textos del documento no se enviaron, y no se conservan.
}
core-export-reading-made = al leer el archivo generado

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-kept-citations = Las citas se conservan como se escribieron, y la bibliografía de { $name } se deja al programa que las componga.
core-export-made-biblatex-within = BibLaTeX no puede empezar de nuevo las citas en { $name }, que tiene bibliografías debajo: su bibliografía recoge lo que se cita debajo, numerado como todo el documento.
# What stands for that name, where the element has none.
core-export-element-unnamed = un elemento sin nombre

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = no se pudo leer el documento modelo: { $error }
core-export-pattern-lacks = el documento modelo no tiene { $name }
core-export-pattern-reading = al leer el documento modelo
core-export-pattern-writing = al escribir el documento modelo

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = La fórmula termina antes de estar completa.
# The command is as it was written: \frac.
core-export-formula-unknown = No se conoce { $command }.
core-export-formula-unexpected = No se esperaba { $what } donde está.
core-export-formula-unreadable = No se pudo leer la fórmula.
core-export-formula-too-long = La fórmula es demasiado larga.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = «{ $formula }» se compone como se escribió. { $problem }

## Reference styles.

core-export-style-bad-id = «{ $id }» no puede ser el identificador de un estilo
core-export-not-a-style = Esto no es un estilo: { $error }.
core-export-not-a-style-begin = Esto no es un estilo: no empieza por <style>.
core-export-dependent-style = Este estilo solo nombra a otro estilo, del que toma su forma. Obtenga ese otro por su nombre.
core-export-style-unreadable = El estilo no se pudo volver a leer.
# The reference style kept in the document is not a style; Harvard is used in its place. $error is what is wrong with it, a sentence.
core-export-style-held-unread = No se pudo leer el estilo de referencias que guarda el documento, y se usa Harvard en su lugar. { $error }
core-export-style-needs-name = Un estilo necesita un nombre.
core-export-style-own-only = Solo se pueden eliminar los estilos propios.
# Shown after "not found: ".
core-export-the-reference-style = el estilo de citas «{ $id }»
core-export-any-reference-style = ningún estilo de citas
core-export-a-reference-cited = una referencia que se cita
core-export-the-style = el estilo «{ $id }»

## Templates.

core-export-template-bad-id = «{ $id }» no puede ser el identificador de un tipo de documento
core-export-the-template = el tipo de documento «{ $id }»
core-export-output-not-yet = El archivo «{ $id }» del tipo de documento aún no se puede hacer: por ahora, solo el documento.
core-export-output-unknown = El tipo de documento no hace ningún archivo «{ $id }».
