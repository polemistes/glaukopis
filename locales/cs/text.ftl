# An element as text: its own text first, with no name over it, the elements
# under it one after another, each a heading and its text.

text-name = Název prvku
text-grip = Přesunout nebo změnit tento prvek
# Where elements dragged in the text would go, said by the line drawn there.
text-drop-under = Pod prvek „{ $name }“
text-drop-after = Za prvek „{ $name }“
text-drop-before = Před prvek „{ $name }“
text-make-paragraph-element = Udělat z odstavce prvek
text-make-selection-element = Udělat z výběru prvek
# In the menu of a paragraph: turns to the page it is printed on, in the view Pages.
text-show-on-page = Zobrazit na stránce
text-paragraph-holds = Odstavec obsahuje { $things } a prvek z něj nevznikl
text-selection-holds = Výběr obsahuje { $things } a prvek z něj nevznikl
# What stands in a paragraph or a selection that a name cannot hold, as the two messages above name it.
text-holds-citation = citaci
text-holds-footnote = poznámku
text-holds-math = vzorec
text-holds-number = číslo
text-holds-crossref = křížový odkaz
text-holds-field = pole
text-holds-linemark = ručně zadané číslo nebo marginálii
text-holds-other = něco, co název obsahovat nemůže
text-join = Připojit k prvku nad ním
text-open-as-map = Vstoupit

## Associations, in the margin

text-associations = Spojení
text-outline = Osnova
text-outline-between = Mezi osnovou a textem
text-go-to = Přejít na „{ $name }“
text-add-label = Přidat popisek…
text-change-label = Změnit popisek…
text-remove-association = Odstranit spojení
text-hint-linking = Klikněte na název prvku, s nímž má být spojen · { $esc } to ukončí

## Under the text

text-notes = { $count ->
    [one] { $count } poznámka
    [few] { $count } poznámky
   *[other] { $count } poznámek
}
# The keys are shown as keys, where the variables stand.
text-keys = { $alt }+{ $enter } nový prvek · { $alt }+{ $shift }+{ $enter } pod ním · { $at } citovat
# The same while the cursor is in a paragraph with words, and while words are selected: these are made the element.
text-keys-paragraph = { $alt }+{ $enter } udělat z odstavce prvek · { $alt }+{ $shift }+{ $enter } pod ním · { $at } citovat
text-keys-selection = { $alt }+{ $enter } udělat z výběru prvek · { $alt }+{ $shift }+{ $enter } pod ním · { $at } citovat

## Fewer words, stage 2 (agent "chrome")

text-unfold = Rozbalit tento prvek
text-fold-this = Sbalit tento prvek
text-unfold-all-under = Rozbalit všechny podprvky
text-fold-all-sub = Sbalit všechny podprvky
# The tooltips of the mark that folds an element in the text.
text-unfold-shift = Rozbalit · se Shift i všechny podprvky
text-fold-this-shift = Sbalit tento prvek · se Shift rozbalit všechny podprvky
# The buttons of the outline.
text-outline-unfold = Rozbalit podprvky
text-outline-fold-sub = Sbalit podprvky
