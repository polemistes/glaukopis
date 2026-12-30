# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } cuvânt; tipul de document permite { $limit }.
    [few] { $count } cuvinte; tipul de document permite { $limit }.
   *[other] { $count } de cuvinte; tipul de document permite { $limit }.
}
# Where the document type counts the notes in its limit.
checklist-words-with-notes = { $count ->
    [one] { $count } cuvânt, cu notele socotite; tipul de document permite { $limit }.
    [few] { $count } cuvinte, cu notele socotite; tipul de document permite { $limit }.
   *[other] { $count } de cuvinte, cu notele socotite; tipul de document permite { $limit }.
}
checklist-abstract-words = { $count ->
    [one] Rezumatul are { $count } cuvânt; tipul de document permite { $limit }.
    [few] Rezumatul are { $count } cuvinte; tipul de document permite { $limit }.
   *[other] Rezumatul are { $count } de cuvinte; tipul de document permite { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } cuvânt-cheie; tipul de document permite { $limit }.
    [few] { $count } cuvinte-cheie; tipul de document permite { $limit }.
   *[other] { $count } de cuvinte-cheie; tipul de document permite { $limit }.
}
checklist-unplaced = { $count ->
    [one] Tipul de document nu face copertă: un element care este o parte a copertei nu se tipărește.
    [few] Tipul de document nu face copertă: { $count } elemente care sunt părți ale copertei nu se tipăresc.
   *[other] Tipul de document nu face copertă: { $count } de elemente care sunt părți ale copertei nu se tipăresc.
}

## What the type asks of the front page.

checklist-anonymous = Tipul de document cere un document anonim. Porniți Anonimizează în Proprietățile documentului, la Detalii.

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = Se citează lucrări, iar documentul nu are bibliografie. Puneți una cu Inserează.
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = Tipul de document are aceste părți în această ordine: { $parts }.
