# An element as text: its own text first, with no name over it, the elements
# under it one after another, each a heading and its text.

text-name = Naam van het element
text-grip = Dit element verplaatsen of wijzigen
# Where elements dragged in the text would go, said by the line drawn there.
text-drop-under = Onder ‘{ $name }’
text-drop-after = Na ‘{ $name }’
text-drop-before = Voor ‘{ $name }’
text-make-paragraph-element = Van de alinea een element maken
text-make-selection-element = Van de selectie een element maken
# In the menu of a paragraph: turns to the page it is printed on, in the view Pages.
text-show-on-page = Op de pagina tonen
text-paragraph-holds = De alinea bevat { $things }, en er is geen element van gemaakt
text-selection-holds = Wat is geselecteerd, bevat { $things }, en er is geen element van gemaakt
# What stands in a paragraph or a selection that a name cannot hold, as the two messages above name it.
text-holds-citation = een verwijzing
text-holds-footnote = een noot
text-holds-math = een formule
text-holds-number = een nummer
text-holds-crossref = een kruisverwijzing
text-holds-field = een veld
text-holds-linemark = een met de hand gezet nummer of een kanttekening
text-holds-other = iets wat een naam niet kan bevatten
text-join = Aan het element erboven vastmaken
text-open-as-map = Binnengaan

## Associations, in the margin

text-associations = Verbindingen
text-outline = Overzicht
text-outline-between = Tussen het overzicht en de tekst
text-go-to = Naar ‘{ $name }’ gaan
text-add-label = Een label toevoegen…
text-change-label = Het label wijzigen…
text-remove-association = De verbinding verwijderen
text-hint-linking = Klik op de naam van het element om mee te verbinden · { $esc } om het te laten

## Under the text

text-notes = { $count ->
    [one] { $count } noot
   *[other] { $count } noten
}
# The keys are shown as keys, where the variables stand.
text-keys = { $alt }+{ $enter } nieuw element · { $alt }+{ $shift }+{ $enter } een eronder · { $at } citeren
# The same while the cursor is in a paragraph with words, and while words are selected: these are made the element.
text-keys-paragraph = { $alt }+{ $enter } van de alinea een element maken · { $alt }+{ $shift }+{ $enter } een eronder · { $at } citeren
text-keys-selection = { $alt }+{ $enter } van de selectie een element maken · { $alt }+{ $shift }+{ $enter } een eronder · { $at } citeren

## Fewer words, stage 2 (agent "chrome")

text-unfold = Dit element uitvouwen
text-fold-this = Dit element invouwen
text-unfold-all-under = Alle subelementen uitvouwen
text-fold-all-sub = Alle subelementen invouwen
# The tooltips of the mark that folds an element in the text.
text-unfold-shift = Uitvouwen · met Shift ook alle subelementen
text-fold-this-shift = Dit element invouwen · met Shift alle subelementen uitvouwen
# The buttons of the outline.
text-outline-unfold = Subelementen uitvouwen
text-outline-fold-sub = Subelementen invouwen
