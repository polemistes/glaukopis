# An element as text: its own text first, with no name over it, the elements
# under it one after another, each a heading and its text.

text-name = Nome dell'elemento
text-grip = Sposta o modifica questo elemento
# Where elements dragged in the text would go, said by the line drawn there.
text-drop-under = Sotto «{ $name }»
text-drop-after = Dopo «{ $name }»
text-drop-before = Prima di «{ $name }»
text-make-paragraph-element = Fai del paragrafo un elemento
text-make-selection-element = Fai della selezione un elemento
# In the menu of a paragraph: turns to the page it is printed on, in the view Pages.
text-show-on-page = Mostra sulla pagina
text-paragraph-holds = Il paragrafo contiene { $things } e non è stato reso un elemento
text-selection-holds = Ciò che è selezionato contiene { $things } e non è stato reso un elemento
# What stands in a paragraph or a selection that a name cannot hold, as the two messages above name it.
text-holds-citation = una citazione
text-holds-footnote = una nota
text-holds-math = una formula
text-holds-number = un numero
text-holds-crossref = un rimando
text-holds-field = un campo
text-holds-linemark = un numero impostato a mano o un'annotazione
text-holds-other = qualcosa che un nome non può contenere
text-join = Unisci all'elemento sopra
text-open-as-map = Entra

## Associations, in the margin

text-associations = Associazioni
text-outline = Struttura
text-outline-between = Tra la struttura e il testo
text-go-to = Vai a «{ $name }»
text-add-label = Aggiungi un'etichetta…
text-change-label = Cambia l'etichetta…
text-remove-association = Togli l'associazione
text-hint-linking = Fai clic sul nome dell'elemento da associare · { $esc } per lasciar perdere

## Under the text

text-notes = { $count ->
    [one] { $count } nota
    [many] { $count } note
   *[other] { $count } note
}
# The keys are shown as keys, where the variables stand.
text-keys = { $alt }+{ $enter } nuovo elemento · { $alt }+{ $shift }+{ $enter } uno sotto · { $at } cita
# The same while the cursor is in a paragraph with words, and while words are selected: these are made the element.
text-keys-paragraph = { $alt }+{ $enter } fa del paragrafo un elemento · { $alt }+{ $shift }+{ $enter } uno sotto · { $at } cita
text-keys-selection = { $alt }+{ $enter } fa della selezione un elemento · { $alt }+{ $shift }+{ $enter } uno sotto · { $at } cita

## Fewer words, stage 2 (agent "chrome")

text-unfold = Dispiega questo elemento
text-fold-this = Ripiega questo elemento
text-unfold-all-under = Dispiega tutti i sottoelementi
text-fold-all-sub = Ripiega tutti i sottoelementi
# The tooltips of the mark that folds an element in the text.
text-unfold-shift = Dispiega · con Maiusc, anche tutti i sottoelementi
text-fold-this-shift = Ripiega questo elemento · con Maiusc, dispiega tutti i sottoelementi
# The buttons of the outline.
text-outline-unfold = Dispiega i sottoelementi
text-outline-fold-sub = Ripiega i sottoelementi
