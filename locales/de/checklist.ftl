# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } Wort; der Dokumenttyp erlaubt { $limit }.
   *[other] { $count } Wörter; der Dokumenttyp erlaubt { $limit }.
}
# Where the document type counts the notes in its limit.
checklist-words-with-notes = { $count ->
    [one] { $count } Wort, einschließlich Anmerkungen; der Dokumenttyp erlaubt { $limit }.
   *[other] { $count } Wörter, einschließlich Anmerkungen; der Dokumenttyp erlaubt { $limit }.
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
    [one] Der Dokumenttyp erzeugt keinen Umschlag: Ein Element, das ein Teil des Umschlags ist, wird nicht gedruckt.
   *[other] Der Dokumenttyp erzeugt keinen Umschlag: { $count } Elemente, die Teile des Umschlags sind, werden nicht gedruckt.
}

## What the type asks of the front page.

checklist-anonymous = Der Dokumenttyp verlangt ein anonymes Dokument. Schalten Sie „Anonymisieren“ in den Dokumenteigenschaften unter „Angaben“ ein.

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = Es werden Werke zitiert, und das Dokument hat kein Literaturverzeichnis. Setzen Sie mit „Einfügen“ eines ein.
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = Der Dokumenttyp hat diese Teile in dieser Reihenfolge: { $parts }.
