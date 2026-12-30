# An element as text: its own text first, with no name over it, the elements
# under it one after another, each a heading and its text.

text-name = Numele elementului
text-grip = Mută sau modifică acest element
# Where elements dragged in the text would go, said by the line drawn there.
text-drop-under = Sub „{ $name }”
text-drop-after = După „{ $name }”
text-drop-before = Înainte de „{ $name }”
text-make-paragraph-element = Fă din paragraf un element
text-make-selection-element = Fă din selecție un element
# In the menu of a paragraph: turns to the page it is printed on, in the view Pages.
text-show-on-page = Arată pe pagină
text-paragraph-holds = Paragraful cuprinde { $things } și nu a fost făcut element
text-selection-holds = Ce este selectat cuprinde { $things } și nu a fost făcut element
# What stands in a paragraph or a selection that a name cannot hold, as the two messages above name it.
text-holds-citation = o citare
text-holds-footnote = o notă
text-holds-math = o formulă
text-holds-number = un număr
text-holds-crossref = o trimitere
text-holds-field = un câmp
text-holds-linemark = un număr pus de mână sau o adnotare
text-holds-other = ceva ce un nume nu poate cuprinde
text-join = Unește cu elementul de deasupra
text-open-as-map = Intră

## Associations, in the margin

text-associations = Asocieri
text-outline = Schiță
text-outline-between = Între schiță și text
text-go-to = Mergi la „{ $name }”
text-add-label = Adaugă o etichetă…
text-change-label = Schimbă eticheta…
text-remove-association = Scoate asocierea
text-hint-linking = Faceți clic pe numele elementului cu care să-l asociați · { $esc } ca să renunțați

## Under the text

text-notes = { $count ->
    [one] { $count } notă
    [few] { $count } note
   *[other] { $count } de note
}
# The keys are shown as keys, where the variables stand.
text-keys = { $alt }+{ $enter } element nou · { $alt }+{ $shift }+{ $enter } unul sub el · { $at } citează
# The same while the cursor is in a paragraph with words, and while words are selected: these are made the element.
text-keys-paragraph = { $alt }+{ $enter } face din paragraf un element · { $alt }+{ $shift }+{ $enter } unul sub el · { $at } citează
text-keys-selection = { $alt }+{ $enter } face din selecție un element · { $alt }+{ $shift }+{ $enter } unul sub el · { $at } citează

## Fewer words, stage 2 (agent "chrome")

text-unfold = Desfă acest element
text-fold-this = Strânge acest element
text-unfold-all-under = Desfă toate subelementele
text-fold-all-sub = Strânge toate subelementele
# The tooltips of the mark that folds an element in the text.
text-unfold-shift = Desfă · cu Shift, și toate subelementele
text-fold-this-shift = Strânge acest element · cu Shift, desfă toate subelementele
# The buttons of the outline.
text-outline-unfold = Desfă subelementele
text-outline-fold-sub = Strânge subelementele
