# An element as text: its own text first, with no name over it, the elements
# under it one after another, each a heading and its text.

text-name = Nombre del elemento
text-grip = Mover o cambiar este elemento
# Where elements dragged in the text would go, said by the line drawn there.
text-drop-under = Bajo «{ $name }»
text-drop-after = Después de «{ $name }»
text-drop-before = Antes de «{ $name }»
text-make-paragraph-element = Convertir el párrafo en elemento
text-make-selection-element = Convertir la selección en elemento
# In the menu of a paragraph: turns to the page it is printed on, in the view Pages.
text-show-on-page = Mostrar en la página
text-paragraph-holds = El párrafo contiene { $things } y no se convirtió en elemento
text-selection-holds = Lo seleccionado contiene { $things } y no se convirtió en elemento
# What stands in a paragraph or a selection that a name cannot hold, as the two messages above name it.
text-holds-citation = una cita
text-holds-footnote = una nota
text-holds-math = una fórmula
text-holds-number = un número
text-holds-crossref = una remisión
text-holds-field = un campo
text-holds-linemark = un número puesto a mano o una anotación
text-holds-other = algo que un nombre no puede contener
text-join = Unir al elemento de arriba
text-open-as-map = Entrar

## Associations, in the margin

text-associations = Asociaciones
text-outline = Esquema
text-outline-between = Entre el esquema y el texto
text-go-to = Ir a «{ $name }»
text-add-label = Añadir una etiqueta…
text-change-label = Cambiar la etiqueta…
text-remove-association = Quitar la asociación
text-hint-linking = Haga clic en el nombre del elemento con el que asociar · { $esc } para dejarlo

## Under the text

text-notes = { $count ->
    [one] { $count } nota
    [many] { $count } de notas
   *[other] { $count } notas
}
# The keys are shown as keys, where the variables stand.
text-keys = { $alt }+{ $enter } elemento nuevo · { $alt }+{ $shift }+{ $enter } uno debajo · { $at } citar
# The same while the cursor is in a paragraph with words, and while words are selected: these are made the element.
text-keys-paragraph = { $alt }+{ $enter } convertir el párrafo en elemento · { $alt }+{ $shift }+{ $enter } uno debajo · { $at } citar
text-keys-selection = { $alt }+{ $enter } convertir la selección en elemento · { $alt }+{ $shift }+{ $enter } uno debajo · { $at } citar

## Fewer words, stage 2 (agent "chrome")

text-unfold = Desplegar este elemento
text-fold-this = Plegar este elemento
text-unfold-all-under = Desplegar todos los subelementos
text-fold-all-sub = Plegar todos los subelementos
# The tooltips of the mark that folds an element in the text.
text-unfold-shift = Desplegar · con Mayús, también todos los subelementos
text-fold-this-shift = Plegar este elemento · con Mayús, desplegar todos los subelementos
# The buttons of the outline.
text-outline-unfold = Desplegar los subelementos
text-outline-fold-sub = Plegar los subelementos
