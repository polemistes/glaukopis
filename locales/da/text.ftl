# An element as text: its own text first, with no name over it, the elements
# under it one after another, each a heading and its text.

text-name = Elementets navn
text-grip = Flyt eller ændr dette element
# Where elements dragged in the text would go, said by the line drawn there.
text-drop-under = Under »{ $name }«
text-drop-after = Efter »{ $name }«
text-drop-before = Før »{ $name }«
text-make-paragraph-element = Gør afsnittet til et element
text-make-selection-element = Gør det markerede til et element
# In the menu of a paragraph: turns to the page it is printed on, in the view Pages.
text-show-on-page = Vis på siden
text-paragraph-holds = Afsnittet indeholder { $things } og blev ikke gjort til et element
text-selection-holds = Det markerede indeholder { $things } og blev ikke gjort til et element
# What stands in a paragraph or a selection that a name cannot hold, as the two messages above name it.
text-holds-citation = en kildehenvisning
text-holds-footnote = en note
text-holds-math = en formel
text-holds-number = et nummer
text-holds-crossref = en krydshenvisning
text-holds-field = et felt
text-holds-linemark = et nummer sat i hånden eller en bemærkning
text-holds-other = noget, som et navn ikke kan rumme
text-join = Slå sammen med elementet over
text-open-as-map = Gå ind

## Associations, in the margin

text-associations = Associationer
text-outline = Disposition
text-outline-between = Mellem dispositionen og teksten
text-go-to = Gå til »{ $name }«
text-add-label = Tilføj en etiket…
text-change-label = Ændr etiketten…
text-remove-association = Fjern associationen
text-hint-linking = Klik på navnet på det element, der skal knyttes til · { $esc } for at lade være

## Under the text

text-notes = { $count ->
    [one] { $count } note
   *[other] { $count } noter
}
# The keys are shown as keys, where the variables stand.
text-keys = { $alt }+{ $enter } nyt element · { $alt }+{ $shift }+{ $enter } et under det · { $at } henvis
# The same while the cursor is in a paragraph with words, and while words are selected: these are made the element.
text-keys-paragraph = { $alt }+{ $enter } gør afsnittet til et element · { $alt }+{ $shift }+{ $enter } et under det · { $at } henvis
text-keys-selection = { $alt }+{ $enter } gør det markerede til et element · { $alt }+{ $shift }+{ $enter } et under det · { $at } henvis

## Fewer words, stage 2 (agent "chrome")

text-unfold = Fold dette element ud
text-fold-this = Fold dette element sammen
text-unfold-all-under = Fold alle underelementer ud
text-fold-all-sub = Fold alle underelementer sammen
# The tooltips of the mark that folds an element in the text.
text-unfold-shift = Fold ud · med Skift også alle underelementer
text-fold-this-shift = Fold dette element sammen · med Skift: fold alle underelementer ud
# The buttons of the outline.
text-outline-unfold = Fold underelementerne ud
text-outline-fold-sub = Fold underelementerne sammen
