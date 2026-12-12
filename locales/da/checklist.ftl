# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } ord; dokumenttypen tillader { $limit }.
   *[other] { $count } ord; dokumenttypen tillader { $limit }.
}
checklist-abstract-words = { $count ->
    [one] Resuméet har { $count } ord; dokumenttypen tillader { $limit }.
   *[other] Resuméet har { $count } ord; dokumenttypen tillader { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } nøgleord; dokumenttypen tillader { $limit }.
   *[other] { $count } nøgleord; dokumenttypen tillader { $limit }.
}
checklist-doubled = { $count ->
    [one] Endnu et element af arten »{ $kind }« står ved siden af det første; kun det første udskrives.
   *[other] { $count } elementer mere af arten »{ $kind }« står ved siden af det første; kun det første udskrives.
}
checklist-unplaced = { $count ->
    [one] Dokumenttypen laver intet omslag: ét element af en art til omslaget udskrives ikke.
   *[other] Dokumenttypen laver intet omslag: { $count } elementer af en art til omslaget udskrives ikke.
}

## The order of the tree: what is said of the parts, and never mended.

# The parts the document has, in the order its type has them: "Title page · Abstract · The text · Bibliography".
checklist-order = Dokumenttypen har disse dele i denne rækkefølge: { $parts }.
