# An element as text: its own text first, with no name over it, the elements
# under it one after another, each a heading and its text.

text-name = Nazwa elementu
text-grip = Przenieś lub zmień ten element
# Where elements dragged in the text would go, said by the line drawn there.
text-drop-under = Pod „{ $name }”
text-drop-after = Po „{ $name }”
text-drop-before = Przed „{ $name }”
text-make-paragraph-element = Zrób z akapitu element
text-make-selection-element = Zrób z zaznaczenia element
# In the menu of a paragraph: turns to the page it is printed on, in the view Pages.
text-show-on-page = Pokaż na stronie
text-paragraph-holds = Akapit zawiera { $things } i nie zrobiono z niego elementu
text-selection-holds = Zaznaczenie zawiera { $things } i nie zrobiono z niego elementu
# What stands in a paragraph or a selection that a name cannot hold, as the two messages above name it.
text-holds-citation = cytowanie
text-holds-footnote = przypis
text-holds-math = wzór
text-holds-number = numer
text-holds-crossref = odsyłacz
text-holds-field = pole
text-holds-linemark = numer ustawiony ręcznie lub adnotację
text-holds-other = coś, czego nazwa nie może zawierać
text-join = Połącz z elementem powyżej
text-open-as-map = Wejdź

## Associations, in the margin

text-associations = Powiązania
text-outline = Konspekt
text-outline-between = Między konspektem a tekstem
text-go-to = Przejdź do „{ $name }”
text-add-label = Dodaj etykietę…
text-change-label = Zmień etykietę…
text-remove-association = Usuń powiązanie
text-hint-linking = Kliknij nazwę elementu, z którym chcesz powiązać · { $esc }, by zrezygnować

## Under the text

text-notes = { $count ->
    [one] { $count } przypis
    [few] { $count } przypisy
    [many] { $count } przypisów
   *[other] { $count } przypisów
}
# The keys are shown as keys, where the variables stand.
text-keys = { $alt }+{ $enter } nowy element · { $alt }+{ $shift }+{ $enter } element pod nim · { $at } cytuj
# The same while the cursor is in a paragraph with words, and while words are selected: these are made the element.
text-keys-paragraph = { $alt }+{ $enter } zrób z akapitu element · { $alt }+{ $shift }+{ $enter } element pod nim · { $at } cytuj
text-keys-selection = { $alt }+{ $enter } zrób z zaznaczenia element · { $alt }+{ $shift }+{ $enter } element pod nim · { $at } cytuj

## Fewer words, stage 2 (agent "chrome")

text-unfold = Rozwiń ten element
text-fold-this = Zwiń ten element
text-unfold-all-under = Rozwiń wszystkie podelementy
text-fold-all-sub = Zwiń wszystkie podelementy
# The tooltips of the mark that folds an element in the text.
text-unfold-shift = Rozwiń · z klawiszem Shift także wszystkie podelementy
text-fold-this-shift = Zwiń ten element · z klawiszem Shift rozwiń wszystkie podelementy
# The buttons of the outline.
text-outline-unfold = Rozwiń podelementy
text-outline-fold-sub = Zwiń podelementy
