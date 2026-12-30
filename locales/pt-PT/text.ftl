# An element as text: its own text first, with no name over it, the elements
# under it one after another, each a heading and its text.

text-name = Nome do elemento
text-grip = Mover ou alterar este elemento
# Where elements dragged in the text would go, said by the line drawn there.
text-drop-under = Sob «{ $name }»
text-drop-after = Depois de «{ $name }»
text-drop-before = Antes de «{ $name }»
text-make-paragraph-element = Fazer do parágrafo um elemento
text-make-selection-element = Fazer da seleção um elemento
# In the menu of a paragraph: turns to the page it is printed on, in the view Pages.
text-show-on-page = Mostrar na página
text-paragraph-holds = O parágrafo contém { $things }, e dele não se fez um elemento
text-selection-holds = O que está selecionado contém { $things }, e dele não se fez um elemento
# What stands in a paragraph or a selection that a name cannot hold, as the two messages above name it.
text-holds-citation = uma citação
text-holds-footnote = uma nota
text-holds-math = uma fórmula
text-holds-number = um número
text-holds-crossref = uma remissão
text-holds-field = um campo
text-holds-linemark = um número posto à mão ou uma anotação
text-holds-other = algo que um nome não pode conter
text-join = Juntar ao elemento acima
text-open-as-map = Entrar

## Associations, in the margin

text-associations = Associações
text-outline = Esquema
text-outline-between = Entre o esquema e o texto
text-go-to = Ir a «{ $name }»
text-add-label = Acrescentar palavras…
text-change-label = Alterar as palavras…
text-remove-association = Remover a associação
text-hint-linking = Clique no nome do elemento a associar · { $esc } para desistir

## Under the text

text-notes = { $count ->
    [one] { $count } nota
    [many] { $count } notas
   *[other] { $count } notas
}
# The keys are shown as keys, where the variables stand.
text-keys = { $alt }+{ $enter } novo elemento · { $alt }+{ $shift }+{ $enter } um sob ele · { $at } citar
# The same while the cursor is in a paragraph with words, and while words are selected: these are made the element.
text-keys-paragraph = { $alt }+{ $enter } fazer do parágrafo um elemento · { $alt }+{ $shift }+{ $enter } um sob ele · { $at } citar
text-keys-selection = { $alt }+{ $enter } fazer da seleção um elemento · { $alt }+{ $shift }+{ $enter } um sob ele · { $at } citar

## Fewer words, stage 2 (agent "chrome")

text-unfold = Desdobrar este elemento
text-fold-this = Recolher este elemento
text-unfold-all-under = Desdobrar todos os subelementos
text-fold-all-sub = Recolher todos os subelementos
# The tooltips of the mark that folds an element in the text.
text-unfold-shift = Desdobrar · com Shift, também todos os subelementos
text-fold-this-shift = Recolher este elemento · com Shift, desdobrar todos os subelementos
# The buttons of the outline.
text-outline-unfold = Desdobrar os subelementos
text-outline-fold-sub = Recolher os subelementos
