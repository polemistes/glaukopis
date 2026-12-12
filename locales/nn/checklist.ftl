# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } ord; dokumenttypen tillèt { $limit }.
   *[other] { $count } ord; dokumenttypen tillèt { $limit }.
}
checklist-abstract-words = { $count ->
    [one] Samandraget har { $count } ord; dokumenttypen tillèt { $limit }.
   *[other] Samandraget har { $count } ord; dokumenttypen tillèt { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } nøkkelord; dokumenttypen tillèt { $limit }.
   *[other] { $count } nøkkelord; dokumenttypen tillèt { $limit }.
}
checklist-doubled = { $count ->
    [one] Eitt element til av typen «{ $kind }» står ved sida av det første; berre det første blir skrive ut.
   *[other] { $count } element til av typen «{ $kind }» står ved sida av det første; berre det første blir skrive ut.
}
checklist-unplaced = { $count ->
    [one] Dokumenttypen lagar ikkje noko omslag: eitt element av ein omslagstype blir ikkje skrive ut.
   *[other] Dokumenttypen lagar ikkje noko omslag: { $count } element av ein omslagstype blir ikkje skrivne ut.
}

## The order of the tree: what is said of the parts, and never mended.

# The parts the document has, in the order its type has them: "Title page · Abstract · The text · Bibliography".
checklist-order = Dokumenttypen har desse delane i denne rekkjefølgja: { $parts }.
