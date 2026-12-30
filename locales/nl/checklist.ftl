# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } woord; het documenttype staat er { $limit } toe.
   *[other] { $count } woorden; het documenttype staat er { $limit } toe.
}
# Where the document type counts the notes in its limit.
checklist-words-with-notes = { $count ->
    [one] { $count } woord, inclusief noten; het documenttype staat er { $limit } toe.
   *[other] { $count } woorden, inclusief noten; het documenttype staat er { $limit } toe.
}
checklist-abstract-words = { $count ->
    [one] De samenvatting heeft { $count } woord; het documenttype staat er { $limit } toe.
   *[other] De samenvatting heeft { $count } woorden; het documenttype staat er { $limit } toe.
}
checklist-keywords = { $count ->
    [one] { $count } trefwoord; het documenttype staat er { $limit } toe.
   *[other] { $count } trefwoorden; het documenttype staat er { $limit } toe.
}
checklist-unplaced = { $count ->
    [one] Het documenttype maakt geen omslag: één element dat een onderdeel van het omslag is, wordt niet afgedrukt.
   *[other] Het documenttype maakt geen omslag: { $count } elementen die onderdelen van het omslag zijn, worden niet afgedrukt.
}

## What the type asks of the front page.

checklist-anonymous = Het documenttype vraagt om een anoniem document. Zet Anonimiseren aan in Documenteigenschappen, onder Gegevens.

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = Er worden werken geciteerd, en het document heeft geen bibliografie. Voeg er een in met Invoegen.
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = Het documenttype heeft deze onderdelen in deze volgorde: { $parts }.
