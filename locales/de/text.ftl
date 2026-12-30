# An element as text: its own text first, with no name over it, the elements
# under it one after another, each a heading and its text.

text-name = Name des Elements
text-grip = Dieses Element verschieben oder ändern
# Where elements dragged in the text would go, said by the line drawn there.
text-drop-under = Unter „{ $name }“
text-drop-after = Nach „{ $name }“
text-drop-before = Vor „{ $name }“
text-make-paragraph-element = Den Absatz zu einem Element machen
text-make-selection-element = Die Auswahl zu einem Element machen
# In the menu of a paragraph: turns to the page it is printed on, in the view Pages.
text-show-on-page = Auf der Seite zeigen
text-paragraph-holds = Der Absatz enthält { $things } und wurde nicht zu einem Element gemacht
text-selection-holds = Die Auswahl enthält { $things } und wurde nicht zu einem Element gemacht
# What stands in a paragraph or a selection that a name cannot hold, as the two messages above name it.
text-holds-citation = eine Zitation
text-holds-footnote = eine Anmerkung
text-holds-math = eine Formel
text-holds-number = eine Nummer
text-holds-crossref = einen Verweis
text-holds-field = ein Feld
text-holds-linemark = eine von Hand gesetzte Nummer oder eine Randbemerkung
text-holds-other = etwas, das ein Name nicht aufnehmen kann
text-join = Mit dem Element darüber zusammenfügen
text-open-as-map = Hineingehen

## Associations, in the margin

text-associations = Verbindungen
text-outline = Gliederung
text-outline-between = Zwischen der Gliederung und dem Text
text-go-to = Zu „{ $name }“ gehen
text-add-label = Beschriftung hinzufügen…
text-change-label = Beschriftung ändern…
text-remove-association = Verbindung entfernen
text-hint-linking = Klicken Sie den Namen des Elements an, mit dem verbunden werden soll · { $esc } zum Verlassen

## Under the text

text-notes = { $count ->
    [one] { $count } Anmerkung
   *[other] { $count } Anmerkungen
}
# The keys are shown as keys, where the variables stand.
text-keys = { $alt }+{ $enter } neues Element · { $alt }+{ $shift }+{ $enter } eines darunter · { $at } zitieren
# The same while the cursor is in a paragraph with words, and while words are selected: these are made the element.
text-keys-paragraph = { $alt }+{ $enter } den Absatz zu einem Element machen · { $alt }+{ $shift }+{ $enter } zu einem darunter · { $at } zitieren
text-keys-selection = { $alt }+{ $enter } die Auswahl zu einem Element machen · { $alt }+{ $shift }+{ $enter } zu einem darunter · { $at } zitieren

## Fewer words, stage 2 (agent "chrome")

text-unfold = Dieses Element ausklappen
text-fold-this = Dieses Element einklappen
text-unfold-all-under = Alle Unterelemente ausklappen
text-fold-all-sub = Alle Unterelemente einklappen
# The tooltips of the mark that folds an element in the text.
text-unfold-shift = Ausklappen · mit Umschalt auch alle Unterelemente
text-fold-this-shift = Dieses Element einklappen · mit Umschalt alle Unterelemente ausklappen
# The buttons of the outline.
text-outline-unfold = Unterelemente ausklappen
text-outline-fold-sub = Unterelemente einklappen
