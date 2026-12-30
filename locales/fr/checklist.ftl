# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } mot ; le type de document en permet { $limit }.
    [many] { $count } mots ; le type de document en permet { $limit }.
   *[other] { $count } mots ; le type de document en permet { $limit }.
}
# Where the document type counts the notes in its limit.
checklist-words-with-notes = { $count ->
    [one] { $count } mot, notes comprises ; le type de document en permet { $limit }.
    [many] { $count } mots, notes comprises ; le type de document en permet { $limit }.
   *[other] { $count } mots, notes comprises ; le type de document en permet { $limit }.
}
checklist-abstract-words = { $count ->
    [one] Le résumé compte { $count } mot ; le type de document en permet { $limit }.
    [many] Le résumé compte { $count } mots ; le type de document en permet { $limit }.
   *[other] Le résumé compte { $count } mots ; le type de document en permet { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } mot-clé ; le type de document en permet { $limit }.
    [many] { $count } mots-clés ; le type de document en permet { $limit }.
   *[other] { $count } mots-clés ; le type de document en permet { $limit }.
}
checklist-unplaced = { $count ->
    [one] Le type de document ne fait pas de couverture : un élément qui est une partie de la couverture n’est pas imprimé.
    [many] Le type de document ne fait pas de couverture : { $count } éléments qui sont des parties de la couverture ne sont pas imprimés.
   *[other] Le type de document ne fait pas de couverture : { $count } éléments qui sont des parties de la couverture ne sont pas imprimés.
}

## What the type asks of the front page.

checklist-anonymous = Le type de document demande un document anonyme. Activez Anonymiser dans Propriétés du document, sous Informations.

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = Des œuvres sont citées, et le document n’a pas de bibliographie. Mettez-en une avec Insérer.
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = Le type de document comporte ces parties dans cet ordre : { $parts }.
