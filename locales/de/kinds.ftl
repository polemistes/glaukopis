# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Etikett
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: wie es steht
kinds-title = Etiketten
kinds-subtitle = Eigene Etiketten für die Elemente dieses Dokuments, jedes mit einer Farbe. Sie ändern nichts am Gedruckten.
kinds-new = Neues Etikett
kinds-new-ellipsis = Neues Etikett…
kinds-change = Etikett ändern
kinds-manage = Etiketten dieses Dokuments…
kinds-none-of-them = Keine
kinds-none = Noch keine Etiketten. Ein Etikett ist ein eigener Name mit einer Farbe, für Elemente: eine Figur, ein Ort, ein Gedanke.
kinds-name = Name
kinds-name-taken = Ein Etikett dieses Namens gibt es schon.
kinds-colour = Farbe
kinds-colour-teal = Blaugrün
kinds-colour-amber = Bernstein
kinds-colour-violet = Violett
kinds-colour-rose = Rosa
kinds-colour-green = Grün
kinds-colour-blue = Blau
kinds-colour-rust = Rost
kinds-colour-olive = Oliv
kinds-colour-slate = Schiefer
kinds-colour-plum = Pflaume
kinds-template = Anfangstext
kinds-template-hint = Ein Element ohne Text, das dieses Etikett bekommt, beginnt mit diesen Zeilen, jede als eigener Absatz.
kinds-begins = Absatzart
kinds-create = Anlegen
kinds-elements = { $count ->
    [one] { $count } Element
   *[other] { $count } Elemente
}
kinds-delete-title = Das Etikett „{ $name }“ löschen?
kinds-delete-message = { $count ->
    [0] Kein Element hat dieses Etikett.
    [one] Das eine Element mit diesem Etikett wird keines mehr haben.
   *[other] Die { $count } Elemente mit diesem Etikett werden keines mehr haben.
}
