# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Etiqueta
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: como está
kinds-title = Etiquetas
kinds-subtitle = Etiquetas próprias para os elementos deste documento, cada uma com uma cor. Não mudam nada do que se imprime.
kinds-new = Nova etiqueta
kinds-new-ellipsis = Nova etiqueta…
kinds-change = Mudar a etiqueta
kinds-manage = Etiquetas deste documento…
kinds-none-of-them = Nenhum
kinds-none = Ainda não há etiquetas. Uma etiqueta é um nome e uma cor próprios para elementos: uma personagem, um lugar, uma ideia.
kinds-name = Nome
kinds-name-taken = Já há uma etiqueta com esse nome.
kinds-colour = Cor
kinds-colour-teal = Verde-azulado
kinds-colour-amber = Âmbar
kinds-colour-violet = Violeta
kinds-colour-rose = Rosa
kinds-colour-green = Verde
kinds-colour-blue = Azul
kinds-colour-rust = Ferrugem
kinds-colour-olive = Azeitona
kinds-colour-slate = Ardósia
kinds-colour-plum = Ameixa
kinds-template = Texto inicial
kinds-template-hint = Um elemento sem texto a que se dê esta etiqueta começa com estas linhas, um parágrafo cada.
kinds-begins = Tipo de parágrafo
kinds-create = Criar
kinds-elements = { $count ->
    [one] { $count } elemento
    [many] { $count } elementos
   *[other] { $count } elementos
}
kinds-delete-title = Eliminar a etiqueta «{ $name }»?
kinds-delete-message = { $count ->
    [0] Nenhum elemento tem esta etiqueta.
    [one] O único elemento com esta etiqueta fica sem nenhuma.
    [many] Os { $count } elementos com esta etiqueta ficam sem nenhuma.
   *[other] Os { $count } elementos com esta etiqueta ficam sem nenhuma.
}
