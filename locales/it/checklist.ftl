# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } parola; il tipo di documento ne consente { $limit }.
    [many] { $count } parole; il tipo di documento ne consente { $limit }.
   *[other] { $count } parole; il tipo di documento ne consente { $limit }.
}
checklist-abstract-words = { $count ->
    [one] L'abstract ha { $count } parola; il tipo di documento ne consente { $limit }.
    [many] L'abstract ha { $count } parole; il tipo di documento ne consente { $limit }.
   *[other] L'abstract ha { $count } parole; il tipo di documento ne consente { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } parola chiave; il tipo di documento ne consente { $limit }.
    [many] { $count } parole chiave; il tipo di documento ne consente { $limit }.
   *[other] { $count } parole chiave; il tipo di documento ne consente { $limit }.
}
checklist-doubled = { $count ->
    [one] Un altro elemento del tipo «{ $kind }» sta accanto al primo; si stampa solo il primo.
    [many] Altri { $count } elementi del tipo «{ $kind }» stanno accanto al primo; si stampa solo il primo.
   *[other] Altri { $count } elementi del tipo «{ $kind }» stanno accanto al primo; si stampa solo il primo.
}
checklist-unplaced = { $count ->
    [one] Il tipo di documento non fa copertina: un elemento di un tipo da copertina non è stampato.
    [many] Il tipo di documento non fa copertina: { $count } elementi di un tipo da copertina non sono stampati.
   *[other] Il tipo di documento non fa copertina: { $count } elementi di un tipo da copertina non sono stampati.
}

## The order of the tree: what is said of the parts, and never mended.

# The parts the document has, in the order its type has them: "Title page · Abstract · The text · Bibliography".
checklist-order = Il tipo di documento ha queste parti in quest'ordine: { $parts }.
