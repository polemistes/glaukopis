# An element as text: its own text first, with no name over it, the elements
# under it one after another, each a heading and its text.

text-name = Elementin nimi
text-grip = Siirrä tai muuta tätä elementtiä
# Where elements dragged in the text would go, said by the line drawn there.
text-drop-under = Elementin ”{ $name }” alle
text-drop-after = Elementin ”{ $name }” jälkeen
text-drop-before = Ennen elementtiä ”{ $name }”
text-make-paragraph-element = Tee kappaleesta elementti
text-make-selection-element = Tee valinnasta elementti
# In the menu of a paragraph: turns to the page it is printed on, in the view Pages.
text-show-on-page = Näytä sivulla
text-paragraph-holds = Kappaleesta ei tehty elementtiä, sillä siinä on { $things }
text-selection-holds = Valinnasta ei tehty elementtiä, sillä siinä on { $things }
# What stands in a paragraph or a selection that a name cannot hold, as the two messages above name it.
text-holds-citation = lähdeviite
text-holds-footnote = viite
text-holds-math = kaava
text-holds-number = numero
text-holds-crossref = ristiviittaus
text-holds-field = kenttä
text-holds-linemark = käsin asetettu numero tai reunamerkintä
text-holds-other = jotain, mitä nimessä ei voi olla
text-join = Yhdistä edelliseen elementtiin
text-open-as-map = Siirry sisään

## Associations, in the margin

text-associations = Yhteydet
text-outline = Jäsennys
text-outline-between = Jäsennyksen ja tekstin välissä
text-go-to = Siirry elementtiin ”{ $name }”
text-add-label = Lisää selite…
text-change-label = Muuta selitettä…
text-remove-association = Poista yhteys
text-hint-linking = Napsauta sen elementin nimeä, johon yhteys luodaan · { $esc } jättää sikseen

## Under the text

text-notes = { $count ->
    [one] { $count } viite
   *[other] { $count } viitettä
}
# The keys are shown as keys, where the variables stand.
text-keys = { $alt }+{ $enter } uusi elementti · { $alt }+{ $shift }+{ $enter } sen alle · { $at } viittaa
# The same while the cursor is in a paragraph with words, and while words are selected: these are made the element.
text-keys-paragraph = { $alt }+{ $enter } tekee kappaleesta elementin · { $alt }+{ $shift }+{ $enter } sen alle · { $at } viittaa
text-keys-selection = { $alt }+{ $enter } tekee valinnasta elementin · { $alt }+{ $shift }+{ $enter } sen alle · { $at } viittaa

## Fewer words, stage 2 (agent "chrome")

text-unfold = Laajenna tämä elementti
text-fold-this = Kutista tämä elementti
text-unfold-all-under = Laajenna kaikki alielementit
text-fold-all-sub = Kutista kaikki alielementit
# The tooltips of the mark that folds an element in the text.
text-unfold-shift = Laajenna · Vaihto-näppäimellä myös kaikki alielementit
text-fold-this-shift = Kutista tämä elementti · Vaihto-näppäimellä laajenna kaikki alielementit
# The buttons of the outline.
text-outline-unfold = Laajenna alielementit
text-outline-fold-sub = Kutista alielementit
