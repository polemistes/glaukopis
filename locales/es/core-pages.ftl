## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = las páginas del documento
core-pages-stopped = Ya no se están haciendo las páginas.
core-pages-time = Las páginas tardaron en hacerse más de lo permitido, y se detuvieron.
core-pages-memory = Las páginas ocuparon más memoria de la permitida, y se detuvieron.
# $message: why, as the system or the program said it, in English.
core-pages-ended = No se pudieron hacer las páginas: { $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = No se pudieron hacer las páginas: no se pudo iniciar el proceso que las hace.
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = No se pudo leer el diseño, y se usa el predeterminado: { $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = No se pudo leer un cambio del aspecto del documento, y se deja fuera: { $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
    [one] Una remisión del texto a una página apunta a algo que no está en ninguna. Se compone como ?.
    [many] { $count } de remisiones del texto a páginas apuntan a algo que no está en ninguna. Se componen como ?.
   *[other] { $count } remisiones del texto a páginas apuntan a algo que no está en ninguna. Se componen como ?.
}
# Where a PDF was asked for.
core-pages-none = El documento no tiene páginas.
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = No se pudo leer el perfil de salida «{ $name }»: { $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = «{ $name }» no es un perfil de salida.
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = El perfil de salida «{ $name }» es de la versión { $version }, más nueva de lo que admite un PDF para imprenta: 4.2 como máximo.
# The title of a PDF for print, where the document has none.
core-pages-untitled = Sin título
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] No se puede hacer un PDF/A: las letras «{ $letters }» no están en ninguna de las fuentes disponibles.
   *[other] No se puede hacer un PDF/A: las letras «{ $letters }» de la página { $page } no están en ninguna de las fuentes disponibles.
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = No se puede hacer un PDF/A: la licencia de la fuente «{ $font }» no permite ponerla en un archivo.
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] No se puede hacer un PDF/A: una imagen tiene un degradado que se repite o que gira, y un archivo así no puede tenerlo.
   *[other] No se puede hacer un PDF/A: una imagen de la página { $page } tiene un degradado que se repite o que gira, y un archivo así no puede tenerlo.
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = No se puede hacer un PDF/A: la tinta plana «{ $name }» está definida de dos maneras.
core-pages-archive-too-large = No se puede hacer un PDF/A: el documento es más grande de lo que puede ser un archivo así.
core-pages-archive-not-made = No se pudo hacer un PDF/A de este documento.
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = «{ $name }» es demasiado grande para ser un perfil de salida.
