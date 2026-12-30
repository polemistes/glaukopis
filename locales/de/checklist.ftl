# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } Wort; der Dokumenttyp erlaubt { $limit }.
   *[other] { $count } Wörter; der Dokumenttyp erlaubt { $limit }.
}
checklist-abstract-words = { $count ->
    [one] Die Zusammenfassung hat { $count } Wort; der Dokumenttyp erlaubt { $limit }.
   *[other] Die Zusammenfassung hat { $count } Wörter; der Dokumenttyp erlaubt { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } Schlüsselwort; der Dokumenttyp erlaubt { $limit }.
   *[other] { $count } Schlüsselwörter; der Dokumenttyp erlaubt { $limit }.
}
checklist-unplaced = { $count ->
    [one] Der Dokumenttyp erzeugt keinen Umschlag: ein Element, dessen Art auf den Umschlag gehört, wird nicht gedruckt.
   *[other] Der Dokumenttyp erzeugt keinen Umschlag: { $count } Elemente, deren Art auf den Umschlag gehört, werden nicht gedruckt.
}

## What the type asks of the front page.

## The order of the tree: what is said of the parts, and never mended.
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = Der Dokumenttyp hat diese Teile in dieser Reihenfolge: { $parts }.
