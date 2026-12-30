# An element as text: its own text first, with no name over it, the elements
# under it one after another, each a heading and its text.

text-name = Namnet på elementet
text-grip = Flytt eller endre dette elementet
# Where elements dragged in the text would go, said by the line drawn there.
text-drop-under = Under «{ $name }»
text-drop-after = Etter «{ $name }»
text-drop-before = Framfor «{ $name }»
text-make-paragraph-element = Gjer avsnittet til eit element
text-make-selection-element = Gjer det merkte til eit element
# In the menu of a paragraph: turns to the page it is printed on, in the view Pages.
text-show-on-page = Vis på sida
text-paragraph-holds = Avsnittet inneheld { $things } og vart ikkje gjort til eit element
text-selection-holds = Det som er merkt, inneheld { $things } og vart ikkje gjort til eit element
# What stands in a paragraph or a selection that a name cannot hold, as the two messages above name it.
text-holds-citation = ei kjeldetilvising
text-holds-footnote = ein note
text-holds-math = ein formel
text-holds-number = eit nummer
text-holds-crossref = ein kryssreferanse
text-holds-field = eit felt
text-holds-linemark = eit nummer sett for hand eller ein merknad
text-holds-other = noko eit namn ikkje kan innehalde
text-join = Slå saman med elementet over
text-open-as-map = Gå inn

## Associations, in the margin

text-associations = Assosiasjonar
text-outline = Disposisjon
text-outline-between = Mellom disposisjonen og teksten
text-go-to = Gå til «{ $name }»
text-add-label = Legg til ein merkelapp …
text-change-label = Endre merkelappen …
text-remove-association = Fjern assosiasjonen
text-hint-linking = Klikk på namnet til elementet du vil knyte til · { $esc } for å avbryte

## Under the text

text-notes = { $count ->
    [one] { $count } note
   *[other] { $count } notar
}
# The keys are shown as keys, where the variables stand.
text-keys = { $alt }+{ $enter } nytt element · { $alt }+{ $shift }+{ $enter } eitt under det · { $at } vis til
# The same while the cursor is in a paragraph with words, and while words are selected: these are made the element.
text-keys-paragraph = { $alt }+{ $enter } gjer avsnittet til eit element · { $alt }+{ $shift }+{ $enter } eitt under · { $at } kjeldetilvising
text-keys-selection = { $alt }+{ $enter } gjer det merkte til eit element · { $alt }+{ $shift }+{ $enter } eitt under · { $at } kjeldetilvising

## Fewer words, stage 2 (agent "chrome")

text-unfold = Brett ut dette elementet
text-fold-this = Brett saman dette elementet
text-unfold-all-under = Brett ut alle underelementa
text-fold-all-sub = Brett saman alle underelementa
# The tooltips of the mark that folds an element in the text.
text-unfold-shift = Brett ut · med Shift: alle underelementa òg
text-fold-this-shift = Brett saman dette elementet · med Shift: brett ut alle underelementa
# The buttons of the outline.
text-outline-unfold = Brett ut underelementa
text-outline-fold-sub = Brett saman underelementa
