# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Etiqueta
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: como está
kinds-title = Etiquetas
kinds-subtitle = Etiquetas propias para los elementos de este documento, cada una con un color. No cambian nada de lo que se imprime.
kinds-new = Nueva etiqueta
kinds-new-ellipsis = Nueva etiqueta…
kinds-change = Cambiar la etiqueta
kinds-manage = Etiquetas de este documento…
kinds-none-of-them = Ninguno
kinds-none = Aún no hay etiquetas. Una etiqueta es un nombre y un color propios para los elementos: un personaje, un lugar, una idea.
kinds-name = Nombre
kinds-name-taken = Ya hay una etiqueta con ese nombre.
kinds-colour = Color
kinds-colour-teal = Verde azulado
kinds-colour-amber = Ámbar
kinds-colour-violet = Violeta
kinds-colour-rose = Rosa
kinds-colour-green = Verde
kinds-colour-blue = Azul
kinds-colour-rust = Óxido
kinds-colour-olive = Oliva
kinds-colour-slate = Pizarra
kinds-colour-plum = Ciruela
kinds-template = Texto inicial
kinds-template-hint = Un elemento sin texto al que se dé esta etiqueta empieza con estas líneas, un párrafo cada una.
kinds-begins = Tipo de párrafo
kinds-create = Crear
kinds-elements = { $count ->
    [one] { $count } elemento
    [many] { $count } de elementos
   *[other] { $count } elementos
}
kinds-delete-title = ¿Eliminar la etiqueta «{ $name }»?
kinds-delete-message = { $count ->
    [0] Ningún elemento tiene esta etiqueta.
    [one] El único elemento con esta etiqueta quedará sin ninguna.
    [many] Los { $count } de elementos con esta etiqueta quedarán sin ninguna.
   *[other] Los { $count } elementos con esta etiqueta quedarán sin ninguna.
}
