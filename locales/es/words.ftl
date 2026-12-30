# The words of a language made into a document, to be read through and
# mended in Glaukopis, and written back as Fluent files (ADR 0034). In the
# settings of languages, and over such a document. See locales/README.md.

words-title = Crear un documento para traducir los textos de Glaukopis
words-hint = Para quienes traducen la interfaz de Glaukopis. También sirve para cambiar los textos de la interfaz en el idioma que prefiera, en su propia instalación de Glaukopis.
words-language = Idioma
words-make = Crear el documento
words-making = Creándolo…
words-make-failed = No se pudo crear el documento de palabras
# $language is the name of the language: "Norwegian Bokmål".
words-project-name = Palabras: { $language }
words-not-a-project = Este documento no contiene palabras de Glaukopis.
words-bar = Las palabras de Glaukopis en { $language }. Cambie las palabras que hay bajo el inglés; lo que cambie se escribe de nuevo como archivos Fluent.
words-write = Escribir como archivos Fluent…
words-writing = Escribiendo…
words-write-choose = La carpeta de los archivos Fluent del idioma
words-write-failed = No se pudieron escribir las palabras
# $count is how many messages; $files how many files.
words-written = { $count ->
    [0] No se cambió nada, y no se escribió nada.
    [one] Se escribió un mensaje, en { $files ->
        [one] un archivo
        [many] { $files } de archivos
       *[other] { $files } archivos
    }.
    [many] Se escribieron { $count } de mensajes, en { $files ->
        [one] un archivo
        [many] { $files } de archivos
       *[other] { $files } archivos
    }.
   *[other] Se escribieron { $count } mensajes, en { $files ->
        [one] un archivo
        [many] { $files } de archivos
       *[other] { $files } archivos
    }.
}
words-result-title = Las palabras escritas
words-conflicts = Cambiadas en los archivos desde que se creó el documento, y dejadas como las tienen los archivos
words-refused = Sin escribir, por corregir en el documento
# $detail says more: the variables it has and must have, the plural forms it lacks.
words-refused-fluent = no es Fluent correcto: { $detail }
words-refused-variables = sus variables no son las del inglés: { $detail }
words-refused-reference = se refiere a { $detail }, cosa que el inglés no hace
words-refused-plurals = sus formas del plural no son las del idioma: { $detail }
words-refused-missing = el inglés no tiene ese mensaje, o el texto del mensaje no se escribió
words-refused-file = el archivo { $detail } no se podría leer después

# Putting the changed words to use at once, without a new version of
# Glaukopis (ADR 0035): they are written into the data directory and laid
# over the words Glaukopis came with.
words-use = Usarlas ahora
words-using = Poniéndolas en uso…
words-use-hint = Pone en uso de inmediato lo que ha cambiado, en lugar de las palabras con las que vino Glaukopis, sin una versión nueva. Con esto no se escriben los archivos Fluent.
words-use-failed = No se pudieron poner en uso las palabras
# $count is how many messages.
words-used = { $count ->
    [0] No se cambió nada, y no se puso nada en uso.
    [one] Un mensaje está ahora en uso.
    [many] { $count } de mensajes están ahora en uso.
   *[other] { $count } mensajes están ahora en uso.
}
words-used-title = Las palabras puestas en uso
words-used-refused = Sin poner en uso, por corregir en el documento
# $languages are the names of the languages: "English, Norwegian Bokmål".
words-own-in-use = Están en uso palabras que usted cambió, en lugar de las que venían con Glaukopis, para { $languages }.
words-own-remove = Quitarlas
words-own-remove-title = ¿Quitar las palabras que cambió?
words-own-remove-message = Se quitan las palabras que puso en uso para { $languages }, y se vuelven a usar las que venían con Glaukopis. Los documentos de palabras se conservan.
words-own-removed = Se usan de nuevo las palabras que venían con Glaukopis.
words-own-remove-failed = No se pudieron quitar las palabras que cambió
